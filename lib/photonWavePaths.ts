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

/** SVG viewBox targets aligned with plant canopy (0–100 space) */
export const PHOTON_SVG_TARGETS = {
  upperLeftLeaf: { x: 36, y: 63 },
  midLeftLeaf: { x: 41, y: 65 },
  heroLeafTop: { x: 54, y: 61 },
  midRightLeaf: { x: 59, y: 65 },
  upperRightLeaf: { x: 64, y: 63 },
} as const;

export type PhotonSvgTargetKey = keyof typeof PHOTON_SVG_TARGETS;

const RAY_ORDER: PhotonSvgTargetKey[] = [
  "upperLeftLeaf",
  "midLeftLeaf",
  "heroLeafTop",
  "midRightLeaf",
  "upperRightLeaf",
];

const SUN_ANGLES: Record<PhotonSvgTargetKey, number> = {
  upperLeftLeaf: -1.12,
  midLeftLeaf: -0.58,
  heroLeafTop: 0.38,
  midRightLeaf: 0.58,
  upperRightLeaf: 1.12,
};

function sunSurface(angle: number): { startX: number; startY: number } {
  const { cx, cy, r } = SUN_BEAM_SVG;
  const rim = r * 0.98;
  return {
    startX: cx + Math.sin(angle) * rim,
    startY: cy + Math.cos(angle) * rim * 0.38 + rim * 0.42,
  };
}

function controlBetween(
  startX: number,
  startY: number,
  endX: number,
  endY: number
): { ctrlX: number; ctrlY: number } {
  const midY = (startY + endY) * 0.5;
  return {
    ctrlX: (startX + endX) * 0.5 + (endX - startX) * 0.08,
    ctrlY: Math.max(startY + 3, midY - 0.8),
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
  buildWaveRay("upperLeftLeaf", 0.36, 2, 2.8),
  buildWaveRay("midLeftLeaf", 0.38, 2, 2.6),
  buildWaveRay("heroLeafTop", 0.36, 2, 2.5),
  buildWaveRay("midRightLeaf", 0.38, 2, 2.6),
  buildWaveRay("upperRightLeaf", 0.36, 2, 2.8),
];

/** Impact markers for optional SVG glow */
export const PHOTON_IMPACT_SVG = RAY_ORDER.map((key) => ({
  key,
  ...PHOTON_SVG_TARGETS[key],
}));
