import { useRef, type HTMLAttributes, type MouseEvent, type ReactNode } from "react";

interface SpotlightPlaqueProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

/**
 * Pointer-tracked spotlight surface with hairline perimeter glow.
 * Updates CSS custom properties directly on the DOM node (zero React re-renders).
 */
export function SpotlightPlaque({
  children,
  className = "",
  onMouseMove,
  ...props
}: SpotlightPlaqueProps) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const node = ref.current;
    if (node) {
      const rect = node.getBoundingClientRect();
      node.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      node.style.setProperty("--my", `${event.clientY - rect.top}px`);
    }
    onMouseMove?.(event);
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      className={`spotlight-plaque relative overflow-hidden rounded-3xl border border-rule bg-basalt ${className}`}
      {...props}
    >
      <div
        aria-hidden="true"
        className="spotlight-surface pointer-events-none absolute inset-0 transition-opacity duration-300"
      />
      <div
        aria-hidden="true"
        className="spotlight-rim pointer-events-none absolute inset-0 rounded-3xl p-px transition-opacity duration-300"
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
