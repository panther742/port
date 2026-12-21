import { JR_PANTHER_SYSTEM_PROMPT } from '../data/jrPantherData';
import { getEnvGeminiKey, loadAdminSettings, type AdminSettings } from './adminSettings';
import type { JrPantherTurn } from './jrPantherEngine';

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
  return custom || JR_PANTHER_SYSTEM_PROMPT;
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
      maxOutputTokens: 1200,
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
