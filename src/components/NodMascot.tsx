import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import * as THREE from "three";
import { buildNodRig, createStudioEnvironment } from "./nodRig";
import { NodSpeechBubble } from "./nod/NodSpeechBubble";
import "./NodMascot.css";

const POD_SIZE = 176;
const MARGIN_X = 56;
const FLOOR_OFFSET = 54; // canvas bottom center offset so feet kiss bottom hairline

type Mode =
  | "resting"
  | "walking"
  | "hovering"
  | "curious"
  | "hopping"
  | "recalibrating"
  | "sleeping";

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Smooth shortest-angle difference for continuous 3D yaw turns. */
function angleDiff(from: number, to: number): number {
  let d = (to - from + Math.PI) % (Math.PI * 2);
  if (d < 0) d += Math.PI * 2;
  return d - Math.PI;
}

/** Keep settled X targets outside visible bottom-edge buttons so CTAs stay crisp. */
function avoidBottomControls(
  desiredX: number,
  currentX: number,
  floorY: number,
): number {
  const vw = window.innerWidth;
  const minX = MARGIN_X;
  const maxX = vw - MARGIN_X;
  let x = Math.min(maxX, Math.max(minX, desiredX));
  const halfBody = 52;

  const items = document.querySelectorAll<HTMLElement>(
    "main a, main button, footer a, footer button",
  );
  for (let i = 0; i < items.length; i++) {
    const el = items[i];
    if (el.offsetParent === null) continue;
    const r = el.getBoundingClientRect();
    if (r.height > 120 || r.width < 24 || r.bottom < floorY - 110 || r.top > window.innerHeight) {
      continue;
    }
    const leftStop = r.left - halfBody - 10;
    const rightStop = r.right + halfBody + 10;
    if (x > leftStop && x < rightStop) {
      const distLeft = leftStop >= minX ? Math.abs(currentX - leftStop) : Infinity;
      const distRight = rightStop <= maxX ? Math.abs(currentX - rightStop) : Infinity;
      if (distLeft <= distRight && leftStop >= minX) {
        x = leftStop;
      } else if (rightStop <= maxX) {
        x = rightStop;
      }
    }
  }
  return Math.min(maxX, Math.max(minX, x));
}

interface NodMascotProps {
  commitPulseSelector?: string;
  hideInCommitPulse?: boolean;
  mobileMode?: boolean;
  assistantOpen?: boolean;
  reactNonce?: number;
  musicPlaying?: boolean;
  musicBpm?: number;
  onOpenAssistant?: () => void;
  onWebglError?: () => void;
}

export function NodMascot({
  commitPulseSelector = "#commit-pulse",
  hideInCommitPulse = false,
  mobileMode = false,
  assistantOpen = false,
  reactNonce = 0,
  musicPlaying = false,
  musicBpm = 100,
  onOpenAssistant,
  onWebglError,
}: NodMascotProps) {
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    () => false,
  );

  const [sleeping, setSleeping] = useState(false);
  const [pulseHidden, setPulseHidden] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [bubbleAlignLeft, setBubbleAlignLeft] = useState(false);
  const [bubbleBelow, setBubbleBelow] = useState(false);

  const podRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hitboxRef = useRef<HTMLButtonElement | null>(null);

  // Live simulation state kept in refs for smooth 60fps zero-rerender motion
  const sleepingRef = useRef(false);
  const pulseHiddenRef = useRef(false);
  const assistantOpenRef = useRef(false);
  const musicPlayingRef = useRef(false);
  const musicBpmRef = useRef(100);
  const dancePhaseRef = useRef(0);
  const danceBlendRef = useRef(0);
  const nextDanceSpinRef = useRef(0);
  const prevReactNonceRef = useRef(0);
  const modeRef = useRef<Mode>("resting");

  const posRef = useRef({ x: 64, y: 760 });
  const velRef = useRef({ x: 0, y: 0 });
  const targetRef = useRef({ x: 64, y: 760 });
  const yawRef = useRef(0.52); // classic confident 3/4 intro pose
  const pitchRef = useRef(-0.08);
  const rollRef = useRef(0);
  const gaitPhaseRef = useRef(0);
  const hoverBlendRef = useRef(0); // 0 = grounded feet, 1 = flying on amber thrusters

  // Spring-damper physics for flexible antenna whip
  const antRef = useRef({ rx: 0, rz: 0, vx: 0, vz: 0 });

  // Natural blinking timer
  const blinkRef = useRef({ timer: 2.6, progress: 0, active: false });

  // Volumetric tungsten-amber eye scanner state
  const scanRef = useRef({
    active: false,
    t: 0,
    dur: 3.4,
    nextAt: 0,
  });

  // Jump / spin impulse state
  const hopRef = useRef<{
    active: boolean;
    t: number;
    dur: number;
    height: number;
    fromX: number;
    toX: number;
    fromY: number;
    toY: number;
    spinStart: number;
  }>({
    active: false,
    t: 0,
    dur: 0.62,
    height: 54,
    fromX: 64,
    toX: 64,
    fromY: 760,
    toY: 760,
    spinStart: 0,
  });

  const recalUntilRef = useRef(0);
  const clickTimesRef = useRef<number[]>([]);
  const nextDecisionRef = useRef(0);
  const scrollPausedUntilRef = useRef(0);
  const pointerRef = useRef({
    x: 420,
    y: 420,
    active: false,
    lastMove: 0,
  });

  useEffect(() => {
    sleepingRef.current = sleeping;
    if (sleeping) {
      modeRef.current = "sleeping";
      hopRef.current.active = false;
    } else if (modeRef.current === "sleeping") {
      modeRef.current = "resting";
      nextDecisionRef.current = performance.now() + 900;
    }
  }, [sleeping]);

  useEffect(() => {
    pulseHiddenRef.current = pulseHidden;
  }, [pulseHidden]);

  useEffect(() => {
    assistantOpenRef.current = assistantOpen;
    if (assistantOpen) {
      hopRef.current.active = false;
      sleepingRef.current = false;
    }
  }, [assistantOpen]);

  useEffect(() => {
    musicPlayingRef.current = musicPlaying;
    musicBpmRef.current = musicBpm;
    if (musicPlaying) {
      nextDanceSpinRef.current = performance.now() + 5500;
    }
  }, [musicPlaying, musicBpm]);

  // Joyful little blink + hop when Nod replies inside the open guide panel
  useEffect(() => {
    if (reactNonce === prevReactNonceRef.current) return;
    prevReactNonceRef.current = reactNonce;
    blinkRef.current = { timer: 3, progress: 0, active: true };
    if (assistantOpenRef.current && !reducedMotion) {
      hopRef.current = {
        active: true,
        t: 0,
        dur: 0.44,
        height: 24,
        fromX: posRef.current.x,
        toX: posRef.current.x,
        fromY: posRef.current.y,
        toY: posRef.current.y,
        spinStart: yawRef.current,
      };
    }
  }, [reactNonce, reducedMotion]);

  // Optional hand-off fade (disabled by default so Nod stays visible in #commit-pulse)
  useEffect(() => {
    if (!hideInCommitPulse || !("IntersectionObserver" in window)) return;
    let observer: IntersectionObserver | null = null;
    let mutation: MutationObserver | null = null;

    const attach = (el: Element) => {
      observer?.disconnect();
      observer = new IntersectionObserver(
        ([entry]) => setPulseHidden(entry.isIntersecting),
        { threshold: 0.12 },
      );
      observer.observe(el);
    };

    const existing = document.querySelector(commitPulseSelector);
    if (existing) {
      attach(existing);
    } else {
      mutation = new MutationObserver(() => {
        const found = document.querySelector(commitPulseSelector);
        if (found) {
          attach(found);
          mutation?.disconnect();
        }
      });
      mutation.observe(document.body, { childList: true, subtree: true });
    }

    return () => {
      observer?.disconnect();
      mutation?.disconnect();
    };
  }, [hideInCommitPulse, commitPulseSelector]);

  // Trigger a lively jump + spin impulse
  const triggerHop = useCallback(
    (toX: number, toY: number, height = 52, dur = 0.6) => {
      if (reducedMotion || sleepingRef.current) return;
      hopRef.current = {
        active: true,
        t: 0,
        dur,
        height,
        fromX: posRef.current.x,
        toX,
        fromY: posRef.current.y,
        toY,
        spinStart: yawRef.current,
      };
      modeRef.current = "hopping";
    },
    [reducedMotion],
  );

  // Main Three.js WebGL rig + 60fps autonomous behavior & articulated IK loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const pod = podRef.current;
    if (!canvas || !pod) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      queueMicrotask(() => {
        setWebglFailed(true);
        onWebglError?.();
      });
      return;
    }

    const podPx = mobileMode ? 112 : POD_SIZE;
    const halfPodPx = podPx / 2;
    const dpr = Math.min(mobileMode ? 1.5 : 2, window.devicePixelRatio || 1);
    renderer.setPixelRatio(dpr);
    renderer.setSize(podPx, podPx, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;

    const scene = new THREE.Scene();
    const envTex = createStudioEnvironment(renderer);
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 30);
    camera.position.set(0, 0.56, 6.15);
    camera.lookAt(0, 0.04, 0);

    // Three-point dark studio lighting matching portfolio tungsten aesthetic
    const keyLight = new THREE.DirectionalLight("#ffe2c2", 2.45);
    keyLight.position.set(3.5, 4.8, 4.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight("#f4eee4", 2.15);
    rimLight.position.set(-4.2, 2.8, -3.2);
    scene.add(rimLight);

    const orangeRim = new THREE.DirectionalLight("#ff6a22", 1.55);
    orangeRim.position.set(2.4, -1.6, -2.8);
    scene.add(orangeRim);

    const fill = new THREE.HemisphereLight("#e2d9cb", "#2b1b12", 0.78);
    scene.add(fill);

    const rig = buildNodRig();
    scene.add(rig.root);

    // Initial resting coordinate: corner-parked on mobile, far-left margin on desktop
    const floorY = () => window.innerHeight - (mobileMode ? 44 : FLOOR_OFFSET);
    const initX = mobileMode ? window.innerWidth - 52 : 56;
    const initY = floorY();
    posRef.current = { x: initX, y: initY };
    targetRef.current = { x: initX, y: initY };
    nextDecisionRef.current = performance.now() + (mobileMode ? 2400 : 4200);
    scanRef.current.nextAt = performance.now() + (mobileMode ? 4000 : 2800);

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = e.clientX;
      pointerRef.current.y = e.clientY;
      pointerRef.current.active = true;
      pointerRef.current.lastMove = performance.now();
    };
    const onPointerLeave = () => {
      pointerRef.current.active = false;
    };
    const onScroll = () => {
      scrollPausedUntilRef.current = performance.now() + 750;
    };
    const onResize = () => {
      const fy = floorY();
      if (posRef.current.y > fy) posRef.current.y = fy;
      posRef.current.x = Math.min(
        window.innerWidth - MARGIN_X,
        Math.max(MARGIN_X, posRef.current.x),
      );
      if (targetRef.current.y > fy) targetRef.current.y = fy;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("blur", onPointerLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    let lastTs = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const t = now * 0.001;

      const fy = floorY();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const pos = posRef.current;
      const vel = velRef.current;
      const prevVx = vel.x;
      const prevVy = vel.y;
      const prevYaw = yawRef.current;
      const pointer = pointerRef.current;
      const pointerFresh = pointer.active && now - pointer.lastMove < 2600;
      const scrolling = now < scrollPausedUntilRef.current;
      const hidden = document.hidden || pulseHiddenRef.current;

      // 1. State decision & target steering
      let desiredYaw = yawRef.current;
      let desiredPitch = -0.05;
      let desiredHover = 0;
      let walkEffort = 0;
      let hopArcY = 0;

      if (mobileMode) {
        // Lively but polite mobile roam: walks along bottom edge & occasionally flies along side margins
        const mMargin = 48;
        if (!reducedMotion && !sleepingRef.current && !hidden) {
          if (hopRef.current.active) {
            const hop = hopRef.current;
            hop.t += dt;
            const p = Math.min(1, hop.t / hop.dur);
            const ease = 1 - Math.pow(1 - p, 2);
            pos.x = hop.fromX + (hop.toX - hop.fromX) * ease;
            pos.y = hop.fromY + (hop.toY - hop.fromY) * ease;
            hopArcY = -Math.sin(p * Math.PI) * hop.height;
            desiredHover = 0.85 * Math.sin(p * Math.PI);
            desiredYaw = hop.spinStart + p * Math.PI * 2;
            desiredPitch = -0.16 * Math.sin(p * Math.PI);
            if (p >= 1) {
              hop.active = false;
              modeRef.current = "resting";
              nextDecisionRef.current = now + 3800 + Math.random() * 3200;
            }
          } else {
            if (now >= nextDecisionRef.current && !scrolling) {
              const wasResting = modeRef.current === "resting";
              const roll = Math.random();
              if (!wasResting && roll < 0.25) {
                // Rest calmly along the bottom edge (never twice in a row)
                modeRef.current = "resting";
                targetRef.current = { x: pos.x, y: fy };
                nextDecisionRef.current = now + 3200 + Math.random() * 2400;
              } else if (roll < 0.62) {
                // Walk smoothly across the bottom edge with real 3D steps
                const farSide = pos.x > vw * 0.5
                  ? mMargin + Math.random() * (vw * 0.35)
                  : vw - mMargin - Math.random() * (vw * 0.35);
                modeRef.current = "walking";
                targetRef.current = { x: farSide, y: fy };
                nextDecisionRef.current = now + 4600 + Math.random() * 2600;
              } else if (roll < 0.88) {
                // Gentle thruster flight into the open left or right margin
                const useRight = Math.random() > 0.5;
                const laneX = useRight ? vw - mMargin : mMargin;
                const laneY = Math.max(130, vh * (0.28 + Math.random() * 0.42));
                modeRef.current = "hovering";
                targetRef.current = { x: laneX, y: laneY };
                nextDecisionRef.current = now + 4800 + Math.random() * 2400;
              } else {
                // Occasional playful spin-hop to the opposite side along bottom
                const hopToX = pos.x > vw * 0.5 ? mMargin + 16 : vw - mMargin - 16;
                hopRef.current = {
                  active: true,
                  t: 0,
                  dur: 0.72,
                  height: 52,
                  fromX: pos.x,
                  toX: hopToX,
                  fromY: pos.y,
                  toY: fy,
                  spinStart: yawRef.current,
                };
                modeRef.current = "hopping";
              }
            }

            const tx = targetRef.current.x;
            const ty = targetRef.current.y;
            const dxT = tx - pos.x;
            const dyT = ty - pos.y;
            const isAirborne = ty < fy - 18 || pos.y < fy - 18;

            if (isAirborne && modeRef.current === "hovering") {
              desiredHover = 1;
              vel.x = THREE.MathUtils.lerp(vel.x, dxT * 1.15, dt * 3.0);
              vel.y = THREE.MathUtils.lerp(vel.y, dyT * 1.15, dt * 3.0);
              pos.x += vel.x * dt;
              pos.y += vel.y * dt;
            } else {
              if (pos.y < fy - 2) {
                desiredHover = 0.7;
                vel.y = THREE.MathUtils.lerp(vel.y, (fy - pos.y) * 2.2, dt * 3.6);
                pos.y += vel.y * dt;
              } else {
                pos.y = fy;
                vel.y = 0;
              }

              if (Math.abs(dxT) > 8 && modeRef.current === "walking" && !scrolling) {
                const walkSpeed = THREE.MathUtils.clamp(dxT * 1.35, -96, 96);
                vel.x = THREE.MathUtils.lerp(vel.x, walkSpeed, dt * 4.0);
                pos.x += vel.x * dt;
                walkEffort = Math.min(1, Math.abs(vel.x) / 62);
              } else {
                vel.x = THREE.MathUtils.lerp(vel.x, 0, dt * 6);
                pos.x += vel.x * dt;
                if (modeRef.current === "walking" && Math.abs(dxT) <= 10) {
                  modeRef.current = "resting";
                }
              }
            }

            pos.x = THREE.MathUtils.clamp(pos.x, mMargin, vw - mMargin);
            pos.y = THREE.MathUtils.clamp(pos.y, 120, fy);

            if (Math.abs(vel.x) > 14 && modeRef.current === "walking") {
              desiredYaw = Math.sign(vel.x) * 0.85;
              desiredPitch = 0.05;
            } else {
              // Face subtly toward center of viewport while resting or hovering on a side margin
              const inward = pos.x > vw * 0.5 ? -0.46 : 0.46;
              desiredYaw = inward + Math.sin(t * 0.55) * 0.2;
              desiredPitch = Math.sin(t * 0.4) * 0.06 - 0.04;
            }
          }
        } else {
          pos.x = THREE.MathUtils.clamp(pos.x, mMargin, vw - mMargin);
          pos.y = fy;
          vel.x = 0;
          vel.y = 0;
        }
      } else if (assistantOpenRef.current && !reducedMotion) {
        // Dock cleanly beside the open right-side guide drawer and greet visitor
        const dockX = Math.max(92, vw - 404 - 16 - 58);
        const dockY = Math.min(fy - 140, 148);
        desiredHover = 1;
        modeRef.current = "hovering";
        if (hopRef.current.active) {
          const hop = hopRef.current;
          hop.t += dt;
          const p = Math.min(1, hop.t / hop.dur);
          hopArcY = -Math.sin(p * Math.PI) * hop.height;
          if (p >= 1) hop.active = false;
        }
        vel.x = THREE.MathUtils.lerp(vel.x, (dockX - pos.x) * 3.6, dt * 6);
        vel.y = THREE.MathUtils.lerp(vel.y, (dockY - pos.y) * 3.6, dt * 6);
        pos.x += vel.x * dt;
        pos.y += vel.y * dt;
        desiredYaw = 0.56 + Math.sin(t * 0.8) * 0.08;
        desiredPitch = Math.sin(t * 1.4) * 0.05 - 0.04;
      } else if (!sleepingRef.current && !reducedMotion && !hidden) {
        if (hopRef.current.active) {
          const hop = hopRef.current;
          hop.t += dt;
          const p = Math.min(1, hop.t / hop.dur);
          const ease = 1 - Math.pow(1 - p, 2);
          pos.x = hop.fromX + (hop.toX - hop.fromX) * ease;
          pos.y = hop.fromY + (hop.toY - hop.fromY) * ease;
          hopArcY = -Math.sin(p * Math.PI) * hop.height;
          desiredHover = 0.85 * Math.sin(p * Math.PI);
          desiredYaw = hop.spinStart + p * Math.PI * 2;
          desiredPitch = -0.18 * Math.sin(p * Math.PI);
          if (p >= 1) {
            hop.active = false;
            modeRef.current = "resting";
            nextDecisionRef.current = now + 2200;
          }
        } else if (now < recalUntilRef.current) {
          modeRef.current = "recalibrating";
          desiredYaw = yawRef.current + dt * 11;
          desiredPitch = Math.sin(t * 22) * 0.25;
          desiredHover = 0.7;
          hopArcY = -18 * (0.5 + 0.5 * Math.sin(t * 14));
        } else {
          // Pick a fresh autonomous roam behavior periodically
          if (now >= nextDecisionRef.current && !scrolling) {
            const roll = Math.random();
            if (roll < 0.34) {
              // Calm grounded rest
              modeRef.current = "resting";
              targetRef.current = { x: pos.x, y: fy };
              nextDecisionRef.current = now + 3800 + Math.random() * 3400;
            } else if (roll < 0.72) {
              // Walk with real alternating 3D steps along the bottom floor
              const nextX = avoidBottomControls(
                MARGIN_X + Math.random() * (vw - MARGIN_X * 2),
                pos.x,
                fy,
              );
              modeRef.current = "walking";
              targetRef.current = { x: nextX, y: fy };
              nextDecisionRef.current = now + 4800 + Math.random() * 3600;
            } else {
              // Hover-flight up into the open left or right viewport margin!
              const useRight = Math.random() > 0.5;
              const laneX = useRight
                ? vw - MARGIN_X - Math.random() * 90
                : MARGIN_X + Math.random() * 90;
              const laneY = Math.max(150, vh * (0.28 + Math.random() * 0.42));
              modeRef.current = "hovering";
              targetRef.current = { x: laneX, y: laneY };
              nextDecisionRef.current = now + 5200 + Math.random() * 3200;
            }
          }

          // Pointer curiosity overrides gently when the user stops scrolling
          const dxP = pointer.x - pos.x;
          const dyP = pointer.y - pos.y;
          const distP = Math.hypot(dxP, dyP);

          if (pointerFresh && !scrolling && distP < 420 && modeRef.current !== "hovering") {
            const targetFollowX = avoidBottomControls(
              pointer.x - Math.sign(dxP || 1) * 86,
              pos.x,
              fy,
            );
            // If cursor is lifted higher up on screen, gently fly toward open space near it
            if (pointer.y < fy - 190 && distP > 130 && distP < 380 && now - nextDecisionRef.current < -1200) {
              // Keep it polite along margins unless cursor hovers near bottom
              desiredYaw = Math.atan2(dxP, 260) * 1.15;
              desiredPitch = THREE.MathUtils.clamp(dyP / 360, -0.45, 0.35);
            } else if (distP > 92 && Math.abs(targetFollowX - pos.x) > 26 && pointer.y > fy - 240) {
              // Walk toward cursor with real steps!
              targetRef.current = { x: targetFollowX, y: fy };
              modeRef.current = "walking";
            } else {
              modeRef.current = "curious";
            }
          }

          // Move smoothly toward target
          const tx = targetRef.current.x;
          const ty = targetRef.current.y;
          const dxT = tx - pos.x;
          const dyT = ty - pos.y;
          const distT = Math.hypot(dxT, dyT);

          const isAirborneTarget = ty < fy - 18 || pos.y < fy - 18;
          if (isAirborneTarget && modeRef.current === "hovering") {
            desiredHover = 1;
            const followRate = 1.15;
            vel.x = THREE.MathUtils.lerp(vel.x, dxT * followRate, dt * 3.2);
            vel.y = THREE.MathUtils.lerp(vel.y, dyT * followRate, dt * 3.2);
            pos.x += vel.x * dt;
            pos.y += vel.y * dt;
          } else {
            // Return smoothly to floor if coming down from hover
            if (pos.y < fy - 2) {
              desiredHover = 0.72;
              vel.y = THREE.MathUtils.lerp(vel.y, (fy - pos.y) * 2.2, dt * 3.8);
              pos.y += vel.y * dt;
            } else {
              pos.y = fy;
              vel.y = 0;
            }

            if (distT > 8 && modeRef.current === "walking" && !scrolling) {
              const walkSpeed = THREE.MathUtils.clamp(dxT * 1.4, -128, 128);
              vel.x = THREE.MathUtils.lerp(vel.x, walkSpeed, dt * 4.2);
              pos.x += vel.x * dt;
              walkEffort = Math.min(1, Math.abs(vel.x) / 72);
            } else {
              vel.x = THREE.MathUtils.lerp(vel.x, 0, dt * 6);
              pos.x += vel.x * dt;
              if (modeRef.current === "walking" && distT <= 10) {
                modeRef.current = "resting";
              }
            }
          }

          // Clamp cleanly inside screen margins
          pos.x = THREE.MathUtils.clamp(pos.x, MARGIN_X, vw - MARGIN_X);
          pos.y = THREE.MathUtils.clamp(pos.y, 120, fy);

          // 3D gaze & facing yaw (looks toward walk direction OR straight at cursor!)
          if (Math.abs(vel.x) > 18 && modeRef.current === "walking") {
            desiredYaw = Math.sign(vel.x) * 0.88;
            desiredPitch = 0.06;
          } else if (pointerFresh) {
            desiredYaw = THREE.MathUtils.clamp(
              Math.atan2(dxP, 260) * 1.25,
              -1.18,
              1.18,
            );
            desiredPitch = THREE.MathUtils.clamp(dyP / 380, -0.42, 0.34);
          } else {
            // Subtle idle glance left/right
            desiredYaw = Math.sin(t * 0.45) * 0.48;
            desiredPitch = Math.sin(t * 0.32) * 0.08 - 0.04;
          }
        }
      } else if (sleepingRef.current) {
        vel.x *= 0.88;
        vel.y *= 0.88;
        if (pos.y < fy - 1) {
          pos.y = THREE.MathUtils.lerp(pos.y, fy, dt * 3);
        }
        desiredYaw = 0.42;
        desiredPitch = 0.24;
        desiredHover = 0;
      }

      // Smoothly interpolate body orientation
      yawRef.current += angleDiff(yawRef.current, desiredYaw) * Math.min(1, dt * 5.2);
      pitchRef.current = THREE.MathUtils.lerp(
        pitchRef.current,
        desiredPitch,
        Math.min(1, dt * 4.8),
      );
      const targetRoll = THREE.MathUtils.clamp(-vel.x * 0.0014, -0.18, 0.18);
      rollRef.current = THREE.MathUtils.lerp(
        rollRef.current,
        targetRoll,
        Math.min(1, dt * 6),
      );

      hoverBlendRef.current = THREE.MathUtils.lerp(
        hoverBlendRef.current,
        desiredHover,
        Math.min(1, dt * 5.5),
      );
      const hoverB = hoverBlendRef.current;

      // 2. Real alternating 3D walk cycle vs floating hover legs vs beat-synced dance groove!
      const isDancing =
        musicPlayingRef.current &&
        !sleepingRef.current &&
        !reducedMotion &&
        !hidden;
      danceBlendRef.current = THREE.MathUtils.lerp(
        danceBlendRef.current,
        isDancing ? 1 : 0,
        Math.min(1, dt * 5),
      );
      const danceB = danceBlendRef.current;
      if (isDancing) {
        dancePhaseRef.current += dt * (musicBpmRef.current / 60) * Math.PI * 2;
        if (!hopRef.current.active && !assistantOpenRef.current && now >= nextDanceSpinRef.current) {
          hopRef.current = {
            active: true,
            t: 0,
            dur: 0.72,
            height: mobileMode ? 36 : 56,
            fromX: pos.x,
            toX: pos.x,
            fromY: pos.y,
            toY: pos.y,
            spinStart: yawRef.current,
          };
          nextDanceSpinRef.current = now + 8500 + Math.random() * 3500;
        }
      }
      const d = dancePhaseRef.current;
      const danceBounce = Math.abs(Math.sin(d * 0.5)) * 0.14 * danceB;
      const danceSway = Math.sin(d * 0.5) * 0.22 * danceB;
      const danceNod = Math.abs(Math.sin(d * 0.5)) * 0.24 * danceB;
      const danceTwist = Math.sin(d * 0.25) * 0.28 * danceB;

      gaitPhaseRef.current += dt * (walkEffort * 7.8 + 0.65);
      const g = gaitPhaseRef.current;

      const bobWalk = walkEffort > 0.08 ? Math.abs(Math.sin(g)) * 0.095 * walkEffort : 0;
      const swayWalk = walkEffort > 0.08 ? Math.sin(g) * 0.06 * walkEffort : 0;
      const hoverFloat = Math.sin(t * 3.1) * 0.07 * hoverB;
      const idleBreath = Math.sin(t * 1.9) * 0.018 * (1 - walkEffort);
      const sleepSink = sleepingRef.current ? -0.11 : 0;

      rig.root.position.y = bobWalk + hoverFloat + danceBounce + sleepSink;
      rig.root.rotation.y = yawRef.current + danceTwist;
      rig.root.rotation.z = rollRef.current + swayWalk + danceSway;
      rig.body.rotation.x = pitchRef.current + walkEffort * 0.11 + hoverB * 0.08 + danceNod;
      rig.body.position.y = 0.08 + idleBreath + danceBounce * 0.28;

      // Animate both articulated legs cleanly
      const animateLeg = (
        leg: typeof rig.leftLeg,
        phaseOffset: number,
        side: 1 | -1,
      ) => {
        const phase = g + phaseOffset;
        const swing =
          Math.sin(phase) * 0.62 * walkEffort +
          Math.sin(d * 0.5 + phaseOffset) * 0.34 * danceB;
        const lift =
          Math.max(0, Math.cos(phase)) * 0.42 * walkEffort +
          Math.max(0, Math.sin(d * 0.5 + phaseOffset)) * 0.36 * danceB;

        // Grounded sleep squat
        const sleepHip = sleepingRef.current ? -0.22 : 0;
        const sleepKnee = sleepingRef.current ? 0.36 : 0;

        // Hover tuck pose when flying
        const hoverHip = 0.36 * hoverB;
        const hoverKnee = 0.48 * hoverB;
        const hoverAnkle = 0.25 * hoverB;

        leg.hip.rotation.x = THREE.MathUtils.lerp(swing + sleepHip, hoverHip, hoverB);
        leg.knee.rotation.x = THREE.MathUtils.lerp(
          lift + sleepKnee,
          hoverKnee + Math.sin(t * 5 + phaseOffset) * 0.08 * hoverB,
          hoverB,
        );
        // Keep foot pad flat on the ground during stance!
        leg.ankle.rotation.x = THREE.MathUtils.lerp(
          -(swing + lift) * 0.65 - sleepHip * 0.6,
          hoverAnkle,
          hoverB,
        );
        leg.hip.rotation.z = side * 0.04 * hoverB;

        // Thruster plasma flare when airborne/hopping
        const flare =
          hoverB > 0.08
            ? THREE.MathUtils.clamp(
                hoverB * (0.68 + 0.32 * Math.sin(t * 28 + phaseOffset)),
                0,
                1,
              )
            : 0;
        leg.thrusterMat.opacity = flare * 0.85;
        leg.thruster.scale.set(
          0.9 + flare * 0.25,
          0.65 + flare * 0.72,
          0.9 + flare * 0.25,
        );
      };

      animateLeg(rig.leftLeg, 0, -1);
      animateLeg(rig.rightLeg, Math.PI, 1);

      // 3. Natural blinking + drowsy sleeping shutter lids
      const blink = blinkRef.current;
      let lidClose = sleepingRef.current ? 0.68 : 0;
      if (!sleepingRef.current) {
        blink.timer -= dt;
        if (blink.timer <= 0 && !blink.active) {
          blink.active = true;
          blink.progress = 0;
        }
        if (blink.active) {
          blink.progress += dt * 7.5;
          if (blink.progress >= 1) {
            blink.active = false;
            blink.timer = 2.4 + Math.random() * 4.2;
          } else {
            lidClose = Math.sin(blink.progress * Math.PI);
          }
        }
      }
      rig.lidTop.scale.y = Math.max(0.001, lidClose);
      rig.lidBottom.scale.y = Math.max(0.001, lidClose);

      rig.lidTop.visible = lidClose > 0.015;
      rig.lidBottom.visible = lidClose > 0.015;

      // Subtle eye iris twist & glow pulse (dims calmly while sleeping)
      const scan = scanRef.current;
      const allowKeepScanning =
        !sleepingRef.current &&
        !assistantOpenRef.current &&
        !reducedMotion &&
        !hidden &&
        !hopRef.current.active &&
        modeRef.current !== "recalibrating";
      const canStartScan = allowKeepScanning && !scrolling;

      if (!scan.active && canStartScan && now >= scan.nextAt) {
        scan.active = true;
        scan.t = 0;
        scan.nextAt = now + 7000 + Math.random() * 4000;
      }

      let scanStrength = 0;
      if (scan.active) {
        scan.t += dt;
        const p = Math.min(1, scan.t / scan.dur);
        if (!allowKeepScanning || p >= 1) {
          scan.active = false;
          rig.scannerGroup.visible = false;
          rig.scannerConeMat.opacity = 0;
          rig.scannerRingMat.opacity = 0;
        } else {
          // Smooth envelope: quick fade-in, steady hold, crisp fade-out
          const env =
            p < 0.12 ? p / 0.12 : p > 0.86 ? (1 - p) / 0.14 : 1;
          scanStrength = env;
          // Three unhurried outward sweeps across the volumetric cone
          const sweep = (p * 2.8) % 1;
          const ringZ = 0.08 + sweep * 1.02;
          const ringR = 0.2 + sweep * 0.42;

          rig.scannerGroup.visible = true;
          rig.scannerConeMat.opacity = 0.92 * env;
          if (rig.scannerConeMat.map) {
            rig.scannerConeMat.map.offset.x = (t * 0.08) % 1;
          }
          rig.scannerRing.position.z = ringZ;
          rig.scannerRing.scale.set(ringR, ringR, 1);
          rig.scannerRingMat.opacity = 0.82 * env * Math.sin(sweep * Math.PI);
        }
      }

      const dancePulse = danceB * Math.abs(Math.sin(d * 0.5));
      const pulse = sleepingRef.current
        ? 0.45 + 0.14 * Math.sin(t * 1.4)
        : 1 + scanStrength * 0.32 + dancePulse * 0.22 + 0.08 * Math.sin(t * 2.6);
      rig.eyeGlowMat.color.setScalar(pulse);
      rig.beaconMat.emissiveIntensity = sleepingRef.current
        ? 0.35 + 0.2 * Math.sin(t * 1.4)
        : 2.0 + hoverB * 1.1 + scanStrength * 0.9 + dancePulse * 1.2 + 0.25 * Math.sin(t * 3.8);
      rig.beaconLight.intensity = sleepingRef.current
        ? 0.25
        : 1.15 + hoverB * 0.85 + scanStrength * 0.7 + dancePulse * 0.8;
      rig.trimMat.emissiveIntensity = sleepingRef.current
        ? 0.3
        : 1.4 + hoverB * 0.7 + scanStrength * 0.6 + dancePulse * 0.9;

      // Subtle living iris look offset inside recessed bezel
      if (pointerFresh && !sleepingRef.current) {
        const irisAngle = THREE.MathUtils.clamp((pointer.x - pos.x) * 0.001, -0.45, 0.45);
        rig.eyeIris.rotation.z = irisAngle * 0.5;
      }

      // 4. Real spring-damper physics on the antenna mast!
      const accelX = (vel.x - prevVx) / dt;
      const accelY = (vel.y - prevVy) / dt;
      const yawRate = angleDiff(prevYaw, yawRef.current) / dt;
      const ant = antRef.current;
      const targetRx = sleepingRef.current
        ? 0.34
        : THREE.MathUtils.clamp(-accelY * 0.0012 - walkEffort * 0.08, -0.35, 0.42);
      const targetRz = THREE.MathUtils.clamp(
        accelX * 0.0012 + yawRate * 0.08,
        -0.46,
        0.46,
      );
      ant.vx += ((targetRx - ant.rx) * 65 - ant.vx * 6.5) * dt;
      ant.vz += ((targetRz - ant.rz) * 65 - ant.vz * 6.5) * dt;
      ant.rx += ant.vx * dt;
      ant.rz += ant.vz * dt;
      rig.antennaPivot.rotation.x = ant.rx;
      rig.antennaPivot.rotation.z = ant.rz;

      // 5. Contact shadow scales/fades automatically with altitude above floor
      const alt = Math.max(0, fy - pos.y - hopArcY);
      const shadowScale = Math.max(0.45, 1 - alt / 260);
      rig.shadowMesh.scale.set(shadowScale, shadowScale, 1);
      rig.shadowMesh.position.y = -0.88 - Math.min(0.65, alt * 0.01);
      rig.shadowMat.opacity = Math.max(0.12, 0.78 - alt / 240);

      // Move the compact DPR-scaled WebGL pod across the viewport at 60fps
      const drawX = pos.x - halfPodPx;
      const drawY = pos.y + hopArcY - halfPodPx;
      pod.style.transform = `translate3d(${drawX.toFixed(1)}px, ${drawY.toFixed(1)}px, 0)`;

      const shouldAlignLeft = pos.x > vw * 0.5;
      if (shouldAlignLeft !== (pod.dataset.alignLeft === "true")) {
        pod.dataset.alignLeft = shouldAlignLeft ? "true" : "false";
        setBubbleAlignLeft(shouldAlignLeft);
      }
      const shouldPlaceBelow = pos.y + hopArcY < (mobileMode ? 170 : 195);
      if (shouldPlaceBelow !== (pod.dataset.placeBelow === "true")) {
        pod.dataset.placeBelow = shouldPlaceBelow ? "true" : "false";
        setBubbleBelow(shouldPlaceBelow);
      }

      if (hitboxRef.current) {
        hitboxRef.current.dataset.state = modeRef.current;
      }

      renderer.render(scene, camera);

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    // Paint initial frame immediately
    tick(performance.now());
    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("blur", onPointerLeave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      rig.dispose();
      envTex.dispose();
      renderer.dispose();
    };
  }, [reducedMotion, mobileMode, onWebglError]);

  const handleHitboxClick = () => {
    if (sleeping) {
      setSleeping(false);
    }

    if (onOpenAssistant) {
      blinkRef.current = { timer: 3, progress: 0, active: true };
      onOpenAssistant();
      return;
    }

    const now = performance.now();
    clickTimesRef.current = [
      ...clickTimesRef.current.filter((t) => now - t < 1400),
      now,
    ];
    if (clickTimesRef.current.length >= 4) {
      clickTimesRef.current = [];
      hopRef.current.active = false;
      recalUntilRef.current = now + 1100;
      modeRef.current = "recalibrating";
      return;
    }

    // Playful jump + spin in place (nudged safely outside bottom CTAs)
    const fy = window.innerHeight - FLOOR_OFFSET;
    const hopX = avoidBottomControls(posRef.current.x, posRef.current.x, fy);
    triggerHop(hopX, Math.min(posRef.current.y, fy), 46, 0.62);
  };

  if (webglFailed) return null;

  return (
    <div
      className="nod3d-layer"
      data-handoff={(pulseHidden || (mobileMode && assistantOpen)) && !(assistantOpen && !mobileMode) ? "hidden" : "visible"}
      data-docked={assistantOpen && !mobileMode ? "true" : "false"}
    >
      <div ref={podRef} className="nod3d-pod">
        <NodSpeechBubble
          visible={!assistantOpen && !sleeping && !pulseHidden && Boolean(onOpenAssistant)}
          onOpen={() => onOpenAssistant?.()}
          alignLeft={bubbleAlignLeft}
          placeBelow={bubbleBelow}
          compact={mobileMode}
        />

        <canvas
          ref={canvasRef}
          width={mobileMode ? 112 : POD_SIZE}
          height={mobileMode ? 112 : POD_SIZE}
          aria-hidden="true"
          className="nod3d-canvas"
        />

        <button
          ref={hitboxRef}
          type="button"
          onClick={handleHitboxClick}
          aria-label={
            onOpenAssistant
              ? "Open Nod portfolio guide"
              : sleeping
                ? "Wake 3D NOD companion"
                : "Hop 3D NOD companion"
          }
          title={
            onOpenAssistant
              ? "Ask Nod about Utkarsh (hover for Rest)"
              : sleeping
                ? "Click to wake NOD"
                : "Click to jump & spin (hover for Rest)"
          }
          className="nod3d-hitbox"
        />

        {sleeping && !assistantOpen && (
          <span className="nod3d-zzz" aria-hidden="true">
            z z
          </span>
        )}

        {musicPlaying && !sleeping && !reducedMotion && (
          <span className="nod3d-notes" aria-hidden="true">
            <span>♪</span>
            <span>♫</span>
            <span>♪</span>
          </span>
        )}

        {!assistantOpen && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSleeping((s) => !s);
              e.currentTarget.blur();
            }}
            aria-label={sleeping ? "Wake NOD" : "Put NOD to sleep"}
            className="nod3d-pill"
          >
            {sleeping ? "Wake" : "Rest"}
          </button>
        )}
      </div>
    </div>
  );
}
