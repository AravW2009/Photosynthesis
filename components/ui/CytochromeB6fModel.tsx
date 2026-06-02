"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { CYTB6F_PDB_URL } from "@/lib/cytochromePump";
import { buildTubeMesh, parsePdbCartoon, type CartoonStructure } from "@/lib/pdbCartoon";

function ProteinCartoon({ structure }: { structure: CartoonStructure }) {
  const group = useMemo(() => {
    const root = new THREE.Group();
    root.rotation.x = -0.35;
    root.rotation.z = 0.15;

    for (const chain of structure.chains) {
      const mesh = buildTubeMesh(chain.points, chain.helix, chain.color);
      if (mesh) root.add(mesh);
    }

    for (const cofactor of structure.cofactors) {
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 14, 14),
        new THREE.MeshStandardMaterial({
          color: cofactor.color,
          emissive: cofactor.color,
          emissiveIntensity: 0.35,
          roughness: 0.35,
          metalness: 0.2,
        })
      );
      sphere.position.copy(cofactor.position);
      root.add(sphere);
    }

    return root;
  }, [structure]);

  return <primitive object={group} />;
}

function usePdbStructure(url: string) {
  const [structure, setStructure] = useState<CartoonStructure | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setStructure(null);
    setError(null);

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load structure (${res.status})`);
        return res.text();
      })
      .then((text) => {
        if (cancelled) return;
        setStructure(parsePdbCartoon(text));
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load structure");
      });

    return () => {
      cancelled = true;
    };
  }, [url]);

  return { structure, error };
}

function AutoRotateGroup({
  children,
  enabled,
}: {
  children: React.ReactNode;
  enabled: boolean;
}) {
  const ref = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!enabled || !ref.current) return;
    ref.current.rotation.y += delta * 0.35;
  });

  return <group ref={ref}>{children}</group>;
}

export default function CytochromeB6fModel() {
  const [userOrbiting, setUserOrbiting] = useState(false);
  const { structure, error } = usePdbStructure(CYTB6F_PDB_URL);

  if (error) {
    return null;
  }

  if (!structure) {
    return null;
  }

  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 6, 5]} intensity={1.2} color="#f0fdf4" />
      <directionalLight position={[-5, -2, 3]} intensity={0.45} color="#38bdf8" />
      <pointLight position={[0, 0, 4]} intensity={0.35} color="#4ade80" />

      <AutoRotateGroup enabled={!userOrbiting}>
        <ProteinCartoon structure={structure} />
      </AutoRotateGroup>

      <OrbitControls
        enablePan={false}
        minDistance={3}
        maxDistance={12}
        onStart={() => setUserOrbiting(true)}
        onEnd={() => setUserOrbiting(false)}
        autoRotate={!userOrbiting}
        autoRotateSpeed={0.5}
      />
    </>
  );
}
