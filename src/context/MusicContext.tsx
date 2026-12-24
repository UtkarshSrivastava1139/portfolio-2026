import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { MusicTrack } from "../data/musicTracks";

interface ResolvedTrackMeta {
  previewUrl: string;
  artworkUrl: string | null;
}

interface MusicContextValue {
  activeTrack: MusicTrack | null;
  isPlaying: boolean;
  loadingTrackId: string | null;
  errorTrackId: string | null;
  progress: number;
  artworks: Record<string, string>;
  toggleTrack: (track: MusicTrack) => void;
  stop: () => void;
  prefetchArtwork: (track: MusicTrack) => void;
}

const MusicContext = createContext<MusicContextValue | null>(null);

const metaCache = new Map<string, ResolvedTrackMeta>();
const inflight = new Map<string, Promise<ResolvedTrackMeta | null>>();

async function resolveTrackMeta(
  track: MusicTrack,
): Promise<ResolvedTrackMeta | null> {
  const cached = metaCache.get(track.id);
  if (cached) return cached;

  const existing = inflight.get(track.id);
  if (existing) return existing;

  const promise = (async () => {
    try {
      const url = `https://itunes.apple.com/search?term=${encodeURIComponent(
        track.searchTerm,
      )}&entity=song&limit=1&country=${track.country}`;
      const res = await fetch(url);
      if (!res.ok) return null;
      const data = (await res.json()) as {
        results?: { previewUrl?: string; artworkUrl100?: string }[];
      };
      const item = data.results?.[0];
      if (!item?.previewUrl) return null;
      const meta: ResolvedTrackMeta = {
        previewUrl: item.previewUrl,
        artworkUrl: item.artworkUrl100
          ? item.artworkUrl100.replace("100x100bb", "200x200bb")
          : null,
      };
      metaCache.set(track.id, meta);
      return meta;
    } catch {
      return null;
    } finally {
      inflight.delete(track.id);
    }
  })();

  inflight.set(track.id, promise);
  return promise;
}

export function MusicProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [activeTrack, setActiveTrack] = useState<MusicTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loadingTrackId, setLoadingTrackId] = useState<string | null>(null);
  const [errorTrackId, setErrorTrackId] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [artworks, setArtworks] = useState<Record<string, string>>({});

  const storeArtwork = useCallback((trackId: string, url: string | null) => {
    if (!url) return;
    setArtworks((prev) => (prev[trackId] === url ? prev : { ...prev, [trackId]: url }));
  }, []);

  const ensureAudio = useCallback(() => {
    if (audioRef.current) return audioRef.current;
    const audio = new Audio();
    audio.preload = "none";
    audio.volume = 0.55;
    audio.addEventListener("ended", () => {
      setIsPlaying(false);
      setProgress(0);
    });
    audio.addEventListener("pause", () => setIsPlaying(false));
    audio.addEventListener("play", () => setIsPlaying(true));
    audio.addEventListener("timeupdate", () => {
      if (audio.duration && Number.isFinite(audio.duration)) {
        setProgress(Math.min(1, audio.currentTime / audio.duration));
      }
    });
    audio.addEventListener("error", () => {
      setIsPlaying(false);
      setLoadingTrackId(null);
    });
    audioRef.current = audio;
    return audio;
  }, []);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
        audioRef.current = null;
      }
    };
  }, []);

  const prefetchArtwork = useCallback(
    (track: MusicTrack) => {
      if (metaCache.has(track.id)) {
        storeArtwork(track.id, metaCache.get(track.id)!.artworkUrl);
        return;
      }
      void resolveTrackMeta(track).then((meta) => {
        if (meta) storeArtwork(track.id, meta.artworkUrl);
      });
    },
    [storeArtwork],
  );

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setProgress(0);
  }, []);

  const toggleTrack = useCallback(
    (track: MusicTrack) => {
      const audio = ensureAudio();
      setErrorTrackId(null);

      // Pause/resume if clicking the already active track
      if (activeTrack?.id === track.id && audio.src) {
        if (!audio.paused) {
          audio.pause();
        } else {
          void audio.play().catch(() => {
            setErrorTrackId(track.id);
            setIsPlaying(false);
          });
        }
        return;
      }

      // Switch to a new track
      audio.pause();
      setActiveTrack(track);
      setProgress(0);
      setLoadingTrackId(track.id);

      void resolveTrackMeta(track).then((meta) => {
        if (!meta) {
          setLoadingTrackId(null);
          setErrorTrackId(track.id);
          return;
        }
        storeArtwork(track.id, meta.artworkUrl);
        audio.src = meta.previewUrl;
        audio.currentTime = 0;
        void audio
          .play()
          .then(() => {
            setLoadingTrackId(null);
          })
          .catch(() => {
            setLoadingTrackId(null);
            setErrorTrackId(track.id);
            setIsPlaying(false);
          });
      });
    },
    [activeTrack?.id, ensureAudio, storeArtwork],
  );

  const value = useMemo<MusicContextValue>(
    () => ({
      activeTrack,
      isPlaying,
      loadingTrackId,
      errorTrackId,
      progress,
      artworks,
      toggleTrack,
      stop,
      prefetchArtwork,
    }),
    [
      activeTrack,
      isPlaying,
      loadingTrackId,
      errorTrackId,
      progress,
      artworks,
      toggleTrack,
      stop,
      prefetchArtwork,
    ],
  );

  return (
    <MusicContext.Provider value={value}>{children}</MusicContext.Provider>
  );
}

const NOOP_MUSIC: MusicContextValue = {
  activeTrack: null,
  isPlaying: false,
  loadingTrackId: null,
  errorTrackId: null,
  progress: 0,
  artworks: {},
  toggleTrack: () => {},
  stop: () => {},
  prefetchArtwork: () => {},
};

export function useMusic() {
  return useContext(MusicContext) ?? NOOP_MUSIC;
}
