/**
 * Admin Panel settings for the portfolio.
 * Stored in localStorage so Parth can switch AI providers / keys / system prompt
 * directly from the website without redeploying.
 */

export type AiProviderId = 'gemini' | 'arena' | 'offline';

export interface AdminSettings {
  /** Selected AI engine for Jr.Panther. */
  aiProvider: AiProviderId;
  /** Google Gemini API key for the gemini provider. */
  geminiApiKey: string;
  /** Gemini model id. */
  geminiModel: string;
  /** Arena AI API key for the arena provider. */
  arenaApiKey: string;
  /** OpenAI-compatible Arena AI endpoint. */
  arenaBaseUrl: string;
  /** Arena AI model id. */
  arenaModel: string;
  /** Optional custom override for Jr.Panther's system prompt. Empty = use default. */
  customSystemPrompt: string;
}

export const ADMIN_SETTINGS_STORAGE_KEY = 'panther_admin_settings_v1';
export const ADMIN_SESSION_KEY = 'panther_admin_unlocked_v1';

/** Default admin passcode — can be overridden with VITE_ADMIN_PASSCODE in .env. */
export const DEFAULT_ADMIN_PASSCODE = 'panther742';

export const DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash';
export const DEFAULT_ARENA_BASE_URL = 'https://api.arena.ai/v1';
export const DEFAULT_ARENA_MODEL = 'gpt-4o-mini';

export const DEFAULT_ADMIN_SETTINGS: AdminSettings = {
  aiProvider: 'gemini',
  geminiApiKey: '',
  geminiModel: DEFAULT_GEMINI_MODEL,
  arenaApiKey: '',
  arenaBaseUrl: DEFAULT_ARENA_BASE_URL,
  arenaModel: DEFAULT_ARENA_MODEL,
  customSystemPrompt: '',
};

export function getEnvGeminiKey(): string {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  const fromEnv = env?.VITE_GEMINI_API_KEY ?? env?.GEMINI_API_KEY;
  if (fromEnv && fromEnv.trim() && fromEnv !== 'MY_GEMINI_API_KEY') {
    return fromEnv.trim();
  }
  return '';
}

export function getAdminPasscode(): string {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  const fromEnv = env?.VITE_ADMIN_PASSCODE;
  if (fromEnv && fromEnv.trim()) return fromEnv.trim();
  return DEFAULT_ADMIN_PASSCODE;
}

export function parseAdminSettings(raw: string | null): AdminSettings {
  if (!raw) return { ...DEFAULT_ADMIN_SETTINGS };
  try {
    const parsed = JSON.parse(raw) as Partial<AdminSettings>;
    if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_ADMIN_SETTINGS };
    const provider: AiProviderId =
      parsed.aiProvider === 'arena' || parsed.aiProvider === 'offline' || parsed.aiProvider === 'gemini'
        ? parsed.aiProvider
        : DEFAULT_ADMIN_SETTINGS.aiProvider;
    return {
      ...DEFAULT_ADMIN_SETTINGS,
      ...parsed,
      aiProvider: provider,
      geminiModel: (parsed.geminiModel || '').trim() || DEFAULT_GEMINI_MODEL,
      arenaBaseUrl: (parsed.arenaBaseUrl || '').trim() || DEFAULT_ARENA_BASE_URL,
      arenaModel: (parsed.arenaModel || '').trim() || DEFAULT_ARENA_MODEL,
    };
  } catch {
    return { ...DEFAULT_ADMIN_SETTINGS };
  }
}

export function loadAdminSettings(): AdminSettings {
  if (typeof window === 'undefined') return { ...DEFAULT_ADMIN_SETTINGS };
  try {
    return parseAdminSettings(window.localStorage.getItem(ADMIN_SETTINGS_STORAGE_KEY));
  } catch {
    return { ...DEFAULT_ADMIN_SETTINGS };
  }
}

export function saveAdminSettings(settings: AdminSettings): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(ADMIN_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    window.dispatchEvent(new CustomEvent('panther-admin-settings-changed'));
    return true;
  } catch {
    return false;
  }
}

export function isAdminUnlocked(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function setAdminUnlocked(unlocked: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (unlocked) {
      window.sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
    } else {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    }
  } catch {
    // ignore storage errors
  }
}
