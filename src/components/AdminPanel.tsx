import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Check,
  Edit3,
  Eye,
  EyeOff,
  LogOut,
  RotateCcw,
  Save,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { type PantherResumeState } from '../data/pantherData';
import {
  DEFAULT_ADMIN_SETTINGS,
  DEFAULT_ARENA_BASE_URL,
  DEFAULT_ARENA_MODEL,
  DEFAULT_GEMINI_MODEL,
  getEnvGeminiKey,
  loadAdminSettings,
  saveAdminSettings,
  type AdminSettings,
  type AiProviderId,
} from '../utils/adminSettings';

interface AdminPanelProps {
  open: boolean;
  onClose: () => void;
  resumeState: PantherResumeState;
  isEditMode: boolean;
  onToggleEditMode: () => void;
  onResetSiteContent: () => void;
}

// Minecraft yellow theme tokens (matches the portfolio's pixel-bevel design system).
const GOLD = '#F5B000';
const GOLD_LIGHT = '#FFE37A';
const GOLD_DARK = '#9E6B00';
const INK = '#121512';

const INPUT_CLASS =
  'w-full mt-1.5 px-3 py-2 text-sm text-[#F2F4EE] placeholder:text-[#6E7A6C] outline-none transition-colors bg-[#111411] border-2 border-[#090B09] shadow-[inset_2px_2px_0_rgba(0,0,0,0.72),inset_-2px_-2px_0_rgba(255,255,255,0.08)] focus:border-[#F5B000]';

const LABEL_CLASS = 'block text-xs font-mono text-[#9EA89A]';

const MC_BTN =
  'mc-btn px-3.5 py-2 text-xs font-medium text-[#E7ECE4] cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0';

const GOLD_BTN_STYLE = {
  backgroundColor: GOLD,
  color: INK,
  border: '2px solid #090B09',
  boxShadow: `inset 2px 2px 0 ${GOLD_LIGHT}, inset -2px -3px 0 ${GOLD_DARK}`,
} as const;

export function AdminPanel({
  open,
  onClose,
  resumeState,
  isEditMode,
  onToggleEditMode,
  onResetSiteContent,
}: AdminPanelProps) {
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

  const handleLock = () => {
    onClose();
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
        className="mc-stone-bg w-full max-w-2xl max-h-[92dvh] flex flex-col overflow-hidden"
        style={{
          border: '2px solid #090B09',
          boxShadow:
            'inset 2px 2px 0 rgba(255,255,255,0.08), inset -2px -2px 0 rgba(0,0,0,0.6), 0 24px 80px rgba(0,0,0,0.75)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header — Minecraft gold bar */}
        <div
          className="flex items-center justify-between gap-3 px-5 py-4 shrink-0"
          style={{
            backgroundColor: GOLD,
            borderBottom: '2px solid #090B09',
            boxShadow: `inset 0 2px 0 ${GOLD_LIGHT}, inset 0 -3px 0 ${GOLD_DARK}`,
          }}
        >
          <div className="flex items-center gap-3">
            <span
              className="w-9 h-9 flex items-center justify-center shrink-0 text-[#121512]"
              style={{
                backgroundColor: GOLD_LIGHT,
                border: '2px solid #090B09',
                boxShadow: `inset 1px 1px 0 #FFF2B8, inset -2px -2px 0 ${GOLD_DARK}`,
              }}
            >
              <Settings className="w-4.5 h-4.5" strokeWidth={2.5} />
            </span>
            <div>
              <p className="font-display text-sm font-bold text-[#121512] leading-tight">
                Admin Panel
              </p>
              <p className="text-[11px] text-[#3B2B00] font-mono font-semibold leading-tight mt-0.5">
                Jr.Panther AI &amp; site settings
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleLock}
              aria-label="Lock admin panel"
              title="Lock panel"
              className="p-1.5 text-[#121512] hover:text-[#5A3F00] cursor-pointer"
            >
              <LogOut className="w-4 h-4" strokeWidth={2.5} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close admin panel"
              className="p-1.5 text-[#121512] hover:text-[#5A3F00] cursor-pointer"
            >
              <X className="w-4.5 h-4.5" strokeWidth={2.5} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
          {/* AI Provider Section */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" style={{ color: GOLD }} />
              <h3 className="font-display text-sm font-bold text-[#F2F4EE]">
                Jr.Panther AI Engine
              </h3>
            </div>

            <div
              className="grid grid-cols-1 sm:grid-cols-3 gap-2"
              role="radiogroup"
              aria-label="AI provider"
            >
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
                    className={`px-3 py-2.5 text-xs font-medium text-left transition-colors cursor-pointer border-2 border-[#090B09] ${
                      active
                        ? 'text-[#121512] font-bold'
                        : 'bg-[#1B201C] text-[#C7D2C4] hover:bg-[#242B25] shadow-[inset_2px_2px_0_rgba(255,255,255,0.10),inset_-2px_-2px_0_rgba(0,0,0,0.55)]'
                    }`}
                    style={
                      active
                        ? {
                            backgroundColor: GOLD,
                            boxShadow: `inset 2px 2px 0 ${GOLD_LIGHT}, inset -2px -2px 0 ${GOLD_DARK}`,
                          }
                        : undefined
                    }
                  >
                    {providerLabels[id]}
                    {id === 'offline' && (
                      <span
                        className={`block text-[10px] mt-0.5 ${
                          active ? 'text-[#3B2B00]' : 'text-[#8B978A]'
                        }`}
                      >
                        Built-in answers, no key
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {settings.aiProvider === 'gemini' && (
              <div className="mc-panel-elevated p-4 space-y-3">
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
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8E9B8B] hover:text-[#F5B000] cursor-pointer"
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
                  <p className="text-[11px] text-[#59A832] flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5" />
                    GEMINI_API_KEY is already present in the environment.
                  </p>
                )}
              </div>
            )}

            {settings.aiProvider === 'arena' && (
              <div className="mc-panel-elevated p-4 space-y-3">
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
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8E9B8B] hover:text-[#F5B000] cursor-pointer"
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
                <p className="text-[11px] text-[#9BA698] leading-relaxed">
                  Uses an OpenAI-compatible <span className="font-mono text-[#FFD04D]">/chat/completions</span>{' '}
                  endpoint with streaming. Set the exact base URL and model id from your Arena AI
                  dashboard.
                </p>
              </div>
            )}

            {settings.aiProvider === 'offline' && (
              <div className="mc-panel-elevated p-4 text-xs text-[#C7D2C4] leading-relaxed">
                Jr.Panther will answer from the built-in verified knowledge base (strict answers,
                English + Hinglish). No API key is needed and no data leaves the browser.
              </div>
            )}

            {/* Test connection row */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleTestConnection}
                disabled={testState === 'testing'}
                className={MC_BTN}
              >
                {testState === 'testing' ? 'Testing...' : 'Test Connection'}
              </button>
              {testState === 'ok' && (
                <span className="text-xs text-[#7BE356] flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5" /> {testMessage}
                </span>
              )}
              {testState === 'error' && (
                <span className="text-xs text-[#FCA5A5] flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" /> {testMessage}
                </span>
              )}
            </div>
          </section>

          {/* System Prompt section */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Bot className="w-4 h-4" style={{ color: GOLD }} />
              <h3 className="font-display text-sm font-bold text-[#F2F4EE]">
                Jr.Panther System Prompt (optional override)
              </h3>
            </div>
            <textarea
              rows={5}
              value={settings.customSystemPrompt}
              onChange={(e) =>
                setSettings({ ...settings, customSystemPrompt: e.target.value })
              }
              placeholder="Leave blank to use the built-in strict knowledge prompt for Panther (Parth Ahir)."
              aria-label="Custom system prompt"
              className={INPUT_CLASS + ' font-mono text-xs leading-relaxed resize-y'}
            />
            <p className="text-[11px] text-[#8B978A]">
              Only applies when Gemini or Arena AI is active. The offline engine always uses the
              built-in verified facts.
            </p>
          </section>

          {/* Site content section */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4" style={{ color: GOLD }} />
              <h3 className="font-display text-sm font-bold text-[#F2F4EE]">Site Content</h3>
            </div>
            <div className="mc-panel-elevated p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs text-[#F2F4EE] font-medium">
                  Current profile: {resumeState.name} · {resumeState.professionalTitle}
                </p>
                <p className="text-[11px] text-[#9BA698] mt-0.5">
                  {isEditMode
                    ? 'Edit Mode is ON — every section heading, subtitle, text, image and card on the page is editable. Close this panel and edit anything directly on the site. Changes save automatically.'
                    : 'Turn on Edit Mode to edit every heading, subtitle, text, image and card on the site (About, Experience, Software, Foundation, Services, Gallery, Contact) inline on the page.'}
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleEditMode}
                className={`px-3.5 py-2 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                  isEditMode ? 'mc-btn-emerald' : MC_BTN
                }`}
              >
                {isEditMode ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Done Editing</span>
                  </>
                ) : (
                  <>
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Mode</span>
                  </>
                )}
              </button>
            </div>
            <button
              type="button"
              onClick={onResetSiteContent}
              className="px-3.5 py-2 text-xs font-medium bg-[#3A2420] border-2 border-[#090B09] text-[#FCA5A5] hover:bg-[#472B26] transition-colors cursor-pointer shadow-[inset_2px_2px_0_rgba(255,255,255,0.10),inset_-2px_-2px_0_rgba(0,0,0,0.45)] inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset site content to defaults</span>
            </button>
          </section>
        </div>

        {/* Footer */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 shrink-0"
          style={{
            backgroundColor: '#181D19',
            borderTop: '2px solid #090B09',
          }}
        >
          <button type="button" onClick={handleResetAi} className={MC_BTN}>
            Reset AI settings
          </button>
          <div className="flex items-center gap-3">
            {savedNotice && (
              <span className="text-xs text-[#7BE356] flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" /> Saved
              </span>
            )}
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-2 text-xs font-display font-bold inline-flex items-center gap-1.5 cursor-pointer"
              style={GOLD_BTN_STYLE}
            >
              <Save className="w-3.5 h-3.5" />
              Save Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
