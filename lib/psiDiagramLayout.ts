/** 2D SVG layout for PSI animation (viewBox 0 0 240 120) */

export type Point2D = { x: number; y: number };

export const PSI_DIAGRAM = {
  p700: { x: 52, y: 50 },
  acceptor: { x: 94, y: 46 },
  carriers: [
    { x: 114, y: 50 },
    { x: 134, y: 52 },
    { x: 154, y: 54 },
  ] as Point2D[],
  nadpReductase: { x: 190, y: 56 },
  photonTop: { x: 52, y: 6 },
  psiBlock: { x: 28, y: 42, w: 48, h: 22 },
} as const;

export const PSI_ETC_PATH_D =
  "M 52 50 Q 72 36 94 46 L 114 50 L 134 52 L 154 54 L 190 56";

export function relayPoints(): Point2D[] {
  return [
    PSI_DIAGRAM.p700,
    PSI_DIAGRAM.acceptor,
    ...PSI_DIAGRAM.carriers,
    PSI_DIAGRAM.nadpReductase,
  ];
}

/** Point along relay (t 0 = P700, 1 = NADP reductase) */
export function pointOnRelay(t: number): Point2D {
  const pts = relayPoints();
  const seg = (pts.length - 1) * Math.max(0, Math.min(1, t));
  const i = Math.floor(seg);
  const local = seg - i;
  const a = pts[Math.min(i, pts.length - 1)];
  const b = pts[Math.min(i + 1, pts.length - 1)];
  return {
    x: a.x + (b.x - a.x) * local,
    y: a.y + (b.y - a.y) * local,
  };
}

/** Arc from P700 toward acceptor during capture */
export function acceptorArcPoint(t: number): Point2D {
  const start = PSI_DIAGRAM.p700;
  const end = PSI_DIAGRAM.acceptor;
  const cx = 72;
  const cy = 34;
  const u = 1 - t;
  return {
    x: u * u * start.x + 2 * u * t * cx + t * t * end.x,
    y: u * u * start.y + 2 * u * t * cy + t * t * end.y,
  };
}

/** Top-view structure ring (viewBox 0 0 100 100, center 50,50) */
export function chlorophyllRing2D(count: number, radius: number): Point2D[] {
  const out: Point2D[] = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 - Math.PI / 2;
    out.push({ x: 50 + Math.cos(a) * radius, y: 50 + Math.sin(a) * radius });
  }
  return out;
}

export function helixArcPath(
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  endAngle: number
): string {
  const x1 = cx + Math.cos(startAngle) * radius;
  const y1 = cy + Math.sin(startAngle) * radius;
  const x2 = cx + Math.cos(endAngle) * radius;
  const y2 = cy + Math.sin(endAngle) * radius;
  const large = endAngle - startAngle > Math.PI ? 1 : 0;
  return `M ${x1} ${y1} A ${radius} ${radius} 0 ${large} 1 ${x2} ${y2}`;
}
