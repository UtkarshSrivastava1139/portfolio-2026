import { useEffect, useRef, useState, type FormEvent } from "react";
import { NOD_CATEGORIES } from "../../data/nodPrompts";
import { askNod, INITIAL_NOD_CONTEXT } from "../../lib/nod/nodEngine";
import { isNewYear2027Window } from "../../lib/season";
import type {
  NodCategoryId,
  NodConversationContext,
  NodMessage,
} from "../../types/nod";
import { NodActionRow, NodRichCards } from "./NodRichCards";
import "./NodAssistant.css";

interface NodAssistantProps {
  open: boolean;
  onClose: () => void;
  onReply?: () => void;
}

function NodEmblem() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="16" cy="16" r="14" fill="#221f1e" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" />
      <circle cx="16" cy="16" r="9.5" fill="#100d0b" />
      <path
        d="M17.2 8.8a7.4 7.4 0 0 1 0 14.4"
        stroke="#ff7a22"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <circle cx="12.2" cy="18.2" r="1.6" fill="#ffd996" />
    </svg>
  );
}

const MAX_MESSAGES = 8; // keep last 4 exchanges so history stays fast and scannable

export function NodAssistant({ open, onClose, onReply }: NodAssistantProps) {
  const [selectedCategory, setSelectedCategory] = useState<NodCategoryId>("projects");
  const [messages, setMessages] = useState<NodMessage[]>([]);
  const [trimmedEarlier, setTrimmedEarlier] = useState(false);
  const [context, setContext] = useState<NodConversationContext>(INITIAL_NOD_CONTEXT);
  const [input, setInput] = useState("");
  const [showNewYear, setShowNewYear] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => setShowNewYear(isNewYear2027Window()), 0);
    return () => window.clearTimeout(id);
  }, []);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  // Restore focus cleanly and close on Escape
  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;

    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 80);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open || messages.length === 0) return;
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, open]);

  if (!open) return null;

  const activeCat =
    NOD_CATEGORIES.find((c) => c.id === selectedCategory) ?? NOD_CATEGORIES[0];

  const sendQuery = async (raw: string) => {
    const query = raw.trim();
    if (!query) return;

    const userMsg: NodMessage = {
      id: `u-${Date.now()}-${messages.length}`,
      sender: "user",
      text: query,
      timestamp: Date.now(),
    };
    const response = await askNod(query, context);
    const nodMsg: NodMessage = {
      id: response.id,
      sender: "nod",
      text: response.text,
      response,
      timestamp: Date.now(),
    };

    setMessages((prev) => {
      const next = [...prev, userMsg, nodMsg];
      if (next.length > MAX_MESSAGES) {
        setTrimmedEarlier(true);
        return next.slice(-MAX_MESSAGES);
      }
      return next;
    });
    setContext(response.nextContext);
    setInput("");
    onReply?.();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendQuery(input);
  };

  const handleReset = () => {
    setMessages([]);
    setTrimmedEarlier(false);
    setContext(INITIAL_NOD_CONTEXT);
    setInput("");
    inputRef.current?.focus();
  };

  return (
    <>
      <div
        className="nod-backdrop"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Nod portfolio guide"
        className="nod-panel"
      >
        {/* Header */}
        <header className="flex items-center justify-between border-b border-rule px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <NodEmblem />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="wordmark-condensed text-base leading-none tracking-tight text-ivory">
                  Nod{" "}
                  <span className="font-serif font-normal italic text-signal">
                    guide.
                  </span>
                </h2>
                <span
                  className="h-1.5 w-1.5 rounded-full bg-signal"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-1 font-mono text-[10px] text-muted">
                Utkarsh&apos;s interactive portfolio index
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleReset}
                aria-label="Clear previous messages"
                title="Clear messages"
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-rule px-2.5 font-mono text-[10px] text-stone transition-colors hover:border-signal hover:text-signal"
              >
                <svg
                  width="11"
                  height="11"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M2.5 4h11M6 4V2.5h4V4M4.5 4l.7 9.5h5.6L11.5 4" />
                </svg>
                <span>Clear</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Nod guide"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-rule text-stone transition-colors hover:border-signal hover:text-ivory"
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                <path d="M3 3l10 10M13 3L3 13" />
              </svg>
            </button>
          </div>
        </header>

        {/* Body */}
        <div
          aria-live="polite"
          className="flex-1 overflow-y-auto px-4 py-4"
        >
          {messages.length === 0 ? (
            <div className="space-y-5">
              <div className="space-y-2">
                {showNewYear && (
                  <p className="inline-flex items-center gap-1.5 rounded-full border border-[#ffd996]/35 bg-signal/10 px-3 py-1 font-mono text-[10px] tracking-[0.04em] text-[#ffd996]">
                    <span aria-hidden="true">✨</span>
                    <span>Happy New Year 2027 · glad you&apos;re here!</span>
                  </p>
                )}
                <p className="text-sm leading-relaxed text-ivory">
                  Quick guide to Utkarsh&apos;s work. Pick a topic or ask.
                </p>
              </div>

              {/* 6 Exploration categories */}
              <div className="grid grid-cols-2 gap-2">
                {NOD_CATEGORIES.map((cat) => {
                  const active = cat.id === selectedCategory;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${
                        active
                          ? "border-signal/60 bg-signal/10 text-ivory"
                          : "border-rule bg-obsidian/60 text-stone hover:border-rule-strong hover:text-ivory"
                      }`}
                    >
                      <span className="block font-display text-xs font-semibold">
                        {cat.label}
                      </span>
                      <span className="mt-0.5 block font-mono text-[10px] leading-snug text-muted">
                        {cat.description}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Suggested prompts for selected category */}
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
                  Suggested · {activeCat.label}
                </p>
                <div className="mt-2 space-y-1.5">
                  {activeCat.questions.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendQuery(q)}
                      className="flex w-full items-center justify-between gap-2 rounded-xl border border-rule bg-obsidian/50 px-3 py-2 text-left text-xs text-ivory transition-colors hover:border-signal/60 hover:bg-graphite/60"
                    >
                      <span>{q}</span>
                      <span aria-hidden="true" className="text-signal">
                        →
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {trimmedEarlier && (
                <p className="text-center font-mono text-[10px] text-muted">
                  Showing last 4 turns
                </p>
              )}
              {messages.map((msg) => {
                if (msg.sender === "user") {
                  return (
                    <div key={msg.id} className="nod-msg-in flex justify-end">
                      <p className="max-w-[85%] rounded-2xl rounded-tr-sm border border-signal/40 bg-signal/15 px-3.5 py-2 text-xs leading-relaxed text-ivory">
                        {msg.text}
                      </p>
                    </div>
                  );
                }

                const resp = msg.response;
                return (
                  <div key={msg.id} className="nod-msg-in">
                    <div className="flex items-start gap-2">
                      <div className="mt-0.5">
                        <NodEmblem />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs leading-relaxed text-ivory">
                          {msg.text}
                        </p>
                        {resp?.cards && resp.cards.length > 0 && (
                          <NodRichCards cards={resp.cards} onClose={onClose} />
                        )}
                        {resp?.actions && resp.actions.length > 0 && (
                          <NodActionRow actions={resp.actions} onClose={onClose} />
                        )}
                        {resp?.followUps && resp.followUps.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {resp.followUps.map((f) => (
                              <button
                                key={f}
                                type="button"
                                onClick={() => void sendQuery(f)}
                                className="rounded-full border border-rule px-2.5 py-1 font-mono text-[10px] text-stone transition-colors hover:border-signal hover:text-ivory"
                              >
                                {f}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={scrollEndRef} />
            </div>
          )}
        </div>

        {/* Sticky ask bar + honest local-lookup note */}
        <div className="border-t border-rule bg-basalt/95 px-4 py-3">
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about a project, skill, or role..."
              aria-label="Ask Nod about Utkarsh"
              className="min-w-0 flex-1 rounded-full border border-rule-strong bg-obsidian px-4 py-2 text-xs text-ivory placeholder:text-muted focus:border-signal focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              aria-label="Send question"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-signal text-obsidian transition-opacity hover:opacity-90 disabled:opacity-35"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M2.5 8h11M9 3.5L13.5 8 9 12.5" />
              </svg>
            </button>
          </form>
          <p className="mt-2 text-center font-mono text-[10px] text-muted">
            Grounded in Utkarsh&apos;s CV · Instant local lookup
          </p>
        </div>
      </aside>
    </>
  );
}
