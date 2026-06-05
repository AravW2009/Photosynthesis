"use client";

import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { getCameraAtProgress, getChloroplastCameraAtFocus } from "@/lib/cameraPath";
import { shouldYieldChloroplastScrollCamera } from "@/lib/chloroplastOrbit";
import { isPlantCellOrbitEnabled } from "@/lib/plantCellOrbit";
import { progressStore } from "@/lib/progressStore";
import { useScrollState } from "@/lib/scrollContext";

const desiredPos = new THREE.Vector3();
const desiredTarget = new THREE.Vector3();
const lastProgress = { value: 0 };
const lastChloroFocus = { value: 0 };
const lastThylaFocus = { value: 0 };
const lastStromaFocus = { value: 0 };

export default function ScrollCameraController() {
  const { camera } = useThree();
  const { isMobile } = useScrollState();

  useFrame((_, delta) => {
    const progress = progressStore.zoom;
    if (isPlantCellOrbitEnabled(progress, progressStore.chloroplastFocus)) {
      return;
    }

    const chloroFocus = progressStore.chloroplastFocus;
    const thyla = progressStore.thylakoidFocus;
    const stroma = progressStore.stromaFocus;
    const dt = Math.max(delta, 0.001);

    const chloroFocusDelta = Math.abs(chloroFocus - lastChloroFocus.value);
    const thylaDelta = Math.abs(thyla - lastThylaFocus.value);
    const stromaDelta = Math.abs(stroma - lastStromaFocus.value);
    const zoomDelta = Math.abs(progress - lastProgress.value);

    const journeyAnimating =
      chloroFocusDelta > 0.001 ||
      thylaDelta > 0.001 ||
      stromaDelta > 0.001 ||
      zoomDelta > 0.001;

    lastChloroFocus.value = chloroFocus;
    lastThylaFocus.value = thyla;
    lastStromaFocus.value = stroma;
    lastProgress.value = progress;

    if (
      shouldYieldChloroplastScrollCamera(
        chloroFocus,
        thyla,
        stroma,
        progress,
        journeyAnimating
      )
    ) {
      return;
    }

    const useChloroplastCam =
      chloroFocus > 0.05 && thyla < 0.12 && stroma < 0.08;

    const { position, target, fov } = useChloroplastCam
      ? getChloroplastCameraAtFocus(chloroFocus, isMobile)
      : getCameraAtProgress(progress, isMobile);

    const motionSpeed = Math.max(
      zoomDelta / dt,
      chloroFocusDelta / dt,
      thylaDelta / dt,
      stromaDelta / dt
    );
    const snap =
      motionSpeed > 0.22 ||
      chloroFocusDelta > 0.006 ||
      thylaDelta > 0.006 ||
      stromaDelta > 0.006 ||
      zoomDelta > 0.006;

    desiredPos.copy(position);
    desiredTarget.copy(target);

    if (camera instanceof THREE.PerspectiveCamera) {
      if (snap) {
        camera.fov = fov;
      } else {
        camera.fov = THREE.MathUtils.damp(camera.fov, fov, 12, delta);
      }
      camera.updateProjectionMatrix();
    }

    if (snap) {
      camera.position.copy(desiredPos);
      camera.lookAt(desiredTarget);
    } else {
      const follow = 1 - Math.exp(-36 * delta);
      camera.position.lerp(desiredPos, follow);
      camera.lookAt(desiredTarget);
    }
  });

  return null;
}
