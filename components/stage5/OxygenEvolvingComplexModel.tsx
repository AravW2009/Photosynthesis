"use client";

import { useRef, useMemo, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import {
  OEC_ATOMS,
  OEC_CORE_BONDS,
  OEC_DASHED_BONDS,
  OEC_LIGANDS,
  OEC_ORIGIN,
  type OecAtomId,
  type Vec3,
} from "@/lib/photolysisLayout";

function vec(id: OecAtomId) {
  return new THREE.Vector3(...OEC_ATOMS[id].pos);
}

function ClusterBond({
  from,
  to,
  dashed = false,
  opacity = 0.85,
  glow = 0,
}: {
  from: THREE.Vector3;
  to: THREE.Vector3;
  dashed?: boolean;
  opacity?: number;
  glow?: number;
}) {
  const mid = useMemo(() => new THREE.Vector3(), []);
  const dir = useMemo(() => new THREE.Vector3(), []);
  const quat = useMemo(() => new THREE.Quaternion(), []);
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);

  mid.addVectors(from, to).multiplyScalar(0.5);
  dir.subVectors(to, from);
  const len = dir.length();
  if (len < 0.001) return null;
  quat.setFromUnitVectors(up, dir.normalize());

  return (
    <mesh position={mid} quaternion={quat}>
      <cylinderGeometry args={[dashed ? 0.018 : 0.028, dashed ? 0.018 : 0.028, len, 8]} />
      <meshStandardMaterial
        color={dashed ? "#64748b" : "#94a3b8"}
        emissive="#cbd5e1"
        emissiveIntensity={0.2 + glow * 0.8}
        transparent
        opacity={dashed ? opacity * 0.55 : opacity}
        depthWrite={!dashed}
      />
    </mesh>
  );
}

function MetalSphere({ id, glow }: { id: OecAtomId; glow: number }) {
  const def = OEC_ATOMS[id];

  return (
    <group position={def.pos}>
      <mesh>
        <sphereGeometry args={[def.radius, 28, 28]} />
        <meshStandardMaterial
          color={def.color}
          emissive={def.emissive}
          emissiveIntensity={0.45 + glow * 1.8}
          metalness={id.startsWith("Mn") ? 0.65 : 0.35}
          roughness={0.28}
        />
      </mesh>
    </group>
  );
}

function LigandSticks({
  points,
  label,
  attachPos,
  glow,
}: {
  points: Vec3[];
  label: string;
  attachPos: Vec3;
  glow: number;
}) {
  const chain = [attachPos, ...points];
  return (
    <group>
      {chain.slice(0, -1).map((from, i) => {
        const to = chain[i + 1];
        return (
          <ClusterBond
            key={`${label}-${i}`}
            from={new THREE.Vector3(...from)}
            to={new THREE.Vector3(...to)}
            dashed
            opacity={0.5}
            glow={glow * 0.3}
          />
        );
      })}
      {points.map((p, i) => (
        <mesh key={`${label}-atom-${i}`} position={p}>
          <sphereGeometry args={[i === points.length - 1 ? 0.05 : 0.04, 10, 10]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? "#94a3b8" : "#3b82f6"}
            emissive={i % 2 === 0 ? "#64748b" : "#60a5fa"}
            emissiveIntensity={0.25}
          />
        </mesh>
      ))}
    </group>
  );
}

export interface OxygenEvolvingComplexModelProps {
  active: boolean;
  catalyticIntensity?: number;
  splitProgress?: number;
  onOecClick?: () => void;
  /** Hide the 3D caption while the info modal is open (avoids overlap) */
  oecInfoOpen?: boolean;
  children?: React.ReactNode;
}

export default function OxygenEvolvingComplexModel({
  active,
  catalyticIntensity = 0,
  splitProgress = 0,
  onOecClick,
  oecInfoOpen = false,
  children,
}: OxygenEvolvingComplexModelProps) {
  const rootRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const glow = (active ? 0.55 : 0.15) + catalyticIntensity * 0.9 + (hovered ? 0.25 : 0);

  const coreBonds = useMemo(
    () =>
      OEC_CORE_BONDS.map(([a, b]) => ({
        from: vec(a),
        to: vec(b),
        key: `${a}-${b}`,
      })),
    []
  );

  const dashedBonds = useMemo(
    () =>
      OEC_DASHED_BONDS.map(([a, b]) => ({
        from: vec(a),
        to: vec(b),
        key: `d-${a}-${b}`,
      })),
    []
  );

  useFrame((state, delta) => {
    if (!rootRef.current) return;
    const speed = active || catalyticIntensity > 0.1 ? 0.35 : 0.12;
    rootRef.current.rotation.y += delta * speed;
    rootRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.25) * 0.06;
  });

  return (
    <group ref={rootRef} position={OEC_ORIGIN}>
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onOecClick?.();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = onOecClick ? "pointer" : "auto";
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "auto";
        }}
      >
        <sphereGeometry args={[0.95, 20, 20]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      <mesh>
        <sphereGeometry args={[0.72, 24, 24]} />
        <meshStandardMaterial
          color="#0f766e"
          emissive="#2dd4bf"
          emissiveIntensity={glow * 0.35}
          transparent
          opacity={0.08 + glow * 0.06}
          depthWrite={false}
        />
      </mesh>

      {coreBonds.map((b) => (
        <ClusterBond key={b.key} from={b.from} to={b.to} glow={glow} />
      ))}
      {dashedBonds.map((b) => (
        <ClusterBond key={b.key} from={b.from} to={b.to} dashed glow={glow} />
      ))}

      {(["Mn1", "Mn2", "Mn3", "Mn4", "Ca"] as OecAtomId[]).map((id) => (
        <MetalSphere key={id} id={id} glow={glow} />
      ))}
      {(["O1", "O2", "O3", "O4", "O5"] as OecAtomId[]).map((id) => (
        <MetalSphere key={id} id={id} glow={glow} />
      ))}

      {OEC_LIGANDS.map((lig) => (
        <LigandSticks
          key={lig.label}
          label={lig.label}
          points={lig.points}
          attachPos={OEC_ATOMS[lig.attach].pos}
          glow={glow}
        />
      ))}

      {children}

      {!oecInfoOpen && (
        <Html
          center
          position={[0, -0.95, 0]}
          distanceFactor={8}
          zIndexRange={[40, 0]}
          style={{ pointerEvents: "auto" }}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOecClick?.();
            }}
            className="oec-cluster-caption"
            aria-label="Mn₄CaO₅ cluster — open details"
          >
            <span className="oec-cluster-caption__glow" aria-hidden />
            <span className="oec-cluster-caption__text">Mn₄CaO₅</span>
          </button>
        </Html>
      )}
    </group>
  );
}
