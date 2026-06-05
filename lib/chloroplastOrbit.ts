import { chloroplastVisualState } from "@/lib/chloroplastProgress";

let userOrbiting = false;
let blockClicksUntil = 0;

/** True when the chloroplast interior is visible enough for manual orbit controls. */
export function isChloroplastOrbitEnabled(
  chloroplastFocus: number,
  thylakoidFocus: number,
  stromaFocus: number,
  zoom: number
): boolean {
  const { reveal } = chloroplastVisualState(
    zoom,
    chloroplastFocus,
    thylakoidFocus,
    stromaFocus
  );
  return (
    reveal > 0.45 &&
    chloroplastFocus > 0.45 &&
    thylakoidFocus < 0.1 &&
    stromaFocus < 0.08
  );
}

export function shouldBlockChloroplastClick(): boolean {
  return (
    userOrbiting ||
    (typeof performance !== "undefined" && performance.now() < blockClicksUntil)
  );
}

/**
 * Scroll-driven camera must yield while chloroplast orbit mode is enabled.
 * Otherwise the camera auto-follow will continuously overwrite the OrbitControls
 * (e.g. pan appears to "revert").
 */
export function shouldYieldChloroplastScrollCamera(
  chloroplastFocus: number,
  thylakoidFocus: number,
  stromaFocus: number,
  zoom: number,
  journeyAnimating: boolean
): boolean {
  if (journeyAnimating) {
    return false;
  }
  if (
    !isChloroplastOrbitEnabled(
      chloroplastFocus,
      thylakoidFocus,
      stromaFocus,
      zoom
    )
  ) {
    return false;
  }
  return true;
}

export const chloroplastOrbitStore = {
  get userOrbiting() {
    return userOrbiting;
  },
  setUserOrbiting(value: boolean) {
    userOrbiting = value;
    if (!value) {
      blockClicksUntil = performance.now() + 120;
    }
  },
};
