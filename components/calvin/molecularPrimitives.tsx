"use client";

import { Html, Sparkles } from "@react-three/drei";
import { MOL_COLORS, type Vec3 } from "@/lib/calvinFixation3d";
import * as THREE from "three";

export function Atom({
  position,
  color,
  emissive = "#000000",
  radius = 0.22,
  opacity = 1,
  emissiveIntensity = 0.12,
}: {
  position: Vec3;
  color: string;
  emissive?: string;
  radius?: number;
  opacity?: number;
  emissiveIntensity?: number;
}) {
  return (
    <mesh position={position}>
      <sphereGeometry args={[radius, 28, 28]} />
      <meshStandardMaterial
        color={color}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
        metalness={0.12}
        roughness={0.48}
        transparent={opacity < 1}
        opacity={opacity}
      />
    </mesh>
  );
}

export function TrimmedBond({
  a,
  b,
  rA,
  rB,
  color = MOL_COLORS.bond,
  opacity = 1,
}: {
  a: Vec3;
  b: Vec3;
  rA: number;
  rB: number;
  color?: string;
  opacity?: number;
}) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const dz = b[2] - a[2];
  const full = Math.hypot(dx, dy, dz);
  if (full < rA + rB + 0.02) return null;

  const ux = dx / full;
  const uy = dy / full;
  const uz = dz / full;
  const len = full - rA - rB;
  const mid: Vec3 = [a[0] + ux * (rA + len / 2), a[1] + uy * (rA + len / 2), a[2] + uz * (rA + len / 2)];

  const quat = new THREE.Quaternion();
  const dir = new THREE.Vector3(ux, uy, uz);
  const up = new THREE.Vector3(0, 1, 0);
  quat.setFromUnitVectors(up, dir);

  return (
    <mesh position={mid} quaternion={quat}>
      <cylinderGeometry args={[0.028, 0.028, len, 10]} />
      <meshStandardMaterial color={color} roughness={0.62} metalness={0.04} transparent opacity={opacity} />
    </mesh>
  );
}

export function StromaEnvironment() {
  return (
    <>
      <color attach="background" args={["#061910"]} />
      <fog attach="fog" args={["#061910", 8, 22]} />
      <ambientLight intensity={0.58} color="#ffffff" />
      <directionalLight position={[4, 6, 5]} intensity={1.1} color="#ffffff" />
      <directionalLight position={[-4, 2, -3]} intensity={0.42} color="#e2e8f0" />
      <pointLight position={[0, 0.8, 3.5]} intensity={0.28} color="#bbf7d0" />
      {[0, 0.35, -0.25].map((x, i) => (
        <mesh key={i} position={[x, 0.15, -2.2]} scale={2.4 + i * 0.35}>
          <circleGeometry args={[1, 48]} />
          <meshBasicMaterial color="#166534" transparent opacity={0.07 - i * 0.015} depthWrite={false} />
        </mesh>
      ))}
      <Sparkles count={32} scale={10} size={1} speed={0.18} opacity={0.22} color="#86efac" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.35, 0]}>
        <circleGeometry args={[8, 48]} />
        <meshStandardMaterial color="#0a2e1f" emissive="#14532d" emissiveIntensity={0.12} roughness={0.92} />
      </mesh>
    </>
  );
}

export const PGA_RADIUS = {
  carbon: 0.165,
  oxygen: 0.14,
  hydrogen: 0.085,
  phosphorus: 0.2,
} as const;
