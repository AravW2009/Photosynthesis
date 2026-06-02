"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { MoleculeType } from "./Molecule";
import MoleculeLabel from "./MoleculeLabel";
import { createCurve, type PathPoint } from "@/lib/scenePaths";

const COLORS: Record<MoleculeType, string> = {
  co2: "#cbd5e1",
  h2o: "#22d3ee",
  o2: "#f1f5f9",
  atp: "#c084fc",
  nadph: "#fcd34d",
};

const LABELS: Record<MoleculeType, string> = {
  co2: "CO₂",
  h2o: "H₂O",
  o2: "O₂",
  atp: "ATP",
  nadph: "NADPH",
};

interface PathMoleculesProps {
  type: MoleculeType;
  path: PathPoint[];
  count?: number;
  active?: number;
  speed?: number;
  reverse?: boolean;
  glow?: boolean;
  showLabel?: boolean;
}

export default function PathMolecules({
  type,
  path,
  count = 5,
  active = 1,
  speed = 0.08,
  reverse = false,
  glow = false,
  showLabel = false,
}: PathMoleculesProps) {
  const group = useRef<THREE.Group>(null);
  const curve = useMemo(() => createCurve(path), [path]);

  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        phase: (i / count) * 0.95,
        wobble: Math.random() * Math.PI * 2,
        scale: 0.85 + (i % 3) * 0.08,
      })),
    [count]
  );

  const temp = useMemo(() => new THREE.Vector3(), []);
  const meshes = useRef<THREE.Mesh[]>([]);

  const emissive = glow ? COLORS[type] : "#000000";
  const emissiveIntensity = glow ? (type === "atp" ? 2 : 1.6) : 0;

  useFrame((state) => {
    if (!group.current || active < 0.02) return;
    const t = state.clock.elapsedTime;

    particles.forEach((p, i) => {
      const mesh = meshes.current[i];
      if (!mesh) return;

      let u = (p.phase + t * speed) % 1;
      if (reverse) u = 1 - u;

      curve.getPointAt(u, temp);
      temp.y += Math.sin(t * 2 + p.wobble) * 0.04;
      temp.x += Math.cos(t * 1.5 + p.wobble) * 0.03;

      mesh.position.copy(temp);

      if (glow) {
        const pulse = 1 + Math.sin(t * 3 + p.wobble) * 0.12;
        mesh.scale.setScalar(p.scale * active * pulse * 0.12);
      } else {
        mesh.scale.setScalar(p.scale * active * 0.11);
      }
    });
  });

  if (active < 0.02) return null;

  const labelPoint = path[path.length - 1];

  return (
    <group ref={group}>
      {particles.map((p, i) => (
        <mesh
          key={i}
          ref={(el) => {
            if (el) meshes.current[i] = el;
          }}
        >
          <sphereGeometry args={[1, 14, 14]} />
          <meshStandardMaterial
            color={COLORS[type]}
            emissive={emissive}
            emissiveIntensity={emissiveIntensity * active}
            metalness={glow ? 0.35 : 0.15}
            roughness={glow ? 0.25 : 0.45}
            transparent
            opacity={0.92 * active}
            toneMapped={false}
          />
        </mesh>
      ))}
      {showLabel && active > 0.55 && (
        <MoleculeLabel
          text={LABELS[type]}
          position={[labelPoint[0], labelPoint[1] + 0.35, labelPoint[2]]}
        />
      )}
    </group>
  );
}
