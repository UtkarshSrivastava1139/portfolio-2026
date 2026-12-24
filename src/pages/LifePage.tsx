import { useEffect, useState } from "react";
import { Link } from "react-router";
import { MusicPill } from "../components/MusicPill";
import { SpotlightPlaque } from "../components/SpotlightPlaque";
import { MUSIC_TRACKS } from "../data/musicTracks";
import {
  featuredCertificates,
  lifeBento,
  lifeChapters,
  lifeMicroStats,
  outsideLaptopShelf,
  type LifeBentoItem,
  type LifeIconName,
} from "../data/lifeData";

interface LightboxEntry {
  src: string;
  alt: string;
  title: string;
  meta: string;
  story: string;
}

function LifeIcon({ name, className = "h-4 w-4" }: { name: LifeIconName; className?: string }) {
  switch (name) {
    case "trophy":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
          <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
          <path d="M4 22h16" />
          <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
          <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
          <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
        </svg>
      );
    case "globe":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
          <path d="M2 12h20" />
        </svg>
      );
    case "calendar":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M8 2v4" />
          <path d="M16 2v4" />
          <rect width="18" height="18" x="3" y="4" rx="2" />
          <path d="M3 10h18" />
        </svg>
      );
    case "users":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case "code":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
        </svg>
      );
    case "award":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <circle cx="12" cy="8" r="6" />
          <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      );
  }
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    typeof window !== "undefined" && Boolean(window.matchMedia)
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false,
  );
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

function useCarousel(length: number, interval: number, paused: boolean, reduced: boolean) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (paused || reduced || length <= 1) return;
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % length);
    }, interval);
    return () => window.clearInterval(id);
  }, [length, interval, paused, reduced]);
  return [index, setIndex] as const;
}

function ImageCarouselTile({
  item,
  reduced,
  onOpen,
}: {
  item: Extract<LifeBentoItem, { type: "image-carousel" }>;
  reduced: boolean;
  onOpen: (entries: readonly LightboxEntry[], startIndex: number) => void;
}) {
  const [paused, setPaused] = useState(false);
  const [index, setIndex] = useCarousel(item.slides.length, item.interval, paused, reduced);
  const active = item.slides[index];

  const lightboxEntries: LightboxEntry[] = item.slides.map((s) => ({
    src: s.src,
    alt: s.alt,
    title: s.title,
    meta: `${s.year} · ${s.place}`,
    story: s.story,
  }));

  return (
    <div
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="group relative h-full w-full overflow-hidden rounded-3xl border border-rule bg-basalt transition-transform duration-300 hover:-translate-y-0.5 hover:border-rule-strong"
    >
      {/* Layered crossfade stack */}
      <button
        type="button"
        onClick={() => onOpen(lightboxEntries, index)}
        aria-label={`Open photo story: ${active.title}`}
        className="absolute inset-0 block h-full w-full cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-signal"
      >
        {item.slides.map((slide, i) => (
          <img
            key={slide.src}
            src={slide.src}
            alt={i === index ? slide.alt : ""}
            aria-hidden={i !== index}
            loading={i === 0 ? "eager" : "lazy"}
            decoding="async"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out ${
              slide.objectPos ?? "object-center"
            } ${i === index ? "opacity-100 group-hover:scale-[1.03]" : "pointer-events-none opacity-0"}`}
            style={{ transitionProperty: "opacity, transform" }}
          />
        ))}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/92 via-obsidian/35 to-transparent"
        />
      </button>

      {/* Top row: subtle eyebrow + expand hint */}
      <div className="pointer-events-none absolute inset-x-4 top-4 flex items-center justify-between gap-2">
        {item.eyebrow ? (
          <span className="rounded-full border border-white/15 bg-obsidian/65 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ivory/90 backdrop-blur-sm">
            {item.eyebrow}
          </span>
        ) : (
          <span />
        )}
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-obsidian/65 font-mono text-[11px] text-ivory/80 opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100">
          ↗
        </span>
      </div>

      {/* Bottom caption + clickable progress bars */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col justify-end p-4 sm:p-5">
        <div className="mb-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-obsidian/65 text-signal backdrop-blur-sm">
          <LifeIcon name={active.iconName} className="h-3.5 w-3.5" />
        </div>
        <div className="font-serif text-xl font-normal leading-tight text-ivory sm:text-2xl">
          {active.title}
        </div>
        <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-stone">
          {active.subtitle}
        </div>

        {item.slides.length > 1 && (
          <div
            className="pointer-events-auto mt-3.5 flex gap-1.5"
            role="tablist"
            aria-label={`${item.eyebrow ?? "Gallery"} slides`}
          >
            {item.slides.map((slide, i) => (
              <button
                key={slide.src}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Show slide ${i + 1}: ${slide.title}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setIndex(i);
                }}
                className="group/bar py-1.5 flex-1 cursor-pointer focus:outline-none"
              >
                <span
                  className={`block h-[3px] w-full rounded-full transition-colors duration-300 ${
                    i === index
                      ? "bg-signal"
                      : "bg-white/25 group-hover/bar:bg-white/55"
                  }`}
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCarouselTile({
  item,
  reduced,
}: {
  item: Extract<LifeBentoItem, { type: "stat-carousel" }>;
  reduced: boolean;
}) {
  const [paused, setPaused] = useState(false);
  const [index, setIndex] = useCarousel(item.slides.length, item.interval, paused, reduced);
  const slide = item.slides[index];
  const isSignal = item.variant === "signal";

  return (
    <div
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      className={`flex h-full w-full flex-col justify-between overflow-hidden rounded-3xl border p-5 sm:p-6 ${
        isSignal
          ? "border-signal bg-signal text-obsidian"
          : "border-rule bg-basalt text-ivory"
      }`}
    >
      <div
        className={`font-mono text-[10px] uppercase tracking-[0.14em] ${
          isSignal ? "text-obsidian/75" : "text-muted"
        }`}
      >
        {slide.title}
      </div>

      <div className="my-2">
        <div className="wordmark-condensed text-[clamp(2.8rem,4.8vw,4rem)] leading-none tracking-[-0.04em] tabular-nums">
          {slide.value}
        </div>
        <p
          className={`mt-2.5 text-xs leading-relaxed ${
            isSignal ? "text-obsidian/85" : "text-stone"
          }`}
        >
          {slide.subtitle}
        </p>
      </div>

      {item.slides.length > 1 && (
        <div className="flex gap-1.5" role="tablist" aria-label="Stat highlights">
          {item.slides.map((s, i) => (
            <button
              key={s.title}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Show ${s.title}`}
              onClick={() => setIndex(i)}
              className="flex-1 cursor-pointer py-1 focus:outline-none"
            >
              <span
                className={`block h-[3px] w-full rounded-full transition-colors duration-300 ${
                  i === index
                    ? isSignal
                      ? "bg-obsidian"
                      : "bg-signal"
                    : isSignal
                      ? "bg-obsidian/25"
                      : "bg-white/20"
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function QuoteTile({ item }: { item: Extract<LifeBentoItem, { type: "quote" }> }) {
  return (
    <SpotlightPlaque className="h-full bg-basalt/90 p-5 sm:p-6">
      <div className="flex h-full flex-col justify-between">
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-6 w-6 text-signal/80"
          aria-hidden="true"
        >
          <path d="M9.983 3v7.391c0 5.704-3.731 9.57-8.983 10.609l-.995-2.151c2.432-.917 3.995-3.638 3.995-5.849h-4v-10h9.983zm14.017 0v7.391c0 5.704-3.748 9.571-9 10.609l-.996-2.151c2.433-.917 3.996-3.638 3.996-5.849h-3.983v-10h9.983z" />
        </svg>
        <blockquote className="font-serif text-lg italic leading-snug text-ivory sm:text-xl">
          &ldquo;{item.text}&rdquo;
        </blockquote>
        <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-signal">
          {item.author}
        </div>
      </div>
    </SpotlightPlaque>
  );
}

export function LifePage() {
  const reduced = useReducedMotion();
  const [lightbox, setLightbox] = useState<{
    entries: readonly LightboxEntry[];
    index: number;
  } | null>(null);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowRight") {
        setLightbox((cur) =>
          cur ? { ...cur, index: (cur.index + 1) % cur.entries.length } : null,
        );
      }
      if (e.key === "ArrowLeft") {
        setLightbox((cur) =>
          cur
            ? { ...cur, index: (cur.index - 1 + cur.entries.length) % cur.entries.length }
            : null,
        );
      }
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [lightbox]);

  const chapterEntries: LightboxEntry[] = lifeChapters.map((c) => ({
    src: c.src,
    alt: c.alt,
    title: c.title,
    meta: `${c.year} · ${c.place}`,
    story: c.takeaway,
  }));

  const certEntries: LightboxEntry[] = featuredCertificates.map((c) => ({
    src: c.src,
    alt: c.alt,
    title: c.title,
    meta: `${c.year} · ${c.category}`,
    story: c.org,
  }));

  const activeLb = lightbox ? lightbox.entries[lightbox.index] : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-22 lg:px-10">
      {/* Band 1: Header + 4-stat micro strip */}
      <header className="flex flex-col gap-8 border-b border-rule pb-10 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-signal">
            Life · Beyond Code
          </span>
          <h1 className="wordmark-condensed mt-3 text-[clamp(2.6rem,6vw,4.9rem)] leading-[0.92] tracking-[-0.03em] text-ivory">
            Rooms, people &amp; <span className="font-serif font-normal italic">moments.</span>
          </h1>
          <p className="mt-4 text-base leading-relaxed text-stone">
            Stages, hackathons, student communities, and the memories gathered
            along the way. Click any frame for the story behind it.
          </p>
        </div>

        <dl className="grid grid-cols-2 gap-x-8 gap-y-4 sm:flex sm:flex-wrap sm:gap-x-7">
          {lifeMicroStats.map((stat) => (
            <div key={stat.label}>
              <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                {stat.label}
              </dt>
              <dd className="wordmark-condensed mt-1 text-2xl text-ivory tabular-nums sm:text-3xl">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </header>

      {/* Band 2: Upgraded Life Beyond Code Bento Mosaic */}
      <section aria-labelledby="bento-heading" className="mt-12">
        <div className="mb-5 flex items-baseline justify-between gap-3">
          <h2
            id="bento-heading"
            className="font-mono text-xs uppercase tracking-[0.14em] text-ivory"
          >
            Life Beyond Code
          </h2>
          <span className="font-mono text-[11px] text-muted sm:hidden">
            Tap any frame
          </span>
          <span className="hidden font-mono text-[11px] text-muted sm:inline">
            Hover to pause · click to open
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:auto-rows-[220px] sm:grid-cols-2 md:auto-rows-[240px] md:grid-cols-4 md:gap-5">
          {lifeBento.map((item) => {
            const isWide = item.colSpan === "md:col-span-2";
            const isTall = item.rowSpan === "md:row-span-2";
            const mobileHeight = isTall
              ? "h-[360px] sm:h-auto"
              : item.type === "image-carousel"
                ? isWide
                  ? "h-[280px] sm:h-auto"
                  : "h-[300px] sm:h-auto"
                : "min-h-[210px] sm:min-h-0 sm:h-auto";

            return (
              <div
                key={item.id}
                className={`${mobileHeight} ${
                  isWide ? "sm:col-span-2 md:col-span-2" : ""
                } ${isTall ? "sm:row-span-2 md:row-span-2" : ""}`}
              >
                {item.type === "image-carousel" ? (
                  <ImageCarouselTile
                    item={item}
                    reduced={reduced}
                    onOpen={(entries, startIndex) =>
                      setLightbox({ entries, index: startIndex })
                    }
                  />
                ) : item.type === "stat-carousel" ? (
                  <StatCarouselTile item={item} reduced={reduced} />
                ) : (
                  <QuoteTile item={item} />
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Band 3: Places & Rooms (5 visual chapter stops) */}
      <section aria-labelledby="chapters-heading" className="mt-20 border-t border-rule pt-14">
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-signal">
              Journey
            </span>
            <h2
              id="chapters-heading"
              className="wordmark-condensed mt-2 text-[clamp(2rem,4.5vw,3.3rem)] leading-[0.96] tracking-[-0.03em] text-ivory"
            >
              Places &amp; <span className="font-serif font-normal italic">rooms.</span>
            </h2>
          </div>
          <span className="font-mono text-[11px] text-muted">
            2024 to 2026
          </span>
        </div>

        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {lifeChapters.map((chapter, idx) => (
            <li key={`${chapter.year}-${chapter.title}`}>
              <button
                type="button"
                onClick={() => setLightbox({ entries: chapterEntries, index: idx })}
                className="group flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-rule bg-basalt/70 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-rule-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-signal"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-obsidian">
                  <img
                    src={chapter.src}
                    alt={chapter.alt}
                    loading="lazy"
                    decoding="async"
                    className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                      chapter.objectPos ?? "object-center"
                    }`}
                  />
                  <span className="absolute left-2.5 top-2.5 rounded-full border border-white/15 bg-obsidian/75 px-2.5 py-0.5 font-mono text-[10px] text-signal backdrop-blur-sm">
                    {chapter.year}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                    {chapter.place}
                  </div>
                  <h3 className="mt-1.5 font-serif text-lg font-normal leading-snug text-ivory group-hover:text-signal">
                    {chapter.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone">
                    {chapter.takeaway}
                  </p>
                </div>
              </button>
            </li>
          ))}
        </ol>
      </section>

      {/* Band 4: Curated Certificates Wall */}
      <section aria-labelledby="certs-heading" className="mt-20 border-t border-rule pt-14">
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-signal">
              Selected proof
            </span>
            <h2
              id="certs-heading"
              className="wordmark-condensed mt-2 text-[clamp(2rem,4.5vw,3.3rem)] leading-[0.96] tracking-[-0.03em] text-ivory"
            >
              Certificates &amp; <span className="font-serif font-normal italic">honors.</span>
            </h2>
          </div>
          <span className="font-mono text-[11px] text-muted">
            {featuredCertificates.length} highlights · click to enlarge
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featuredCertificates.map((cert, idx) => (
            <button
              key={cert.id}
              type="button"
              onClick={() => setLightbox({ entries: certEntries, index: idx })}
              className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-rule bg-basalt/70 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-rule-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-signal"
            >
              <div className="flex aspect-[16/10] w-full items-center justify-center overflow-hidden border-b border-rule bg-obsidian p-3">
                <img
                  src={cert.src}
                  alt={cert.alt}
                  loading="lazy"
                  decoding="async"
                  className="max-h-full max-w-full rounded-md object-contain transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.12em]">
                  <span className="text-signal">{cert.category}</span>
                  <span className="text-muted">{cert.year}</span>
                </div>
                <div className="mt-1.5 font-serif text-xl font-normal text-ivory group-hover:text-signal">
                  {cert.title}
                </div>
                <div className="mt-1 font-mono text-[11px] text-stone">
                  {cert.org}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Band 5: Outside the Laptop (calm shelf ready for non-tech additions) */}
      <section aria-labelledby="outside-heading" className="mt-20 border-t border-rule pt-14">
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-signal">
              Personal shelf
            </span>
            <h2
              id="outside-heading"
              className="wordmark-condensed mt-2 text-[clamp(2rem,4.5vw,3.3rem)] leading-[0.96] tracking-[-0.03em] text-ivory"
            >
              Outside the <span className="font-serif font-normal italic">laptop.</span>
            </h2>
          </div>
          <span className="font-mono text-[11px] text-muted">
            More non-tech frames on the way
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {outsideLaptopShelf.map((slot) => (
            <SpotlightPlaque
              key={slot.id}
              className="bg-basalt/60 p-6"
            >
              <div className="flex h-full flex-col justify-between gap-6">
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em]">
                    <span className="text-signal">{slot.eyebrow}</span>
                    <span className="rounded-full border border-rule-strong px-2 py-0.5 text-muted">
                      {slot.status}
                    </span>
                  </div>
                  <h3 className="mt-3 font-serif text-2xl font-normal text-ivory">
                    {slot.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone">
                    {slot.detail}
                  </p>
                </div>
              </div>
            </SpotlightPlaque>
          ))}
        </div>
      </section>

      {/* Band 6: On Rotation (shared global audio + Nod dance mode) */}
      <section aria-labelledby="rotation-heading" className="mt-16 border-t border-rule pt-12">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="rotation-heading"
            className="scroll-mt-24 font-mono text-xs uppercase tracking-[0.14em] text-signal"
          >
            On rotation
          </h2>
          <span className="font-mono text-[11px] text-muted">
            30s previews · Nod grooves along when playing
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {MUSIC_TRACKS.map((track) => (
            <MusicPill key={track.id} track={track} variant="shelf" />
          ))}
        </div>
      </section>

      {/* Calm closing row */}
      <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-rule pt-8 sm:flex-row sm:items-center">
        <p className="text-sm text-stone">
          Want to see what was built along the way?
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/work"
            className="inline-flex items-center gap-1.5 rounded-full border border-rule-strong px-4 py-2 font-mono text-xs text-ivory transition-colors hover:border-signal hover:text-signal"
          >
            <span>Explore work</span>
            <span aria-hidden="true">→</span>
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center gap-1.5 rounded-full bg-signal px-4 py-2 font-mono text-xs font-medium text-obsidian transition-opacity hover:opacity-90"
          >
            <span>Say hello</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>

      {/* Story Lightbox Modal */}
      {activeLb && lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLb.title}
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/90 p-4 backdrop-blur-md sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-rule-strong bg-basalt shadow-[0_32px_90px_rgba(0,0,0,0.75)]"
          >
            <div className="relative flex min-h-0 flex-1 items-center justify-center bg-obsidian p-3 sm:p-5">
              <img
                src={activeLb.src}
                alt={activeLb.alt}
                className="max-h-[60vh] w-auto max-w-full rounded-xl object-contain"
              />
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Close photo view"
                className="absolute right-4 top-4 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-rule-strong bg-basalt/90 font-mono text-sm text-ivory transition-colors hover:border-signal hover:text-signal"
              >
                ×
              </button>
            </div>

            <div className="flex flex-col gap-4 border-t border-rule p-5 sm:flex-row sm:items-end sm:justify-between sm:p-6">
              <div className="max-w-2xl">
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-signal">
                  {activeLb.meta}
                </div>
                <h3 className="mt-1 font-serif text-2xl font-normal text-ivory">
                  {activeLb.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-stone">
                  {activeLb.story}
                </p>
              </div>

              {lightbox.entries.length > 1 && (
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() =>
                      setLightbox((cur) =>
                        cur
                          ? {
                              ...cur,
                              index: (cur.index - 1 + cur.entries.length) % cur.entries.length,
                            }
                          : null,
                      )
                    }
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-rule-strong text-ivory transition-colors hover:border-signal hover:text-signal"
                  >
                    ←
                  </button>
                  <span className="min-w-[3.2rem] text-center font-mono text-[11px] text-muted tabular-nums">
                    {lightbox.index + 1} / {lightbox.entries.length}
                  </span>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() =>
                      setLightbox((cur) =>
                        cur
                          ? { ...cur, index: (cur.index + 1) % cur.entries.length }
                          : null,
                      )
                    }
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-rule-strong text-ivory transition-colors hover:border-signal hover:text-signal"
                  >
                    →
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
