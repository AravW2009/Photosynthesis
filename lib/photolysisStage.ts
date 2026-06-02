/** Guided animation phases for Stage 5 — photolysis & P680 regeneration */
export type PhotolysisPhase =
  | "idle"
  | "enter"
  | "need"
  | "oecFocus"
  | "waterBind"
  | "split"
  | "o2Release"
  | "hRelease"
  | "electronTransfer"
  | "regenerate"
  | "complete";

export const PHOTOLYSIS_TITLE = "Photolysis Regenerates P680";

export const PHOTOLYSIS_BODY =
  "After P680 donates an excited electron, it becomes P680+. Water is split at the oxygen-evolving complex, releasing oxygen, protons, and electrons. These electrons replace the lost electron in P680, regenerating the reaction center.";

export const OEC_MODAL = {
  title: "Mn₄CaO₅ cluster",
  roleHeading: "Role in photosynthesis",
  roleBody:
    "In photosystem II, this metal–oxo cluster oxidizes water—removing electrons from H₂O to form O₂, release H⁺ into the lumen, and supply e⁻ that restore P680+.",
} as const;

export const PHOTOLYSIS_LABELS = {
  needElectron: "P680 needs a replacement electron",
  oxygenReleased: "Oxygen released",
  hPlusLumen: "H⁺ released into lumen",
  regenerated: "P680 regenerated",
  replacement: "Replacement electron restores P680",
  waterSplitsAtOec: "H₂O splits at the oxygen-evolving complex",
  electronFromWater: "e⁻ from water travels to P680+",
  /** Brief caption while water binds at the OEC */
  waterSplitProcess: "Water splits at the OEC, releasing O₂, H⁺, and electrons to P680+.",
} as const;

export type PhotolysisTooltipId =
  | "p680plus"
  | "oec"
  | "h2o"
  | "o2"
  | "hplus"
  | "electron";

export const PHOTOLYSIS_TOOLTIPS: Record<
  PhotolysisTooltipId,
  { title: string; body: string }
> = {
  p680plus: {
    title: "P680+",
    body: "P680 has lost an electron and must be regenerated.",
  },
  oec: {
    title: "Oxygen-evolving complex (Mn₄CaO₅)",
    body: "The oxygen-evolving complex is a Mn₄CaO₅ metal cluster that splits water to replace electrons lost by P680.",
  },
  h2o: {
    title: "H₂O",
    body: "Water is the source of replacement electrons.",
  },
  o2: {
    title: "O₂",
    body: "Oxygen is released as a byproduct.",
  },
  hplus: {
    title: "H⁺",
    body: "Protons are released into the thylakoid lumen.",
  },
  electron: {
    title: "e⁻",
    body: "These electrons restore P680 and help continue electron flow.",
  },
};

/** Milliseconds from stage open */
export const PHOTOLYSIS_PHASE_TIMINGS = {
  enter: 600,
  need: 1800,
  oecFocus: 3000,
  waterBind: 4200,
  split: 5600,
  o2Release: 6800,
  hRelease: 8000,
  electronTransfer: 9400,
  regenerate: 10800,
  complete: 12000,
} as const;

export function photolysisPhaseAtTime(ms: number): PhotolysisPhase {
  if (ms >= PHOTOLYSIS_PHASE_TIMINGS.complete) return "complete";
  if (ms >= PHOTOLYSIS_PHASE_TIMINGS.regenerate) return "regenerate";
  if (ms >= PHOTOLYSIS_PHASE_TIMINGS.electronTransfer) return "electronTransfer";
  if (ms >= PHOTOLYSIS_PHASE_TIMINGS.hRelease) return "hRelease";
  if (ms >= PHOTOLYSIS_PHASE_TIMINGS.o2Release) return "o2Release";
  if (ms >= PHOTOLYSIS_PHASE_TIMINGS.split) return "split";
  if (ms >= PHOTOLYSIS_PHASE_TIMINGS.waterBind) return "waterBind";
  if (ms >= PHOTOLYSIS_PHASE_TIMINGS.oecFocus) return "oecFocus";
  if (ms >= PHOTOLYSIS_PHASE_TIMINGS.need) return "need";
  if (ms >= PHOTOLYSIS_PHASE_TIMINGS.enter) return "enter";
  return "idle";
}
