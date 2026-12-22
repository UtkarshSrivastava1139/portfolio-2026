import { useState, useSyncExternalStore } from "react";
import { Link } from "react-router";
import { aboutMomentDeck, profile, v3Config } from "../data/uiConfig";

function getIstClock() {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })
    .format(new Date())
    .toUpperCase();
}

function subscribeClock(onStoreChange: () => void) {
  const id = window.setInterval(onStoreChange, 30_000);
  return () => window.clearInterval(id);
}

export function AboutDeck() {
  const [activeIdx, setActiveIdx] = useState(0);
  // Client-only clock with empty SSR snapshot so prerender HTML never mismatches hydration
  const istTime = useSyncExternalStore(subscribeClock, getIstClock, () => "");

  const cycleNext = () => {
    setActiveIdx((prev) => (prev + 1) % aboutMomentDeck.length);
  };

  const active = aboutMomentDeck[activeIdx];
  const total = aboutMomentDeck.length;

  return (
    <section
      aria-labelledby="about-intro-heading"
      className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6 lg:px-10 lg:py-28"
    >
      <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
        {/* Left: Single crystal-clear primary identity (Full-Stack & AI/ML Developer) */}
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-signal">
              About
            </span>
            <span className="inline-flex items-center gap-2 font-mono text-xs text-muted">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-emerald-400/90"
              />
              <span>
                {profile.location.value}
                {istTime ? ` · ${istTime} IST` : ""}
              </span>
            </span>
          </div>

          <h2
            id="about-intro-heading"
            className="mt-4 text-[clamp(1.75rem,3.3vw,2.65rem)] font-normal leading-[1.2] tracking-[-0.025em] text-ivory [text-wrap:balance]"
          >
            Full-Stack &amp; AI/ML developer who builds{" "}
            <span className="font-serif italic text-ivory">
              systems people actually use.
            </span>
          </h2>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-stone">
            I focus on taking ideas end-to-end, from backend APIs, real-time
            workflows, and clean React/Next.js interfaces to practical AI, RAG,
            and agentic pipelines tested under real constraints.
          </p>

          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
            Beyond the editor: published IEEE researcher, technical speaker, and
            student community lead. Extra depth that shapes how I communicate,
            scope, and ship with teams.
          </p>

          {/* Quick-scan ruled facts strip */}
          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-rule py-5 sm:grid-cols-3">
            <div>
              <dt className="font-mono text-xs text-muted">Degree</dt>
              <dd className="mt-1 text-sm font-medium text-ivory">
                B.Tech CSE (DS)
              </dd>
            </div>
            <div>
              <dt className="font-mono text-xs text-muted">University</dt>
              <dd className="mt-1 text-sm font-medium text-ivory">
                JSS Noida · 2024–28
              </dd>
            </div>
            <div>
              <dt className="font-mono text-xs text-muted">Status</dt>
              <dd className="mt-1 text-sm font-medium text-ivory">
                Pre-Final Year
              </dd>
            </div>
          </dl>

          {/* Clean link row */}
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 font-mono text-xs uppercase tracking-wider text-stone">
            <a
              href={profile.linkedin.value}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-signal"
            >
              LinkedIn ↗
            </a>
            <a
              href={profile.github.value}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-signal"
            >
              GitHub ↗
            </a>
            <a
              href={v3Config.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-signal"
            >
              Résumé ↗
            </a>
            <Link
              to="/about"
              className="text-ivory transition-colors hover:text-signal"
            >
              Full dossier →
            </Link>
          </div>
        </div>

        {/* Right: Tactile tilted 3-print photo stack (click to shuffle) */}
        <div className="mx-auto w-full max-w-[360px] lg:col-span-5 lg:max-w-[390px]">
          <div
            role="button"
            tabIndex={0}
            aria-label={`Photo stack: showing ${active.tag}. Click for next photo.`}
            onClick={cycleNext}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                cycleNext();
              } else if (e.key === "ArrowRight") {
                e.preventDefault();
                setActiveIdx((prev) => (prev + 1) % total);
              } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                setActiveIdx((prev) => (prev - 1 + total) % total);
              }
            }}
            className="group relative aspect-[4/5] w-full cursor-pointer select-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal"
          >
            {aboutMomentDeck.map((card, i) => {
              const offset = (i - activeIdx + total) % total; // 0 = front, 1 = middle, 2 = back
              const styles =
                offset === 0
                  ? "z-30 translate-x-0 translate-y-0 rotate-0 opacity-100 scale-100 shadow-[0_26px_64px_rgba(0,0,0,0.68)]"
                  : offset === 1
                    ? "z-20 translate-x-4 translate-y-2 rotate-[3.5deg] opacity-75 scale-[0.95] shadow-[0_18px_40px_rgba(0,0,0,0.5)] group-hover:translate-x-5 group-hover:rotate-[4.5deg]"
                    : "z-10 -translate-x-3.5 translate-y-3 -rotate-[4deg] opacity-50 scale-[0.91] shadow-[0_14px_32px_rgba(0,0,0,0.45)] group-hover:-translate-x-4 group-hover:-rotate-[5deg]";

              return (
                <div
                  key={card.id}
                  className={`absolute inset-0 overflow-hidden rounded-3xl border border-rule-strong bg-basalt transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${styles}`}
                >
                  <img
                    src={card.src}
                    alt={card.alt}
                    width={840}
                    height={1120}
                    loading="lazy"
                    decoding="async"
                    className={`block h-full w-full object-cover ${card.objectPos}`}
                  />
                  {/* Bottom subtle label strip on active print */}
                  <div
                    className={`pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-obsidian/95 via-obsidian/65 to-transparent p-4 pt-12 transition-opacity duration-300 ${
                      offset === 0 ? "opacity-100" : "opacity-0"
                    }`}
                  >
                    <span className="font-mono text-xs uppercase tracking-wider text-signal">
                      {card.tag}
                    </span>
                    <p className="mt-1 text-xs leading-snug text-ivory/95">
                      {card.caption}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Minimal deck dots + next trigger */}
          <div className="mt-5 flex items-center justify-between px-1">
            <div className="flex items-center gap-2" role="tablist" aria-label="About photo deck">
              {aboutMomentDeck.map((card, i) => {
                const selected = i === activeIdx;
                return (
                  <button
                    key={card.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-label={`Show ${card.tag} photo`}
                    onClick={() => setActiveIdx(i)}
                    className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ${
                      selected
                        ? "w-6 bg-signal"
                        : "w-1.5 bg-white/25 hover:bg-white/50"
                    }`}
                  />
                );
              })}
            </div>
            <button
              type="button"
              onClick={cycleNext}
              className="cursor-pointer font-mono text-xs text-muted transition-colors hover:text-signal"
            >
              Next ({activeIdx + 1}/{total}) →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
