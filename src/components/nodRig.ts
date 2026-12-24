import * as THREE from "three";

export interface NodLegRig {
  hip: THREE.Group;
  knee: THREE.Group;
  ankle: THREE.Group;
  thruster: THREE.Mesh;
  thrusterMat: THREE.MeshBasicMaterial;
}

export interface NodRig {
  root: THREE.Group;
  body: THREE.Group;
  eyeIris: THREE.Mesh;
  eyeGlowMat: THREE.MeshBasicMaterial;
  lidTop: THREE.Mesh;
  lidBottom: THREE.Mesh;
  antennaPivot: THREE.Group;
  beaconMat: THREE.MeshStandardMaterial;
  beaconLight: THREE.PointLight;
  trimMat: THREE.MeshStandardMaterial;
  leftLeg: NodLegRig;
  rightLeg: NodLegRig;
  shadowMesh: THREE.Mesh;
  shadowMat: THREE.MeshBasicMaterial;
  scannerGroup: THREE.Group;
  scannerConeMat: THREE.MeshBasicMaterial;
  scannerRing: THREE.Mesh;
  scannerRingMat: THREE.MeshBasicMaterial;
  dispose: () => void;
}

/** Procedural bead-blasted dark anodized metal roughness/bump texture. */
function createMetalGrainTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#888";
  ctx.fillRect(0, 0, size, size);

  const img = ctx.getImageData(0, 0, size, size);
  const data = img.data;
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < data.length; i += 4) {
    const n = 104 + Math.floor(rand() * 48);
    data[i] = n;
    data[i + 1] = n;
    data[i + 2] = n;
    data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

/** Crisp optical lens texture matching NOD's glowing tungsten crescent iris. */
function createEyeLensTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const c = size / 2;

  // Deep obsidian lens backing
  const bg = ctx.createRadialGradient(c, c, size * 0.05, c, c, size * 0.5);
  bg.addColorStop(0, "#0b0705");
  bg.addColorStop(0.55, "#190d06");
  bg.addColorStop(0.84, "#3b1807");
  bg.addColorStop(1, "#090707");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Subtle concentric machined aperture rings
  ctx.strokeStyle = "rgba(255, 130, 48, 0.14)";
  ctx.lineWidth = 3;
  for (const r of [0.22, 0.34, 0.43]) {
    ctx.beginPath();
    ctx.arc(c, c, size * r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Primary glowing tungsten crescent arc on the right edge (NOD signature)
  ctx.save();
  ctx.translate(c, c);
  const arcGrad = ctx.createRadialGradient(
    size * 0.1,
    0,
    size * 0.08,
    0,
    0,
    size * 0.38,
  );
  arcGrad.addColorStop(0, "#ffcf70");
  arcGrad.addColorStop(0.55, "#ff7b1c");
  arcGrad.addColorStop(1, "#d84408");
  ctx.strokeStyle = arcGrad;
  ctx.lineCap = "round";
  ctx.lineWidth = size * 0.115;
  ctx.shadowColor = "#ff6a14";
  ctx.shadowBlur = 34;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.285, -Math.PI * 0.42, Math.PI * 0.42);
  ctx.stroke();

  // Bright hot inner filament along the crescent
  ctx.lineWidth = size * 0.04;
  ctx.strokeStyle = "#ffdca0";
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.arc(size * 0.012, 0, size * 0.292, -Math.PI * 0.34, Math.PI * 0.34);
  ctx.stroke();

  // Opposing subtle warm rim whisper
  ctx.strokeStyle = "rgba(255, 118, 36, 0.28)";
  ctx.lineWidth = size * 0.02;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.36, Math.PI * 0.65, Math.PI * 1.35);
  ctx.stroke();

  // Inner dark pupil glass depth
  const pupil = ctx.createRadialGradient(
    -size * 0.04,
    -size * 0.04,
    size * 0.01,
    0,
    0,
    size * 0.21,
  );
  pupil.addColorStop(0, "#120a07");
  pupil.addColorStop(0.7, "#070606");
  pupil.addColorStop(1, "rgba(0,0,0,0)");
  ctx.shadowBlur = 0;
  ctx.fillStyle = pupil;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.21, 0, Math.PI * 2);
  ctx.fill();

  // Bright pinpoint amber catchlight dot (gives instant alive eye readability)
  ctx.fillStyle = "#ffe09c";
  ctx.shadowColor = "#ff7c20";
  ctx.shadowBlur = 22;
  ctx.beginPath();
  ctx.arc(-size * 0.145, size * 0.095, size * 0.048, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(-size * 0.15, size * 0.09, size * 0.018, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Procedural soft dark studio contact shadow texture. */
function createShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    4,
    size / 2,
    size / 2,
    size / 2,
  );
  grad.addColorStop(0, "rgba(0,0,0,0.68)");
  grad.addColorStop(0.45, "rgba(255,90,31,0.16)");
  grad.addColorStop(0.78, "rgba(0,0,0,0.14)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

/** Build a tiny zero-network studio environment map for crisp metallic rim highlights. */
export function createStudioEnvironment(
  renderer: THREE.WebGLRenderer,
): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color("#141212");

  const panelGeo = new THREE.PlaneGeometry(1, 1);

  // Warm tungsten key softbox (top front-right)
  const keyMat = new THREE.MeshBasicMaterial({ color: "#ffe1bd" });
  const key = new THREE.Mesh(panelGeo, keyMat);
  key.scale.set(6, 5, 1);
  key.position.set(5, 4.5, 4);
  key.lookAt(0, 0, 0);
  envScene.add(key);

  // Crisp ivory rim strip (back left) to separate matte basalt from obsidian
  const rimMat = new THREE.MeshBasicMaterial({ color: "#f6efe4" });
  const rim = new THREE.Mesh(panelGeo, rimMat);
  rim.scale.set(8, 3.5, 1);
  rim.position.set(-5.5, 3, -3.5);
  rim.lookAt(0, 0, 0);
  envScene.add(rim);

  // Subtle amber bounce panel (below right) matching portfolio hero glow
  const bounceMat = new THREE.MeshBasicMaterial({ color: "#ff7228" });
  const bounce = new THREE.Mesh(panelGeo, bounceMat);
  bounce.scale.set(7, 3, 1);
  bounce.position.set(2, -4, 3);
  bounce.lookAt(0, 0, 0);
  envScene.add(bounce);

  // Soft overhead crown strip
  const topMat = new THREE.MeshBasicMaterial({ color: "#c9c4bc" });
  const top = new THREE.Mesh(panelGeo, topMat);
  top.scale.set(4.5, 4.5, 1);
  top.position.set(0, 6.5, -0.5);
  top.lookAt(0, 0, 0);
  envScene.add(top);

  const envRT = pmrem.fromScene(envScene, 0.04);
  panelGeo.dispose();
  keyMat.dispose();
  rimMat.dispose();
  bounceMat.dispose();
  topMat.dispose();
  pmrem.dispose();

  return envRT.texture;
}

/** Soft glowing thruster plasma gradient texture (no hard triangle edges). */
function createThrusterTexture(): THREE.CanvasTexture {
  const w = 64;
  const h = 128;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, "rgba(255, 240, 185, 0.95)");
  grad.addColorStop(0.28, "rgba(255, 128, 36, 0.85)");
  grad.addColorStop(0.68, "rgba(255, 76, 16, 0.35)");
  grad.addColorStop(1, "rgba(255, 60, 10, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Procedural optical grid-scanner texture fading cleanly to zero at far aperture. */
function createScannerTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 256;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, w, h);

  // Soft volumetric amber beam gradient (top = lens mouth, bottom = far fade)
  const beam = ctx.createLinearGradient(0, 0, 0, h);
  beam.addColorStop(0, "rgba(255, 182, 102, 0.52)");
  beam.addColorStop(0.18, "rgba(255, 104, 34, 0.30)");
  beam.addColorStop(0.62, "rgba(255, 90, 31, 0.14)");
  beam.addColorStop(1, "rgba(255, 90, 31, 0)");
  ctx.fillStyle = beam;
  ctx.fillRect(0, 0, w, h);

  // Fine horizontal & vertical scanner grid lines
  ctx.strokeStyle = "rgba(255, 174, 96, 0.55)";
  ctx.lineWidth = 1.4;
  for (let y = 16; y < h; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(255, 128, 52, 0.42)";
  ctx.lineWidth = 1.1;
  for (let x = 0; x < w; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  // Mask bottom edge smoothly so the grid never shows a hard boundary
  ctx.globalCompositeOperation = "destination-in";
  const mask = ctx.createLinearGradient(0, 0, 0, h);
  mask.addColorStop(0, "rgba(255,255,255,1)");
  mask.addColorStop(0.55, "rgba(255,255,255,0.8)");
  mask.addColorStop(0.88, "rgba(255,255,255,0.2)");
  mask.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = "source-over";

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

/** Construct a single chunky articulated mechanical leg matching NOD's silhouette. */
function buildLeg(
  side: 1 | -1,
  darkMetal: THREE.MeshStandardMaterial,
  jointMetal: THREE.MeshStandardMaterial,
  rubberMat: THREE.MeshStandardMaterial,
  trimMat: THREE.MeshStandardMaterial,
  thrusterTex: THREE.CanvasTexture,
): NodLegRig {
  const hip = new THREE.Group();
  hip.position.set(side * 0.28, -0.41, -0.02);

  // Hip socket ball joint
  const hipBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.115, 20, 16),
    jointMetal,
  );
  hip.add(hipBall);

  // Upper thigh strut angled slightly outward
  const thigh = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.25, 0.16),
    darkMetal,
  );
  thigh.position.set(side * 0.045, -0.11, -0.01);
  thigh.rotation.z = side * 0.12;
  hip.add(thigh);

  // Side accent bolt on thigh
  const bolt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.16, 16),
    jointMetal,
  );
  bolt.rotation.z = Math.PI / 2;
  bolt.position.set(side * 0.045, -0.1, -0.01);
  hip.add(bolt);

  // Knee pivot
  const knee = new THREE.Group();
  knee.position.set(side * 0.06, -0.22, -0.02);
  hip.add(knee);

  const kneeDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.075, 0.15, 16),
    jointMetal,
  );
  kneeDrum.rotation.z = Math.PI / 2;
  knee.add(kneeDrum);

  const kneeRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.056, 0.008, 10, 20),
    trimMat,
  );
  kneeRing.rotation.y = Math.PI / 2;
  kneeRing.position.x = side * 0.076;
  knee.add(kneeRing);

  // Short angled shin
  const shin = new THREE.Mesh(
    new THREE.BoxGeometry(0.125, 0.16, 0.14),
    darkMetal,
  );
  shin.position.set(0, -0.08, 0.02);
  knee.add(shin);

  // Ankle + sculpted wedge foot pad
  const ankle = new THREE.Group();
  ankle.position.set(0, -0.16, 0.04);
  knee.add(ankle);

  // Sculpted chunky boot shape extruded horizontally
  const footShape = new THREE.Shape();
  footShape.moveTo(-0.15, 0);
  footShape.lineTo(0.24, 0);
  footShape.quadraticCurveTo(0.27, 0.06, 0.19, 0.12);
  footShape.lineTo(-0.04, 0.17);
  footShape.quadraticCurveTo(-0.15, 0.13, -0.15, 0.05);
  footShape.closePath();

  const footGeo = new THREE.ExtrudeGeometry(footShape, {
    depth: 0.18,
    bevelEnabled: true,
    bevelThickness: 0.024,
    bevelSize: 0.02,
    bevelSegments: 3,
  });
  footGeo.center();
  // Rotate so profile faces +Z (forward)
  footGeo.rotateY(-Math.PI / 2);

  const foot = new THREE.Mesh(footGeo, darkMetal);
  foot.position.set(0, 0.01, 0.03);
  ankle.add(foot);

  // Rubberized sole pad
  const sole = new THREE.Mesh(
    new THREE.BoxGeometry(0.21, 0.032, 0.36),
    rubberMat,
  );
  sole.position.set(0, -0.075, 0.035);
  ankle.add(sole);

  // Under-foot soft plasma hover thruster plume (flares when hopping/hovering)
  const thrusterMat = new THREE.MeshBasicMaterial({
    map: thrusterTex,
    color: "#ff9a42",
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  // Soft rounded glowing exhaust plume (smoothly fades before tip, zero sharp spike)
  const thruster = new THREE.Mesh(
    new THREE.CylinderGeometry(0.092, 0.028, 0.34, 16, 1, true),
    thrusterMat,
  );
  thruster.position.set(0, -0.25, 0.03);
  ankle.add(thruster);

  return { hip, knee, ankle, thruster, thrusterMat };
}

/**
 * Construct the complete articulated 3D PBR NOD companion robot.
 */
export function buildNodRig(): NodRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  body.position.y = 0.08;
  root.add(body);

  const grainTex = createMetalGrainTexture();
  const eyeTex = createEyeLensTexture();
  const shadowTex = createShadowTexture();
  const thrusterTex = createThrusterTexture();
  const scannerTex = createScannerTexture();

  // Matte bead-blasted dark basalt chassis (reads warmly against #0b0b0c obsidian)
  const shellMat = new THREE.MeshStandardMaterial({
    color: "#4a453f",
    roughness: 0.5,
    metalness: 0.48,
    bumpMap: grainTex,
    bumpScale: 0.014,
    roughnessMap: grainTex,
  });

  // Slightly darker machined steel for bevels, knees, and inner drums
  const jointMat = new THREE.MeshStandardMaterial({
    color: "#232120",
    roughness: 0.38,
    metalness: 0.72,
  });

  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: "#151415",
    roughness: 0.58,
    metalness: 0.35,
  });

  // Signature tungsten-orange emissive accents
  const trimMat = new THREE.MeshStandardMaterial({
    color: "#ff7a22",
    emissive: "#ff5a1f",
    emissiveIntensity: 1.5,
    roughness: 0.25,
    metalness: 0.2,
  });

  // 1. Main spherical egg-pod chassis
  const hullGeo = new THREE.SphereGeometry(0.62, 48, 36);
  hullGeo.scale(0.96, 0.94, 1.03);
  const hull = new THREE.Mesh(hullGeo, shellMat);
  body.add(hull);

  // Subtle curved outer armor plate band (gives NOD's distinct seam silhouette)
  const seamBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.595, 0.018, 12, 48),
    darkTrimMat,
  );
  seamBand.rotation.x = 0.58;
  seamBand.position.set(0, 0.02, -0.02);
  seamBand.scale.set(0.99, 1.02, 1);
  body.add(seamBand);

  // Secondary lower chin seam line
  const chinSeam = new THREE.Mesh(
    new THREE.TorusGeometry(0.56, 0.011, 10, 40),
    darkTrimMat,
  );
  chinSeam.rotation.y = Math.PI / 2;
  chinSeam.scale.set(1.06, 0.96, 1);
  chinSeam.position.set(0, -0.08, 0);
  body.add(chinSeam);

  // Dorsal sculpted rear backpack fairing (gives unmistakable 3/4 depth)
  const dorsalGeo = new THREE.SphereGeometry(0.5, 32, 24);
  dorsalGeo.scale(0.84, 0.72, 0.7);
  const dorsal = new THREE.Mesh(dorsalGeo, shellMat);
  dorsal.position.set(0, 0.06, -0.34);
  body.add(dorsal);

  // Tiny recessed amber flank vents (left & right)
  for (const side of [-1, 1] as const) {
    const vent = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.024, 0.14),
      trimMat,
    );
    vent.position.set(side * 0.54, 0.12, -0.2);
    vent.rotation.y = side * -0.26;
    body.add(vent);

    // Side ear / gimbal drums with glowing hairline orange ring
    const earOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.27, 0.14, 32),
      shellMat,
    );
    earOuter.rotation.z = Math.PI / 2;
    earOuter.position.set(side * 0.535, -0.06, -0.14);
    body.add(earOuter);

    const earRecess = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.16, 28),
      jointMat,
    );
    earRecess.rotation.z = Math.PI / 2;
    earRecess.position.set(side * 0.545, -0.06, -0.14);
    body.add(earRecess);

    const earGlowRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.135, 0.011, 10, 32),
      trimMat,
    );
    earGlowRing.rotation.y = Math.PI / 2;
    earGlowRing.position.set(side * 0.625, -0.06, -0.14);
    body.add(earGlowRing);
  }

  // 2. Deep recessed optical eye assembly on +Z
  const eyeMount = new THREE.Group();
  eyeMount.position.set(0, 0.08, 0.52);
  eyeMount.rotation.x = -0.12;
  body.add(eyeMount);

  // Machined bezel collar via LatheGeometry
  const bezelPts = [
    new THREE.Vector2(0.28, -0.08),
    new THREE.Vector2(0.32, -0.04),
    new THREE.Vector2(0.355, 0.04),
    new THREE.Vector2(0.365, 0.11),
    new THREE.Vector2(0.34, 0.155),
    new THREE.Vector2(0.295, 0.15),
    new THREE.Vector2(0.272, 0.07),
    new THREE.Vector2(0.265, -0.04),
  ];
  const bezelGeo = new THREE.LatheGeometry(bezelPts, 40);
  bezelGeo.rotateX(Math.PI / 2);
  const bezel = new THREE.Mesh(bezelGeo, jointMat);
  eyeMount.add(bezel);

  // Outer raised protective ring in matte shell finish
  const eyeHood = new THREE.Mesh(
    new THREE.TorusGeometry(0.35, 0.026, 14, 44),
    shellMat,
  );
  eyeHood.position.z = 0.09;
  eyeMount.add(eyeHood);

  // Glowing inner iris disc (always crystal clear & tracks cursor subtly)
  const eyeGlowMat = new THREE.MeshBasicMaterial({
    map: eyeTex,
    color: new THREE.Color(1, 1, 1),
  });
  const eyeIris = new THREE.Mesh(new THREE.CircleGeometry(0.285, 44), eyeGlowMat);
  eyeIris.position.z = 0.088;
  eyeMount.add(eyeIris);

  // Clean flat circular shutter eyelids that slide in via scaleY (never occlude when open)
  const lidMat = new THREE.MeshStandardMaterial({
    color: "#1e1b1a",
    roughness: 0.5,
    metalness: 0.46,
  });
  const lidTopGeo = new THREE.PlaneGeometry(0.6, 0.31);
  lidTopGeo.translate(0, -0.155, 0); // anchor pivot at top edge
  const lidTop = new THREE.Mesh(lidTopGeo, lidMat);
  lidTop.position.set(0, 0.29, 0.105);
  lidTop.scale.y = 0.001;
  eyeMount.add(lidTop);

  const lidBottomGeo = new THREE.PlaneGeometry(0.6, 0.31);
  lidBottomGeo.translate(0, 0.155, 0); // anchor pivot at bottom edge
  const lidBottom = new THREE.Mesh(lidBottomGeo, lidMat);
  lidBottom.position.set(0, -0.29, 0.105);
  lidBottom.scale.y = 0.001;
  eyeMount.add(lidBottom);

  // Subtle dark circular mask ring in front of rectangular lids so blinks stay round
  const lidMask = new THREE.Mesh(
    new THREE.RingGeometry(0.275, 0.39, 44),
    jointMat,
  );
  lidMask.position.z = 0.112;
  eyeMount.add(lidMask);

  // Curved reflective front optical glass dome (crisp rim sheen without greying the dark pupil)
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: "#ffd9b5",
    transparent: true,
    opacity: 0.035,
    roughness: 0.08,
    metalness: 0.05,
    clearcoat: 0.45,
    clearcoatRoughness: 0.08,
    depthWrite: false,
  });
  const glassDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.285, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.45),
    glassMat,
  );
  glassDome.rotation.x = Math.PI / 2;
  glassDome.scale.set(1, 0.24, 1);
  glassDome.position.z = 0.095;
  eyeMount.add(glassDome);

  // Rare volumetric tungsten-amber optical scanner beam (toggled by NodMascot)
  const scannerGroup = new THREE.Group();
  scannerGroup.position.z = 0.11;
  scannerGroup.visible = false;
  eyeMount.add(scannerGroup);

  const scannerConeMat = new THREE.MeshBasicMaterial({
    map: scannerTex,
    color: "#ff8c3a",
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const scannerConeGeo = new THREE.CylinderGeometry(0.18, 0.64, 1.22, 32, 1, true);
  // Orient cylinder so narrow mouth sits at z=0 and flares smoothly outward along +Z
  scannerConeGeo.rotateX(-Math.PI / 2);
  scannerConeGeo.translate(0, 0, 0.61);
  const scannerCone = new THREE.Mesh(scannerConeGeo, scannerConeMat);
  scannerGroup.add(scannerCone);

  const scannerRingMat = new THREE.MeshBasicMaterial({
    color: "#ffcf86",
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const scannerRing = new THREE.Mesh(
    new THREE.TorusGeometry(1, 0.017, 10, 40),
    scannerRingMat,
  );
  scannerGroup.add(scannerRing);

  // 3. Spring-damped flexible antenna + glowing amber beacon tip
  const antennaPivot = new THREE.Group();
  antennaPivot.position.set(0, 0.54, -0.14);
  body.add(antennaPivot);

  const antennaBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.088, 0.09, 18),
    jointMat,
  );
  antennaBase.position.y = 0.02;
  antennaPivot.add(antennaBase);

  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.04, 0),
    new THREE.Vector3(0, 0.22, -0.06),
    new THREE.Vector3(0, 0.42, -0.18),
  ]);
  const stem = new THREE.Mesh(
    new THREE.TubeGeometry(stemCurve, 18, 0.021, 10, false),
    jointMat,
  );
  antennaPivot.add(stem);

  // Cylindrical beacon lamp head at top of antenna
  const lampHead = new THREE.Group();
  lampHead.position.set(0, 0.45, -0.2);
  lampHead.rotation.x = 0.35;
  antennaPivot.add(lampHead);

  const lampHousing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.088, 0.068, 0.13, 20),
    shellMat,
  );
  lampHousing.rotation.x = Math.PI / 2;
  lampHead.add(lampHousing);

  const beaconMat = new THREE.MeshStandardMaterial({
    color: "#ffb454",
    emissive: "#ff6e14",
    emissiveIntensity: 2.2,
    roughness: 0.15,
    metalness: 0.1,
  });
  const beaconOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.072, 20, 16),
    beaconMat,
  );
  beaconOrb.position.z = 0.045;
  lampHead.add(beaconOrb);

  // Local warm point light on beacon that gently bathes NOD's curved matte head
  const beaconLight = new THREE.PointLight("#ff7824", 1.2, 2.2, 2);
  beaconLight.position.set(0, 0.52, -0.1);
  antennaPivot.add(beaconLight);

  // 4. Articulated legs
  const leftLeg = buildLeg(-1, shellMat, jointMat, darkTrimMat, trimMat, thrusterTex);
  const rightLeg = buildLeg(1, shellMat, jointMat, darkTrimMat, trimMat, thrusterTex);
  root.add(leftLeg.hip, rightLeg.hip);

  // 5. Soft ground shadow disc (shrinks & fades automatically when hopping/hovering)
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
  });
  const shadowMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.72), shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.set(0, -0.88, 0.02);
  root.add(shadowMesh);

  const dispose = () => {
    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });
    grainTex.dispose();
    eyeTex.dispose();
    shadowTex.dispose();
    thrusterTex.dispose();
    scannerTex.dispose();
  };

  return {
    root,
    body,
    eyeIris,
    eyeGlowMat,
    lidTop,
    lidBottom,
    antennaPivot,
    beaconMat,
    beaconLight,
    trimMat,
    leftLeg,
    rightLeg,
    shadowMesh,
    shadowMat,
    scannerGroup,
    scannerConeMat,
    scannerRing,
    scannerRingMat,
    dispose,
  };
}
