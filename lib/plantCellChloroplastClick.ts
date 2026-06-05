import * as THREE from "three";
import {
  PLANT_CELL_CHLOROPLAST_ANCHOR,
  PLANT_CELL_CHLOROPLAST_CLICK_RADIUS,
} from "@/lib/plantCellLabels";

const anchorVec = new THREE.Vector3(...PLANT_CELL_CHLOROPLAST_ANCHOR);
const localPoint = new THREE.Vector3();

/** True when a world-space raycast hit lies on the green chloroplast. */
export function isPlantCellChloroplastHit(
  worldPoint: THREE.Vector3,
  cellGroup: THREE.Object3D,
  radius = PLANT_CELL_CHLOROPLAST_CLICK_RADIUS
): boolean {
  localPoint.copy(worldPoint);
  cellGroup.worldToLocal(localPoint);

  if (localPoint.distanceTo(anchorVec) <= radius) return true;

  // Left interior — matches the visible green chloroplast when the anchor is slightly off
  return (
    localPoint.x <= -0.15 &&
    localPoint.x >= -1.4 &&
    Math.abs(localPoint.y) <= 0.9 &&
    localPoint.z >= -0.2 &&
    localPoint.z <= 1.05
  );
}
