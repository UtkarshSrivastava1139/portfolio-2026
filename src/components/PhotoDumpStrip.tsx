import { useEffect, useState, type CSSProperties, type PointerEvent } from "react";
import { Link } from "react-router";
import { MusicPill } from "./MusicPill";
import {
  MUSIC_TRACKS,
  pickRandomTrackPair,
  type MusicTrack,
} from "../data/musicTracks";
import { lifePhotos, photoDumpItems, profile } from "../data/uiConfig";

interface OrbitCard {
  id: string;
  src: string;
  alt: string;
  left: string;
  top: string;
  sizeClass: string;
  aspectClass: string;
  rotate: number;
  floatVariant: 0 | 1 | 2 | 3;
  objectPos?: string;
  mobileVisible: boolean;
  mobileLeft?: string;
  mobileTop?: string;
  mobileSizeClass?: string;
}

/**
 * Hand-composed full-bleed orbit around the center headline.
 * Aspect ratios intentionally match each photo's real orientation so faces
 * and presentation slides stay cleanly framed without awkward cropping.
 */
const ORBIT_CARDS: readonly OrbitCard[] = [
  // Top edge peeking prints (kept clear of center headline)
  {
    id: "top-left",
    src: photoDumpItems[0].src, // Bharat Mandapam solo (portrait)
    alt: photoDumpItems[0].alt,
    left: "6%",
    top: "-7%",
    sizeClass: "sm:w-32 lg:w-40",
    aspectClass: "aspect-[3/4]",
    rotate: -6,
    floatVariant: 2,
    objectPos: "object-[50%_20%]",
    mobileVisible: true,
    mobileLeft: "4%",
    mobileTop: "0%",
    mobileSizeClass: "w-24",
  },
  {
    id: "top-right",
    src: photoDumpItems[2].src, // AI Impact Summit flags (portrait)
    alt: photoDumpItems[2].alt,
    left: "70%",
    top: "-8%",
    sizeClass: "sm:w-32 lg:w-40",
    aspectClass: "aspect-[3/4]",
    rotate: 7,
    floatVariant: 1,
    objectPos: "object-[50%_20%]",
    mobileVisible: true,
    mobileLeft: "70%",
    mobileTop: "2%",
    mobileSizeClass: "w-24",
  },
  // Left orbit wing
  {
    id: "left-edge",
    src: lifePhotos.aboutKeynote, // Orientation podium (portrait)
    alt: "Speaking at JSS University orientation podium",
    left: "-2%",
    top: "26%",
    sizeClass: "sm:w-36 lg:w-44",
    aspectClass: "aspect-[3/4]",
    rotate: -8,
    floatVariant: 0,
    objectPos: "object-top",
    mobileVisible: false,
  },
  {
    id: "left-upper-inner",
    src: photoDumpItems[1].src, // IEEE YESIST'12 Malaysia main banner (4:3)
    alt: photoDumpItems[1].alt,
    left: "16%",
    top: "18%",
    sizeClass: "sm:w-36 lg:w-44",
    aspectClass: "aspect-[4/3]",
    rotate: 5,
    floatVariant: 2,
    objectPos: "object-top",
    mobileVisible: true,
    mobileLeft: "34%",
    mobileTop: "4%",
    mobileSizeClass: "w-28",
  },
  {
    id: "left-mid",
    src: photoDumpItems[10].src, // IEEE Day stage (wide)
    alt: photoDumpItems[10].alt,
    left: "14%",
    top: "44%",
    sizeClass: "sm:w-32 lg:w-40",
    aspectClass: "aspect-[16/9]",
    rotate: -5,
    floatVariant: 1,
    mobileVisible: false,
  },
  {
    id: "left-low",
    src: photoDumpItems[9].src, // Hack4Delhi team (4:3)
    alt: photoDumpItems[9].alt,
    left: "4%",
    top: "68%",
    sizeClass: "sm:w-36 lg:w-48",
    aspectClass: "aspect-[4/3]",
    rotate: 6,
    floatVariant: 3,
    objectPos: "object-top",
    mobileVisible: true,
    mobileLeft: "2%",
    mobileTop: "56%",
    mobileSizeClass: "w-28",
  },
  // Bottom sweep (wide frames matched to their real 3:2 / 4:3 ratios!)
  {
    id: "bottom-left",
    src: photoDumpItems[8].src, // IEEE Bot Blitz build (4:3)
    alt: photoDumpItems[8].alt,
    left: "21%",
    top: "74%",
    sizeClass: "sm:w-32 lg:w-44",
    aspectClass: "aspect-[4/3]",
    rotate: -6,
    floatVariant: 0,
    mobileVisible: false,
  },
  {
    id: "bottom-icseti",
    src: photoDumpItems[3].src, // ICSETI 2026 presenting (1280x847 => 3:2!)
    alt: photoDumpItems[3].alt,
    left: "39%",
    top: "72%",
    sizeClass: "sm:w-44 lg:w-56",
    aspectClass: "aspect-[3/2]",
    rotate: 3,
    floatVariant: 2,
    objectPos: "object-top",
    mobileVisible: true,
    mobileLeft: "31%",
    mobileTop: "48%",
    mobileSizeClass: "w-36",
  },
  {
    id: "bottom-ncea",
    src: photoDumpItems[7].src, // NCEA-SSEM 2026 presenting (3:2)
    alt: photoDumpItems[7].alt,
    left: "59%",
    top: "75%",
    sizeClass: "sm:w-36 lg:w-48",
    aspectClass: "aspect-[3/2]",
    rotate: -4,
    floatVariant: 1,
    objectPos: "object-top",
    mobileVisible: false,
  },
  {
    id: "bottom-right-inner",
    src: photoDumpItems[11].src, // HackWithUP InnoPlan AI desk (4:3)
    alt: photoDumpItems[11].alt,
    left: "77%",
    top: "68%",
    sizeClass: "sm:w-36 lg:w-48",
    aspectClass: "aspect-[4/3]",
    rotate: 5,
    floatVariant: 3,
    mobileVisible: true,
    mobileLeft: "69%",
    mobileTop: "58%",
    mobileSizeClass: "w-28",
  },
  // Right orbit wing
  {
    id: "right-upper-inner",
    src: photoDumpItems[4].src, // India Innovates hall (16:9)
    alt: photoDumpItems[4].alt,
    left: "68%",
    top: "20%",
    sizeClass: "sm:w-36 lg:w-48",
    aspectClass: "aspect-[16/9]",
    rotate: -6,
    floatVariant: 0,
    mobileVisible: false,
  },
  {
    id: "right-mid",
    src: photoDumpItems[6].src, // Founder's Pit judging floor (4:3)
    alt: photoDumpItems[6].alt,
    left: "72%",
    top: "43%",
    sizeClass: "sm:w-32 lg:w-40",
    aspectClass: "aspect-[4/3]",
    rotate: 4,
    floatVariant: 2,
    objectPos: "object-top",
    mobileVisible: false,
  },
  {
    id: "right-edge",
    src: lifePhotos.aboutMicrosoft, // Microsoft visit (portrait)
    alt: "Visiting the Microsoft office",
    left: "86%",
    top: "14%",
    sizeClass: "sm:w-36 lg:w-44",
    aspectClass: "aspect-[3/4]",
    rotate: 8,
    floatVariant: 3,
    objectPos: "object-top",
    mobileVisible: false,
  },
  {
    id: "right-low-edge",
    src: photoDumpItems[5].src, // Microsoft Office crew (4:3)
    alt: photoDumpItems[5].alt,
    left: "88%",
    top: "52%",
    sizeClass: "sm:w-36 lg:w-44",
    aspectClass: "aspect-[4/3]",
    rotate: -7,
    floatVariant: 1,
    objectPos: "object-top",
    mobileVisible: true,
    mobileLeft: "66%",
    mobileTop: "32%",
    mobileSizeClass: "w-24",
  },
];

export function PhotoDumpStrip() {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selected, setSelected] = useState<{ src: string; alt: string } | null>(null);
  const [offsets, setOffsets] = useState<Record<string, { x: number; y: number }>>({});
  const [dragState, setDragState] = useState<{
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);
  // SSR-safe deterministic initial pair, randomized gently on client mount
  const [featuredTracks, setFeaturedTracks] = useState<[MusicTrack, MusicTrack]>([
    MUSIC_TRACKS[0],
    MUSIC_TRACKS[2],
  ]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setFeaturedTracks(pickRandomTrackPair());
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const shuffleTracks = () => {
    setFeaturedTracks((prev) => pickRandomTrackPair(prev.map((t) => t.id)));
  };

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  const handlePointerDown = (id: string, e: PointerEvent<HTMLButtonElement>) => {
    const cur = offsets[id] ?? { x: 0, y: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragState({
      id,
      startX: e.clientX,
      startY: e.clientY,
      origX: cur.x,
      origY: cur.y,
      moved: false,
    });
  };

  const handlePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (!dragState) return;
    const dx = e.clientX - dragState.startX;
    const dy = e.clientY - dragState.startY;
    const moved = dragState.moved || Math.hypot(dx, dy) > 6;
    setDragState((prev) => (prev ? { ...prev, moved } : null));
    setOffsets((prev) => ({
      ...prev,
      [dragState.id]: { x: dragState.origX + dx, y: dragState.origY + dy },
    }));
  };

  const handlePointerUp = (id: string, item: { src: string; alt: string }) => {
    const wasClick = dragState && dragState.id === id && !dragState.moved;
    setDragState(null);
    if (wasClick) setSelected(item);
  };

  return (
    <section
      aria-label="Moments off the screen"
      className="snapshot-grid-bg relative overflow-hidden border-y border-rule bg-obsidian"
    >
      {/* Subtle warm radial atmosphere keeping center headline luminous */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_50%_at_50%_40%,rgba(255,90,31,0.08),rgba(11,11,12,0.55)_65%,rgba(11,11,12,0.92)_100%)]"
      />

      {/* Top/bottom subtle edge blend */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-16 bg-gradient-to-b from-obsidian to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-16 bg-gradient-to-t from-obsidian to-transparent"
      />

      {/* Full-bleed desktop orbit stage / clean stacked mobile layout */}
      <div className="relative mx-auto flex min-h-[580px] flex-col justify-between px-4 py-14 sm:min-h-[680px] sm:justify-start sm:px-6 lg:min-h-[760px]">
        {/* Centered typographic anchor */}
        <div className="relative z-30 mx-auto max-w-xl text-center sm:pt-10 lg:pt-14">
          <div className="font-serif text-3xl italic leading-none text-stone sm:text-4xl lg:text-[2.75rem]">
            Moments on
          </div>
          <h2 className="wordmark-condensed -mt-1 text-[clamp(3rem,6.5vw,5.25rem)] leading-[0.92] tracking-[-0.04em] text-ivory">
            LinkedIn<span className="text-signal">.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-stone sm:text-base [text-wrap:balance]">
            Hackathons, stages, workshops, and the candid moments between builds.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a
              href={profile.linkedin.value}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-ivory/35 bg-obsidian/70 px-6 py-2.5 text-sm font-medium text-ivory backdrop-blur-sm transition-colors duration-150 hover:border-signal hover:bg-signal hover:text-obsidian"
            >
              <span>Connect on LinkedIn</span>
              <span aria-hidden="true">↗</span>
            </a>

            <Link
              to="/life"
              className="inline-flex items-center gap-1.5 rounded-full border border-rule-strong bg-basalt/70 px-4 py-2.5 font-mono text-xs text-stone backdrop-blur-sm transition-colors hover:border-ivory/50 hover:text-ivory"
            >
              <span>Life</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          {/* Two curated listening pills (random pair per visit + shuffle) */}
          <div className="mt-5 flex flex-col items-center gap-2">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <MusicPill
                track={featuredTracks[0]}
                tiltClass="sm:-rotate-[1.5deg] hover:rotate-0"
              />
              <MusicPill
                track={featuredTracks[1]}
                tiltClass="sm:rotate-[1.5deg] hover:rotate-0"
              />
            </div>
            <button
              type="button"
              onClick={shuffleTracks}
              className="cursor-pointer font-mono text-[10px] tracking-[0.08em] text-muted transition-colors hover:text-signal"
            >
              ↻ Shuffle · 30s preview
            </button>
          </div>

          {Object.keys(offsets).length > 0 && (
            <button
              type="button"
              onClick={() => setOffsets({})}
              className="mt-4 cursor-pointer font-mono text-xs text-muted transition-colors hover:text-signal"
            >
              Reset layout
            </button>
          )}
        </div>

        {/* Orbiting vivid prints (desktop absolute full-bleed / mobile neat lower field) */}
        <div className="relative mt-10 h-[330px] w-full sm:static sm:mt-0 sm:h-auto">
          {ORBIT_CARDS.map((card) => {
            const isHovered = hoveredId === card.id;
            const isDimmed = hoveredId !== null && !isHovered;
            const drag = offsets[card.id] ?? { x: 0, y: 0 };
            const isDragging = dragState?.id === card.id;
            const floatClass =
              isHovered || isDragging ? "" : `scatter-float-${card.floatVariant}`;

            return (
              <div
                key={card.id}
                style={
                  {
                    "--sx": card.left,
                    "--sy": card.top,
                    "--msx": card.mobileLeft ?? card.left,
                    "--msy": card.mobileTop ?? card.top,
                    transform: `translate3d(${drag.x}px, ${drag.y}px, 0)`,
                  } as CSSProperties
                }
                className={`scatter-pos absolute ${
                  card.mobileSizeClass ?? ""
                } ${card.sizeClass} ${
                  card.mobileVisible ? "block" : "hidden sm:block"
                } ${isHovered || isDragging ? "z-40" : "z-20"}`}
              >
                <div className={floatClass}>
                  <button
                    type="button"
                    aria-label={`View photo: ${card.alt}`}
                    onMouseEnter={() => setHoveredId(card.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(card.id)}
                    onBlur={() => setHoveredId(null)}
                    onPointerDown={(e) => handlePointerDown(card.id, e)}
                    onPointerMove={handlePointerMove}
                    onPointerUp={() =>
                      handlePointerUp(card.id, { src: card.src, alt: card.alt })
                    }
                    style={{
                      transform: isHovered
                        ? "rotate(0deg) scale(1.42)"
                        : `rotate(${card.rotate}deg) scale(1)`,
                    }}
                    className={`block w-full origin-center cursor-grab touch-none overflow-hidden rounded-2xl border bg-basalt shadow-[0_20px_50px_rgba(0,0,0,0.72)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:cursor-grabbing focus-visible:outline focus-visible:outline-2 focus-visible:outline-signal motion-reduce:transition-none ${card.aspectClass} ${
                      isHovered
                        ? "border-ivory/75 opacity-100 shadow-[0_32px_84px_rgba(0,0,0,0.92)]"
                        : isDimmed
                          ? "border-rule opacity-45"
                          : "border-white/15 opacity-100"
                    }`}
                  >
                    <img
                      src={card.src}
                      alt={card.alt}
                      width={520}
                      height={520}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      className={`pointer-events-none block h-full w-full object-cover ${card.objectPos ?? "object-center"}`}
                    />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tap/click fullscreen lightbox */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Expanded snapshot"
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 flex cursor-zoom-out items-center justify-center bg-obsidian/92 p-4 backdrop-blur-sm sm:p-8"
        >
          <img
            src={selected.src}
            alt={selected.alt}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82dvh] max-w-[92vw] cursor-default rounded-2xl border border-rule-strong object-contain shadow-[0_32px_90px_rgba(0,0,0,0.88)]"
          />
          <button
            type="button"
            onClick={() => setSelected(null)}
            aria-label="Close photo"
            className="fixed right-5 top-5 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-rule-strong bg-basalt text-ivory transition-colors hover:border-signal hover:text-signal"
          >
            ×
          </button>
        </div>
      )}
    </section>
  );
}
