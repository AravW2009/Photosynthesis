"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { progressStore } from "@/lib/progressStore";
import { chloroplastVisualState } from "@/lib/chloroplastProgress";
import { shouldBlockChloroplastClick } from "@/lib/chloroplastOrbit";
import { enterThylakoidStage } from "@/lib/journeyScroll";
import {
  CHLOROPLAST_GLB_URL,
  CHLOROPLAST_POSITION,
  CHLOROPLAST_ROTATION,
  CHLOROPLAST_TARGET_SIZE,
  CHLOROPLAST_THYLAKOID_CLICK,
} from "@/lib/chloroplastModel";
import ChloroplastLabels from "./chloroplast/ChloroplastLabels";
import ChloroplastLightRays from "./chloroplast/ChloroplastLightRays";

const BASE_ROT = new THREE.Euler(...CHLOROPLAST_ROTATION);

function normalizeScene(root: THREE.Object3D, targetSize: number) {
  const box = new THREE.Box3().setFromObject(root);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z, 0.001);
  const scale = targetSize / maxDim;

  root.position.sub(center);
  root.scale.setScalar(scale);

  root.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    const materials = Array.isArray(child.material)
      ? child.material.map((m) => m.clone())
      : child.material
        ? [child.material.clone()]
        : [];
    child.material = Array.isArray(child.material) ? materials : materials[0];

    for (const mat of materials) {
      if ("emissive" in mat && mat.emissive instanceof THREE.Color) {
        mat.emissiveIntensity = Math.min(mat.emissiveIntensity ?? 0, 0.12);
      }
      if ("color" in mat && mat.color instanceof THREE.Color) {
        const hsl = { h: 0, s: 0, l: 0 };
        mat.color.getHSL(hsl);
        if (hsl.l > 0.85) mat.color.multiplyScalar(0.72);
      }
      if (mat instanceof THREE.MeshStandardMaterial) {
        mat.metalness = Math.min(mat.metalness, 0.06);
        mat.roughness = Math.max(mat.roughness, 0.38);
        mat.envMapIntensity = 0.22;
      }
    }
  });

  return root;
}

function applyOpacity(root: THREE.Object3D, opacity: number) {
  const fade = opacity < 0.995;
  root.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    const materials = Array.isArray(child.material)
      ? child.material
      : [child.material];
    for (const mat of materials) {
      if (!mat) continue;
      mat.transparent = fade;
      mat.opacity = fade ? opacity : 1;
      mat.depthWrite = !fade || opacity > 0.92;
      mat.needsUpdate = true;
    }
  });
}

export default function ChloroplastModel() {
  const groupRef = useRef<THREE.Group>(null);
  const clickRef = useRef<THREE.Mesh>(null);
  const idleSpin = useRef(0);
  const gltf = useGLTF(CHLOROPLAST_GLB_URL);
  const { scene } = gltf;

  const model = useMemo(() => {
    const clone = scene.clone(true);
    return normalizeScene(clone, CHLOROPLAST_TARGET_SIZE);
  }, [scene]);

  useFrame((state, delta) => {
    const g = groupRef.current;
    if (!g) return;

    const visual = chloroplastVisualState(
      progressStore.zoom,
      progressStore.chloroplastFocus,
      progressStore.thylakoidFocus,
      progressStore.stromaFocus
    );

    g.visible = visual.visible;
    if (clickRef.current) {
      const clickable =
        visual.reveal > 0.45 &&
        progressStore.thylakoidFocus < 0.1 &&
        progressStore.stromaFocus < 0.08;
      clickRef.current.visible = visual.visible && clickable;
    }
    if (!visual.visible) return;

    idleSpin.current += delta * 0.05;
    const t = state.clock.elapsedTime;
    g.rotation.set(
      BASE_ROT.x + Math.sin(t * 0.1) * 0.006,
      BASE_ROT.y + idleSpin.current,
      BASE_ROT.z
    );
    g.scale.setScalar(visual.scale);
    applyOpacity(model, visual.opacity);
  });

  useEffect(() => {
    return () => {
      model.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.geometry?.dispose();
          const mats = Array.isArray(child.material)
            ? child.material
            : [child.material];
          mats.forEach((m) => m?.dispose());
        }
      });
    };
  }, [model]);

  return (
    <group ref={groupRef} position={CHLOROPLAST_POSITION}>
      <primitive object={model} />
      <ChloroplastLightRays />
      <ChloroplastLabels />
      <mesh
        ref={clickRef}
        visible={false}
        position={CHLOROPLAST_THYLAKOID_CLICK}
        onPointerUp={(e) => {
          e.stopPropagation();
          if (shouldBlockChloroplastClick()) return;
          enterThylakoidStage();
        }}
        onPointerOver={() => {
          if (typeof document !== "undefined") {
            document.body.style.cursor = "pointer";
          }
        }}
        onPointerOut={() => {
          if (typeof document !== "undefined") {
            document.body.style.cursor = "";
          }
        }}
      >
        <sphereGeometry args={[0.42, 16, 16]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

useGLTF.preload(CHLOROPLAST_GLB_URL);
