"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { PLANT_POSITION, PLANT_SCALE } from "@/lib/plantConfig";

/** Stomata on underside of hero leaf (plant-local offsets) */
const POSITIONS: [number, number, number][] = [
  [0.12, 3.05, 0.52],
  [-0.18, 3.0, 0.48],
  [0.22, 2.95, 0.42],
  [-0.08, 3.1, 0.55],
  [0.05, 2.98, 0.58],
];

interface StomataProps {
  active?: number;
}

export default function Stomata({ active = 1 }: StomataProps) {
  const group = useRef<Group>(null);

  useFrame((state) => {
    if (!group.current) return;
    const open = 0.3 + active * 0.5 + Math.sin(state.clock.elapsedTime * 2) * 0.05;
    group.current.children.forEach((child) => {
      child.scale.y = open;
    });
  });

  return (
    <group
      ref={group}
      position={PLANT_POSITION.toArray()}
      scale={PLANT_SCALE}
    >
      {POSITIONS.map((pos, i) => (
        <group key={i} position={pos} rotation={[-0.45, 0, 0]}>
          <mesh position={[-0.04, 0, 0]}>
            <boxGeometry args={[0.04, 0.03, 0.12]} />
            <meshStandardMaterial color="#15803d" />
          </mesh>
          <mesh position={[0.04, 0, 0]}>
            <boxGeometry args={[0.04, 0.03, 0.12]} />
            <meshStandardMaterial color="#15803d" />
          </mesh>
          <mesh position={[0, -0.015, 0]}>
            <boxGeometry args={[0.08, 0.015, 0.14]} />
            <meshStandardMaterial color="#0f172a" transparent opacity={0.55} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
