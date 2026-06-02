"use client";

import { Html } from "@react-three/drei";
import type { Vec3 } from "@/lib/calvinFixation3d";

export type CalvinStageSignProps = {
  stage: 1 | 2 | 3;
  title: string;
  subtitle?: string;
  position?: Vec3;
  distanceFactor?: number;
};

const STAGE_VARIANT: Record<1 | 2 | 3, string> = {
  1: "calvin-stage-sign--fixation",
  2: "calvin-stage-sign--reduction",
  3: "calvin-stage-sign--regeneration",
};

export function CalvinStageSign({
  stage,
  title,
  subtitle,
  position = [0, 1.05, 0],
  distanceFactor = 11,
}: CalvinStageSignProps) {
  return (
    <Html center position={position} distanceFactor={distanceFactor} zIndexRange={[50, 0]}>
      <div className={`calvin-stage-sign ${STAGE_VARIANT[stage]}`} aria-hidden>
        <div className="calvin-stage-sign__panel">
          <p className="calvin-stage-sign__eyebrow">Stage {stage}</p>
          <p className="calvin-stage-sign__title">{title}</p>
          {subtitle ? <p className="calvin-stage-sign__subtitle">{subtitle}</p> : null}
        </div>
      </div>
    </Html>
  );
}
