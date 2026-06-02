"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import MoleculeLabel from "./MoleculeLabel";

interface CalvinCycleProps {
  active?: number;
  showLabels?: boolean;
}

export default function CalvinCycle({
  active = 1,
  showLabels = false,
}: CalvinCycleProps) {
  const ring = useRef<Group>(null);

  useFrame((state) => {
    if (ring.current) ring.current.rotation.y = state.clock.elapsedTime * 0.32;
  });

  if (active < 0.05) return null;

  const segments = 8;
  const radius = 0.75;

  return (
    <group position={[0.35, -0.15, 0.35]}>
      <group ref={ring}>
        {Array.from({ length: segments }).map((_, i) => {
          const angle = (i / segments) * Math.PI * 2;
          return (
            <mesh
              key={i}
              position={[Math.cos(angle) * radius, 0, Math.sin(angle) * radius]}
            >
              <sphereGeometry args={[0.07, 12, 12]} />
              <meshStandardMaterial
                color="#34d399"
                emissive="#10b981"
                emissiveIntensity={0.9 * active}
              />
            </mesh>
          );
        })}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[radius, 0.028, 8, 64]} />
          <meshBasicMaterial
            color="#6ee7b7"
            transparent
            opacity={0.65 * active}
            toneMapped={false}
          />
        </mesh>
      </group>
      {showLabels && active > 0.5 && (
        <MoleculeLabel text="Calvin cycle" position={[0, 1.05, 0]} />
      )}
    </group>
  );
}
