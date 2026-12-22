import { JR_PANTHER_ANSWER_POLICY, JR_PANTHER_SYSTEM_PROMPT } from '../data/jrPantherData';
import { ARENA_AI_SYSTEM_PROMPT, ARENA_AI_NAME } from '../data/arenaAiData';
import { getEnvGeminiKey, loadAdminSettings, type AdminSettings } from './adminSettings';
import type { JrPantherTurn } from './jrPantherEngine';
import {
  applyArenaToolCall,
  buildArenaSiteSnapshot,
  toOpenAiTools,
  type ArenaToolCall,
} from './arenaAiAgent';
import type { PantherResumeState } from '../data/pantherData';

/**
 * Resolves the effective API key for the given provider.
 * Admin-panel keys take priority over build-time environment keys.
 */
export function getGeminiApiKey(settings: AdminSettings = loadAdminSettings()): string {
  const fromAdmin = settings.geminiApiKey.trim();
  if (fromAdmin) return fromAdmin;
  const fromEnv = getEnvGeminiKey();
  if (fromEnv) return fromEnv;
  if (typeof window !== 'undefined') {
    const override = (window as unknown as { GEMINI_API_KEY?: string }).GEMINI_API_KEY;
    if (override && override.trim() && override !== 'MY_GEMINI_API_KEY') {
      return override.trim();
    }
  }
  return '';
}

export function getArenaApiKey(settings: AdminSettings = loadAdminSettings()): string {
  return settings.arenaApiKey.trim();
}

export interface JrPantherAiStatus {
  configured: boolean;
  provider: 'gemini' | 'arena' | 'offline';
}

/** Whether a real AI provider is currently configured (otherwise the verified offline engine answers). */
export function getJrPantherAiStatus(settings: AdminSettings = loadAdminSettings()): JrPantherAiStatus {
  if (settings.aiProvider === 'offline') {
    return { configured: false, provider: 'offline' };
  }
  if (settings.aiProvider === 'arena') {
    return { configured: getArenaApiKey(settings).length > 0, provider: 'arena' };
  }
  return { configured: getGeminiApiKey(settings).length > 0, provider: 'gemini' };
}

export function isJrPantherAiConfigured(): boolean {
  return getJrPantherAiStatus().configured;
}

export function getJrPantherSystemPrompt(settings: AdminSettings = loadAdminSettings()): string {
  const custom = settings.customSystemPrompt.trim();
  return custom ? `${custom}\n\n${JR_PANTHER_ANSWER_POLICY}` : JR_PANTHER_SYSTEM_PROMPT;
}

/** Arena AI (agent mode) uses its own agent prompt; custom text keeps the same answer-first rule. */
export function getArenaAiSystemPrompt(settings: AdminSettings = loadAdminSettings()): string {
  const custom = settings.customSystemPrompt.trim();
  return custom ? `${custom}\n\n${JR_PANTHER_ANSWER_POLICY}` : ARENA_AI_SYSTEM_PROMPT;
}

export interface JrPantherStreamOptions {
  /** Prior conversation turns, oldest first. */
  history: JrPantherTurn[];
  /** Latest user message. */
  userMessage: string;
  /** Optional abort signal for cancelling the stream. */
  signal?: AbortSignal;
}

async function* streamGeminiAnswer(
  options: JrPantherStreamOptions,
  settings: AdminSettings
): AsyncGenerator<string> {
  const apiKey = getGeminiApiKey(settings);
  if (!apiKey) {
    throw new Error('Gemini API key is not configured.');
  }

  // Loaded on demand so the Gemini SDK stays code-split out of the main bundle.
  const { GoogleGenAI } = await import('@google/genai');
  const ai = new GoogleGenAI({ apiKey });

  const contents = [
    ...options.history.map((turn) => ({
      role: turn.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: turn.content }],
    })),
    {
      role: 'user',
      parts: [{ text: options.userMessage }],
    },
  ];

  const stream = await ai.models.generateContentStream({
    model: settings.geminiModel || 'gemini-2.5-flash',
    contents,
    config: {
      systemInstruction: getJrPantherSystemPrompt(settings),
      temperature: 0.35,
      maxOutputTokens: 8192,
      abortSignal: options.signal,
    },
  });

  for await (const chunk of stream) {
    const text = chunk.text;
    if (text) {
      yield text;
    }
  }
}

/**
 * Streams from an OpenAI-compatible /chat/completions endpoint (Arena AI).
 */
async function* streamArenaAnswer(
  options: JrPantherStreamOptions,
  settings: AdminSettings
): AsyncGenerator<string> {
  const apiKey = getArenaApiKey(settings);
  if (!apiKey) {
    throw new Error('Arena AI API key is not configured.');
  }

  const base = (settings.arenaBaseUrl || 'https://api.arena.ai/v1').replace(/\/+$/, '');
  const response = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    signal: options.signal,
    body: JSON.stringify({
      model: settings.arenaModel || 'gpt-4o-mini',
      stream: true,
      temperature: 0.35,
      messages: [
        { role: 'system', content: getJrPantherSystemPrompt(settings) },
        ...options.history.map((turn) => ({
          role: turn.role === 'assistant' ? 'assistant' : 'user',
          content: turn.content,
        })),
        { role: 'user', content: options.userMessage },
      ],
    }),
  });

  if (!response.ok || !response.body) {
    throw new Error(`Arena AI request failed (${response.status}).`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith('data:')) continue;
      const payload = trimmed.slice(5).trim();
      if (!payload || payload === '[DONE]') continue;
      try {
        const parsed = JSON.parse(payload) as {
          choices?: { delta?: { content?: string } }[];
        };
        const text = parsed.choices?.[0]?.delta?.content;
        if (text) yield text;
      } catch {
        // Ignore malformed keep-alive chunks.
      }
    }
  }
}

/**
 * Streams a reply from the configured AI provider using the strict Jr.Panther
 * system instructions. Throws when no provider is configured or the request fails
 * so the caller can fall back to the verified offline engine.
 */
export async function* streamJrPantherAiAnswer(
  options: JrPantherStreamOptions,
  settings: AdminSettings = loadAdminSettings()
): AsyncGenerator<string> {
  if (settings.aiProvider === 'arena') {
    yield* streamArenaAnswer(options, settings);
    return;
  }
  if (settings.aiProvider === 'offline') {
    throw new Error('Jr.Panther is set to offline mode.');
  }
  yield* streamGeminiAnswer(options, settings);
}


/* ------------------------------------------------------------------ */
/* Arena AI — agent mode (tool-calling loop)                           */
/* ------------------------------------------------------------------ */

export interface ArenaAgentOptions {
  /** Conversation so far (user/assistant text only), oldest first. */
  history: JrPantherTurn[];
  /** The new user message. */
  userMessage: string;
  /** Current live site state (for the snapshot tool). */
  getState: () => PantherResumeState;
  /** Applies a state patch produced by a tool call. */
  setState: (next: PantherResumeState) => void;
  /** Optional callback so the UI can scroll to a section after a tool runs. */
  onScrollTo?: (elementId: string) => void;
  /** Called for every streamed text delta. */
  onText: (delta: string) => void;
  /** Optional abort signal. */
  signal?: AbortSignal;
  settings?: AdminSettings;
}

interface OpenAiToolCallDelta {
  index?: number;
  id?: string;
  type?: string;
  function?: { name?: string; arguments?: string };
}

async function postArenaChat(body: Record<string, unknown>, apiKey: string, base: string, signal?: AbortSignal) {
  return fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    signal,
    body: JSON.stringify(body),
  });
}

/**
 * Runs one Arena AI agent turn: streams assistant text and executes any tool
 * calls the model requests against the live site state. Loops until the model
 * produces a final answer (max 6 tool rounds).
 */
export async function runArenaAgentTurn(options: ArenaAgentOptions): Promise<void> {
  const settings = options.settings ?? loadAdminSettings();
  const apiKey = getArenaApiKey(settings);
  if (!apiKey) {
    throw new Error('Arena AI API key is not configured.');
  }
  const base = (settings.arenaBaseUrl || 'https://api.arena.ai/v1').replace(/\/+$/, '');
  const model = settings.arenaModel || DEFAULT_ARENA_MODEL_FALLBACK;
  const systemPrompt = getArenaAiSystemPrompt(settings);

  const messages: Record<string, unknown>[] = [
    {
      role: 'system',
      content:
        systemPrompt +
        '\n\nCurrent live site snapshot (JSON):\n' +
        buildArenaSiteSnapshot(options.getState()),
    },
    ...options.history.map((turn) => ({
      role: turn.role === 'assistant' ? 'assistant' : 'user',
      content: turn.content,
    })),
    { role: 'user', content: options.userMessage },
  ];

  const tools = toOpenAiTools();

  for (let round = 0; round < 6; round += 1) {
    if (options.signal?.aborted) return;

    const response = await postArenaChat(
      { model, stream: true, temperature: 0.3, messages, tools, tool_choice: 'auto' },
      apiKey,
      base,
      options.signal
    );

    if (!response.ok || !response.body) {
      throw new Error(`Arena AI request failed (${response.status}).`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let assistantText = '';
    const toolCalls: { id: string; name: string; arguments: string }[] = [];

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data:')) continue;
        const payload = trimmed.slice(5).trim();
        if (!payload || payload === '[DONE]') continue;
        try {
          const parsed = JSON.parse(payload) as {
            choices?: {
              delta?: {
                content?: string;
                tool_calls?: OpenAiToolCallDelta[];
              };
            }[];
          };
          const delta = parsed.choices?.[0]?.delta;
          if (!delta) continue;
          if (delta.content) {
            assistantText += delta.content;
            options.onText(delta.content);
          }
          if (Array.isArray(delta.tool_calls)) {
            for (const tc of delta.tool_calls) {
              const index = typeof tc.index === 'number' ? tc.index : 0;
              if (!toolCalls[index]) {
                toolCalls[index] = {
                  id: tc.id || `call_${index}`,
                  name: tc.function?.name || '',
                  arguments: '',
                };
              }
              if (tc.id) toolCalls[index].id = tc.id;
              if (tc.function?.name) toolCalls[index].name += tc.function.name;
              if (tc.function?.arguments) toolCalls[index].arguments += tc.function.arguments;
            }
          }
        } catch {
          // Ignore malformed keep-alive chunks.
        }
      }
    }

    const pending = toolCalls.filter((c) => c && c.name);
    if (pending.length === 0) {
      // Final answer reached.
      return;
    }

    // Record the assistant tool-call turn, then execute each tool.
    messages.push({
      role: 'assistant',
      content: assistantText || null,
      tool_calls: pending.map((c) => ({
        id: c.id,
        type: 'function',
        function: { name: c.name, arguments: c.arguments || '{}' },
      })),
    });

    for (const call of pending) {
      let args: Record<string, unknown> = {};
      try {
        args = JSON.parse(call.arguments || '{}') as Record<string, unknown>;
      } catch {
        args = {};
      }

      if (call.name === 'get_site_snapshot') {
        messages.push({
          role: 'tool',
          tool_call_id: call.id,
          content: buildArenaSiteSnapshot(options.getState()),
        });
        continue;
      }

      const outcome = applyArenaToolCall(
        { name: call.name, arguments: args } satisfies ArenaToolCall,
        options.getState()
      );
      options.setState(outcome.state);
      if (outcome.scrollTo) options.onScrollTo?.(outcome.scrollTo);
      messages.push({
        role: 'tool',
        tool_call_id: call.id,
        content: JSON.stringify({ ok: true, summary: outcome.summary }),
      });
    }
  }
}

const DEFAULT_ARENA_MODEL_FALLBACK = 'gpt-4o-mini';
