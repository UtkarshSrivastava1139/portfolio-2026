import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { SpotlightPlaque } from "./SpotlightPlaque";
import snapshotData from "../data/githubSnapshot.json";

interface WeekSummary {
  startDate: string;
  endDate: string;
  total: number;
  peakCount: number;
  peakDate: string;
}

interface GitHubSnapshot {
  username: string;
  profileUrl: string;
  totalLastYear: number;
  activeDays: number;
  currentStreak: number;
  longestStreak: number;
  peakDay: { date: string; count: number };
  repoCount: number;
  languages: { name: string; bytes: number; percent: number }[];
  weeks: WeekSummary[];
  fetchedAt: string;
}

const snapshot = snapshotData as GitHubSnapshot;

const SVG_W = 1000;
const SVG_H = 190;
const PAD_TOP = 30;
const PAD_BOTTOM = 16;
const PLOT_H = SVG_H - PAD_TOP - PAD_BOTTOM;
const PATROL_DURATION_MS = 16000; // calm ~16s lap across the year

const LANG_COLORS = [
  "bg-signal",
  "bg-ivory/85",
  "bg-stone/75",
  "bg-muted/70",
  "bg-white/25",
];

function formatShortDate(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

function formatWeekRange(start: string, end: string) {
  return `${formatShortDate(start)} – ${formatShortDate(end)}`;
}

/**
 * Smooth Catmull-Rom -> cubic Bezier path across weekly commit heights.
 */
function buildSmoothPath(points: { x: number; y: number }[]) {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  const base = SVG_H - PAD_BOTTOM;
  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = Math.min(base, Math.max(PAD_TOP - 8, p1.y + (p2.y - p0.y) / 6));
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = Math.min(base, Math.max(PAD_TOP - 8, p2.y - (p3.y - p1.y) / 6));

    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

/** Binary search SVG path length matching a target x coordinate. */
function getPointAndSlopeAtX(
  pathEl: SVGPathElement,
  totalLen: number,
  targetX: number,
) {
  const clampedX = Math.min(SVG_W, Math.max(0, targetX));
  let lo = 0;
  let hi = totalLen;
  for (let i = 0; i < 12; i++) {
    const mid = (lo + hi) * 0.5;
    if (pathEl.getPointAtLength(mid).x < clampedX) lo = mid;
    else hi = mid;
  }
  const len = (lo + hi) * 0.5;
  const pt = pathEl.getPointAtLength(len);
  const eps = Math.min(6, totalLen * 0.01);
  const pPrev = pathEl.getPointAtLength(Math.max(0, len - eps));
  const pNext = pathEl.getPointAtLength(Math.min(totalLen, len + eps));
  return { x: pt.x, y: pt.y, dx: pNext.x - pPrev.x, dy: pNext.y - pPrev.y, len };
}

export function GitHubPulse() {
  const weeks = snapshot.weeks;
  const maxWeekTotal = Math.max(1, ...weeks.map((w) => w.total));
  const peakWeekIdx = useMemo(() => {
    let best = 0;
    for (let i = 1; i < weeks.length; i++) {
      if (weeks[i].total > weeks[best].total) best = i;
    }
    return best;
  }, [weeks]);

  const points = useMemo(() => {
    const denom = Math.max(1, weeks.length - 1);
    const maxSqrt = Math.sqrt(maxWeekTotal);
    return weeks.map((w, i) => {
      const x = (i / denom) * SVG_W;
      const norm = w.total > 0 ? Math.sqrt(w.total) / maxSqrt : 0;
      const y = SVG_H - PAD_BOTTOM - norm * PLOT_H;
      return { x, y };
    });
  }, [weeks, maxWeekTotal]);

  const linePath = useMemo(() => buildSmoothPath(points), [points]);
  const areaPath = useMemo(() => {
    if (!linePath) return "";
    const base = SVG_H - PAD_BOTTOM;
    return `${linePath} L ${SVG_W} ${base} L 0 ${base} Z`;
  }, [linePath]);

  const monthTicks = useMemo(() => {
    const allMonths: { label: string; xPct: number }[] = [];
    let lastMonth = "";
    const denom = Math.max(1, weeks.length - 1);
    weeks.forEach((w, i) => {
      const m = w.startDate.slice(0, 7);
      if (m !== lastMonth) {
        lastMonth = m;
        const d = new Date(`${w.startDate}T00:00:00Z`);
        const label = d.toLocaleDateString("en-US", {
          month: "short",
          timeZone: "UTC",
        });
        allMonths.push({ label, xPct: (i / denom) * 100 });
      }
    });
    return allMonths
      .filter((_, idx) => idx % 2 === 1 || idx === allMonths.length - 1)
      .filter((t, i, arr) => i === 0 || t.xPct - arr[i - 1].xPct >= 8);
  }, [weeks]);

  const [activeIdx, setActiveIdx] = useState<number>(peakWeekIdx);
  const activeIdxRef = useRef<number>(peakWeekIdx);

  // Refs for 60fps zero-rerender rover + trail choreography
  const stageRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const linePathRef = useRef<SVGPathElement | null>(null);
  const trailClipRectRef = useRef<SVGRectElement | null>(null);
  const trailGradRef = useRef<SVGLinearGradientElement | null>(null);
  const cursorLineRef = useRef<SVGLineElement | null>(null);
  const peakRingRef = useRef<SVGCircleElement | null>(null);
  const roverRef = useRef<HTMLDivElement | null>(null);
  const roverFlipRef = useRef<HTMLDivElement | null>(null);
  const thrusterRef = useRef<SVGPathElement | null>(null);

  const ratioRef = useRef<number>(
    weeks.length > 1 ? peakWeekIdx / (weeks.length - 1) : 0,
  );
  const targetRatioRef = useRef<number | null>(null);
  const manualUntilRef = useRef<number>(0);
  const facingRef = useRef<1 | -1>(1);
  const sizeRef = useRef<{ w: number; h: number }>({ w: 960, h: 200 });

  // Measure rendered container so the rover tilts in exact screen pixel space (zero distortion)
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const updateSize = () => {
      sizeRef.current = {
        w: Math.max(1, el.clientWidth),
        h: Math.max(1, el.clientHeight),
      };
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Main 60fps rover patrol + pointer-steering loop
  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const pathEl = linePathRef.current;
    if (!pathEl || weeks.length === 0) return;

    const totalLen = pathEl.getTotalLength();
    const trailSpanSvg = SVG_W * 0.16;
    let lastTs = performance.now();
    let rafId = 0;

    const renderFrame = (ratio: number, boost: boolean) => {
      const targetX = ratio * SVG_W;
      const { x, y, dx, dy } = getPointAndSlopeAtX(pathEl, totalLen, targetX);
      const { w, h } = sizeRef.current;

      // Update vertical scrub hairline in SVG coords
      if (cursorLineRef.current) {
        cursorLineRef.current.setAttribute("x1", x.toFixed(2));
        cursorLineRef.current.setAttribute("x2", x.toFixed(2));
      }

      // Clip glowing trail strictly behind the rover in SVG coordinates (immune to DPR/aspect ratio bugs)
      if (trailClipRectRef.current && trailGradRef.current) {
        const startX =
          facingRef.current === 1
            ? Math.max(0, x - trailSpanSvg)
            : x;
        const endX =
          facingRef.current === 1
            ? x
            : Math.min(SVG_W, x + trailSpanSvg);
        trailClipRectRef.current.setAttribute("x", startX.toFixed(2));
        trailClipRectRef.current.setAttribute("width", Math.max(0, endX - startX).toFixed(2));
        trailGradRef.current.setAttribute(
          "x1",
          (facingRef.current === 1 ? startX : endX).toFixed(2),
        );
        trailGradRef.current.setAttribute(
          "x2",
          (facingRef.current === 1 ? endX : startX).toFixed(2),
        );
      }

      // Position & slope-tilt the crisp un-distorted HTML/SVG rover
      if (roverRef.current) {
        const pxX = (x / SVG_W) * w;
        const pxY = (y / SVG_H) * h;
        const pxDx = (dx / SVG_W) * w;
        const pxDy = (dy / SVG_H) * h;
        const rawAngle = (Math.atan2(pxDy, pxDx) * 180) / Math.PI;
        const clampedAngle = Math.max(-52, Math.min(52, rawAngle));

        // Subtle lap fade right at Dec -> Jan wrap
        const edgeFade =
          ratio < 0.02 ? ratio / 0.02 : ratio > 0.985 ? (1 - ratio) / 0.015 : 1;

        roverRef.current.style.transform = `translate3d(${pxX.toFixed(2)}px, ${pxY.toFixed(2)}px, 0) rotate(${clampedAngle.toFixed(2)}deg)`;
        roverRef.current.style.opacity = String(
          targetRatioRef.current !== null ? 1 : Math.max(0.25, edgeFade),
        );
      }

      if (roverFlipRef.current) {
        roverFlipRef.current.style.transform = `scaleX(${facingRef.current})`;
      }

      // Thruster flare when climbing steeply or riding a high-commit sprint week
      if (thrusterRef.current) {
        const pxDy = (dy / SVG_H) * h;
        const activeBoost = boost || pxDy < -3.5;
        thrusterRef.current.style.opacity = activeBoost ? "0.95" : "0.18";
      }

      // Sync integer week index readout only when crossing week boundaries
      const weekIdx = Math.min(
        weeks.length - 1,
        Math.max(0, Math.round(ratio * (weeks.length - 1))),
      );
      if (weekIdx !== activeIdxRef.current) {
        activeIdxRef.current = weekIdx;
        setActiveIdx(weekIdx);
      }

      // Peak halo ring pops softly when rover passes near a major sprint peak
      if (peakRingRef.current) {
        const wObj = weeks[weekIdx];
        if (wObj && wObj.total >= 60) {
          peakRingRef.current.setAttribute("cx", x.toFixed(2));
          peakRingRef.current.setAttribute("cy", y.toFixed(2));
          peakRingRef.current.setAttribute("opacity", "0.5");
        } else {
          peakRingRef.current.setAttribute("opacity", "0");
        }
      }
    };

    // Initial render
    renderFrame(ratioRef.current, weeks[activeIdxRef.current]?.total >= 60);

    const tick = (now: number) => {
      const dt = Math.min(64, Math.max(0, now - lastTs));
      lastTs = now;

      const steering = targetRatioRef.current !== null;
      if (steering) {
        const target = targetRatioRef.current!;
        const delta = target - ratioRef.current;
        if (Math.abs(delta) > 0.004) {
          facingRef.current = delta >= 0 ? 1 : -1;
        }
        ratioRef.current += delta * Math.min(1, dt * 0.012);
      } else if (!reducedMotion && now >= manualUntilRef.current) {
        facingRef.current = 1;
        ratioRef.current = (ratioRef.current + dt / PATROL_DURATION_MS) % 1;
      }

      const weekIdx = Math.min(
        weeks.length - 1,
        Math.max(0, Math.round(ratioRef.current * (weeks.length - 1))),
      );
      renderFrame(ratioRef.current, weeks[weekIdx]?.total >= 60);

      if (!reducedMotion || steering) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(tick);
    }

    // Store helper so keyboard/reduced-motion pointer events immediately repaint
    const handleReducedSync = () => {
      if (targetRatioRef.current !== null) {
        ratioRef.current = targetRatioRef.current;
      }
      renderFrame(ratioRef.current, weeks[activeIdxRef.current]?.total >= 60);
    };
    const stageEl = stageRef.current;
    stageEl?.addEventListener("rover-sync", handleReducedSync);

    return () => {
      window.cancelAnimationFrame(rafId);
      stageEl?.removeEventListener("rover-sync", handleReducedSync);
    };
  }, [weeks, linePath]);

  const activeWeek = weeks[activeIdx] ?? weeks[0];

  const handlePointer = (event: PointerEvent<HTMLDivElement>) => {
    const el = svgRef.current;
    if (!el || weeks.length === 0) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    targetRatioRef.current = ratio;
    manualUntilRef.current = performance.now() + 1400;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      stageRef.current?.dispatchEvent(new Event("rover-sync"));
    }
  };

  const handlePointerLeave = () => {
    targetRatioRef.current = null;
    manualUntilRef.current = performance.now() + 900;
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      const delta = event.key === "ArrowRight" ? 1 : -1;
      const next = Math.min(
        weeks.length - 1,
        Math.max(0, activeIdxRef.current + delta),
      );
      facingRef.current = delta > 0 ? 1 : -1;
      const r = weeks.length > 1 ? next / (weeks.length - 1) : 0;
      targetRatioRef.current = r;
      ratioRef.current = r;
      manualUntilRef.current = performance.now() + 3000;
      activeIdxRef.current = next;
      setActiveIdx(next);
      stageRef.current?.dispatchEvent(new Event("rover-sync"));
    }
  };

  const metrics = [
    {
      label: "Contributions (12 mo)",
      value: snapshot.totalLastYear.toLocaleString(),
    },
    {
      label: "Public repos",
      value: String(snapshot.repoCount),
    },
    {
      label: "Active days",
      value: String(snapshot.activeDays),
    },
    snapshot.currentStreak > 0
      ? { label: "Current streak", value: `${snapshot.currentStreak}d` }
      : { label: "Longest streak", value: `${snapshot.longestStreak}d` },
  ];

  const langPercentSum =
    snapshot.languages.reduce((sum, l) => sum + l.percent, 0) || 1;

  return (
    <section
      id="commit-pulse"
      aria-labelledby="github-pulse-heading"
      className="mx-auto max-w-6xl scroll-mt-24 border-t border-rule px-4 py-20 sm:px-6 lg:px-10 lg:py-28"
    >
      {/* Header split */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-signal">
            GitHub signal
          </span>
          <h2
            id="github-pulse-heading"
            className="wordmark-condensed mt-3 text-[clamp(2.2rem,4.8vw,3.75rem)] leading-[0.95] tracking-[-0.03em] text-ivory"
          >
            Commit <span className="font-serif font-normal italic">pulse.</span>
          </h2>
        </div>
        <a
          href={snapshot.profileUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 font-mono text-xs text-stone transition-colors hover:text-signal"
        >
          <span>@{snapshot.username}</span>
          <span aria-hidden="true">↗</span>
        </a>
      </div>

      {/* Editorial ruled numerals */}
      <dl className="mt-10 grid grid-cols-2 gap-6 border-y border-rule py-6 md:grid-cols-4">
        {metrics.map((m) => (
          <div key={m.label}>
            <dt className="font-mono text-xs text-muted">{m.label}</dt>
            <dd className="wordmark-condensed mt-1.5 text-3xl tracking-[-0.03em] text-ivory tabular-nums sm:text-4xl">
              {m.value}
            </dd>
          </div>
        ))}
      </dl>

      {/* Studio Seismograph + Slope-Tilting TARS-inspired Rover */}
      <SpotlightPlaque className="mt-8 bg-basalt/80 p-5 sm:p-7">
        {/* Live inline readout synced with rover position */}
        <div className="mb-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="font-mono text-xs uppercase tracking-wider text-signal tabular-nums">
            {formatWeekRange(activeWeek.startDate, activeWeek.endDate)}
          </span>
          <span className="font-sans text-lg font-medium text-ivory tabular-nums">
            {activeWeek.total === 0
              ? "Quiet week"
              : `${activeWeek.total} ${
                  activeWeek.total === 1 ? "contribution" : "contributions"
                }`}
          </span>
          {activeWeek.peakCount > 0 ? (
            <span className="font-mono text-xs text-stone tabular-nums">
              Peak: {activeWeek.peakCount} on {formatShortDate(activeWeek.peakDate)}
            </span>
          ) : (
            <span className="font-mono text-xs text-muted">
              No public commits
            </span>
          )}
        </div>

        {/* Interactive curve stage */}
        <div
          ref={stageRef}
          tabIndex={0}
          role="slider"
          aria-label="Inspect weekly GitHub commit activity"
          aria-valuemin={0}
          aria-valuemax={Math.max(0, weeks.length - 1)}
          aria-valuenow={activeIdx}
          aria-valuetext={`${formatWeekRange(activeWeek.startDate, activeWeek.endDate)}: ${
            activeWeek.total === 0
              ? "Quiet week, no public commits"
              : `${activeWeek.total} ${
                  activeWeek.total === 1 ? "contribution" : "contributions"
                }`
          }`}
          onPointerMove={handlePointer}
          onPointerDown={handlePointer}
          onPointerLeave={handlePointerLeave}
          onKeyDown={handleKeyDown}
          className="relative cursor-crosshair rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-signal"
        >
          <svg
            ref={svgRef}
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            preserveAspectRatio="none"
            className="block h-[168px] w-full touch-pan-y select-none sm:h-[210px]"
          >
            <defs>
              <linearGradient id="pulse-area-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ff5a1f" stopOpacity="0.28" />
                <stop offset="65%" stopColor="#ff5a1f" stopOpacity="0.05" />
                <stop offset="100%" stopColor="#ff5a1f" stopOpacity="0" />
              </linearGradient>
              <linearGradient
                ref={trailGradRef}
                id="pulse-trail-grad"
                gradientUnits="userSpaceOnUse"
                x1="0"
                y1="0"
                x2="160"
                y2="0"
              >
                <stop offset="0%" stopColor="#ff5a1f" stopOpacity="0" />
                <stop offset="55%" stopColor="#ff5a1f" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#f4f1ea" stopOpacity="1" />
              </linearGradient>
              <clipPath id="pulse-trail-clip">
                <rect
                  ref={trailClipRectRef}
                  x="0"
                  y="0"
                  width="0"
                  height={SVG_H}
                />
              </clipPath>
            </defs>

            {/* Subtle horizontal guide hairlines */}
            {[0.25, 0.55, 0.85].map((pct) => {
              const y = PAD_TOP + pct * PLOT_H;
              return (
                <line
                  key={pct}
                  x1={0}
                  x2={SVG_W}
                  y1={y}
                  y2={y}
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth="1"
                />
              );
            })}

            {/* Base curve area & quiet muted stroke */}
            <path d={areaPath} fill="url(#pulse-area-grad)" />
            <path
              ref={linePathRef}
              d={linePath}
              fill="none"
              stroke="rgba(244,241,234,0.32)"
              strokeWidth="2"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />

            {/* Glowing phosphor trail clipped strictly behind the rover */}
            <path
              d={linePath}
              fill="none"
              stroke="url(#pulse-trail-grad)"
              strokeWidth="3"
              strokeLinecap="round"
              clipPath="url(#pulse-trail-clip)"
              vectorEffect="non-scaling-stroke"
            />

            {/* Vertical hairline drop cursor beneath rover */}
            <line
              ref={cursorLineRef}
              x1={0}
              x2={0}
              y1={PAD_TOP - 8}
              y2={SVG_H - PAD_BOTTOM}
              stroke="#ff5a1f"
              strokeOpacity="0.45"
              strokeWidth="1"
              strokeDasharray="3 4"
              vectorEffect="non-scaling-stroke"
            />

            {/* Soft peak pulse halo under high-commit weeks */}
            <circle
              ref={peakRingRef}
              cx={0}
              cy={0}
              r="9"
              fill="#ff5a1f"
              fillOpacity="0.28"
              opacity="0"
            />
          </svg>

          {/* Undistorted slope-tilting TARS-inspired mini rover overlay */}
          <div
            ref={roverRef}
            aria-hidden="true"
            style={{
              left: 0,
              top: 0,
              transformOrigin: "0 0",
              willChange: "transform, opacity",
            }}
            className="pointer-events-none absolute z-10"
          >
            <div
              ref={roverFlipRef}
              className="relative -translate-x-1/2 -translate-y-[92%]"
            >
              <svg
                width="34"
                height="30"
                viewBox="0 0 34 30"
                fill="none"
                className="block overflow-visible drop-shadow-[0_0_8px_rgba(255,90,31,0.45)]"
              >
                {/* Tiny rear thruster/visor exhaust flare during steep climbs & sprint peaks */}
                <path
                  ref={thrusterRef}
                  d="M8 18 L1 16 L3 20 L8 21 Z"
                  fill="#ff5a1f"
                  opacity="0.18"
                />

                {/* Segmented monolith-inspired rover chassis (subtle TARS DNA) */}
                <g>
                  {/* Antenna mast */}
                  <line
                    x1="12"
                    y1="7"
                    x2="12"
                    y2="2"
                    stroke="#b8b4ac"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                  <circle cx="12" cy="1.8" r="1.4" fill="#ff5a1f" />

                  {/* Rear monolith block */}
                  <rect
                    x="9"
                    y="7"
                    width="5.5"
                    height="15"
                    rx="1.5"
                    fill="#d9d5cc"
                    stroke="#131316"
                    strokeWidth="0.9"
                  />
                  {/* Center monolith block */}
                  <rect
                    x="15.2"
                    y="5.5"
                    width="6"
                    height="16.5"
                    rx="1.5"
                    fill="#f4f1ea"
                    stroke="#131316"
                    strokeWidth="0.9"
                  />
                  {/* Front angled visor block */}
                  <rect
                    x="21.9"
                    y="7.5"
                    width="4.8"
                    height="14.5"
                    rx="1.5"
                    fill="#eae6dc"
                    stroke="#131316"
                    strokeWidth="0.9"
                  />

                  {/* Glowing tungsten visor slit */}
                  <rect
                    x="17"
                    y="9.5"
                    width="8.5"
                    height="2.4"
                    rx="1.2"
                    fill="#ff5a1f"
                  />
                  {/* Micro telemetry tick */}
                  <line
                    x1="11"
                    y1="14"
                    x2="13"
                    y2="14"
                    stroke="#131316"
                    strokeWidth="1"
                  />
                </g>

                {/* Crisp dual wheel bogies riding directly on the commit line */}
                <circle
                  cx="12.5"
                  cy="24.8"
                  r="3.1"
                  fill="#131316"
                  stroke="#f4f1ea"
                  strokeWidth="1.35"
                />
                <circle cx="12.5" cy="24.8" r="1" fill="#ff5a1f" />
                <circle
                  cx="23.2"
                  cy="24.8"
                  r="3.1"
                  fill="#131316"
                  stroke="#f4f1ea"
                  strokeWidth="1.35"
                />
                <circle cx="23.2" cy="24.8" r="1" fill="#ff5a1f" />
              </svg>
            </div>
          </div>
        </div>

        {/* Month axis (exact 1:1 coordinate match with SVG width) */}
        <div className="relative mt-2 h-4 border-t border-rule pt-2 font-mono text-xs text-muted">
          {monthTicks.map((t) => (
            <span
              key={`${t.label}-${t.xPct.toFixed(1)}`}
              style={{
                left: `${t.xPct}%`,
                transform:
                  t.xPct > 92
                    ? "translateX(-100%)"
                    : t.xPct < 4
                      ? "translateX(0)"
                      : "translateX(-50%)",
              }}
              className={`absolute top-2 whitespace-nowrap ${
                t.xPct > 92 ? "hidden sm:inline" : ""
              }`}
            >
              {t.label}
            </span>
          ))}
        </div>

        {/* Proportional language usage bar (by bytes of code, matching GitHub) */}
        {snapshot.languages.length > 0 && (
          <div className="mt-6 border-t border-rule pt-5">
            <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
              {snapshot.languages.map((lang, i) => (
                <span
                  key={lang.name}
                  style={{ width: `${(lang.percent / langPercentSum) * 100}%` }}
                  className={`block h-full ${LANG_COLORS[i % LANG_COLORS.length]}`}
                  title={`${lang.name}: ${lang.percent}%`}
                />
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs text-stone">
              {snapshot.languages.map((lang, i) => (
                <span key={lang.name} className="inline-flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 rounded-full ${LANG_COLORS[i % LANG_COLORS.length]}`}
                  />
                  <span className="text-ivory">{lang.name}</span>
                  <span className="text-muted tabular-nums">{lang.percent}%</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </SpotlightPlaque>
    </section>
  );
}
