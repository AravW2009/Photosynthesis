"use client";

export default function Pot() {
  return (
    <group position={[0, 0, 0]}>
      <mesh position={[0, 0.32, 0]}>
        <cylinderGeometry args={[0.58, 0.46, 0.68, 24]} />
        <meshStandardMaterial
          color="#c45c26"
          emissive="#7c2d12"
          emissiveIntensity={0.08}
          roughness={0.7}
          metalness={0.04}
        />
      </mesh>
      {/* Subtle rim lip — no large torus ring */}
      <mesh position={[0, 0.66, 0]}>
        <cylinderGeometry args={[0.6, 0.58, 0.05, 24]} />
        <meshStandardMaterial
          color="#b45309"
          emissive="#7c2d12"
          emissiveIntensity={0.05}
          roughness={0.72}
        />
      </mesh>
      <mesh position={[0, 0.6, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.5, 24]} />
        <meshStandardMaterial color="#292524" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.62, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.44, 20]} />
        <meshStandardMaterial
          color="#3f6212"
          emissive="#365314"
          emissiveIntensity={0.12}
          roughness={0.82}
        />
      </mesh>
    </group>
  );
}
