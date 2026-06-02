export type CalvinPhase =
  | "idle"
  | "zoom"
  | "rubp"
  | "co2"
  | "rubisco"
  | "attach"
  | "unstable"
  | "split"
  | "complete";

export const CALVIN_PHASE_TIMINGS = {
  idle: 0,
  zoom: 0,
  rubp: 0,
  /** Brief RuBP hold, then CO₂ begins approaching */
  co2: 350,
  rubisco: 1900,
  attach: 3700,
  unstable: 4900,
  split: 4900,
  complete: 6100,
} as const;

export const CALVIN_TITLE = "Calvin Cycle — Carbon Fixation";
export const CALVIN_BODY =
  "Rubisco catalyzes the first step of the Calvin cycle: attaching CO₂ to RuBP in the chloroplast stroma.";

export const CALVIN_SUMMARY =
  "Carbon fixation: Rubisco attaches CO₂ to RuBP, forming an unstable 6-carbon intermediate that splits into two 3-PGA molecules.";

export const CALVIN_LABELS: Record<CalvinPhase, string> = {
  idle: "",
  zoom: "Zooming into the stroma — site of the Calvin cycle",
  rubp: "RuBP (ribulose 1,5-bisphosphate) is ready to accept CO₂",
  co2: "CO₂ diffuses from the leaf interior toward RuBP",
  rubisco: "Rubisco — the carbon-fixation enzyme",
  attach: "Rubisco couples CO₂ to RuBP",
  unstable: "Unstable 6-carbon intermediate forms briefly",
  split: "The intermediate splits into two 3-PGA molecules",
  complete: CALVIN_SUMMARY,
};

export const CALVIN_NEXT_HINT =
  "Next: reduction phase — 3-PGA is reduced using ATP and NADPH.";

export function calvinPhaseAtTime(ms: number): CalvinPhase {
  if (ms >= CALVIN_PHASE_TIMINGS.complete) return "complete";
  if (ms >= CALVIN_PHASE_TIMINGS.split) return "split";
  if (ms >= CALVIN_PHASE_TIMINGS.unstable) return "unstable";
  if (ms >= CALVIN_PHASE_TIMINGS.attach) return "attach";
  if (ms >= CALVIN_PHASE_TIMINGS.rubisco) return "rubisco";
  if (ms >= CALVIN_PHASE_TIMINGS.co2) return "co2";
  if (ms >= CALVIN_PHASE_TIMINGS.rubp) return "rubp";
  if (ms >= CALVIN_PHASE_TIMINGS.zoom) return "zoom";
  return "idle";
}

/** Eased 0–1 between two time marks */
export function calvinSegmentT(ms: number, start: number, end: number): number {
  if (ms <= start) return 0;
  if (ms >= end) return 1;
  const t = (ms - start) / (end - start);
  return t * t * (3 - 2 * t);
}

export function calvinCaption(phase: CalvinPhase): string {
  return CALVIN_LABELS[phase];
}
