export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  /** Query sent to Apple's public, unauthenticated iTunes Search API on play. */
  searchTerm: string;
  /** ISO country code for catalog matching (e.g. "US" or "IN"). */
  country: string;
  /** Short editorial label shown in the /life rotation shelf. */
  mood: string;
  /** Approximate tempo used to sync Nod's dance groove. */
  bpm: number;
  /** External link to listen to the full track on Spotify. */
  spotifyUrl: string;
}

/**
 * Single source of truth for portfolio music pills & Nod's Dance Mode.
 * Swap, add, or remove tracks here — every preview URL and cover image
 * resolves automatically from iTunes Search on the client (no API key needed).
 */
export const MUSIC_TRACKS: readonly MusicTrack[] = [
  {
    id: "resonance",
    title: "Resonance",
    artist: "Home",
    searchTerm: "Resonance HOME",
    country: "US",
    mood: "Late-night synth",
    bpm: 100,
    spotifyUrl: "https://open.spotify.com/search/Resonance%20Home",
  },
  {
    id: "cornfield-chase",
    title: "Cornfield Chase",
    artist: "Hans Zimmer",
    searchTerm: "Cornfield Chase Hans Zimmer",
    country: "US",
    mood: "Deep focus",
    bpm: 94,
    spotifyUrl: "https://open.spotify.com/search/Cornfield%20Chase%20Hans%20Zimmer",
  },
  {
    id: "alag-aasmaan",
    title: "Alag Aasmaan",
    artist: "Anuv Jain",
    searchTerm: "Alag Aasmaan Anuv Jain",
    country: "IN",
    mood: "After hours",
    bpm: 92,
    spotifyUrl: "https://open.spotify.com/search/Alag%20Aasmaan%20Anuv%20Jain",
  },
  {
    id: "starboy",
    title: "Starboy",
    artist: "The Weeknd",
    searchTerm: "Starboy The Weeknd",
    country: "US",
    mood: "Night drive",
    bpm: 112,
    spotifyUrl: "https://open.spotify.com/search/Starboy%20The%20Weeknd",
  },
  {
    id: "haseen",
    title: "Haseen",
    artist: "Talwiinder, NDS & Rippy Grewal",
    searchTerm: "Haseen Talwiinder",
    country: "IN",
    mood: "On repeat",
    bpm: 104,
    spotifyUrl: "https://open.spotify.com/search/Haseen%20Talwiinder",
  },
  {
    id: "snowfall",
    title: "Snowfall",
    artist: "Øneheart & reidenshi",
    searchTerm: "Snowfall Oneheart reidenshi",
    country: "US",
    mood: "Quiet coding",
    bpm: 90,
    spotifyUrl: "https://open.spotify.com/search/Snowfall%20Oneheart",
  },
];

/** Pick two distinct tracks (optionally avoiding the previous pair on shuffle). */
export function pickRandomTrackPair(
  excludeIds: readonly string[] = [],
): [MusicTrack, MusicTrack] {
  const fresh = MUSIC_TRACKS.filter((t) => !excludeIds.includes(t.id));
  const pool = fresh.length >= 2 ? [...fresh] : [...MUSIC_TRACKS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return [pool[0], pool[1]];
}
