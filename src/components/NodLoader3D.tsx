import { useEffect, useRef } from "react";
import * as THREE from "three";
import { buildNodRig, createStudioEnvironment } from "./nodRig";

interface NodLoader3DProps {
  onReady: () => void;
  onOpenCurtains: () => void;
  onError: () => void;
}

/**
 * 4-beat Pixar-style cinema intro using the REAL 3D WebGL Nod:
 *  1) 0.00 - 0.58s: Swoops in from upper-right & lands with bounce + antenna whip
 *  2) 0.58 - 1.38s: Double-blinks, glances left/right/viewer, revs up
 *  3) 1.38 - 1.72s: Anticipation crouch -> 360° thruster leap!
 *  4) 1.72 - 2.38s: Fires seam flare (triggers curtains!) & zooms upward out of frame
 */
export function NodLoader3D({
  onReady,
  onOpenCurtains,
  onError,
}: NodLoader3DProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const readyRef = useRef(onReady);
  const openRef = useRef(onOpenCurtains);
  const errorRef = useRef(onError);

  useEffect(() => {
    readyRef.current = onReady;
    openRef.current = onOpenCurtains;
    errorRef.current = onError;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      errorRef.current();
      return;
    }

    const size = 236;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    renderer.setPixelRatio(dpr);
    renderer.setSize(size, size, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.32;

    const scene = new THREE.Scene();
    const envTex = createStudioEnvironment(renderer);
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 30);
    camera.position.set(0, 0.5, 6.0);
    camera.lookAt(0, 0.04, 0);

    // Three-point dark studio tungsten lighting matching NodMascot
    const keyLight = new THREE.DirectionalLight("#ffe2c2", 2.55);
    keyLight.position.set(3.5, 4.8, 4.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight("#f4eee4", 2.25);
    rimLight.position.set(-4.2, 2.8, -3.2);
    scene.add(rimLight);

    const orangeRim = new THREE.DirectionalLight("#ff6a22", 1.8);
    orangeRim.position.set(2.4, -1.6, -2.8);
    scene.add(orangeRim);

    const fill = new THREE.HemisphereLight("#e2d9cb", "#2b1b12", 0.85);
    scene.add(fill);

    const rig = buildNodRig();
    scene.add(rig.root);
    rig.shadowMat.opacity = 0.25;

    const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
    const easeInCubic = (x: number) => x * x * x;

    const blinkAt = (t: number) => {
      if (t > 0.72 && t < 0.84) return Math.sin(((t - 0.72) / 0.12) * Math.PI);
      if (t > 0.94 && t < 1.07) return Math.sin(((t - 0.94) / 0.13) * Math.PI);
      return 0;
    };

    const start = performance.now();
    let raf = 0;
    let readySent = false;
    let curtainsSent = false;
    let stopped = false;

    const animate = (now: number) => {
      if (stopped) return;
      const t = (now - start) / 1000;

      // Screen-space travel (px offsets around center stage)
      let screenX = 0;
      let screenY = 0;
      let scale = 1;
      let yaw = 0;
      let pitch = 0;
      let roll = 0;
      let antZ = 0;
      let antX = 0;
      let thrust = 0.65;
      let beacon = 1.6;
      let squashY = 1;
      let legPitch = 0.1;

      if (t < 0.56) {
        // BEAT 1: Swoops in fast from upper-right!
        const p = Math.min(1, t / 0.56);
        const e = easeOutCubic(p);
        screenX = (1 - e) * Math.min(340, window.innerWidth * 0.36);
        screenY = (1 - e) * -230 - Math.sin(p * Math.PI) * 28;
        scale = 0.62 + 0.38 * e;
        yaw = -0.58 * (1 - e) + 0.22 * e;
        pitch = 0.32 * (1 - e);
        roll = 0.26 * (1 - e); // banking into the turn!
        antZ = -0.42 * (1 - e); // air drag bends antenna back
        antX = -0.35 * (1 - e);
        thrust = 1.35 - 0.45 * e;
        beacon = 2.6;
        legPitch = 0.42 * (1 - e) + 0.12 * e;
      } else if (t < 0.78) {
        // BEAT 1b: Landing bounce + squash-and-stretch + antenna whip!
        const p = (t - 0.56) / 0.22;
        const bounce = Math.sin(p * Math.PI);
        screenY = bounce * 18;
        squashY = 1 - Math.sin(p * Math.PI) * 0.12;
        yaw = 0.22 - 0.1 * p;
        pitch = bounce * 0.14;
        antZ = Math.sin(p * Math.PI * 2.5) * 0.32 * (1 - p);
        antX = Math.sin(p * Math.PI * 2) * 0.25 * (1 - p);
        thrust = 0.55 + bounce * 0.35;
        beacon = 2.2;
      } else if (t < 1.42) {
        // BEAT 2: Curious glance left -> right -> viewer + double blink!
        const p = (t - 0.78) / 0.64;
        screenY = Math.sin(p * Math.PI * 2) * -6;
        yaw = p < 0.38 ? -0.32 * Math.sin((p / 0.38) * (Math.PI / 2)) : -0.32 + ((p - 0.38) / 0.62) * 0.48;
        pitch = -0.06 + Math.sin(p * Math.PI) * -0.08;
        roll = -yaw * 0.14;
        antZ = Math.sin(t * 7) * 0.08;
        thrust = 0.68 + Math.sin(t * 22) * 0.12;
        beacon = 2.1 + Math.sin(t * 10) * 0.6;
      } else if (t < 1.68) {
        // BEAT 3a: Anticipation crouch & charge-up! ("Ready...")
        const p = (t - 1.42) / 0.26;
        const crouch = easeOutCubic(p);
        screenY = crouch * 26;
        squashY = 1 - crouch * 0.14;
        yaw = 0.16 * (1 - crouch);
        pitch = crouch * 0.24;
        antX = -crouch * 0.22;
        thrust = 0.9 + crouch * 1.1; // igniting thrusters bright!
        beacon = 2.4 + crouch * 3.2; // antenna flare charge!
        legPitch = crouch * 0.38;
      } else {
        // BEAT 3b + 4: 360° thruster spin-leap & blast upward parting the curtains!
        if (!curtainsSent) {
          curtainsSent = true;
          openRef.current();
        }
        const p = Math.min(1, (t - 1.68) / 0.66);
        const launch = easeInCubic(p);
        screenY = 26 - launch * (window.innerHeight * 0.56 + 180);
        squashY = 1 + Math.sin(Math.min(1, p * 2.2) * Math.PI) * 0.16;
        scale = 1 + p * 0.28;
        yaw = easeOutCubic(Math.min(1, p * 1.5)) * Math.PI * 2; // crisp 360° spin!
        pitch = -0.34 * p;
        antX = -0.45 * Math.min(1, p * 2);
        thrust = 1.9 + p * 0.7;
        beacon = 5.4;
        legPitch = 0.45;
      }

      // Apply GPU transform to wrapper
      wrap.style.transform = `translate3d(${screenX.toFixed(1)}px, ${screenY.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;

      // Apply articulated rig transforms
      rig.root.scale.set(1 / Math.sqrt(squashY), squashY, 1 / Math.sqrt(squashY));
      rig.body.rotation.set(pitch, yaw, roll);
      rig.antennaPivot.rotation.set(antX, 0, antZ);

      const lid = blinkAt(t);
      rig.lidTop.scale.y = Math.max(0.001, lid);
      rig.lidBottom.scale.y = Math.max(0.001, lid);

      rig.beaconMat.emissiveIntensity = beacon;
      rig.beaconLight.intensity = beacon * 0.9;

      rig.leftLeg.hip.rotation.x = legPitch + Math.sin(t * 14) * 0.04;
      rig.rightLeg.hip.rotation.x = legPitch + Math.cos(t * 14) * 0.04;
      rig.leftLeg.knee.rotation.x = Math.max(0.08, legPitch * 0.7);
      rig.rightLeg.knee.rotation.x = Math.max(0.08, legPitch * 0.7);

      const thrusterAlpha = Math.min(1, thrust * 0.78);
      const thrusterLen = 0.72 + thrust * 0.55;
      rig.leftLeg.thrusterMat.opacity = thrusterAlpha;
      rig.rightLeg.thrusterMat.opacity = thrusterAlpha;
      rig.leftLeg.thruster.scale.set(1, thrusterLen, 1);
      rig.rightLeg.thruster.scale.set(1, thrusterLen, 1);

      renderer.render(scene, camera);

      if (!readySent) {
        readySent = true;
        readyRef.current();
      }

      if (t < 2.55) {
        raf = requestAnimationFrame(animate);
      } else {
        stopped = true;
      }
    };

    raf = requestAnimationFrame(animate);

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      rig.dispose();
      envTex.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div ref={wrapRef} className="will-change-transform">
      <canvas
        ref={canvasRef}
        width={236}
        height={236}
        style={{ width: "236px", height: "236px" }}
        className="block drop-shadow-[0_24px_56px_rgba(255,90,31,0.28)]"
      />
    </div>
  );
}
