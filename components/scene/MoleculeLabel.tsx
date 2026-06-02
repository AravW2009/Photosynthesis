"use client";

import { Html } from "@react-three/drei";

interface MoleculeLabelProps {
  text: string;
  visible?: boolean;
  position?: [number, number, number];
}

export default function MoleculeLabel({
  text,
  visible = true,
  position = [0, 0.35, 0],
}: MoleculeLabelProps) {
  if (!visible) return null;

  return (
    <Html position={position} center distanceFactor={10} zIndexRange={[50, 0]}>
      <span className="molecule-label">{text}</span>
    </Html>
  );
}
