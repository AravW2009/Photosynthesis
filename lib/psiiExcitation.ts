/** Animation phases for the PSII excitation mini-stage */
export type PsiiExcitationPhase =
  | "idle"
  | "zoom"
  | "photon"
  | "excite"
  | "transfer"
  | "complete";

export const PSII_EXCITATION_BODY =
  "Inside Photosystem II, light energy is absorbed by P680. This excites an electron to a higher energy state, and pheophytin captures that electron as the first electron acceptor.";

export const PSII_EXCITATION_LABELS = {
  p680Absorb: "P680 absorbs light energy",
  photonExcite: "Photon excites an electron",
  higherState: "Electron moves to a higher energy state",
  pheophytinAccept: "Pheophytin accepts the electron",
} as const;

/** Concentric energy shells around P680 (viewBox-local units) */
export const PSII_RING_RADII = [18, 26, 34, 42] as const;
export const PSII_OUTERMOST_RING_R = PSII_RING_RADII[PSII_RING_RADII.length - 1];

/** Electron positions on the ring diagram (local to P680 center) */
export const PSII_ELECTRON_POSITIONS = {
  /** Resting on P680 before light hits */
  ground: { x: 0, y: 6 },
  /** 4th shell, 3 o'clock — single jump when photon excites the electron */
  outerRingRight: { x: PSII_OUTERMOST_RING_R, y: 0 },
  /** At pheophytin during transfer */
  pheophytin: { x: 70, y: 0 },
} as const;

/** Milliseconds between auto-advance steps when the stage opens */
export const PSII_PHASE_TIMINGS = {
  zoom: 500,
  photon: 1400,
  excite: 2800,
  transfer: 4200,
  complete: 5600,
} as const;
