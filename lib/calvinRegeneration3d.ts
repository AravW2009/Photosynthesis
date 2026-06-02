import { calvinSegmentT } from "@/lib/calvinStage";
import { RUBP_PHOSPHATES, lerp3, type Vec3 } from "@/lib/calvinFixation3d";

export const REGENERATION_STAGE3 = {
  intro: 1700,
  carbon: 3600,
  rearrange: 7600,
  atp: 10800,
  /** Ru5P skeleton appears — not yet bis-phosphorylated */
  ru5p: 12000,
  /** ATP → Pi transfer onto each Ru5P */
  phosphorylation: 12200,
  rubp: 14200,
  reset: 17400,
  summary: 19800,
} as const;

export const REGENERATION_CAMERA = {
  position: [0, 0.02, 5.65] as Vec3,
  fov: 42,
};

export const REGENERATION_DISPLAY = {
  position: [0, 0.02, 0] as Vec3,
  rotation: [0.07, 0, 0] as Vec3,
  scale: 1.02,
};

const SVG_CENTER = { x: 160, y: 100 };
const SVG_SCALE = 45;

function svgTo3d(x: number, y: number, z = 0): Vec3 {
  return [(x - SVG_CENTER.x) / SVG_SCALE, -(y - SVG_CENTER.y) / SVG_SCALE, z];
}

function lerpSvg(
  a: { x: number; y: number },
  b: { x: number; y: number },
  t: number,
  zA = 0,
  zB = 0
): Vec3 {
  return svgTo3d(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, zA + (zB - zA) * t);
}

const G3P_SVG = [
  { x: 108, y: 72, z: -0.12 },
  { x: 128, y: 58, z: 0.08 },
  { x: 150, y: 62, z: 0.04 },
  { x: 166, y: 78, z: -0.06 },
  { x: 138, y: 90, z: 0.14 },
] as const;

const RUBP_SVG = [
  { x: 104, y: 74, z: 0 },
  { x: 140, y: 60, z: 0.18 },
  { x: 172, y: 78, z: -0.16 },
] as const;

const RUBP_RESET_SVG = [
  { x: 118, y: 108, z: 0 },
  { x: 160, y: 104, z: 0.12 },
  { x: 140, y: 84, z: -0.08 },
] as const;

/** Which RuBP cluster each G3P converges into during regeneration */
const G3P_RUBP_CLUSTER = [0, 0, 1, 1, 2] as const;

function g3pRearrangeSvg(i: number, rearrangeT: number) {
  const start = G3P_SVG[i];
  const target = {
    x: 115 + (i % 3) * 24 + Math.sin((rearrangeT + i) * 6.2) * 10,
    y: 64 + Math.floor(i / 3) * 24 + Math.cos((rearrangeT + i) * 5.7) * 8,
  };
  return {
    x: start.x + (target.x - start.x) * rearrangeT,
    y: start.y + (target.y - start.y) * rearrangeT,
    z: start.z,
  };
}

function cubicBezier2d(
  p0: { x: number; y: number },
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  p3: { x: number; y: number },
  t: number
) {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return {
    x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
    y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y,
  };
}

/** 3D recycle loop sampled from the Stage 3 SVG path */
export function regenerationRecyclePoints(): Vec3[] {
  const segments = [
    [
      { x: 92, y: 54 },
      { x: 128, y: 28 },
      { x: 182, y: 34 },
      { x: 206, y: 74 },
    ],
    [
      { x: 206, y: 74 },
      { x: 220, y: 102 },
      { x: 198, y: 130 },
      { x: 156, y: 134 },
    ],
    [
      { x: 156, y: 134 },
      { x: 116, y: 136 },
      { x: 86, y: 112 },
      { x: 84, y: 82 },
    ],
    [
      { x: 84, y: 82 },
      { x: 82, y: 68 },
      { x: 86, y: 60 },
      { x: 92, y: 54 },
    ],
  ] as const;

  const pts: Vec3[] = [];
  for (const [p0, p1, p2, p3] of segments) {
    for (let i = 0; i <= 14; i++) {
      const p = cubicBezier2d(p0, p1, p2, p3, i / 14);
      pts.push(svgTo3d(p.x, p.y, 0.05));
    }
  }
  return pts;
}

const ATP_PATHS = [
  {
    start: [-2.35, 1.05, 0.55] as Vec3,
    ctrl: [-1.05, 0.82, 0.32] as Vec3,
    end: [-0.55, 0.55, 0.08] as Vec3,
  },
  {
    start: [2.35, 1.05, 0.55] as Vec3,
    ctrl: [1.05, 0.82, 0.32] as Vec3,
    end: [0.55, 0.55, 0.08] as Vec3,
  },
  {
    start: [-2.1, -0.85, 0.42] as Vec3,
    ctrl: [-0.35, 0.15, 0.18] as Vec3,
    end: [0, 0.35, 0.06] as Vec3,
  },
] as const;

function quadBezier3(a: Vec3, c: Vec3, b: Vec3, t: number): Vec3 {
  const u = 1 - t;
  return [
    u * u * a[0] + 2 * u * t * c[0] + t * t * b[0],
    u * u * a[1] + 2 * u * t * c[1] + t * t * b[1],
    u * u * a[2] + 2 * u * t * c[2] + t * t * b[2],
  ];
}

export function regenerationAtpPoint(index: number, t: number): Vec3 {
  const path = ATP_PATHS[index] ?? ATP_PATHS[0];
  return quadBezier3(path.start, path.ctrl, path.end, t);
}

export function regenerationCo2Point(t: number): Vec3 {
  const start = svgTo3d(272, 54, 0.35);
  const end = svgTo3d(248, 54, 0.2);
  return lerp3(start, end, t);
}

export function g3pWorldPosition(index: number, ms: number): Vec3 {
  const intro = calvinSegmentT(ms, 0, REGENERATION_STAGE3.intro);
  const rearrange = calvinSegmentT(ms, REGENERATION_STAGE3.carbon, REGENERATION_STAGE3.rearrange);
  const rubp = calvinSegmentT(ms, REGENERATION_STAGE3.atp, REGENERATION_STAGE3.rubp);

  const rearranged = g3pRearrangeSvg(index, rearrange);
  const start = G3P_SVG[index];
  const base = intro > 0.02 ? rearranged : start;

  const cluster = G3P_RUBP_CLUSTER[index] ?? 0;
  const rubpSvg = RUBP_SVG[cluster];
  const rubpTarget = { x: rubpSvg.x, y: rubpSvg.y, z: rubpSvg.z };

  const pos = {
    x: base.x + (rubpTarget.x - base.x) * rubp * 0.85,
    y: base.y + (rubpTarget.y - base.y) * rubp * 0.85,
    z: base.z + (rubpTarget.z - base.z) * rubp,
  };

  return svgTo3d(pos.x, pos.y, pos.z);
}

export function rubpWorldPosition(index: number, ms: number): Vec3 {
  const reset = calvinSegmentT(ms, REGENERATION_STAGE3.rubp, REGENERATION_STAGE3.reset);
  const start = RUBP_SVG[index];
  const end = RUBP_RESET_SVG[index];
  return lerpSvg(start, end, reset, start.z, end.z);
}

const RUBP_MINI_SCALE = 0.58;

/** World-space phosphate P atom target for each RuBP molecule */
export function rubpPhosphateWorld(index: number, ms: number, site: 0 | 1): Vec3 {
  const base = rubpWorldPosition(index, ms);
  const local = RUBP_PHOSPHATES[site].p;
  return [
    base[0] + local[0] * RUBP_MINI_SCALE,
    base[1] + local[1] * RUBP_MINI_SCALE,
    base[2] + local[2] * RUBP_MINI_SCALE,
  ];
}

const PHOSPHORYLATION_ATP_START: Vec3[] = [
  [-1.85, 0.95, 0.45],
  [1.85, 0.95, 0.45],
  [0, 1.15, 0.52],
];

export function phosphorylationAtpPoint(index: number, t: number, ms: number): Vec3 {
  const start = PHOSPHORYLATION_ATP_START[index] ?? PHOSPHORYLATION_ATP_START[0];
  const end = rubpPhosphateWorld(index, ms, index === 1 ? 1 : 0);
  const ctrl: Vec3 = [
    (start[0] + end[0]) / 2,
    Math.max(start[1], end[1]) + 0.22,
    (start[2] + end[2]) / 2 + 0.08,
  ];
  return quadBezier3(start, ctrl, end, t);
}

/** Per-molecule phosphorylation of C5 then C1 phosphate (0–1 each) */
export function rubpPhosphorylationLevel(index: number, phosphorylation: number): { c1: number; c5: number } {
  const stagger = index * 0.16;
  const t = Math.max(0, Math.min(1, (phosphorylation - stagger) / 0.78));
  const c5 = Math.max(0, Math.min(1, t / 0.42));
  const c1 = Math.max(0, Math.min(1, (t - 0.38) / 0.42));
  return { c1, c5 };
}

/** Flying Pi during transfer — site 0 = C1 phosphate, site 1 = C5 phosphate */
export function travelingPhosphateState(
  index: number,
  site: 0 | 1,
  phosphorylation: number,
  ms: number
): { active: boolean; progress: number; position: Vec3 } {
  const { c1, c5 } = rubpPhosphorylationLevel(index, phosphorylation);
  const level = site === 0 ? c1 : c5;
  const to = rubpPhosphateWorld(index, ms, site);

  if (level <= 0) {
    return { active: false, progress: 0, position: to };
  }

  const flyEnd = 0.34;
  if (level < flyEnd) {
    const progress = level / flyEnd;
    const from = phosphorylationAtpPoint(index, 0.88, ms);
    return { active: true, progress, position: lerp3(from, to, progress) };
  }

  return { active: false, progress: 1, position: to };
}

export function adpExitPoint(index: number, t: number, ms: number): Vec3 {
  const start = rubpPhosphateWorld(index, ms, 0);
  const end: Vec3 = [
    PHOSPHORYLATION_ATP_START[index][0] * 0.85,
    PHOSPHORYLATION_ATP_START[index][1] + 0.15,
    PHOSPHORYLATION_ATP_START[index][2],
  ];
  return lerp3(start, end, t);
}

export function calvinRegenerationProgress(ms: number) {
  const intro = calvinSegmentT(ms, 0, REGENERATION_STAGE3.intro);
  const carbon = calvinSegmentT(ms, REGENERATION_STAGE3.intro, REGENERATION_STAGE3.carbon);
  const rearrange = calvinSegmentT(ms, REGENERATION_STAGE3.carbon, REGENERATION_STAGE3.rearrange);
  const atp = calvinSegmentT(ms, REGENERATION_STAGE3.rearrange, REGENERATION_STAGE3.atp);
  const ru5p = calvinSegmentT(ms, REGENERATION_STAGE3.atp, REGENERATION_STAGE3.ru5p);
  const phosphorylation = calvinSegmentT(ms, REGENERATION_STAGE3.phosphorylation, REGENERATION_STAGE3.rubp);
  const rubp = calvinSegmentT(ms, REGENERATION_STAGE3.atp, REGENERATION_STAGE3.rubp);
  const reset = calvinSegmentT(ms, REGENERATION_STAGE3.rubp, REGENERATION_STAGE3.reset);
  const summary = calvinSegmentT(ms, REGENERATION_STAGE3.reset, REGENERATION_STAGE3.summary);

  const g3pOpacity = intro * (1 - rubp * 0.88);
  const ru5pOpacity = ru5p * (0.4 + ru5p * 0.55) * (1 - reset * 0.1);
  const rubpOpacity = Math.max(ru5pOpacity, phosphorylation * 0.95);
  const recycleOpacity = Math.max(0.18, rearrange) * (1 - rubp * 0.55);
  const atpTravel = atp > 0.04 && atp < 0.98 && ru5p < 0.35;
  const showPhosphorylation = phosphorylation > 0.02 && reset < 0.15;
  const showCo2 = reset > 0.08;

  return {
    intro,
    carbon,
    rearrange,
    atp,
    ru5p,
    phosphorylation,
    rubp,
    reset,
    summary,
    g3pOpacity,
    ru5pOpacity,
    rubpOpacity,
    recycleOpacity,
    atpTravel,
    showPhosphorylation,
    showCo2,
    regenPulse: atp * (1 - rubp) + phosphorylation * 0.55 + rubp * 0.4,
  };
}

export function calvinRegenerationCaption3d(ms: number): string {
  if (ms >= REGENERATION_STAGE3.reset) {
    return "RuBP is regenerated. The Calvin Cycle is ready to accept more CO₂.";
  }
  if (ms >= REGENERATION_STAGE3.rubp) {
    return "15 carbons rearranged into 3 molecules of 5-carbon RuBP";
  }
  if (ms >= REGENERATION_STAGE3.phosphorylation) {
    return "ATP phosphorylates Ru5P — phosphate groups form RuBP (ATP → ADP)";
  }
  if (ms >= REGENERATION_STAGE3.atp) {
    return "Ru5P forms from recycled G3P — awaiting phosphorylation";
  }
  if (ms >= REGENERATION_STAGE3.rearrange) {
    return "Recycling sugars through a series of rearrangements";
  }
  if (ms >= REGENERATION_STAGE3.carbon) {
    return "5 G3P = 15 total carbons";
  }
  return "5 G3P remain";
}
