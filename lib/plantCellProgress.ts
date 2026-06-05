import { smoothstep } from "@/lib/journeyProgress";

export type PlantCellVisualState = {
  reveal: number;
  opacity: number;
  scale: number;
  visible: boolean;
};

/**
 * Plant cell stays visible through all of stage-2 scroll (zoom ~0.42–0.94).
 * Only fades out when chloroplast focus begins — not by zoom alone.
 */
export function plantCellVisualState(
  zoom: number,
  chloroplastFocus = 0
): PlantCellVisualState {
  const fadeIn = smoothstep(0.32, 0.5, zoom);
  const chloroOut = 1 - smoothstep(0, 0.22, chloroplastFocus);
  const reveal = fadeIn * chloroOut;
  const grow = smoothstep(0.32, 0.58, zoom);

  return {
    reveal,
    opacity: reveal,
    scale: 0.76 + reveal * 0.08 + grow * 0.04,
    visible: reveal > 0.02,
  };
}
