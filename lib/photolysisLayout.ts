/** Shared 3D layout for Stage 5 photolysis (world / OEC-local space) */

export type Vec3 = [number, number, number];

export const OEC_ORIGIN: Vec3 = [1.4, 0, 0];
export const P680_ORIGIN: Vec3 = [-2.2, 0, 0];
/** Where e⁻ leaves the Mn₄CaO₅ cluster (near Mn4 / O5) */
export const ELECTRON_ORIGIN_LOCAL: Vec3 = [-0.28, 0.12, 0.04];
export const ELECTRON_ORIGIN_WORLD: Vec3 = [
  OEC_ORIGIN[0] + ELECTRON_ORIGIN_LOCAL[0],
  OEC_ORIGIN[1] + ELECTRON_ORIGIN_LOCAL[1],
  OEC_ORIGIN[2] + ELECTRON_ORIGIN_LOCAL[2],
];

/** Label shown on water molecules at the OEC */
export const H2O_LABEL = "H₂O";

export type OecAtomId =
  | "Mn1"
  | "Mn2"
  | "Mn3"
  | "Mn4"
  | "Ca"
  | "O1"
  | "O2"
  | "O3"
  | "O4"
  | "O5"
  | "W1"
  | "W2"
  | "W3"
  | "W4";

export const OEC_ATOMS: Record<
  OecAtomId,
  { pos: Vec3; color: string; emissive: string; radius: number }
> = {
  Mn1: { pos: [0.22, 0.2, 0.14], color: "#6d28d9", emissive: "#a78bfa", radius: 0.11 },
  Mn2: { pos: [0.38, 0.02, -0.08], color: "#5b21b6", emissive: "#8b5cf6", radius: 0.11 },
  Mn3: { pos: [0.12, -0.22, 0.18], color: "#6d28d9", emissive: "#a78bfa", radius: 0.11 },
  Mn4: { pos: [-0.42, 0.06, -0.04], color: "#4c1d95", emissive: "#7c3aed", radius: 0.11 },
  Ca: { pos: [-0.08, 0.38, 0.1], color: "#22c55e", emissive: "#4ade80", radius: 0.12 },
  O1: { pos: [0.26, 0.1, 0.06], color: "#dc2626", emissive: "#f87171", radius: 0.085 },
  O2: { pos: [0.2, -0.08, 0.1], color: "#dc2626", emissive: "#f87171", radius: 0.085 },
  O3: { pos: [0.06, 0.02, 0.2], color: "#b91c1c", emissive: "#ef4444", radius: 0.08 },
  O4: { pos: [0.02, 0.24, 0.12], color: "#dc2626", emissive: "#f87171", radius: 0.085 },
  O5: { pos: [-0.18, 0.1, 0.06], color: "#b91c1c", emissive: "#ef4444", radius: 0.08 },
  W1: { pos: [-0.62, 0.18, 0.12], color: "#ef4444", emissive: "#fca5a5", radius: 0.09 },
  W2: { pos: [-0.58, -0.12, -0.14], color: "#ef4444", emissive: "#fca5a5", radius: 0.09 },
  W3: { pos: [-0.12, 0.58, 0.16], color: "#ef4444", emissive: "#fca5a5", radius: 0.09 },
  W4: { pos: [0.06, 0.52, -0.06], color: "#ef4444", emissive: "#fca5a5", radius: 0.09 },
};

/** Two H₂O molecules bind at these OEC water sites */
export const PHOTOLYSIS_WATER_SITES: {
  site: Vec3;
  approachFrom: Vec3;
  label: string;
}[] = [
  {
    site: OEC_ATOMS.W1.pos,
    approachFrom: [-1.05, 0.45, 0.55],
    label: H2O_LABEL,
  },
  {
    site: OEC_ATOMS.W3.pos,
    approachFrom: [0.35, 1.05, 0.45],
    label: H2O_LABEL,
  },
];

export const OEC_CORE_BONDS: [OecAtomId, OecAtomId][] = [
  ["Mn1", "O1"],
  ["Mn2", "O1"],
  ["Mn3", "O1"],
  ["Mn2", "O2"],
  ["Mn3", "O2"],
  ["Mn1", "O4"],
  ["Ca", "O4"],
  ["Ca", "O3"],
  ["Mn3", "O3"],
  ["Mn4", "O5"],
  ["O5", "Ca"],
  ["Mn1", "O2"],
  ["Mn4", "O3"],
];

/** Dashed bonds for protein ligands only — water is not part of the Mn₄CaO₅ cluster */
export const OEC_DASHED_BONDS: [OecAtomId, OecAtomId][] = [];

export const OEC_LIGANDS: {
  label: string;
  points: Vec3[];
  attach: OecAtomId;
}[] = [
  {
    label: "D1-E189",
    attach: "Ca",
    points: [
      [0.15, 0.55, 0.2],
      [0.28, 0.68, 0.28],
      [0.38, 0.62, 0.35],
    ],
  },
  {
    label: "D1-D170",
    attach: "Mn2",
    points: [
      [0.55, 0.12, -0.05],
      [0.68, 0.22, -0.12],
    ],
  },
  {
    label: "CP43-E354",
    attach: "Mn1",
    points: [
      [0.35, 0.35, 0.28],
      [0.48, 0.42, 0.32],
    ],
  },
];
