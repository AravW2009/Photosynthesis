"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, Line } from "@react-three/drei";
import * as THREE from "three";
import { progressStore } from "@/lib/progressStore";
import { plantCellVisualState } from "@/lib/plantCellProgress";
import {
  PLANT_CELL_LABELS,
  type PlantCellLabelDef,
} from "@/lib/plantCellLabels";
import {
  plantCellOrbitStore,
  shouldBlockPlantCellClick,
} from "@/lib/plantCellOrbit";

const GOLD_LINE = "#fbbf24";
const GOLD_DOT = "#fde047";

function staggerOpacity(base: number, order: number) {
  if (base < 0.04) return 0;
  return Math.min(1, Math.max(0, (base - order * 0.07) * 1.45));
}

function PlantCellCallout({
  def,
  baseOpacity,
  onChloroplastClick,
}: {
  def: PlantCellLabelDef;
  baseOpacity: number;
  onChloroplastClick?: () => void;
}) {
  const isChloroplast = def.id === "chloroplast";
  const opacity = staggerOpacity(baseOpacity, def.order);
  const points = useMemo(
    () => [new THREE.Vector3(...def.anchor), new THREE.Vector3(...def.label)],
    [def.anchor, def.label]
  );

  if (opacity < 0.04) return null;

  return (
    <group renderOrder={20}>
      <Line
        points={points}
        color={GOLD_LINE}
        lineWidth={1.1}
        transparent
        opacity={opacity * 0.82}
        depthWrite={false}
        depthTest={false}
        renderOrder={21}
      />
      <mesh
        position={def.anchor}
        renderOrder={22}
        onPointerDown={
          isChloroplast && onChloroplastClick
            ? (e) => {
                e.stopPropagation();
                plantCellOrbitStore.setChloroplastPress(true);
                plantCellOrbitStore.setUserOrbiting(false, {
                  blockClicks: false,
                });
              }
            : undefined
        }
        onPointerUp={
          isChloroplast && onChloroplastClick
            ? () => {
                plantCellOrbitStore.setChloroplastPress(false);
              }
            : undefined
        }
        onClick={
          isChloroplast && onChloroplastClick
            ? (e) => {
                e.stopPropagation();
                onChloroplastClick();
              }
            : undefined
        }
        onPointerOver={
          isChloroplast
            ? (e) => {
                if (shouldBlockPlantCellClick()) return;
                e.stopPropagation();
                if (typeof document !== "undefined") {
                  document.body.style.cursor = "pointer";
                }
              }
            : undefined
        }
        onPointerOut={
          isChloroplast
            ? () => {
                if (typeof document !== "undefined") {
                  document.body.style.cursor = "";
                }
              }
            : undefined
        }
      >
        <sphereGeometry args={[isChloroplast ? 0.28 : 0.028, 8, 8]} />
        <meshBasicMaterial
          color={GOLD_DOT}
          transparent
          opacity={isChloroplast ? 0 : opacity * 0.95}
          toneMapped={false}
          depthWrite={false}
          depthTest={false}
        />
      </mesh>
      <Html
        position={def.label}
        center
        distanceFactor={10}
        zIndexRange={[40, 0]}
        style={{
          opacity,
          pointerEvents: isChloroplast && onChloroplastClick ? "auto" : "none",
          userSelect: "none",
          cursor: isChloroplast ? "pointer" : "default",
        }}
      >
        <span
          className={`plant-cell-label${isChloroplast ? " plant-cell-label--clickable" : ""}`}
          onClick={
            isChloroplast && onChloroplastClick
              ? (e) => {
                  e.stopPropagation();
                  onChloroplastClick();
                }
              : undefined
          }
          onKeyDown={
            isChloroplast && onChloroplastClick
              ? (e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onChloroplastClick();
                  }
                }
              : undefined
          }
          role={isChloroplast ? "button" : undefined}
          tabIndex={isChloroplast ? 0 : undefined}
        >
          {def.text}
        </span>
      </Html>
    </group>
  );
}

export default function PlantCellLabels({
  onChloroplastClick,
}: {
  onChloroplastClick?: () => void;
}) {
  const [opacity, setOpacity] = useState(0);
  const lastOpacity = useRef(0);

  useFrame(() => {
    const { reveal } = plantCellVisualState(
      progressStore.zoom,
      progressStore.chloroplastFocus
    );
    const show = reveal > 0.55 && progressStore.chloroplastFocus < 0.08;
    const target = show ? Math.min(1, (reveal - 0.55) / 0.32) : 0;
    const next = THREE.MathUtils.lerp(lastOpacity.current, target, 0.1);
    lastOpacity.current = next;

    if (Math.abs(next - opacity) > 0.02) {
      setOpacity(next);
    }
  });

  if (opacity < 0.04) return null;

  return (
    <group>
      {PLANT_CELL_LABELS.map((def) => (
        <PlantCellCallout
          key={def.id}
          def={def}
          baseOpacity={opacity}
          onChloroplastClick={onChloroplastClick}
        />
      ))}
    </group>
  );
}
