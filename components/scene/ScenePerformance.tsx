"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { layerOpacities } from "@/lib/journeyProgress";
import { chloroplastVisualState } from "@/lib/chloroplastProgress";
import { plantCellVisualState } from "@/lib/plantCellProgress";
import { progressStore } from "@/lib/progressStore";

/** Lowers GPU cost during leaf zoom (DPR + pause render when scene is faded out). */
export default function ScenePerformance() {
  const { gl, invalidate } = useThree();
  const lastDpr = useRef(0);
  const wasActive = useRef(true);

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "visible") invalidate();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [invalidate]);

  useFrame(() => {
    const z = progressStore.zoom;
    const layers = layerOpacities(
      z,
      progressStore.chloroplastFocus,
      progressStore.thylakoidFocus,
      progressStore.stromaFocus
    );
    const chloroReveal = chloroplastVisualState(
      z,
      progressStore.chloroplastFocus,
      progressStore.thylakoidFocus,
      progressStore.stromaFocus
    ).reveal;
    const sceneVisible =
      layers.scene3d > 0.04 ||
      layers.plantCell > 0.04 ||
      chloroReveal > 0.04 ||
      progressStore.chloroplastFocus > 0.02 ||
      progressStore.thylakoidFocus > 0.02;
    const inZoom =
      z > 0.08 &&
      z < 0.72 &&
      progressStore.chloroplastFocus < 0.08;
    const cellReveal = plantCellVisualState(
      z,
      progressStore.chloroplastFocus
    ).reveal;
    const chloroplastView =
      progressStore.chloroplastFocus > 0.45 &&
      progressStore.thylakoidFocus < 0.1;
    gl.toneMappingExposure = chloroplastView
      ? THREE.MathUtils.lerp(0.82, 1.02, chloroReveal)
      : THREE.MathUtils.lerp(
          1,
          0.68,
          Math.max(cellReveal, chloroReveal * 0.85)
        );

    const maxDpr = inZoom ? 1 : Math.min(window.devicePixelRatio, 1.25);
    if (Math.abs(lastDpr.current - maxDpr) > 0.05) {
      lastDpr.current = maxDpr;
      gl.setPixelRatio(maxDpr);
    }

    const canvas = gl.domElement;
    if (!sceneVisible) {
      canvas.style.visibility = "hidden";
      if (wasActive.current) wasActive.current = false;
      return;
    }

    canvas.style.visibility = "visible";
    if (!wasActive.current) {
      wasActive.current = true;
      invalidate();
    }
  });

  return null;
}
