"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import MoleculeLabel from "./MoleculeLabel";

interface GlucoseMoleculeProps {
  active?: number;
  showLabel?: boolean;
}

export default function GlucoseMolecule({
  active = 1,
  showLabel = false,
}: GlucoseMoleculeProps) {
  const group = useRef<Group>(null);
  const glow = useRef<Group>(null);

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    group.current.rotation.y = t * 0.45;
    const pulse = 1 + Math.sin(t * 2.2) * 0.14;
    group.current.scale.setScalar(0.55 * active * pulse);
    if (glow.current) {
      glow.current.scale.setScalar(1.8 * active * (1 + Math.sin(t * 1.8) * 0.08));
    }
  });

  if (active < 0.05) return null;

  const ringPositions: [number, number, number][] = [
    [0, 0, 0],
    [0.35, 0, 0],
    [0.52, 0.3, 0],
    [0.35, 0.6, 0],
    [0, 0.6, 0],
    [-0.17, 0.3, 0],
  ];

  return (
    <group position={[0.5, 0, 0.6]}>
      <group ref={glow}>
        <mesh>
          <sphereGeometry args={[0.55, 16, 16]} />
          <meshBasicMaterial
            color="#fbbf24"
            transparent
            opacity={0.12 * active}
            toneMapped={false}
          />
        </mesh>
      </group>
      <pointLight
        intensity={2.5 * active}
        color="#fbbf24"
        distance={3}
        decay={2}
      />
      <group ref={group}>
        {ringPositions.map((pos, i) => (
          <mesh key={i} position={pos}>
            <sphereGeometry args={[0.13, 16, 16]} />
            <meshStandardMaterial
              color="#fcd34d"
              emissive="#f59e0b"
              emissiveIntensity={2 * active}
              metalness={0.4}
              roughness={0.2}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>
      {showLabel && active > 0.55 && (
        <MoleculeLabel text="Glucose" position={[0.5, 0.95, 0.6]} />
      )}
    </group>
  );
}
