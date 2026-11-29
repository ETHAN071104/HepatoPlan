import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  Boxes,
  Check,
  Copy,
  Cpu,
  Crop,
  Database,
  ExternalLink,
  FileCheck2,
  GitBranch,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  COMPETITORS,
  DECK_CONFIG,
  MATH_FORMULAS,
  PLAN_FILTERS,
  RESECTION_PLANS,
} from '../data/deckData';
import {
  LiverViewport3D,
  computeVoxelVolumetrics,
  sampleLiverVoxels,
} from './LiverViewport3D';
import {
  CountUp,
  EASE_OUT,
  Reveal,
  SlideShell,
  WindowDeco,
  useSlideAnimation,
} from './MotionPrimitives';

/**
 * Extracts a clean YouTube embed URL from either a raw 11-char video ID or any YouTube watch/share/embed URL.
 */
function toYouTubeEmbedUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return `https://www.youtube.com/embed/${trimmed}?rel=0`;
  }
  const match = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? `https://www.youtube.com/embed/${match[1]}?rel=0` : null;
}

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

      <Reveal i={2} className="col-span-12 @3xl:col-span-6 self-center mt-6 @3xl:mt-0">
        <div
          className="relative h-[280px] @3xl:h-[410px] w-full rounded-2xl border border-rule bg-raised/55 overflow-hidden"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        >
          <span className="pointer-events-none absolute top-3 left-3 h-4 w-4 border-t border-l border-paper/35 rounded-tl-[4px]" />
          <span className="pointer-events-none absolute top-3 right-3 h-4 w-4 border-t border-r border-paper/35 rounded-tr-[4px]" />
          <span className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b border-l border-paper/35 rounded-bl-[4px]" />
          <span className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b border-r border-paper/35 rounded-br-[4px]" />

          <div className="pointer-events-none absolute top-4 left-5 z-10">
            <div className="mono text-[10px] uppercase tracking-[0.12em] text-paper/90">
              Anatomical 3D Liver
            </div>
            <div className="mono text-[10px] text-faint">
              Portal &amp; hepatic vessels · Couinaud I–VIII
            </div>
          </div>

          <div className="pointer-events-none absolute top-4 right-5 z-10 rounded-full border border-rule bg-ink/80 px-2.5 py-1 mono text-[9px] uppercase tracking-[0.12em] text-muted">
            LIVE 3D · DRAG TO ORBIT
          </div>

          <LiverViewport3D
            variant="hero"
            planeOffset={-0.08}
            planeAngle={8}
            liverOpacity={0.58}
            autoRotate
            cameraZ={4.15}
          />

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
            Mentally reconstructing hepatic anatomy and tumour margins from flat CT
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

      <div className="col-span-12 mt-5 @3xl:mt-6 grid grid-cols-1 @3xl:grid-cols-2 gap-5">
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
            <g transform="translate(14, 10)">
              <rect x="0" y="0" width="90" height="78" rx="9" fill="rgb(var(--ink))" stroke="rgb(var(--paper) / 0.2)" strokeWidth="1.2" />
              <ellipse cx="45" cy="39" rx="28" ry="20" fill="rgb(var(--paper) / 0.05)" stroke="rgb(var(--paper) / 0.24)" />
              <rect x="18" y="14" width="90" height="78" rx="9" fill="rgb(var(--surface))" stroke="rgb(var(--paper) / 0.25)" strokeWidth="1.2" />
              <ellipse cx="63" cy="53" rx="29" ry="21" fill="rgb(var(--paper) / 0.06)" stroke="rgb(var(--paper) / 0.28)" />
              <rect x="36" y="28" width="90" height="78" rx="9" fill="rgb(var(--surface))" stroke="rgb(var(--paper) / 0.34)" strokeWidth="1.3" />
              <ellipse cx="81" cy="67" rx="30" ry="22" fill="rgb(var(--paper) / 0.07)" stroke="rgb(var(--paper) / 0.34)" />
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

            <g transform="translate(190, 82)">
              <line x1="0" y1="0" x2="46" y2="0" stroke="rgb(var(--paper) / 0.55)" strokeWidth="1.5" />
              <path d="M39 -6 L47 0 L39 6" fill="none" stroke="rgb(var(--paper) / 0.8)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </g>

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
            <div className="text-center">
              <svg viewBox="0 0 215 128" className="w-full h-[105px] @3xl:h-[118px]">
                <path
                  d="M20 72 C18 36, 48 14, 106 16 L84 110 C54 122, 22 104, 20 72 Z"
                  fill="rgb(var(--overtime) / 0.34)"
                  stroke="rgb(var(--overtime) / 0.85)"
                  strokeWidth="1.3"
                />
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

            <div className="text-center">
              <svg viewBox="0 0 215 128" className="w-full h-[105px] @3xl:h-[118px]">
                <g transform="translate(-5, 0)">
                  <path
                    d="M20 72 C18 36, 48 14, 134 22 L114 98 C82 118, 22 106, 20 72 Z"
                    fill="rgb(var(--overtime) / 0.42)"
                    stroke="rgb(var(--overtime))"
                    strokeWidth="1.3"
                  />
                  <circle cx="58" cy="56" r="8" fill="rgb(var(--overtime))" />
                </g>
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
/* Slide 03 — Introducing HepatoPlan (Live 3D Prototype Workspace)            */
/* -------------------------------------------------------------------------- */
const SURGICAL_PRESETS = {
  right: { label: 'Right Hepatectomy', offset: -0.06, angle: 8 },
  extended: { label: 'Extended Right', offset: 0.42, angle: 12 },
  wedge: { label: 'Segmental Wedge', offset: -0.58, angle: -10 },
} as const;

type PresetKey = keyof typeof SURGICAL_PRESETS;

export function Slide03Prototype() {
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
    { label: 'Target Tumour', dot: 'bg-overtime', checked: showTumor, set: setShowTumor },
    { label: 'Portal & Hepatic Vessels', dot: 'bg-accent', checked: showVessels, set: setShowVessels },
    { label: 'Resection Plane', dot: 'border border-accent bg-accent/30', checked: showPlane, set: setShowPlane },
    { label: 'Wireframe Mesh', dot: 'border border-muted', checked: showWireframe, set: setShowWireframe },
  ];

  return (
    <SlideShell
      num="03"
      eyebrow="INTRODUCING HEPATOPLAN"
      footnote="Browser-based 3D planning workspace: real-time half-space clipping (red = removed, d < 0) & live voxel FLR readouts."
    >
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

      <Reveal
        i={2}
        className="col-span-12 mt-4 rounded-2xl border border-rule bg-raised/90 p-3 shadow-[0_32px_70px_-20px_rgba(0,0,0,0.65)]"
      >
        <div className="grid grid-cols-1 @3xl:grid-cols-12 gap-3">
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

          <div className="@3xl:col-span-6 relative rounded-xl border border-rule bg-ink overflow-hidden flex flex-col justify-between h-[340px] @3xl:h-[420px]">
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
                    {metrics.totalCc.toLocaleString()} mL
                  </div>
                </div>

                <div className="border-b border-rule pb-2">
                  <div className="mono text-[10px] text-overtime">Removed Volume (Red)</div>
                  <div className="font-display text-[28px] leading-none text-overtime tabular mt-0.5">
                    {metrics.resectedCc.toLocaleString()} mL
                  </div>
                </div>

                <div className="border-b border-rule pb-2">
                  <div className="mono text-[10px] text-muted">Remaining Volume (Healthy)</div>
                  <div className="font-display text-[28px] leading-none text-paper tabular mt-0.5">
                    {metrics.remainingCc.toLocaleString()} mL
                  </div>
                </div>
              </div>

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

            <div className="border-t border-rule pt-2.5 flex items-center justify-between mono text-[10px] text-faint">
              <span>Tumour capture</span>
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
/* Slide 04 — Plan Comparison Workspace                                       */
/* -------------------------------------------------------------------------- */
export function Slide04Product() {
  const { active, isStatic, runKey } = useSlideAnimation();
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'safe' | 'borderline' | 'high'>('all');
  const [filterInteracted, setFilterInteracted] = useState(false);

  const bullets = [
    'Explore reconstructed liver & tumour anatomy in 3D',
    'Manipulate resection plane position (mm) and angle (°)',
    'Balance tumour removal against remaining healthy FLR',
  ];

  const visibleRows = useMemo(() => {
    if (selectedFilter === 'all') return RESECTION_PLANS;
    return RESECTION_PLANS.filter((r) => r.risk === selectedFilter);
  }, [selectedFilter]);

  const windowContent = (
    <div className="rounded-[14px] border border-rule bg-raised shadow-[0_40px_80px_-20px_rgba(0,0,0,0.6)] overflow-hidden">
      <div className="relative flex items-center px-4 py-3 border-b border-rule">
        <div className="flex items-center gap-2" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-dot" />
          <span className="h-2 w-2 rounded-full bg-dot" />
          <span className="h-2 w-2 rounded-full bg-dot" />
        </div>
        <span className="mono text-[11px] text-muted absolute left-1/2 -translate-x-1/2 whitespace-nowrap">
          HepatoPlan Comparison Queue — MSD-03-042 (1,450 mL)
        </span>
      </div>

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

      <div className="flex items-center justify-between px-4 py-3 mono text-[12px]">
        <span className="text-muted">Plan A vs Plan B delta</span>
        <span className="tabular text-paper font-medium">+283 mL (+19.5% FLR)</span>
      </div>
    </div>
  );

  return (
    <SlideShell num="04" eyebrow="PLAN COMPARISON">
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
/* Slide 05 — Technical Implementation (6-Node Python -> Web Worker Pipeline) */
/* -------------------------------------------------------------------------- */
export function Slide05Architecture() {
  const { active, isStatic, runKey } = useSlideAnimation();

  const nodes = [
    {
      label: 'MSD Task03 Liver',
      sub: 'Paired CT + masks',
      Icon: Database,
      accent: false,
    },
    {
      label: 'NIfTI Alignment Check',
      sub: 'Verify mask & scan',
      Icon: FileCheck2,
      accent: false,
    },
    {
      label: 'Empty-Space Trimming',
      sub: 'Tight liver ROI',
      Icon: Crop,
      accent: false,
    },
    {
      label: '3D Surface Meshes',
      sub: 'Liver & tumours',
      Icon: Box,
      accent: false,
    },
    {
      label: 'Compact Voxel Grid',
      sub: 'Labelled 3D units',
      Icon: Boxes,
      accent: true,
    },
    {
      label: 'Web Worker Engine',
      sub: 'Live mL & FLR %',
      Icon: Cpu,
      accent: true,
      highlightCard: true,
    },
  ];

  const stack = [
    { name: 'Python', frontend: false },
    { name: 'NumPy', frontend: false },
    { name: 'NiBabel', frontend: false },
    { name: 'scikit-image', frontend: false },
    { name: 'React', frontend: true },
    { name: 'Three.js', frontend: true },
    { name: 'TypeScript', frontend: true },
    { name: 'Web Worker', frontend: true },
  ];

  return (
    <SlideShell
      num="05"
      eyebrow="TECHNICAL IMPLEMENTATION"
      footnote="Offline Python NIfTI preprocessing generates dual outputs (meshes + compact voxel grid) for our real-time browser engine."
    >
      <div className="col-span-12">
        <Reveal i={0}>
          <h2 className="headline m-0 max-w-none">
            Building the Foundation: CT Masks to Live Web Engine.
          </h2>
        </Reveal>
      </div>

      <div className="col-span-12 mt-9 @3xl:mt-12">
        <div className="grid grid-cols-2 @xl:grid-cols-3 @3xl:grid-cols-6 gap-4 items-stretch">
          {nodes.map((node, idx) => {
            const Icon = node.Icon;
            const cardInner = (
              <div
                className={`relative h-full min-h-[172px] @3xl:min-h-[196px] rounded-2xl border p-4 @3xl:p-5 flex flex-col items-center justify-center text-center transition-colors ${
                  node.highlightCard
                    ? 'border-accent/60 bg-raised shadow-[0_0_32px_-12px_rgb(var(--accent)/0.35)]'
                    : 'border-rule bg-raised/85 hover:border-dot'
                }`}
              >
                <div
                  className={`h-11 w-11 rounded-xl border flex items-center justify-center mb-3.5 ${
                    node.highlightCard
                      ? 'border-accent/45 bg-accent/15 text-accent'
                      : node.accent
                      ? 'border-rule bg-surface text-accent'
                      : 'border-rule bg-surface text-paper'
                  }`}
                >
                  <Icon className="h-5 w-5" strokeWidth={1.6} />
                </div>

                <h3 className="m-0 text-[13px] @3xl:text-[14px] font-medium text-paper leading-[1.3]">
                  {node.label}
                </h3>
                <p className="m-0 mt-1.5 mono text-[10px] text-muted">{node.sub}</p>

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

      <Reveal i={5} className="col-span-12 mt-8 @3xl:mt-10 flex flex-wrap items-center justify-center gap-2.5">
        {stack.map((tech) => (
          <span
            key={tech.name}
            className={`rounded-xl border px-3.5 py-1.5 mono text-[12px] @3xl:text-[13px] ${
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
/* Slide 06 — Web Worker & Volumetric Science (Meshes vs. Voxels)             */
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
      eyebrow="WEB WORKER & VOLUMETRY"
      footnote="Zero UI blocking: main thread draws 3D meshes at 60 FPS while the Web Worker counts non-tumour voxel centres in memory."
    >
      <div className="col-span-12 @3xl:col-span-6 flex flex-col justify-center">
        <Reveal i={0}>
          <h2
            className="headline m-0 max-w-[16ch]"
            style={{ fontSize: 'clamp(32px, 4.1cqw, 62px)' }}
          >
            Meshes visualize. <em className="italic text-accent">Voxels</em> measure.
          </h2>
        </Reveal>

        {/* Compact Main Thread <-> Web Worker Split Strip */}
        <Reveal i={1} className="mt-4 rounded-xl border border-rule bg-raised/90 p-3 flex flex-wrap items-center justify-between gap-2 mono text-[11px]">
          <span className="text-paper">Main Thread · Three.js 60 FPS</span>
          <span className="text-accent">⇄ Plane (P, N) / mL ⇄</span>
          <span className="text-paper">Web Worker · Voxel Grid</span>
        </Reveal>

        <div className="mt-4 border-b border-rule">
          {MATH_FORMULAS.map((tier, s) => (
            <Reveal
              key={tier.label}
              i={2 + s}
              className="border-t border-rule py-2.5 @3xl:py-3 flex items-start gap-3"
            >
              <span
                className={`mt-1.5 h-3 w-3 rounded-full shrink-0 ${
                  s === 0
                    ? 'border border-paper/35 bg-transparent'
                    : s === 1
                    ? 'border border-paper/60 bg-well'
                    : 'bg-accent'
                }`}
                aria-hidden="true"
              />
              <div>
                <div className="mono text-[10px] uppercase tracking-[0.12em] text-faint">
                  {tier.label}
                </div>
                <div
                  className="mt-0.5 mono text-paper leading-tight"
                  style={{ fontSize: 'clamp(14px, 1.35cqw, 18px)' }}
                >
                  {tier.formula}
                </div>
                <p className="mt-1 mb-0 text-[12px] leading-[1.4] text-muted max-w-[44ch]">
                  {tier.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      <div className="col-span-12 @3xl:col-span-6 flex items-center justify-center mt-6 @3xl:mt-0">
        <div className="relative aspect-square w-[280px] @3xl:w-[min(100%,54vh)]">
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
              d &lt; 0 · REMOVED (mL)
            </text>
            <text x={480} y={502} textAnchor="middle" className="mono fill-accent text-[13px]">
              d ≥ 0 · REMAINING (mL)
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
/* Slide 07 — Why This Matters: Beyond a 3D Model (Positioning Quadrant)      */
/* -------------------------------------------------------------------------- */
export function Slide07Competition() {
  const { active, isStatic, runKey } = useSlideAnimation();
  const differentiators = [
    'Interactive plane exploration, not a passive 3D viewer',
    'Calibrated CT voxel volumetry directly in the browser',
    'Research prototype today—built as a foundation to grow on',
  ];

  const crosshairs = [
    { x1: 300, y1: 300, x2: 300, y2: 36 },
    { x1: 300, y1: 300, x2: 300, y2: 564 },
    { x1: 300, y1: 300, x2: 36, y2: 300 },
    { x1: 300, y1: 300, x2: 564, y2: 300 },
  ];

  return (
    <SlideShell
      num="07"
      eyebrow="WHY THIS MATTERS"
      footnote="Planning & visualization prototype—not a clinically validated diagnostic system."
    >
      <div className="col-span-12 @3xl:col-span-5 flex flex-col justify-center">
        <Reveal i={0}>
          <h2 className="headline m-0">
            Beyond a 3D model: <em className="italic text-accent">interactive</em> surgical planning.
          </h2>
        </Reveal>

        <div className="mt-7 border-b border-rule">
          {differentiators.map((item, idx) => (
            <Reveal
              key={item}
              i={1 + idx}
              className="border-t border-rule py-3.5 flex items-center gap-3.5 text-[14px] @3xl:text-[15px] text-paper"
            >
              <Check className="h-4 w-4 text-accent shrink-0" strokeWidth={2} />
              <span>{item}</span>
            </Reveal>
          ))}
        </div>
      </div>

      <div className="col-span-12 @3xl:col-span-7 flex items-center justify-center mt-8 @3xl:mt-0">
        <div className="relative aspect-square w-full max-w-[380px] @3xl:max-w-none @3xl:w-[min(100%,58vh)]">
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
/* Slide 08 — Validation Strategy (5 Scientific Diagram Cards)                */
/* -------------------------------------------------------------------------- */
export function Slide08Validation() {
  return (
    <SlideShell
      num="08"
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

      <div className="col-span-12 mt-6 @3xl:mt-7 grid grid-cols-1 @xl:grid-cols-2 @3xl:grid-cols-3 gap-4">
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

        <Reveal i={4} className="rounded-2xl border border-rule bg-raised/85 p-4 @3xl:p-5 flex flex-col justify-between">
          <div>
            <h3 className="m-0 mb-2.5 text-[15px] font-medium text-paper">Tumour Exclusion</h3>
            <svg viewBox="0 0 280 86" className="w-full h-[76px] mb-2.5">
              <circle cx="72" cy="43" r="28" fill="rgb(var(--paper) / 0.06)" stroke="rgb(var(--paper) / 0.55)" strokeWidth="1.3" />
              <circle cx="83" cy="39" r="10.5" fill="rgb(var(--overtime) / 0.45)" stroke="rgb(var(--overtime))" strokeDasharray="3 2" />
              <path d="M122 43 L150 43 M144 38 L150 43 L144 48" fill="none" stroke="rgb(var(--paper) / 0.45)" strokeWidth="1.3" />
              <circle cx="204" cy="43" r="28" fill="rgb(var(--accent) / 0.14)" stroke="rgb(var(--accent))" strokeWidth="1.3" />
              <circle cx="215" cy="39" r="10.5" fill="rgb(var(--ink))" stroke="rgb(var(--paper) / 0.35)" strokeDasharray="2 2" />
            </svg>
          </div>
          <p className="m-0 text-[12px] leading-[1.45] text-muted">
            Boolean mask subtraction excludes non-functional tumour mass from total functional volume and FLR denominators.
          </p>
        </Reveal>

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
/* Slide 09 — Future Direction (Automated Segmentation + Vascular-Aware)      */
/* -------------------------------------------------------------------------- */
export function Slide09FutureDirection() {
  const autoSegPoints = [
    'Move beyond prepared datasets: upload custom patient CT scans directly',
    'Teacher–student training loop to generalize past small labelled datasets (building on FDA 510(k)-cleared AI precedents)',
    'Human-reviewed validation and multi-scanner robustness before clinical reliance',
  ];

  const vascularPoints = [
    'Reconstruct portal and hepatic vascular trees alongside liver & tumour meshes',
    'Reveal spatial proximity between major blood vessels and proposed cut planes',
    'Deliberately scoped out of MVP to perfect core 3D workflow and voxel math first',
  ];

  return (
    <SlideShell
      num="09"
      eyebrow="FUTURE DIRECTION"
      footnote="Deliberate scoping: core 3D interaction & voxel volumetry first, followed by AI segmentation & vascular reconstruction."
    >
      <div className="col-span-12">
        <Reveal i={0}>
          <h2
            className="headline m-0 max-w-none"
            style={{ fontSize: 'clamp(34px, 4.3cqw, 66px)' }}
          >
            Where HepatoPlan goes <em className="italic text-accent">next</em>.
          </h2>
        </Reveal>
      </div>

      {/* Two Major Future Direction Cards */}
      <div className="col-span-12 mt-6 @3xl:mt-7 grid grid-cols-1 @3xl:grid-cols-2 gap-5">
        {/* Direction 01: Automated Anatomical Segmentation */}
        <Reveal i={1} className="rounded-2xl border border-rule bg-raised/90 p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 mono text-[10px] uppercase tracking-[0.14em] text-accent">
                <Sparkles className="h-3.5 w-3.5" />
                DIRECTION 01 · AI PIPELINE
              </span>
              <span className="rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 mono text-[10px] text-paper">
                FDA 510(k) Precedent
              </span>
            </div>

            <h3 className="mt-3 mb-3 font-display text-[26px] @3xl:text-[30px] font-normal leading-tight text-paper">
              Automated Anatomical Segmentation
            </h3>

            {/* Teacher-Student Pipeline Visual Diagram */}
            <svg
              viewBox="0 0 480 96"
              className="w-full h-[86px] mb-3.5"
              role="img"
              aria-label="Raw CT upload to Teacher-Student AI segmentation and human-reviewed mask validation"
            >
              {/* Node 1: Raw CT */}
              <rect x="6" y="18" width="96" height="58" rx="10" fill="rgb(var(--ink))" stroke="rgb(var(--rule))" strokeWidth="1.2" />
              <text x="54" y="44" textAnchor="middle" className="mono fill-paper text-[10px]">RAW CT SCAN</text>
              <text x="54" y="60" textAnchor="middle" className="mono fill-muted text-[9px]">Custom Upload</text>

              <path d="M108 47 L132 47 M126 42 L132 47 L126 52" fill="none" stroke="rgb(var(--paper) / 0.45)" strokeWidth="1.3" />

              {/* Node 2: Teacher -> Student */}
              <rect x="138" y="8" width="160" height="78" rx="12" fill="rgb(var(--accent) / 0.1)" stroke="rgb(var(--accent) / 0.7)" strokeWidth="1.3" />
              <text x="218" y="32" textAnchor="middle" className="mono fill-accent text-[10px]">TEACHER MODEL</text>
              <line x1="158" y1="45" x2="278" y2="45" stroke="rgb(var(--accent) / 0.35)" strokeDasharray="3 3" />
              <text x="218" y="64" textAnchor="middle" className="mono fill-paper text-[10px]">STUDENT MODEL</text>
              <text x="218" y="78" textAnchor="middle" className="mono fill-muted text-[8.5px]">Pseudo-labels + Review</text>

              <path d="M304 47 L328 47 M322 42 L328 47 L322 52" fill="none" stroke="rgb(var(--paper) / 0.45)" strokeWidth="1.3" />

              {/* Node 3: Validated Masks */}
              <rect x="334" y="18" width="140" height="58" rx="10" fill="rgb(var(--ink))" stroke="rgb(var(--paper) / 0.45)" strokeWidth="1.2" />
              <text x="404" y="44" textAnchor="middle" className="mono fill-paper text-[10px]">VALIDATED MASKS</text>
              <text x="404" y="60" textAnchor="middle" className="mono fill-accent text-[9px]">Liver + Tumour 3D</text>
            </svg>

            <ul className="m-0 list-none p-0 space-y-2.5">
              {autoSegPoints.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5 text-[12.5px] @3xl:text-[13px] leading-[1.45] text-muted">
                  <span className="mt-[8px] h-px w-3.5 bg-accent shrink-0" aria-hidden="true" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        {/* Direction 02: Vascular-Aware Surgical Planning */}
        <Reveal i={2} className="rounded-2xl border border-rule bg-raised/90 p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 mono text-[10px] uppercase tracking-[0.14em] text-overtime">
                <GitBranch className="h-3.5 w-3.5" />
                DIRECTION 02 · ANATOMICAL SAFETY
              </span>
              <span className="rounded-full border border-rule bg-surface px-2.5 py-0.5 mono text-[10px] text-muted">
                Portal &amp; Hepatic Trees
              </span>
            </div>

            <h3 className="mt-3 mb-3 font-display text-[26px] @3xl:text-[30px] font-normal leading-tight text-paper">
              Vascular-Aware Surgical Planning
            </h3>

            {/* Vascular Proximity Visual Diagram */}
            <svg
              viewBox="0 0 480 96"
              className="w-full h-[86px] mb-3.5"
              role="img"
              aria-label="Liver silhouette with reconstructed portal and hepatic vascular branches showing proximity to a resection plane"
            >
              {/* Liver Outline */}
              <path
                d="M78 66 C74 30, 114 10, 206 14 C274 17, 356 32, 356 48 C356 64, 294 70, 248 80 C200 90, 134 92, 92 84 C80 81, 79 74, 78 66 Z"
                fill="rgb(var(--ink))"
                stroke="rgb(var(--paper) / 0.35)"
                strokeWidth="1.2"
              />
              {/* Portal Vein Tree (Accent Blue) */}
              <g fill="none" stroke="rgb(var(--accent))" strokeLinecap="round">
                <path d="M214 90 C212 68, 204 56, 170 46" strokeWidth="3" />
                <path d="M170 46 C144 38, 120 44, 102 58" strokeWidth="2" />
                <path d="M212 64 C244 50, 286 44, 326 44" strokeWidth="2.4" />
              </g>
              {/* Hepatic Veins (Silver-White) */}
              <g fill="none" stroke="rgb(var(--paper) / 0.8)" strokeLinecap="round">
                <path d="M220 14 C190 28, 162 42, 136 62" strokeWidth="2.2" />
                <path d="M220 14 C252 28, 288 38, 320 48" strokeWidth="2" />
              </g>
              {/* Tumour */}
              <circle cx="142" cy="46" r="10" fill="rgb(var(--overtime) / 0.55)" stroke="rgb(var(--overtime))" strokeWidth="1.2" />
              {/* Resection Plane + Vessel Proximity Ring */}
              <line x1="208" y1="6" x2="184" y2="92" stroke="rgb(var(--overtime))" strokeWidth="1.8" strokeDasharray="4 3" />
              <circle cx="195" cy="54" r="9" fill="none" stroke="rgb(var(--overtime))" strokeWidth="1.4" />

              {/* Labels */}
              <text x="386" y="34" className="mono fill-paper text-[9.5px]">Hepatic Veins</text>
              <text x="386" y="52" className="mono fill-accent text-[9.5px]">Portal Veins</text>
              <text x="386" y="70" className="mono fill-overtime text-[9.5px]">Vessel Proximity</text>
            </svg>

            <ul className="m-0 list-none p-0 space-y-2.5">
              {vascularPoints.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5 text-[12.5px] @3xl:text-[13px] leading-[1.45] text-muted">
                  <span className="mt-[8px] h-px w-3.5 bg-overtime shrink-0" aria-hidden="true" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </SlideShell>
  );
}

/* -------------------------------------------------------------------------- */
/* Slide 10 — YouTube Demo Walkthrough (Dedicated Video Slide)                */
/* -------------------------------------------------------------------------- */
export function Slide10DemoVideo() {
  const { active, isStatic } = useSlideAnimation();
  const embedUrl = useMemo(() => toYouTubeEmbedUrl(DECK_CONFIG.youtubeUrl), []);

  const chapters = [
    { num: '01', title: '3D Anatomy Inspection', detail: 'Explore liver parenchyma, tumour & margins' },
    { num: '02', title: 'Interactive Plane Slicing', detail: 'Adjust resection offset & angle in real time' },
    { num: '03', title: 'Web Worker Voxel FLR', detail: 'Compare removed & remaining mL live at 60 FPS' },
  ];

  return (
    <SlideShell
      num="10"
      eyebrow="LIVE WALKTHROUGH"
      footnote="Full HD walkthrough video · Watch on YouTube: https://youtu.be/wfvCGta6vrs"
    >
      <div className="col-span-12 @3xl:col-span-4 flex flex-col justify-center">
        <Reveal i={0}>
          <h2 className="headline m-0">
            Watch HepatoPlan <em className="italic text-accent">in action</em>.
          </h2>
        </Reveal>

        <Reveal i={1} className="mt-4">
          <p className="body-copy m-0 text-[14px] @3xl:text-[15px]">
            Rather than just telling you about it—let us walk through our live
            prototype from CT anatomy to real-time volumetric resection.
          </p>
        </Reveal>

        <div className="mt-6 border-b border-rule">
          {chapters.map((ch, idx) => (
            <Reveal
              key={ch.num}
              i={2 + idx}
              className="border-t border-rule py-3 flex items-baseline gap-3"
            >
              <span className="mono text-[11px] text-accent shrink-0">{ch.num}</span>
              <div>
                <div className="text-[13px] @3xl:text-[14px] font-medium text-paper">
                  {ch.title}
                </div>
                <div className="text-[12px] text-muted mt-0.5">{ch.detail}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      <Reveal i={2} className="col-span-12 @3xl:col-span-8 self-center mt-8 @3xl:mt-0">
        <div className="rounded-2xl border border-rule bg-raised/90 overflow-hidden shadow-[0_40px_80px_-20px_rgba(0,0,0,0.65)]">
          <div className="flex items-center justify-between px-4 py-3 border-b border-rule bg-surface">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-overtime" />
              <span className="mono text-[11px] uppercase tracking-[0.14em] text-muted">
                YOUTUBE · HEPATOPLAN DEMO WALKTHROUGH
              </span>
            </div>
            <span className="mono text-[10px] text-faint">16:9 HD</span>
          </div>

          <div className="relative aspect-video w-full bg-ink">
            {embedUrl && active && !isStatic ? (
              <iframe
                src={embedUrl}
                title="HepatoPlan Demo Video"
                className="absolute inset-0 h-full w-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            ) : (
              <div
                className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 50% 45%, rgb(var(--accent) / 0.16), transparent 65%)',
                }}
              >
                <div className="h-20 w-20 rounded-full border border-accent/60 bg-accent/15 text-paper flex items-center justify-center shadow-[0_0_48px_rgb(var(--accent)/0.4)]">
                  <Play className="h-8 w-8 fill-paper text-paper ml-1" />
                </div>
                <div className="mt-6 font-display text-[32px] leading-tight text-paper">
                  HepatoPlan — 3D Resection Demo
                </div>
                <p className="mt-2 mb-0 mono text-[12px] text-muted">
                  youtube.com/watch?v=wfvCGta6vrs
                </p>
              </div>
            )}
          </div>
        </div>
      </Reveal>
    </SlideShell>
  );
}

/* -------------------------------------------------------------------------- */
/* Slide 11 — Try Now Online (Functional Live App CTA + Website Screenshot)   */
/* -------------------------------------------------------------------------- */
export function Slide11TryOnline() {
  const [copiedUrl, setCopiedUrl] = useState(false);
  const timerRef = useRef<number | null>(null);

  const handleCopyUrl = () => {
    setCopiedUrl(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopiedUrl(false), 2000);

    const fallback = () => {
      try {
        const ta = document.createElement('textarea');
        ta.value = DECK_CONFIG.liveAppUrl;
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
      navigator.clipboard.writeText(DECK_CONFIG.liveAppUrl).catch(fallback);
    } else {
      fallback();
    }
  };

  return (
    <SlideShell
      num="11"
      eyebrow="LIVE WEB APPLICATION"
      background={<WindowDeco opacity={0.06} />}
      footnote="Deployed live on Vercel · Research prototype built by Kampung Team (University of Malaya)."
    >
      <div className="col-span-12 @3xl:col-span-5 flex flex-col justify-center">
        <Reveal i={0}>
          <h2 className="headline m-0 max-w-[13ch]">
            Try HepatoPlan <em className="italic text-accent">live online</em>.
          </h2>
        </Reveal>

        <Reveal i={1} className="mt-5">
          <p className="body-copy m-0">
            Explore our deployed 3D hepatic resection planning workspace directly in
            your browser—inspect patient anatomy, adjust cut trajectories, and test
            real-time volumetric analysis yourself.
          </p>
        </Reveal>

        <Reveal i={2} className="mt-7 flex flex-wrap items-center gap-3">
          <a
            href={DECK_CONFIG.liveAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 rounded-full bg-accent px-6 py-3 text-[15px] font-medium text-paper no-underline shadow-[0_12px_36px_-8px_rgb(var(--accent)/0.65)] hover:brightness-110 transition-all"
          >
            <span>Try Now Online</span>
            <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} />
          </a>

          <button
            type="button"
            onClick={handleCopyUrl}
            className="inline-flex items-center gap-2 rounded-full border border-rule bg-raised px-4 py-3 mono text-[12px] text-muted hover:text-paper hover:border-dot transition-colors cursor-pointer"
          >
            {copiedUrl ? (
              <>
                <Check className="h-3.5 w-3.5 text-accent" />
                <span className="text-paper">Link Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy URL</span>
              </>
            )}
          </button>
        </Reveal>

        <Reveal i={3} className="mt-5">
          <a
            href={DECK_CONFIG.liveHomeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 mono text-[13px] text-muted hover:text-paper no-underline transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5 text-accent shrink-0" />
            <span>{DECK_CONFIG.liveHomeUrl}</span>
          </a>
        </Reveal>
      </div>

      <Reveal i={3} className="col-span-12 @3xl:col-span-7 self-center mt-8 @3xl:mt-0">
        <div className="rounded-2xl border border-rule bg-raised/90 overflow-hidden shadow-[0_36px_80px_-20px_rgba(0,0,0,0.7)]">
          <div className="flex items-center gap-3 px-4 py-2.5 border-b border-rule bg-surface">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-dot" />
              <span className="h-2.5 w-2.5 rounded-full bg-dot" />
              <span className="h-2.5 w-2.5 rounded-full bg-dot" />
            </div>
            <a
              href={DECK_CONFIG.liveHomeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 truncate rounded-md border border-rule bg-ink px-3 py-1 mono text-[11px] text-paper/85 no-underline hover:border-accent/60 transition-colors"
            >
              hepato-plan.vercel.app
            </a>
            <a
              href={DECK_CONFIG.liveAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 mono text-[11px] text-accent hover:text-paper no-underline transition-colors shrink-0"
            >
              <span>Open App</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>

          <a
            href={DECK_CONFIG.liveHomeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative block bg-ink overflow-hidden"
            aria-label="Open HepatoPlan live website"
          >
            <img
              src="./hepatoplan-web-preview.png"
              alt="HepatoPlan live web application screenshot showing See Beyond 2D. Plan in 3D and interactive 3D liver demo"
              className="block w-full aspect-[16/10] object-cover object-top transition-transform duration-500 group-hover:scale-[1.015]"
            />
          </a>
        </div>
      </Reveal>
    </SlideShell>
  );
}

/* -------------------------------------------------------------------------- */
/* Slide 12 — Thank You (Dedicated Closing Slide)                             */
/* -------------------------------------------------------------------------- */
export function Slide12ThankYou() {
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
      num="12"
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
  Slide03Prototype,
  Slide04Product,
  Slide05Architecture,
  Slide06Science,
  Slide07Competition,
  Slide08Validation,
  Slide09FutureDirection,
  Slide10DemoVideo,
  Slide11TryOnline,
  Slide12ThankYou,
];
