"use client";

import { STEMS } from "@/lib/plantConfig";

const TRUNK_COLOR = "#4a5c3a";
const BRANCH_COLOR = "#3d6b32";

export default function StemCluster() {
  return (
    <group>
      {STEMS.map((stem, i) => {
        const isTrunk = stem.kind === "trunk";
        return (
          <mesh
            key={i}
            position={[
              stem.position[0],
              stem.position[1] + stem.length / 2,
              stem.position[2],
            ]}
            rotation={stem.rotation}
          >
            <cylinderGeometry
              args={[
                stem.radius,
                stem.radius * (isTrunk ? 0.78 : 0.88),
                stem.length,
                20,
              ]}
            />
            <meshStandardMaterial
              color={isTrunk ? TRUNK_COLOR : BRANCH_COLOR}
              roughness={0.58}
              emissive="#1e3d22"
              emissiveIntensity={0.05}
              depthWrite
            />
          </mesh>
        );
      })}
    </group>
  );
}
