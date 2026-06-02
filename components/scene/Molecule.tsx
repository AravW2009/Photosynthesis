"use client";

import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import MoleculeLabel from "./MoleculeLabel";

export type MoleculeType = "co2" | "h2o" | "o2" | "atp" | "nadph";

const COLORS: Record<MoleculeType, string> = {
  co2: "#cbd5e1",
  h2o: "#38bdf8",
  o2: "#f8fafc",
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

interface MoleculeProps {
  type: MoleculeType;
  position?: [number, number, number];
  velocity?: [number, number, number];
  scale?: number;
  showLabel?: boolean;
  pulse?: boolean;
}

export default function Molecule({
  type,
  position = [0, 0, 0],
  velocity = [0, 0, 0],
  scale = 1,
  showLabel = false,
  pulse = false,
}: MoleculeProps) {
  const group = useRef<Group>(null);
  const [hovered, setHovered] = useState(false);
  const offset = useRef(Math.random() * Math.PI * 2);
  const color = COLORS[type];
  const glow = type === "atp" || type === "nadph";

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime + offset.current;
    group.current.position.x =
      position[0] + velocity[0] * t * 0.3 + Math.sin(t * 0.7) * 0.06;
    group.current.position.y =
      position[1] + velocity[1] * t * 0.3 + Math.cos(t * 0.5) * 0.05;
    group.current.position.z =
      position[2] + velocity[2] * t * 0.3 + Math.sin(t * 0.4) * 0.04;

    if (pulse) {
      const s = scale * (1 + Math.sin(t * 3) * 0.1);
      group.current.scale.setScalar(s);
    }
  });

  return (
    <group
      ref={group}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <mesh scale={scale}>
        <sphereGeometry args={[0.11, 14, 14]} />
        <meshStandardMaterial
          color={color}
          emissive={glow ? color : "#000000"}
          emissiveIntensity={glow ? 1.8 : 0}
          metalness={glow ? 0.35 : 0.15}
          roughness={glow ? 0.25 : 0.4}
          transparent
          opacity={0.92}
          toneMapped={false}
        />
      </mesh>
      {(showLabel || hovered) && (
        <MoleculeLabel text={LABELS[type]} position={[0, 0.28, 0]} />
      )}
    </group>
  );
}

export function MoleculeField({
  type,
  count,
  spread,
  basePosition,
  velocity,
  active,
}: {
  type: MoleculeType;
  count: number;
  spread: number;
  basePosition: [number, number, number];
  velocity: [number, number, number];
  active: number;
}) {
  const molecules = Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2;
    const r = spread * (0.3 + (i % 5) * 0.12);
    return {
      pos: [
        basePosition[0] + Math.cos(angle) * r,
        basePosition[1] + (i % 3) * 0.18 - 0.25,
        basePosition[2] + Math.sin(angle) * r,
      ] as [number, number, number],
      vel: [
        velocity[0] * (0.5 + (i % 4) * 0.08),
        velocity[1] * (0.5 + (i % 3) * 0.08),
        velocity[2] * (0.5 + (i % 5) * 0.08),
      ] as [number, number, number],
    };
  });

  if (active < 0.05) return null;

  return (
    <group>
      {molecules.map((m, i) => (
        <Molecule
          key={`${type}-${i}`}
          type={type}
          position={m.pos}
          velocity={m.vel}
          scale={0.75 + active * 0.2}
          showLabel={i === 0 && active > 0.75}
          pulse={type === "atp" || type === "nadph"}
        />
      ))}
    </group>
  );
}
