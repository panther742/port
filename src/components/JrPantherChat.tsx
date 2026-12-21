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
import {
  buildJrPantherAnswer,
  tokenizeForStreaming,
  type JrPantherTurn,
} from '../utils/jrPantherEngine';
import {
  getJrPantherAiStatus,
  streamJrPantherAiAnswer,
} from '../utils/jrPantherAi';
import { loadAdminSettings, type AdminSettings } from '../utils/adminSettings';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const BRAND_CRIMSON = '#EA0044';
const WORD_DELAY_MS = 26;

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isWebUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

/**
 * Renders a single line of assistant text with **bold**, `code`, clickable URLs
 * and clickable email addresses.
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
        <strong key={key} className="font-semibold text-[#F4F4FA]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={key}
          className="px-1.5 py-0.5 rounded bg-[#23232e] text-[#F4F4FA] font-mono text-[12px]"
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
          className="text-[#FF4D7D] underline underline-offset-2 hover:text-[#FF7A9E] break-all"
        >
          {token}
        </a>
      );
    } else if (token.includes('@')) {
      nodes.push(
        <a
          key={key}
          href={`mailto:${token}`}
          className="text-[#FF4D7D] underline underline-offset-2 hover:text-[#FF7A9E] break-all"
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
    <div className="text-[13.5px] leading-relaxed text-[#E4E4EC] whitespace-pre-wrap break-words">
      {lines.map((line, lineIdx) => {
        const isLastLine = lineIdx === lines.length - 1;
        if (line.trim() === '') {
          return <div key={lineIdx} className="h-2.5" />;
        }
        const bulletMatch = line.match(/^(\s*)([•\-*])\s+(.*)$/);
        if (bulletMatch) {
          const indent = (bulletMatch[1].length > 0 ? 1 : 0) * 14;
          return (
            <div
              key={lineIdx}
              className="flex gap-2"
              style={{ paddingLeft: indent }}
            >
              <span className="text-[#EA0044] shrink-0 select-none">•</span>
              <span className="min-w-0">
                {renderInline(bulletMatch[3], `l${lineIdx}`)}
                {streaming && isLastLine && (
                  <span
                    aria-hidden="true"
                    className="jr-panther-cursor"
                  />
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

export function JrPantherChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const streamRunIdRef = useRef(0);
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
      setMessages((prev) => [
        ...prev,
        { id: assistantId, role: 'assistant', content: '' },
      ]);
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
      if (getJrPantherAiStatus(loadAdminSettings()).configured) {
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
        await streamWordByWord(buildJrPantherAnswer(userMessage));
      }

      if (runId === streamRunIdRef.current) {
        setIsStreaming(false);
        abortRef.current = null;
      }
    },
    [pushAssistantChunk]
  );

  const sendMessage = useCallback(
    (rawText: string) => {
      const text = rawText.trim();
      if (!text || isStreamingRef.current) return;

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
    [runReply]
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
      {/* Floating Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close Jr.Panther chat' : 'Open Jr.Panther chat'}
        aria-expanded={open}
        className={`fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-50 inline-flex items-center gap-2 rounded-full pl-3.5 pr-4 py-2.5 text-sm font-semibold text-[#F2F4EE] shadow-[0_10px_30px_rgba(0,0,0,0.55)] transition-transform cursor-pointer ${
          open ? 'scale-0 opacity-0 pointer-events-none' : 'scale-100 opacity-100 hover:-translate-y-0.5'
        }`}
        style={{
          backgroundColor: '#17171f',
          border: `1.5px solid ${BRAND_CRIMSON}`,
        }}
      >
        <Brain className="w-4 h-4" style={{ color: BRAND_CRIMSON }} />
        <span>{JR_PANTHER_NAME}</span>
      </button>

      {/* Chat Panel */}
      {open && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label={`${JR_PANTHER_NAME} assistant`}
          className="fixed z-50 bottom-3 right-3 left-3 sm:left-auto sm:bottom-5 sm:right-5 sm:w-[400px] h-[min(620px,calc(100dvh-24px))] flex flex-col overflow-hidden rounded-2xl shadow-[0_24px_70px_rgba(0,0,0,0.65)]"
          style={{
            backgroundColor: '#141419',
            border: '1px solid #262632',
          }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between gap-3 px-4 py-3 shrink-0"
            style={{ backgroundColor: '#191920', borderBottom: '1px solid #262632' }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'rgba(234, 0, 68, 0.14)' }}
              >
                <Brain className="w-4.5 h-4.5" style={{ color: BRAND_CRIMSON }} />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#F4F4FA] leading-tight">
                  {JR_PANTHER_NAME}
                </p>
                <p className="text-[11px] text-[#9A9AAB] flex items-center gap-1.5 leading-tight mt-0.5">
                  <span
                    aria-hidden="true"
                    className="inline-block w-2 h-2 rounded-full"
                    style={{ backgroundColor: '#22C55E' }}
                  />
                  Online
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
              className="p-1.5 rounded-lg text-[#A5A5B5] hover:text-[#F4F4FA] hover:bg-white/5 transition-colors cursor-pointer"
            >
              <X className="w-4.5 h-4.5" />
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
                      className="max-w-[85%] rounded-2xl rounded-br-md px-3.5 py-2.5 text-[13.5px] leading-relaxed text-[#F2F2F8] whitespace-pre-wrap break-words"
                      style={{ backgroundColor: '#23232e' }}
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
                    className="mt-0.5 w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: 'rgba(234, 0, 68, 0.14)' }}
                  >
                    <Brain className="w-4 h-4" style={{ color: BRAND_CRIMSON }} />
                  </span>
                  <div className="min-w-0 flex-1 pt-0.5">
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

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="shrink-0 px-3 py-3"
            style={{ backgroundColor: '#191920', borderTop: '1px solid #262632' }}
          >
            <div
              className="flex items-end gap-2 rounded-2xl pl-4 pr-2 py-2"
              style={{ backgroundColor: '#20202a', border: '1px solid #2b2b38' }}
            >
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder={`Message ${JR_PANTHER_NAME}...`}
                aria-label={`Message ${JR_PANTHER_NAME}`}
                className="flex-1 bg-transparent text-[13.5px] text-[#F2F2F8] placeholder:text-[#75758a] outline-none resize-none max-h-28 py-1.5 leading-relaxed"
              />
              <button
                type="submit"
                disabled={!canSend}
                aria-label="Send message"
                className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-opacity cursor-pointer disabled:cursor-not-allowed disabled:opacity-35"
                style={{ backgroundColor: BRAND_CRIMSON }}
              >
                <ArrowUp className="w-4.5 h-4.5 text-white" strokeWidth={2.5} />
              </button>
            </div>
            <p className="mt-1.5 px-1 text-[10px] text-[#6f6f84] text-center">
              {JR_PANTHER_NAME} answers from Parth M Kachhad&apos;s verified profile only
              {aiConfigured ? ' · AI connected' : ''}
            </p>
          </form>
        </div>
      )}
    </>
  );
}
