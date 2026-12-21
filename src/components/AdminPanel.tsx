import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  Bot,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogOut,
  Save,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { DEFAULT_PANTHER_STATE, type PantherResumeState } from '../data/pantherData';
import {
  DEFAULT_ADMIN_SETTINGS,
  DEFAULT_ARENA_BASE_URL,
  DEFAULT_ARENA_MODEL,
  DEFAULT_GEMINI_MODEL,
  getAdminPasscode,
  getEnvGeminiKey,
  isAdminUnlocked,
  loadAdminSettings,
  saveAdminSettings,
  setAdminUnlocked,
  type AdminSettings,
  type AiProviderId,
} from '../utils/adminSettings';

interface AdminPanelProps {
  open: boolean;
  onClose: () => void;
  resumeState: PantherResumeState;
  onResetSiteContent: () => void;
  onOpenEditMode: () => void;
}

const INPUT_CLASS =
  'w-full mt-1.5 rounded-lg bg-[#101016] border border-[#2b2b3a] px-3 py-2 text-sm text-[#F2F2F8] placeholder:text-[#6b6b80] outline-none focus:border-[#EA0044] transition-colors';

const LABEL_CLASS = 'block text-xs font-mono text-[#9a9aae]';

export function AdminPanel({
  open,
  onClose,
  resumeState,
  onResetSiteContent,
  onOpenEditMode,
}: AdminPanelProps) {
  const [unlocked, setUnlocked] = useState<boolean>(() => isAdminUnlocked());
  const [passcode, setPasscode] = useState('');
  const [passError, setPassError] = useState('');

  const [settings, setSettings] = useState<AdminSettings>(() => loadAdminSettings());
  const [showGeminiKey, setShowGeminiKey] = useState(false);
  const [showArenaKey, setShowArenaKey] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const [testState, setTestState] = useState<'idle' | 'testing' | 'ok' | 'error'>('idle');
  const [testMessage, setTestMessage] = useState('');

  const envGeminiPresent = Boolean(getEnvGeminiKey());

  useEffect(() => {
    if (!open) return;
    setSettings(loadAdminSettings());
    setUnlocked(isAdminUnlocked());
    setPasscode('');
    setPassError('');
    setSavedNotice(false);
    setTestState('idle');
    setTestMessage('');
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleUnlock = (e: FormEvent) => {
    e.preventDefault();
    if (passcode.trim() === getAdminPasscode()) {
      setAdminUnlocked(true);
      setUnlocked(true);
      setPassError('');
      setPasscode('');
    } else {
      setPassError('Wrong passcode. Try again.');
    }
  };

  const handleLock = () => {
    setAdminUnlocked(false);
    setUnlocked(false);
  };

  const handleSave = () => {
    saveAdminSettings(settings);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleResetAi = () => {
    const next: AdminSettings = {
      ...DEFAULT_ADMIN_SETTINGS,
      aiProvider: DEFAULT_ADMIN_SETTINGS.aiProvider,
    };
    setSettings(next);
    saveAdminSettings(next);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleTestConnection = useCallback(async () => {
    setTestState('testing');
    setTestMessage('');

    try {
      if (settings.aiProvider === 'offline') {
        setTestState('error');
        setTestMessage('Jr.Panther is set to Offline Verified Engine — no AI key required.');
        return;
      }

      if (settings.aiProvider === 'arena') {
        const apiKey = settings.arenaApiKey.trim();
        if (!apiKey) {
          setTestState('error');
          setTestMessage('Please enter your Arena AI API key first.');
          return;
        }
        const base = (settings.arenaBaseUrl || DEFAULT_ARENA_BASE_URL).replace(/\/+$/, '');
        const res = await fetch(`${base}/models`, {
          headers: { Authorization: `Bearer ${apiKey}` },
        });
        if (res.ok) {
          setTestState('ok');
          setTestMessage('Arena AI connection successful. Key is valid.');
        } else {
          setTestState('error');
          setTestMessage(`Arena AI responded with status ${res.status}. Check your key and base URL.`);
        }
        return;
      }

      const apiKey = settings.geminiApiKey.trim() || getEnvGeminiKey();
      if (!apiKey) {
        setTestState('error');
        setTestMessage('Please enter a Gemini API key first (or set GEMINI_API_KEY in .env).');
        return;
      }

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
          settings.geminiModel || DEFAULT_GEMINI_MODEL
        )}?key=${encodeURIComponent(apiKey)}`
      );
      if (res.ok) {
        setTestState('ok');
        setTestMessage('Gemini connection successful. Key is valid.');
      } else {
        setTestState('error');
        setTestMessage(`Gemini responded with status ${res.status}. Check your API key.`);
      }
    } catch {
      setTestState('error');
      setTestMessage('Connection test failed. Check your internet connection, key, or endpoint URL.');
    }
  }, [settings]);

  if (!open) return null;

  const providerLabels: Record<AiProviderId, string> = {
    gemini: 'Google Gemini',
    arena: 'Arena AI',
    offline: 'Offline Verified Engine',
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6 bg-black/80"
      role="dialog"
      aria-modal="true"
      aria-label="Admin Panel"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[92dvh] flex flex-col overflow-hidden rounded-2xl shadow-[0_24px_80px_rgba(0,0,0,0.7)]"
        style={{ backgroundColor: '#141419', border: '1px solid #262632' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between gap-3 px-5 py-4 shrink-0"
          style={{ backgroundColor: '#191920', borderBottom: '1px solid #262632' }}
        >
          <div className="flex items-center gap-3">
            <span
              className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'rgba(234, 0, 68, 0.14)' }}
            >
              <Settings className="w-4.5 h-4.5" style={{ color: '#EA0044' }} />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#F4F4FA] leading-tight">
                Admin Panel
              </p>
              <p className="text-[11px] text-[#9A9AAB] leading-tight mt-0.5">
                Jr.Panther AI &amp; site settings
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {unlocked && (
              <button
                type="button"
                onClick={handleLock}
                aria-label="Lock admin panel"
                title="Lock panel"
                className="p-1.5 rounded-lg text-[#A5A5B5] hover:text-[#F4F4FA] hover:bg-white/5 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close admin panel"
              className="p-1.5 rounded-lg text-[#A5A5B5] hover:text-[#F4F4FA] hover:bg-white/5 transition-colors cursor-pointer"
            >
              <X className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
          {!unlocked ? (
            <form onSubmit={handleUnlock} className="max-w-sm mx-auto py-6 space-y-4 text-center">
              <div
                className="w-12 h-12 rounded-xl mx-auto flex items-center justify-center"
                style={{ backgroundColor: 'rgba(234, 0, 68, 0.14)' }}
              >
                <Lock className="w-5 h-5" style={{ color: '#EA0044' }} />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#F4F4FA]">Admin access required</p>
                <p className="text-xs text-[#9A9AAB] mt-1">
                  Enter the admin passcode to manage Jr.Panther&apos;s AI settings.
                </p>
              </div>
              <div>
                <input
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Admin passcode"
                  aria-label="Admin passcode"
                  autoFocus
                  className={INPUT_CLASS + ' text-center tracking-widest'}
                />
                {passError && (
                  <p className="mt-2 text-xs text-[#FF6B8F]">{passError}</p>
                )}
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg text-sm font-semibold cursor-pointer"
                style={{ backgroundColor: '#EA0044', color: '#fff' }}
              >
                Unlock Admin Panel
              </button>
              <p className="text-[11px] text-[#6f6f84]">
                Default passcode: <span className="font-mono text-[#B5B5C6]">panther742</span>{' '}
                (override with <span className="font-mono">VITE_ADMIN_PASSCODE</span> in .env)
              </p>
            </form>
          ) : (
            <>
              {/* AI Provider Section */}
              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" style={{ color: '#EA0044' }} />
                  <h3 className="text-sm font-semibold text-[#F4F4FA]">Jr.Panther AI Engine</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2" role="radiogroup" aria-label="AI provider">
                  {(['gemini', 'arena', 'offline'] as AiProviderId[]).map((id) => {
                    const active = settings.aiProvider === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => {
                          setSettings({ ...settings, aiProvider: id });
                          setTestState('idle');
                          setTestMessage('');
                        }}
                        className={`px-3 py-2.5 rounded-lg text-xs font-medium text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#2a1520] border border-[#EA0044] text-[#F4F4FA]'
                            : 'bg-[#101016] border border-[#2b2b3a] text-[#B5B5C6] hover:border-[#3d3d50]'
                        }`}
                      >
                        {providerLabels[id]}
                        {id === 'offline' && (
                          <span className="block text-[10px] text-[#85859a] mt-0.5">
                            Built-in answers, no key
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {settings.aiProvider === 'gemini' && (
                  <div className="space-y-3 rounded-xl bg-[#18181f] border border-[#262632] p-4">
                    <label className="block">
                      <span className={LABEL_CLASS}>Gemini API Key</span>
                      <div className="relative">
                        <input
                          type={showGeminiKey ? 'text' : 'password'}
                          value={settings.geminiApiKey}
                          onChange={(e) =>
                            setSettings({ ...settings, geminiApiKey: e.target.value })
                          }
                          placeholder={
                            envGeminiPresent
                              ? 'Using GEMINI_API_KEY from .env (optional override)'
                              : 'AIza... paste your Gemini API key'
                          }
                          className={INPUT_CLASS + ' pr-10 font-mono text-xs'}
                        />
                        <button
                          type="button"
                          onClick={() => setShowGeminiKey((v) => !v)}
                          aria-label={showGeminiKey ? 'Hide Gemini key' : 'Show Gemini key'}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8b8ba0] hover:text-[#F4F4FA] cursor-pointer"
                        >
                          {showGeminiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </label>
                    <label className="block">
                      <span className={LABEL_CLASS}>Gemini Model</span>
                      <input
                        type="text"
                        value={settings.geminiModel}
                        onChange={(e) =>
                          setSettings({ ...settings, geminiModel: e.target.value })
                        }
                        placeholder={DEFAULT_GEMINI_MODEL}
                        className={INPUT_CLASS + ' font-mono text-xs'}
                      />
                    </label>
                    {envGeminiPresent && (
                      <p className="text-[11px] text-[#7fb87f] flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5" />
                        GEMINI_API_KEY is already present in the environment.
                      </p>
                    )}
                  </div>
                )}

                {settings.aiProvider === 'arena' && (
                  <div className="space-y-3 rounded-xl bg-[#18181f] border border-[#262632] p-4">
                    <label className="block">
                      <span className={LABEL_CLASS}>Arena AI API Key</span>
                      <div className="relative">
                        <input
                          type={showArenaKey ? 'text' : 'password'}
                          value={settings.arenaApiKey}
                          onChange={(e) =>
                            setSettings({ ...settings, arenaApiKey: e.target.value })
                          }
                          placeholder="Paste your Arena AI API key"
                          className={INPUT_CLASS + ' pr-10 font-mono text-xs'}
                        />
                        <button
                          type="button"
                          onClick={() => setShowArenaKey((v) => !v)}
                          aria-label={showArenaKey ? 'Hide Arena key' : 'Show Arena key'}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8b8ba0] hover:text-[#F4F4FA] cursor-pointer"
                        >
                          {showArenaKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="block">
                        <span className={LABEL_CLASS}>Base URL</span>
                        <input
                          type="url"
                          value={settings.arenaBaseUrl}
                          onChange={(e) =>
                            setSettings({ ...settings, arenaBaseUrl: e.target.value })
                          }
                          placeholder={DEFAULT_ARENA_BASE_URL}
                          className={INPUT_CLASS + ' font-mono text-xs'}
                        />
                      </label>
                      <label className="block">
                        <span className={LABEL_CLASS}>Model</span>
                        <input
                          type="text"
                          value={settings.arenaModel}
                          onChange={(e) =>
                            setSettings({ ...settings, arenaModel: e.target.value })
                          }
                          placeholder={DEFAULT_ARENA_MODEL}
                          className={INPUT_CLASS + ' font-mono text-xs'}
                        />
                      </label>
                    </div>
                    <p className="text-[11px] text-[#9A9AAB] leading-relaxed">
                      Uses an OpenAI-compatible <span className="font-mono">/chat/completions</span>{' '}
                      endpoint with streaming. Set the exact base URL and model id from your Arena AI
                      dashboard.
                    </p>
                  </div>
                )}

                {settings.aiProvider === 'offline' && (
                  <div className="rounded-xl bg-[#18181f] border border-[#262632] p-4 text-xs text-[#B5B5C6] leading-relaxed">
                    Jr.Panther will answer from the built-in verified knowledge base (strict
                    answers, English + Hinglish). No API key is needed and no data leaves the
                    browser.
                  </div>
                )}

                {/* Test connection row */}
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleTestConnection}
                    disabled={testState === 'testing'}
                    className="px-3.5 py-2 rounded-lg text-xs font-medium bg-[#23232e] text-[#E8E8F0] hover:bg-[#2e2e3c] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {testState === 'testing' ? 'Testing...' : 'Test Connection'}
                  </button>
                  {testState === 'ok' && (
                    <span className="text-xs text-[#5ee08a] flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5" /> {testMessage}
                    </span>
                  )}
                  {testState === 'error' && (
                    <span className="text-xs text-[#FF7A9E] flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5" /> {testMessage}
                    </span>
                  )}
                </div>
              </section>

              {/* System Prompt section */}
              <section className="space-y-3">
                <div className="flex items-center gap-2">
                  <Bot className="w-4 h-4" style={{ color: '#EA0044' }} />
                  <h3 className="text-sm font-semibold text-[#F4F4FA]">
                    Jr.Panther System Prompt (optional override)
                  </h3>
                </div>
                <textarea
                  rows={5}
                  value={settings.customSystemPrompt}
                  onChange={(e) =>
                    setSettings({ ...settings, customSystemPrompt: e.target.value })
                  }
                  placeholder="Leave blank to use the built-in strict knowledge prompt for Parth M Kachhad."
                  aria-label="Custom system prompt"
                  className={INPUT_CLASS + ' font-mono text-xs leading-relaxed resize-y'}
                />
                <p className="text-[11px] text-[#7d7d92]">
                  Only applies when Gemini or Arena AI is active. The offline engine always uses
                  the built-in verified facts.
                </p>
              </section>

              {/* Site content section */}
              <section className="space-y-3">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4" style={{ color: '#EA0044' }} />
                  <h3 className="text-sm font-semibold text-[#F4F4FA]">Site Content</h3>
                </div>
                <div className="rounded-xl bg-[#18181f] border border-[#262632] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#E8E8F0] font-medium">
                      Current profile: {resumeState.name} · {resumeState.professionalTitle}
                    </p>
                    <p className="text-[11px] text-[#9A9AAB] mt-0.5">
                      Edit name, about, experience, services, projects &amp; contact details inline.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenEditMode();
                    }}
                    className="px-3.5 py-2 rounded-lg text-xs font-medium bg-[#23232e] text-[#E8E8F0] hover:bg-[#2e2e3c] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Open Edit Mode
                  </button>
                </div>
                <button
                  type="button"
                  onClick={onResetSiteContent}
                  className="px-3.5 py-2 rounded-lg text-xs font-medium bg-[#2a1a1f] border border-[#EA0044]/40 text-[#FF8FAD] hover:bg-[#361f27] transition-colors cursor-pointer"
                >
                  Reset site content to defaults
                </button>
              </section>
            </>
          )}
        </div>

        {/* Footer */}
        {unlocked && (
          <div
            className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 shrink-0"
            style={{ backgroundColor: '#191920', borderTop: '1px solid #262632' }}
          >
            <button
              type="button"
              onClick={handleResetAi}
              className="px-3.5 py-2 rounded-lg text-xs font-medium text-[#B5B5C6] hover:text-[#F4F4FA] hover:bg-white/5 transition-colors cursor-pointer"
            >
              Reset AI settings
            </button>
            <div className="flex items-center gap-3">
              {savedNotice && (
                <span className="text-xs text-[#5ee08a] flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5" /> Saved
                </span>
              )}
              <button
                type="button"
                onClick={handleSave}
                className="px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                style={{ backgroundColor: '#EA0044', color: '#fff' }}
              >
                <Save className="w-3.5 h-3.5" />
                Save Settings
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
