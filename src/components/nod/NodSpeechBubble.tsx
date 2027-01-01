import { useEffect, useRef, useState } from "react";
import { NOD_BUBBLE_PROMPTS } from "../../data/nodPrompts";
import { isNewYear2027Window } from "../../lib/season";

const NEW_YEAR_WISH = "Happy New Year 2027! ✨";

interface NodSpeechBubbleProps {
  visible: boolean;
  onOpen: () => void;
  onNewYearWish?: () => void;
  align?: "left" | "center" | "right";
  placeBelow?: boolean;
  compact?: boolean;
}

/**
 * Lively, rotating speech bubble anchored to 3D Nod.
 * Opens with a warm Happy New Year 2027 wish during launch week (Jan 1-7, 2027),
 * then cycles naturally through prompts while browsing.
 */
export function NodSpeechBubble({
  visible,
  onOpen,
  onNewYearWish,
  align = "right",
  placeBelow = false,
  compact = false,
}: NodSpeechBubbleProps) {
  const [shown, setShown] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [promptIdx, setPromptIdx] = useState(0);
  const [isNewYearGreeting, setIsNewYearGreeting] = useState(false);
  const nyFiredRef = useRef(false);

  useEffect(() => {
    if (!visible || dismissed) return;

    let hideTimer: number | undefined;
    let nextTimer: number | undefined;
    const nyActive = isNewYear2027Window();

    const scheduleShow = (delayMs: number, firstPop: boolean) => {
      nextTimer = window.setTimeout(() => {
        if (firstPop && nyActive && !nyFiredRef.current) {
          nyFiredRef.current = true;
          setIsNewYearGreeting(true);
          onNewYearWish?.();
        } else {
          setIsNewYearGreeting(false);
        }
        setShown(true);
        hideTimer = window.setTimeout(() => {
          setShown(false);
          if (!(firstPop && nyActive)) {
            setPromptIdx((i) => (i + 1) % NOD_BUBBLE_PROMPTS.length);
          }
          const gap = compact
            ? 12000 + Math.random() * 5000
            : 8500 + Math.random() * 4500;
          scheduleShow(gap, false);
        }, firstPop && nyActive ? 6800 : compact ? 4800 : 5800);
      }, delayMs);
    };

    scheduleShow(nyActive ? (compact ? 1700 : 1200) : (compact ? 3000 : 2200), true);

    return () => {
      if (hideTimer) window.clearTimeout(hideTimer);
      if (nextTimer) window.clearTimeout(nextTimer);
    };
  }, [visible, dismissed, compact, onNewYearWish]);

  const dismiss = () => {
    setShown(false);
    setDismissed(true);
  };

  if (!visible || dismissed || !shown) return null;

  const alignClass =
    align === "left"
      ? "nod-bubble--left"
      : align === "center"
        ? "nod-bubble--center"
        : "nod-bubble--right";

  return (
    <div
      role="status"
      aria-live="polite"
      className={`nod-bubble ${alignClass} ${placeBelow ? "nod-bubble--below" : ""} ${compact ? "nod-bubble--compact" : ""} ${isNewYearGreeting ? "nod-bubble--ny" : ""}`}
    >
      <button
        type="button"
        onClick={() => {
          setShown(false);
          onOpen();
        }}
        className="nod-bubble__cta"
      >
        <span className="nod-bubble__dot" aria-hidden="true" />
        <span>{isNewYearGreeting ? NEW_YEAR_WISH : NOD_BUBBLE_PROMPTS[promptIdx]}</span>
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          dismiss();
        }}
        aria-label="Dismiss Nod greeting"
        className="nod-bubble__close"
      >
        ×
      </button>
    </div>
  );
}
