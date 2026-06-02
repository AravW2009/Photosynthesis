"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { ELECTRON_ORIGIN_WORLD, P680_ORIGIN } from "@/lib/photolysisLayout";
import type { PhotolysisTooltipId } from "@/lib/photolysisStage";

function buildElectronCurve(): THREE.QuadraticBezierCurve3 {
  const start = new THREE.Vector3(...ELECTRON_ORIGIN_WORLD);
  const end = new THREE.Vector3(P680_ORIGIN[0], P680_ORIGIN[1] + 0.15, P680_ORIGIN[2]);
  const mid = new THREE.Vector3(
    (start.x + end.x) * 0.35,
    0.55,
    (start.z + end.z) * 0.5 + 0.25
  );
  return new THREE.QuadraticBezierCurve3(start, mid, end);
}

export default function PhotolysisElectronPath({
  progress,
  visible,
  onHover,
}: {
  progress: number;
  visible: boolean;
  onHover?: (id: PhotolysisTooltipId | null) => void;
}) {
  const electronRef = useRef<THREE.Mesh>(null);
  const trailRef = useRef<THREE.Mesh>(null);
  const curve = useMemo(() => buildElectronCurve(), []);
  const point = useMemo(() => new THREE.Vector3(), []);
  const tangent = useMemo(() => new THREE.Vector3(), []);

  const tubeGeometry = useMemo(() => {
    const path = curve;
    return new THREE.TubeGeometry(path, 48, 0.025, 8, false);
  }, [curve]);

  useFrame((state) => {
    if (!visible || progress <= 0) return;
    const t = Math.max(0, Math.min(1, progress));
    curve.getPoint(t, point);
    curve.getTangent(t, tangent);

    if (electronRef.current) {
      electronRef.current.position.copy(point);
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 12) * 0.12;
      electronRef.current.scale.setScalar(0.9 + pulse * 0.15);
    }

    if (trailRef.current) {
      trailRef.current.position.copy(point);
      const mat = trailRef.current.material as THREE.MeshStandardMaterial;
      mat.opacity = 0.15 + t * 0.35;
    }
  });

  if (!visible || progress <= 0.02) return null;

  const pathReveal = Math.min(1, progress * 1.35);

  return (
    <group>
      <mesh geometry={tubeGeometry}>
        <meshStandardMaterial
          color="#0ea5e9"
          emissive="#38bdf8"
          emissiveIntensity={0.9}
          transparent
          opacity={0.12 + pathReveal * 0.35}
          depthWrite={false}
        />
      </mesh>

      <mesh ref={trailRef} position={point}>
        <sphereGeometry args={[0.22, 16, 16]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#7dd3fc"
          emissiveIntensity={1.2}
          transparent
          opacity={0.2}
          depthWrite={false}
        />
      </mesh>

      <mesh
        ref={electronRef}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover?.("electron");
        }}
        onPointerOut={() => onHover?.(null)}
      >
        <sphereGeometry args={[0.16, 20, 20]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#bae6fd"
          emissiveIntensity={2.5}
        />
        {progress > 0.15 && progress < 0.92 && (
          <Html center distanceFactor={10} style={{ pointerEvents: "none" }}>
            <span className="rounded border border-sky-400/40 bg-black/60 px-1.5 py-0.5 text-[9px] font-bold text-sky-100">
              e⁻
            </span>
          </Html>
        )}
      </mesh>

      {/* Origin pulse at OEC when electron departs */}
      {progress < 0.35 && (
        <mesh position={ELECTRON_ORIGIN_WORLD}>
          <sphereGeometry args={[0.2 + progress * 0.6, 16, 16]} />
          <meshStandardMaterial
            color="#2dd4bf"
            emissive="#5eead4"
            emissiveIntensity={1.5}
            transparent
            opacity={0.35 * (1 - progress / 0.35)}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
}
