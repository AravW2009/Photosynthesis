"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  PHOTON_LEAF_TARGETS_LOCAL,
  PHOTON_RAY_TARGET_KEYS,
  type PhotonLeafTargetKey,
} from "@/lib/plantConfig";
import { leafColor } from "./createLeafGeometry";

const _leafTint = new THREE.Color();

interface PhotonImpactGlowsProps {
  active?: number;
  getActive?: () => number;
}

export default function PhotonImpactGlows({
  active = 1,
  getActive,
}: PhotonImpactGlowsProps) {
  const refs = useRef<Record<PhotonLeafTargetKey, THREE.Mesh | null>>({
    upperLeftLeaf: null,
    midLeftLeaf: null,
    heroLeafTop: null,
    midRightLeaf: null,
    upperRightLeaf: null,
  });

  useFrame((state) => {
    const strength = getActive?.() ?? active;
    const t = state.clock.elapsedTime;
    const pulse = 0.65 + Math.sin(t * 3.5) * 0.25;

    PHOTON_RAY_TARGET_KEYS.forEach((key) => {
      const mesh = refs.current[key];
      if (!mesh) return;
      const mat = mesh.material as THREE.MeshBasicMaterial;
      _leafTint.copy(leafColor(0.36));
      mat.color.copy(_leafTint);
      const scale = 0.06 * strength * pulse;
      mesh.scale.setScalar(scale);
      mat.opacity = 0.08 * strength * pulse;
      mesh.visible = strength > 0.05;
    });
  });

  if ((getActive?.() ?? active) < 0.05) return null;

  return (
    <group>
      {PHOTON_RAY_TARGET_KEYS.map((key) => {
        const pos = PHOTON_LEAF_TARGETS_LOCAL[key];
        return (
          <mesh
            key={key}
            ref={(el) => {
              refs.current[key] = el;
            }}
            position={pos.toArray()}
          >
            <sphereGeometry args={[1, 12, 12]} />
            <meshBasicMaterial
              color="#2f6e3c"
              transparent
              opacity={0.12}
              toneMapped={false}
              depthWrite={false}
            />
          </mesh>
        );
      })}
    </group>
  );
}
