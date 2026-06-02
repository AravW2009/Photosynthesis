import { calvinSegmentT } from "@/lib/calvinStage";
import {
  PGA_STRUCTURES,
  type PhosphateGroup,
  type Vec3,
  lerp3,
  type PgaStructure,
} from "@/lib/calvinFixation3d";

export type G3pStructure = {
  carbons: [Vec3, Vec3, Vec3];
  carbonylO: Vec3;
  aldehydeH: Vec3;
  hydroxyl: { o: Vec3; h: Vec3 };
  phosphate: PhosphateGroup;
  labelAnchor: Vec3;
};

const G3P_LEFT: G3pStructure = {
  carbons: PGA_STRUCTURES.left.carbons,
  carbonylO: [-2.14, 0.24, 0.02],
  aldehydeH: [-2.02, -0.06, 0.04],
  hydroxyl: { o: [-1.25, 0.62, 0], h: [-1.34, 0.74, 0.04] },
  phosphate: PGA_STRUCTURES.left.phosphate,
  labelAnchor: [-1.25, -0.62, 0],
};

export const G3P_STRUCTURES: Record<"left" | "right", G3pStructure> = {
  left: G3P_LEFT,
  right: {
    carbons: G3P_LEFT.carbons.map((v) => [-v[0], v[1], v[2]]) as [Vec3, Vec3, Vec3],
    carbonylO: [2.14, 0.24, 0.02],
    aldehydeH: [2.02, -0.06, 0.04],
    hydroxyl: { o: [1.25, 0.62, 0], h: [1.34, 0.74, 0.04] },
    phosphate: {
      p: [0.65, -0.68, 0],
      bridgeO: [0.65, -0.3, 0],
      oxygens: [
        [0.38, -0.86, 0.1],
        [0.92, -0.86, 0.06],
        [0.65, -1.02, -0.14],
      ],
    },
    labelAnchor: [1.25, -0.62, 0],
  },
};

export const REDUCTION_DISPLAY = {
  position: [0, 0.04, 0] as Vec3,
  rotation: [0.08, 0, 0] as Vec3,
  scale: 1.08,
};

export const REDUCTION_CAMERA = {
  position: [0, 0.05, 5.4] as Vec3,
  fov: 40,
};

export const REDUCTION_OUTCOME = {
  scaleStart: 10800,
  scaleEnd: 13200,
  exitStart: 13200,
  exitEnd: 15600,
  remainStart: 15600,
  remainEnd: 17600,
} as const;

/** Six G3P positions after 3 Calvin turns — hex cluster in stroma space */
export const G3P_CLUSTER: Vec3[] = [
  [-0.52, 0.18, -0.1],
  [-0.26, 0.34, 0.06],
  [0.02, 0.28, 0.1],
  [0.3, 0.14, 0.05],
  [0.14, -0.1, -0.04],
  [-0.28, -0.06, -0.02],
];

export const CO2_INPUT: Vec3[] = [
  [-0.42, 0.88, 0.18],
  [0, 0.94, 0.22],
  [0.42, 0.88, 0.18],
];

const G3P_EXIT_START = G3P_CLUSTER[0];
const G3P_EXIT_CTRL: Vec3 = [0.72, 0.62, 0.22];
const G3P_EXIT_END: Vec3 = [1.85, 0.95, 0.38];

function quadBezier3(a: Vec3, c: Vec3, b: Vec3, t: number): Vec3 {
  const u = 1 - t;
  return [
    u * u * a[0] + 2 * u * t * c[0] + t * t * b[0],
    u * u * a[1] + 2 * u * t * c[1] + t * t * b[1],
    u * u * a[2] + 2 * u * t * c[2] + t * t * b[2],
  ];
}

export function exitG3pPosition(exitT: number): Vec3 {
  return quadBezier3(G3P_EXIT_START, G3P_EXIT_CTRL, G3P_EXIT_END, exitT);
}

export function exitPathPoints(steps = 20): Vec3[] {
  const pts: Vec3[] = [];
  for (let i = 0; i <= steps; i++) {
    pts.push(exitG3pPosition(i / steps));
  }
  return pts;
}

export const G3P_EXIT_DEST = G3P_EXIT_END;

export function g3pClusterReveal(index: number, scale: number): number {
  if (scale <= 0) return 0;
  const start = index * 0.1;
  const span = 0.48;
  return Math.max(0, Math.min(1, (scale - start) / span));
}

export function co2InputOpacity(scale: number): number {
  if (scale <= 0) return 0;
  if (scale < 0.28) return scale / 0.28;
  return Math.max(0, 1 - (scale - 0.28) / 0.45);
}

export function outcomeCameraOffset(ms: number): { y: number; z: number } {
  const scale = calvinSegmentT(ms, REDUCTION_OUTCOME.scaleStart, REDUCTION_OUTCOME.scaleEnd);
  const exit = calvinSegmentT(ms, REDUCTION_OUTCOME.exitStart, REDUCTION_OUTCOME.exitEnd);
  const remain = calvinSegmentT(ms, REDUCTION_OUTCOME.remainStart, REDUCTION_OUTCOME.remainEnd);
  const pull = Math.max(scale, exit * 0.65, remain * 0.45);
  return { y: pull * 0.1, z: pull * 0.95 };
}

/** Push a dock point outward from the molecular core so carriers sit on the surface */
function exteriorDock(surfaceAtom: Vec3, coreAtom: Vec3, distance: number): Vec3 {
  const dx = surfaceAtom[0] - coreAtom[0];
  const dy = surfaceAtom[1] - coreAtom[1];
  const dz = surfaceAtom[2] - coreAtom[2];
  const len = Math.hypot(dx, dy, dz) || 1;
  return [
    surfaceAtom[0] + (dx / len) * distance,
    surfaceAtom[1] + (dy / len) * distance,
    surfaceAtom[2] + (dz / len) * distance,
  ];
}

export type ReductionCarrierSites = {
  atp: Vec3;
  nadph: Vec3;
  atpTarget: Vec3;
  nadphTarget: Vec3;
};

/** Sit flush against the reactive oxygen — attached, not inside the carbon backbone */
export function reductionCarrierSites(side: "left" | "right"): ReductionCarrierSites {
  const pga = PGA_STRUCTURES[side];
  const core = pga.carbons[1];
  const attachOffset = 0.22;
  return {
    atpTarget: pga.carboxylOh.o,
    nadphTarget: pga.carbonylO,
    atp: exteriorDock(pga.carboxylOh.o, core, attachOffset),
    nadph: exteriorDock(pga.carbonylO, core, attachOffset),
  };
}

/** Original arc targets — keeps the familiar approach curve */
const SITE_CENTER: Record<"left" | "right", Vec3> = {
  left: [-1.25, 0.32, 0],
  right: [1.25, 0.32, 0],
};

const ATP_TRAVEL = {
  left: {
    start: [-2.55, 1.08, 0.62] as Vec3,
    ctrl: [-1.85, 0.78, 0.38] as Vec3,
  },
  right: {
    start: [2.55, 1.08, 0.62] as Vec3,
    ctrl: [1.85, 0.78, 0.38] as Vec3,
  },
};

const NADPH_TRAVEL = {
  left: {
    start: [-2.45, -0.95, 0.55] as Vec3,
    ctrl: [-1.75, -0.15, 0.28] as Vec3,
  },
  right: {
    start: [2.45, -0.95, 0.55] as Vec3,
    ctrl: [1.75, -0.15, 0.28] as Vec3,
  },
};

/** Last segment settles onto the attach point (inward), not bounce away */
const ATTACH_BLEND = 0.86;

function carrierApproachPoint(
  side: "left" | "right",
  kind: "atp" | "nadph",
  t: number
): Vec3 {
  const travel = kind === "atp" ? ATP_TRAVEL[side] : NADPH_TRAVEL[side];
  const attach = reductionCarrierSites(side)[kind === "atp" ? "atp" : "nadph"];
  const arcEnd = SITE_CENTER[side];
  const clamped = Math.max(0, Math.min(1, t));

  if (clamped <= ATTACH_BLEND) {
    return quadBezier3(travel.start, travel.ctrl, arcEnd, clamped);
  }

  const onArc = quadBezier3(travel.start, travel.ctrl, arcEnd, ATTACH_BLEND);
  const u = (clamped - ATTACH_BLEND) / (1 - ATTACH_BLEND);
  return lerp3(onArc, attach, u);
}

export function reductionCarrierAttachPoint(
  side: "left" | "right",
  kind: "atp" | "nadph"
): Vec3 {
  return carrierApproachPoint(side, kind, 1);
}

const ADP_EXIT = {
  left: { start: reductionCarrierSites("left").atp, end: [-2.1, 0.95, 0.48] as Vec3 },
  right: { start: reductionCarrierSites("right").atp, end: [2.1, 0.95, 0.48] as Vec3 },
};

const NADP_EXIT = {
  left: { start: reductionCarrierSites("left").nadph, end: [-2.0, -0.85, 0.42] as Vec3 },
  right: { start: reductionCarrierSites("right").nadph, end: [2.0, -0.85, 0.42] as Vec3 },
};

export function carrierPathPoint(
  side: "left" | "right",
  kind: "atp" | "nadph" | "adp" | "nadp",
  t: number
): Vec3 {
  if (kind === "atp") {
    return carrierApproachPoint(side, "atp", t);
  }
  if (kind === "nadph") {
    return carrierApproachPoint(side, "nadph", t);
  }
  if (kind === "adp") {
    const path = ADP_EXIT[side];
    return lerp3(path.start, path.end, t);
  }
  const path = NADP_EXIT[side];
  return lerp3(path.start, path.end, t);
}

export function lerpG3pFromPga(pga: PgaStructure, g3p: G3pStructure, t: number) {
  const morph = Math.max(0, Math.min(1, t));
  return {
    carbons: pga.carbons.map((c, i) => lerp3(c, g3p.carbons[i], morph)) as [Vec3, Vec3, Vec3],
    carbonylO: lerp3(pga.carbonylO, g3p.carbonylO, morph),
    carboxylOh: {
      o: lerp3(pga.carboxylOh.o, g3p.aldehydeH, morph * 0.5),
      h: lerp3(pga.carboxylOh.h, g3p.aldehydeH, morph * 0.5),
    },
    aldehydeH: lerp3(pga.carboxylOh.h, g3p.aldehydeH, morph),
    hydroxyl: {
      o: lerp3(pga.hydroxyl.o, g3p.hydroxyl.o, morph),
      h: lerp3(pga.hydroxyl.h, g3p.hydroxyl.h, morph),
    },
    phosphate: {
      p: lerp3(pga.phosphate.p, g3p.phosphate.p, morph),
      bridgeO: lerp3(pga.phosphate.bridgeO, g3p.phosphate.bridgeO, morph),
      oxygens: pga.phosphate.oxygens.map((o, i) => lerp3(o, g3p.phosphate.oxygens[i], morph)),
    },
    carboxylFade: 1 - morph,
    g3pGlow: morph,
  };
}

export function calvinReductionProgress(ms: number) {
  const atp = calvinSegmentT(ms, 1600, 4300);
  const nadph = calvinSegmentT(ms, 4300, 7700);
  const react = calvinSegmentT(ms, 7700, 9200);
  const g3pMorph = calvinSegmentT(ms, 7700, 10800);
  const byprod = calvinSegmentT(ms, 9200, 11200);
  const intro = calvinSegmentT(ms, 0, 1200);
  const scale = calvinSegmentT(ms, REDUCTION_OUTCOME.scaleStart, REDUCTION_OUTCOME.scaleEnd);
  const exit = calvinSegmentT(ms, REDUCTION_OUTCOME.exitStart, REDUCTION_OUTCOME.exitEnd);
  const remain = calvinSegmentT(ms, REDUCTION_OUTCOME.remainStart, REDUCTION_OUTCOME.remainEnd);
  const mainSiteFade = calvinSegmentT(ms, 10600, 12000);

  const sitePulse = Math.max(atp, nadph) * (1 - g3pMorph);

  return {
    intro,
    atp,
    nadph,
    react,
    g3pMorph,
    byprod,
    sitePulse,
    scale,
    exit,
    remain,
    mainSiteFade,
    showOutcome: ms >= REDUCTION_OUTCOME.scaleStart - 200,
    showScalePhase: scale > 0.02 && exit < 0.08,
    showExitPhase: exit > 0.03,
    showRemainPhase: remain > 0.03,
    showAtpTravel: atp > 0.02 && atp < 0.94 && byprod < 0.12 && mainSiteFade < 0.35,
    showAtpDocked: atp >= 0.94 && byprod < 0.12 && mainSiteFade < 0.35,
    showNadphTravel: nadph > 0.02 && nadph < 0.94 && byprod < 0.12 && mainSiteFade < 0.35,
    showNadphDocked: nadph >= 0.94 && byprod < 0.12 && mainSiteFade < 0.35,
    showByproducts: byprod > 0.05 && mainSiteFade < 0.5,
  };
}

export function calvinReductionCaption3d(ms: number): string {
  if (ms < 1600) return "Two 3-PGA molecules from carbon fixation await reduction.";
  if (ms < 4300) return "ATP adds phosphate energy to 3-PGA — ATP → ADP.";
  if (ms < 7700) return "NADPH donates high-energy electrons — NADPH → NADP⁺.";
  if (ms < 10800) return "3-PGA is reduced to G3P, a high-energy 3-carbon sugar.";
  if (ms < REDUCTION_OUTCOME.scaleEnd) return "After 3 turns of the cycle, 6 G3P are produced from 3 CO₂.";
  if (ms < REDUCTION_OUTCOME.exitEnd) return "1 G3P exits the cycle to build glucose and other sugars.";
  if (ms < REDUCTION_OUTCOME.remainEnd) return "5 G3P remain in the cycle for RuBP regeneration.";
  return "Reduction complete — G3P carries energy forward in the Calvin cycle.";
}
