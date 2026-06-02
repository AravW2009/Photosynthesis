import * as THREE from "three";
import { getPlantCenterWorld } from "@/lib/plantConfig";
import { SUN_POSITION } from "@/lib/scenePaths";

export interface CameraKeyframe {
  position: [number, number, number];
  lookAt: [number, number, number];
  fov?: number;
}

const plant = getPlantCenterWorld();
const openingLook = new THREE.Vector3(
  plant.x,
  plant.y + (SUN_POSITION.y - plant.y) * 0.38,
  plant.z
);

/** Wide sun + plant → push toward canopy (scroll-driven zoom) */
export const cameraKeyframes: CameraKeyframe[] = [
  {
    position: [0, 2.2, 18],
    lookAt: [openingLook.x, openingLook.y, openingLook.z],
    fov: 48,
  },
  {
    position: [0.06, 2.05, 14],
    lookAt: [plant.x, plant.y + 0.48, plant.z + 0.14],
    fov: 46,
  },
  {
    position: [0.1, 1.72, 10.5],
    lookAt: [plant.x, plant.y + 0.58, plant.z + 0.2],
    fov: 44,
  },
  {
    position: [0.14, 1.38, 7.2],
    lookAt: [plant.x, plant.y + 0.68, plant.z + 0.26],
    fov: 41,
  },
  {
    position: [0.12, 1.08, 4.6],
    lookAt: [plant.x, plant.y + 0.82, plant.z + 0.34],
    fov: 37,
  },
  {
    position: [0.1, 0.92, 3.5],
    lookAt: [plant.x, plant.y + 0.9, plant.z + 0.38],
    fov: 34,
  },
];

const tempVec = new THREE.Vector3();
const tempTarget = new THREE.Vector3();

export function getCameraAtProgress(
  progress: number,
  mobile = false
): { position: THREE.Vector3; target: THREE.Vector3; fov: number } {
  const clamped = Math.max(0, Math.min(1, progress));
  const frames = cameraKeyframes;
  const scaled = clamped * (frames.length - 1);
  const index = Math.floor(scaled);
  const t = scaled - index;
  const a = frames[Math.min(index, frames.length - 1)];
  const b = frames[Math.min(index + 1, frames.length - 1)];

  const scale = mobile ? 1.06 : 1;
  tempVec.set(
    THREE.MathUtils.lerp(a.position[0], b.position[0], t) * scale,
    THREE.MathUtils.lerp(a.position[1], b.position[1], t),
    THREE.MathUtils.lerp(a.position[2], b.position[2], t) * scale
  );
  tempTarget.set(
    THREE.MathUtils.lerp(a.lookAt[0], b.lookAt[0], t),
    THREE.MathUtils.lerp(a.lookAt[1], b.lookAt[1], t),
    THREE.MathUtils.lerp(a.lookAt[2], b.lookAt[2], t)
  );
  const fov = THREE.MathUtils.lerp(a.fov ?? 45, b.fov ?? 45, t);

  return {
    position: tempVec,
    target: tempTarget,
    fov,
  };
}

export function getSectionProgress(sectionIndex: number): number {
  if (sectionIndex <= 0) return 0;
  return sectionIndex / (cameraKeyframes.length - 1);
}
