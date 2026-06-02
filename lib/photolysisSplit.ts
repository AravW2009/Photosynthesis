import {
  PHOTOLYSIS_PHASE_TIMINGS,
  type PhotolysisPhase,
} from "@/lib/photolysisStage";

/** Smooth 0–1 curve */
export function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function easeOutExpo(t: number): number {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

/**
 * Progress of the 2H₂O cleavage animation (0 = intact, 1 = fully split).
 * Ramps during `split` phase and holds at 1 afterward.
 */
export function photolysisSplitProgress(
  sequenceMs: number,
  phase: PhotolysisPhase
): number {
  const afterSplit: PhotolysisPhase[] = [
    "o2Release",
    "hRelease",
    "electronTransfer",
    "regenerate",
    "complete",
  ];
  if (afterSplit.includes(phase)) return 1;

  const splitStart = PHOTOLYSIS_PHASE_TIMINGS.split;
  const splitEnd = PHOTOLYSIS_PHASE_TIMINGS.o2Release;

  if (phase !== "split" && sequenceMs < splitStart) return 0;

  const t = Math.max(
    0,
    Math.min(1, (sequenceMs - splitStart) / (splitEnd - splitStart))
  );
  return easeOutExpo(t);
}

/** 0–1 tension glow while water is bound at OEC (late waterBind) */
export function photolysisBindTension(
  sequenceMs: number,
  phase: PhotolysisPhase
): number {
  if (phase !== "waterBind") return 0;
  const start = PHOTOLYSIS_PHASE_TIMINGS.waterBind;
  const end = PHOTOLYSIS_PHASE_TIMINGS.split;
  const t = (sequenceMs - start) / (end - start);
  return easeOutCubic(Math.max(0, Math.min(1, t)));
}

/** 0–1 waters traveling from bulk toward OEC binding sites */
export function photolysisWaterApproach(
  sequenceMs: number,
  phase: PhotolysisPhase
): number {
  if (
    phase === "split" ||
    phase === "o2Release" ||
    phase === "hRelease" ||
    phase === "electronTransfer" ||
    phase === "regenerate" ||
    phase === "complete"
  ) {
    return 1;
  }
  if (phase === "waterBind") {
    const start = PHOTOLYSIS_PHASE_TIMINGS.waterBind;
    const end = PHOTOLYSIS_PHASE_TIMINGS.split;
    return easeOutCubic(
      Math.max(0, Math.min(1, (sequenceMs - start) / (end - start)))
    );
  }
  if (phase === "oecFocus") {
    const start = PHOTOLYSIS_PHASE_TIMINGS.oecFocus;
    const end = PHOTOLYSIS_PHASE_TIMINGS.waterBind;
    return easeOutCubic(
      Math.max(0, Math.min(1, (sequenceMs - start) / (end - start))) * 0.45
    );
  }
  return 0;
}

/**
 * 0–1 electron traveling from OEC → P680+.
 * Begins as water cleavage finishes, completes during electronTransfer.
 */
export function photolysisElectronToP680(
  sequenceMs: number,
  phase: PhotolysisPhase,
  splitProgress: number
): number {
  if (phase === "regenerate" || phase === "complete") return 1;

  const transferStart = PHOTOLYSIS_PHASE_TIMINGS.hRelease;
  const transferEnd = PHOTOLYSIS_PHASE_TIMINGS.regenerate;

  if (phase === "electronTransfer") {
    return easeOutCubic(
      Math.max(
        0,
        Math.min(1, (sequenceMs - transferStart) / (transferEnd - transferStart))
      )
    );
  }

  if (phase === "hRelease" && splitProgress >= 1) {
    const start = PHOTOLYSIS_PHASE_TIMINGS.hRelease;
    const t = (sequenceMs - start) / 600;
    return easeOutCubic(Math.min(0.2, t));
  }

  if (splitProgress > 0.82) {
    return easeOutCubic((splitProgress - 0.82) / 0.18) * 0.12;
  }

  return 0;
}
