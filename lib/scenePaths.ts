import * as THREE from "three";
import {
  getHeroLeafWorld,
  getPlantCenterWorld,
  getPhotonLeafTargetWorld,
  photonTargetIndexForRay,
  PHOTON_RAY_TARGET_KEYS,
} from "@/lib/plantConfig";

export type PathPoint = [number, number, number];

/** Sun sits clearly above the plant canopy */
export const SUN_POSITION = new THREE.Vector3(0, 5.8, -0.35);
export const SUN_RADIUS = 2.1;

export const LEAF_TARGET = getHeroLeafWorld();
export const PLANT_CENTER = getPlantCenterWorld();
export const THYLAKOID_TARGET = new THREE.Vector3(0, 0.15, 0.25);

export const PHOTON_TARGET = getPhotonLeafTargetWorld("heroLeafTop");

export const LEAF_LOCAL = LEAF_TARGET.clone().sub(SUN_POSITION);
export const THYLAKOID_LOCAL = THYLAKOID_TARGET.clone().sub(SUN_POSITION);

export function getPhotonTargetLocal(key: (typeof PHOTON_RAY_TARGET_KEYS)[number]): THREE.Vector3 {
  return getPhotonLeafTargetWorld(key).clone().sub(SUN_POSITION);
}

export function createCurve(points: PathPoint[]): THREE.CatmullRomCurve3 {
  return new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(...p))
  );
}

export interface PhotonRaySeed {
  id: string;
  curve: THREE.CatmullRomCurve3;
  speed: number;
  phase: number;
  particleCount: number;
  targetKey: (typeof PHOTON_RAY_TARGET_KEYS)[number];
}

/** Sun-local curve: sun surface → named leaf anchor */
export function createSunPhotonRay(
  rayIndex: number,
  rayCount: number
): THREE.CatmullRomCurve3 {
  const targetIdx = photonTargetIndexForRay(rayIndex, rayCount);
  const targetKey = PHOTON_RAY_TARGET_KEYS[targetIdx];
  const end = getPhotonTargetLocal(targetKey);

  const toPlant = end.clone().normalize();
  const start = toPlant.clone().multiplyScalar(-SUN_RADIUS * 0.96);
  start.x += THREE.MathUtils.clamp(end.x * 0.12, -0.45, 0.45);
  start.z += 0.06;

  const mid = start.clone().lerp(end, 0.5);
  mid.x += end.x * 0.06;
  mid.y -= 0.1;

  return new THREE.CatmullRomCurve3([start, mid, end]);
}

export function buildPhotonRaySeeds(
  rayCount: number,
  particlesPerRay: number
): PhotonRaySeed[] {
  return Array.from({ length: rayCount }, (_, i) => {
    const targetIdx = photonTargetIndexForRay(i, rayCount);
    const targetKey = PHOTON_RAY_TARGET_KEYS[targetIdx];
    return {
      id: `photon-ray-${targetKey}`,
      curve: createSunPhotonRay(i, rayCount),
      speed: 0.08 + (i % 3) * 0.014,
      phase: (i / rayCount) * 0.7,
      particleCount: particlesPerRay,
      targetKey,
    };
  });
}

export const CO2_TO_CALVIN_PATH: PathPoint[] = [
  [2.2, 1.2, 2.5],
  [1.2, 0.6, 1.5],
  [0.7, 0.1, 0.9],
  [0.45, -0.12, 0.5],
  [0.35, -0.15, 0.38],
];

export const O2_EXIT_PATH: PathPoint[] = [
  [0.15, 0.45, 0.1],
  [0.6, 0.85, 0.35],
  [1.1, 1.3, 0.7],
  [1.6, 1.7, 1.1],
];

export const ATP_TO_CALVIN_PATH: PathPoint[] = [
  [0.15, 0.35, 0.15],
  [0.22, 0.12, 0.22],
  [0.3, -0.05, 0.3],
  [0.35, -0.12, 0.36],
];

export const NADPH_TO_CALVIN_PATH: PathPoint[] = [
  [-0.12, 0.38, 0.12],
  [0.05, 0.1, 0.2],
  [0.2, -0.08, 0.28],
  [0.34, -0.14, 0.37],
];
