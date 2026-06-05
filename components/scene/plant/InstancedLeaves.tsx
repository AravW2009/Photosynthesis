"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { progressStore } from "@/lib/progressStore";
import { LEAVES } from "@/lib/plantConfig";
import { getSharedLeafGeometry, leafColor } from "./createLeafGeometry";

const _color = new THREE.Color();
const _matrix = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _pos = new THREE.Vector3();
const _scale = new THREE.Vector3();
const _euler = new THREE.Euler();

export default function InstancedLeaves({
  opacity = 1,
  getOpacity,
}: {
  opacity?: number;
  getOpacity?: () => number;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);
  const leaves = useMemo(() => LEAVES, []);
  const geometry = useMemo(() => getSharedLeafGeometry(), []);

  useEffect(() => {
    if (!meshRef.current) return;
    leaves.forEach((leaf, i) => {
      _euler.set(leaf.rotation[0], leaf.rotation[1], leaf.rotation[2]);
      _quat.setFromEuler(_euler);
      _pos.set(leaf.position[0], leaf.position[1], leaf.position[2]);
      _scale.setScalar(leaf.scale);
      _matrix.compose(_pos, _quat, _scale);
      meshRef.current!.setMatrixAt(i, _matrix);
      _color.copy(leafColor(leaf.lightness));
      meshRef.current!.setColorAt(i, _color);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor)
      meshRef.current.instanceColor.needsUpdate = true;
  }, [leaves]);

  useFrame((state) => {
    if (!meshRef.current) return;
    const z = progressStore.zoom;
    const leafOpacity = getOpacity?.() ?? opacity;
    if (materialRef.current) {
      materialRef.current.opacity = leafOpacity;
      materialRef.current.transparent = leafOpacity < 0.99;
    }
    const t = state.clock.elapsedTime;
    const swayScale = z > 0.1 ? 0 : 1;

    leaves.forEach((leaf, i) => {
      const sway =
        (Math.sin(t * 0.9 + i * 0.7) * 0.035 +
          Math.sin(t * 0.5 + i * 1.1) * 0.018) *
        swayScale;

      _euler.set(
        leaf.rotation[0] + sway,
        leaf.rotation[1] + sway * 0.45,
        leaf.rotation[2]
      );
      _quat.setFromEuler(_euler);
      _pos.set(leaf.position[0], leaf.position[1], leaf.position[2]);
      _scale.setScalar(leaf.scale);
      _matrix.compose(_pos, _quat, _scale);
      meshRef.current!.setMatrixAt(i, _matrix);

      _color.copy(leafColor(leaf.lightness));
      meshRef.current!.setColorAt(i, _color);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor)
      meshRef.current.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, undefined, leaves.length]}
      frustumCulled={false}
      renderOrder={1}
    >
      <meshStandardMaterial
        ref={materialRef}
        vertexColors
        roughness={0.34}
        metalness={0.04}
        emissive="#1e3d24"
        emissiveIntensity={0.1}
        transparent={opacity < 1}
        opacity={opacity}
        side={THREE.FrontSide}
      />
    </instancedMesh>
  );
}
