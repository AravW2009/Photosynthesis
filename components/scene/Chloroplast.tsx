"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";

interface ChloroplastProps {
  visible?: number;
}

export default function Chloroplast({ visible = 0 }: ChloroplastProps) {
  const group = useRef<Group>(null);

  useFrame((state) => {
    if (group.current && visible > 0.1) {
      group.current.rotation.y = state.clock.elapsedTime * 0.18;
      group.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.28) * 0.04;
    }
  });

  if (visible < 0.02) return null;

  return (
    <group ref={group} position={[0, 0, 0]} scale={visible}>
      <mesh scale={[1.8, 1.1, 2.2]}>
        <sphereGeometry args={[1, 32, 24]} />
        <meshStandardMaterial
          color="#22c55e"
          transparent
          opacity={0.38}
          emissive="#14532d"
          emissiveIntensity={0.75}
          roughness={0.35}
          metalness={0.1}
        />
      </mesh>
      <mesh scale={[1.75, 1.05, 2.15]}>
        <sphereGeometry args={[0.98, 24, 20]} />
        <meshStandardMaterial
          color="#4ade80"
          transparent
          opacity={0.14}
          side={2}
        />
      </mesh>
      <pointLight
        intensity={1.8 * visible}
        color="#86efac"
        distance={5}
        decay={2}
      />
    </group>
  );
}
