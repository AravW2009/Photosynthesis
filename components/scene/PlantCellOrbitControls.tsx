"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { progressStore } from "@/lib/progressStore";
import {
  isPlantCellOrbitEnabled,
  plantCellOrbitStore,
} from "@/lib/plantCellOrbit";
import { PLANT_CELL_CAMERA, PLANT_CELL_LOOK_AT } from "@/lib/plantCellModel";

const target = new THREE.Vector3(...PLANT_CELL_LOOK_AT);
const heroPos = new THREE.Vector3(...PLANT_CELL_CAMERA.position);

const PLANT_CELL_MOUSE_BUTTONS = {
  LEFT: THREE.MOUSE.ROTATE,
  MIDDLE: THREE.MOUSE.DOLLY,
  RIGHT: THREE.MOUSE.PAN,
} as const;

const PLANT_CELL_TOUCHES = {
  ONE: THREE.TOUCH.ROTATE,
  TWO: THREE.TOUCH.PAN,
} as const;

function applyControlBindings(controls: OrbitControlsImpl) {
  controls.mouseButtons = { ...PLANT_CELL_MOUSE_BUTTONS };
  controls.touches = { ...PLANT_CELL_TOUCHES };
}

export default function PlantCellOrbitControls() {
  const { camera, gl } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const handedOff = useRef(false);
  const wasActive = useRef(false);

  useFrame(() => {
    const active = isPlantCellOrbitEnabled(
      progressStore.zoom,
      progressStore.chloroplastFocus
    );
    const controls = controlsRef.current;

    if (controls) {
      applyControlBindings(controls);
      controls.enabled = active;
    }

    if (active && !handedOff.current) {
      camera.position.copy(heroPos);
      if (camera instanceof THREE.PerspectiveCamera) {
        camera.fov = PLANT_CELL_CAMERA.fov;
        camera.updateProjectionMatrix();
      }
      controls?.target.copy(target);
      controls?.update();
      handedOff.current = true;
    }

    if (!active) handedOff.current = false;

    const touchAction = active ? "none" : "pan-y";
    if (gl.domElement.style.touchAction !== touchAction) {
      gl.domElement.style.touchAction = touchAction;
    }
    wasActive.current = active;
  });

  useEffect(() => {
    const preventContextMenu = (event: MouseEvent) => {
      if (
        isPlantCellOrbitEnabled(progressStore.zoom, progressStore.chloroplastFocus)
      ) {
        event.preventDefault();
      }
    };

    gl.domElement.addEventListener("contextmenu", preventContextMenu);
    return () => {
      gl.domElement.removeEventListener("contextmenu", preventContextMenu);
      gl.domElement.style.touchAction = "pan-y";
      plantCellOrbitStore.setUserOrbiting(false);
    };
  }, [gl]);

  return (
    <OrbitControls
      ref={controlsRef}
      target={target}
      enabled={false}
      enablePan
      enableRotate
      enableDamping={false}
      enableZoom={false}
      panSpeed={1.2}
      rotateSpeed={0.85}
      minDistance={4.2}
      maxDistance={11}
      minPolarAngle={0.35}
      maxPolarAngle={Math.PI / 2.05}
      onStart={() => {
        if (!plantCellOrbitStore.chloroplastPress) {
          plantCellOrbitStore.setUserOrbiting(true);
        }
      }}
      onEnd={() => plantCellOrbitStore.setUserOrbiting(false)}
      mouseButtons={PLANT_CELL_MOUSE_BUTTONS}
      touches={PLANT_CELL_TOUCHES}
    />
  );
}
