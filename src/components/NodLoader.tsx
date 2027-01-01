import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { isNewYear2027Window } from "../lib/season";
import "./NodLoader.css";

const NodLoader3D = lazy(() =>
  import("./NodLoader3D").then((m) => ({ default: m.NodLoader3D })),
);

const STORAGE_KEY = "us-loader-seen";

interface NodLoaderProps {
  enabled: boolean;
}

/**
 * First-visit cinematic intro starring the REAL 3D WebGL Nod:
 * swoops in -> lands with bounce -> double-blinks & scans ->
 * crouches -> 360° thruster leap triggers the tungsten seam flare
 * and splits the obsidian shutter curtains cleanly onto the hero.
 */
export function NodLoader({ enabled }: NodLoaderProps) {
  const [phase, setPhase] = useState<"idle" | "playing" | "exiting" | "done">(
    "idle",
  );
  const [nodReady, setNodReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [showNewYear, setShowNewYear] = useState(false);
  const exitStartedRef = useRef(false);

  useEffect(() => {
    if (!enabled) return;
    const id = window.setTimeout(() => setShowNewYear(isNewYear2027Window()), 0);
    return () => window.clearTimeout(id);
  }, [enabled]);

  const triggerExit = useCallback(() => {
    if (exitStartedRef.current) return;
    exitStartedRef.current = true;
    try {
      window.sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* ignore storage errors */
    }
    document.documentElement.removeAttribute("data-loader");
    setPhase("exiting");
    window.setTimeout(() => setPhase("done"), 740);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const startTimer = window.setTimeout(() => {
      document.documentElement.removeAttribute("data-loader");
      setPhase("playing");
    }, 0);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        triggerExit();
      }
    };
    window.addEventListener("keydown", onKey);

    // Failsafe cap so slow GPUs/networks never block entry
    const maxTimer = window.setTimeout(triggerExit, 3800);

    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(startTimer);
      window.clearTimeout(maxTimer);
    };
  }, [enabled, triggerExit]);

  // Fallback exit only when WebGL is unavailable
  useEffect(() => {
    if (!webglFailed) return;
    const t = window.setTimeout(triggerExit, 950);
    return () => window.clearTimeout(t);
  }, [webglFailed, triggerExit]);

  if (phase === "idle" || phase === "done") return null;

  return (
    <div
      aria-hidden="true"
      onClick={triggerExit}
      className={`nod-loader ${phase === "exiting" ? "nod-loader--exit" : ""}`}
    >
      <div className="nod-loader__curtain nod-loader__curtain--top" />
      <div className="nod-loader__curtain nod-loader__curtain--bottom" />
      <div className="nod-loader__seam-flash" />
      <div className="nod-loader__aura" />

      <div className="nod-loader__stage">
        {/* Real 3D WebGL Nod actor (flies freely across stage via transform) */}
        <div
          className={`flex h-[236px] w-[236px] items-center justify-center transition-opacity duration-150 ${
            nodReady ? "opacity-100" : "opacity-0"
          }`}
        >
          {!webglFailed && (
            <Suspense fallback={null}>
              <NodLoader3D
                onReady={() => setNodReady(true)}
                onOpenCurtains={triggerExit}
                onError={() => setWebglFailed(true)}
              />
            </Suspense>
          )}
        </div>

        {/* Subtitle & hairline track fade away right as Nod launches */}
        <div className="nod-loader__hud">
          {showNewYear ? (
            <div className="-mt-3 font-mono text-[11px] uppercase tracking-[0.16em] text-[#ffd996]">
              happy new year <span className="text-signal">2027</span> · welcome in
            </div>
          ) : (
            <div className="-mt-3 font-mono text-[11px] uppercase tracking-[0.18em] text-stone">
              utkarsh srivastava <span className="text-signal">·</span> portfolio
            </div>
          )}

          <div className="nod-loader__track mt-3.5">
            <div className={`nod-loader__beam ${nodReady || webglFailed ? "nod-loader__beam--run" : ""}`} />
          </div>

          <div className="mt-2.5 flex w-[min(320px,78vw)] justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
            <span className={`nod-loader__tick ${nodReady || webglFailed ? "nod-loader__tick--1" : ""}`}>Work</span>
            <span className={`nod-loader__tick ${nodReady || webglFailed ? "nod-loader__tick--2" : ""}`}>Research</span>
            <span className={`nod-loader__tick ${nodReady || webglFailed ? "nod-loader__tick--3" : ""}`}>Community</span>
          </div>

          <div className="mt-7 font-mono text-[10px] tracking-[0.12em] text-muted/65">
            Click or press Esc to skip
          </div>
        </div>
      </div>
    </div>
  );
}
