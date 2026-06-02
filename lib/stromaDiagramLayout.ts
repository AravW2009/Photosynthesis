/** Leaf cross-section for stroma stage (viewBox 0 0 440 300) */

export const STROMA_VIEWBOX = { w: 440, h: 300 };

export const LEAF_COLORS = {
  bg: "#2a4220",
  epidermis: "#d4ebe4",
  epidermisStroke: "#a8cfc4",
  cellFill: "#b8d88a",
  cellStroke: "#5d8a3c",
  cellFillDark: "#9bc472",
  chloroplast: "#3d9e4a",
  chloroplastLight: "#5ecf5e",
  nucleus: "#8b6914",
  nucleusStroke: "#6d4f3a",
  air: "#f8faf8",
  guardCell: "#8fbb62",
} as const;

/** Neon / HUD palette for futuristic stroma view */
export const FUTURE_COLORS = {
  epidermis: "rgba(165, 243, 252, 0.22)",
  epidermisNeon: "rgba(34, 211, 238, 0.65)",
  cellNeon: "rgba(74, 222, 128, 0.55)",
  focalStroke: "rgba(192, 132, 252, 0.9)",
  guardCell: "rgba(34, 197, 94, 0.35)",
  nucleus: "rgba(180, 140, 90, 0.85)",
  air: "rgba(15, 23, 42, 0.6)",
  chloroplast: "#4ade80",
  chloroplastGlow: "#86efac",
} as const;

/** Upper / lower epidermis cell slots */
export const EPIDERMIS_CELLS = [
  18, 58, 98, 138, 178, 218, 258, 298, 338, 378,
].map((x) => ({ x, w: 36 }));

export const UPPER_EPIDERMIS = { y: 14, h: 24 };
export const LOWER_EPIDERMIS = { y: 262, h: 24 };

/** Tall palisade mesophyll columns */
export const PALISADE_CELLS = [
  { x: 24, y: 44, w: 48, h: 108 },
  { x: 82, y: 42, w: 50, h: 112 },
  { x: 142, y: 44, w: 48, h: 110 },
  { x: 200, y: 42, w: 50, h: 112 },
  { x: 258, y: 44, w: 48, h: 108 },
  { x: 316, y: 42, w: 50, h: 112 },
  { x: 374, y: 46, w: 44, h: 104 },
];

/** Irregular spongy cells (rounded rects) */
export const SPONGY_CELLS = [
  { x: 20, y: 168, w: 72, h: 48, rx: 18 },
  { x: 108, y: 158, w: 78, h: 56, rx: 20 },
  { x: 198, y: 172, w: 68, h: 44, rx: 16 },
  { x: 278, y: 160, w: 76, h: 52, rx: 19 },
  { x: 362, y: 170, w: 58, h: 46, rx: 15 },
  { x: 52, y: 218, w: 64, h: 40, rx: 14 },
  { x: 142, y: 212, w: 70, h: 44, rx: 16 },
  { x: 232, y: 220, w: 62, h: 38, rx: 14 },
  { x: 318, y: 214, w: 68, h: 42, rx: 15 },
];

/** White intercellular air-space blobs in spongy layer */
export const AIR_SPACES = [
  "M 95 175 L 108 158 L 128 168 L 118 192 Z",
  "M 188 168 L 198 158 L 218 175 L 205 198 Z",
  "M 272 178 L 278 162 L 298 170 L 290 200 Z",
  "M 128 218 L 142 208 L 168 220 L 155 242 Z",
  "M 218 228 L 232 218 L 252 232 L 238 248 Z",
  "M 305 222 L 318 212 L 338 228 L 322 245 Z",
];

export const STOMA = { cx: 220, cy: 272, gapW: 36 };

/** Focal Calvin-cycle highlight in palisade (2nd column) */
export const FOCAL_CALVIN = { cx: 107, cy: 98 };

/** Focal point as % for CSS transform (palisade chloroplast / Calvin site) */
export const STROMA_LEAF_FOCAL = {
  cx: (FOCAL_CALVIN.cx / STROMA_VIEWBOX.w) * 100,
  cy: (FOCAL_CALVIN.cy / STROMA_VIEWBOX.h) * 100,
};

export interface ChloroplastDot {
  cx: number;
  cy: number;
  r: number;
}

/** Chloroplasts along palisade cell walls */
export function palisadeChloroplasts(
  x: number,
  y: number,
  w: number,
  h: number,
  count: number,
  seed: number
): ChloroplastDot[] {
  const dots: ChloroplastDot[] = [];
  for (let i = 0; i < count; i++) {
    const side = i % 4;
    const t = (Math.floor(i / 4) + seed) / Math.max(1, Math.ceil(count / 4));
    const along = 0.12 + t * 0.76;
    let cx: number;
    let cy: number;
    if (side === 0) {
      cx = x + 5;
      cy = y + h * along;
    } else if (side === 1) {
      cx = x + w - 5;
      cy = y + h * along;
    } else if (side === 2) {
      cx = x + w * along;
      cy = y + 6;
    } else {
      cx = x + w * along;
      cy = y + h - 6;
    }
    dots.push({ cx, cy, r: 3.2 + (i % 2) * 0.4 });
  }
  return dots;
}

/** Chloroplast clusters inside spongy cells */
export function spongyChloroplasts(
  x: number,
  y: number,
  w: number,
  h: number,
  count: number,
  seed: number
): ChloroplastDot[] {
  const dots: ChloroplastDot[] = [];
  for (let i = 0; i < count; i++) {
    dots.push({
      cx: x + w * (0.25 + ((i * 0.41 + seed) % 1) * 0.5),
      cy: y + h * (0.2 + ((i * 0.33 + seed * 0.5) % 1) * 0.55),
      r: 2.8 + (i % 3) * 0.35,
    });
  }
  return dots;
}

export function cellNucleus(cx: number, cy: number) {
  return { cx, cy };
}
