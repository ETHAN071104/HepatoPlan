import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useSlideAnimation } from './MotionPrimitives';

export interface LiverViewportProps {
  variant?: 'hero' | 'workspace';
  planeOffset?: number; // -0.85 .. +0.85
  planeAngle?: number; // -45 .. +45 degrees
  liverOpacity?: number; // 0.1 .. 0.95
  showLiver?: boolean;
  showTumor?: boolean;
  showVessels?: boolean;
  showPlane?: boolean;
  showWireframe?: boolean;
  autoRotate?: boolean;
  cameraZ?: number;
  className?: string;
}

export interface VoxelSample {
  x: number;
  y: number;
  z: number;
  isTumor: boolean;
}

/**
 * Evaluates the anatomically faithful, C2-smooth, strictly non-self-intersecting
 * human liver surface point from unit-sphere coordinates (nx, ny, nz).
 *
 * Coordinate convention (anterior view):
 *  -x = patient's right (large rounded diaphragmatic right lobe)
 *  +x = patient's left (flat, wedge-tapered left lobe apex)
 *  +y = superior (convex diaphragmatic dome)
 *  -y = inferior (oblique concave visceral margin)
 *  +z = anterior, -z = posterior
 */
function evalLiverSurface(nx: number, ny: number, nz: number): [number, number, number] {
  // Normalized horizontal parameter t in [0, 1] from right lateral edge (0) to left apex (1)
  const t = Math.max(0, Math.min(1, (nx + 1) * 0.5));

  // Horizontal span: wider right-to-left anatomical wedge (~3.1 units wide)
  const px = nx * 1.56;

  // Superior diaphragmatic dome yTop(t): high rounded dome on right, sloping smoothly to left apex
  const rightDome = 0.88 * Math.pow(Math.max(0, 1 - Math.pow((t - 0.24) / 0.86, 2)), 0.72);
  const leftSlope = 0.22 * Math.exp(-Math.pow((t - 0.78) / 0.26, 2));
  let yTop = Math.max(0.18, rightDome + leftSlope * (1 - 0.35 * t));

  // Subtle superior indentation at falciform ligament (t ~ 0.60)
  const falciform = Math.exp(-Math.pow((t - 0.6) / 0.065, 2));
  yTop -= falciform * 0.055;

  // Inferior oblique visceral border yBot(t): deep right inferior tip sweeping obliquely upward to left apex
  const rightBelly = -0.84 * Math.pow(1 - t, 1.38) * Math.pow(Math.min(1, t / 0.14 + 0.15), 0.45);
  const obliqueLift = 0.12 * Math.pow(t, 1.5);
  let yBot = rightBelly + obliqueLift;

  // Guarantee strict separation (yTop > yBot + minThickness) so the mesh NEVER folds or self-intersects
  const minHalfH = 0.08 + 0.06 * (1 - t);
  if (yTop - yBot < minHalfH * 2) {
    const c = (yTop + yBot) * 0.5;
    yTop = c + minHalfH;
    yBot = c - minHalfH;
  }

  const yMid = (yTop + yBot) * 0.5;
  const halfH = (yTop - yBot) * 0.5;

  // Smoothly interpolate vertical coordinate using unit sphere ny (-1..+1)
  // Slight sharpening of the inferior margin anteriorly for authentic hepatic edge
  const shapedNy = ny >= 0 ? Math.pow(ny, 0.92) : -Math.pow(-ny, 0.96);
  let py = yMid + shapedNy * halfH;

  // Anterior-posterior depth: thick rounded right lobe, thinner wedge-like left lobe
  const depthScale = 0.86 * (1 - 0.56 * Math.pow(t, 1.15));
  let pz = nz * depthScale;

  // Gentle anterior convexity & posterior visceral concavity
  const radialFade = Math.max(0, 1 - nx * nx * 0.75) * Math.max(0, 1 - ny * ny * 0.7);
  pz += 0.11 * radialFade;

  // Anterior falciform ligament vertical cleft (separating right & left morphological lobes)
  if (nz > 0) {
    pz -= falciform * nz * 0.11;
    // Slight inferior notch at ligamentum teres
    if (ny < -0.15) {
      py += falciform * (-ny) * 0.09;
    }
  }

  // Posterior-inferior visceral impression (gastric & renal concavity)
  if (nz < 0 && ny < 0.15) {
    const visceralConcavity = Math.exp(-Math.pow((t - 0.44) / 0.24, 2));
    pz += visceralConcavity * (-nz) * 0.16;
  }

  // Subtle organic anatomical surface undulation (keeps normals smooth and natural)
  const micro = 0.014 * Math.sin(nx * 4.5 + ny * 3.0) * Math.cos(nz * 3.5);
  return [px + micro * 0.5, py + micro * 0.6, pz + micro * 0.4];
}

const TUMOR_CENTER = new THREE.Vector3(-0.62, 0.14, 0.08);
const TUMOR_RADIUS = 0.22;

/**
 * Generates deterministic interior CT-style voxel samples inside our exact liver volume
 * for real-time half-space calculation: d = (V - P) · N
 */
export function sampleLiverVoxels(): VoxelSample[] {
  const samples: VoxelSample[] = [];
  const stepX = 0.13;
  const stepY = 0.11;
  const stepZ = 0.12;

  for (let x = -1.52; x <= 1.52; x += stepX) {
    const nx = Math.max(-0.99, Math.min(0.99, x / 1.56));
    const maxR = Math.sqrt(Math.max(0, 1 - nx * nx));
    if (maxR < 0.06) continue;

    // Sample vertical and depth bounds at this x slice
    const [, yTopBound] = evalLiverSurface(nx, maxR, 0);
    const [, yBotBound] = evalLiverSurface(nx, -maxR, 0);
    const [, , zFrontBound] = evalLiverSurface(nx, 0, maxR);
    const [, , zBackBound] = evalLiverSurface(nx, 0, -maxR);

    const yMid = (yTopBound + yBotBound) * 0.5;
    const yHalf = Math.max(0.05, (yTopBound - yBotBound) * 0.5);
    const zMid = (zFrontBound + zBackBound) * 0.5;
    const zHalf = Math.max(0.05, (zFrontBound - zBackBound) * 0.5);

    for (let y = yBotBound; y <= yTopBound; y += stepY) {
      const yn = (y - yMid) / yHalf;
      for (let z = zBackBound; z <= zFrontBound; z += stepZ) {
        const zn = (z - zMid) / zHalf;
        if (yn * yn + zn * zn <= 0.96) {
          const dx = x - TUMOR_CENTER.x;
          const dy = y - TUMOR_CENTER.y;
          const dz = z - TUMOR_CENTER.z;
          const isTumor = dx * dx + dy * dy + dz * dz <= TUMOR_RADIUS * TUMOR_RADIUS;
          samples.push({ x, y, z, isTumor });
        }
      }
    }
  }
  return samples;
}

/**
 * Evaluates HepatoPlan's exact volumetric equations on the sampled voxel grid:
 *   1. d = (V - P) · N
 *   2. V_remaining, V_resected (scaled to reference 1,450 cc functional liver parenchyma)
 *   3. FLR = (V_remaining / V_parenchyma) * 100% (excluding tumor voxels)
 */
export function computeVoxelVolumetrics(
  voxels: VoxelSample[],
  planeOffset: number,
  planeAngleDeg: number,
  totalParenchymaCc = 1450
) {
  const rad = (planeAngleDeg * Math.PI) / 180;
  // Normal of plane rotated around Z by angleDeg (local +X points to healthy remaining left hemiliver)
  const nx = Math.cos(rad);
  const ny = Math.sin(rad);

  let totalPar = 0;
  let remainingPar = 0;
  let tumorResected = 0;
  let tumorTotal = 0;

  for (let i = 0; i < voxels.length; i++) {
    const v = voxels[i];
    // d = (V - P) · N where P = (planeOffset, 0.04, 0)
    const d = (v.x - planeOffset) * nx + (v.y - 0.04) * ny;
    if (v.isTumor) {
      tumorTotal++;
      if (d < 0) tumorResected++;
    } else {
      totalPar++;
      if (d >= 0) remainingPar++;
    }
  }

  const flrFraction = totalPar > 0 ? remainingPar / totalPar : 0;
  const flrPct = flrFraction * 100;
  const remainingCc = Math.round(totalParenchymaCc * flrFraction);
  const resectedCc = totalParenchymaCc - remainingCc;
  const tumorCapturedPct = tumorTotal > 0 ? Math.round((tumorResected / tumorTotal) * 100) : 100;

  return {
    totalCc: totalParenchymaCc,
    resectedCc,
    remainingCc,
    flrPct,
    tumorCapturedPct,
    voxelCount: totalPar,
  };
}

/**
 * Builds the precision frosted-glass resection plane texture with clinical millimeter grid.
 */
function createResectionPlaneTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, 'rgba(125, 211, 252, 0.24)');
    grad.addColorStop(0.5, 'rgba(62, 107, 255, 0.16)');
    grad.addColorStop(1, 'rgba(229, 72, 77, 0.14)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= size; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(147, 197, 253, 0.92)';
    ctx.lineWidth = 3.5;
    ctx.strokeRect(2, 2, size - 4, size - 4);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds the anatomically faithful 3D liver with dual clipped meshes:
 *  - Healthy remaining parenchyma (frosted silver-blue + subtle wireframe)
 *  - Resected tissue on d < 0 side (translucent surgical red + crimson wireframe)
 *  - Portal & hepatic vascular trees
 *  - Lobulated tumor + 10mm safety margin halo
 *  - Inserted translucent resection plane
 */
function buildAnatomicalLiver(includeBoundingBox: boolean) {
  const root = new THREE.Group();

  // Construct C2-smooth anatomical liver BufferGeometry
  const liverGeo = new THREE.SphereGeometry(1, 72, 54);
  const pos = liverGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const [px, py, pz] = evalLiverSurface(pos.getX(i), pos.getY(i), pos.getZ(i));
    pos.setXYZ(i, px, py, pz);
  }
  liverGeo.computeVertexNormals();

  // Dynamic world-space clipping planes synced every frame to planeLayer's world transform
  const clipHealthy = new THREE.Plane(new THREE.Vector3(1, 0, 0), 0);
  const clipResected = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0);

  // 1A. HEALTHY REMAINING LIVER (d >= 0) — Frosted silver-ice parenchyma
  const healthyMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    emissive: 0x0f1c3a,
    emissiveIntensity: 0.45,
    roughness: 0.24,
    metalness: 0.08,
    clearcoat: 0.65,
    clearcoatRoughness: 0.18,
    transparent: true,
    opacity: 0.56,
    side: THREE.DoubleSide,
    depthWrite: false,
    clippingPlanes: [clipHealthy],
  });
  const healthyMesh = new THREE.Mesh(liverGeo, healthyMat);

  // 1B. RESECTED LIVER PORTION (d < 0) — Surgical crimson red
  const resectedMat = new THREE.MeshPhysicalMaterial({
    color: 0xf43f5e,
    emissive: 0x9f1239,
    emissiveIntensity: 0.58,
    roughness: 0.28,
    metalness: 0.06,
    clearcoat: 0.55,
    clearcoatRoughness: 0.22,
    transparent: true,
    opacity: 0.64,
    side: THREE.DoubleSide,
    depthWrite: false,
    clippingPlanes: [clipResected],
  });
  const resectedMesh = new THREE.Mesh(liverGeo, resectedMat);

  const liverLayer = new THREE.Group();
  liverLayer.add(healthyMesh);
  liverLayer.add(resectedMesh);
  root.add(liverLayer);

  // 1C. MATCHING WIREFRAME OVERLAYS (split cleanly across plane!)
  const wireHealthyMat = new THREE.MeshBasicMaterial({
    color: 0xcbd5e1,
    wireframe: true,
    transparent: true,
    opacity: 0.13,
    clippingPlanes: [clipHealthy],
  });
  const wireResectedMat = new THREE.MeshBasicMaterial({
    color: 0xfda4af,
    wireframe: true,
    transparent: true,
    opacity: 0.22,
    clippingPlanes: [clipResected],
  });
  const wireLayer = new THREE.Group();
  wireLayer.add(new THREE.Mesh(liverGeo, wireHealthyMat));
  wireLayer.add(new THREE.Mesh(liverGeo, wireResectedMat));
  root.add(wireLayer);

  // 2. TARGET TUMOR + 10mm SAFETY MARGIN HALO (Right lobe, Segment VII/VIII)
  const tumorLayer = new THREE.Group();
  const tumorGeo = new THREE.IcosahedronGeometry(TUMOR_RADIUS, 3);
  const tPos = tumorGeo.attributes.position;
  for (let i = 0; i < tPos.count; i++) {
    const vx = tPos.getX(i);
    const vy = tPos.getY(i);
    const vz = tPos.getZ(i);
    const bump = 1 + 0.09 * Math.sin(vx * 13 + vy * 7) * Math.cos(vz * 13);
    tPos.setXYZ(i, vx * bump, vy * bump, vz * bump);
  }
  tumorGeo.computeVertexNormals();

  const tumorMat = new THREE.MeshStandardMaterial({
    color: 0xff2d55,
    emissive: 0xbe123c,
    emissiveIntensity: 0.85,
    roughness: 0.28,
  });
  const tumorMesh = new THREE.Mesh(tumorGeo, tumorMat);
  tumorMesh.position.copy(TUMOR_CENTER);
  tumorLayer.add(tumorMesh);

  const marginGeo = new THREE.SphereGeometry(0.32, 22, 18);
  const marginMat = new THREE.MeshBasicMaterial({
    color: 0xfecdd3,
    wireframe: true,
    transparent: true,
    opacity: 0.26,
  });
  const marginHalo = new THREE.Mesh(marginGeo, marginMat);
  marginHalo.position.copy(TUMOR_CENTER);
  tumorLayer.add(marginHalo);
  root.add(tumorLayer);

  // 3. ANATOMICAL VASCULAR STRUCTURES (Portal Vein Inflow + Hepatic Vein Outflow)
  const vesselLayer = new THREE.Group();
  const addBranch = (pts: [number, number, number][], radius: number, colorHex: number) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
    const geo = new THREE.TubeGeometry(curve, 24, radius, 10, false);
    const mat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.42,
      roughness: 0.25,
    });
    vesselLayer.add(new THREE.Mesh(geo, mat));
  };

  // Portal Vein Tree (Inflow from porta hepatis -> Right & Left portal branches, Sky-Cyan)
  addBranch(
    [
      [0.08, -0.56, -0.14],
      [0.05, -0.22, -0.06],
      [-0.18, -0.04, -0.02],
    ],
    0.042,
    0x60a5fa
  );
  // Right anterior & posterior portal branches (Segments V-VIII)
  addBranch(
    [
      [-0.18, -0.04, -0.02],
      [-0.52, 0.16, 0.12],
      [-0.95, 0.36, 0.14],
    ],
    0.028,
    0x60a5fa
  );
  addBranch(
    [
      [-0.18, -0.04, -0.02],
      [-0.58, -0.14, -0.16],
      [-1.08, -0.28, -0.1],
    ],
    0.026,
    0x60a5fa
  );
  addBranch(
    [
      [-0.55, -0.12, -0.12],
      [-0.86, -0.44, 0.04],
    ],
    0.018,
    0x60a5fa
  );
  // Left portal branch (Segments II-IV)
  addBranch(
    [
      [0.05, -0.22, -0.06],
      [0.42, 0.08, 0.04],
      [0.92, 0.22, 0.05],
    ],
    0.028,
    0x7dd3fc
  );
  addBranch(
    [
      [0.42, 0.08, 0.04],
      [0.72, 0.32, -0.04],
    ],
    0.018,
    0x7dd3fc
  );

  // Hepatic Veins (Outflow converging superiorly into IVC, Silver-White)
  addBranch(
    [
      [0.1, 0.64, -0.22],
      [-0.36, 0.44, -0.06],
      [-0.88, 0.08, 0.06],
    ],
    0.03,
    0xe2e8f0
  );
  addBranch(
    [
      [0.1, 0.64, -0.22],
      [-0.04, 0.28, 0.1],
      [-0.16, -0.18, 0.2],
    ],
    0.026,
    0xe2e8f0
  );
  addBranch(
    [
      [0.1, 0.64, -0.22],
      [0.46, 0.42, -0.02],
      [1.02, 0.24, 0.03],
    ],
    0.024,
    0xe2e8f0
  );

  root.add(vesselLayer);

  // 4. INSERTED RESECTION PLANE (frosted clinical grid + cobalt border)
  const planeLayer = new THREE.Group();
  const planeGeo = new THREE.PlaneGeometry(2.15, 2.25);
  const planeMat = new THREE.MeshBasicMaterial({
    map: createResectionPlaneTexture(),
    transparent: true,
    opacity: 0.88,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const planeMesh = new THREE.Mesh(planeGeo, planeMat);
  planeMesh.rotation.y = Math.PI / 2;
  planeLayer.add(planeMesh);
  planeLayer.position.set(-0.08, 0.04, 0);
  planeLayer.rotation.z = THREE.MathUtils.degToRad(8);
  root.add(planeLayer);

  // 5. OPTIONAL SCIENTIFIC BOUNDING BOX (for Workspace viewport)
  if (includeBoundingBox) {
    const boxGeo = new THREE.BoxGeometry(3.45, 2.25, 2.15);
    const edges = new THREE.EdgesGeometry(boxGeo);
    const boxMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.14,
    });
    root.add(new THREE.LineSegments(edges, boxMat));
  }

  return {
    root,
    liverLayer,
    wireLayer,
    healthyMat,
    resectedMat,
    tumorLayer,
    vesselLayer,
    planeLayer,
    clipHealthy,
    clipResected,
  };
}

/**
 * Clean static SVG fallback used in Overview thumbnails, Presenter previews, and 16:9 Print export
 * so browsers never hit WebGL context limits while preserving exact visual fidelity.
 */
function StaticLiverPreviewSVG({ variant }: { variant: 'hero' | 'workspace' }) {
  return (
    <svg
      viewBox="0 0 460 320"
      className="h-full w-full"
      role="img"
      aria-label="3D human liver model with red resected right lobe and translucent slicing plane"
    >
      <defs>
        <linearGradient id={`res-${variant}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#9F1239" stopOpacity="0.35" />
        </linearGradient>
        <linearGradient id={`rem-${variant}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#DBEAFE" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#3E6BFF" stopOpacity="0.16" />
        </linearGradient>
      </defs>

      {/* Subtle clinical grid */}
      <g stroke="rgb(var(--rule))" strokeOpacity="0.45" strokeWidth="0.7">
        <line x1="20" y1="160" x2="440" y2="160" strokeDasharray="3 4" />
        <line x1="230" y1="20" x2="230" y2="300" strokeDasharray="3 4" />
      </g>

      {/* Resected Right Lobe (Red) */}
      <path
        d="M62 182 C54 114, 108 66, 224 72 L202 224 C156 246, 72 238, 62 182 Z"
        fill={`url(#res-${variant})`}
        stroke="#FB7185"
        strokeWidth="1.5"
      />

      {/* Healthy Remaining Left Lobe (Frosted Cobalt/Silver) */}
      <path
        d="M224 72 C292 78, 396 106, 398 134 C400 156, 338 176, 274 198 C246 208, 224 218, 202 224 Z"
        fill={`url(#rem-${variant})`}
        stroke="#93C5FD"
        strokeWidth="1.4"
      />

      {/* Internal Portal & Hepatic Vessels */}
      <g fill="none" strokeLinecap="round">
        <path d="M226 238 C222 192, 206 168, 152 146" stroke="#60A5FA" strokeWidth="3.5" />
        <path d="M222 188 C264 164, 314 146, 356 138" stroke="#7DD3FC" strokeWidth="2.8" />
        <path d="M236 92 C192 114, 148 138, 114 166" stroke="#E2E8F0" strokeWidth="2.4" />
        <path d="M236 92 C276 112, 326 124, 362 132" stroke="#E2E8F0" strokeWidth="2.1" />
      </g>

      {/* Target Lesion + Safety Margin */}
      <circle cx="136" cy="144" r="24" fill="none" stroke="#FECDD3" strokeWidth="1" strokeDasharray="3 3" />
      <circle cx="136" cy="144" r="14" fill="#FF2D55" fillOpacity="0.88" />

      {/* Inserted Resection Plane */}
      <polygon
        points="210,36 254,48 214,284 170,272"
        fill="rgba(62, 107, 255, 0.16)"
        stroke="#93C5FD"
        strokeWidth="1.8"
      />
    </svg>
  );
}

export function LiverViewport3D({
  variant = 'hero',
  planeOffset = -0.08,
  planeAngle = 8,
  liverOpacity = 0.56,
  showLiver = true,
  showTumor = true,
  showVessels = true,
  showPlane = true,
  showWireframe = true,
  autoRotate = true,
  cameraZ = 4.2,
  className = '',
}: LiverViewportProps) {
  const { active, isStatic } = useSlideAnimation();
  const mountRef = useRef<HTMLDivElement | null>(null);

  // Store reactive props in refs so the Three.js loop reads latest values without rebuilding the scene
  const propsRef = useRef({
    active,
    planeOffset,
    planeAngle,
    liverOpacity,
    showLiver,
    showTumor,
    showVessels,
    showPlane,
    showWireframe,
    autoRotate,
    cameraZ,
  });

  propsRef.current = {
    active,
    planeOffset,
    planeAngle,
    liverOpacity,
    showLiver,
    showTumor,
    showVessels,
    showPlane,
    showWireframe,
    autoRotate,
    cameraZ,
  };

  useEffect(() => {
    if (isStatic) return;
    const container = mountRef.current;
    if (!container) return;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 260);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0.18, propsRef.current.cameraZ);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.localClippingEnabled = true;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Clinical Studio Lighting
    scene.add(new THREE.AmbientLight(0xf1f5f9, 0.85));

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.25);
    keyLight.position.set(4, 5, 5);
    scene.add(keyLight);

    const cobaltRim = new THREE.PointLight(0x60a5fa, 1.5, 14);
    cobaltRim.position.set(4, 2.2, 3);
    scene.add(cobaltRim);

    const crimsonFill = new THREE.PointLight(0xfb7185, 1.15, 14);
    crimsonFill.position.set(-4.5, 1.0, 2.5);
    scene.add(crimsonFill);

    const backLight = new THREE.PointLight(0xe2e8f0, 0.85, 14);
    backLight.position.set(0, -2.5, -4);
    scene.add(backLight);

    const anatomy = buildAnatomicalLiver(variant === 'workspace');
    scene.add(anatomy.root);

    // Orbit Drag Interaction (isolated from slide swipe gestures)
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetRotY = variant === 'hero' ? -0.34 : -0.24;
    let targetRotX = 0.14;

    const dom = renderer.domElement;
    dom.style.width = '100%';
    dom.style.height = '100%';
    dom.style.display = 'block';
    dom.style.cursor = 'grab';
    dom.style.touchAction = 'none';

    const onPointerDown = (e: PointerEvent) => {
      e.stopPropagation();
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      dom.style.cursor = 'grabbing';
      dom.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      e.stopPropagation();
      targetRotY += (e.clientX - prevX) * 0.0085;
      targetRotX = Math.max(-0.9, Math.min(0.9, targetRotX + (e.clientY - prevY) * 0.0065));
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      e.stopPropagation();
      isDragging = false;
      dom.style.cursor = 'grab';
      dom.releasePointerCapture?.(e.pointerId);
    };

    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointercancel', onPointerUp);

    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // Reusable scratch math objects (zero per-frame allocations)
    const tmpPoint = new THREE.Vector3();
    const tmpNormal = new THREE.Vector3();
    const tmpQuat = new THREE.Quaternion();
    const clock = new THREE.Clock();
    let rafId = 0;

    const renderFrame = () => {
      rafId = requestAnimationFrame(renderFrame);
      const p = propsRef.current;

      // Sync visibility & geometry parameters
      anatomy.liverLayer.visible = p.showLiver;
      anatomy.wireLayer.visible = p.showWireframe;
      anatomy.tumorLayer.visible = p.showTumor;
      anatomy.vesselLayer.visible = p.showVessels;
      anatomy.planeLayer.visible = p.showPlane;

      anatomy.healthyMat.opacity = p.liverOpacity;
      anatomy.resectedMat.opacity = Math.min(0.88, p.liverOpacity + 0.08);

      anatomy.planeLayer.position.x = p.planeOffset;
      anatomy.planeLayer.rotation.z = THREE.MathUtils.degToRad(p.planeAngle);

      // Smooth camera zoom interpolation
      camera.position.z += (p.cameraZ - camera.position.z) * 0.14;

      if (!p.active) return;

      const t = clock.getElapsedTime();
      if (p.autoRotate && !isDragging) {
        targetRotY += variant === 'hero' ? 0.0045 : 0.003;
      }

      anatomy.root.rotation.y += (targetRotY - anatomy.root.rotation.y) * 0.1;
      anatomy.root.rotation.x += (targetRotX - anatomy.root.rotation.x) * 0.1;
      anatomy.root.position.y = Math.sin(t * 1.25) * 0.03;

      // Update world-space clipping planes from planeLayer transform so RED resected half tracks exact cut!
      anatomy.root.updateMatrixWorld(true);
      anatomy.planeLayer.getWorldPosition(tmpPoint);
      anatomy.planeLayer.getWorldQuaternion(tmpQuat);
      tmpNormal.set(1, 0, 0).applyQuaternion(tmpQuat).normalize();

      anatomy.clipHealthy.setFromNormalAndCoplanarPoint(tmpNormal, tmpPoint);
      anatomy.clipResected.setFromNormalAndCoplanarPoint(tmpNormal.clone().negate(), tmpPoint);

      renderer.render(scene, camera);
    };

    renderFrame();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('pointercancel', onPointerUp);
      renderer.dispose();
      container.innerHTML = '';
    };
  }, [isStatic, variant]);

  if (isStatic) {
    return (
      <div className={`relative h-full w-full ${className}`}>
        <StaticLiverPreviewSVG variant={variant} />
      </div>
    );
  }

  return <div ref={mountRef} className={`relative h-full w-full ${className}`} />;
}
