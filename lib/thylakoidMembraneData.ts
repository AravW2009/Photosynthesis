/** Default thylakoid disc to zoom from (g2 stack — light absorption site) */
export const DEFAULT_THYLAKOID_TARGET = { cx: 58, cy: 48, stackId: "g2" };

/** Chloroplast viewBox % — same focal stack as DEFAULT_THYLAKOID_TARGET */
export const CHLOROPLAST_THYLAKOID_TARGET = {
  cx: DEFAULT_THYLAKOID_TARGET.cx,
  cy: DEFAULT_THYLAKOID_TARGET.cy,
};

/** Thylakoid diagram viewBox 160×100 — membrane / ETC focal point (%) */
export const THYLAKOID_MEMBRANE_FOCAL = { cx: 50, cy: 50 };

export type ThylakoidHotspotId =
  | "psii"
  | "etc-carriers"
  | "psi"
  | "atp-synthase"
  | "nadp-reductase"
  | "lumen"
  | "stroma";

/** Visual ids for Pq / Cyt / Pc complexes (shared hover + click) */
export type EtcCarrierProteinId = "pq" | "cyt" | "pc";

export function isEtcCarriersActive(
  hovered: ThylakoidHotspotId | null,
  cytModalOpen: boolean
): boolean {
  return cytModalOpen || hovered === "etc-carriers";
}

export interface ThylakoidHotspot {
  id: ThylakoidHotspotId;
  label: string;
  tooltip: string;
  /** Hit area in diagram viewBox (0–160 x 0–100) */
  x: number;
  y: number;
  w: number;
  h: number;
}

export const THYLAKOID_HOTSPOTS: ThylakoidHotspot[] = [
  {
    id: "psii",
    label: "PSII",
    tooltip:
      "Photons excite electrons. Water is split to replace lost electrons.",
    x: 14,
    y: 34,
    w: 22,
    h: 22,
  },
  {
    id: "etc-carriers",
    label: "Pq · Cyt · Pc",
    tooltip:
      "Electron carriers between PSII and PSI — click to see e⁻ flow and H⁺ pumping.",
    x: 35,
    y: 33,
    w: 42,
    h: 34,
  },
  {
    id: "psi",
    label: "PSI",
    tooltip: "Light re-energizes electrons before they reduce NADP⁺.",
    x: 72,
    y: 34,
    w: 20,
    h: 22,
  },
  {
    id: "nadp-reductase",
    label: "NADP⁺ reductase",
    tooltip: "Electrons and H⁺ reduce NADP⁺ into NADPH.",
    x: 92,
    y: 58,
    w: 24,
    h: 18,
  },
  {
    id: "atp-synthase",
    label: "ATP synthase",
    tooltip: "H⁺ flows through ATP synthase, producing ATP.",
    x: 114,
    y: 36,
    w: 28,
    h: 42,
  },
  {
    id: "lumen",
    label: "Thylakoid interior (lumen)",
    tooltip: "H⁺ accumulates here, building a proton gradient.",
    x: 20,
    y: 8,
    w: 120,
    h: 28,
  },
  {
    id: "stroma",
    label: "Stroma",
    tooltip: "ATP and NADPH are released into the stroma.",
    x: 10,
    y: 68,
    w: 140,
    h: 26,
  },
];

/** Electron path along ETC (viewBox coords) */
export const ETC_ELECTRON_PATH =
  "M 28 48 L 42 48 L 54 48 L 66 48 L 78 48 L 92 52 L 102 56";
