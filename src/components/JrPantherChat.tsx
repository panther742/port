import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { ArrowUp, Brain, X } from 'lucide-react';
import { JR_PANTHER_NAME } from '../data/jrPantherData';
import { ARENA_AI_NAME } from '../data/arenaAiData';
import type { PantherResumeState } from '../data/pantherData';
import {
  buildNonRepeatingJrPantherAnswer,
  tokenizeForStreaming,
  type JrPantherTurn,
} from '../utils/jrPantherEngine';
import {
  getJrPantherAiStatus,
  runArenaAgentTurn,
  streamJrPantherAiAnswer,
} from '../utils/jrPantherAi';
import {
  ADMIN_SECRET_CODE,
  EDIT_MODE_SECRET_CODE,
  loadAdminSettings,
  type AdminSettings,
} from '../utils/adminSettings';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface JrPantherChatProps {
  /** Opens the hidden Admin Panel (triggered by typing the secret code). */
  onOpenAdmin: () => void;
  /** Turns Edit Mode on right away (triggered by typing the edit secret code). */
  onOpenEditMode: () => void;
  /** Arena AI agent mode: read the live site state. */
  getSiteState: () => PantherResumeState;
  /** Arena AI agent mode: apply an edited site state. */
  onAgentUpdateState: (next: PantherResumeState) => void;
}

// Minecraft yellow theme — matches the portfolio's pixel-bevel design system.
const GOLD = '#F5B000';
const GOLD_LIGHT = '#FFE37A';
const GOLD_DARK = '#9E6B00';
const GOLD_INK = '#121512';
const WORD_DELAY_MS = 26;

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Renders a single line of assistant text with **bold**, `code`, clickable URLs
 * and clickable email addresses using the Minecraft gold theme.
 */
function renderInline(line: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern =
    /(\*\*[^*]+\*\*|`[^`]+`|https?:\/\/[^\s)]+|mailto:[^\s)]+|[\w.+-]+@[\w-]+\.[\w.-]+)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = pattern.exec(line)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(line.slice(lastIndex, match.index));
    }
    const token = match[0];
    const key = `${keyPrefix}-${idx++}`;

    if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={key} className="font-semibold text-[#FFE37A]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={key}
          className="px-1.5 py-0.5 bg-[#0F120F] border border-[#3A3020] text-[#FFD04D] font-mono text-[12px]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('http') || token.startsWith('mailto:')) {
      nodes.push(
        <a
          key={key}
          href={token}
          target={token.startsWith('mailto:') ? undefined : '_blank'}
          rel="noopener noreferrer"
          className="text-[#F5B000] underline underline-offset-2 hover:text-[#FFD04D] break-all"
        >
          {token}
        </a>
      );
    } else if (token.includes('@')) {
      nodes.push(
        <a
          key={key}
          href={`mailto:${token}`}
          className="text-[#F5B000] underline underline-offset-2 hover:text-[#FFD04D] break-all"
        >
          {token}
        </a>
      );
    } else {
      nodes.push(token);
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < line.length) {
    nodes.push(line.slice(lastIndex));
  }
  return nodes;
}

function AssistantText({ content, streaming }: { content: string; streaming: boolean }) {
  const lines = content.split('\n');

  return (
    <div className="text-[13.5px] leading-relaxed text-[#E9EDE4] whitespace-pre-wrap break-words">
      {lines.map((line, lineIdx) => {
        const isLastLine = lineIdx === lines.length - 1;
        if (line.trim() === '') {
          return <div key={lineIdx} className="h-2.5" />;
        }
        const bulletMatch = line.match(/^(\s*)([•\-*])\s+(.*)$/);
        if (bulletMatch) {
          const indent = (bulletMatch[1].length > 0 ? 1 : 0) * 14;
          return (
            <div key={lineIdx} className="flex gap-2" style={{ paddingLeft: indent }}>
              <span className="text-[#F5B000] shrink-0 select-none">▪</span>
              <span className="min-w-0">
                {renderInline(bulletMatch[3], `l${lineIdx}`)}
                {streaming && isLastLine && (
                  <span aria-hidden="true" className="jr-panther-cursor" />
                )}
              </span>
            </div>
          );
        }
        return (
          <div key={lineIdx}>
            {renderInline(line, `l${lineIdx}`)}
            {streaming && isLastLine && (
              <span aria-hidden="true" className="jr-panther-cursor" />
            )}
          </div>
        );
      })}
    </div>
  );
}

export function JrPantherChat({ onOpenAdmin, onOpenEditMode, getSiteState, onAgentUpdateState }: JrPantherChatProps) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const streamRunIdRef = useRef(0);
  const chatRootRef = useRef<HTMLDivElement | null>(null);
  const messagesRef = useRef<ChatMessage[]>([]);
  const isStreamingRef = useRef(false);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    isStreamingRef.current = isStreaming;
  }, [isStreaming]);

  const [settings, setSettings] = useState<AdminSettings>(() => loadAdminSettings());
  const aiStatus = useMemo(() => getJrPantherAiStatus(settings), [settings]);
  const aiConfigured = aiStatus.configured;

  // React to Admin Panel saves without needing a page reload.
  useEffect(() => {
    const onSettingsChanged = () => setSettings(loadAdminSettings());
    window.addEventListener('panther-admin-settings-changed', onSettingsChanged);
    window.addEventListener('storage', onSettingsChanged);
    return () => {
      window.removeEventListener('panther-admin-settings-changed', onSettingsChanged);
      window.removeEventListener('storage', onSettingsChanged);
    };
  }, []);

  // Esc closes the panel and cancels any in-flight reply.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        abortRef.current?.abort();
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  // Auto-grow the textarea up to its max height.
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 112)}px`;
  }, [input, open]);

  // Focus the input whenever the panel opens.
  useEffect(() => {
    if (open) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 80);
      return () => window.clearTimeout(id);
    }
  }, [open]);

  // Auto-scroll on new content.
  useEffect(() => {
    const node = scrollRef.current;
    if (node) {
      node.scrollTop = node.scrollHeight;
    }
  }, [messages, open]);

  // Clean up on unmount.
  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const pushAssistantChunk = useCallback((msgId: string, chunk: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, content: m.content + chunk } : m))
    );
  }, []);

  const runReply = useCallback(
    async (userMessage: string, history: JrPantherTurn[]) => {
      const runId = ++streamRunIdRef.current;
      const assistantId = `assistant-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setMessages((prev) => [...prev, { id: assistantId, role: 'assistant', content: '' }]);
      setIsStreaming(true);

      const controller = new AbortController();
      abortRef.current = controller;

      const streamWordByWord = async (fullText: string) => {
        const tokens = tokenizeForStreaming(fullText);
        for (const token of tokens) {
          if (runId !== streamRunIdRef.current || controller.signal.aborted) return;
          pushAssistantChunk(assistantId, token);
          await wait(WORD_DELAY_MS);
        }
      };

      let usedAi = false;
      const liveSettings = loadAdminSettings();
      if (getJrPantherAiStatus(liveSettings).configured && liveSettings.aiProvider === 'arena') {
        try {
          await runArenaAgentTurn({
            history,
            userMessage,
            getState: getSiteState,
            setState: onAgentUpdateState,
            onScrollTo: (elementId) => {
              document.getElementById(elementId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            },
            onText: (delta) => {
              if (runId !== streamRunIdRef.current || controller.signal.aborted) return;
              usedAi = true;
              pushAssistantChunk(assistantId, delta);
            },
            signal: controller.signal,
            settings: liveSettings,
          });
        } catch {
          usedAi = false;
        }
      } else if (getJrPantherAiStatus(liveSettings).configured) {
        try {
          const aiStream = streamJrPantherAiAnswer(
            {
              history,
              userMessage,
              signal: controller.signal,
            },
            loadAdminSettings()
          );
          for await (const chunk of aiStream) {
            if (runId !== streamRunIdRef.current || controller.signal.aborted) break;
            usedAi = true;
            pushAssistantChunk(assistantId, chunk);
          }
        } catch {
          // Fall back to the built-in verified answer engine below.
          usedAi = false;
        }
      }

      if (!usedAi && runId === streamRunIdRef.current && !controller.signal.aborted) {
        // If a partial AI reply already landed, restart cleanly with the verified engine.
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, content: '' } : m))
        );
        const assistantHistory = messagesRef.current
          .filter((m) => m.role === 'assistant' && m.content.trim().length > 0)
          .map((m) => m.content);
        await streamWordByWord(
          buildNonRepeatingJrPantherAnswer(userMessage, assistantHistory)
        );
      }

      if (runId === streamRunIdRef.current) {
        setIsStreaming(false);
        abortRef.current = null;
      }
    },
    [pushAssistantChunk, getSiteState, onAgentUpdateState]
  );

  // Close the chat when tapping/clicking anywhere outside the panel.
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent | MouseEvent) => {
      const target = event.target as Node | null;
      if (target && chatRootRef.current && !chatRootRef.current.contains(target)) {
        abortRef.current?.abort();
        setOpen(false);
      }
    };
    // Defer so the opening click itself does not immediately close the panel.
    const timer = window.setTimeout(() => {
      document.addEventListener('pointerdown', handlePointerDown);
      document.addEventListener('mousedown', handlePointerDown);
    }, 0);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [open]);

  const sendMessage = useCallback(
    (rawText: string) => {
      const text = rawText.trim();
      if (!text || isStreamingRef.current) return;

      // Secret code unlocks the hidden Admin Panel instead of chatting.
      if (text.toUpperCase() === ADMIN_SECRET_CODE) {
        setInput('');
        abortRef.current?.abort();
        setOpen(false);
        onOpenAdmin();
        return;
      }

      // Edit secret code turns Edit Mode on directly instead of chatting.
      if (text === EDIT_MODE_SECRET_CODE) {
        setInput('');
        abortRef.current?.abort();
        setOpen(false);
        onOpenEditMode();
        return;
      }

      const priorHistory: JrPantherTurn[] = messagesRef.current
        .filter((m) => m.content.trim().length > 0)
        .map((m) => ({ role: m.role, content: m.content }))
        .slice(-12);

      const userMsg: ChatMessage = {
        id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'user',
        content: text,
      };
      setMessages((prev) => [...prev, userMsg]);
      setInput('');
      void runReply(text, priorHistory);
    },
    [runReply, onOpenAdmin, onOpenEditMode]
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleInputKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const canSend = input.trim().length > 0 && !isStreaming;

  return (
    <>
      {/* Floating Trigger Button — Minecraft gold block */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close Arena AI chat' : 'Open Arena AI chat'}
        aria-expanded={open}
        className={`fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-50 inline-flex items-center gap-2 px-4 py-2.5 font-display text-xs sm:text-sm font-bold tracking-wide text-[#121512] whitespace-nowrap shrink-0 cursor-pointer transition-transform ${
          open ? 'scale-0 opacity-0 pointer-events-none' : 'scale-100 opacity-100 hover:-translate-y-0.5'
        }`}
        style={{
          backgroundColor: GOLD,
          border: '2px solid #090B09',
          boxShadow: `inset 2px 2px 0 ${GOLD_LIGHT}, inset -2px -3px 0 ${GOLD_DARK}, 0 6px 0 rgba(0,0,0,0.5), 0 12px 28px rgba(0,0,0,0.45)`,
        }}
      >
        <Brain className="w-4 h-4" strokeWidth={2.5} />
        <span>{ARENA_AI_NAME}</span>
      </button>

      {/* Chat Panel — Minecraft dark-stone + gold bevel theme */}
      {open && (
        <div ref={chatRootRef}>
        <div
          role="dialog"
          aria-modal="false"
          aria-label={`${ARENA_AI_NAME} assistant`}
          className="mc-stone-bg fixed z-50 bottom-3 right-3 left-3 sm:left-auto sm:bottom-5 sm:right-5 sm:w-[400px] h-[min(620px,calc(100dvh-24px))] flex flex-col overflow-hidden"
          style={{
            border: '2px solid #090B09',
            boxShadow:
              'inset 2px 2px 0 rgba(255,255,255,0.08), inset -2px -2px 0 rgba(0,0,0,0.6), 0 20px 60px rgba(0,0,0,0.65)',
          }}
        >
          {/* Header — Minecraft gold bar */}
          <div
            className="flex items-center justify-between gap-3 px-4 py-3 shrink-0"
            style={{
              backgroundColor: GOLD,
              borderBottom: '2px solid #090B09',
              boxShadow: `inset 0 2px 0 ${GOLD_LIGHT}, inset 0 -3px 0 ${GOLD_DARK}`,
            }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="w-8 h-8 flex items-center justify-center shrink-0 text-[#121512]"
                style={{
                  backgroundColor: GOLD_LIGHT,
                  border: '2px solid #090B09',
                  boxShadow: `inset 1px 1px 0 #FFF2B8, inset -2px -2px 0 ${GOLD_DARK}`,
                }}
              >
                <Brain className="w-4 h-4" strokeWidth={2.5} />
              </span>
              <div className="min-w-0">
                <p className="font-display text-sm font-bold text-[#121512] leading-tight">
                  {ARENA_AI_NAME}
                </p>
                <p className="text-[11px] text-[#3B2B00] font-mono font-semibold flex items-center gap-1.5 leading-tight mt-0.5">
                  <span
                    aria-hidden="true"
                    className="inline-block w-2 h-2 rounded-full"
                    style={{ backgroundColor: '#2E9B1E', border: '1px solid #0B0D0B' }}
                  />
                  Online · Agent Mode
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                abortRef.current?.abort();
                setOpen(false);
              }}
              aria-label="Close chat"
              className="p-1.5 text-[#121512] hover:text-[#5A3F00] cursor-pointer"
            >
              <X className="w-4.5 h-4.5" strokeWidth={2.5} />
            </button>
          </div>

          {/* Messages — intentionally 100% empty until the first user message */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto px-4 py-4 space-y-5"
            aria-live="polite"
          >
            {messages.map((msg) => {
              if (msg.role === 'user') {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div
                      className="max-w-[85%] px-3.5 py-2.5 text-[13.5px] leading-relaxed text-[#F2F4EE] whitespace-pre-wrap break-words"
                      style={{
                        backgroundColor: '#2A312B',
                        border: '2px solid #090B09',
                        boxShadow:
                          'inset 2px 2px 0 rgba(255,255,255,0.14), inset -2px -2px 0 rgba(0,0,0,0.55)',
                      }}
                    >
                      {msg.content}
                    </div>
                  </div>
                );
              }

              const isThisStreaming =
                isStreaming && msg.id === messages[messages.length - 1]?.id;

              return (
                <div key={msg.id} className="flex items-start gap-2.5">
                  <span
                    className="mt-0.5 w-7 h-7 flex items-center justify-center shrink-0 text-[#121512]"
                    style={{
                      backgroundColor: GOLD,
                      border: '2px solid #090B09',
                      boxShadow: `inset 1px 1px 0 ${GOLD_LIGHT}, inset -2px -2px 0 ${GOLD_DARK}`,
                    }}
                  >
                    <Brain className="w-4 h-4" strokeWidth={2.5} />
                  </span>
                  <div
                    className="min-w-0 flex-1 px-3 py-2.5"
                    style={{
                      backgroundColor: '#1B201C',
                      border: '2px solid #090B09',
                      boxShadow:
                        'inset 2px 2px 0 rgba(255,255,255,0.10), inset -2px -2px 0 rgba(0,0,0,0.55)',
                    }}
                  >
                    {msg.content ? (
                      <AssistantText content={msg.content} streaming={isThisStreaming} />
                    ) : (
                      <span aria-hidden="true" className="jr-panther-cursor" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Input Bar — Minecraft dark slot */}
          <form
            onSubmit={handleSubmit}
            className="shrink-0 px-3 py-3"
            style={{
              backgroundColor: '#181D19',
              borderTop: '2px solid #090B09',
            }}
          >
            <div
              className="flex items-end gap-2 pl-3.5 pr-2 py-2"
              style={{
                backgroundColor: '#111411',
                border: '2px solid #090B09',
                boxShadow:
                  'inset 2px 2px 0 rgba(0,0,0,0.72), inset -2px -2px 0 rgba(255,255,255,0.08)',
              }}
            >
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder={`Message ${ARENA_AI_NAME}...`}
                aria-label={`Message ${ARENA_AI_NAME}`}
                className="flex-1 bg-transparent text-[13.5px] text-[#F2F4EE] placeholder:text-[#7D8A7B] outline-none resize-none max-h-28 py-1.5 leading-relaxed"
              />
              <button
                type="submit"
                disabled={!canSend}
                aria-label="Send message"
                className="w-9 h-9 flex items-center justify-center shrink-0 transition-opacity cursor-pointer disabled:cursor-not-allowed disabled:opacity-35"
                style={{
                  backgroundColor: GOLD,
                  border: '2px solid #090B09',
                  boxShadow: `inset 2px 2px 0 ${GOLD_LIGHT}, inset -2px -2px 0 ${GOLD_DARK}`,
                  color: GOLD_INK,
                }}
              >
                <ArrowUp className="w-4.5 h-4.5" strokeWidth={2.75} />
              </button>
            </div>
            <p className="mt-1.5 px-1 text-[10px] font-mono text-[#8E9B8B] text-center">
              {ARENA_AI_NAME} · Panther&apos;s agent-mode AI
              {aiConfigured ? ' · AI connected' : ' · offline answers'}
            </p>
          </form>
        </div>
        </div>
      )}
    </>
  );
}
