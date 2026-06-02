"use client";

import { useRef, useCallback, useMemo } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";

const _hoverColor = new THREE.Color("#fef08a");

interface InteractivePhotonParticlesProps {
  count: number;
  interactive?: boolean;
  active?: number;
  getActive?: () => number;
  onPhotonClick?: () => void;
  updateInstances: (
    dummy: THREE.Object3D,
    temp: THREE.Vector3,
    index: number,
    time: number,
    active: number
  ) => void;
  color?: string;
  opacity?: number;
}

function usePhotonHandlers(
  interactive: boolean,
  active: number,
  onPhotonClick?: () => void
) {
  const setCursor = useCallback((pointer: boolean) => {
    if (typeof document === "undefined") return;
    document.body.style.cursor = pointer ? "pointer" : "";
  }, []);

  const handleClick = useCallback(
    (e: ThreeEvent<MouseEvent>) => {
      if (!interactive || active < 0.05) return;
      e.stopPropagation();
      onPhotonClick?.();
    },
    [interactive, active, onPhotonClick]
  );

  const handlePointerOver = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      if (!interactive || active < 0.05) return;
      e.stopPropagation();
      setCursor(true);
    },
    [interactive, active, setCursor]
  );

  const handlePointerOut = useCallback(() => {
    setCursor(false);
  }, [setCursor]);

  return { handleClick, handlePointerOver, handlePointerOut };
}

/** Single mesh per particle — reliable pointer events (instanced clicks are flaky) */
function InteractivePhotonDots({
  count,
  active = 1,
  getActive,
  onPhotonClick,
  updateInstances,
  color = "#fde047",
  opacity = 0.9,
}: Omit<InteractivePhotonParticlesProps, "interactive"> & {
  interactive: true;
}) {
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const dummy = useRef(new THREE.Object3D());
  const temp = useRef(new THREE.Vector3());
  const hoveredRef = useRef<number | null>(null);
  const { handleClick, handlePointerOver, handlePointerOut } = usePhotonHandlers(
    true,
    active,
    onPhotonClick
  );

  const indices = useMemo(() => Array.from({ length: count }, (_, i) => i), [count]);

  useFrame((state) => {
    const act = getActive?.() ?? active;
    if (act < 0.02) return;
    const t = state.clock.elapsedTime;

    indices.forEach((i) => {
      const mesh = meshRefs.current[i];
      if (!mesh) return;

      updateInstances(dummy.current, temp.current, i, t, act);
      const isHovered = hoveredRef.current === i;
      const hoverBoost = isHovered ? 1.45 : 1;
      mesh.position.copy(dummy.current.position);
      mesh.scale.setScalar(dummy.current.scale.x * hoverBoost);

      const mat = mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = opacity * act;
      mat.color.set(color);
      if (isHovered) mat.color.lerp(_hoverColor, 0.45);
    });
  });

  const initialAct = getActive?.() ?? active;
  if (initialAct < 0.02) return null;

  return (
    <group>
      {indices.map((i) => (
        <mesh
          key={i}
          ref={(el) => {
            meshRefs.current[i] = el;
          }}
          onClick={handleClick}
          onPointerOver={(e) => {
            hoveredRef.current = i;
            handlePointerOver(e);
          }}
          onPointerOut={() => {
            if (hoveredRef.current === i) hoveredRef.current = null;
            handlePointerOut();
          }}
        >
          <sphereGeometry args={[0.14, 12, 12]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={opacity * initialAct}
            toneMapped={false}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function InstancedPhotonDots({
  count,
  active = 1,
  getActive,
  updateInstances,
  color = "#fde047",
  opacity = 0.9,
}: Omit<InteractivePhotonParticlesProps, "interactive" | "onPhotonClick">) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useRef(new THREE.Object3D());
  const temp = useRef(new THREE.Vector3());

  useFrame((state) => {
    const act = getActive?.() ?? active;
    if (!meshRef.current || act < 0.02) return;
    const t = state.clock.elapsedTime;

    for (let i = 0; i < count; i++) {
      updateInstances(dummy.current, temp.current, i, t, act);
      meshRef.current.setMatrixAt(i, dummy.current.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  const initialAct = getActive?.() ?? active;
  if (initialAct < 0.02) return null;

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, count]}
      frustumCulled={false}
    >
      <sphereGeometry args={[0.035, 6, 6]} />
      <meshBasicMaterial
        color={color}
        transparent
        opacity={opacity * initialAct}
        toneMapped={false}
      />
    </instancedMesh>
  );
}

export default function InteractivePhotonParticles({
  count,
  interactive = false,
  active = 1,
  getActive,
  onPhotonClick,
  updateInstances,
  color = "#fde047",
  opacity = 0.9,
}: InteractivePhotonParticlesProps) {
  if (interactive) {
    return (
      <InteractivePhotonDots
        count={count}
        active={active}
        getActive={getActive}
        onPhotonClick={onPhotonClick}
        updateInstances={updateInstances}
        color={color}
        opacity={opacity}
        interactive
      />
    );
  }

  return (
    <InstancedPhotonDots
      count={count}
      active={active}
      getActive={getActive}
      updateInstances={updateInstances}
      color={color}
      opacity={opacity}
    />
  );
}
