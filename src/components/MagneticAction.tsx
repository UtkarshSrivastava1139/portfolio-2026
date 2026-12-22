import { useRef, type MouseEvent, type ReactNode } from "react";
import { Link } from "react-router";

interface MagneticActionProps {
  to?: string;
  href?: string;
  target?: string;
  rel?: string;
  children: ReactNode;
  variant?: "primary" | "ghost";
  className?: string;
}

/**
 * Pointer-reactive action button supporting both internal Router Links and external/PDF anchors.
 */
export function MagneticAction({
  to,
  href,
  target,
  rel,
  children,
  variant = "primary",
  className = "",
}: MagneticActionProps) {
  const ref = useRef<HTMLAnchorElement>(null);

  const handleMouseMove = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const node = ref.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const dx = ((event.clientX - rect.left) / rect.width - 0.5) * 8;
    const dy = ((event.clientY - rect.top) / rect.height - 0.5) * 6;
    node.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
  };

  const handleMouseLeave = () => {
    if (ref.current) {
      ref.current.style.transform = "translate3d(0, 0, 0)";
    }
  };

  const isPrimary = variant === "primary";
  const classes = `group relative inline-flex min-h-12 items-center gap-3 overflow-hidden rounded-full border px-6 py-3 text-sm font-medium transition-[transform,border-color,color] duration-300 ease-out motion-reduce:transform-none ${
    isPrimary
      ? "border-signal bg-signal text-obsidian hover:border-ivory"
      : "border-rule-strong bg-basalt text-ivory hover:border-signal hover:text-ivory"
  } ${className}`;

  const inner = (
    <>
      {isPrimary && (
        <span
          aria-hidden="true"
          className="absolute inset-0 origin-bottom scale-y-0 rounded-full bg-ivory transition-transform duration-300 ease-out group-hover:scale-y-100 motion-reduce:transition-none"
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-2.5">
        {children}
      </span>
    </>
  );

  if (href) {
    return (
      <a
        ref={ref}
        href={href}
        target={target}
        rel={rel}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={classes}
      >
        {inner}
      </a>
    );
  }

  return (
    <Link
      ref={ref}
      to={to ?? "/"}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={classes}
    >
      {inner}
    </Link>
  );
}
