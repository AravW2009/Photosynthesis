import {
  CALVIN_PHASE_TIMINGS,
  calvinPhaseAtTime,
  calvinSegmentT,
  type CalvinPhase,
} from "@/lib/calvinStage";

export type Vec3 = [number, number, number];

/** Ball-and-stick RuBP layout — ribulose-1,5-bisphosphate (display scale) */
export const RUBP_CARBONS: Vec3[] = [
  [-1.32, 0.1, 0],
  [-0.66, 0.36, 0],
  [0, 0.04, 0],
  [0.66, 0.3, 0],
  [1.32, 0.06, 0],
];

/** C2 carbonyl oxygen (ketone) */
export const RUBP_CARBONYL_O: Vec3 = [-0.66, 0.72, 0.04];

/** C3 and C4 hydroxyl groups */
export const RUBP_HYDROXYLS: { o: Vec3; h: Vec3 }[] = [
  { o: [0, -0.34, 0.04], h: [0.14, -0.44, 0.1] },
  { o: [0.66, -0.06, 0.04], h: [0.8, -0.16, 0.1] },
];

/** Terminal hydrogens on the carbon chain */
export const RUBP_HYDROGENS: Vec3[] = [
  [-1.46, 0.4, 0.06],
  [0.12, 0.22, 0.06],
  [1.46, 0.36, 0.06],
];

export type PhosphateGroup = {
  bridgeO: Vec3;
  p: Vec3;
  oxygens: Vec3[];
};

function phosphateGroup(p: Vec3, bridgeO: Vec3, oxygens: Vec3[]): PhosphateGroup {
  return { p, bridgeO, oxygens };
}

export const RUBP_PHOSPHATES: PhosphateGroup[] = [
  phosphateGroup([-2.28, 0.06, 0.02], [-1.68, 0.08, 0], [
    [-2.58, 0.38, 0.14],
    [-2.64, -0.26, -0.1],
    [-2.02, -0.18, 0.4],
  ]),
  phosphateGroup([2.28, 0.02, 0.02], [1.68, 0.06, 0], [
    [2.58, 0.34, 0.12],
    [2.64, -0.3, -0.08],
    [2.04, -0.2, 0.38],
  ]),
];

/** Legacy exports — C1 / C5 phosphate P positions */
export const RUBP_CARBON_POSITIONS = RUBP_CARBONS;
export const RUBP_PHOSPHATE_LEFT = RUBP_PHOSPHATES[0].p;
export const RUBP_PHOSPHATE_RIGHT = RUBP_PHOSPHATES[1].p;

/** C2 acceptor site on RuBP (Rubisco coupling point) */
export const C2_ACCEPTOR: Vec3 = [-0.66, 0.36, 0];

/** CO₂ carbon docks against C2 — nestled on the backbone, not floating above */
export const CO2_DOCK: Vec3 = [-0.54, 0.39, 0.03];

/** Approach from upper-right, curving into the active site */
export const CO2_START: Vec3 = [1.35, 0.52, 0.42];

/** Arc control point — keeps CO₂ low as it sweeps toward C2 */
export const CO2_APPROACH_MID: Vec3 = [0.15, 0.44, 0.28];

/** Expanded 6-carbon intermediate layout */
export const SIX_CARBON_LAYOUT: Vec3[] = [
  [-1.32, 0.1, 0],
  [-0.78, 0.3, 0.02],
  [-0.5, 0.4, 0.05],
  [0.02, 0.26, 0.04],
  [0.58, 0.22, 0],
  [1.22, 0.06, 0],
];

/** Legacy alias */
export const CO2_TARGET = CO2_DOCK;

/** Quadratic bezier — CO₂ sweeps into the C2 acceptor site */
export function co2ApproachPoint(t: number): Vec3 {
  const u = 1 - Math.max(0, Math.min(1, t));
  const s = Math.max(0, Math.min(1, t));
  return [
    u * u * CO2_START[0] + 2 * u * s * CO2_APPROACH_MID[0] + s * s * CO2_DOCK[0],
    u * u * CO2_START[1] + 2 * u * s * CO2_APPROACH_MID[1] + s * s * CO2_DOCK[1],
    u * u * CO2_START[2] + 2 * u * s * CO2_APPROACH_MID[2] + s * s * CO2_DOCK[2],
  ];
}

/** Final resting positions — two 3-PGA products (V-shaped, symmetric) */
export const PGA_LEFT_FINAL: Vec3[] = [
  [-1.85, 0.05, 0],
  [-1.25, 0.32, 0],
  [-0.65, 0.05, 0],
];

export const PGA_RIGHT_FINAL: Vec3[] = [
  [1.85, 0.05, 0],
  [1.25, 0.32, 0],
  [0.65, 0.05, 0],
];

/** Origin clusters when the 6C intermediate cleaves */
export const PGA_LEFT_ORIGIN: Vec3[] = [
  SIX_CARBON_LAYOUT[0],
  SIX_CARBON_LAYOUT[1],
  SIX_CARBON_LAYOUT[2],
];

export const PGA_RIGHT_ORIGIN: Vec3[] = [
  SIX_CARBON_LAYOUT[5],
  SIX_CARBON_LAYOUT[4],
  SIX_CARBON_LAYOUT[3],
];

export function pgaCarbons(side: "left" | "right", splitT: number): Vec3[] {
  const t = Math.max(0, Math.min(1, splitT));
  const origin = side === "left" ? PGA_LEFT_ORIGIN : PGA_RIGHT_ORIGIN;
  const target = side === "left" ? PGA_LEFT_FINAL : PGA_RIGHT_FINAL;
  return origin.map((o, i) => lerp3(o, target[i], t));
}

function mirrorX(v: Vec3): Vec3 {
  return [-v[0], v[1], v[2]];
}

function mirrorPhosphate(pg: PhosphateGroup): PhosphateGroup {
  return {
    p: mirrorX(pg.p),
    bridgeO: mirrorX(pg.bridgeO),
    oxygens: pg.oxygens.map(mirrorX),
  };
}

/** Pre-built ball-and-stick 3-PGA with correct bond spacing (no atom clipping) */
export type PgaStructure = {
  carbons: [Vec3, Vec3, Vec3];
  carbonylO: Vec3;
  carboxylOh: { o: Vec3; h: Vec3 };
  hydroxyl: { o: Vec3; h: Vec3 };
  phosphate: PhosphateGroup;
  labelAnchor: Vec3;
};

const PGA_LEFT_STRUCTURE: PgaStructure = {
  carbons: [
    [-1.85, 0.05, 0],
    [-1.25, 0.32, 0],
    [-0.65, 0.05, 0],
  ],
  carbonylO: [-2.26, 0.3, 0.02],
  carboxylOh: { o: [-2.04, -0.3, 0.02], h: [-1.94, -0.44, 0.05] },
  hydroxyl: { o: [-1.25, 0.7, 0], h: [-1.36, 0.82, 0.04] },
  phosphate: phosphateGroup(
    [-0.65, -0.68, 0],
    [-0.65, -0.3, 0],
    [
      [-0.38, -0.86, 0.1],
      [-0.92, -0.86, 0.06],
      [-0.65, -1.02, -0.14],
    ]
  ),
  labelAnchor: [-1.25, -0.62, 0],
};

export const PGA_STRUCTURES: Record<"left" | "right", PgaStructure> = {
  left: PGA_LEFT_STRUCTURE,
  right: {
    carbons: PGA_LEFT_STRUCTURE.carbons.map(mirrorX) as [Vec3, Vec3, Vec3],
    carbonylO: mirrorX(PGA_LEFT_STRUCTURE.carbonylO),
    carboxylOh: {
      o: mirrorX(PGA_LEFT_STRUCTURE.carboxylOh.o),
      h: mirrorX(PGA_LEFT_STRUCTURE.carboxylOh.h),
    },
    hydroxyl: {
      o: mirrorX(PGA_LEFT_STRUCTURE.hydroxyl.o),
      h: mirrorX(PGA_LEFT_STRUCTURE.hydroxyl.h),
    },
    phosphate: mirrorPhosphate(PGA_LEFT_STRUCTURE.phosphate),
    labelAnchor: mirrorX(PGA_LEFT_STRUCTURE.labelAnchor),
  },
};

/** Pop outward from the active site as the 6C intermediate cleaves */
export function pgaBurstOffset(side: "left" | "right", appear: number): Vec3 {
  const t = Math.max(0, 1 - appear);
  const push = side === "left" ? -0.38 : 0.38;
  return [push * t, 0.06 * t, 0];
}

export function morphToSixCarbon(morph: number): Vec3[] {
  const t = Math.max(0, Math.min(1, morph));
  return [
    lerp3(RUBP_CARBONS[0], SIX_CARBON_LAYOUT[0], t * 0.12),
    lerp3(RUBP_CARBONS[1], SIX_CARBON_LAYOUT[1], t * 0.45),
    lerp3(CO2_DOCK, SIX_CARBON_LAYOUT[2], t),
    lerp3(RUBP_CARBONS[2], SIX_CARBON_LAYOUT[3], t),
    lerp3(RUBP_CARBONS[3], SIX_CARBON_LAYOUT[4], t),
    lerp3(RUBP_CARBONS[4], SIX_CARBON_LAYOUT[5], t),
  ];
}

export const MOL_COLORS = {
  carbon: "#1c1917",
  oxygen: "#dc2626",
  hydrogen: "#f8fafc",
  phosphorus: "#ea580c",
  bond: "#9ca3af",
} as const;

export const MOL_RADIUS = {
  carbon: 0.2,
  oxygen: 0.17,
  hydrogen: 0.1,
  phosphorus: 0.24,
} as const;

/** Fixed presentation — RuBP appears instantly in frame (no intro transition) */
export const RUBP_DISPLAY = {
  position: [0, 0.06, 0] as Vec3,
  rotation: [0.11, 0.05, 0.02] as Vec3,
  scale: 1.14,
};

export const CALVIN_CAMERA = {
  position: [0, 0.1, 5.25] as Vec3,
  fov: 40,
};

export function lerp3(a: Vec3, b: Vec3, t: number): Vec3 {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

export function calvinFixationProgress(ms: number) {
  const phase = calvinPhaseAtTime(Math.max(0, ms));
  const co2Approach = calvinSegmentT(
    ms,
    CALVIN_PHASE_TIMINGS.co2,
    CALVIN_PHASE_TIMINGS.rubisco
  );
  const co2Dock = calvinSegmentT(
    ms,
    CALVIN_PHASE_TIMINGS.rubisco,
    CALVIN_PHASE_TIMINGS.attach
  );
  const attach = calvinSegmentT(
    ms,
    CALVIN_PHASE_TIMINGS.attach,
    CALVIN_PHASE_TIMINGS.unstable
  );
  const unstable = calvinSegmentT(
    ms,
    CALVIN_PHASE_TIMINGS.unstable,
    CALVIN_PHASE_TIMINGS.split
  );
  const rubiscoIn = calvinSegmentT(
    ms,
    CALVIN_PHASE_TIMINGS.rubisco,
    CALVIN_PHASE_TIMINGS.attach + 400
  );

  const splitStart = CALVIN_PHASE_TIMINGS.split;
  const splitPop = calvinSegmentT(ms, splitStart, splitStart + 220);
  const pgaSplit = ms >= splitStart ? 1 : 0;
  const showPga = ms >= splitStart;

  const approachPos = co2ApproachPoint(co2Approach);
  const mergePos = lerp3(CO2_DOCK, SIX_CARBON_LAYOUT[2], attach);
  const dockedPos = lerp3(approachPos, CO2_DOCK, co2Dock);
  const co2Pos = attach > 0.02 ? mergePos : dockedPos;

  const intermediateMorph = Math.min(1, Math.max(0, attach * 0.55 + unstable * 0.85));
  const rubpOpacity = Math.max(0, 1 - intermediateMorph * 1.15);
  const co2Opacity = Math.max(0, 1 - attach * 1.05);
  const co2Scale = 1 - attach * 0.22;
  const couplingPulse = Math.sin(attach * Math.PI) * (showPga ? 0 : 1);
  const mergeFlash =
    attach > 0.12 && attach < 0.72 && !showPga
      ? Math.sin(((attach - 0.12) / 0.6) * Math.PI)
      : 0;

  const co2Visible =
    phase !== "idle" &&
    phase !== "zoom" &&
    !showPga &&
    co2Opacity > 0.04 &&
    intermediateMorph < 0.75;
  const showIntermediate = intermediateMorph > 0.08 && !showPga;
  const rubiscoOpacity = Math.max(rubiscoIn, showPga ? 1 : 0);

  return {
    phase,
    co2Approach,
    co2Dock,
    attach,
    unstable,
    split: splitPop,
    splitBurst: pgaSplit,
    co2Pos,
    co2Visible,
    showIntermediate,
    showPga,
    pgaSplit,
    intermediateMorph,
    rubpOpacity: showPga ? 0 : Math.max(0, rubpOpacity),
    co2Opacity,
    co2Scale,
    couplingPulse,
    mergeFlash,
    rubiscoOpacity,
  };
}

export function isCalvinFixation3dPhase(phase: CalvinPhase): boolean {
  return phase !== "idle";
}
