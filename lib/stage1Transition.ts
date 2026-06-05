function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export type Stage1TransitionVisuals = {
  /** 0–1 progress through the “zoom toward plant” beat */
  zoomIntoPlant: number;
  /** Scale for the SVG sun + ray bundle (moves as one unit) */
  bundleScale: number;
  /** Vertical shift toward the canopy (percentage) */
  bundleTranslateY: number;
  /** Shared opacity for SVG rays and 3D sun */
  bundleOpacity: number;
  /** Exterior plant mesh visibility during the peek */
  plantExterior: number;
};

/**
 * Stage 1 scroll choreography:
 * 1. Slight zoom toward the plant while sun + rays stay attached
 * 2. Crossfade out the light bundle, then reveal the plant-cell frame
 */
export function stage1TransitionVisuals(zoom: number): Stage1TransitionVisuals {
  const z = Math.max(0, Math.min(1, zoom));
  const zoomIntoPlant = smoothstep(0, 0.34, z);
  const bundleScale = 1 + zoomIntoPlant * 0.3;
  const bundleTranslateY = zoomIntoPlant * 5.5;
  const bundleOpacity = Math.max(0, 1 - smoothstep(0.26, 0.46, z));
  const plantExterior =
    z < 0.36 ? 1 - z * 0.22 : Math.max(0, 1 - (z - 0.36) * 2.6);

  return {
    zoomIntoPlant,
    bundleScale,
    bundleTranslateY,
    bundleOpacity,
    plantExterior,
  };
}
