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
  targetTotalSeconds: 360, // 06:00 exact pitch target
  eyebrowTitle: 'NEXTHORIZON HACKATHON 2026 · UNIVERSITY OF MALAYA · RESEARCH PROTOTYPE',
  tagline: 'See Beyond 2D. Plan with 3D.',
  audienceLine:
    'Interactive 3D liver resection planning & voxel-accurate volumetric analysis',
  liveAppUrl: 'https://hepato-plan.vercel.app/#plan',
  liveHomeUrl: 'https://hepato-plan.vercel.app/',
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
    targetSeconds: 20,
    notes: [
      '[0:00–0:20] Good morning, judges. Before a surgeon performs a liver resection, three questions decide the outcome: where is the tumour, how does it sit against surrounding anatomy, and how much healthy liver will survive?',
      'That is what we are building with HepatoPlan—turning 2D liver CT scans into interactive 3D surgical planning.',
    ],
  },
  {
    id: 2,
    num: '02',
    eyebrow: 'THE CHALLENGE',
    label: 'The challenge',
    targetSeconds: 30,
    notes: [
      '[0:20–0:50] Here is the core problem: the liver is a complex 3D organ, yet surgeons primarily review flat 2D CT slices—240+ per scan—and mentally reconstruct anatomy and cut trajectories.',
      'A millimeter shift in the resection plane changes everything: Plan A leaves a safe 44.2% remnant, while Plan B drops below the 30% safety floor to 21.5%.',
      'So we asked: what if surgeons could explore the anatomy, test resection approaches, and see volumetric impact in one interactive 3D environment?',
    ],
  },
  {
    id: 3,
    num: '03',
    eyebrow: 'INTRODUCING HEPATOPLAN',
    label: '3D Prototype',
    targetSeconds: 35,
    notes: [
      '[0:50–1:25] HepatoPlan is a browser-based 3D liver resection planning and visualization platform.',
      'Instead of scrolling through isolated CT slices, users inspect a reconstructed 3D liver alongside its tumour, then slide and tilt a virtual resection plane to explore alternative surgical approaches.',
      'As the plane moves, HepatoPlan immediately updates estimated removed tissue (in red) and remaining healthy liver volume.',
    ],
  },
  {
    id: 4,
    num: '04',
    eyebrow: 'PLAN COMPARISON',
    label: 'Plan comparison',
    targetSeconds: 20,
    notes: [
      '[1:25–1:45] This matters because surgeons do not just optimize tumour removal—they must protect enough healthy Future Liver Remnant (FLR) afterwards.',
      'HepatoPlan brings 3D anatomical visualization, interactive resection planning, and quantitative comparison into a single browser workspace.',
    ],
  },
  {
    id: 5,
    num: '05',
    eyebrow: 'TECHNICAL IMPLEMENTATION',
    label: 'Data pipeline',
    targetSeconds: 45,
    notes: [
      '[1:45–2:30] Under the hood, our prototype starts with the Medical Segmentation Decathlon Task03 Liver dataset—CT scans paired with liver and tumour segmentation masks.',
      'Our Python pipeline reads the original NIfTI files, verifies scan-to-mask alignment, and trims excess empty space around the liver.',
      'From that mask, we generate two dedicated outputs: (1) 3D surface meshes of the liver and tumours for smooth rendering, and (2) a compact labelled voxel grid for exact volumetric measurement.',
    ],
  },
  {
    id: 6,
    num: '06',
    eyebrow: 'WEB WORKER & VOLUMETRY',
    label: 'Web Worker math',
    targetSeconds: 45,
    notes: [
      '[2:30–3:15] In the browser, the main thread renders the 3D meshes while passing the compact voxel grid into a Web Worker running our TypeScript volumetry engine.',
      'Because the worker keeps the grid in memory, dragging or tilting the resection plane only sends the updated plane equation (P, N)—zero heavy payload transfer.',
      'The worker counts non-tumour liver voxel centres on each side of the plane, multiplies by physical voxel volume |det(A₃ₓ₃)|, and returns removed and remaining millilitres—keeping the main thread free at 60 FPS.',
    ],
  },
  {
    id: 7,
    num: '07',
    eyebrow: 'WHY THIS MATTERS',
    label: 'Beyond a 3D model',
    targetSeconds: 30,
    notes: [
      '[3:15–3:45] HepatoPlan is not just about turning medical scans into a static 3D model—it is about what surgeons can do with it.',
      'Adjusting plane position and angle while watching real-time volumetric consequences makes surgical planning interactive and accessible directly in the browser.',
      'To be clear: today this is a planning and visualization prototype, not a clinically validated system—but it is a rigorous engineering foundation.',
    ],
  },
  {
    id: 8,
    num: '08',
    eyebrow: 'VALIDATION STRATEGY',
    label: 'Validation',
    targetSeconds: 25,
    notes: [
      '[3:45–4:10] To make that foundation trustworthy, we verify our voxel engine across five accuracy checks: strict volume conservation (V_res + V_rem = 100%), synthetic geometric shapes, anisotropic CT slice spacing, tumour exclusion from functional FLR, and 1:1 mesh–voxel affine alignment.',
    ],
  },
  {
    id: 9,
    num: '09',
    eyebrow: 'FUTURE DIRECTION',
    label: 'Future direction',
    targetSeconds: 75,
    notes: [
      '[4:10–5:25] Looking ahead, we see two major directions for HepatoPlan.',
      'First: Automated Anatomical Segmentation. Today we use prepared masks; next, users upload raw CT scans for automatic liver and tumour segmentation. FDA 510(k)-cleared models show this is moving beyond research, and a teacher–student training loop can help us expand past small labelled datasets—with strict human-reviewed validation across diverse scanners.',
      'Second: Vascular-Aware Surgical Planning. Blood vessels are critical in liver surgery. Reconstructing portal and hepatic vasculature alongside liver and tumour meshes will expose vessel proximity to every candidate resection plane.',
      'We deliberately scoped both out of this hackathon MVP to nail the core 3D interaction and voxel math first.',
    ],
  },
  {
    id: 10,
    num: '10',
    eyebrow: 'LIVE WALKTHROUGH',
    label: 'YouTube demo',
    targetSeconds: 15,
    notes: [
      '[5:25–5:40] Ultimately, we want to build more than a 3D liver viewer—an interactive environment where surgical approaches and their implications are immediately clear.',
      'Rather than just telling you about it, let us show you what we have built.',
    ],
  },
  {
    id: 11,
    num: '11',
    eyebrow: 'LIVE WEB APPLICATION',
    label: 'Try now online',
    targetSeconds: 10,
    notes: [
      '[5:40–5:50] Our prototype is deployed live at hepato-plan.vercel.app—click Try Now Online to test the 3D resection planner directly in your browser.',
    ],
  },
  {
    id: 12,
    num: '12',
    eyebrow: 'THANK YOU',
    label: 'Thank you',
    targetSeconds: 10,
    notes: [
      '[5:50–6:00] Thank you, judges—we are Kampung Team from University of Malaya, and we would love to take your questions.',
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
    label: '01 · PLANE CLASSIFICATION (WEB WORKER)',
    formula: 'd = (V − P) · N',
    description:
      'Worker classifies non-tumour voxel centres V against plane point P and normal N while main thread stays at 60 FPS.',
  },
  {
    label: '02 · PHYSICAL VOXEL VOLUME',
    formula: 'V_voxel = |det(A₃ₓ₃)|',
    description:
      'Multiplies voxel counts by calibrated physical mm³ volume from the NIfTI affine matrix to output removed & remaining mL.',
  },
  {
    label: '03 · FUTURE LIVER REMNANT',
    formula: 'FLR = (V_rem / V_par) × 100%',
    description:
      'Computes healthy remaining liver ratio while excluding non-functional tumour voxels from the denominator.',
  },
];

export const COMPETITORS: CompetitorPoint[] = [
  { name: 'Manual 2D PACS viewers', x: 0.16, y: 0.22 },
  { name: 'Offline Python research scripts', x: 0.44, y: 0.34 },
  { name: 'Hospital 3D radiology workstations', x: 0.22, y: 0.74 },
  { name: 'Static WebGL 3D mesh viewers', x: 0.78, y: 0.30 },
];
