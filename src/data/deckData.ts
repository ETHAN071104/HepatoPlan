export interface SlideMeta {
  id: number;
  num: string;
  eyebrow: string;
  label: string;
  targetSeconds: number;
  notes: string[];
}

export interface ResectionPlanRow {
  planId: string;
  procedure: string;
  planeSpec: string;
  resected: string;
  remnant: string;
  flr: string;
  status: string;
  risk: 'safe' | 'borderline' | 'high';
}

export interface MathFormulaTier {
  label: string;
  formula: string;
  description: string;
}

export interface CompetitorPoint {
  name: string;
  x: number; // 0..1 left to right
  y: number; // 0..1 bottom to top
}

export const DECK_CONFIG = {
  company: 'HepatoPlan',
  title: 'HepatoPlan — Pitch Deck',
  presenterTitle: 'HepatoPlan — Presenter',
  targetTotalSeconds: 450,
  eyebrowTitle: 'NEXTHORIZON HACKATHON 2026 · UNIVERSITY OF MALAYA · RESEARCH PROTOTYPE',
  tagline: 'See Beyond 2D. Plan with 3D.',
  audienceLine:
    'Interactive 3D liver resection planning & voxel-accurate volumetric analysis',
  liveAppUrl: 'https://hepato-plan.vercel.app/#plan',
  liveHomeUrl: 'https://hepato-plan.vercel.app/',
  /**
   * Paste the YouTube video ID (e.g. 'dQw4w9WgXcQ') or full YouTube URL here when ready.
   * When empty, Slide 09 displays a clean cinema-grade video placeholder frame.
   */
  youtubeUrl: 'https://youtu.be/wfvCGta6vrs',
  metaItems: [
    { label: 'TEAM', value: 'KAMPUNG TEAM (5)' },
    { label: 'DATASET', value: 'MSD TASK03 LIVER' },
    { label: 'STAGE', value: 'MVP PROTOTYPE' },
  ],
  email: 'kampungteam@hepatoplan.dev',
  closingLines: [
    'Kampung Team · University of Malaya',
    'NextHorizon Hackathon 2026 — Interactive 3D Prototype',
    'Research Prototype Notice: Academic exploration only; not clinically cleared.',
  ],
  copyright: '© 2026 HepatoPlan · Kampung Team, University of Malaya.',
  creditLabel: 'NextHorizon Hackathon 2026',
  creditHref: '#1',
};

export const SLIDES: SlideMeta[] = [
  {
    id: 1,
    num: '01',
    eyebrow: 'TITLE',
    label: 'Title',
    targetSeconds: 30,
    notes: [
      'Open strong: HepatoPlan turns 2D liver CT scans into interactive 3D resection planning with live voxel-accurate volumetry.',
      'Point directly to the rotating 3D liver model on the right: the inserted plane splits the liver in real time, highlighting the resected portion in crimson red and the healthy Future Liver Remnant in silver-ice.',
      'Introduce Kampung Team from University of Malaya presenting at NextHorizon Hackathon 2026.',
    ],
  },
  {
    id: 2,
    num: '02',
    eyebrow: 'THE CHALLENGE',
    label: 'The challenge',
    targetSeconds: 45,
    notes: [
      'Walk through the two visual cards: on the left, surgeons normally inspect 240+ flat 2D axial CT slices and must reconstruct 3D vessel and lesion geometry mentally.',
      'On the right, show why millimeter plane shifts matter: Plan A (Standard Cut) preserves 44.2% FLR (safe), whereas Plan B (Extended Cut) drops FLR to an unsafe 21.5%.',
      'Anchor on the 30% clinical healthy FLR benchmark to mitigate post-hepatectomy liver failure (PHLF).',
    ],
  },
  {
    id: 3,
    num: '03',
    eyebrow: 'INTERACTIVE PROTOTYPE',
    label: '3D Prototype',
    targetSeconds: 60,
    notes: [
      'Demonstrate the live 3D workspace right inside the deck: orbit the anatomical liver, toggle layers (Liver, Tumor, Vessels, Plane, Wireframe), and slide Plane Offset & Angle.',
      'Point out how the resected volume dynamically highlights in red along the exact cutting plane while our TypeScript voxel engine recomputes Resected cc, Remaining cc, and FLR % in real time.',
      'Click the three surgical presets (Right Hepatectomy, Extended Right, Segmental Wedge) to show safe vs. high-risk FLR thresholds immediately.',
    ],
  },
  {
    id: 4,
    num: '04',
    eyebrow: 'PLAN COMPARISON',
    label: 'Plan comparison',
    targetSeconds: 45,
    notes: [
      'Highlight the side-by-side plan comparison view on our 1,450 cc reference liver case.',
      'Compare Plan A (Right Hepatectomy, 41.0% FLR, safe) against Plan B (Extended Right, 21.5% FLR, high PHLF risk)—a +283 cc (+19.5% FLR) difference.',
      'Click the filter pills live during Q&A to filter by Safe, Borderline, or High Risk plans.',
    ],
  },
  {
    id: 5,
    num: '05',
    eyebrow: 'CORE SCIENCE',
    label: 'Core science',
    targetSeconds: 50,
    notes: [
      'State our defining architectural principle: "Meshes visualize. Voxels measure."',
      'Explain why: 3D surface meshes give smooth 60 FPS WebGL exploration, but computing volume on a smoothed mesh loses physical CT voxel spacing.',
      'Walk through the three equations powering the Volumetry Engine: half-space plane classification d = (V − P) · N, physical voxel volume |det(A₃ₓ₃)|, and functional FLR excluding tumor mass.',
    ],
  },
  {
    id: 6,
    num: '06',
    eyebrow: 'TECHNICAL ARCHITECTURE',
    label: 'Architecture',
    targetSeconds: 45,
    notes: [
      'Walk left to right across the 6-stage engineering pipeline: Medical CT Dataset -> Medical Image Preprocessing -> Liver Segmentation -> 3D Mesh Reconstruction -> Interactive 3D Visualization -> Voxel-based Volumetric Analysis.',
      'Highlight the clean technology split along the bottom badges: Python, NumPy, NiBabel, and scikit-image power offline medical image processing, while React, Three.js, and TypeScript drive real-time browser visualization and voxel math.',
    ],
  },
  {
    id: 7,
    num: '07',
    eyebrow: 'POSITIONING',
    label: 'Positioning',
    targetSeconds: 40,
    notes: [
      'Position HepatoPlan along two axes: 2D Slice Review to Interactive 3D Resection vertically, and Proprietary Workstation to Browser-Native horizontally.',
      'Hospital radiology workstations offer 3D tools but remain locked to expensive clinical hardware; generic 3D mesh viewers lack calibrated CT voxel volumetry.',
      'HepatoPlan occupies the top-right quadrant: interactive 3D resection with exact voxel-space measurement in an accessible web workspace.',
    ],
  },
  {
    id: 8,
    num: '08',
    eyebrow: 'VALIDATION STRATEGY',
    label: 'Validation strategy',
    targetSeconds: 45,
    notes: [
      'Walk through all five validation pillars built with accuracy in mind: Volume Consistency (V_res + V_rem = 100%), Synthetic Shape Testing against analytical primitives, and Anisotropic Voxel Spacing (Δz > Δx, Δy).',
      'Highlight the bottom two clinical safeguards: Tumor Exclusion (removing non-functional tumor mass from FLR denominators) and Mesh–Voxel Alignment (locking Three.js world space to NIfTI affine coordinates).',
    ],
  },
  {
    id: 9,
    num: '09',
    eyebrow: 'DEMO WALKTHROUGH',
    label: 'YouTube demo',
    targetSeconds: 45,
    notes: [
      'Play the recorded walkthrough video showing the end-to-end HepatoPlan experience from 3D anatomy inspection to real-time plane slicing and FLR comparison.',
      'Highlight the three chapters: 3D mesh & vasculature inspection, interactive resection plane movement, and live voxel FLR safety assessment.',
      'Transition naturally into the next slide so judges can try the live web application themselves.',
    ],
  },
  {
    id: 10,
    num: '10',
    eyebrow: 'LIVE WEB APPLICATION',
    label: 'Try now online',
    targetSeconds: 35,
    notes: [
      'Invite judges and audience members to launch HepatoPlan live in their own browser at https://hepato-plan.vercel.app/#plan.',
      'Click the "Try Now Online" button directly from this slide to jump into the deployed interactive resection planner.',
      'Emphasize zero downloads, zero clinical workstation setup—works immediately on any modern browser.',
    ],
  },
  {
    id: 11,
    num: '11',
    eyebrow: 'THANK YOU',
    label: 'Thank you',
    targetSeconds: 20,
    notes: [
      'Close cleanly with the core tagline: "See beyond 2D. Plan with 3D."',
      'Invite Q&A and remind judges they can copy the team contact email directly from this slide.',
      'Reiterate that HepatoPlan is a research-oriented academic prototype built by Kampung Team at University of Malaya.',
    ],
  },
];

export const PLAN_FILTERS = [
  { id: 'all', label: 'All Plans', count: '5' },
  { id: 'safe', label: 'Safe ≥30%', count: '3' },
  { id: 'borderline', label: 'Borderline', count: '1' },
  { id: 'high', label: 'High Risk', count: '1' },
] as const;

export const RESECTION_PLANS: ResectionPlanRow[] = [
  {
    planId: 'PLAN-A',
    procedure: 'Right Hepatectomy',
    planeSpec: '-6.8 mm / 8°',
    resected: '855 cc',
    remnant: '595 cc',
    flr: '41.0%',
    status: 'Safe threshold',
    risk: 'safe',
  },
  {
    planId: 'PLAN-A2',
    procedure: 'Standard Cut',
    planeSpec: '-12.0 mm / 4°',
    resected: '809 cc',
    remnant: '641 cc',
    flr: '44.2%',
    status: 'Safe threshold',
    risk: 'safe',
  },
  {
    planId: 'PLAN-B',
    procedure: 'Extended Right',
    planeSpec: '+42.5 mm / 14°',
    resected: '1,138 cc',
    remnant: '312 cc',
    flr: '21.5%',
    status: 'High PHLF risk',
    risk: 'high',
  },
  {
    planId: 'PLAN-C',
    procedure: 'Central Wedge',
    planeSpec: '+18.0 mm / 10°',
    resected: '1,064 cc',
    remnant: '386 cc',
    flr: '26.6%',
    status: 'Borderline margin',
    risk: 'borderline',
  },
  {
    planId: 'PLAN-D',
    procedure: 'Segmental Wedge',
    planeSpec: '-57.8 mm / -10°',
    resected: '464 cc',
    remnant: '986 cc',
    flr: '68.0%',
    status: 'Safe threshold',
    risk: 'safe',
  },
];

export const MATH_FORMULAS: MathFormulaTier[] = [
  {
    label: '01 · PLANE CLASSIFICATION',
    formula: 'd = (V − P) · N',
    description:
      'Classifies each voxel coordinate V against plane reference point P and unit normal N to split resected vs. retained tissue.',
  },
  {
    label: '02 · PHYSICAL VOXEL VOLUME',
    formula: 'V_voxel = |det(A₃ₓ₃)|',
    description:
      'Computes exact physical mm³ volume from the 3×3 NIfTI affine matrix, handling anisotropic CT slice thickness accurately.',
  },
  {
    label: '03 · FUTURE LIVER REMNANT',
    formula: 'FLR = (V_rem / V_par) × 100%',
    description:
      'Measures functional remaining parenchyma ratio while excluding non-functional tumor voxels from the denominator.',
  },
];

export const COMPETITORS: CompetitorPoint[] = [
  { name: 'Manual 2D PACS viewers', x: 0.16, y: 0.22 },
  { name: 'Offline Python research scripts', x: 0.44, y: 0.34 },
  { name: 'Hospital 3D radiology workstations', x: 0.22, y: 0.74 },
  { name: 'Generic WebGL mesh viewers', x: 0.78, y: 0.30 },
];
