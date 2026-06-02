export interface ChloroplastDot {
  cx: number;
  cy: number;
  r: number;
  phase: number;
  shade: number;
}

export interface MicroscopicCell {
  id: string;
  /** Closed polygon in 0–100 viewBox space */
  polygon: [number, number][];
  chloroplasts: ChloroplastDot[];
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hexPoints(
  cx: number,
  cy: number,
  r: number,
  jitter: number,
  rand: () => number
): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 6;
    pts.push([
      cx + Math.cos(angle) * (r + (rand() - 0.5) * jitter),
      cy + Math.sin(angle) * (r + (rand() - 0.5) * jitter),
    ]);
  }
  return pts;
}

function polygonCentroid(poly: [number, number][]): [number, number] {
  let x = 0;
  let y = 0;
  for (const [px, py] of poly) {
    x += px;
    y += py;
  }
  return [x / poly.length, y / poly.length];
}

function buildChloroplasts(
  cx: number,
  cy: number,
  rand: () => number,
  count: number
): ChloroplastDot[] {
  const dots: ChloroplastDot[] = [];
  for (let i = 0; i < count; i++) {
    const angle = rand() * Math.PI * 2;
    const dist = rand() * 3.8;
    dots.push({
      cx: cx + Math.cos(angle) * dist,
      cy: cy + Math.sin(angle) * dist,
      r: 0.55 + rand() * 0.45,
      phase: rand() * Math.PI * 2,
      shade: 0.65 + rand() * 0.35,
    });
  }
  return dots;
}

/** Stable microscopic grid inspired by mesophyll cell reference */
export function buildMicroscopicCells(): MicroscopicCell[] {
  const rand = mulberry32(42);
  const layouts: { cx: number; cy: number; r: number; count: number }[] = [
    { cx: 18, cy: 22, r: 7.2, count: 18 },
    { cx: 38, cy: 18, r: 7.8, count: 20 },
    { cx: 58, cy: 20, r: 7.4, count: 19 },
    { cx: 78, cy: 24, r: 7, count: 17 },
    { cx: 12, cy: 42, r: 8, count: 22 },
    { cx: 32, cy: 40, r: 8.4, count: 24 },
    { cx: 52, cy: 38, r: 8.2, count: 23 },
    { cx: 72, cy: 42, r: 7.6, count: 20 },
    { cx: 88, cy: 44, r: 6.2, count: 15 },
    { cx: 22, cy: 62, r: 7.8, count: 21 },
    { cx: 44, cy: 60, r: 8.6, count: 25 },
    { cx: 66, cy: 58, r: 8, count: 22 },
    { cx: 84, cy: 62, r: 6.8, count: 16 },
    { cx: 16, cy: 80, r: 7, count: 18 },
    { cx: 38, cy: 78, r: 8.2, count: 24 },
    { cx: 60, cy: 76, r: 8.4, count: 23 },
    { cx: 82, cy: 78, r: 7.2, count: 19 },
    { cx: 50, cy: 92, r: 7.4, count: 20 },
  ];

  return layouts.map((layout, i) => {
    const jitter = 0.9 + rand() * 0.6;
    const polygon = hexPoints(layout.cx, layout.cy, layout.r, jitter, rand);
    const [cx, cy] = polygonCentroid(polygon);
    return {
      id: `cell-${i}`,
      polygon,
      chloroplasts: buildChloroplasts(cx, cy, rand, layout.count),
    };
  });
}

export const MICROSCOPIC_CELLS = buildMicroscopicCells();

/** Lighter grid for smooth zoom transition (~40% fewer SVG nodes) */
export function buildMicroscopicCellsLite(): MicroscopicCell[] {
  const rand = mulberry32(77);
  const layouts: { cx: number; cy: number; r: number; count: number }[] = [
    { cx: 22, cy: 24, r: 8, count: 10 },
    { cx: 50, cy: 20, r: 8.2, count: 11 },
    { cx: 78, cy: 26, r: 7.5, count: 9 },
    { cx: 16, cy: 50, r: 8.4, count: 11 },
    { cx: 44, cy: 48, r: 8.8, count: 12 },
    { cx: 72, cy: 50, r: 8, count: 10 },
    { cx: 30, cy: 74, r: 8.2, count: 11 },
    { cx: 58, cy: 72, r: 8.6, count: 12 },
    { cx: 50, cy: 90, r: 7.6, count: 9 },
  ];

  return layouts.map((layout, i) => {
    const jitter = 0.85 + rand() * 0.5;
    const polygon = hexPoints(layout.cx, layout.cy, layout.r, jitter, rand);
    const [cx, cy] = polygonCentroid(polygon);
    return {
      id: `lite-${i}`,
      polygon,
      chloroplasts: buildChloroplasts(cx, cy, rand, layout.count),
    };
  });
}

export const MICROSCOPIC_CELLS_LITE = buildMicroscopicCellsLite();

/** Center-left hex cell — focal cluster for Stage 3 zoom (matches UI reference) */
export const FOCAL_CELL_ID = "lite-4";

function clusterCentroid(chloroplasts: ChloroplastDot[]): { cx: number; cy: number } {
  if (chloroplasts.length === 0) return { cx: 44, cy: 48 };
  let x = 0;
  let y = 0;
  for (const cp of chloroplasts) {
    x += cp.cx;
    y += cp.cy;
  }
  return { cx: x / chloroplasts.length, cy: y / chloroplasts.length };
}

const focalCell = MICROSCOPIC_CELLS_LITE.find((c) => c.id === FOCAL_CELL_ID);

/** Zoom origin for scroll / CTA into the labelled chloroplast cluster */
export const FOCAL_CHLOROPLAST_TARGET = focalCell
  ? clusterCentroid(focalCell.chloroplasts)
  : { cx: 44, cy: 48 };

export function isChloroplastInFocalCell(cp: ChloroplastDot): boolean {
  if (!focalCell) return false;
  return focalCell.chloroplasts.some(
    (c) => Math.hypot(c.cx - cp.cx, c.cy - cp.cy) < 0.08
  );
}

/** Label points at the focal cluster (center-left hex) */
export const CHLOROPLAST_LABEL = {
  x: FOCAL_CHLOROPLAST_TARGET.cx + 14,
  y: FOCAL_CHLOROPLAST_TARGET.cy - 10,
  anchorX: FOCAL_CHLOROPLAST_TARGET.cx,
  anchorY: FOCAL_CHLOROPLAST_TARGET.cy - 2,
};
export const CHLOROPHYLL_LABEL = { x: 44, y: 68 };
