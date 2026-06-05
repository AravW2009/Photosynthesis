"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { progressStore } from "@/lib/progressStore";
import { plantCellVisualState } from "@/lib/plantCellProgress";
import { enterChloroplastStage } from "@/lib/journeyScroll";
import { FOCAL_CHLOROPLAST_TARGET } from "@/lib/microscopicLeafData";
import { PLANT_CELL_CHLOROPLAST_ANCHOR } from "@/lib/plantCellLabels";
import {
  isPlantCellOrbitEnabled,
  plantCellOrbitStore,
  shouldBlockPlantCellClick,
} from "@/lib/plantCellOrbit";
import {
  PLANT_CELL_GLB_URL,
  PLANT_CELL_POSITION,
  PLANT_CELL_ROTATION,
  PLANT_CELL_TARGET_SIZE,
} from "@/lib/plantCellModel";
import {
  PLANT_CELL_CHLOROPLAST_CLICK_FLAG,
  usePlantCellCanvasClick,
} from "@/lib/usePlantCellCanvasClick";
import PlantCellLabels from "./plant/PlantCellLabels";

const BASE_ROT = new THREE.Euler(...PLANT_CELL_ROTATION);
const CHLOROPLAST_ANCHOR = new THREE.Vector3(...PLANT_CELL_CHLOROPLAST_ANCHOR);
const CHLOROPLAST_CLICK_OFFSET = new THREE.Vector3(0.06, 0.04, 0.22);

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
        mat.emissiveIntensity = Math.min(mat.emissiveIntensity ?? 0, 0.06);
        if (mat.emissive.getHex() === 0xffffff) {
          mat.emissive.set("#1a3d28");
        }
      }
      if ("color" in mat && mat.color instanceof THREE.Color) {
        const hsl = { h: 0, s: 0, l: 0 };
        mat.color.getHSL(hsl);
        if (hsl.l > 0.82) mat.color.multiplyScalar(0.68);
      }
      if (mat instanceof THREE.MeshStandardMaterial) {
        mat.metalness = Math.min(mat.metalness, 0.08);
        mat.roughness = Math.max(mat.roughness, 0.42);
        mat.envMapIntensity = 0.25;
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

interface PlantCellModelProps {
  onChloroplastClick?: () => void;
}

export default function PlantCellModel({ onChloroplastClick }: PlantCellModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const clickSphereRef = useRef<THREE.Mesh>(null);
  const [chloroplastClickable, setChloroplastClickable] = useState(false);
  const idleSpin = useRef(0);
  const gltf = useGLTF(PLANT_CELL_GLB_URL);
  const { scene } = gltf;

  const model = useMemo(() => {
    const clone = scene.clone(true);
    return normalizeScene(clone, PLANT_CELL_TARGET_SIZE);
  }, [scene]);

  const clickSpherePosition = useMemo(
    () => CHLOROPLAST_ANCHOR.clone().add(CHLOROPLAST_CLICK_OFFSET),
    []
  );

  const handleChloroplastClick = useCallback(() => {
    plantCellOrbitStore.setUserOrbiting(false, { blockClicks: false });
    plantCellOrbitStore.setChloroplastPress(false);
    progressStore.setChloroplastTarget(FOCAL_CHLOROPLAST_TARGET);
    if (onChloroplastClick) {
      onChloroplastClick();
    } else {
      enterChloroplastStage(FOCAL_CHLOROPLAST_TARGET);
    }
  }, [onChloroplastClick]);

  usePlantCellCanvasClick(groupRef, handleChloroplastClick);

  useEffect(() => {
    const sphere = clickSphereRef.current;
    if (!sphere) return;
    sphere.userData[PLANT_CELL_CHLOROPLAST_CLICK_FLAG] = true;
  }, [chloroplastClickable]);

  useFrame((state, delta) => {
    const g = groupRef.current;
    if (!g) return;

    const { opacity, scale, visible, reveal } = plantCellVisualState(
      progressStore.zoom,
      progressStore.chloroplastFocus
    );

    g.visible = visible;

    const clickable =
      visible &&
      reveal > 0.35 &&
      progressStore.zoom >= 0.38 &&
      progressStore.chloroplastFocus < 0.08;

    if (chloroplastClickable !== clickable) {
      setChloroplastClickable(clickable);
    }

    if (!visible) return;

    const orbitActive = isPlantCellOrbitEnabled(
      progressStore.zoom,
      progressStore.chloroplastFocus
    );

    if (orbitActive) {
      if (plantCellOrbitStore.userOrbiting) {
        g.rotation.set(BASE_ROT.x, BASE_ROT.y + idleSpin.current, BASE_ROT.z);
      } else {
        idleSpin.current += delta * 0.06;
        const t = state.clock.elapsedTime;
        g.rotation.set(
          BASE_ROT.x + Math.sin(t * 0.1) * 0.005,
          BASE_ROT.y + idleSpin.current,
          BASE_ROT.z
        );
      }
    } else {
      idleSpin.current = 0;
      const t = state.clock.elapsedTime;
      g.rotation.set(
        BASE_ROT.x + Math.sin(t * 0.12) * 0.008,
        BASE_ROT.y + delta * 0.035,
        BASE_ROT.z
      );
    }
    g.scale.setScalar(scale);
    applyOpacity(model, opacity);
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
    <group ref={groupRef} position={PLANT_CELL_POSITION}>
      <primitive object={model} />
      <PlantCellLabels onChloroplastClick={handleChloroplastClick} />
      {chloroplastClickable && (
        <mesh
          ref={clickSphereRef}
          position={clickSpherePosition}
          renderOrder={100}
          onPointerDown={(e) => {
            e.stopPropagation();
            plantCellOrbitStore.setChloroplastPress(true);
            plantCellOrbitStore.setUserOrbiting(false, { blockClicks: false });
          }}
          onPointerUp={() => {
            plantCellOrbitStore.setChloroplastPress(false);
          }}
          onPointerOver={(e) => {
            if (shouldBlockPlantCellClick()) return;
            e.stopPropagation();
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
          <sphereGeometry args={[0.9, 24, 24]} />
          <meshBasicMaterial
            transparent
            opacity={0}
            depthWrite={false}
            depthTest={false}
          />
        </mesh>
      )}
    </group>
  );
}

useGLTF.preload(PLANT_CELL_GLB_URL);
