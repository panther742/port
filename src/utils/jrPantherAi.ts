import { JR_PANTHER_SYSTEM_PROMPT } from '../data/jrPantherData';
import type { JrPantherTurn } from './jrPantherEngine';

/**
 * Reads the Gemini API key from Vite env (.env / AI Studio runtime injection)
 * with a window override for static hosting setups.
 */
export function getGeminiApiKey(): string {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  const fromEnv = env?.VITE_GEMINI_API_KEY ?? env?.GEMINI_API_KEY;
  if (fromEnv && fromEnv.trim() && fromEnv !== 'MY_GEMINI_API_KEY') {
    return fromEnv.trim();
  }
  if (typeof window !== 'undefined') {
    const override = (window as unknown as { GEMINI_API_KEY?: string }).GEMINI_API_KEY;
    if (override && override.trim() && override !== 'MY_GEMINI_API_KEY') {
      return override.trim();
    }
  }
  return '';
}

export function isJrPantherAiConfigured(): boolean {
  return getGeminiApiKey().length > 0;
}

const JR_PANTHER_MODEL = 'gemini-2.5-flash';

export interface JrPantherStreamOptions {
  /** Prior conversation turns, oldest first. */
  history: JrPantherTurn[];
  /** Latest user message. */
  userMessage: string;
  /** Optional abort signal for cancelling the stream. */
  signal?: AbortSignal;
}

/**
 * Streams a reply from Gemini using the strict Jr.Panther system instructions.
 * Yields incremental text chunks as they arrive.
 */
export async function* streamJrPantherAiAnswer(
  options: JrPantherStreamOptions
): AsyncGenerator<string> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error('Jr.Panther AI is not configured.');
  }

  // Loaded on demand so the Gemini SDK is code-split out of the main bundle
  // and only downloaded when an API key is actually configured.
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
    model: JR_PANTHER_MODEL,
    contents,
    config: {
      systemInstruction: JR_PANTHER_SYSTEM_PROMPT,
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
