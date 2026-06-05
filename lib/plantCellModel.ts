import { getPlantCenterWorld } from "@/lib/plantConfig";

/** GLB served from public/models/ */
export const PLANT_CELL_GLB_URL = "/models/plant-cell.glb";

const plant = getPlantCenterWorld();

/** Normalized model origin — centered on the cell body in world space. */
export const PLANT_CELL_POSITION: [number, number, number] = [
  plant.x + 0.02,
  plant.y + 0.52,
  plant.z + 0.28,
];

/** Target bounding size after auto-normalization (fits ~80% of frame at hero zoom). */
export const PLANT_CELL_TARGET_SIZE = 3.15;

/**
 * Tilt the open face toward the camera (+Z). Positive X tips the cavity toward the viewer.
 * Euler [x, y, z] in radians.
 */
export const PLANT_CELL_ROTATION: [number, number, number] = [0.48, -0.34, 0];

/** Look target — upper interior so the camera peers into the open face. */
export const PLANT_CELL_LOOK_AT: [number, number, number] = [
  PLANT_CELL_POSITION[0],
  PLANT_CELL_POSITION[1] + 0.18,
  PLANT_CELL_POSITION[2],
];

/** Stage-2 hero camera — elevated in front, looking into the open cell. */
export const PLANT_CELL_CAMERA = {
  position: [-0.38, 2.35, 6.8] as [number, number, number],
  lookAt: PLANT_CELL_LOOK_AT,
  fov: 42,
  approach: {
    position: [-0.22, 1.55, 7.8] as [number, number, number],
    fov: 44,
  },
} as const;
