import * as THREE from "three";

/** Plant base in world space — sits clearly below the sun */
export const PLANT_POSITION = new THREE.Vector3(0, -4.8, 0);

/** Medium-large plant (~35–45% of opening frame) */
export const PLANT_SCALE = 1.72;

/** Named photon impact anchors on the upper canopy (plant-local) */
export const PHOTON_LEAF_TARGETS_LOCAL = {
  upperLeftLeaf: new THREE.Vector3(-0.52, 3.02, 0.36),
  midLeftLeaf: new THREE.Vector3(-0.46, 2.82, 0.4),
  heroLeafTop: new THREE.Vector3(0.2, 3.06, 0.34),
  midRightLeaf: new THREE.Vector3(0.48, 2.84, 0.42),
  upperRightLeaf: new THREE.Vector3(0.54, 3.04, 0.38),
} as const;

export const HERO_LEAF_LOCAL = PHOTON_LEAF_TARGETS_LOCAL.heroLeafTop.clone();

export type PhotonLeafTargetKey = keyof typeof PHOTON_LEAF_TARGETS_LOCAL;

export const PHOTON_RAY_TARGET_KEYS: PhotonLeafTargetKey[] = [
  "upperLeftLeaf",
  "midLeftLeaf",
  "heroLeafTop",
  "midRightLeaf",
  "upperRightLeaf",
];

/** @deprecated Use PHOTON_LEAF_TARGETS_LOCAL.heroLeafTop */
export const PHOTON_TARGET_LOCAL = PHOTON_LEAF_TARGETS_LOCAL.heroLeafTop;

function scaledLocal(local: THREE.Vector3): THREE.Vector3 {
  return local.clone().multiplyScalar(PLANT_SCALE);
}

export function plantLocalToWorld(local: THREE.Vector3): THREE.Vector3 {
  return PLANT_POSITION.clone().add(scaledLocal(local));
}

export function getPhotonLeafTargetWorld(
  key: PhotonLeafTargetKey
): THREE.Vector3 {
  return plantLocalToWorld(PHOTON_LEAF_TARGETS_LOCAL[key]);
}

export function getPhotonTargetsWorld(): THREE.Vector3[] {
  return PHOTON_RAY_TARGET_KEYS.map((key) => getPhotonLeafTargetWorld(key));
}

export function photonTargetIndexForRay(
  rayIndex: number,
  rayCount: number
): number {
  const n = PHOTON_RAY_TARGET_KEYS.length;
  if (rayCount >= n) return Math.min(rayIndex, n - 1);
  if (rayCount === 4) return [0, 1, 2, 4][rayIndex] ?? 2;
  if (rayCount === 3) return [0, 2, 4][rayIndex] ?? 1;
  return Math.min(rayIndex, n - 1);
}

export function getHeroLeafWorld(): THREE.Vector3 {
  return PLANT_POSITION.clone().add(scaledLocal(HERO_LEAF_LOCAL));
}

export function getPlantCenterWorld(): THREE.Vector3 {
  return PLANT_POSITION.clone().add(
    scaledLocal(new THREE.Vector3(0, 2.62, 0.14))
  );
}

export interface StemDef {
  position: [number, number, number];
  rotation: [number, number, number];
  length: number;
  radius: number;
  kind?: "trunk" | "branch";
}

/** Single trunk + short branches — tree silhouette */
export const STEMS: StemDef[] = [
  {
    position: [0, 0.68, 0],
    rotation: [0.04, 0, 0],
    length: 2.48,
    radius: 0.058,
    kind: "trunk",
  },
  {
    position: [0, 2.52, 0.02],
    rotation: [0.42, 0.78, 0.22],
    length: 0.48,
    radius: 0.019,
    kind: "branch",
  },
  {
    position: [0, 2.54, 0.02],
    rotation: [0.4, -0.74, -0.2],
    length: 0.46,
    radius: 0.019,
    kind: "branch",
  },
  {
    position: [0, 2.56, 0.02],
    rotation: [0.32, 0.12, 0.05],
    length: 0.42,
    radius: 0.02,
    kind: "branch",
  },
];

export interface LeafDef {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  lightness: number;
}

/** Dome-shaped crown — all leaves share the same dark/medium green family */
function buildTreeCrownLeaves(): LeafDef[] {
  const leaves: LeafDef[] = [];
  const layers: {
    y: number;
    count: number;
    radius: number;
    minRadius: number;
    scale: number;
    lightness: number;
    zBias: number;
  }[] = [
    {
      y: 2.48,
      count: 6,
      radius: 0.42,
      minRadius: 0.38,
      scale: 0.88,
      lightness: 0.3,
      zBias: 0.04,
    },
    {
      y: 2.72,
      count: 10,
      radius: 0.82,
      minRadius: 0.52,
      scale: 1,
      lightness: 0.32,
      zBias: 0.08,
    },
    {
      y: 2.96,
      count: 10,
      radius: 0.74,
      minRadius: 0.48,
      scale: 1.02,
      lightness: 0.34,
      zBias: 0.12,
    },
    {
      y: 3.14,
      count: 8,
      radius: 0.56,
      minRadius: 0.44,
      scale: 0.94,
      lightness: 0.32,
      zBias: 0.16,
    },
  ];

  let idx = 0;
  for (const layer of layers) {
    for (let i = 0; i < layer.count; i++) {
      const angle = (i / layer.count) * Math.PI * 2 + idx * 0.19;
      const ring = layer.minRadius + (layer.radius - layer.minRadius) * 0.92;
      let x = Math.cos(angle) * ring;
      let z = Math.sin(angle) * ring * 0.58 + layer.zBias;
      const horiz = Math.hypot(x, z - layer.zBias);
      if (horiz < 0.3) {
        const push = 0.3 / Math.max(horiz, 0.08);
        x *= push;
        z = (z - layer.zBias) * push + layer.zBias;
      }
      const dist = Math.hypot(x, z - layer.zBias);
      const faceYaw = Math.atan2(x, z + 0.35);
      leaves.push({
        position: [x, layer.y, z],
        rotation: [
          -0.32 - layer.y * 0.012,
          faceYaw * 0.55,
          Math.sin(angle * 1.3) * 0.1,
        ],
        scale: layer.scale * (dist < 0.45 ? 0.92 : 1),
        lightness: layer.lightness,
      });
      idx++;
    }
  }

  const branchLeaves: LeafDef[] = [
    {
      position: [0.36, 2.64, 0.3],
      rotation: [-0.26, 0.58, 0.08],
      scale: 0.56,
      lightness: 0.3,
    },
    {
      position: [-0.34, 2.65, 0.28],
      rotation: [-0.28, -0.52, -0.1],
      scale: 0.54,
      lightness: 0.3,
    },
    {
      position: [0.06, 2.68, 0.36],
      rotation: [-0.22, 0.12, 0.04],
      scale: 0.52,
      lightness: 0.3,
    },
  ];

  return [...leaves, ...branchLeaves];
}

export const LEAVES: LeafDef[] = buildTreeCrownLeaves();
