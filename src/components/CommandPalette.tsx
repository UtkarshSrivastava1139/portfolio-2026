import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { useMusic } from "../context/MusicContext";
import { MUSIC_TRACKS } from "../data/musicTracks";
import { profile, projects, v3Config } from "../data/uiConfig";

interface CommandItem {
  id: string;
  group: "Pages" | "Case studies" | "Actions";
  label: string;
  hint: string;
  keywords: string;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onOpenAssistant: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onOpenAssistant,
}: CommandPaletteProps) {
  const navigate = useNavigate();
  const { activeTrack, isPlaying, toggleTrack, stop } = useMusic();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const items = useMemo<readonly CommandItem[]>(() => {
    const go = (to: string) => () => {
      navigate(to);
      onClose();
    };

    const pageItems: CommandItem[] = [
      {
        id: "nav-home",
        group: "Pages",
        label: "Home",
        hint: "/",
        keywords: "home landing hero start",
        run: go("/"),
      },
      {
        id: "nav-work",
        group: "Pages",
        label: "Work & Projects",
        hint: "/work",
        keywords: "work projects archive builds portfolio",
        run: go("/work"),
      },
      {
        id: "nav-about",
        group: "Pages",
        label: "About",
        hint: "/about",
        keywords: "about experience education skills research papers",
        run: go("/about"),
      },
      {
        id: "nav-life",
        group: "Pages",
        label: "Life Beyond Code",
        hint: "/life",
        keywords: "life community talks photos music events",
        run: go("/life"),
      },
      {
        id: "nav-contact",
        group: "Pages",
        label: "Contact",
        hint: "/contact",
        keywords: "contact email message hire internship",
        run: go("/contact"),
      },
    ];

    const caseItems: CommandItem[] = projects.map((p) => ({
      id: `case-${p.slug}`,
      group: "Case studies",
      label: p.cardTitle,
      hint: p.subtitle,
      keywords: `${p.title} ${p.cardTitle} ${p.subtitle} ${p.stack.join(" ")}`.toLowerCase(),
      run: go(`/work/${p.slug}`),
    }));

    const musicItem: CommandItem = isPlaying && activeTrack
      ? {
          id: "act-music-stop",
          group: "Actions",
          label: `Pause ${activeTrack.title}`,
          hint: activeTrack.artist,
          keywords: "music audio pause stop mute song",
          run: () => {
            stop();
            onClose();
          },
        }
      : {
          id: "act-music-play",
          group: "Actions",
          label: "Play a track from rotation",
          hint: "30s preview",
          keywords: "music audio play song rotation dance nod",
          run: () => {
            const pick =
              MUSIC_TRACKS[Math.floor(Math.random() * MUSIC_TRACKS.length)];
            toggleTrack(pick);
            onClose();
          },
        };

    const actionItems: CommandItem[] = [
      {
        id: "act-nod",
        group: "Actions",
        label: "Ask Nod (AI guide)",
        hint: "Assistant",
        keywords: "nod ai assistant chat question help",
        run: () => {
          onClose();
          onOpenAssistant();
        },
      },
      {
        id: "act-email",
        group: "Actions",
        label: copiedNotice ? "Email copied" : "Copy email address",
        hint: profile.email.value,
        keywords: "email copy mail address contact",
        run: () => {
          navigator.clipboard?.writeText(profile.email.value).catch(() => {});
          setCopiedNotice(true);
          window.setTimeout(() => {
            setCopiedNotice(false);
            onClose();
          }, 550);
        },
      },
      {
        id: "act-resume",
        group: "Actions",
        label: "Open Résumé PDF",
        hint: "↗",
        keywords: "resume cv pdf download",
        run: () => {
          window.open(v3Config.resumeUrl, "_blank", "noopener,noreferrer");
          onClose();
        },
      },
      musicItem,
    ];

    return [...pageItems, ...actionItems, ...caseItems];
  }, [
    activeTrack,
    copiedNotice,
    isPlaying,
    navigate,
    onClose,
    onOpenAssistant,
    stop,
    toggleTrack,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q) ||
        item.keywords.includes(q),
    );
  }, [items, query]);

  const safeActiveIndex = filtered.length
    ? Math.min(activeIndex, filtered.length - 1)
    : 0;

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const id = window.setTimeout(() => {
      setQuery("");
      setActiveIndex(0);
      inputRef.current?.focus();
    }, 0);
    return () => {
      window.clearTimeout(id);
      prevFocus?.focus?.();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) =>
          filtered.length ? (prev + 1) % filtered.length : 0,
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0,
        );
      } else if (e.key === "Enter" && filtered[safeActiveIndex]) {
        e.preventDefault();
        filtered[safeActiveIndex].run();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [filtered, onClose, open, safeActiveIndex]);

  if (!open) return null;

  const groups: readonly CommandItem["group"][] = [
    "Pages",
    "Actions",
    "Case studies",
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick navigation"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center bg-obsidian/70 px-4 pt-[12vh] backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-3xl border border-rule-strong bg-basalt/95 shadow-[0_24px_80px_rgba(0,0,0,0.7)]"
      >
        <div className="flex items-center gap-3 border-b border-rule px-4 py-3">
          <svg
            width="15"
            height="15"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            className="shrink-0 text-signal"
            aria-hidden="true"
          >
            <circle cx="7" cy="7" r="4.5" />
            <path d="M10.5 10.5L14 14" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Jump to page, project, or action..."
            className="w-full bg-transparent text-sm text-ivory placeholder:text-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-md border border-rule px-1.5 py-0.5 font-mono text-[10px] text-muted transition-colors hover:border-rule-strong hover:text-ivory"
          >
            ESC
          </button>
        </div>

        <div className="max-h-[58vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="px-3 py-8 text-center font-mono text-xs text-muted">
              No matching command.
            </p>
          ) : (
            groups.map((group) => {
              const groupItems = filtered.filter((item) => item.group === group);
              if (!groupItems.length) return null;
              return (
                <div key={group} className="mb-2 last:mb-0">
                  <div className="px-3 pb-1 pt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                    {group}
                  </div>
                  {groupItems.map((item) => {
                    const flatIdx = filtered.indexOf(item);
                    const selected = flatIdx === safeActiveIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setActiveIndex(flatIdx)}
                        onClick={item.run}
                        className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                          selected
                            ? "bg-graphite text-ivory"
                            : "text-stone hover:bg-graphite/60 hover:text-ivory"
                        }`}
                      >
                        <span className="truncate text-sm font-medium">
                          {item.label}
                        </span>
                        <span
                          className={`max-w-[46%] shrink-0 truncate font-mono text-[10px] ${
                            selected ? "text-signal" : "text-muted"
                          }`}
                        >
                          {item.hint}
                        </span>
                      </button>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
