export type PsiPhase =
  | "idle"
  | "photon"
  | "flash"
  | "excite"
  | "acceptor"
  | "etc"
  | "nadph"
  | "complete";

export const PSI_PHASE_TIMINGS = {
  idle: 0,
  photon: 600,
  flash: 1600,
  excite: 3400,
  acceptor: 5200,
  etc: 9800,
  nadph: 12800,
  complete: 15500,
} as const;

export const PSI_LABELS = {
  idle: "P700 reaction center",
  photon: "P700 absorbs light energy",
  flash: "P700 absorbs light energy",
  excite: "Electrons are excited to a higher energy state",
  acceptor: "The primary electron acceptor captures the excited electron",
  etc: "Electrons move through the PSI electron transport chain",
  nadph: "NADP+ reductase uses electrons to form NADPH",
  complete: "NADPH is released into the stroma",
} as const;

export const PSI_TITLE = "Photosystem I — P700 to NADPH";
export const PSI_BODY =
  "Light re-energizes electrons at P700. They pass through PSI cofactors and reach NADP+ reductase, which helps form NADPH for the Calvin cycle.";

export const PSI_STRUCTURE_MODAL = {
  title: "Photosystem I electron transfer structure",
  body: "Electrons move through PSI cofactors after P700 absorbs light, eventually reaching NADP+ reductase to help form NADPH.",
} as const;

export function psiPhaseAtTime(ms: number): PsiPhase {
  if (ms >= PSI_PHASE_TIMINGS.complete) return "complete";
  if (ms >= PSI_PHASE_TIMINGS.nadph) return "nadph";
  if (ms >= PSI_PHASE_TIMINGS.etc) return "etc";
  if (ms >= PSI_PHASE_TIMINGS.acceptor) return "acceptor";
  if (ms >= PSI_PHASE_TIMINGS.excite) return "excite";
  if (ms >= PSI_PHASE_TIMINGS.flash) return "flash";
  if (ms >= PSI_PHASE_TIMINGS.photon) return "photon";
  return "idle";
}

export function psiCaption(phase: PsiPhase): string {
  return PSI_LABELS[phase];
}

/** Eased 0–1 segment between two time marks */
export function psiSegmentT(ms: number, start: number, end: number): number {
  if (ms <= start) return 0;
  if (ms >= end) return 1;
  const t = (ms - start) / (end - start);
  return t * t * (3 - 2 * t);
}
