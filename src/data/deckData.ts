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

export interface TeamPod {
  initials: string;
  name: string;
  role: string;
  bio: string;
  featured?: boolean;
}

export interface CompetitorPoint {
  name: string;
  x: number; // 0..1 left to right
  y: number; // 0..1 bottom to top
}

export interface FlrCurvePoint {
  offsetMm: string;
  label: string;
  flr: number;
  remnantCc: number;
  resectedCc: number;
  status: 'Safe' | 'Borderline' | 'High Risk';
}

export const DECK_CONFIG = {
  company: 'HepatoPlan',
  title: 'HepatoPlan — Pitch Deck',
  presenterTitle: 'HepatoPlan — Presenter',
  targetTotalSeconds: 540,
  eyebrowTitle: 'NEXTHORIZON HACKATHON 2026 · UNIVERSITY OF MALAYA · RESEARCH PROTOTYPE',
  tagline: 'See Beyond 2D. Plan with 3D.',
  audienceLine:
    'Interactive 3D liver resection planning & voxel-accurate volumetric analysis',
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
    eyebrow: 'OUR SOLUTION',
    label: 'Our solution',
    targetSeconds: 40,
    notes: [
      'Walk through the three core capabilities: Reconstruct, Resect, Quantify.',
      'Map cleanly to the five-step clinical workflow: Select a CT case, Inspect 3D anatomy, Adjust the resection plane, Measure voxel volumes, and Compare alternative plans.',
      'Transition directly into our live interactive 3D prototype on the next slide.',
    ],
  },
  {
    id: 4,
    num: '04',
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
    id: 5,
    num: '05',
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
    id: 6,
    num: '06',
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
    id: 7,
    num: '07',
    eyebrow: 'TECHNICAL ARCHITECTURE',
    label: 'Architecture',
    targetSeconds: 45,
    notes: [
      'Walk left to right across the 6-stage engineering pipeline: Medical CT Dataset -> Medical Image Preprocessing -> Liver Segmentation -> 3D Mesh Reconstruction -> Interactive 3D Visualization -> Voxel-based Volumetric Analysis.',
      'Highlight the clean technology split along the bottom badges: Python, NumPy, NiBabel, and scikit-image power offline medical image processing, while React, Three.js, and TypeScript drive real-time browser visualization and voxel math.',
    ],
  },
  {
    id: 8,
    num: '08',
    eyebrow: 'VOLUMETRIC SENSITIVITY',
    label: 'Volumetric sensitivity',
    targetSeconds: 50,
    notes: [
      'Show how Future Liver Remnant (FLR %) responds continuously as the surgeon shifts the resection plane from Left Lateral (-58 mm) to Extended Right (+52 mm).',
      'Point to the dashed 30% clinical safety threshold—hover along the curve to inspect exact remaining cc and resected cc at any millimeter offset.',
      'Reiterate speed: voxel classification runs in under 16 ms so surgeons compare plans interactively without waiting for batch jobs.',
    ],
  },
  {
    id: 9,
    num: '09',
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
    id: 10,
    num: '10',
    eyebrow: 'VALIDATION STRATEGY',
    label: 'Validation strategy',
    targetSeconds: 45,
    notes: [
      'Walk through all five validation pillars built with accuracy in mind: Volume Consistency (V_res + V_rem = 100%), Synthetic Shape Testing against analytical primitives, and Anisotropic Voxel Spacing (Δz > Δx, Δy).',
      'Highlight the bottom two clinical safeguards: Tumor Exclusion (removing non-functional tumor mass from FLR denominators) and Mesh–Voxel Alignment (locking Three.js world space to NIfTI affine coordinates).',
    ],
  },
  {
    id: 11,
    num: '11',
    eyebrow: 'DEVELOPMENT ROADMAP',
    label: 'Roadmap',
    targetSeconds: 40,
    notes: [
      'Walk through the four-stage pathway from concept to clinical research: 01 Data Preparation, 02 3D Interaction, 03 Volumetric Computation, and 04 Validation and Demonstration.',
      'Emphasize what is already live today (Stages 01 and 02) and how Stages 03 and 04 bridge our browser prototype into rigorous phantom validation.',
      'Call out the Research Prototype Notice clearly: HepatoPlan is built for academic exploration and hackathon demonstration, not clinical diagnosis.',
    ],
  },
  {
    id: 12,
    num: '12',
    eyebrow: 'MVP SCOPE & GUARDRAILS',
    label: 'MVP scope',
    targetSeconds: 40,
    notes: [
      'Be disciplined about hackathon scope: our MVP delivers four concrete capabilities—pre-processed CT case loading, rotatable 3D liver, adjustable resection plane, and live FLR comparison.',
      'Explicitly state what we are NOT building in 72 hours: no training segmentation models from scratch, no hospital PACS integration, and no clinical diagnosis claims.',
    ],
  },
  {
    id: 13,
    num: '13',
    eyebrow: 'THANK YOU',
    label: 'Thank you',
    targetSeconds: 20,
    notes: [
      'Close with the core tagline: "See beyond 2D. Plan with 3D."',
      'Invite judges to jump back to Slide 04 to test the live 3D resection workspace firsthand.',
      'Remind judges that HepatoPlan is a research-oriented academic prototype built by Kampung Team at University of Malaya.',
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

export const FLR_SENSITIVITY_SERIES: FlrCurvePoint[] = [
  { offsetMm: '-58 mm', label: '-58', flr: 68.0, remnantCc: 986, resectedCc: 464, status: 'Safe' },
  { offsetMm: '-48 mm', label: '-48', flr: 62.4, remnantCc: 905, resectedCc: 545, status: 'Safe' },
  { offsetMm: '-36 mm', label: '-36', flr: 56.1, remnantCc: 813, resectedCc: 637, status: 'Safe' },
  { offsetMm: '-24 mm', label: '-24', flr: 50.2, remnantCc: 728, resectedCc: 722, status: 'Safe' },
  { offsetMm: '-12 mm', label: '-12', flr: 44.2, remnantCc: 641, resectedCc: 809, status: 'Safe' },
  { offsetMm: '-7 mm', label: '-7', flr: 41.0, remnantCc: 595, resectedCc: 855, status: 'Safe' },
  { offsetMm: '+4 mm', label: '+4', flr: 36.4, remnantCc: 528, resectedCc: 922, status: 'Safe' },
  { offsetMm: '+12 mm', label: '+12', flr: 31.8, remnantCc: 461, resectedCc: 989, status: 'Safe' },
  { offsetMm: '+18 mm', label: '+18', flr: 26.6, remnantCc: 386, resectedCc: 1064, status: 'Borderline' },
  { offsetMm: '+28 mm', label: '+28', flr: 23.9, remnantCc: 347, resectedCc: 1103, status: 'Borderline' },
  { offsetMm: '+42 mm', label: '+42', flr: 21.5, remnantCc: 312, resectedCc: 1138, status: 'High Risk' },
  { offsetMm: '+52 mm', label: '+52', flr: 17.8, remnantCc: 258, resectedCc: 1192, status: 'High Risk' },
];

export const COMPETITORS: CompetitorPoint[] = [
  { name: 'Manual 2D PACS viewers', x: 0.16, y: 0.22 },
  { name: 'Offline Python research scripts', x: 0.44, y: 0.34 },
  { name: 'Hospital 3D radiology workstations', x: 0.22, y: 0.74 },
  { name: 'Generic WebGL mesh viewers', x: 0.78, y: 0.30 },
];

export const TEAM_PODS: TeamPod[] = [
  {
    initials: 'MI',
    name: 'Medical Imaging',
    role: 'CT & PREPROCESSING',
    bio: 'Curates MSD Task03 Liver NIfTI volumes, normalizes affine headers, and extracts clean parenchyma & lesion masks.',
    featured: true,
  },
  {
    initials: '3D',
    name: '3D Visualization',
    role: 'REACT & THREE.JS',
    bio: 'Builds the frosted X-ray liver renderer, vascular tree overlays, orbit camera, and interactive resection plane widget.',
  },
  {
    initials: 'VE',
    name: 'Volumetry Engine',
    role: 'TYPESCRIPT & MATH',
    bio: 'Implements half-space plane classification, affine determinant scaling, and real-time FLR computation in the browser.',
  },
  {
    initials: 'QA',
    name: 'Geometry & Validation',
    role: 'ACCURACY BENCHMARKS',
    bio: 'Runs synthetic phantom tests, anisotropic spacing checks, tumor exclusion verification, and mesh–voxel alignment.',
  },
  {
    initials: 'UX',
    name: 'Clinical UX & Demo',
    role: 'WORKFLOW & PITCH',
    bio: 'Designs the 5-step surgical flow, side-by-side plan comparison presets, and NextHorizon Hackathon presentation.',
  },
];

export const ROADMAP_PHASES = [
  { phase: '01 DATA', label: '100%', numeric: 100, hatched: false },
  { phase: '02 3D UI', label: '100%', numeric: 100, hatched: false },
  { phase: '03 VOXEL', label: '85%', numeric: 85, hatched: true },
  { phase: '04 DEMO', label: '65%', numeric: 65, hatched: true },
];

export const MVP_SPRINT_ALLOCATION = [
  { label: 'Interactive 3D Liver & Plane UI', pct: 35, swatchClass: 'bg-accent' },
  { label: 'Voxel Volumetry & FLR Engine', pct: 30, swatchClass: 'bg-paper/70' },
  { label: 'CT Preprocessing & Marching Cubes', pct: 20, swatchClass: 'bg-stone' },
  { label: 'Validation & Side-by-Side Compare', pct: 15, swatchClass: 'bg-dot' },
];
