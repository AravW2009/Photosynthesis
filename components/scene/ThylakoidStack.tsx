"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import MoleculeLabel from "./MoleculeLabel";

interface ThylakoidStackProps {
  active?: number;
  showLabels?: boolean;
}

export default function ThylakoidStack({
  active = 1,
  showLabels = false,
}: ThylakoidStackProps) {
  const group = useRef<Group>(null);
  const discCount = 6;

  useFrame((state) => {
    if (group.current) {
      group.current.position.y = Math.sin(state.clock.elapsedTime * 0.4) * 0.03;
    }
  });

  if (active < 0.05) return null;

  return (
    <group ref={group} position={[0, 0, 0]}>
      {Array.from({ length: discCount }).map((_, i) => (
        <mesh
          key={i}
          position={[0, i * 0.22 - 0.55, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.55, 0.55, 0.08, 32]} />
          <meshStandardMaterial
            color="#166534"
            emissive="#4ade80"
            emissiveIntensity={0.55 * active}
            roughness={0.45}
            metalness={0.15}
          />
        </mesh>
      ))}
      <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.72, 0.025, 8, 48]} />
        <meshBasicMaterial
          color="#86efac"
          transparent
          opacity={0.55 * active}
          toneMapped={false}
        />
      </mesh>
      {showLabels && active > 0.5 && (
        <MoleculeLabel text="Thylakoid" position={[0, 0.95, 0]} />
      )}
    </group>
  );
}
