import { plantCellVisualState } from "@/lib/plantCellProgress";

let userOrbiting = false;
let blockClicksUntil = 0;
let chloroplastPress = false;

/** True when the plant cell is visible enough for manual orbit controls. */
export function isPlantCellOrbitEnabled(
  zoom: number,
  chloroplastFocus = 0
): boolean {
  const { reveal } = plantCellVisualState(zoom, chloroplastFocus);
  return reveal > 0.35 && chloroplastFocus < 0.08;
}

export function shouldBlockPlantCellClick(): boolean {
  return (
    userOrbiting ||
    (typeof performance !== "undefined" && performance.now() < blockClicksUntil)
  );
}

export const plantCellOrbitStore = {
  get userOrbiting() {
    return userOrbiting;
  },
  get chloroplastPress() {
    return chloroplastPress;
  },
  setChloroplastPress(value: boolean) {
    chloroplastPress = value;
  },
  setUserOrbiting(value: boolean, options?: { blockClicks?: boolean }) {
    if (chloroplastPress && value) return;
    userOrbiting = value;
    if (!value && options?.blockClicks !== false) {
      blockClicksUntil = performance.now() + 120;
    }
  },
};
