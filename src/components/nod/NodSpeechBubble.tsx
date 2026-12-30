import { useEffect, useState } from "react";
import { NOD_BUBBLE_PROMPTS } from "../../data/nodPrompts";

interface NodSpeechBubbleProps {
  visible: boolean;
  onOpen: () => void;
  align?: "left" | "center" | "right";
  placeBelow?: boolean;
  compact?: boolean;
}

/**
 * Lively, rotating speech bubble anchored to 3D Nod.
 * Greets shortly after load, cycles naturally through prompts while browsing,
 * and hides cleanly for the current view if dismissed via the close button.
 */
export function NodSpeechBubble({
  visible,
  onOpen,
  align = "right",
  placeBelow = false,
  compact = false,
}: NodSpeechBubbleProps) {
  const [shown, setShown] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [promptIdx, setPromptIdx] = useState(0);

  useEffect(() => {
    if (!visible || dismissed) return;

    let hideTimer: number | undefined;
    let nextTimer: number | undefined;

    const scheduleShow = (delayMs: number) => {
      nextTimer = window.setTimeout(() => {
        setShown(true);
        hideTimer = window.setTimeout(() => {
          setShown(false);
          setPromptIdx((i) => (i + 1) % NOD_BUBBLE_PROMPTS.length);
          const gap = compact
            ? 12000 + Math.random() * 5000
            : 8500 + Math.random() * 4500;
          scheduleShow(gap);
        }, compact ? 4800 : 5800);
      }, delayMs);
    };

    scheduleShow(compact ? 3000 : 2200);

    return () => {
      if (hideTimer) window.clearTimeout(hideTimer);
      if (nextTimer) window.clearTimeout(nextTimer);
    };
  }, [visible, dismissed, compact]);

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
      className={`nod-bubble ${alignClass} ${placeBelow ? "nod-bubble--below" : ""} ${compact ? "nod-bubble--compact" : ""}`}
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
        <span>{NOD_BUBBLE_PROMPTS[promptIdx]}</span>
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
