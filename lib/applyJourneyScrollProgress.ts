import {
  STAGE2_ZOOM_END,
  STAGE3_SCROLL_START,
  STAGE4_SCROLL_START,
  stage3FocusFromScroll,
  stage4FocusFromScroll,
} from "@/lib/journeyProgress";
import { FOCAL_CHLOROPLAST_TARGET } from "@/lib/microscopicLeafData";
import { CHLOROPLAST_THYLAKOID_TARGET } from "@/lib/thylakoidMembraneData";
import { progressStore } from "@/lib/progressStore";

let thylakoidFocusFromScrollEnabled = true;

/** While a thylakoid dive tween runs, scroll must not overwrite focus. */
export function setThylakoidFocusFromScrollEnabled(enabled: boolean) {
  thylakoidFocusFromScrollEnabled = enabled;
}

export function applyJourneyScrollProgress(progress: number) {
  const p = Math.max(0, Math.min(1, progress));

  if (p < STAGE3_SCROLL_START) {
    const t = p / STAGE3_SCROLL_START;
    const eased = Math.pow(t, 1.28);
    progressStore.setZoom(eased * STAGE2_ZOOM_END);
    progressStore.setChloroplastFocus(0);
    progressStore.setThylakoidFocus(0);
    if (p < STAGE3_SCROLL_START - 0.04) {
      progressStore.setChloroplastTarget(null);
    }
    return;
  }

  if (p < STAGE4_SCROLL_START) {
    const segmentT =
      (p - STAGE3_SCROLL_START) / (STAGE4_SCROLL_START - STAGE3_SCROLL_START);
    progressStore.setChloroplastTarget(FOCAL_CHLOROPLAST_TARGET);
    progressStore.setZoom(STAGE2_ZOOM_END);
    progressStore.setChloroplastFocus(stage3FocusFromScroll(segmentT));
    progressStore.setThylakoidFocus(0);
    return;
  }

  const segmentT = (p - STAGE4_SCROLL_START) / (1 - STAGE4_SCROLL_START);
  progressStore.setChloroplastTarget(CHLOROPLAST_THYLAKOID_TARGET);
  progressStore.setZoom(STAGE2_ZOOM_END);
  progressStore.setChloroplastFocus(1);
  if (thylakoidFocusFromScrollEnabled) {
    progressStore.setThylakoidFocus(stage4FocusFromScroll(segmentT));
  }
}
