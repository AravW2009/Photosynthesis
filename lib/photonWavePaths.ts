export interface WaveRayConfig {
  id: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  ctrlX: number;
  ctrlY: number;
  strokeWidth: number;
  particleCount: number;
  duration: number;
}

/** Shared center — SunCore, beam disc, and halo rings are concentric */
export const SUN_CENTER = { cx: 50, cy: 21 };

export const SUN_CORE_SVG = { cx: SUN_CENTER.cx, cy: SUN_CENTER.cy, r: 2.4 };

/** Main yellow beam disc (same center as core) */
export const SUN_BEAM_SVG = { cx: SUN_CENTER.cx, cy: SUN_CENTER.cy, r: 8.5 };

/** Propagating halo circles — radii grow outward from SUN_CENTER */
export const SUN_HALO_RADII = [10.2, 11.6, 13] as const;

/** Clip out ray strokes inside the sun stack */
export const SUN_CLIP_RADIUS = 13.8;

/** @deprecated Use SUN_CORE_SVG or SUN_CENTER */
export const SUN_SVG = SUN_CORE_SVG;

/** SVG viewBox targets — tight cluster on the plant canopy (not the frame edges) */
export const PHOTON_SVG_TARGETS = {
  upperLeftLeaf: { x: 44.5, y: 64.2 },
  midLeftLeaf: { x: 47.2, y: 65.8 },
  heroLeafTop: { x: 50, y: 62.4 },
  midRightLeaf: { x: 52.8, y: 65.8 },
  upperRightLeaf: { x: 55.5, y: 64.2 },
} as const;

export type PhotonSvgTargetKey = keyof typeof PHOTON_SVG_TARGETS;

const RAY_ORDER: PhotonSvgTargetKey[] = [
  "upperLeftLeaf",
  "midLeftLeaf",
  "heroLeafTop",
  "midRightLeaf",
  "upperRightLeaf",
];

/** Radians from nadir on the sun disc — narrow fan so rays land on the canopy */
const SUN_ANGLES: Record<PhotonSvgTargetKey, number> = {
  upperLeftLeaf: -0.44,
  midLeftLeaf: -0.22,
  heroLeafTop: 0,
  midRightLeaf: 0.22,
  upperRightLeaf: 0.44,
};

function sunSurface(angle: number): { startX: number; startY: number } {
  const { cx, cy, r } = SUN_BEAM_SVG;
  const rim = r * 0.99;
  return {
    startX: cx + Math.sin(angle) * rim,
    startY: cy + Math.cos(angle) * rim * 0.52 + rim * 0.4,
  };
}

function controlBetween(
  startX: number,
  startY: number,
  endX: number,
  endY: number
): { ctrlX: number; ctrlY: number } {
  const dx = endX - startX;
  const dy = endY - startY;
  return {
    ctrlX: startX + dx * 0.4,
    ctrlY: startY + dy * 0.44,
  };
}

export function buildFanPath(ray: WaveRayConfig): string {
  const { startX, startY, ctrlX, ctrlY, endX, endY } = ray;
  return `M ${startX.toFixed(2)} ${startY.toFixed(2)} Q ${ctrlX.toFixed(2)} ${ctrlY.toFixed(2)} ${endX.toFixed(2)} ${endY.toFixed(2)}`;
}

function buildWaveRay(
  id: PhotonSvgTargetKey,
  strokeWidth: number,
  particleCount: number,
  duration: number
): WaveRayConfig {
  const target = PHOTON_SVG_TARGETS[id];
  const start = sunSurface(SUN_ANGLES[id]);
  const { ctrlX, ctrlY } = controlBetween(
    start.startX,
    start.startY,
    target.x,
    target.y
  );

  return {
    id: `ray-${id}`,
    ...start,
    ctrlX,
    ctrlY,
    endX: target.x,
    endY: target.y,
    strokeWidth,
    particleCount,
    duration,
  };
}

export const WAVE_RAYS: WaveRayConfig[] = [
  buildWaveRay("upperLeftLeaf", 0.5, 2, 2.8),
  buildWaveRay("midLeftLeaf", 0.54, 2, 2.6),
  buildWaveRay("heroLeafTop", 0.52, 2, 2.5),
  buildWaveRay("midRightLeaf", 0.54, 2, 2.6),
  buildWaveRay("upperRightLeaf", 0.5, 2, 2.8),
];

/** Impact markers for optional SVG glow */
export const PHOTON_IMPACT_SVG = RAY_ORDER.map((key) => ({
  key,
  ...PHOTON_SVG_TARGETS[key],
}));
