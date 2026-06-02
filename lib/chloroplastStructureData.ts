import { FOCAL_CHLOROPLAST_TARGET } from "@/lib/microscopicLeafData";

/** Grana stack layout in 0–100 viewBox (chloroplast interior) */
export interface GranaStackConfig {
  id: string;
  x: number;
  y: number;
  scale: number;
  discCount: number;
  tilt: number;
}

export const GRANA_STACKS: GranaStackConfig[] = [
  { id: "g1", x: 38, y: 52, scale: 1, discCount: 6, tilt: -8 },
  { id: "g2", x: 58, y: 48, scale: 0.92, discCount: 5, tilt: 6 },
  { id: "g3", x: 48, y: 66, scale: 0.78, discCount: 4, tilt: -4 },
];

/** Stroma lamellae connect these stack pairs */
export const STROMA_LAMELLAE: [string, string][] = [
  ["g1", "g2"],
  ["g2", "g3"],
];

export function stackCenter(id: string): { x: number; y: number } | null {
  const s = GRANA_STACKS.find((g) => g.id === id);
  return s ? { x: s.x, y: s.y } : null;
}

/** Default chloroplast zoom origin — focal labelled cluster in center-left cell */
export const DEFAULT_CHLOROPLAST_TARGET = FOCAL_CHLOROPLAST_TARGET;

export const CHLOROPLAST_LABELS = {
  chloroplast: { x: 50, y: 14, anchorX: 50, anchorY: 22 },
  stroma: { x: 12, y: 34, anchorX: 22, anchorY: 38 },
  grana: { x: 74, y: 42, anchorX: 58, anchorY: 46 },
  thylakoids: { x: 80, y: 60, anchorX: 58, anchorY: 56 },
  lightAbsorption: { x: 20, y: 70, anchorX: 48, anchorY: 44 },
} as const;
