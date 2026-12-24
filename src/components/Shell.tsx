import { lazy, Suspense, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { useMusic } from "../context/MusicContext";
import { profile, v3Config } from "../data/uiConfig";
import { NodLoader } from "./NodLoader";

const NodMascot = lazy(() =>
  import("./NodMascot").then((m) => ({ default: m.NodMascot })),
);
const NodAssistant = lazy(() =>
  import("./nod/NodAssistant").then((m) => ({ default: m.NodAssistant })),
);
const CommandPalette = lazy(() =>
  import("./CommandPalette").then((m) => ({ default: m.CommandPalette })),
);

interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}

function shouldSkipMobile3d(): boolean {
  const nav = navigator as Navigator & { connection?: NetworkInformationLike };
  const conn = nav.connection;
  if (!conn) return false;
  if (conn.saveData) return true;
  return (
    conn.effectiveType === "slow-2g" ||
    conn.effectiveType === "2g" ||
    conn.effectiveType === "3g"
  );
}

function subscribeDesktopFine(cb: () => void) {
  const mq = window.matchMedia("(min-width: 768px) and (pointer: fine)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getDesktopFine() {
  return window.matchMedia("(min-width: 768px) and (pointer: fine)").matches;
}

export function Shell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteMounted, setPaletteMounted] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantMounted, setAssistantMounted] = useState(false);
  const [reactNonce, setReactNonce] = useState(0);
  const [mobile3dReady, setMobile3dReady] = useState(false);
  const [mobileWebglFailed, setMobileWebglFailed] = useState(false);
  const [loaderEnabled, setLoaderEnabled] = useState(false);
  const showNod = useSyncExternalStore(
    subscribeDesktopFine,
    getDesktopFine,
    () => false,
  );
  const { isPlaying: musicPlaying, activeTrack, stop: stopMusic } = useMusic();

  // Enable first-visit boot curtain strictly on client when head flag is present
  useEffect(() => {
    if (document.documentElement.hasAttribute("data-loader")) {
      const id = window.setTimeout(() => setLoaderEnabled(true), 0);
      return () => window.clearTimeout(id);
    }
  }, []);

  // Global Cmd/Ctrl+K command palette shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteMounted(true);
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Defer mobile 3D Nod gently after initial paint; skip on Save-Data / slow cellular
  useEffect(() => {
    if (showNod || mobileWebglFailed) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (shouldSkipMobile3d()) return;
    const timer = window.setTimeout(() => setMobile3dReady(true), 1800);
    return () => window.clearTimeout(timer);
  }, [showNod, mobileWebglFailed]);

  const openAssistant = () => {
    setAssistantMounted(true);
    setAssistantOpen(true);
  };

  const openPalette = () => {
    setPaletteMounted(true);
    setPaletteOpen(true);
  };

  const isActive = (to: string) => {
    if (to === "/") return pathname === "/";
    return pathname === to || pathname.startsWith(`${to}/`);
  };

  return (
    <div className="relative flex min-h-dvh flex-col bg-obsidian text-ivory">
      {/* Subtle grain overlay */}
      <div
        aria-hidden="true"
        className="surface-grain pointer-events-none fixed inset-0 z-50 opacity-[0.048]"
      />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-basalt focus:px-4 focus:py-2 focus:text-xs focus:font-medium focus:text-signal focus:outline focus:outline-2 focus:outline-signal"
      >
        Skip to content
      </a>

      {/* Backdrop to dismiss open mobile menu on outside tap */}
      {menuOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-30 bg-obsidian/45 backdrop-blur-[2px] md:hidden"
        />
      )}

      {/* Floating pill navigation */}
      <header className="pointer-events-none fixed inset-x-0 top-4 z-40 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-10">
        <div className="pointer-events-auto mx-auto flex max-w-3xl items-center justify-between rounded-full border border-rule-strong bg-basalt/85 px-3 py-2 shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-md">
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            aria-label={`${profile.name} · Home`}
            className="inline-flex items-center gap-2.5 rounded-full px-2.5 py-1 text-ivory transition-colors hover:text-signal"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-rule-strong font-mono text-xs font-medium text-ivory">
              {profile.monogram}
            </span>
            <span className="hidden text-sm font-medium tracking-tight sm:inline">
              {profile.name}
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
            {v3Config.navLinks.map((item) => {
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-full px-3.5 py-1.5 text-sm transition-colors ${
                    active
                      ? "bg-graphite text-ivory"
                      : "text-stone hover:text-ivory"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openPalette}
              aria-label="Open quick navigation (Ctrl+K)"
              className="hidden cursor-pointer items-center gap-1.5 rounded-full border border-rule bg-obsidian/55 px-2.5 py-1.5 font-mono text-[10px] text-muted transition-colors hover:border-rule-strong hover:text-ivory md:inline-flex"
            >
              <span>Search</span>
              <kbd className="rounded border border-rule-strong px-1 py-px text-[9px] text-stone">
                ⌘K
              </kbd>
            </button>

            <a
              href={v3Config.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-signal/60 bg-signal/10 px-4 py-1.5 text-xs font-medium text-ivory transition-colors hover:bg-signal hover:text-obsidian"
            >
              <span>Résumé</span>
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-controls="mobile-pill-nav"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-rule text-ivory transition-colors hover:border-signal md:hidden"
            >
              {menuOpen ? (
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  <path d="M3 3l10 10M13 3L3 13" />
                </svg>
              ) : (
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  <path d="M2 5h12M2 11h12" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav
            id="mobile-pill-nav"
            aria-label="Mobile navigation"
            className="pointer-events-auto mx-auto mt-2 max-w-3xl rounded-3xl border border-rule-strong bg-basalt p-4 shadow-2xl md:hidden"
          >
            <ul className="space-y-1">
              {v3Config.navLinks.map((item) => {
                const active = isActive(item.to);
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      onClick={() => setMenuOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium ${
                        active
                          ? "bg-graphite text-signal"
                          : "text-ivory hover:bg-graphite/60"
                      }`}
                    >
                      <span>{item.label}</span>
                      <span aria-hidden="true" className="text-muted">
                        →
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
      </header>

      <main
        id="main-content"
        className={`relative flex-1 ${pathname === "/" ? "" : "pt-20"}`}
      >
        {children}
      </main>

      {pathname !== "/" && (
        <footer className="border-t border-rule bg-obsidian">
          <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
            <span className="font-mono">
              © 2026 {profile.name} · {profile.location.value}
            </span>
            <div className="flex flex-wrap items-center gap-5 font-mono">
              <a href={profile.github.value} target="_blank" rel="noreferrer" className="transition-colors hover:text-ivory">
                GitHub
              </a>
              <a href={profile.linkedin.value} target="_blank" rel="noreferrer" className="transition-colors hover:text-ivory">
                LinkedIn
              </a>
              <a href={`mailto:${profile.email.value}`} className="transition-colors hover:text-ivory">
                Email
              </a>
            </div>
          </div>
        </footer>
      )}
      {showNod && (
        <Suspense fallback={null}>
          <NodMascot
            commitPulseSelector="#commit-pulse"
            hideInCommitPulse={false}
            assistantOpen={assistantOpen}
            reactNonce={reactNonce}
            musicPlaying={musicPlaying}
            musicBpm={activeTrack?.bpm ?? 100}
            onOpenAssistant={openAssistant}
          />
        </Suspense>
      )}

      {/* Mobile: calm corner-anchored 3D Nod after idle paint, SVG fallback while loading */}
      {!showNod && mobile3dReady && !mobileWebglFailed && (
        <Suspense fallback={null}>
          <NodMascot
            mobileMode
            hideInCommitPulse={false}
            assistantOpen={assistantOpen}
            reactNonce={reactNonce}
            musicPlaying={musicPlaying}
            musicBpm={activeTrack?.bpm ?? 100}
            onOpenAssistant={openAssistant}
            onWebglError={() => setMobileWebglFailed(true)}
          />
        </Suspense>
      )}

      {!showNod && !assistantOpen && (!mobile3dReady || mobileWebglFailed) && (
        <button
          type="button"
          onClick={openAssistant}
          aria-label="Ask Nod portfolio guide"
          className="fixed bottom-4 right-4 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full border border-rule-strong bg-basalt/95 shadow-[0_10px_30px_rgba(0,0,0,0.55)] backdrop-blur-md transition-transform active:scale-95"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="16" cy="16" r="13" fill="#221f1e" />
            <circle cx="16" cy="16" r="8.8" fill="#100d0b" />
            <path
              d="M17.2 9.2a7 7 0 0 1 0 13.6"
              stroke="#ff7a22"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <circle cx="12.2" cy="18.2" r="1.5" fill="#ffd996" />
          </svg>
        </button>
      )}

      {/* Global Now Playing mini-chip when audio plays across routes */}
      {musicPlaying && activeTrack && (
        <div
          role="region"
          aria-label="Now playing"
          className="fixed bottom-4 left-4 z-40 flex max-w-[calc(100vw-6rem)] items-center gap-2 rounded-full border border-signal/55 bg-basalt/95 py-1.5 pl-3 pr-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.6)] backdrop-blur-md"
        >
          <span className="music-eq shrink-0" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <Link
            to="/life#rotation-heading"
            className="min-w-0 truncate font-mono text-[11px] text-ivory transition-colors hover:text-signal"
          >
            {activeTrack.title}
          </Link>
          <button
            type="button"
            onClick={stopMusic}
            aria-label={`Pause ${activeTrack.title}`}
            className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full bg-signal text-obsidian transition-opacity hover:opacity-90"
          >
            <svg width="10" height="10" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
              <rect x="2" y="1.5" width="3" height="9" rx="0.8" />
              <rect x="7" y="1.5" width="3" height="9" rx="0.8" />
            </svg>
          </button>
        </div>
      )}

      {assistantMounted && (
        <Suspense fallback={null}>
          <NodAssistant
            open={assistantOpen}
            onClose={() => setAssistantOpen(false)}
            onReply={() => setReactNonce((n) => n + 1)}
          />
        </Suspense>
      )}

      {paletteMounted && (
        <Suspense fallback={null}>
          <CommandPalette
            open={paletteOpen}
            onClose={() => setPaletteOpen(false)}
            onOpenAssistant={openAssistant}
          />
        </Suspense>
      )}

      <NodLoader enabled={loaderEnabled} />
    </div>
  );
}
