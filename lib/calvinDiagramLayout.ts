/** SVG layout for Calvin carbon-fixation animation (viewBox 0 0 320 200) */

export const CALVIN_VIEWBOX = { w: 320, h: 200 } as const;

export const CALVIN_DIAGRAM = {
  /** Scene focal — stroma chloroplast interior */
  focal: { x: 160, y: 100 },
  rubp: { x: 88, y: 102 },
  co2Start: { x: 278, y: 38 },
  co2Meet: { x: 148, y: 92 },
  rubisco: { x: 152, y: 98, w: 56, h: 42 },
  unstable: { x: 160, y: 100 },
  pgaLeft: { x: 92, y: 158 },
  pgaRight: { x: 228, y: 158 },
  arrowCo2: {
    from: { x: 268, y: 48 },
    to: { x: 155, y: 88 },
  },
} as const;

/** Quadratic path for CO₂ approach */
export function co2PathPoint(t: number): { x: number; y: number } {
  const { co2Start, co2Meet } = CALVIN_DIAGRAM;
  const cx = (co2Start.x + co2Meet.x) / 2 + 12;
  const cy = (co2Start.y + co2Meet.y) / 2 - 28;
  const u = 1 - t;
  return {
    x: u * u * co2Start.x + 2 * u * t * cx + t * t * co2Meet.x,
    y: u * u * co2Start.y + 2 * u * t * cy + t * t * co2Meet.y,
  };
}

export function lerpPoint(
  a: { x: number; y: number },
  b: { x: number; y: number },
  t: number
): { x: number; y: number } {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}
