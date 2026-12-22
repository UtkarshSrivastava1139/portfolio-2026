import { useEffect, useRef, useState } from "react";

interface ProjectPreviewFrameProps {
  src: string;
  tallSrc?: string;
  videoSrc?: string;
  videoStart?: number;
  alt: string;
  className?: string;
}

/**
 * Browser-framed project preview.
 * Always keeps the static WebP underneath so hover never flashes white/blank.
 * When `videoSrc` is provided, lazily mounts a muted WebM on hover, seeks past
 * any leading blank frames (`videoStart`), and crossfades in only once a real
 * non-blank frame is actively playing. On loop, seeks back to `videoStart`.
 */
export function ProjectPreviewFrame({
  src,
  tallSrc,
  videoSrc,
  videoStart = 0,
  alt,
  className = "",
}: ProjectPreviewFrameProps) {
  const [hovered, setHovered] = useState(false);
  const [mountVideo, setMountVideo] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const canUseVideo = Boolean(videoSrc) && !videoFailed;
  const displayImg = canUseVideo ? src : (tallSrc ?? src);
  const isTall = !canUseVideo && Boolean(tallSrc);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !mountVideo) return;

    const startFromSafeFrame = () => {
      if (el.readyState < 1) return;
      if (Math.abs(el.currentTime - videoStart) > 0.08) {
        el.currentTime = videoStart;
      }
      void el.play().catch(() => {
        /* ignore autoplay rejection */
      });
    };

    if (hovered) {
      if (el.readyState >= 1) {
        startFromSafeFrame();
      } else {
        el.addEventListener("loadedmetadata", startFromSafeFrame, { once: true });
        return () => el.removeEventListener("loadedmetadata", startFromSafeFrame);
      }
    } else {
      el.pause();
    }
  }, [hovered, mountVideo, videoStart]);

  const handleEnter = () => {
    setHovered(true);
    if (!canUseVideo) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    setMountVideo(true);
  };

  const handleLeave = () => {
    setHovered(false);
    setVideoReady(false);
  };

  const handlePlaying = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.currentTime + 0.04 >= videoStart) {
      setVideoReady(true);
    }
  };

  const handleSeeked = () => {
    const el = videoRef.current;
    if (!el || !hovered) return;
    if (el.currentTime + 0.04 >= videoStart) {
      setVideoReady(true);
    }
  };

  const handleEnded = () => {
    const el = videoRef.current;
    if (!el || !hovered) return;
    el.currentTime = videoStart;
    void el.play().catch(() => {
      /* ignore autoplay rejection */
    });
  };

  return (
    <div
      onPointerEnter={handleEnter}
      onPointerLeave={handleLeave}
      className={`overflow-hidden rounded-tl-2xl border-l border-t border-rule-strong bg-obsidian pl-2.5 pt-2.5 ${className}`}
    >
      <div className="mb-2 flex items-center justify-between px-2">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-white/15" />
          <span className="h-2 w-2 rounded-full bg-white/15" />
          <span className="h-2 w-2 rounded-full bg-white/15" />
        </div>
        {(canUseVideo || isTall) && (
          <span className="font-mono text-xs text-muted opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            {canUseVideo ? "Hover preview" : "Scroll preview"}
          </span>
        )}
      </div>

      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-tl-xl bg-basalt">
        <img
          src={displayImg}
          alt={alt}
          loading="lazy"
          width={1200}
          height={isTall ? 2400 : 720}
          className={`block w-full object-cover object-top ${
            isTall
              ? "preview-scroll-img h-auto min-h-full"
              : "h-full transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          }`}
        />
        {canUseVideo && mountVideo && (
          <video
            ref={videoRef}
            src={videoSrc}
            poster={src}
            muted
            loop={videoStart === 0}
            playsInline
            preload="metadata"
            aria-hidden="true"
            onPlaying={handlePlaying}
            onSeeked={handleSeeked}
            onTimeUpdate={handlePlaying}
            onEnded={handleEnded}
            onError={() => setVideoFailed(true)}
            className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-250 ${
              hovered && videoReady ? "opacity-100" : "opacity-0"
            }`}
          />
        )}
      </div>
    </div>
  );
}
