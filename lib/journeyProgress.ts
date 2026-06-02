/** Smooth step for layer crossfades */
export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Chloroplast interior visibility — driven only by explicit focus (scroll stage 3+
 * or CTA), never by leaf zoom alone. Prevents stage 2 hex view overlapping the
 * chloroplast diagram.
 */
export function effectiveChloroplastFocus(
  _zoom: number,
  chloroplastFocus: number
): number {
  return chloroplastFocus;
}

export type FocalZoomTransform = {
  originX: number;
  originY: number;
  scale: number;
  translateX: number;
  translateY: number;
  dimSurroundings: number;
  spotlight: number;
};

export type FocalZoomOptions = {
  /** Added scale above 1 at full amount (default 7.5 — deep dive) */
  maxZoom?: number;
  /** How strongly the view pans toward the focal point (default 1.05) */
  translateStrength?: number;
};

export function focalZoomTransform(
  target: { cx: number; cy: number },
  amount: number,
  options?: FocalZoomOptions
): FocalZoomTransform {
  const maxZoom = options?.maxZoom ?? 7.5;
  const translateStrength = options?.translateStrength ?? 1.05;
  const t = smoothstep(0, 1, amount);
  const zoomT = t * t * (3 - 2 * t);
  const scale = 1 + zoomT * maxZoom;

  return {
    originX: target.cx,
    originY: target.cy,
    scale,
    translateX: (50 - target.cx) * translateStrength * zoomT,
    translateY: (50 - target.cy) * translateStrength * zoomT,
    dimSurroundings: smoothstep(0.06, 0.72, amount),
    spotlight: smoothstep(0.1, 0.85, amount),
  };
}

/** Gentle zoom toward g2 stack in chloroplast view (not deep ETC dive) */
export const THYLAKOID_VICINITY_ZOOM: FocalZoomOptions = {
  maxZoom: 1.1,
  translateStrength: 0,
};

/** Zoom into stroma marker / leaf focal — scale at origin, minimal pan */
export const STROMA_VICINITY_ZOOM: FocalZoomOptions = {
  maxZoom: 2.85,
  translateStrength: 0,
};

export const STROMA_LEAF_ZOOM: FocalZoomOptions = {
  maxZoom: 2.8,
  translateStrength: 0,
};

/** Opacity curves for all journey layers */
export function layerOpacities(
  zoom: number,
  chloroplastFocus = 0,
  thylakoidFocus = 0,
  stromaFocus = 0
) {
  const focus = effectiveChloroplastFocus(zoom, chloroplastFocus);
  const microHandoff = 1 - smoothstep(0, 0.12, focus);
  const stromaOut = smoothstep(0, 0.4, stromaFocus);
  const stromaHide = smoothstep(0, 0.28, stromaFocus);
  const thylaOut = smoothstep(0, 0.38, thylakoidFocus) * (1 - stromaOut);
  const thylaHide = smoothstep(0.42, 0.82, thylakoidFocus);

  return {
    scene3d:
      Math.max(0, 1 - smoothstep(0.18, 0.48, zoom)) * (1 - stromaHide),
    photons:
      Math.max(0, 1 - smoothstep(0.06, 0.26, zoom)) * (1 - stromaHide),
    micro: smoothstep(0.36, 0.62, zoom) * microHandoff * (1 - stromaHide),
    chloroplast:
      smoothstep(0.12, 0.58, focus) * (1 - thylaHide) * (1 - stromaHide),
    chloroplastZoom:
      smoothstep(0, 0.45, focus) * (1 - thylaHide * 0.85) * (1 - stromaHide),
    thylakoid: smoothstep(0.28, 0.58, thylakoidFocus) * (1 - stromaOut),
    thylakoidReveal: smoothstep(0.28, 0.58, thylakoidFocus) * (1 - stromaOut),
    thylakoidAnim: smoothstep(0.28, 0.88, thylakoidFocus) * (1 - stromaOut),
    stroma: smoothstep(0.1, 0.8, stromaFocus),
    stromaReveal: smoothstep(0.28, 0.96, stromaFocus),
    stromaFullscreen: smoothstep(0.58, 0.98, stromaFocus),
    granaDim: stromaOut,
    stage1Card: 1 - smoothstep(0.5, 0.72, zoom),
    stage2Card:
      smoothstep(0.54, 0.78, zoom) * (1 - smoothstep(0, 0.38, focus)),
    stage3Card:
      smoothstep(0.35, 0.88, focus) *
      (1 - smoothstep(0, 0.28, thylakoidFocus)) *
      (1 - stromaOut),
    stage4Card: smoothstep(0.38, 0.88, thylakoidFocus) * (1 - stromaOut),
    stage5Card: smoothstep(0.35, 0.88, stromaFocus),
    structureReveal:
      smoothstep(0.22, 0.78, focus) * (1 - thylaOut * 0.6) * (1 - stromaHide),
    lightBeams:
      smoothstep(0.38, 0.92, focus) * (1 - thylaOut) * (1 - stromaHide),
    labels: smoothstep(0.48, 0.96, focus) * (1 - thylaOut * 0.5) * (1 - stromaHide),
  };
}

export const STAGE3_SCROLL_START = 0.46;
export const STAGE4_SCROLL_START = 0.7;
export const STAGE2_SCROLL_END = STAGE3_SCROLL_START - 0.04;

export const JOURNEY_STAGE_SCROLL = {
  stage1: 0,
  stage2: STAGE2_SCROLL_END,
  stage3: STAGE4_SCROLL_START - 0.02,
  stage4: 1,
} as const;

export const JOURNEY_SCROLL_VH = 460;

export function stage3FocusFromScroll(segmentProgress: number): number {
  const t = Math.max(0, Math.min(1, segmentProgress));
  return Math.pow(t, 0.88);
}

export function stage4FocusFromScroll(segmentProgress: number): number {
  const t = Math.max(0, Math.min(1, segmentProgress));
  return Math.pow(t, 0.9);
}

export function blendFocalToCenter(amount: number): number {
  return smoothstep(0.4, 0.82, amount);
}
