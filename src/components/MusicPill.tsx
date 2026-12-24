import { useEffect } from "react";
import { useMusic } from "../context/MusicContext";
import type { MusicTrack } from "../data/musicTracks";

interface MusicPillProps {
  track: MusicTrack;
  variant?: "pill" | "shelf";
  /** Rotate slightly for editorial Moments cards. */
  tiltClass?: string;
}

export function MusicPill({
  track,
  variant = "pill",
  tiltClass = "",
}: MusicPillProps) {
  const {
    activeTrack,
    isPlaying,
    loadingTrackId,
    errorTrackId,
    progress,
    artworks,
    toggleTrack,
    prefetchArtwork,
  } = useMusic();

  const isActive = activeTrack?.id === track.id;
  const playing = isActive && isPlaying;
  const loading = loadingTrackId === track.id;
  const errored = errorTrackId === track.id;
  const artwork = artworks[track.id];

  // Fetch tiny cover art lazily client-side without affecting SSR
  useEffect(() => {
    prefetchArtwork(track);
  }, [track, prefetchArtwork]);

  if (variant === "shelf") {
    return (
      <div
        className={`group relative flex items-center gap-3 overflow-hidden rounded-2xl border bg-basalt/80 p-3 transition-colors ${
          playing
            ? "border-signal/65"
            : "border-rule hover:border-rule-strong"
        }`}
      >
        <button
          type="button"
          onClick={() => toggleTrack(track)}
          aria-label={playing ? `Pause ${track.title}` : `Play preview of ${track.title}`}
          className="relative h-12 w-12 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-rule-strong bg-obsidian focus-visible:outline focus-visible:outline-2 focus-visible:outline-signal"
        >
          {artwork ? (
            <img
              src={artwork}
              alt=""
              loading="lazy"
              className={`h-full w-full object-cover transition-transform duration-300 ${
                playing ? "scale-105" : "group-hover:scale-105"
              }`}
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_center,rgba(255,90,31,0.28),#0b0b0c_72%)] font-mono text-xs text-signal">
              ♪
            </span>
          )}
          <span
            className={`absolute inset-0 flex items-center justify-center bg-obsidian/45 transition-opacity ${
              playing || loading ? "bg-obsidian/60 opacity-100" : "opacity-65 group-hover:bg-obsidian/55 group-hover:opacity-100"
            }`}
          >
            {loading ? (
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-ivory/30 border-t-signal" />
            ) : playing ? (
              <svg width="14" height="14" viewBox="0 0 16 16" fill="#ff5a1f" aria-hidden="true">
                <rect x="3" y="2.5" width="3.5" height="11" rx="1" />
                <rect x="9.5" y="2.5" width="3.5" height="11" rx="1" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 16 16" fill="#f4f1ea" aria-hidden="true">
                <path d="M4.5 2.8a.6.6 0 0 1 .9-.5l8 5.2a.6.6 0 0 1 0 1l-8 5.2a.6.6 0 0 1-.9-.5V2.8Z" />
              </svg>
            )}
          </span>
        </button>

        <button
          type="button"
          onClick={() => toggleTrack(track)}
          aria-label={playing ? `Pause ${track.title}` : `Play preview of ${track.title}`}
          className="min-w-0 flex-1 cursor-pointer text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-signal"
        >
          <div className="flex items-center gap-1.5">
            <span className="truncate text-sm font-medium text-ivory">
              {track.title}
            </span>
            {playing && (
              <span className="music-eq" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            )}
          </div>
          <div className="truncate font-mono text-[10px] text-muted">
            {errored ? "Preview unavailable · open Spotify" : `${track.artist} · ${track.mood}`}
          </div>
        </button>

        <a
          href={track.spotifyUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={`Open ${track.title} on Spotify`}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-rule text-xs text-stone transition-colors hover:border-signal hover:text-signal"
        >
          ↗
        </a>

        {isActive && (
          <div
            aria-hidden="true"
            style={{ width: `${Math.round(progress * 100)}%` }}
            className="pointer-events-none absolute bottom-0 left-0 h-[2px] bg-signal transition-[width] duration-150"
          />
        )}
      </div>
    );
  }

  return (
    <div
      className={`group relative flex w-[238px] items-center gap-2.5 overflow-hidden rounded-2xl border bg-basalt/90 p-2 pr-2.5 shadow-[0_14px_34px_rgba(0,0,0,0.58)] backdrop-blur-md transition-all duration-200 hover:scale-[1.02] ${tiltClass} ${
        playing
          ? "border-signal/70 shadow-[0_16px_38px_rgba(255,90,31,0.18)]"
          : "border-white/14 hover:border-signal/45"
      }`}
    >
      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-white/12 bg-obsidian">
        {artwork ? (
          <img
            src={artwork}
            alt=""
            loading="lazy"
            className={`h-full w-full object-cover ${playing ? "scale-105" : ""}`}
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_center,rgba(255,90,31,0.32),#0b0b0c_72%)] font-mono text-xs text-signal">
            ♪
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={() => toggleTrack(track)}
        aria-label={playing ? `Pause ${track.title}` : `Play 30s preview of ${track.title}`}
        className="min-w-0 flex-1 cursor-pointer text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-signal"
      >
        <div className="flex items-center gap-1.5">
          <span className="truncate text-xs font-semibold leading-tight text-ivory">
            {track.title}
          </span>
          {playing && (
            <span className="music-eq" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          )}
        </div>
        <div className="mt-0.5 truncate font-mono text-[10px] text-muted">
          {errored ? "Tap ↗ for Spotify" : track.artist}
        </div>
      </button>

      <div className="flex shrink-0 items-center gap-1">
        <a
          href={track.spotifyUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={`Open ${track.title} on Spotify`}
          className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[10px] text-muted transition-colors hover:text-signal"
        >
          ↗
        </a>
        <button
          type="button"
          onClick={() => toggleTrack(track)}
          aria-label={playing ? `Pause ${track.title}` : `Play ${track.title}`}
          className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border transition-colors ${
            playing
              ? "border-signal bg-signal text-obsidian"
              : "border-white/20 bg-obsidian text-ivory hover:border-signal hover:text-signal"
          }`}
        >
          {loading ? (
            <span className="h-3 w-3 animate-spin rounded-full border-[1.5px] border-current border-t-transparent" />
          ) : playing ? (
            <svg width="10" height="10" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <rect x="3" y="2.5" width="3.5" height="11" rx="1" />
              <rect x="9.5" y="2.5" width="3.5" height="11" rx="1" />
            </svg>
          ) : (
            <svg width="10" height="10" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M4.5 2.8a.6.6 0 0 1 .9-.5l8 5.2a.6.6 0 0 1 0 1l-8 5.2a.6.6 0 0 1-.9-.5V2.8Z" />
            </svg>
          )}
        </button>
      </div>

      {isActive && (
        <div
          aria-hidden="true"
          style={{ width: `${Math.round(progress * 100)}%` }}
          className="pointer-events-none absolute bottom-0 left-0 h-[2px] bg-signal transition-[width] duration-150"
        />
      )}
    </div>
  );
}
