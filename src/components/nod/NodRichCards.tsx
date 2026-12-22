import { useState } from "react";
import { Link } from "react-router";
import type { NodAction, NodRichCard } from "../../types/nod";

interface ActionRowProps {
  actions: readonly NodAction[];
  onClose?: () => void;
}

export function NodActionRow({ actions, onClose }: ActionRowProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopy = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  const handleScroll = (selector: string) => {
    onClose?.();
    window.setTimeout(() => {
      document.querySelector(selector)?.scrollIntoView({ behavior: "smooth" });
    }, 120);
  };

  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {actions.map((action) => {
        const cls =
          "inline-flex items-center gap-1.5 rounded-full border border-rule-strong bg-graphite/70 px-3 py-1.5 font-mono text-[11px] text-ivory transition-colors hover:border-signal hover:text-signal";

        if (action.kind === "route") {
          return (
            <Link
              key={`${action.kind}-${action.target}`}
              to={action.target}
              onClick={() => onClose?.()}
              className={cls}
            >
              <span>{action.label}</span>
              <span aria-hidden="true">→</span>
            </Link>
          );
        }

        if (action.kind === "copy_email") {
          return (
            <button
              key={`${action.kind}-${action.target}`}
              type="button"
              onClick={() => void handleCopy(action.target)}
              className={cls}
            >
              <span>{copiedEmail ? "Copied!" : action.label}</span>
            </button>
          );
        }

        if (action.kind === "scroll") {
          return (
            <button
              key={`${action.kind}-${action.target}`}
              type="button"
              onClick={() => handleScroll(action.target)}
              className={cls}
            >
              <span>{action.label}</span>
              <span aria-hidden="true">↓</span>
            </button>
          );
        }

        return (
          <a
            key={`${action.kind}-${action.target}`}
            href={action.target}
            target="_blank"
            rel="noreferrer"
            className={cls}
          >
            <span>{action.label}</span>
            <span aria-hidden="true">↗</span>
          </a>
        );
      })}
    </div>
  );
}

interface NodRichCardsProps {
  cards: readonly NodRichCard[];
  onClose?: () => void;
}

export function NodRichCards({ cards, onClose }: NodRichCardsProps) {
  return (
    <div className="mt-3 space-y-2.5">
      {cards.map((card, i) => {
        if (card.type === "project") {
          return (
            <article
              key={`${card.slug}-${i}`}
              className="rounded-xl border border-rule bg-obsidian/80 p-3.5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="font-display text-sm font-semibold tracking-tight text-ivory">
                  {card.title}
                </h4>
                {card.year && (
                  <span className="font-mono text-[10px] text-muted">
                    {card.year}
                  </span>
                )}
              </div>
              <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-signal">
                {card.role}
              </p>
              {card.blurb && (
                <p className="mt-1.5 text-xs leading-relaxed text-stone">
                  {card.blurb}
                </p>
              )}

              {card.stack.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {card.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-rule bg-basalt px-2 py-0.5 font-mono text-[10px] text-stone"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}

              {card.proofs.length > 0 && (
                <ul className="mt-2.5 space-y-1.5 border-t border-rule pt-2.5">
                  {card.proofs.map((p, idx) => (
                    <li
                      key={`${p.metric}-${idx}`}
                      className="flex items-start gap-2 text-[11px] leading-snug"
                    >
                      <span className="shrink-0 rounded-full border border-rule-strong px-1.5 py-0.5 font-mono text-[9px] text-muted">
                        {p.grade}
                      </span>
                      <span className="text-ivory">
                        <strong className="font-medium">{p.metric}</strong>{" "}
                        <span className="text-stone">{p.label}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              {card.statusNote && (
                <p className="mt-2 font-mono text-[10px] leading-relaxed text-muted">
                  Note: {card.statusNote}
                </p>
              )}

              {card.actions.length > 0 && (
                <NodActionRow actions={card.actions} onClose={onClose} />
              )}
            </article>
          );
        }

        if (card.type === "experience") {
          return (
            <article
              key={`${card.organisation}-${i}`}
              className="rounded-xl border border-rule bg-obsidian/80 p-3.5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="font-display text-sm font-semibold text-ivory">
                  {card.organisation}
                </h4>
                <span className="font-mono text-[10px] text-muted">
                  {card.period}
                </span>
              </div>
              <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-signal">
                {card.title}
              </p>
              <ul className="mt-2 space-y-1 text-xs leading-relaxed text-stone">
                {card.highlights.map((h, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="text-signal" aria-hidden="true">
                      ·
                    </span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
              {card.note && (
                <p className="mt-2 font-mono text-[10px] leading-relaxed text-muted">
                  Note: {card.note}
                </p>
              )}
              {card.actions && (
                <NodActionRow actions={card.actions} onClose={onClose} />
              )}
            </article>
          );
        }

        if (card.type === "research") {
          return (
            <article
              key={`${card.title}-${i}`}
              className="rounded-xl border border-rule bg-obsidian/80 p-3.5"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-signal/50 bg-signal/10 px-2 py-0.5 font-mono text-[10px] text-signal">
                  {card.status}
                </span>
                <span className="font-mono text-[10px] text-muted">
                  {card.role} · {card.venue}
                </span>
              </div>
              <h4 className="mt-2 font-display text-xs font-semibold leading-snug text-ivory">
                {card.title}
              </h4>
              <ul className="mt-2 space-y-1 text-[11px] leading-relaxed text-stone">
                {card.summary.map((line, idx) => (
                  <li key={idx} className="flex gap-1.5">
                    <span className="text-muted" aria-hidden="true">
                      ·
                    </span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
              {card.note && (
                <p className="mt-2 font-mono text-[10px] leading-relaxed text-muted">
                  Note: {card.note}
                </p>
              )}
              {card.actions && (
                <NodActionRow actions={card.actions} onClose={onClose} />
              )}
            </article>
          );
        }

        if (card.type === "skills") {
          return (
            <div
              key={`skills-${i}`}
              className="space-y-2.5 rounded-xl border border-rule bg-obsidian/80 p-3.5"
            >
              {card.groups.map((g) => (
                <div key={g.category}>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-signal">
                    {g.category}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-stone">
                    {g.items.join(" · ")}
                  </p>
                </div>
              ))}
            </div>
          );
        }

        if (card.type === "github") {
          return (
            <div
              key={`github-${i}`}
              className="rounded-xl border border-rule bg-obsidian/80 p-3.5"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-signal">
                  GitHub snapshot
                </span>
                <span className="font-mono text-[10px] text-muted">
                  @{card.username}
                </span>
              </div>
              <dl className="mt-2.5 grid grid-cols-2 gap-3 border-y border-rule py-2.5">
                <div>
                  <dt className="font-mono text-[10px] text-muted">12 mo commits</dt>
                  <dd className="wordmark-condensed text-xl text-ivory tabular-nums">
                    {card.totalLastYear.toLocaleString()}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] text-muted">Public repos</dt>
                  <dd className="wordmark-condensed text-xl text-ivory tabular-nums">
                    {card.repoCount}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] text-muted">Active days</dt>
                  <dd className="wordmark-condensed text-xl text-ivory tabular-nums">
                    {card.activeDays}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] text-muted">Longest streak</dt>
                  <dd className="wordmark-condensed text-xl text-ivory tabular-nums">
                    {card.longestStreak}d
                  </dd>
                </div>
              </dl>
              <p className="mt-2.5 font-mono text-[10px] leading-relaxed text-stone">
                {card.languages
                  .map((l) => `${l.name} ${l.percent}%`)
                  .join(" · ")}
              </p>
            </div>
          );
        }

        if (card.type === "facts") {
          return (
            <div
              key={`facts-${i}`}
              className="rounded-xl border border-rule bg-obsidian/80 p-3.5"
            >
              <h4 className="font-mono text-[10px] uppercase tracking-wider text-signal">
                {card.heading}
              </h4>
              <dl className="mt-2.5 space-y-2 divide-y divide-rule">
                {card.items.map((item, idx) => (
                  <div key={`${item.label}-${idx}`} className={idx > 0 ? "pt-2" : ""}>
                    <dt className="font-mono text-[10px] text-muted">
                      {item.label}
                    </dt>
                    <dd className="mt-0.5 text-xs leading-relaxed text-ivory">
                      {item.value}
                    </dd>
                    {item.note && (
                      <p className="mt-0.5 text-[11px] leading-snug text-stone">
                        {item.note}
                      </p>
                    )}
                  </div>
                ))}
              </dl>
              {card.actions && (
                <NodActionRow actions={card.actions} onClose={onClose} />
              )}
            </div>
          );
        }

        if (card.type === "actions") {
          return (
            <div
              key={`actions-${i}`}
              className="rounded-xl border border-rule bg-obsidian/80 p-3.5"
            >
              <h4 className="font-mono text-[10px] uppercase tracking-wider text-signal">
                {card.heading}
              </h4>
              {card.description && (
                <p className="mt-1.5 text-xs leading-relaxed text-stone">
                  {card.description}
                </p>
              )}
              <NodActionRow actions={card.actions} onClose={onClose} />
            </div>
          );
        }

        return null;
      })}
    </div>
  );
}
