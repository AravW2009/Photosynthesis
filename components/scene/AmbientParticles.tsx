"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { progressStore } from "@/lib/progressStore";
import { useScrollState } from "@/lib/scrollContext";

export default function AmbientParticles() {
  const { isMobile } = useScrollState();
  const count = isMobile ? 28 : 55;
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() => {
    return Array.from({ length: count }, () => ({
      x: (Math.random() - 0.5) * 18,
      y: (Math.random() - 0.5) * 12,
      z: (Math.random() - 0.5) * 18,
      speed: 0.08 + Math.random() * 0.22,
      phase: Math.random() * Math.PI * 2,
      size: 0.02 + Math.random() * 0.025,
    }));
  }, [count]);

  useFrame((state) => {
    if (!mesh.current || progressStore.zoom > 0.38) return;
    const t = state.clock.elapsedTime;
    particles.forEach((p, i) => {
      dummy.position.set(
        p.x + Math.sin(t * p.speed + p.phase) * 0.35,
        p.y + Math.cos(t * p.speed * 0.65 + p.phase) * 0.25,
        p.z + Math.sin(t * 0.3 + p.phase) * 0.2
      );
      dummy.scale.setScalar(p.size);
      dummy.updateMatrix();
      mesh.current!.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.04, 4, 4]} />
      <meshBasicMaterial
        color="#5eead4"
        transparent
        opacity={0.35}
        toneMapped={false}
      />
    </instancedMesh>
  );
}
