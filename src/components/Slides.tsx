import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Box,
  Boxes,
  Calculator,
  Check,
  Copy,
  Database,
  Eye,
  FileText,
  Flag,
  LayoutGrid,
  RotateCcw,
  ScanLine,
  Scissors,
} from 'lucide-react';
import {
  COMPETITORS,
  DECK_CONFIG,
  FLR_SENSITIVITY_SERIES,
  MATH_FORMULAS,
  MVP_SPRINT_ALLOCATION,
  PLAN_FILTERS,
  RESECTION_PLANS,
  ROADMAP_PHASES,
} from '../data/deckData';
import {
  LiverViewport3D,
  computeVoxelVolumetrics,
  sampleLiverVoxels,
} from './LiverViewport3D';
import {
  CountUp,
  EASE_DRAW,
  EASE_OUT,
  Reveal,
  SlideShell,
  WindowDeco,
  useSlideAnimation,
} from './MotionPrimitives';

/* -------------------------------------------------------------------------- */
/* Slide 01 — Title (with Live Rotating Anatomical 3D Liver & Red Cut)        */
/* -------------------------------------------------------------------------- */
export function Slide01Title() {
  const { active, isStatic, runKey } = useSlideAnimation();
  const letters = DECK_CONFIG.company.split('');
  const squareDelay = 0.12 + letters.length * 0.03 + 0.4;

  return (
    <SlideShell
      background={<WindowDeco opacity={0.07} />}
      topSlot={<p className="eyebrow m-0">{DECK_CONFIG.eyebrowTitle}</p>}
      bottomSlot={
        <Reveal i={4} className="border-t border-rule pt-4">
          <div className="flex flex-col gap-3 @3xl:flex-row @3xl:items-center @3xl:justify-between">
            <p className="m-0 text-[13px] @3xl:text-[14px] text-muted">
              {DECK_CONFIG.audienceLine}
            </p>
            <dl className="m-0 flex flex-wrap items-center gap-x-8 gap-y-2 mono text-[12px] uppercase tracking-[0.1em]">
              {DECK_CONFIG.metaItems.map((item) => (
                <div key={item.label} className="flex items-center gap-2">
                  <dt className="text-faint">{item.label}</dt>
                  <dd className="m-0 text-paper">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>
      }
    >
      {/* Left Editorial Typography */}
      <div className="col-span-12 @3xl:col-span-6 flex flex-col justify-center">
        <h1
          className="m-0 font-display font-normal leading-[0.92] tracking-[-0.02em] text-paper select-none flex items-baseline flex-wrap"
          style={{ fontSize: 'clamp(56px, 8.2cqw, 148px)' }}
        >
          <span className="inline-flex items-baseline">
            {letters.map((char, idx) =>
              isStatic ? (
                <span key={idx} className="inline-block">
                  {char}
                </span>
              ) : (
                <motion.span
                  key={`${runKey}-${idx}`}
                  className="inline-block"
                  initial={{ y: 36, opacity: 0 }}
                  animate={active ? { y: 0, opacity: 1 } : { y: 36, opacity: 0 }}
                  transition={{
                    duration: 0.7,
                    ease: EASE_OUT,
                    delay: active ? 0.12 + idx * 0.03 : 0,
                  }}
                >
                  {char}
                </motion.span>
              )
            )}
          </span>
          {isStatic ? (
            <span
              className="inline-block bg-accent ml-[0.06em]"
              style={{ width: '0.26em', height: '0.26em' }}
              aria-hidden="true"
            />
          ) : (
            <motion.span
              key={`${runKey}-sq`}
              className="inline-block bg-accent ml-[0.06em]"
              style={{
                width: '0.26em',
                height: '0.26em',
                transformOrigin: '50% 100%',
              }}
              initial={{ scale: 0 }}
              animate={active ? { scale: 1 } : { scale: 0 }}
              transition={{
                duration: 0.45,
                ease: EASE_OUT,
                delay: active ? squareDelay : 0,
              }}
              aria-hidden="true"
            />
          )}
        </h1>

        <div className="my-6 @3xl:my-7 h-px overflow-hidden">
          {isStatic ? (
            <div className="h-px w-[120px] bg-rule" />
          ) : (
            <motion.div
              key={`${runKey}-rule`}
              className="h-px bg-rule"
              initial={{ width: 0 }}
              animate={active ? { width: 120 } : { width: 0 }}
              transition={{
                duration: 0.5,
                ease: EASE_OUT,
                delay: active ? 0.45 : 0,
              }}
            />
          )}
        </div>

        <Reveal i={3}>
          <p
            className="m-0 font-display italic text-paper/85 leading-[1.15] max-w-[20ch]"
            style={{ fontSize: 'clamp(22px, 2.4cqw, 42px)' }}
          >
            {DECK_CONFIG.tagline}
          </p>
        </Reveal>

        <Reveal i={4} className="mt-5 flex flex-wrap items-center gap-4 mono text-[11px] text-muted">
          <span className="inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-overtime" />
            Resected tissue (d &lt; 0)
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-accent" />
            Healthy FLR (d ≥ 0)
          </span>
        </Reveal>
      </div>

      {/* Right Interactive 3D Rotating Anatomical Liver with Red Resection Clip */}
      <Reveal i={2} className="col-span-12 @3xl:col-span-6 self-center mt-6 @3xl:mt-0">
        <div
          className="relative h-[280px] @3xl:h-[410px] w-full rounded-2xl border border-rule bg-raised/55 overflow-hidden"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        >
          {/* Medical HUD Corner Reticles */}
          <span className="pointer-events-none absolute top-3 left-3 h-4 w-4 border-t border-l border-paper/35 rounded-tl-[4px]" />
          <span className="pointer-events-none absolute top-3 right-3 h-4 w-4 border-t border-r border-paper/35 rounded-tr-[4px]" />
          <span className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b border-l border-paper/35 rounded-bl-[4px]" />
          <span className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b border-r border-paper/35 rounded-br-[4px]" />

          {/* Top-left anatomy label */}
          <div className="pointer-events-none absolute top-4 left-5 z-10">
            <div className="mono text-[10px] uppercase tracking-[0.12em] text-paper/90">
              Anatomical 3D Liver
            </div>
            <div className="mono text-[10px] text-faint">
              Portal &amp; hepatic vessels · Couinaud I–VIII
            </div>
          </div>

          {/* Top-right interactive badge */}
          <div className="pointer-events-none absolute top-4 right-5 z-10 rounded-full border border-rule bg-ink/80 px-2.5 py-1 mono text-[9px] uppercase tracking-[0.12em] text-muted">
            LIVE 3D · DRAG TO ORBIT
          </div>

          {/* Live Three.js Rotating Liver */}
          <LiverViewport3D
            variant="hero"
            planeOffset={-0.08}
            planeAngle={8}
            liverOpacity={0.58}
            autoRotate
            cameraZ={4.15}
          />

          {/* Bottom Callouts */}
          <div className="pointer-events-none absolute bottom-4 left-5 z-10">
            <div className="mono text-[10px] text-accent">Resection plane</div>
            <div className="mono text-[10px] text-faint">(V − P) · N = 0</div>
          </div>

          <div className="pointer-events-none absolute bottom-4 right-5 z-10 text-right">
            <div className="mono text-[10px] text-overtime">Resected right lobe</div>
            <div className="mono text-[10px] text-faint">Target lesion + 10mm margin</div>
          </div>
        </div>
      </Reveal>
    </SlideShell>
  );
}

/* -------------------------------------------------------------------------- */
/* Slide 02 — The Challenge (with 2D->3D & Plan A vs Plan B Visual Cards)     */
/* -------------------------------------------------------------------------- */
export function Slide02Problem() {
  return (
    <SlideShell
      num="02"
      eyebrow="THE CHALLENGE"
      footnote="Simulated resection comparison on a 1,450 cc reference liver case; ≥30% FLR clinical safety benchmark."
    >
      {/* Top Row: Editorial Headline + Compact Metric Strip */}
      <div className="col-span-12 @3xl:col-span-7 flex flex-col justify-center">
        <Reveal i={0}>
          <h2
            className="headline m-0 max-w-[20ch]"
            style={{ fontSize: 'clamp(32px, 4.1cqw, 64px)' }}
          >
            Surgeons plan 3D resections from 2D slices they{' '}
            <em className="italic text-accent">cannot measure</em>.
          </h2>
        </Reveal>
        <Reveal i={1} className="mt-3">
          <p className="body-copy m-0 max-w-[54ch] text-[14px] @3xl:text-[15px]">
            Mentally reconstructing hepatic vessels and tumor margins from flat CT
            slices makes pre-operative remnant volume estimation opaque—leaving
            patients exposed to post-hepatectomy liver failure when FLR drops below 30%.
          </p>
        </Reveal>
      </div>

      <div className="col-span-12 @3xl:col-span-5 self-center mt-5 @3xl:mt-0">
        <div className="grid grid-cols-3 gap-4 border-t border-b border-rule py-4">
          <Reveal i={1}>
            <div
              className="font-display text-paper leading-none"
              style={{ fontSize: 'clamp(28px, 3.2cqw, 48px)' }}
            >
              <CountUp value="30%" duration={1.1} delay={0.2} />
            </div>
            <div className="mt-1.5 mono text-[10px] uppercase tracking-[0.08em] text-muted leading-snug">
              Safe FLR floor
            </div>
          </Reveal>

          <Reveal i={2} className="border-l border-rule pl-4">
            <div
              className="font-display text-paper leading-none"
              style={{ fontSize: 'clamp(28px, 3.2cqw, 48px)' }}
            >
              <CountUp value="240+" duration={1.0} delay={0.35} />
            </div>
            <div className="mt-1.5 mono text-[10px] uppercase tracking-[0.08em] text-muted leading-snug">
              2D CT slices
            </div>
          </Reveal>

          <Reveal i={3} className="border-l border-rule pl-4">
            <div
              className="font-display text-overtime leading-none"
              style={{ fontSize: 'clamp(28px, 3.2cqw, 48px)' }}
            >
              <CountUp value="21.5%" duration={1.0} delay={0.5} />
            </div>
            <div className="mt-1.5 mono text-[10px] uppercase tracking-[0.08em] text-muted leading-snug">
              Unsafe cut FLR
            </div>
          </Reveal>
        </div>
      </div>

      {/* Bottom Row: Two Crisp Visual Comparison Diagrams (Image 2 Concept) */}
      <div className="col-span-12 mt-5 @3xl:mt-6 grid grid-cols-1 @3xl:grid-cols-2 gap-5">
        {/* Card 1: From 2D Imaging to 3D Anatomy */}
        <Reveal i={3} className="rounded-xl border border-rule bg-raised/85 p-4 @3xl:p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-2">
            <h3 className="m-0 text-[15px] @3xl:text-[16px] font-medium text-paper">
              From 2D Imaging to 3D Anatomy
            </h3>
            <span className="mono text-[10px] uppercase tracking-[0.1em] text-faint">
              SPATIAL GAP
            </span>
          </div>

          <svg
            viewBox="0 0 500 175"
            className="w-full h-[140px] @3xl:h-[158px]"
            role="img"
            aria-label="Stacked 2D axial CT slices transforming into a 3D triangulated surface mesh of a human liver"
          >
            {/* Stacked 2D CT Axial Slices */}
            <g transform="translate(14, 10)">
              <rect x="0" y="0" width="90" height="78" rx="9" fill="rgb(var(--ink))" stroke="rgb(var(--paper) / 0.2)" strokeWidth="1.2" />
              <ellipse cx="45" cy="39" rx="28" ry="20" fill="rgb(var(--paper) / 0.05)" stroke="rgb(var(--paper) / 0.24)" />

              <rect x="18" y="14" width="90" height="78" rx="9" fill="rgb(var(--surface))" stroke="rgb(var(--paper) / 0.25)" strokeWidth="1.2" />
              <ellipse cx="63" cy="53" rx="29" ry="21" fill="rgb(var(--paper) / 0.06)" stroke="rgb(var(--paper) / 0.28)" />

              <rect x="36" y="28" width="90" height="78" rx="9" fill="rgb(var(--surface))" stroke="rgb(var(--paper) / 0.34)" strokeWidth="1.3" />
              <ellipse cx="81" cy="67" rx="30" ry="22" fill="rgb(var(--paper) / 0.07)" stroke="rgb(var(--paper) / 0.34)" />

              {/* Front Active CT Slice */}
              <rect x="54" y="42" width="96" height="84" rx="10" fill="rgb(var(--well))" stroke="rgb(var(--paper) / 0.6)" strokeWidth="1.5" />
              <ellipse cx="102" cy="84" rx="33" ry="24" fill="rgb(var(--paper) / 0.08)" stroke="rgb(var(--paper) / 0.42)" />
              <path
                d="M80 82 C88 70, 114 70, 123 84 C112 94, 88 94, 80 82 Z"
                fill="rgb(var(--accent) / 0.2)"
                stroke="rgb(var(--accent))"
                strokeWidth="1.3"
              />
              <circle cx="94" cy="82" r="5" fill="rgb(var(--overtime))" />
            </g>

            {/* Arrow */}
            <g transform="translate(190, 82)">
              <line x1="0" y1="0" x2="46" y2="0" stroke="rgb(var(--paper) / 0.55)" strokeWidth="1.5" />
              <path d="M39 -6 L47 0 L39 6" fill="none" stroke="rgb(var(--paper) / 0.8)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </g>

            {/* Anatomically Accurate 3D Wireframe Liver Mesh */}
            <g transform="translate(258, 12)">
              <path
                d="M18 92 C14 44, 52 12, 118 16 C168 19, 218 40, 218 58 C218 76, 178 86, 144 102 C108 120, 84 140, 50 138 C26 136, 20 116, 18 92 Z"
                fill="rgb(var(--paper) / 0.05)"
                stroke="rgb(var(--paper) / 0.78)"
                strokeWidth="1.4"
              />
              <g stroke="rgb(var(--paper) / 0.24)" strokeWidth="0.85">
                <line x1="56" y1="30" x2="118" y2="16" />
                <line x1="56" y1="30" x2="104" y2="68" />
                <line x1="118" y1="16" x2="104" y2="68" />
                <line x1="118" y1="16" x2="168" y2="34" />
                <line x1="168" y1="34" x2="104" y2="68" />
                <line x1="168" y1="34" x2="158" y2="78" />
                <line x1="218" y1="58" x2="158" y2="78" />
                <line x1="104" y1="68" x2="158" y2="78" />
                <line x1="22" y1="84" x2="104" y2="68" />
                <line x1="22" y1="84" x2="64" y2="112" />
                <line x1="64" y1="112" x2="104" y2="68" />
                <line x1="64" y1="112" x2="124" y2="104" />
                <line x1="104" y1="68" x2="124" y2="104" />
                <line x1="64" y1="112" x2="50" y2="138" />
                <line x1="124" y1="104" x2="50" y2="138" />
              </g>
              <circle cx="66" cy="70" r="11" fill="rgb(var(--overtime) / 0.45)" stroke="rgb(var(--overtime))" strokeWidth="1.2" />
            </g>
          </svg>

          <p className="m-0 mt-1 mono text-[10px] tracking-[0.06em] text-faint">
            2D AXIAL SLICES (n=240) → PATIENT-SPECIFIC 3D SURFACE MESH
          </p>
        </Reveal>

        {/* Card 2: Different Resection Plans, Different Outcomes */}
        <Reveal i={4} className="rounded-xl border border-rule bg-raised/85 p-4 @3xl:p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-2">
            <h3 className="m-0 text-[15px] @3xl:text-[16px] font-medium text-paper">
              Different Resection Plans, Different Outcomes
            </h3>
            <span className="mono text-[10px] uppercase tracking-[0.1em] text-overtime">
              RED = RESECTED
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 items-center">
            {/* Plan A: Standard Cut */}
            <div className="text-center">
              <svg viewBox="0 0 215 128" className="w-full h-[105px] @3xl:h-[118px]">
                {/* Resected Left Half (Red) */}
                <path
                  d="M20 72 C18 36, 48 14, 106 16 L84 110 C54 122, 22 104, 20 72 Z"
                  fill="rgb(var(--overtime) / 0.34)"
                  stroke="rgb(var(--overtime) / 0.85)"
                  strokeWidth="1.3"
                />
                {/* Healthy Remaining Right Half (Cobalt) */}
                <path
                  d="M106 16 C150 19, 194 36, 194 52 C194 68, 158 76, 130 90 C114 98, 98 106, 84 110 Z"
                  fill="rgb(var(--accent) / 0.24)"
                  stroke="rgb(var(--accent))"
                  strokeWidth="1.3"
                />
                <circle cx="58" cy="56" r="8" fill="rgb(var(--overtime))" />
                <line x1="112" y1="6" x2="78" y2="122" stroke="rgb(var(--paper))" strokeWidth="1.8" />
              </svg>
              <div className="mono text-[11px] text-paper">Plan A · Standard Cut</div>
              <div className="mono text-[11px] text-accent mt-0.5">Remnant FLR: 44.2% (Safe)</div>
            </div>

            {/* Plan B: Extended Cut */}
            <div className="text-center">
              <svg viewBox="0 0 215 128" className="w-full h-[105px] @3xl:h-[118px]">
                {/* Larger Resected Bulk (Red, separated) */}
                <g transform="translate(-5, 0)">
                  <path
                    d="M20 72 C18 36, 48 14, 134 22 L114 98 C82 118, 22 106, 20 72 Z"
                    fill="rgb(var(--overtime) / 0.42)"
                    stroke="rgb(var(--overtime))"
                    strokeWidth="1.3"
                  />
                  <circle cx="58" cy="56" r="8" fill="rgb(var(--overtime))" />
                </g>
                {/* Small Remnant Piece */}
                <g transform="translate(8, 2)">
                  <path
                    d="M138 24 C170 30, 194 40, 194 52 C194 66, 162 76, 134 90 L118 96 Z"
                    fill="rgb(var(--paper) / 0.14)"
                    stroke="rgb(var(--paper) / 0.55)"
                    strokeWidth="1.3"
                  />
                </g>
                <line x1="142" y1="8" x2="112" y2="120" stroke="rgb(var(--paper) / 0.75)" strokeWidth="1.5" strokeDasharray="4 3" />
              </svg>
              <div className="mono text-[11px] text-paper">Plan B · Extended Cut</div>
              <div className="mono text-[11px] text-overtime mt-0.5">Remnant FLR: 21.5% (High Risk)</div>
            </div>
          </div>

          <p className="m-0 mt-1 mono text-[10px] tracking-[0.06em] text-faint">
            MILLIMETER PLANE SHIFTS DIRECTLY IMPACT POST-OPERATIVE SAFETY
          </p>
        </Reveal>
      </div>
    </SlideShell>
  );
}

/* -------------------------------------------------------------------------- */
/* Slide 03 — Our Solution                                                    */
/* -------------------------------------------------------------------------- */
export function Slide03Solution() {
  const { active, isStatic, runKey } = useSlideAnimation();
  const steps = [
    {
      num: '01',
      title: 'Reconstruct',
      body: 'Convert segmented CT liver volumes into interactive 3D surface meshes revealing parenchyma, lesions, and vascular trees.',
      Icon: ScanLine,
    },
    {
      num: '02',
      title: 'Resect',
      body: 'Orbit, zoom, toggle anatomical layers, and slide or angle the 3D resection plane freely across candidate trajectories.',
      Icon: Scissors,
    },
    {
      num: '03',
      title: 'Quantify',
      body: 'Compute voxel-accurate Resected Volume, Remaining Volume, and FLR % instantly—comparing alternative plans side by side.',
      Icon: Calculator,
    },
  ];

  return (
    <SlideShell num="03" eyebrow="OUR SOLUTION">
      <div className="col-span-12 @3xl:col-span-9">
        <Reveal i={0}>
          <h2 className="headline m-0">
            HepatoPlan turns liver CT scans into 3D surgical plans.
          </h2>
        </Reveal>
        <Reveal i={1} className="mt-4">
          <p className="body-copy m-0">
            Combining Medical Imaging, Computer Vision, 3D Reconstruction, and
            Computational Geometry inside one browser workspace.
          </p>
        </Reveal>
      </div>

      <div className="col-span-12 mt-8 @3xl:mt-9 relative">
        {/* Connecting accent line across steps on wide screens */}
        <div
          className="hidden @3xl:block absolute left-[22px] top-[46px] h-px overflow-hidden pointer-events-none z-0"
          style={{ width: 'calc(66.667% + 21.33px)' }}
          aria-hidden="true"
        >
          {isStatic ? (
            <div className="h-px w-full bg-accent" />
          ) : (
            <motion.div
              key={`${runKey}-line`}
              className="h-px w-full bg-accent origin-left"
              initial={{ scaleX: 0 }}
              animate={active ? { scaleX: 1 } : { scaleX: 0 }}
              transition={{
                duration: 0.9,
                ease: EASE_OUT,
                delay: active ? 0.9 : 0,
              }}
            />
          )}
        </div>

        <div className="grid grid-cols-1 @3xl:grid-cols-3 gap-8 relative z-10">
          {steps.map((step, s) => {
            const Icon = step.Icon;
            return (
              <Reveal key={step.num} i={2 + s} className="border-t border-rule pt-6">
                <div className="flex items-center gap-4">
                  <div className="h-[44px] w-[44px] rounded-[6px] border border-rule bg-ink text-accent flex items-center justify-center shrink-0">
                    <Icon className="h-5 w-5" strokeWidth={1.6} />
                  </div>
                  <span className="mono text-[13px] text-muted bg-ink pr-2 tracking-[0.12em]">
                    {step.num}
                  </span>
                </div>
                <h3 className="mt-5 mb-2 text-[20px] @3xl:text-[22px] font-medium text-paper tracking-[-0.01em]">
                  {step.title}
                </h3>
                <p className="m-0 text-[14px] @3xl:text-[15px] leading-[1.5] text-muted max-w-[34ch]">
                  {step.body}
                </p>
              </Reveal>
            );
          })}
        </div>
      </div>

      <Reveal i={5} className="col-span-12 mt-7 @3xl:mt-8">
        <p className="m-0 mono text-[13px] text-muted">
          5-step workflow: 1. Select → 2. Inspect → 3. Adjust → 4. Measure → 5. Compare.
        </p>
      </Reveal>
    </SlideShell>
  );
}

/* -------------------------------------------------------------------------- */
/* Slide 04 — Interactive 3D Prototype Workspace (NEW Live Three.js Demo)     */
/* -------------------------------------------------------------------------- */
const SURGICAL_PRESETS = {
  right: { label: 'Right Hepatectomy', offset: -0.06, angle: 8 },
  extended: { label: 'Extended Right', offset: 0.42, angle: 12 },
  wedge: { label: 'Segmental Wedge', offset: -0.58, angle: -10 },
} as const;

type PresetKey = keyof typeof SURGICAL_PRESETS;

export function Slide04Prototype() {
  const [preset, setPreset] = useState<PresetKey | 'custom'>('right');
  const [planeOffset, setPlaneOffset] = useState(-0.06);
  const [planeAngle, setPlaneAngle] = useState(8);
  const [liverOpacity, setLiverOpacity] = useState(56);
  const [showLiver, setShowLiver] = useState(true);
  const [showTumor, setShowTumor] = useState(true);
  const [showVessels, setShowVessels] = useState(true);
  const [showPlane, setShowPlane] = useState(true);
  const [showWireframe, setShowWireframe] = useState(true);
  const [autoRotate, setAutoRotate] = useState(true);
  const [cameraZ, setCameraZ] = useState(4.6);

  // Sample exact interior voxels once for live d = (V - P) · N calculation
  const voxels = useMemo(() => sampleLiverVoxels(), []);
  const metrics = useMemo(
    () => computeVoxelVolumetrics(voxels, planeOffset, planeAngle, 1450),
    [voxels, planeOffset, planeAngle]
  );

  const riskState =
    metrics.flrPct >= 30
      ? { label: 'SAFE ≥30%', badgeClass: 'border-accent/50 bg-accent/15 text-accent', barClass: 'bg-accent', numClass: 'text-accent' }
      : metrics.flrPct >= 22
      ? { label: 'BORDERLINE', badgeClass: 'border-paper/40 bg-paper/10 text-paper', barClass: 'bg-paper/80', numClass: 'text-paper' }
      : { label: 'HIGH PHLF RISK', badgeClass: 'border-overtime/50 bg-overtime/15 text-overtime', barClass: 'bg-overtime', numClass: 'text-overtime' };

  const applyPreset = (key: PresetKey) => {
    setPreset(key);
    setPlaneOffset(SURGICAL_PRESETS[key].offset);
    setPlaneAngle(SURGICAL_PRESETS[key].angle);
  };

  const layerToggles = [
    { label: 'Liver Parenchyma', dot: 'bg-paper/80', checked: showLiver, set: setShowLiver },
    { label: 'Target Tumor', dot: 'bg-overtime', checked: showTumor, set: setShowTumor },
    { label: 'Portal & Hepatic Vessels', dot: 'bg-accent', checked: showVessels, set: setShowVessels },
    { label: 'Resection Plane', dot: 'border border-accent bg-accent/30', checked: showPlane, set: setShowPlane },
    { label: 'Wireframe Mesh', dot: 'border border-muted', checked: showWireframe, set: setShowWireframe },
  ];

  return (
    <SlideShell
      num="04"
      eyebrow="INTERACTIVE PROTOTYPE"
      footnote="Live WebGL prototype: real-time half-space clipping (red = resected, d < 0) & TypeScript voxel FLR computation."
    >
      {/* Compact Header + Surgical Preset Buttons */}
      <div className="col-span-12 flex flex-col gap-3 @3xl:flex-row @3xl:items-end @3xl:justify-between">
        <Reveal i={0}>
          <h2
            className="headline m-0 max-w-none"
            style={{ fontSize: 'clamp(28px, 3.2cqw, 48px)' }}
          >
            Live 3D Resection Planning Workspace.
          </h2>
        </Reveal>

        <Reveal i={1} className="flex flex-wrap items-center gap-2">
          {(Object.keys(SURGICAL_PRESETS) as PresetKey[]).map((key) => {
            const activePreset = preset === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => applyPreset(key)}
                className={`rounded-full border px-3 py-1 mono text-[11px] transition-colors cursor-pointer ${
                  activePreset
                    ? 'border-accent bg-accent text-paper font-medium'
                    : 'border-rule bg-raised text-muted hover:text-paper hover:border-dot'
                }`}
              >
                {SURGICAL_PRESETS[key].label}
              </button>
            );
          })}
        </Reveal>
      </div>

      {/* Main 3-Column Workstation Shell */}
      <Reveal
        i={2}
        className="col-span-12 mt-4 rounded-2xl border border-rule bg-raised/90 p-3 shadow-[0_32px_70px_-20px_rgba(0,0,0,0.65)]"
      >
        <div className="grid grid-cols-1 @3xl:grid-cols-12 gap-3">
          {/* LEFT: Anatomy Layer Toggles & Plane Controls */}
          <div
            className="@3xl:col-span-3 rounded-xl border border-rule bg-ink/90 p-3.5 flex flex-col justify-between gap-4"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div>
              <div className="mono text-[10px] uppercase tracking-[0.14em] text-faint mb-3">
                ANATOMY LAYERS
              </div>
              <div className="space-y-2.5">
                {layerToggles.map((item) => (
                  <label
                    key={item.label}
                    className="flex items-center justify-between gap-2 cursor-pointer select-none"
                  >
                    <span className="inline-flex items-center gap-2 text-[12px] text-paper/90">
                      <span className={`h-2 w-2 rounded-full shrink-0 ${item.dot}`} />
                      <span>{item.label}</span>
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={item.checked}
                      onClick={() => item.set(!item.checked)}
                      className={`relative h-[18px] w-[32px] rounded-full border transition-colors cursor-pointer shrink-0 ${
                        item.checked
                          ? 'border-accent bg-accent/35'
                          : 'border-rule bg-raised'
                      }`}
                    >
                      <span
                        className={`block h-3 w-3 rounded-full transition-transform ${
                          item.checked
                            ? 'translate-x-[15px] bg-paper'
                            : 'translate-x-[2px] bg-muted'
                        }`}
                      />
                    </button>
                  </label>
                ))}
              </div>
            </div>

            <div className="border-t border-rule pt-3 space-y-3">
              <div className="mono text-[10px] uppercase tracking-[0.14em] text-faint">
                RESECTION PLANE GEOMETRY
              </div>

              <div>
                <div className="flex justify-between mono text-[11px] mb-1">
                  <span className="text-muted">Plane Offset</span>
                  <span className="tabular text-paper">{(planeOffset * 85).toFixed(1)} mm</span>
                </div>
                <input
                  type="range"
                  min={-0.75}
                  max={0.65}
                  step={0.02}
                  value={planeOffset}
                  onChange={(e) => {
                    setPreset('custom');
                    setPlaneOffset(parseFloat(e.target.value));
                  }}
                  aria-label="Plane Offset"
                  className="deck-slider"
                />
              </div>

              <div>
                <div className="flex justify-between mono text-[11px] mb-1">
                  <span className="text-muted">Plane Angle</span>
                  <span className="tabular text-paper">{planeAngle}°</span>
                </div>
                <input
                  type="range"
                  min={-35}
                  max={35}
                  step={1}
                  value={planeAngle}
                  onChange={(e) => {
                    setPreset('custom');
                    setPlaneAngle(parseInt(e.target.value, 10));
                  }}
                  aria-label="Plane Angle"
                  className="deck-slider"
                />
              </div>

              <div>
                <div className="flex justify-between mono text-[11px] mb-1">
                  <span className="text-muted">Liver Opacity</span>
                  <span className="tabular text-paper">{liverOpacity}%</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={90}
                  step={1}
                  value={liverOpacity}
                  onChange={(e) => setLiverOpacity(parseInt(e.target.value, 10))}
                  aria-label="Liver Opacity"
                  className="deck-slider"
                />
              </div>
            </div>
          </div>

          {/* CENTER: Live 3D Three.js Anatomical Liver Viewport */}
          <div className="@3xl:col-span-6 relative rounded-xl border border-rule bg-ink overflow-hidden flex flex-col justify-between h-[340px] @3xl:h-[420px]">
            {/* Corner reticles */}
            <span className="pointer-events-none absolute top-2.5 left-2.5 h-3.5 w-3.5 border-t border-l border-paper/30 rounded-tl-[3px] z-10" />
            <span className="pointer-events-none absolute top-2.5 right-2.5 h-3.5 w-3.5 border-t border-r border-paper/30 rounded-tr-[3px] z-10" />
            <span className="pointer-events-none absolute bottom-2.5 left-2.5 h-3.5 w-3.5 border-b border-l border-paper/30 rounded-bl-[3px] z-10" />
            <span className="pointer-events-none absolute bottom-2.5 right-2.5 h-3.5 w-3.5 border-b border-r border-paper/30 rounded-br-[3px] z-10" />

            <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-10 mono text-[10px] tracking-[0.14em] text-muted whitespace-nowrap">
              3D LPS SPACE · <span className="text-overtime">RED = RESECTED</span>
            </div>

            <div className="flex-1 min-h-0 w-full">
              <LiverViewport3D
                variant="workspace"
                planeOffset={planeOffset}
                planeAngle={planeAngle}
                liverOpacity={liverOpacity / 100}
                showLiver={showLiver}
                showTumor={showTumor}
                showVessels={showVessels}
                showPlane={showPlane}
                showWireframe={showWireframe}
                autoRotate={autoRotate}
                cameraZ={cameraZ}
              />
            </div>

            {/* Bottom Viewport Pill Controls */}
            <div
              className="relative z-10 px-3 pb-3 flex flex-wrap items-center justify-center gap-1.5"
              onPointerDown={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setAutoRotate((r) => !r)}
                className={`rounded-full border px-3 py-1 mono text-[11px] cursor-pointer transition-colors ${
                  autoRotate
                    ? 'border-paper bg-paper text-ink font-medium'
                    : 'border-rule bg-raised/90 text-muted hover:text-paper'
                }`}
              >
                {autoRotate ? 'Rotating' : 'Paused'}
              </button>
              <button
                type="button"
                onClick={() => setCameraZ((z) => Math.max(3.0, z - 0.45))}
                className="rounded-full border border-rule bg-raised/90 px-3 py-1 mono text-[11px] text-paper/90 hover:border-dot cursor-pointer"
              >
                Zoom +
              </button>
              <button
                type="button"
                onClick={() => setCameraZ((z) => Math.min(6.4, z + 0.45))}
                className="rounded-full border border-rule bg-raised/90 px-3 py-1 mono text-[11px] text-paper/90 hover:border-dot cursor-pointer"
              >
                Zoom −
              </button>
              <button
                type="button"
                onClick={() => {
                  applyPreset('right');
                  setCameraZ(4.6);
                  setLiverOpacity(56);
                  setShowLiver(true);
                  setShowTumor(true);
                  setShowVessels(true);
                  setShowPlane(true);
                  setShowWireframe(true);
                }}
                className="inline-flex items-center gap-1 rounded-full border border-rule bg-raised/90 px-3 py-1 mono text-[11px] text-muted hover:text-paper cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>
          </div>

          {/* RIGHT: Live Voxel Volumetric Analysis Readout */}
          <div className="@3xl:col-span-3 rounded-xl border border-rule bg-ink/90 p-3.5 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="mono text-[10px] uppercase tracking-[0.14em] text-faint">
                  VOLUMETRIC ANALYSIS
                </span>
                <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                <div className="border-b border-rule pb-2">
                  <div className="mono text-[10px] text-muted">Total Parenchyma</div>
                  <div className="font-display text-[28px] leading-none text-paper tabular mt-0.5">
                    {metrics.totalCc.toLocaleString()} cc
                  </div>
                </div>

                <div className="border-b border-rule pb-2">
                  <div className="mono text-[10px] text-overtime">Resected Volume (Red)</div>
                  <div className="font-display text-[28px] leading-none text-overtime tabular mt-0.5">
                    {metrics.resectedCc.toLocaleString()} cc
                  </div>
                </div>

                <div className="border-b border-rule pb-2">
                  <div className="mono text-[10px] text-muted">Remaining Volume (Healthy)</div>
                  <div className="font-display text-[28px] leading-none text-paper tabular mt-0.5">
                    {metrics.remainingCc.toLocaleString()} cc
                  </div>
                </div>
              </div>

              {/* FLR % Hero Readout */}
              <div className="pt-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="mono text-[10px] uppercase tracking-[0.1em] text-muted">
                    FLR %
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 mono text-[9px] tracking-[0.08em] ${riskState.badgeClass}`}
                  >
                    {riskState.label}
                  </span>
                </div>
                <div className={`font-display text-[36px] leading-none tabular mt-1 ${riskState.numClass}`}>
                  {metrics.flrPct.toFixed(1)}%
                </div>
                <div className="mt-2 h-1.5 w-full rounded-full bg-track overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-150 ${riskState.barClass}`}
                    style={{ width: `${Math.min(100, Math.max(4, metrics.flrPct))}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Bottom Voxel Diagnostics */}
            <div className="border-t border-rule pt-2.5 flex items-center justify-between mono text-[10px] text-faint">
              <span>Tumor capture</span>
              <span className={metrics.tumorCapturedPct === 100 ? 'text-paper' : 'text-overtime'}>
                {metrics.tumorCapturedPct}% resected
              </span>
            </div>
          </div>
        </div>
      </Reveal>
    </SlideShell>
  );
}

/* -------------------------------------------------------------------------- */
/* Slide 05 — Plan Comparison Workspace                                       */
/* -------------------------------------------------------------------------- */
export function Slide05Product() {
  const { active, isStatic, runKey } = useSlideAnimation();
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'safe' | 'borderline' | 'high'>('all');
  const [filterInteracted, setFilterInteracted] = useState(false);

  const bullets = [
    'Toggle liver, tumor, vessels, plane & wireframe layers',
    'Adjust resection plane offset (mm) and angle (°) live',
    'Compare FLR safety margins across surgical presets',
  ];

  const visibleRows = useMemo(() => {
    if (selectedFilter === 'all') return RESECTION_PLANS;
    return RESECTION_PLANS.filter((r) => r.risk === selectedFilter);
  }, [selectedFilter]);

  const windowContent = (
    <div className="rounded-[14px] border border-rule bg-raised shadow-[0_40px_80px_-20px_rgba(0,0,0,0.6)] overflow-hidden">
      {/* Window titlebar */}
      <div className="relative flex items-center px-4 py-3 border-b border-rule">
        <div className="flex items-center gap-2" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-dot" />
          <span className="h-2 w-2 rounded-full bg-dot" />
          <span className="h-2 w-2 rounded-full bg-dot" />
        </div>
        <span className="mono text-[11px] text-muted absolute left-1/2 -translate-x-1/2 whitespace-nowrap">
          HepatoPlan Comparison Queue — MSD-03-042 (1,450 cc)
        </span>
      </div>

      {/* Interactive Filter pills */}
      <div className="flex flex-wrap items-center gap-2 px-4 py-3 border-b border-rule">
        {PLAN_FILTERS.map((f) => {
          const isActive = selectedFilter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setFilterInteracted(true);
                setSelectedFilter(f.id);
              }}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] transition-colors cursor-pointer bg-transparent ${
                isActive
                  ? 'border-accent text-paper bg-accent/[0.08]'
                  : 'border-rule text-muted hover:text-paper hover:border-dot'
              }`}
            >
              <span>{f.label}</span>
              <span className={`mono tabular ${isActive ? 'text-accent' : 'text-faint'}`}>
                {f.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-rule mono text-[10px] uppercase tracking-[0.12em] text-faint">
              <th className="py-2.5 pl-4 pr-2 font-normal">Plan</th>
              <th className="py-2.5 px-2 font-normal">Procedure</th>
              <th className="hidden @3xl:table-cell py-2.5 px-2 font-normal">Plane</th>
              <th className="hidden @3xl:table-cell py-2.5 px-2 text-right font-normal">
                Resected
              </th>
              <th className="hidden @3xl:table-cell py-2.5 px-2 text-right font-normal">
                Remnant
              </th>
              <th className="py-2.5 px-2 text-right font-normal">FLR %</th>
              <th className="py-2.5 pl-2 pr-4 font-normal">Assessment</th>
            </tr>
          </thead>
          <tbody className="text-[12px] @3xl:text-[13px]">
            {visibleRows.map((row, rowIdx) => {
              const isSafeDefault = row.planId === 'PLAN-D';
              const isWarning = row.risk === 'high' || row.risk === 'borderline';
              const rowClass = `border-b border-rule/60 transition-colors hover:bg-tint ${
                isSafeDefault ? 'text-faint' : 'text-paper'
              }`;

              const cells = (
                <>
                  <td className="py-3 pl-4 pr-2 mono whitespace-nowrap text-[11px] @3xl:text-[12px]">
                    {row.planId}
                  </td>
                  <td className="py-3 px-2 whitespace-nowrap">{row.procedure}</td>
                  <td className="hidden @3xl:table-cell py-3 px-2 mono text-muted whitespace-nowrap text-[11px]">
                    {row.planeSpec}
                  </td>
                  <td className="hidden @3xl:table-cell py-3 px-2 mono tabular text-right whitespace-nowrap text-[12px]">
                    {row.resected}
                  </td>
                  <td className="hidden @3xl:table-cell py-3 px-2 mono tabular text-right text-muted whitespace-nowrap text-[12px]">
                    {row.remnant}
                  </td>
                  <td className="py-3 px-2 text-right whitespace-nowrap">
                    {isSafeDefault ? (
                      <span className="mono tabular text-faint text-[12px]">{row.flr}</span>
                    ) : isStatic ? (
                      <span
                        className={`inline-block rounded px-1.5 py-0.5 mono tabular text-[12px] ${
                          row.risk === 'high' ? 'text-overtime' : 'text-accent'
                        }`}
                      >
                        {row.flr}
                      </span>
                    ) : (
                      <motion.span
                        key={`${runKey}-flr-${row.planId}`}
                        className={`inline-block rounded px-1.5 py-0.5 mono tabular text-[12px] ${
                          row.risk === 'high' ? 'text-overtime' : 'text-accent'
                        }`}
                        initial={{ backgroundColor: 'rgba(62, 107, 255, 0)' }}
                        animate={
                          active
                            ? {
                                backgroundColor: isWarning
                                  ? [
                                      'rgba(229, 72, 77, 0)',
                                      'rgba(229, 72, 77, 0.22)',
                                      'rgba(229, 72, 77, 0)',
                                    ]
                                  : [
                                      'rgba(62, 107, 255, 0)',
                                      'rgba(62, 107, 255, 0.18)',
                                      'rgba(62, 107, 255, 0)',
                                    ],
                              }
                            : { backgroundColor: 'rgba(62, 107, 255, 0)' }
                        }
                        transition={{
                          duration: 1.0,
                          times: [0, 0.2, 1],
                          delay: active ? 1.4 + rowIdx * 0.08 : 0,
                        }}
                      >
                        {row.flr}
                      </motion.span>
                    )}
                  </td>
                  <td className="py-3 pl-2 pr-4 whitespace-nowrap text-[12px]">
                    {row.risk === 'safe' ? (
                      <span className="inline-flex items-center gap-1 text-muted">
                        <Check className="h-3.5 w-3.5 text-accent" />
                        {row.status}
                      </span>
                    ) : (
                      <span className={row.risk === 'high' ? 'text-overtime' : 'text-paper/80'}>
                        {row.status}
                      </span>
                    )}
                  </td>
                </>
              );

              if (isStatic) {
                return (
                  <tr key={row.planId} className={rowClass}>
                    {cells}
                  </tr>
                );
              }

              return (
                <motion.tr
                  key={`${runKey}-${row.planId}`}
                  className={rowClass}
                  initial={{ opacity: 0, y: 8 }}
                  animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
                  transition={{
                    duration: filterInteracted ? 0.22 : 0.4,
                    ease: EASE_OUT,
                    delay: active ? (filterInteracted ? rowIdx * 0.04 : 0.75 + rowIdx * 0.06) : 0,
                  }}
                >
                  {cells}
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-4 py-3 mono text-[12px]">
        <span className="text-muted">Plan A vs Plan B delta</span>
        <span className="tabular text-paper font-medium">+283 cc (+19.5% FLR)</span>
      </div>
    </div>
  );

  return (
    <SlideShell num="05" eyebrow="PLAN COMPARISON">
      <div className="col-span-12 @3xl:col-span-4 flex flex-col justify-center">
        <Reveal i={0}>
          <h2 className="headline m-0">One workspace to compare resection plans.</h2>
        </Reveal>
        <ul className="mt-7 @3xl:mt-9 list-none p-0 m-0 space-y-4">
          {bullets.map((b, idx) => (
            <Reveal key={b} i={1 + idx}>
              <li className="flex items-start gap-3 text-[14px] @3xl:text-[15px] leading-[1.45] text-muted">
                <span
                  className="mt-[10px] block h-px w-4 bg-accent shrink-0"
                  aria-hidden="true"
                />
                <span>{b}</span>
              </li>
            </Reveal>
          ))}
        </ul>
      </div>

      <div className="col-span-12 @3xl:col-span-8 mt-8 @3xl:mt-0 self-center">
        {isStatic ? (
          windowContent
        ) : (
          <motion.div
            key={`${runKey}-win`}
            initial={{ y: 32, opacity: 0 }}
            animate={active ? { y: 0, opacity: 1 } : { y: 32, opacity: 0 }}
            transition={{
              duration: 0.6,
              ease: EASE_OUT,
              delay: active ? 0.25 : 0,
            }}
          >
            {windowContent}
          </motion.div>
        )}
      </div>
    </SlideShell>
  );
}

/* -------------------------------------------------------------------------- */
/* Slide 06 — Core Science (Meshes vs. Voxels + Isometric Lattice SVG)        */
/* -------------------------------------------------------------------------- */
export function Slide06Science() {
  const { active, isStatic, runKey } = useSlideAnimation();

  const voxels = useMemo(() => {
    const cx = 300;
    const cy = 365;
    const s = 44;
    const iso = (x: number, y: number, z: number) => ({
      x: cx + (x - y) * s * 0.88,
      y: cy + (x + y) * s * 0.46 - z * s * 0.94,
    });

    const list: {
      key: string;
      retained: boolean;
      top: string;
      left: string;
      right: string;
    }[] = [];

    for (let z = 0; z < 3; z++) {
      for (let y = -2; y <= 1; y++) {
        for (let x = -2; x <= 1; x++) {
          const p0 = iso(x, y, z);
          const p1 = iso(x + 1, y, z);
          const p2 = iso(x + 1, y + 1, z);
          const p3 = iso(x, y + 1, z);
          const t0 = iso(x, y, z + 1);
          const t1 = iso(x + 1, y, z + 1);
          const t2 = iso(x + 1, y + 1, z + 1);
          const t3 = iso(x, y + 1, z + 1);
          const pts = (arr: { x: number; y: number }[]) =>
            arr.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
          list.push({
            key: `${x}-${y}-${z}`,
            retained: x >= 0,
            top: pts([t0, t1, t2, t3]),
            left: pts([t3, t2, p2, p3]),
            right: pts([t1, t2, p2, p1]),
          });
        }
      }
    }

    const c1 = iso(0, -2.55, -0.45);
    const c2 = iso(0, 2.55, -0.45);
    const c3 = iso(0, 2.55, 3.55);
    const c4 = iso(0, -2.55, 3.55);
    const planePoints = [c1, c2, c3, c4]
      .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(' ');

    const nStart = iso(0, 0, 1.8);
    const nEnd = iso(1.55, 0, 1.8);

    return { list, planePoints, nStart, nEnd };
  }, []);

  return (
    <SlideShell
      num="06"
      eyebrow="CORE SCIENCE"
      footnote="Dual-representation engine: Marching Cubes meshes for WebGL rendering, calibrated NIfTI voxels for measurement."
    >
      <div className="col-span-12 @3xl:col-span-5 flex flex-col justify-center">
        <Reveal i={0}>
          <h2 className="headline m-0">
            Meshes visualize. <em className="italic text-accent">Voxels</em> measure.
          </h2>
        </Reveal>

        <div className="mt-5 @3xl:mt-6 border-b border-rule">
          {MATH_FORMULAS.map((tier, s) => (
            <Reveal
              key={tier.label}
              i={1 + s}
              className="border-t border-rule py-3 @3xl:py-3.5 flex items-start gap-3.5"
            >
              <span
                className={`mt-1.5 h-3.5 w-3.5 rounded-full shrink-0 ${
                  s === 0
                    ? 'border border-paper/35 bg-transparent'
                    : s === 1
                    ? 'border border-paper/60 bg-well'
                    : 'bg-accent'
                }`}
                aria-hidden="true"
              />
              <div>
                <div className="mono text-[10px] uppercase tracking-[0.14em] text-faint">
                  {tier.label}
                </div>
                <div
                  className="mt-0.5 mono text-paper leading-tight"
                  style={{ fontSize: 'clamp(15px, 1.45cqw, 20px)' }}
                >
                  {tier.formula}
                </div>
                <p className="mt-1 mb-0 text-[12px] @3xl:text-[13px] leading-[1.4] text-muted max-w-[38ch]">
                  {tier.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      <div className="col-span-12 @3xl:col-span-7 flex items-center justify-center mt-6 @3xl:mt-0">
        <div className="relative aspect-square w-[280px] @3xl:w-[min(100%,56vh)]">
          <svg
            viewBox="0 0 600 600"
            className="h-full w-full overflow-visible"
            role="img"
            aria-label="Isometric CT voxel grid partitioned into resected and remaining parenchyma by plane (V - P) dot N = 0"
          >
            <circle
              cx={300}
              cy={300}
              r={274}
              fill="none"
              stroke="rgb(var(--rule))"
              strokeWidth="1"
              strokeDasharray="4 6"
            />

            {voxels.list.map((v) => {
              const topFill = v.retained
                ? 'rgb(var(--accent) / 0.24)'
                : 'rgb(var(--overtime) / 0.16)';
              const sideFill = v.retained
                ? 'rgb(var(--accent) / 0.12)'
                : 'rgb(var(--overtime) / 0.08)';
              const stroke = v.retained
                ? 'rgb(var(--accent) / 0.6)'
                : 'rgb(var(--overtime) / 0.45)';

              return (
                <g key={v.key} stroke={stroke} strokeWidth="0.9">
                  <polygon points={v.top} fill={topFill} />
                  <polygon points={v.left} fill={sideFill} />
                  <polygon points={v.right} fill={sideFill} />
                </g>
              );
            })}

            {isStatic ? (
              <polygon
                points={voxels.planePoints}
                fill="rgb(var(--accent) / 0.16)"
                stroke="rgb(var(--accent))"
                strokeWidth="2"
              />
            ) : (
              <motion.polygon
                key={`${runKey}-plane`}
                points={voxels.planePoints}
                fill="rgb(var(--accent) / 0.16)"
                stroke="rgb(var(--accent))"
                strokeWidth="2"
                initial={{ opacity: 0, y: -16 }}
                animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: -16 }}
                transition={{ duration: 0.75, ease: EASE_OUT, delay: active ? 0.55 : 0 }}
              />
            )}

            {isStatic ? (
              <g>
                <line
                  x1={voxels.nStart.x}
                  y1={voxels.nStart.y}
                  x2={voxels.nEnd.x}
                  y2={voxels.nEnd.y}
                  stroke="rgb(var(--paper))"
                  strokeWidth="2"
                />
                <circle cx={voxels.nEnd.x} cy={voxels.nEnd.y} r="4.5" fill="rgb(var(--paper))" />
                <text
                  x={voxels.nEnd.x + 14}
                  y={voxels.nEnd.y - 8}
                  className="mono fill-paper text-[14px]"
                >
                  N (normal)
                </text>
              </g>
            ) : (
              <motion.g
                key={`${runKey}-norm`}
                initial={{ opacity: 0 }}
                animate={active ? { opacity: 1 } : { opacity: 0 }}
                transition={{ duration: 0.45, ease: EASE_OUT, delay: active ? 0.95 : 0 }}
              >
                <line
                  x1={voxels.nStart.x}
                  y1={voxels.nStart.y}
                  x2={voxels.nEnd.x}
                  y2={voxels.nEnd.y}
                  stroke="rgb(var(--paper))"
                  strokeWidth="2"
                />
                <circle cx={voxels.nEnd.x} cy={voxels.nEnd.y} r="4.5" fill="rgb(var(--paper))" />
                <text
                  x={voxels.nEnd.x + 14}
                  y={voxels.nEnd.y - 8}
                  className="mono fill-paper text-[14px]"
                >
                  N (normal)
                </text>
              </motion.g>
            )}

            <text x={112} y={502} textAnchor="middle" className="mono fill-overtime text-[13px]">
              d &lt; 0 · RESECTED
            </text>
            <text x={480} y={502} textAnchor="middle" className="mono fill-accent text-[13px]">
              d ≥ 0 · REMAINING (FLR)
            </text>
            <text x={300} y={58} textAnchor="middle" className="mono fill-paper text-[13px]">
              PLANE: (V − P) · N = 0
            </text>
          </svg>
        </div>
      </div>
    </SlideShell>
  );
}

/* -------------------------------------------------------------------------- */
/* Slide 07 — Technical Architecture (6-Node Pipeline + Tech Badges)          */
/* -------------------------------------------------------------------------- */
export function Slide07Architecture() {
  const { active, isStatic, runKey } = useSlideAnimation();

  const nodes = [
    { label: 'Medical CT Dataset', Icon: Database, accent: false },
    { label: 'Medical Image Preprocessing', Icon: FileText, accent: false },
    { label: 'Liver Segmentation', Icon: LayoutGrid, accent: false },
    { label: '3D Mesh Reconstruction', Icon: Box, accent: false },
    { label: 'Interactive 3D Visualization', Icon: Eye, accent: true },
    { label: 'Voxel-based Volumetric Analysis', Icon: Boxes, accent: true, highlightCard: true },
  ];

  const stack = [
    { name: 'Python', frontend: false },
    { name: 'NumPy', frontend: false },
    { name: 'NiBabel', frontend: false },
    { name: 'scikit-image', frontend: false },
    { name: 'React', frontend: true },
    { name: 'Three.js', frontend: true },
    { name: 'TypeScript', frontend: true },
  ];

  return (
    <SlideShell
      num="07"
      eyebrow="TECHNICAL ARCHITECTURE"
      footnote="End-to-end pipeline: offline Python NIfTI processing paired with real-time WebGL visualization & TypeScript voxel volumetry."
    >
      <div className="col-span-12">
        <Reveal i={0}>
          <h2 className="headline m-0 max-w-none">
            Engineering the Future of Surgical Planning.
          </h2>
        </Reveal>
      </div>

      {/* 6 Connected Pipeline Cards (Reference Image 1) */}
      <div className="col-span-12 mt-10 @3xl:mt-14">
        <div className="grid grid-cols-2 @xl:grid-cols-3 @3xl:grid-cols-6 gap-4 items-stretch">
          {nodes.map((node, idx) => {
            const Icon = node.Icon;
            const cardInner = (
              <div
                className={`relative h-full min-h-[168px] @3xl:min-h-[192px] rounded-2xl border p-5 flex flex-col items-center justify-center text-center transition-colors ${
                  node.highlightCard
                    ? 'border-accent/60 bg-raised shadow-[0_0_32px_-12px_rgb(var(--accent)/0.35)]'
                    : 'border-rule bg-raised/85 hover:border-dot'
                }`}
              >
                <div
                  className={`h-11 w-11 rounded-xl border flex items-center justify-center mb-4 ${
                    node.highlightCard
                      ? 'border-accent/45 bg-accent/15 text-accent'
                      : node.accent
                      ? 'border-rule bg-surface text-accent'
                      : 'border-rule bg-surface text-paper'
                  }`}
                >
                  <Icon className="h-5 w-5" strokeWidth={1.6} />
                </div>

                <h3 className="m-0 text-[13px] @3xl:text-[14px] font-medium text-paper leading-[1.35]">
                  {node.label}
                </h3>

                {/* Connecting arrow to next card on wide screens */}
                {idx < nodes.length - 1 && (
                  <span
                    className="hidden @3xl:flex items-center justify-center absolute -right-[15px] top-1/2 -translate-y-1/2 z-10 text-muted"
                    aria-hidden="true"
                  >
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.7} />
                  </span>
                )}
              </div>
            );

            if (isStatic) {
              return <div key={node.label}>{cardInner}</div>;
            }

            return (
              <motion.div
                key={`${runKey}-arch-${idx}`}
                initial={{ opacity: 0, y: 18 }}
                animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
                transition={{
                  duration: 0.48,
                  ease: EASE_OUT,
                  delay: active ? 0.2 + idx * 0.09 : 0,
                }}
              >
                {cardInner}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Centered Technology Stack Pills */}
      <Reveal i={5} className="col-span-12 mt-9 @3xl:mt-11 flex flex-wrap items-center justify-center gap-3">
        {stack.map((tech) => (
          <span
            key={tech.name}
            className={`rounded-xl border px-4 py-2 mono text-[12px] @3xl:text-[13px] ${
              tech.frontend
                ? 'border-accent/40 bg-accent/[0.08] text-paper'
                : 'border-rule bg-surface text-paper/85'
            }`}
          >
            {tech.name}
          </span>
        ))}
      </Reveal>
    </SlideShell>
  );
}

/* -------------------------------------------------------------------------- */
/* Slide 08 — Volumetric Sensitivity (Interactive Hover Crosshair Curve)      */
/* -------------------------------------------------------------------------- */
export function Slide08Volumetry() {
  const { active, isStatic, runKey } = useSlideAnimation();
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const chart = useMemo(() => {
    const W = 1200;
    const H = 480;
    const padL = 86;
    const padR = 64;
    const padT = 82;
    const padB = 56;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;
    const yMax = 80;

    const points = FLR_SENSITIVITY_SERIES.map((d, idx) => {
      const x = padL + (idx / (FLR_SENSITIVITY_SERIES.length - 1)) * innerW;
      const y = padT + innerH - (d.flr / yMax) * innerH;
      return { ...d, x, y };
    });

    const linePath = points
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');

    const baselineY = padT + innerH;
    const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(
      1
    )} ${baselineY} L ${points[0].x.toFixed(1)} ${baselineY} Z`;

    const ticks = [0, 20, 40, 60, 80].map((v) => ({
      v,
      label: `${v}%`,
      y: padT + innerH - (v / yMax) * innerH,
    }));

    const safeThresholdY = padT + innerH - (30 / yMax) * innerH;

    return {
      W,
      H,
      padL,
      padR,
      padT,
      padB,
      baselineY,
      points,
      linePath,
      areaPath,
      ticks,
      safeThresholdY,
    };
  }, []);

  const focusPt = chart.points[5];

  const handlePointer = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const ctm = svg.getScreenCTM();
    let relX: number;
    if (ctm) {
      const pt = svg.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      relX = pt.matrixTransform(ctm.inverse()).x;
    } else {
      const rect = svg.getBoundingClientRect();
      relX = ((e.clientX - rect.left) / rect.width) * chart.W;
    }
    let best = 0;
    let bestDist = Infinity;
    chart.points.forEach((p, idx) => {
      const dist = Math.abs(p.x - relX);
      if (dist < bestDist) {
        bestDist = dist;
        best = idx;
      }
    });
    setHoverIdx(best);
  };

  const activePoint = hoverIdx !== null ? chart.points[hoverIdx] : null;
  const activeTooltipPos = useMemo(() => {
    if (!activePoint || !svgRef.current) return null;
    const svg = svgRef.current;
    const ctm = svg.getScreenCTM();
    const rect = svg.getBoundingClientRect();
    if (ctm) {
      const pt = svg.createSVGPoint();
      pt.x = activePoint.x;
      pt.y = activePoint.y;
      const screenPt = pt.matrixTransform(ctm);
      return {
        left: `${screenPt.x - rect.left}px`,
        top: `${Math.max(36, screenPt.y - rect.top - 14)}px`,
      };
    }
    return {
      left: `${(activePoint.x / chart.W) * 100}%`,
      top: `${Math.max(12, (activePoint.y / chart.H) * 100 - 4)}%`,
    };
  }, [activePoint, chart.W, chart.H]);

  const bottomKpis = [
    { value: '1,450 cc', label: 'total segmented liver parenchyma' },
    { value: '595 cc', label: 'remaining liver at standard cut (41.0% FLR)' },
    { value: '<16 ms', label: 'real-time plane recomputation latency' },
  ];

  return (
    <SlideShell
      num="08"
      eyebrow="VOLUMETRIC SENSITIVITY"
      footnote="Interactive FLR % curve across resection plane offset (mm) on a 1,450 cc reference liver case. Hover to inspect."
    >
      <div className="col-span-12 @3xl:col-span-9">
        <Reveal i={0}>
          <h2 className="headline m-0">
            Every millimeter of plane shift quantified in real time.
          </h2>
        </Reveal>
      </div>

      <Reveal i={1} y={0} className="col-span-12 mt-4 @3xl:mt-6 relative">
        <div className="relative h-[240px] @3xl:h-[clamp(200px,30vh,380px)] w-full">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${chart.W} ${chart.H}`}
            preserveAspectRatio="xMidYMid meet"
            className="h-full w-full overflow-visible select-none touch-none"
            onPointerMove={handlePointer}
            onPointerDown={handlePointer}
            onPointerLeave={() => setHoverIdx(null)}
            role="img"
            aria-label="Future Liver Remnant percentage curve across resection plane offset from -58 mm (68% FLR) to +52 mm (17.8% FLR)"
          >
            <defs>
              <linearGradient id="flr-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgb(var(--accent))" stopOpacity="0.22" />
                <stop offset="100%" stopColor="rgb(var(--accent))" stopOpacity="0" />
              </linearGradient>
            </defs>

            {chart.ticks.map((t) => (
              <g key={t.v}>
                <line
                  x1={chart.padL}
                  x2={chart.W - chart.padR}
                  y1={t.y}
                  y2={t.y}
                  stroke="rgb(var(--grid))"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                  vectorEffect="non-scaling-stroke"
                />
                <text
                  x={chart.padL - 16}
                  y={t.y + 4}
                  textAnchor="end"
                  className="mono fill-faint text-[15px]"
                >
                  {t.label}
                </text>
              </g>
            ))}

            <line
              x1={chart.padL}
              x2={chart.W - chart.padR}
              y1={chart.safeThresholdY}
              y2={chart.safeThresholdY}
              stroke="rgb(var(--overtime) / 0.7)"
              strokeWidth="1.5"
              strokeDasharray="6 4"
              vectorEffect="non-scaling-stroke"
            />
            <text
              x={chart.W - chart.padR}
              y={chart.safeThresholdY - 10}
              textAnchor="end"
              className="mono fill-overtime text-[14px]"
            >
              30% SAFE FLR BENCHMARK
            </text>

            {chart.points.map((p) => (
              <text
                key={p.offsetMm}
                x={p.x}
                y={chart.H - 12}
                textAnchor="middle"
                className="mono fill-faint text-[14px]"
              >
                {p.label}
              </text>
            ))}

            {isStatic ? (
              <path d={chart.areaPath} fill="url(#flr-grad)" />
            ) : (
              <motion.path
                key={`${runKey}-area`}
                d={chart.areaPath}
                fill="url(#flr-grad)"
                initial={{ opacity: 0 }}
                animate={active ? { opacity: 1 } : { opacity: 0 }}
                transition={{
                  duration: 0.6,
                  ease: EASE_OUT,
                  delay: active ? 1.2 : 0,
                }}
              />
            )}

            {isStatic ? (
              <path
                d={chart.linePath}
                fill="none"
                stroke="rgb(var(--accent))"
                strokeWidth="2.5"
                vectorEffect="non-scaling-stroke"
              />
            ) : (
              <motion.path
                key={`${runKey}-line`}
                d={chart.linePath}
                fill="none"
                stroke="rgb(var(--accent))"
                strokeWidth="2.5"
                vectorEffect="non-scaling-stroke"
                initial={{ pathLength: 0 }}
                animate={active ? { pathLength: 1 } : { pathLength: 0 }}
                transition={{
                  duration: 1.4,
                  ease: EASE_DRAW,
                  delay: active ? 0.3 : 0,
                }}
              />
            )}

            {!isStatic && (
              <motion.circle
                key={`${runKey}-halo`}
                cx={focusPt.x}
                cy={focusPt.y}
                r={14}
                fill="rgb(var(--accent) / 0.25)"
                style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                initial={{ scale: 0.6, opacity: 0 }}
                animate={
                  active
                    ? { scale: [0.6, 1, 1, 1.8], opacity: [0, 1, 1, 0] }
                    : { scale: 0.6, opacity: 0 }
                }
                transition={{
                  duration: 1.6,
                  ease: EASE_OUT,
                  delay: active ? 1.7 : 0,
                }}
              />
            )}

            {isStatic ? (
              <g>
                <circle cx={focusPt.x} cy={focusPt.y} r={5.5} fill="rgb(var(--accent))" />
                <text
                  x={focusPt.x + 12}
                  y={focusPt.y - 22}
                  textAnchor="start"
                  className="font-display fill-paper text-[38px]"
                >
                  41.0%
                </text>
              </g>
            ) : (
              <motion.g
                key={`${runKey}-end`}
                style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                initial={{ scale: 0.6, opacity: 0 }}
                animate={active ? { scale: 1, opacity: 1 } : { scale: 0.6, opacity: 0 }}
                transition={{
                  duration: 0.35,
                  ease: EASE_OUT,
                  delay: active ? 1.7 : 0,
                }}
              >
                <circle cx={focusPt.x} cy={focusPt.y} r={5.5} fill="rgb(var(--accent))" />
                <text
                  x={focusPt.x + 12}
                  y={focusPt.y - 22}
                  textAnchor="start"
                  className="font-display fill-paper text-[38px]"
                >
                  41.0%
                </text>
              </motion.g>
            )}

            {activePoint && (
              <g className="pointer-events-none">
                <line
                  x1={activePoint.x}
                  x2={activePoint.x}
                  y1={chart.padT}
                  y2={chart.baselineY}
                  stroke="rgb(var(--accent) / 0.5)"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                  vectorEffect="non-scaling-stroke"
                />
                <circle
                  cx={activePoint.x}
                  cy={activePoint.y}
                  r={6}
                  fill="rgb(var(--paper))"
                  stroke={
                    activePoint.status === 'High Risk'
                      ? 'rgb(var(--overtime))'
                      : 'rgb(var(--accent))'
                  }
                  strokeWidth="2.5"
                />
              </g>
            )}
          </svg>

          {activePoint && activeTooltipPos && (
            <div
              className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full rounded-md border border-rule bg-raised px-2.5 py-1.5 mono text-[12px] text-paper shadow-lg whitespace-nowrap"
              style={activeTooltipPos}
            >
              Offset {activePoint.offsetMm} ·{' '}
              <span
                className={
                  activePoint.status === 'High Risk' ? 'text-overtime' : 'text-accent'
                }
              >
                {activePoint.flr.toFixed(1)}% FLR
              </span>{' '}
              ({activePoint.remnantCc} cc · {activePoint.status})
            </div>
          )}
        </div>
      </Reveal>

      <div className="col-span-12 mt-6 @3xl:mt-8 grid grid-cols-1 @3xl:grid-cols-3 gap-6 @3xl:gap-8">
        {bottomKpis.map((kpi, idx) => (
          <Reveal key={kpi.label} i={2 + idx} className="border-t border-rule pt-4">
            <div
              className="font-display text-paper leading-none"
              style={{ fontSize: 'clamp(32px, 3.6cqw, 56px)' }}
            >
              <CountUp value={kpi.value} duration={1.2} delay={0.3} />
            </div>
            <p className="mt-2 mb-0 mono text-[12px] text-muted">{kpi.label}</p>
          </Reveal>
        ))}
      </div>
    </SlideShell>
  );
}

/* -------------------------------------------------------------------------- */
/* Slide 09 — Positioning / Competition                                       */
/* -------------------------------------------------------------------------- */
export function Slide09Competition() {
  const { active, isStatic, runKey } = useSlideAnimation();
  const differentiators = [
    'Interactive 3D resection right in the browser',
    'Calibrated CT voxel volumetry, not mesh approximations',
    'Side-by-side plan comparison built for surgical exploration',
  ];

  const crosshairs = [
    { x1: 300, y1: 300, x2: 300, y2: 36 },
    { x1: 300, y1: 300, x2: 300, y2: 564 },
    { x1: 300, y1: 300, x2: 36, y2: 300 },
    { x1: 300, y1: 300, x2: 564, y2: 300 },
  ];

  return (
    <SlideShell num="09" eyebrow="POSITIONING">
      <div className="col-span-12 @3xl:col-span-5 flex flex-col justify-center">
        <Reveal i={0}>
          <h2 className="headline m-0">
            Existing tools force a trade-off between access and accuracy.
          </h2>
        </Reveal>

        <div className="mt-8 border-b border-rule">
          {differentiators.map((item, idx) => (
            <Reveal
              key={item}
              i={1 + idx}
              className="border-t border-rule py-4 flex items-center gap-3.5 text-[15px] @3xl:text-[16px] text-paper"
            >
              <Check className="h-4 w-4 text-accent shrink-0" strokeWidth={2} />
              <span>{item}</span>
            </Reveal>
          ))}
        </div>
      </div>

      <div className="col-span-12 @3xl:col-span-7 flex items-center justify-center mt-8 @3xl:mt-0">
        <div className="relative aspect-square w-full max-w-[380px] @3xl:max-w-none @3xl:w-[min(100%,60vh)]">
          <div className="pointer-events-none absolute left-1 top-6 mono text-[11px] text-muted tracking-[0.04em] [writing-mode:vertical-rl] rotate-180">
            2D Slice Review → Interactive 3D Resection
          </div>
          <div className="pointer-events-none absolute bottom-1 right-2 mono text-[11px] text-muted tracking-[0.04em]">
            Proprietary Workstation → Browser-Native
          </div>

          <svg
            viewBox="0 0 600 600"
            className="h-full w-full"
            role="img"
            aria-label="Positioning quadrant matrix showing HepatoPlan in the browser-native, interactive 3D resection top-right quadrant"
          >
            {crosshairs.map((line, idx) =>
              isStatic ? (
                <line
                  key={idx}
                  x1={line.x1}
                  y1={line.y1}
                  x2={line.x2}
                  y2={line.y2}
                  stroke="rgb(var(--rule))"
                  strokeWidth="1"
                />
              ) : (
                <motion.line
                  key={`${runKey}-ch-${idx}`}
                  x1={line.x1}
                  y1={line.y1}
                  x2={line.x2}
                  y2={line.y2}
                  stroke="rgb(var(--rule))"
                  strokeWidth="1"
                  initial={{ pathLength: 0 }}
                  animate={active ? { pathLength: 1 } : { pathLength: 0 }}
                  transition={{
                    duration: 0.6,
                    ease: EASE_OUT,
                    delay: active ? 0.3 : 0,
                  }}
                />
              )
            )}
          </svg>

          {COMPETITORS.map((comp, idx) => {
            const leftPct = `${comp.x * 100}%`;
            const topPct = `${(1 - comp.y) * 100}%`;
            const labelLeft = comp.x > 0.62;

            const inner = (
              <div
                className={`flex items-center gap-2.5 whitespace-nowrap ${
                  labelLeft ? 'flex-row-reverse -translate-x-full' : ''
                }`}
              >
                <span className="h-2.5 w-2.5 rounded-full bg-stone shrink-0" />
                <span className="text-[12px] @3xl:text-[13px] text-muted">
                  {comp.name}
                </span>
              </div>
            );

            return (
              <div
                key={comp.name}
                className="absolute -translate-y-1/2"
                style={{ left: leftPct, top: topPct }}
              >
                {isStatic ? (
                  inner
                ) : (
                  <motion.div
                    key={`${runKey}-comp-${idx}`}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={active ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
                    transition={{
                      duration: 0.4,
                      ease: EASE_OUT,
                      delay: active ? 0.9 + idx * 0.1 : 0,
                    }}
                  >
                    {inner}
                  </motion.div>
                )}
              </div>
            );
          })}

          {isStatic ? (
            <div
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 h-[112px] w-[112px] rounded-full"
              style={{
                left: '80%',
                top: '20%',
                background:
                  'radial-gradient(circle, rgb(var(--accent) / 0.35) 0%, rgb(var(--accent-deep) / 0.25) 45%, transparent 72%)',
              }}
            />
          ) : (
            <motion.div
              key={`${runKey}-glow`}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 h-[112px] w-[112px] rounded-full"
              style={{
                left: '80%',
                top: '20%',
                background:
                  'radial-gradient(circle, rgb(var(--accent) / 0.35) 0%, rgb(var(--accent-deep) / 0.25) 45%, transparent 72%)',
              }}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={active ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.6 }}
              transition={{
                duration: 0.6,
                ease: EASE_OUT,
                delay: active ? 2.0 : 0,
              }}
            />
          )}

          {isStatic ? (
            <div
              className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-2.5"
              style={{ left: '80%', top: '20%' }}
            >
              <span className="absolute right-6 text-[14px] @3xl:text-[15px] font-semibold text-paper whitespace-nowrap">
                {DECK_CONFIG.company}
              </span>
              <span className="h-3.5 w-3.5 rounded-full bg-accent shadow-[0_0_20px_rgb(var(--accent)/0.8)]" />
            </div>
          ) : (
            <motion.div
              key={`${runKey}-hero`}
              className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center"
              initial={{ left: '50%', top: '50%', opacity: 0, scale: 0.5 }}
              animate={
                active
                  ? { left: '80%', top: '20%', opacity: 1, scale: 1 }
                  : { left: '50%', top: '50%', opacity: 0, scale: 0.5 }
              }
              transition={{
                type: 'spring',
                stiffness: 120,
                damping: 16,
                mass: 1,
                delay: active ? 1.5 : 0,
              }}
            >
              <span className="absolute right-6 text-[14px] @3xl:text-[15px] font-semibold text-paper whitespace-nowrap">
                {DECK_CONFIG.company}
              </span>
              <span className="h-3.5 w-3.5 rounded-full bg-accent shadow-[0_0_20px_rgb(var(--accent)/0.8)]" />
            </motion.div>
          )}
        </div>
      </div>
    </SlideShell>
  );
}

/* -------------------------------------------------------------------------- */
/* Slide 10 — Validation Strategy (5 Scientific Diagram Cards — Image 2)      */
/* -------------------------------------------------------------------------- */
export function Slide10Validation() {
  return (
    <SlideShell
      num="10"
      eyebrow="VALIDATION STRATEGY"
      footnote="Verification suite designed for geometric rigor prior to any clinical research study."
    >
      <div className="col-span-12">
        <Reveal i={0}>
          <h2
            className="headline m-0 max-w-none"
            style={{ fontSize: 'clamp(34px, 4.4cqw, 68px)' }}
          >
            Built with Accuracy in Mind.
          </h2>
        </Reveal>
      </div>

      {/* 5-Card Scientific Validation Grid */}
      <div className="col-span-12 mt-6 @3xl:mt-7 grid grid-cols-1 @xl:grid-cols-2 @3xl:grid-cols-3 gap-4">
        {/* 1. Volume Consistency */}
        <Reveal i={1} className="rounded-2xl border border-rule bg-raised/85 p-4 @3xl:p-5 flex flex-col justify-between">
          <div>
            <h3 className="m-0 mb-2.5 text-[15px] font-medium text-paper">Volume Consistency</h3>
            <svg viewBox="0 0 280 86" className="w-full h-[76px] mb-2.5">
              <line x1="16" y1="70" x2="112" y2="70" stroke="rgb(var(--paper) / 0.25)" />
              <line x1="16" y1="12" x2="16" y2="70" stroke="rgb(var(--paper) / 0.25)" />
              <line x1="20" y1="66" x2="106" y2="18" stroke="rgb(var(--accent))" strokeWidth="1.4" strokeDasharray="3 3" />
              <g fill="rgb(var(--paper))" opacity="0.85">
                <circle cx="32" cy="59" r="2" />
                <circle cx="46" cy="51" r="2" />
                <circle cx="58" cy="44" r="2" />
                <circle cx="72" cy="36" r="2" />
                <circle cx="86" cy="28" r="2" />
                <circle cx="98" cy="21" r="2" />
              </g>
              <path d="M126 42 L152 42 M146 37 L152 42 L146 47" fill="none" stroke="rgb(var(--paper) / 0.45)" strokeWidth="1.3" />
              <rect x="168" y="29" width="96" height="14" rx="7" fill="rgb(var(--paper) / 0.08)" stroke="rgb(var(--paper) / 0.25)" />
              <rect x="168" y="29" width="54" height="14" rx="7" fill="rgb(var(--overtime) / 0.55)" />
              <rect x="222" y="29" width="42" height="14" rx="7" fill="rgb(var(--accent) / 0.75)" />
              <text x="216" y="62" className="mono fill-muted text-[9.5px]" textAnchor="middle">
                V_res + V_rem = 100%
              </text>
            </svg>
          </div>
          <p className="m-0 text-[12px] leading-[1.45] text-muted">
            Strict voxel conservation verified across all oblique resection plane angles with zero double-counting.
          </p>
        </Reveal>

        {/* 2. Synthetic Shape Testing */}
        <Reveal i={2} className="rounded-2xl border border-rule bg-raised/85 p-4 @3xl:p-5 flex flex-col justify-between">
          <div>
            <h3 className="m-0 mb-2.5 text-[15px] font-medium text-paper">Synthetic Shape Testing</h3>
            <svg viewBox="0 0 280 86" className="w-full h-[76px] mb-2.5">
              <g stroke="rgb(var(--paper) / 0.7)" fill="rgb(var(--paper) / 0.05)" strokeWidth="1.2">
                <polygon points="62,12 26,70 98,70" />
                <line x1="62" y1="12" x2="62" y2="70" strokeDasharray="2 2" />
              </g>
              <path d="M118 42 L146 42 M140 37 L146 42 L140 47" fill="none" stroke="rgb(var(--paper) / 0.45)" strokeWidth="1.3" />
              <g stroke="rgb(var(--accent))" fill="rgb(var(--accent) / 0.1)" strokeWidth="1.2" transform="translate(174, 12)">
                <polygon points="18,8 66,8 78,22 30,22" />
                <polygon points="30,22 78,22 78,60 30,60" />
                <polygon points="18,8 30,22 30,60 18,46" />
              </g>
            </svg>
          </div>
          <p className="m-0 text-[12px] leading-[1.45] text-muted">
            Benchmarked against closed-form analytical volumes (spheres, cubes, ellipsoids) under arbitrary plane slices.
          </p>
        </Reveal>

        {/* 3. Anisotropic Voxel Spacing */}
        <Reveal i={3} className="rounded-2xl border border-rule bg-raised/85 p-4 @3xl:p-5 flex flex-col justify-between">
          <div>
            <h3 className="m-0 mb-2.5 text-[15px] font-medium text-paper">Anisotropic Voxel Spacing</h3>
            <svg viewBox="0 0 280 86" className="w-full h-[76px] mb-2.5">
              <line x1="18" y1="70" x2="108" y2="70" stroke="rgb(var(--paper) / 0.25)" />
              <line x1="18" y1="12" x2="18" y2="70" stroke="rgb(var(--paper) / 0.25)" />
              <path d="M22 16 Q36 56 102 65" fill="none" stroke="rgb(var(--paper) / 0.72)" strokeWidth="1.3" />
              <path d="M28 16 Q48 50 102 58" fill="none" stroke="rgb(var(--accent))" strokeWidth="1.3" />
              <path d="M124 42 L152 42 M146 37 L152 42 L146 47" fill="none" stroke="rgb(var(--paper) / 0.45)" strokeWidth="1.3" />
              <g transform="translate(176, 12)" stroke="rgb(var(--paper) / 0.55)" fill="none" strokeWidth="1">
                <rect x="0" y="0" width="68" height="58" />
                <line x1="0" y1="19" x2="68" y2="19" />
                <line x1="0" y1="39" x2="68" y2="39" />
                <line x1="17" y1="0" x2="17" y2="58" />
                <line x1="34" y1="0" x2="34" y2="58" />
                <line x1="51" y1="0" x2="51" y2="58" />
              </g>
            </svg>
          </div>
          <p className="m-0 text-[12px] leading-[1.45] text-muted">
            Preserves physical accuracy when axial pixel spacing differs from thick CT z-axis slices (Δz &gt; Δx, Δy).
          </p>
        </Reveal>

        {/* 4. Tumor Exclusion */}
        <Reveal i={4} className="rounded-2xl border border-rule bg-raised/85 p-4 @3xl:p-5 flex flex-col justify-between">
          <div>
            <h3 className="m-0 mb-2.5 text-[15px] font-medium text-paper">Tumor Exclusion</h3>
            <svg viewBox="0 0 280 86" className="w-full h-[76px] mb-2.5">
              <circle cx="72" cy="43" r="28" fill="rgb(var(--paper) / 0.06)" stroke="rgb(var(--paper) / 0.55)" strokeWidth="1.3" />
              <circle cx="83" cy="39" r="10.5" fill="rgb(var(--overtime) / 0.45)" stroke="rgb(var(--overtime))" strokeDasharray="3 2" />
              <path d="M122 43 L150 43 M144 38 L150 43 L144 48" fill="none" stroke="rgb(var(--paper) / 0.45)" strokeWidth="1.3" />
              <circle cx="204" cy="43" r="28" fill="rgb(var(--accent) / 0.14)" stroke="rgb(var(--accent))" strokeWidth="1.3" />
              <circle cx="215" cy="39" r="10.5" fill="rgb(var(--ink))" stroke="rgb(var(--paper) / 0.35)" strokeDasharray="2 2" />
            </svg>
          </div>
          <p className="m-0 text-[12px] leading-[1.45] text-muted">
            Boolean mask subtraction excludes non-functional tumor mass from total functional volume and FLR denominators.
          </p>
        </Reveal>

        {/* 5. Mesh–Voxel Alignment (2-column wide card) */}
        <Reveal i={5} className="@3xl:col-span-2 rounded-2xl border border-rule bg-raised/85 p-4 @3xl:p-5">
          <div className="grid grid-cols-1 @xl:grid-cols-2 gap-5 items-center h-full">
            <div>
              <h3 className="m-0 mb-2 text-[15px] font-medium text-paper">Mesh–Voxel Alignment</h3>
              <p className="m-0 text-[12px] @3xl:text-[13px] leading-[1.5] text-muted">
                Guarantees that the 3D resection plane manipulated in Three.js world space maps identically through the NIfTI affine transform matrix into the physical voxel coordinate lattice.
              </p>
            </div>
            <svg viewBox="0 0 260 86" className="w-full h-[82px]">
              <g transform="translate(18, 8)" stroke="rgb(var(--paper) / 0.28)" fill="none" strokeWidth="0.9">
                <rect x="0" y="0" width="68" height="68" />
                <line x1="34" y1="0" x2="34" y2="68" />
                <line x1="0" y1="34" x2="68" y2="34" />
                <circle cx="34" cy="34" r="19" stroke="rgb(var(--accent))" strokeWidth="1.35" fill="rgb(var(--accent) / 0.14)" />
              </g>
              <path d="M104 42 L134 42 M128 37 L134 42 L128 47" fill="none" stroke="rgb(var(--paper) / 0.45)" strokeWidth="1.3" />
              <g transform="translate(152, 8)" stroke="rgb(var(--paper) / 0.65)" fill="rgb(var(--paper) / 0.05)" strokeWidth="1.1">
                <polygon points="44,4 88,19 44,34 0,19" />
                <polygon points="44,21 88,36 44,51 0,36" stroke="rgb(var(--accent))" fill="rgb(var(--accent) / 0.18)" />
                <polygon points="44,38 88,53 44,68 0,53" />
              </g>
            </svg>
          </div>
        </Reveal>
      </div>
    </SlideShell>
  );
}

/* -------------------------------------------------------------------------- */
/* Slide 11 — Development Roadmap (4-Stage Timeline — Image 3)                */
/* -------------------------------------------------------------------------- */
export function Slide11DevelopmentRoadmap() {
  const { active, isStatic, runKey } = useSlideAnimation();

  const stages = [
    {
      num: '01 / Data Preparation',
      body: 'Curate abdominal CT datasets, standardize NIfTI headers, and extract clean liver & tumor segmentation masks.',
      dotClass: 'bg-paper ring-4 ring-paper/15',
      lineClass: 'bg-paper/35',
    },
    {
      num: '02 / 3D Interaction',
      body: 'Deliver Three.js anatomical layer inspection, real-time orbit controls, and adjustable resection plane widgets.',
      dotClass: 'bg-accent ring-4 ring-accent/20',
      lineClass: 'bg-accent/40',
    },
    {
      num: '03 / Volumetric Computation',
      body: 'Connect interactive plane transforms directly to the Python/NumPy voxel engine for live FLR calculation.',
      dotClass: 'bg-paper/45 ring-4 ring-paper/10',
      lineClass: 'bg-rule',
    },
    {
      num: '04 / Validation and Demonstration',
      body: 'Complete synthetic phantom testing, anisotropic spacing verification, and academic prototype demonstration.',
      dotClass: 'bg-paper/25 ring-4 ring-paper/5',
      lineClass: 'bg-rule/60',
    },
  ];

  return (
    <SlideShell num="11" eyebrow="DEVELOPMENT ROADMAP">
      <div className="col-span-12">
        <Reveal i={0}>
          <h2 className="headline m-0 max-w-none">
            From Concept to Clinical Research.
          </h2>
        </Reveal>
      </div>

      {/* 4-Stage Minimalist Horizontal Timeline (Reference Image 3) */}
      <div className="col-span-12 mt-12 @3xl:mt-16 grid grid-cols-1 @xl:grid-cols-2 @3xl:grid-cols-4 gap-8">
        {stages.map((st, idx) => (
          <Reveal key={st.num} delay={0.18 + idx * 0.1} className="space-y-4">
            <div className="flex items-center gap-3">
              <span className={`h-3.5 w-3.5 rounded-full shrink-0 ${st.dotClass}`} />
              {isStatic ? (
                <div className={`flex-1 h-px ${st.lineClass}`} />
              ) : (
                <motion.div
                  key={`${runKey}-rm-${idx}`}
                  className={`flex-1 h-px origin-left ${st.lineClass}`}
                  initial={{ scaleX: 0 }}
                  animate={active ? { scaleX: 1 } : { scaleX: 0 }}
                  transition={{
                    duration: 0.55,
                    ease: EASE_OUT,
                    delay: active ? 0.4 + idx * 0.14 : 0,
                  }}
                />
              )}
            </div>

            <h3 className="m-0 mono text-[13px] @3xl:text-[14px] font-medium text-paper tracking-[0.02em]">
              {st.num}
            </h3>

            <p className="m-0 text-[13px] @3xl:text-[14px] leading-[1.6] text-muted">
              {st.body}
            </p>
          </Reveal>
        ))}
      </div>

      {/* Research Prototype Notice + Team Attribution */}
      <Reveal i={6} className="col-span-12 mt-12 @3xl:mt-16 border-t border-rule pt-6 flex flex-col gap-3 @3xl:flex-row @3xl:items-end @3xl:justify-between">
        <p className="m-0 text-[12px] @3xl:text-[13px] italic text-faint max-w-[74ch] leading-[1.6]">
          Research Prototype Notice: HepatoPlan is a research-oriented prototype and proposed development pathway built for academic exploration and hackathon demonstration. It is not a clinically validated or regulatory-cleared surgical guidance system.
        </p>
        <div className="mono text-[11px] uppercase tracking-[0.12em] text-muted shrink-0">
          Kampung Team · University of Malaya
        </div>
      </Reveal>
    </SlideShell>
  );
}

/* -------------------------------------------------------------------------- */
/* Slide 12 — MVP Scope & Guardrails                                          */
/* -------------------------------------------------------------------------- */
export function Slide12Roadmap() {
  const { active, isStatic, runKey } = useSlideAnimation();
  const maxVal = 100;
  const baselineY = 372.5;
  const maxBarH = 265;
  const barCenters = [88, 230, 372, 514];
  const barW = 92;

  const nonGoals = [
    'No training segmentation models from scratch',
    'No hospital PACS deployment or patient database',
    'Research prototype — not for clinical diagnosis',
  ];

  return (
    <SlideShell
      num="12"
      eyebrow="MVP SCOPE & GUARDRAILS"
      footnote="Research Prototype Notice: Built for academic exploration and hackathon demonstration—not a regulatory-cleared device."
    >
      <div className="col-span-12 @3xl:col-span-10">
        <Reveal i={0}>
          <h2 className="headline m-0">
            Focused MVP for demo day, clear path to clinical research.
          </h2>
        </Reveal>
      </div>

      <div className="col-span-12 @3xl:col-span-6 mt-6 @3xl:mt-8 self-end">
        <svg
          viewBox="0 0 600 420"
          className="w-full h-auto max-h-[330px] overflow-visible"
          role="img"
          aria-label="Roadmap milestone progress: 01 Data 100%, 02 3D UI 100%, 03 Voxel Engine 85%, 04 Demo & Validation 65%"
        >
          <defs>
            <pattern
              id="roadmap-hatch"
              width="10"
              height="10"
              patternTransform="rotate(45 0 0)"
              patternUnits="userSpaceOnUse"
            >
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="10"
                stroke="rgb(var(--accent) / 0.6)"
                strokeWidth="3"
              />
            </pattern>
          </defs>

          <line
            x1={20}
            x2={580}
            y1={baselineY}
            y2={baselineY}
            stroke="rgb(var(--rule))"
            strokeWidth="1"
          />

          {ROADMAP_PHASES.map((bar, idx) => {
            const cx = barCenters[idx];
            const h = (bar.numeric / maxVal) * maxBarH;
            const y = baselineY - h;
            const x = cx - barW / 2;

            return (
              <g key={bar.phase}>
                {isStatic ? (
                  <rect
                    x={x}
                    y={y}
                    width={barW}
                    height={h}
                    fill={bar.hatched ? 'url(#roadmap-hatch)' : 'rgb(var(--accent))'}
                    stroke={bar.hatched ? 'rgb(var(--accent) / 0.7)' : 'none'}
                    strokeWidth={bar.hatched ? 1.5 : 0}
                  />
                ) : (
                  <motion.rect
                    key={`${runKey}-bar-${idx}`}
                    x={x}
                    y={y}
                    width={barW}
                    height={h}
                    fill={bar.hatched ? 'url(#roadmap-hatch)' : 'rgb(var(--accent))'}
                    stroke={bar.hatched ? 'rgb(var(--accent) / 0.7)' : 'none'}
                    strokeWidth={bar.hatched ? 1.5 : 0}
                    style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}
                    initial={{ scaleY: 0 }}
                    animate={active ? { scaleY: 1 } : { scaleY: 0 }}
                    transition={{
                      duration: 0.8,
                      ease: EASE_OUT,
                      delay: active ? 0.45 + idx * 0.14 : 0,
                    }}
                  />
                )}

                <foreignObject x={cx - 65} y={y - 52} width={130} height={44}>
                  <div className="flex items-end justify-center h-full font-display text-[34px] leading-none text-paper">
                    <CountUp value={bar.label} duration={0.8} delay={0.45 + idx * 0.14} />
                  </div>
                </foreignObject>

                <text
                  x={cx}
                  y={baselineY + 30}
                  textAnchor="middle"
                  className="mono fill-muted text-[13px] tracking-[0.12em]"
                >
                  {bar.phase}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="col-span-12 @3xl:col-span-5 @3xl:col-start-8 mt-8 self-end space-y-7">
        <Reveal i={2}>
          <div className="eyebrow mb-3">4 CORE MVP DELIVERABLES (EFFORT SPLIT)</div>
          <div className="flex h-4 w-full overflow-hidden rounded-[2px] bg-track gap-px">
            {MVP_SPRINT_ALLOCATION.map((seg, idx) =>
              isStatic ? (
                <div
                  key={seg.label}
                  className={`h-full ${seg.swatchClass}`}
                  style={{ width: `${seg.pct}%` }}
                />
              ) : (
                <motion.div
                  key={`${runKey}-seg-${idx}`}
                  className={`h-full origin-left ${seg.swatchClass}`}
                  style={{ width: `${seg.pct}%` }}
                  initial={{ scaleX: 0 }}
                  animate={active ? { scaleX: 1 } : { scaleX: 0 }}
                  transition={{
                    duration: 0.35,
                    ease: EASE_OUT,
                    delay: active ? 0.7 + idx * 0.3 : 0,
                  }}
                />
              )
            )}
          </div>

          <ul className="mt-4 mb-0 list-none p-0 space-y-2 text-[13px] @3xl:text-[14px]">
            {MVP_SPRINT_ALLOCATION.map((seg) => (
              <li key={seg.label} className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2.5 text-paper/90">
                  <span className={`h-2.5 w-2.5 shrink-0 ${seg.swatchClass}`} />
                  {seg.label}
                </span>
                <span className="mono tabular text-muted">{seg.pct}%</span>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal i={4}>
          <div className="eyebrow mb-3">EXPLICIT HACKATHON SCOPE GUARDRAILS</div>
          <ul className="m-0 list-none p-0 border-b border-rule">
            {nonGoals.map((m) => (
              <li
                key={m}
                className="border-t border-rule py-2.5 flex items-center gap-3 mono text-[12px] @3xl:text-[13px] text-paper/90"
              >
                <Flag className="h-3.5 w-3.5 text-accent shrink-0" strokeWidth={1.7} />
                <span>{m}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </SlideShell>
  );
}

/* -------------------------------------------------------------------------- */
/* Slide 13 — Thank You                                                       */
/* -------------------------------------------------------------------------- */
export function Slide13ThankYou() {
  const { active, isStatic, runKey } = useSlideAnimation();
  const [copied, setCopied] = useState(false);

  const words = [
    { text: 'See', accent: false },
    { text: 'beyond', accent: false },
    { text: '2D.', accent: false },
    { text: 'Plan', accent: true },
    { text: 'with', accent: true },
    { text: '3D', accent: true, period: true },
  ];

  const copyTimerRef = useRef<number | null>(null);

  const handleCopy = () => {
    setCopied(true);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);

    const fallbackCopy = () => {
      try {
        const ta = document.createElement('textarea');
        ta.value = DECK_CONFIG.email;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        // ignore
      }
    };

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(DECK_CONFIG.email).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
  };

  return (
    <SlideShell
      num="13"
      eyebrow="THANK YOU"
      background={<WindowDeco opacity={0.05} />}
      bottomSlot={
        <div className="border-t border-rule pt-4 flex flex-col gap-2 @xl:flex-row @xl:items-center @xl:justify-between footnote">
          <span>{DECK_CONFIG.copyright}</span>
          <span className="text-faint">{DECK_CONFIG.creditLabel}</span>
        </div>
      }
    >
      <div className="col-span-12 @3xl:col-span-10">
        <h2
          className="m-0 font-display font-normal leading-[1.0] tracking-[-0.015em] text-paper max-w-[12ch]"
          style={{ fontSize: 'clamp(52px, 8cqw, 148px)' }}
        >
          {words.map((w, wordIdx) => {
            const inner = (
              <>
                <span className={w.accent ? 'italic text-accent' : ''}>{w.text}</span>
                {w.period && <span className="text-paper">.</span>}
              </>
            );
            return (
              <React.Fragment key={wordIdx}>
                {isStatic ? (
                  <span className="inline-block">{inner}</span>
                ) : (
                  <motion.span
                    key={`${runKey}-w-${wordIdx}`}
                    className="inline-block"
                    initial={{ y: 28, opacity: 0 }}
                    animate={active ? { y: 0, opacity: 1 } : { y: 28, opacity: 0 }}
                    transition={{
                      duration: 0.6,
                      ease: EASE_OUT,
                      delay: active ? 0.12 + wordIdx * 0.05 : 0,
                    }}
                  >
                    {inner}
                  </motion.span>
                )}
                {wordIdx < words.length - 1 ? ' ' : ''}
              </React.Fragment>
            );
          })}
        </h2>

        <Reveal delay={0.62} className="mt-9 @3xl:mt-11 flex flex-wrap items-center gap-4">
          <a
            href={`mailto:${DECK_CONFIG.email}`}
            className="group relative inline-block mono text-[20px] @3xl:text-[26px] text-paper no-underline pb-2"
          >
            <span>{DECK_CONFIG.email}</span>
            {isStatic ? (
              <span className="absolute left-0 right-0 bottom-0 h-px bg-accent group-hover:bg-paper transition-colors" />
            ) : (
              <motion.span
                key={`${runKey}-ul`}
                className="absolute left-0 right-0 bottom-0 h-px bg-accent group-hover:bg-paper transition-colors origin-left"
                initial={{ scaleX: 0 }}
                animate={active ? { scaleX: 1 } : { scaleX: 0 }}
                transition={{
                  duration: 0.6,
                  ease: EASE_OUT,
                  delay: active ? 0.92 : 0,
                }}
              />
            )}
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-md border border-rule bg-raised/60 px-3 py-1.5 mono text-[12px] text-muted hover:text-paper hover:border-dot transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-accent" />
                <span className="text-paper">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </Reveal>

        <Reveal delay={0.92} className="mt-7 space-y-1.5 mono text-[13px] text-muted">
          {DECK_CONFIG.closingLines.map((line) => (
            <p key={line} className="m-0">
              {line}
            </p>
          ))}
        </Reveal>
      </div>
    </SlideShell>
  );
}

export const SLIDE_COMPONENTS: React.ComponentType[] = [
  Slide01Title,
  Slide02Problem,
  Slide03Solution,
  Slide04Prototype,
  Slide05Product,
  Slide06Science,
  Slide07Architecture,
  Slide08Volumetry,
  Slide09Competition,
  Slide10Validation,
  Slide11DevelopmentRoadmap,
  Slide12Roadmap,
  Slide13ThankYou,
];
