"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { isPlantCellChloroplastHit } from "@/lib/plantCellChloroplastClick";
import { plantCellVisualState } from "@/lib/plantCellProgress";
import { progressStore } from "@/lib/progressStore";
import {
  plantCellOrbitStore,
  shouldBlockPlantCellClick,
} from "@/lib/plantCellOrbit";

const CLICK_DRAG_PX = 10;
const raycaster = new THREE.Raycaster();
const pointerNdc = new THREE.Vector2();

export const PLANT_CELL_CHLOROPLAST_CLICK_FLAG = "plantCellChloroplastClick";

function isCanvasClickable() {
  const { visible, reveal } = plantCellVisualState(
    progressStore.zoom,
    progressStore.chloroplastFocus
  );
  return (
    visible &&
    reveal > 0.35 &&
    progressStore.zoom >= 0.38 &&
    progressStore.chloroplastFocus < 0.08
  );
}

function raycastChloroplastHit(
  event: PointerEvent,
  canvas: HTMLCanvasElement,
  camera: THREE.Camera,
  group: THREE.Group
) {
  const rect = canvas.getBoundingClientRect();
  pointerNdc.set(
    ((event.clientX - rect.left) / rect.width) * 2 - 1,
    -((event.clientY - rect.top) / rect.height) * 2 + 1
  );
  raycaster.setFromCamera(pointerNdc, camera);
  const hits = raycaster.intersectObject(group, true);
  if (!hits.length) return false;

  const hit = hits[0];
  const onClickSphere =
    hit.object.userData?.[PLANT_CELL_CHLOROPLAST_CLICK_FLAG] === true;
  return onClickSphere || isPlantCellChloroplastHit(hit.point, group);
}

/** Reliable canvas raycast clicks — bypasses R3F event bubbling on GLB primitives. */
export function usePlantCellCanvasClick(
  groupRef: RefObject<THREE.Group | null>,
  onChloroplastClick: () => void
) {
  const { gl, camera } = useThree();
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const chloroplastPointerDown = useRef(false);
  const onChloroplastClickRef = useRef(onChloroplastClick);

  useEffect(() => {
    onChloroplastClickRef.current = onChloroplastClick;
  }, [onChloroplastClick]);

  useEffect(() => {
    const canvas = gl.domElement;

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      if (!isCanvasClickable()) return;

      const group = groupRef.current;
      if (!group?.visible) return;

      if (raycastChloroplastHit(event, canvas, camera, group)) {
        chloroplastPointerDown.current = true;
        pointerStart.current = { x: event.clientX, y: event.clientY };
        plantCellOrbitStore.setChloroplastPress(true);
        plantCellOrbitStore.setUserOrbiting(false, { blockClicks: false });
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        return;
      }

      chloroplastPointerDown.current = false;
      if (shouldBlockPlantCellClick()) return;
      pointerStart.current = { x: event.clientX, y: event.clientY };
    };

    const onPointerUp = (event: PointerEvent) => {
      if (event.button !== 0) return;

      const wasChloroplastPress = chloroplastPointerDown.current;
      chloroplastPointerDown.current = false;
      plantCellOrbitStore.setChloroplastPress(false);

      const start = pointerStart.current;
      pointerStart.current = null;
      if (!start || !isCanvasClickable()) return;

      if (!wasChloroplastPress && shouldBlockPlantCellClick()) return;

      const moved =
        Math.hypot(event.clientX - start.x, event.clientY - start.y) >
        CLICK_DRAG_PX;
      if (moved) return;

      const group = groupRef.current;
      if (!group?.visible) return;

      if (
        wasChloroplastPress ||
        raycastChloroplastHit(event, canvas, camera, group)
      ) {
        event.preventDefault();
        event.stopImmediatePropagation();
        plantCellOrbitStore.setUserOrbiting(false, { blockClicks: false });
        onChloroplastClickRef.current();
      }
    };

    canvas.addEventListener("pointerdown", onPointerDown, true);
    canvas.addEventListener("pointerup", onPointerUp, true);
    return () => {
      canvas.removeEventListener("pointerdown", onPointerDown, true);
      canvas.removeEventListener("pointerup", onPointerUp, true);
    };
  }, [gl, camera, groupRef]);
}
