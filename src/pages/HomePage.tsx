import { Suspense, lazy, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { MagneticAction } from "../components/MagneticAction";
import { SpotlightPlaque } from "../components/SpotlightPlaque";
import type { HeroModeId } from "../content";
import {
  INITIAL_PORTRAIT,
  heroCardRows,
  heroModeSubtitles,
  heroRoleLabels,
  loadModePortrait,
  modes,
  profile,
  v3Config,
} from "../data/uiConfig";

const HomeLowerSections = lazy(() =>
  import("../components/HomeLowerSections").then((m) => ({
    default: m.HomeLowerSections,
  })),
);

export function HomePage() {
  const [activeModeId, setActiveModeId] = useState<HeroModeId>("builder");
  const [portraits, setPortraits] = useState<Partial<Record<HeroModeId, string>>>({
    builder: INITIAL_PORTRAIT,
  });
  const [prevPortrait, setPrevPortrait] = useState<string>(INITIAL_PORTRAIT);
  const [transitionDir, setTransitionDir] = useState<"ltr" | "rtl">("ltr");
  const [transitionKey, setTransitionKey] = useState(0);
  const [tourStep, setTourStep] = useState(0);
  const [tourActive, setTourActive] = useState(true);
  const [tourPaused, setTourPaused] = useState(false);

  const heroRef = useRef<HTMLElement | null>(null);
  const heroInViewRef = useRef(true);
  const switchRef = useRef<(nextId: HeroModeId, manual?: boolean) => Promise<void>>(async () => {});
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeMode = modes.find((m) => m.id === activeModeId) ?? modes[0];
  const activeRows = heroCardRows[activeModeId];
  const activePortrait = portraits[activeModeId] ?? INITIAL_PORTRAIT;

  // Lazy load & pre-decode non-Builder portraits on idle so transitions never hitch
  useEffect(() => {
    let cancelled = false;
    const preloadOne = async (id: HeroModeId) => {
      const src = await loadModePortrait(id);
      const img = new Image();
      img.src = src;
      try {
        await img.decode();
      } catch {
        // Fallback if browser declines eager decode
      }
      return src;
    };

    const loadRest = () => {
      void Promise.all([preloadOne("researcher"), preloadOne("leader")]).then(
        ([resImg, leadImg]) => {
          if (cancelled) return;
          setPortraits((prev) => ({
            ...prev,
            researcher: resImg,
            leader: leadImg,
          }));
        },
      );
    };

    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(loadRest, { timeout: 1800 });
      return () => {
        cancelled = true;
        window.cancelIdleCallback(id);
      };
    }
    const timer = globalThis.setTimeout(loadRest, 900);
    return () => {
      cancelled = true;
      globalThis.clearTimeout(timer);
    };
  }, []);

  const switchMode = async (nextId: HeroModeId, manual = true) => {
    if (manual) setTourActive(false);
    if (nextId === activeModeId) return;

    const currentIdx = modes.findIndex((m) => m.id === activeModeId);
    const nextIdx = modes.findIndex((m) => m.id === nextId);
    const dir: "ltr" | "rtl" = nextIdx >= currentIdx ? "ltr" : "rtl";

    let nextSrc = portraits[nextId];
    if (!nextSrc) {
      nextSrc = await loadModePortrait(nextId);
      const img = new Image();
      img.src = nextSrc;
      try {
        await img.decode();
      } catch {
        // Continue with loaded URL
      }
      setPortraits((prev) => ({ ...prev, [nextId]: nextSrc }));
    }

    setPrevPortrait(activePortrait);
    setTransitionDir(dir);
    setActiveModeId(nextId);
    setTransitionKey((k) => k + 1);
  };

  useEffect(() => {
    switchRef.current = switchMode;
  });

  // Gentle 1-tour auto-cycle: Builder -> Researcher -> Community -> Builder
  useEffect(() => {
    if (!tourActive || tourPaused) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const heroEl = heroRef.current;
    const io =
      heroEl && "IntersectionObserver" in window
        ? new IntersectionObserver(([e]) => {
            heroInViewRef.current = e.isIntersecting;
          })
        : null;
    if (io && heroEl) io.observe(heroEl);

    const timer = globalThis.setTimeout(() => {
      if (document.hidden || !heroInViewRef.current) return;
      const nextStep = tourStep + 1;
      void switchRef.current(modes[nextStep % modes.length].id, false);
      if (nextStep >= modes.length) setTourActive(false);
      else setTourStep(nextStep);
    }, 6800);

    return () => {
      io?.disconnect();
      globalThis.clearTimeout(timer);
    };
  }, [tourActive, tourPaused, tourStep]);

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (
      event.key !== "ArrowRight" &&
      event.key !== "ArrowDown" &&
      event.key !== "ArrowLeft" &&
      event.key !== "ArrowUp"
    ) {
      return;
    }
    event.preventDefault();
    const delta =
      event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
    const nextIdx = (index + delta + modes.length) % modes.length;
    const nextMode = modes[nextIdx];
    void switchMode(nextMode.id);
    tabRefs.current[nextIdx]?.focus();
  };

  return (
    <div className="overflow-x-clip">
      {/* 1–2. Full-bleed Hero (floating pill nav sits over top edge) */}
      <section ref={heroRef} className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden bg-obsidian pt-20">
        {/* Whisper-quiet outer edge grid + soft warm wordmark wash */}
        <div aria-hidden="true" className="hero-edge-grid pointer-events-none absolute inset-0" />
        <div aria-hidden="true" className="hero-wordmark-wash pointer-events-none absolute inset-0" />

        {/* Mode-aware warm studio backlights behind portrait shoulders */}
        <div
          aria-hidden="true"
          className={`hero-shoulder-glow pointer-events-none absolute left-1/2 top-[38%] h-[clamp(300px,54vw,760px)] w-[clamp(340px,70vw,1020px)] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl lg:top-[46%] ${
            activeModeId === "builder" ? "opacity-100" : "opacity-0"
          }`}
        />
        <div
          aria-hidden="true"
          className={`hero-shoulder-glow hero-shoulder-glow-researcher pointer-events-none absolute left-1/2 top-[38%] h-[clamp(300px,54vw,760px)] w-[clamp(340px,70vw,1020px)] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl lg:top-[46%] ${
            activeModeId === "researcher" ? "opacity-100" : "opacity-0"
          }`}
        />
        <div
          aria-hidden="true"
          className={`hero-shoulder-glow hero-shoulder-glow-leader pointer-events-none absolute left-1/2 top-[38%] h-[clamp(300px,54vw,760px)] w-[clamp(340px,70vw,1020px)] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl lg:top-[46%] ${
            activeModeId === "leader" ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Giant centered wordmark behind the portrait */}
        <div className="pointer-events-none relative z-0 flex select-none justify-center px-2 pt-3 sm:px-4 lg:absolute lg:inset-x-0 lg:top-[clamp(4.6rem,10vh,6.75rem)] lg:pt-0">
          <h1
            aria-label={profile.name}
            className="wordmark-condensed reveal-rise whitespace-nowrap text-center text-[clamp(4.6rem,21vw,21.5rem)] leading-[0.78] tracking-[-0.045em] text-ivory"
          >
            {v3Config.wordmarkFirst}
            <span className="sr-only"> {v3Config.wordmarkLast}</span>
          </h1>
        </div>

        {/* Flush-bottom pixel-aligned 900x900 cut-out portrait with directional shutter + light-blade */}
        <div className="pointer-events-none relative z-10 mx-auto -mt-12 aspect-square w-[min(86vw,360px)] overflow-hidden max-lg:[mask-image:linear-gradient(to_bottom,black_80%,transparent_100%)] max-lg:[-webkit-mask-image:linear-gradient(to_bottom,black_80%,transparent_100%)] sm:-mt-16 sm:w-[400px] lg:absolute lg:bottom-0 lg:left-1/2 lg:m-0 lg:w-[clamp(560px,49vw,740px)] lg:max-w-none lg:-translate-x-1/2">
          {/* Outgoing portrait gracefully recedes behind the sweep seam */}
          {transitionKey > 0 && (
            <img
              key={`out-${transitionKey}`}
              src={prevPortrait}
              alt=""
              aria-hidden="true"
              width={900}
              height={900}
              className={`absolute inset-0 block h-full w-full object-contain object-bottom ${
                transitionDir === "ltr"
                  ? "portrait-exit-ltr"
                  : "portrait-exit-rtl"
              }`}
            />
          )}

          {/* Incoming portrait sweeps forward with studio exposure bloom */}
          <img
            key={`in-${activeModeId}-${transitionKey}`}
            src={activePortrait}
            alt={`${v3Config.portraitAlt} (${activeMode.label} mode)`}
            width={900}
            height={900}
            fetchPriority="high"
            className={`relative block h-full w-full object-contain object-bottom ${
              transitionKey > 0
                ? transitionDir === "ltr"
                  ? "portrait-enter-ltr"
                  : "portrait-enter-rtl"
                : ""
            }`}
          />

          {/* Silhouette-masked tungsten light-blade sweeping strictly across the portrait */}
          {transitionKey > 0 && (
            <div
              key={`beam-${transitionKey}`}
              aria-hidden="true"
              style={{
                maskImage: `url(${activePortrait})`,
                WebkitMaskImage: `url(${activePortrait})`,
              }}
              className={`portrait-beam-mask pointer-events-none absolute inset-0 overflow-hidden ${
                transitionDir === "ltr"
                  ? "portrait-beam-ltr"
                  : "portrait-beam-rtl"
              }`}
            />
          )}
        </div>

        {/* Subtle bottom scrim so bottom-left & bottom-right stay WCAG AA crisp over torso */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 hidden h-[44%] bg-gradient-to-t from-obsidian via-obsidian/70 to-transparent lg:block"
        />

        {/* Lower overlay: bottom-left Srivastava + hook + CTAs | bottom-right Results card w/ mode tabs */}
        <div className="relative z-30 mx-auto -mt-6 grid w-full max-w-7xl items-end gap-6 bg-gradient-to-t from-obsidian via-obsidian/95 to-transparent px-4 pb-8 pt-6 sm:px-6 lg:mt-0 lg:grid-cols-12 lg:gap-8 lg:bg-none lg:px-10 lg:pb-10 lg:pt-0">
          <div className="reveal-rise reveal-delay-1 lg:col-span-5">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-sans text-xl font-semibold tracking-[-0.02em] text-ivory sm:text-2xl">
                {v3Config.wordmarkLast}
              </span>
              <span className="font-mono text-xs uppercase tracking-[0.14em] text-signal">
                {heroRoleLabels[activeModeId]}
              </span>
            </div>

            <div className="mt-2.5 min-h-[3.6rem] sm:min-h-[4rem]">
              <p
                key={activeMode.id}
                className="mode-text-fade max-w-md text-lg font-normal leading-[1.32] tracking-[-0.015em] text-ivory/95 sm:text-[1.35rem] [text-wrap:balance]"
              >
                {activeMode.hookLine}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <MagneticAction to="/work" variant="primary">
                <span>See my work</span>
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                >
                  <path d="M3 8h10M9 4l4 4-4 4" />
                </svg>
              </MagneticAction>

              <MagneticAction
                href={v3Config.resumeUrl}
                target="_blank"
                rel="noreferrer"
                variant="ghost"
              >
                <span>Résumé</span>
              </MagneticAction>
            </div>
          </div>

          <div
            onPointerEnter={() => setTourPaused(true)}
            onPointerLeave={() => setTourPaused(false)}
            onFocus={() => setTourPaused(true)}
            onBlur={() => setTourPaused(false)}
            className="reveal-rise reveal-delay-2 lg:col-span-5 lg:col-start-8 xl:col-span-5 xl:col-start-8"
          >
            <SpotlightPlaque className="bg-umber-deep/92 p-4 shadow-[0_24px_64px_rgba(0,0,0,0.72)] backdrop-blur-md sm:p-5">
              {/* Integrated mode tabs inside Results card header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-umber-rule pb-3">
                <div
                  role="tablist"
                  aria-label="Portfolio perspective"
                  className="inline-flex items-center gap-1 rounded-full border border-rule-strong bg-obsidian/80 p-0.5"
                >
                  {modes.map((mode, idx) => {
                    const selected = activeModeId === mode.id;
                    return (
                      <button
                        key={mode.id}
                        ref={(el) => {
                          tabRefs.current[idx] = el;
                        }}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        tabIndex={selected ? 0 : -1}
                        onClick={() => void switchMode(mode.id)}
                        onKeyDown={(e) => handleTabKeyDown(e, idx)}
                        className={`relative overflow-hidden cursor-pointer rounded-full px-3 py-1 font-mono text-xs transition-all duration-200 ${
                          selected
                            ? "bg-signal font-medium text-obsidian"
                            : "text-stone hover:bg-white/5 hover:text-ivory"
                        }`}
                      >
                        {selected && tourActive && (
                          <span
                            key={`prog-${tourStep}`}
                            aria-hidden="true"
                            className={`hero-tab-progress pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-obsidian/45 ${
                              tourPaused ? "hero-tab-progress-paused" : ""
                            }`}
                          />
                        )}
                        <span className="relative z-10">{mode.label}</span>
                      </button>
                    );
                  })}
                </div>
                <span className="hidden whitespace-nowrap font-mono text-xs text-muted 2xl:inline">
                  {heroModeSubtitles[activeModeId]}
                </span>
              </div>

              <ul
                key={activeMode.id}
                role="tabpanel"
                aria-label={`${activeMode.label} highlights`}
                className="mode-text-fade mt-2 min-h-[6.75rem] divide-y divide-rule"
              >
                {activeRows.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-col gap-1 py-2 first:pt-1 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-3"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="shrink-0 whitespace-nowrap rounded-full border border-rule-strong px-2 py-0.5 font-mono text-[11px] text-stone">
                        {item.tag}
                      </span>
                      <span className="min-w-0 truncate text-xs font-medium text-ivory sm:text-[13px]">
                        {item.label}
                      </span>
                    </div>
                    <span className="shrink-0 whitespace-nowrap font-mono text-xs font-medium text-ivory tabular-nums sm:text-right">
                      {item.metric}
                    </span>
                  </li>
                ))}
              </ul>
            </SpotlightPlaque>
          </div>
        </div>
      </section>

      {/* 3. High-contrast capability ticker strip (10 distinct items x 2 for seamless loop) */}
      <section
        aria-label="Capabilities"
        className="marquee-wrap overflow-hidden border-y border-rule bg-obsidian py-5"
      >
        <div className="marquee-track items-center gap-10 pr-10">
          {[...v3Config.marqueeItems, ...v3Config.marqueeItems].map((cap, i) => (
            <span
              key={`${cap}-${i}`}
              aria-hidden={i >= v3Config.marqueeItems.length}
              className={`wordmark-condensed inline-flex shrink-0 items-center gap-10 whitespace-nowrap text-xl uppercase tracking-[-0.02em] text-ivory sm:text-2xl ${
                i >= v3Config.marqueeItems.length ? "motion-reduce:hidden" : ""
              }`}
            >
              <span>{cap}</span>
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-signal" />
            </span>
          ))}
        </div>
      </section>

      {/* 4–11. Lower homepage bands (code-split to keep initial JS well below 100 KB gzip) */}
      <Suspense fallback={null}>
        <HomeLowerSections />
      </Suspense>
    </div>
  );
}
