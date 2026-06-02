/** Purple stroma marker in ChloroplastStructureView (viewBox %) */
export const STROMA_PURPLE_MARKER = {
  cx: 22,
  cy: 38,
  r: 1.1,
} as const;

/** Focal point for zooming into the stroma fluid (chloroplast viewBox %) */
export const DEFAULT_STROMA_TARGET = {
  cx: STROMA_PURPLE_MARKER.cx,
  cy: STROMA_PURPLE_MARKER.cy,
};

export const STROMA_STAGE_TITLE = "The Stroma";
export const STROMA_STAGE_BODY =
  "ATP and NADPH from the thylakoid membrane diffuse into the stroma, where the Calvin cycle fixes carbon dioxide into sugar.";

export const STROMA_STAGE_FORMULA = "ATP + NADPH + CO₂ → C₆H₁₂O₆";
