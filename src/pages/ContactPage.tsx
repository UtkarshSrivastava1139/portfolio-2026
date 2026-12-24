import { useState, type FormEvent } from "react";
import { SpotlightPlaque } from "../components/SpotlightPlaque";
import { profile, v3Config } from "../data/uiConfig";

const CHANNELS = [
  {
    label: "GitHub",
    handle: "@UtkarshSrivastava1139",
    url: profile.github.value,
    hint: "Code, experiments & commits",
  },
  {
    label: "LinkedIn",
    handle: "in/utkarshsri1139",
    url: profile.linkedin.value,
    hint: "Updates, roles & talks",
  },
  {
    label: "Twitter / X",
    handle: "@utkarshsri1139",
    url: "https://x.com/utkarshsri1139",
    hint: "Short notes & building in public",
  },
] as const;

const TOPICS = [
  "Internship / Role",
  "Project Collaboration",
  "Research",
  "Speaking / Event",
] as const;

export function ContactPage() {
  const [copied, setCopied] = useState(false);
  const [topic, setTopic] = useState<string>(TOPICS[0]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<
    "idle" | "submitting" | "sent" | "error"
  >("idle");
  const [feedback, setFeedback] = useState("");

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email.value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.email.value}`;
    }
  };

  const openMailtoFallback = () => {
    const cleanName = name.trim();
    const cleanMessage = message.trim();
    const subject = encodeURIComponent(
      `${topic}${cleanName ? ` from ${cleanName}` : ""}`,
    );
    const body = encodeURIComponent(
      cleanMessage ||
        `Hi Utkarsh,\n\nI would love to connect regarding ${topic.toLowerCase()}.`,
    );
    window.location.href = `mailto:${profile.email.value}?subject=${subject}&body=${body}`;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    setFeedback("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          topic,
          message: message.trim(),
          website,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        code?: string;
      };

      if (!res.ok || !data.ok) {
        setStatus("error");
        setFeedback(
          data.code === "NOT_CONFIGURED"
            ? "Direct form is almost ready. You can open it in your email app below."
            : data.error || "Could not send right now. Please use email instead.",
        );
        return;
      }

      setStatus("sent");
      setFeedback("Message sent. I usually reply within a day.");
      setName("");
      setEmail("");
      setMessage("");
      setWebsite("");
    } catch {
      setStatus("error");
      setFeedback(
        "Could not reach the mail server right now. Open it in your email app below.",
      );
    }
  };

  return (
    <section className="relative overflow-hidden">
      {/* Subtle warm radial glow behind header */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[900px] -translate-x-1/2 opacity-40"
        style={{
          background:
            "radial-gradient(ellipse at top, rgba(255,90,31,0.18) 0%, transparent 65%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-22 lg:px-10">
        {/* Status badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-rule-strong bg-basalt/80 px-3.5 py-1.5 font-mono text-[11px] text-stone">
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          <span>Inbox open · {profile.location.value}</span>
        </div>

        {/* Heading */}
        <h1 className="wordmark-condensed mt-5 text-[clamp(2.5rem,6.8vw,5.2rem)] leading-[0.92] tracking-[-0.03em] text-ivory">
          Let&apos;s build something{" "}
          <span className="font-serif font-normal italic text-signal">
            worth shipping.
          </span>
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-stone sm:text-lg">
          Open to software, applied AI/ML, and agentic AI internships, research
          collaborations, and thoughtful product conversations.
        </p>

        {/* Primary email & résumé action bar (safe on 390px mobile) */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <button
            type="button"
            onClick={copyEmail}
            className="group flex min-w-0 items-center justify-between gap-3 rounded-full border border-rule-strong bg-basalt/90 px-5 py-3 text-left transition-colors hover:border-signal sm:min-w-[300px]"
          >
            <span className="min-w-0 truncate font-mono text-xs text-ivory sm:text-sm">
              {profile.email.value}
            </span>
            <span className="shrink-0 font-mono text-[11px] uppercase tracking-wider text-signal">
              {copied ? "Copied" : "Copy"}
            </span>
          </button>

          <div className="flex flex-wrap gap-3">
            <a
              href={`mailto:${profile.email.value}`}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-signal px-5 py-3 font-mono text-xs font-medium text-obsidian transition-opacity hover:opacity-90 sm:flex-none"
            >
              <span>Email me</span>
              <span aria-hidden="true">↗</span>
            </a>
            <a
              href={v3Config.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-rule-strong px-5 py-3 font-mono text-xs text-ivory transition-colors hover:border-signal hover:text-signal sm:flex-none"
            >
              <span>Résumé PDF</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        {/* Social channels grid */}
        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          {CHANNELS.map((ch) => (
            <a
              key={ch.label}
              href={ch.url}
              target="_blank"
              rel="noreferrer"
              className="group block transition-transform duration-300 hover:-translate-y-0.5"
            >
              <SpotlightPlaque className="h-full bg-basalt/80 p-5">
                <div className="flex h-full flex-col justify-between gap-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                      {ch.label}
                    </span>
                    <span
                      aria-hidden="true"
                      className="font-mono text-xs text-stone transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-signal"
                    >
                      ↗
                    </span>
                  </div>
                  <div>
                    <div className="truncate font-mono text-sm text-ivory group-hover:text-signal">
                      {ch.handle}
                    </div>
                    <div className="mt-1 text-xs text-stone">{ch.hint}</div>
                  </div>
                </div>
              </SpotlightPlaque>
            </a>
          ))}
        </div>

        {/* Direct message form (Resend /api/contact with mailto fallback) */}
        <SpotlightPlaque className="mt-8 bg-basalt/70 p-5 sm:p-8">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-signal">
                Direct message
              </span>
              <h2 className="mt-2 font-serif text-2xl font-normal text-ivory sm:text-3xl">
                Send a note straight to my inbox.
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-stone">
                Pick a topic, drop your email and a short note, and I&apos;ll
                reply directly.
              </p>
              <div className="mt-5 font-mono text-[11px] text-muted">
                Usually replies within a day.
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 lg:col-span-7">
              {/* Hidden honeypot against spam bots */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div>
                <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  Topic
                </div>
                <div className="flex flex-wrap gap-2">
                  {TOPICS.map((item) => {
                    const active = topic === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setTopic(item)}
                        className={`cursor-pointer rounded-full border px-3 py-1.5 font-mono text-[11px] transition-colors ${
                          active
                            ? "border-signal bg-signal text-obsidian"
                            : "border-rule-strong text-stone hover:border-rule-strong hover:text-ivory"
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-muted"
                  >
                    Your name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex from Acme"
                    className="w-full rounded-xl border border-rule-strong bg-obsidian/80 px-4 py-2.5 text-sm text-ivory placeholder:text-muted focus:border-signal focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-muted"
                  >
                    Your email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@company.com"
                    className="w-full rounded-xl border border-rule-strong bg-obsidian/80 px-4 py-2.5 text-sm text-ivory placeholder:text-muted focus:border-signal focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-muted"
                >
                  Short message
                </label>
                <textarea
                  id="contact-message"
                  rows={3}
                  required
                  minLength={10}
                  maxLength={4000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me briefly what you're building or hiring for..."
                  className="w-full resize-none rounded-xl border border-rule-strong bg-obsidian/80 px-4 py-2.5 text-sm text-ivory placeholder:text-muted focus:border-signal focus:outline-none"
                />
              </div>

              {status === "sent" && (
                <div
                  role="status"
                  className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 font-mono text-xs text-emerald-300"
                >
                  {feedback}
                </div>
              )}

              {status === "error" && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-signal/45 bg-signal/10 px-4 py-2.5 font-mono text-xs text-ivory"
                >
                  <span>{feedback}</span>
                  <button
                    type="button"
                    onClick={openMailtoFallback}
                    className="cursor-pointer underline decoration-signal underline-offset-4 transition-colors hover:text-signal"
                  >
                    Open in Mail →
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={openMailtoFallback}
                  className="cursor-pointer font-mono text-[11px] text-muted transition-colors hover:text-ivory"
                >
                  Prefer mail app? ↗
                </button>
                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-ivory px-5 py-2.5 font-mono text-xs font-medium text-obsidian transition-colors hover:bg-signal disabled:cursor-wait disabled:opacity-60"
                >
                  <span>
                    {status === "submitting" ? "Sending..." : "Send message"}
                  </span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </form>
          </div>
        </SpotlightPlaque>
      </div>

      {/* Whisper-quiet bottom wordmark */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none overflow-hidden text-center wordmark-condensed text-[clamp(4.5rem,18vw,13rem)] leading-[0.74] tracking-[-0.05em] text-ivory/[0.04]"
      >
        UTKARSH
      </div>
    </section>
  );
}
