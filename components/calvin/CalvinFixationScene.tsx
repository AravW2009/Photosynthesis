"use client";

import { useMemo, useRef } from "react";
import { Html, Line, Sparkles } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  C2_ACCEPTOR,
  CO2_DOCK,
  MOL_COLORS,
  MOL_RADIUS,
  RUBP_CARBONS,
  RUBP_CARBONYL_O,
  RUBP_DISPLAY,
  RUBP_HYDROGENS,
  RUBP_HYDROXYLS,
  RUBP_PHOSPHATES,
  SIX_CARBON_LAYOUT,
  calvinFixationProgress,
  co2ApproachPoint,
  lerp3,
  morphToSixCarbon,
  PGA_STRUCTURES,
  pgaBurstOffset,
  type Vec3,
} from "@/lib/calvinFixation3d";
import type { CalvinPhase } from "@/lib/calvinStage";

function Atom({
  position,
  color,
  emissive = "#000000",
  radius = 0.22,
  opacity = 1,
  emissiveIntensity = 0.12,
}: {
  position: Vec3;
  color: string;
  emissive?: string;
  radius?: number;
  opacity?: number;
  emissiveIntensity?: number;
}) {
  return (
    <mesh position={position}>
      <sphereGeometry args={[radius, 28, 28]} />
      <meshStandardMaterial
        color={color}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
        metalness={0.12}
        roughness={0.48}
        transparent={opacity < 1}
        opacity={opacity}
      />
    </mesh>
  );
}

function StickBond({ a, b, color = MOL_COLORS.bond, opacity = 1 }: { a: Vec3; b: Vec3; color?: string; opacity?: number }) {
  const mid = useMemo(
    () => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2] as Vec3,
    [a, b]
  );
  const quat = useMemo(() => new THREE.Quaternion(), []);
  const dir = useMemo(() => new THREE.Vector3(), []);
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);

  const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  dir.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
  quat.setFromUnitVectors(up, dir);

  return (
    <mesh position={mid} quaternion={quat}>
      <cylinderGeometry args={[0.032, 0.032, len, 10]} />
      <meshStandardMaterial color={color} roughness={0.62} metalness={0.04} transparent opacity={opacity} />
    </mesh>
  );
}

function TrimmedBond({
  a,
  b,
  rA,
  rB,
  color = MOL_COLORS.bond,
  opacity = 1,
}: {
  a: Vec3;
  b: Vec3;
  rA: number;
  rB: number;
  color?: string;
  opacity?: number;
}) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const dz = b[2] - a[2];
  const full = Math.hypot(dx, dy, dz);
  if (full < rA + rB + 0.02) return null;

  const ux = dx / full;
  const uy = dy / full;
  const uz = dz / full;
  const len = full - rA - rB;
  const mid: Vec3 = [
    a[0] + ux * (rA + len / 2),
    a[1] + uy * (rA + len / 2),
    a[2] + uz * (rA + len / 2),
  ];

  const quat = new THREE.Quaternion();
  const dir = new THREE.Vector3(ux, uy, uz);
  const up = new THREE.Vector3(0, 1, 0);
  quat.setFromUnitVectors(up, dir);

  return (
    <mesh position={mid} quaternion={quat}>
      <cylinderGeometry args={[0.028, 0.028, len, 10]} />
      <meshStandardMaterial color={color} roughness={0.62} metalness={0.04} transparent opacity={opacity} />
    </mesh>
  );
}

function PhosphateGroupView({ group, opacity = 1 }: { group: (typeof RUBP_PHOSPHATES)[0]; opacity?: number }) {
  const { p, bridgeO, oxygens } = group;
  return (
    <group>
      <Atom position={p} color={MOL_COLORS.phosphorus} emissive={MOL_COLORS.phosphorus} radius={MOL_RADIUS.phosphorus} opacity={opacity} emissiveIntensity={0.18} />
      <Atom position={bridgeO} color={MOL_COLORS.oxygen} radius={MOL_RADIUS.oxygen} opacity={opacity} />
      {oxygens.map((o, i) => (
        <Atom key={i} position={o} color={MOL_COLORS.oxygen} radius={MOL_RADIUS.oxygen} opacity={opacity} />
      ))}
      <StickBond a={p} b={bridgeO} opacity={opacity} />
      {oxygens.map((o, i) => (
        <StickBond key={i} a={p} b={o} opacity={opacity} />
      ))}
    </group>
  );
}

function RubpMolecule({ opacity, couplingPulse }: { opacity: number; couplingPulse: number }) {
  if (opacity < 0.02) return null;
  const carbons = RUBP_CARBONS;
  const glow = 0.18 + couplingPulse * 0.45;

  return (
    <group>
      {carbons.map((p, i) => (
        <Atom key={`c-${i}`} position={p} color={MOL_COLORS.carbon} radius={MOL_RADIUS.carbon} opacity={opacity} />
      ))}
      {carbons.slice(0, -1).map((p, i) => (
        <StickBond key={`cb-${i}`} a={p} b={carbons[i + 1]} opacity={opacity} />
      ))}
      <Atom
        position={RUBP_CARBONYL_O}
        color={MOL_COLORS.oxygen}
        emissive={MOL_COLORS.oxygen}
        radius={MOL_RADIUS.oxygen}
        opacity={opacity}
        emissiveIntensity={glow}
      />
      <StickBond a={carbons[1]} b={RUBP_CARBONYL_O} opacity={opacity} />
      {RUBP_HYDROXYLS.map((oh, i) => (
        <group key={`oh-${i}`}>
          <Atom position={oh.o} color={MOL_COLORS.oxygen} radius={MOL_RADIUS.oxygen} opacity={opacity} />
          <Atom position={oh.h} color={MOL_COLORS.hydrogen} radius={MOL_RADIUS.hydrogen} opacity={opacity} />
          <StickBond a={carbons[i + 2]} b={oh.o} opacity={opacity} />
          <StickBond a={oh.o} b={oh.h} opacity={opacity} />
        </group>
      ))}
      {RUBP_HYDROGENS.map((h, i) => (
        <group key={`h-${i}`}>
          <Atom position={h} color={MOL_COLORS.hydrogen} radius={MOL_RADIUS.hydrogen} opacity={opacity} />
          <StickBond a={h} b={i === 0 ? carbons[0] : i === 1 ? carbons[2] : carbons[4]} opacity={opacity} />
        </group>
      ))}
      {RUBP_PHOSPHATES.map((pg, i) => (
        <group key={`pi-${i}`}>
          <PhosphateGroupView group={pg} opacity={opacity} />
          <StickBond a={pg.bridgeO} b={i === 0 ? carbons[0] : carbons[4]} opacity={opacity} />
        </group>
      ))}
      {couplingPulse > 0.05 && (
        <mesh position={C2_ACCEPTOR}>
          <ringGeometry args={[0.22, 0.34 + couplingPulse * 0.2, 32]} />
          <meshBasicMaterial color="#86efac" transparent opacity={couplingPulse * 0.35} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      )}
      <Html center position={[0, -1.05, 0]} distanceFactor={9}>
        <span className="rounded bg-black/55 px-1.5 py-0.5 text-[10px] font-bold text-white" style={{ opacity }}>
          RuBP
        </span>
      </Html>
    </group>
  );
}

function Co2Molecule({
  position,
  opacity = 1,
  scale = 1,
  showLabel = true,
  rotation = 0,
}: {
  position: Vec3;
  opacity?: number;
  scale?: number;
  showLabel?: boolean;
  rotation?: number;
}) {
  const c: Vec3 = position;
  const o1: Vec3 = [position[0] - 0.34 * scale, position[1] + 0.06 * scale, position[2]];
  const o2: Vec3 = [position[0] + 0.34 * scale, position[1] + 0.06 * scale, position[2]];

  return (
    <group rotation={[0, rotation, 0.35]} scale={scale}>
      <Atom position={c} color={MOL_COLORS.carbon} radius={MOL_RADIUS.carbon} opacity={opacity} />
      <Atom position={o1} color={MOL_COLORS.oxygen} radius={MOL_RADIUS.oxygen} opacity={opacity} />
      <Atom position={o2} color={MOL_COLORS.oxygen} radius={MOL_RADIUS.oxygen} opacity={opacity} />
      <StickBond a={c} b={o1} opacity={opacity} />
      <StickBond a={c} b={o2} opacity={opacity} />
      {showLabel && opacity > 0.35 && (
        <Html center position={[position[0], position[1] - 0.48, position[2]]} distanceFactor={9}>
          <span className="rounded bg-black/55 px-1.5 py-0.5 text-[10px] font-bold text-slate-100" style={{ opacity }}>
            CO₂
          </span>
        </Html>
      )}
    </group>
  );
}

function RubiscoEnzyme({ opacity, coupling }: { opacity: number; coupling: number }) {
  if (opacity < 0.02) return null;
  const siteGlow = 0.15 + coupling * 0.35;

  return (
    <group position={[0, 0.08, -0.55]}>
      {/* Large lobe */}
      <mesh position={[-0.55, 0.12, 0]} scale={[1.15, 0.72, 0.85]}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshPhysicalMaterial
          color="#166534"
          emissive="#22c55e"
          emissiveIntensity={0.12 * opacity}
          transparent
          opacity={0.22 * opacity}
          roughness={0.35}
          metalness={0.05}
          transmission={0.35}
          thickness={0.8}
          depthWrite={false}
        />
      </mesh>
      {/* Small lobe */}
      <mesh position={[0.62, 0.08, 0.12]} scale={[0.88, 0.58, 0.72]}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshPhysicalMaterial
          color="#14532d"
          emissive="#4ade80"
          emissiveIntensity={0.1 * opacity}
          transparent
          opacity={0.2 * opacity}
          roughness={0.38}
          metalness={0.05}
          transmission={0.32}
          thickness={0.7}
          depthWrite={false}
        />
      </mesh>
      {/* Active-site cavity */}
      <mesh position={[0, 0.18, 0.35]}>
        <sphereGeometry args={[0.72, 24, 24]} />
        <meshBasicMaterial color="#4ade80" transparent opacity={0.06 + siteGlow * 0.12} depthWrite={false} />
      </mesh>
    </group>
  );
}

function SixCarbonIntermediate({
  morph,
  unstable,
  splitBurst,
}: {
  morph: number;
  unstable: number;
  splitBurst: number;
}) {
  const carbons = useMemo(() => morphToSixCarbon(morph), [morph]);
  const opacity = Math.min(1, morph * 1.1) * Math.max(0, 1 - splitBurst * 1.05);
  const glow = 0.2 + unstable * 0.35;

  if (opacity < 0.03) return null;

  return (
    <group>
      {carbons.map((p, i) => (
        <Atom
          key={i}
          position={p}
          color={i === 2 ? "#292524" : MOL_COLORS.carbon}
          emissive={i === 2 ? "#fde047" : "#000000"}
          radius={i === 2 ? MOL_RADIUS.carbon * 1.05 : MOL_RADIUS.carbon}
          opacity={opacity}
          emissiveIntensity={i === 2 ? glow : 0.1}
        />
      ))}
      {carbons.slice(0, -1).map((p, i) => (
        <StickBond key={`6b-${i}`} a={p} b={carbons[i + 1]} opacity={opacity} />
      ))}
      {/* Retain phosphate caps during early intermediate */}
      {morph < 0.92 && (
        <>
          <PhosphateGroupView group={RUBP_PHOSPHATES[0]} opacity={opacity * (1 - morph * 0.5)} />
          <StickBond a={RUBP_PHOSPHATES[0].bridgeO} b={carbons[0]} opacity={opacity} />
          <PhosphateGroupView group={RUBP_PHOSPHATES[1]} opacity={opacity * (1 - morph * 0.5)} />
          <StickBond a={RUBP_PHOSPHATES[1].bridgeO} b={carbons[5]} opacity={opacity} />
        </>
      )}
      <mesh position={carbons[2]}>
        <sphereGeometry args={[0.38 + unstable * 0.12, 20, 20]} />
        <meshBasicMaterial color="#bbf7d0" transparent opacity={unstable * 0.14 * opacity} depthWrite={false} />
      </mesh>
      {opacity > 0.2 && splitBurst < 0.35 && (
        <Html center position={[0, -0.95, 0]} distanceFactor={9}>
          <span className="rounded bg-amber-950/75 px-1.5 py-0.5 text-[9px] font-semibold text-amber-100" style={{ opacity }}>
            6C intermediate
          </span>
        </Html>
      )}
    </group>
  );
}

function CouplingEffects({
  co2Pos,
  attach,
  co2Approach,
  co2Dock,
  couplingPulse,
  mergeFlash,
}: {
  co2Pos: Vec3;
  attach: number;
  co2Approach: number;
  co2Dock: number;
  couplingPulse: number;
  mergeFlash: number;
}) {
  const trailPoints = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 14; i++) {
      const p = co2ApproachPoint(i / 14);
      pts.push(new THREE.Vector3(p[0], p[1], p[2]));
    }
    return pts;
  }, []);

  const showTrail = co2Approach > 0.05 && co2Approach < 1 && attach < 0.15;

  return (
    <group>
      {showTrail && (
        <Line
          points={trailPoints}
          color="#86efac"
          lineWidth={1.2}
          transparent
          opacity={0.35 * (1 - co2Dock)}
          dashed
          dashSize={0.12}
          gapSize={0.08}
        />
      )}
      {(couplingPulse > 0.08 || attach > 0.05) && attach < 0.85 && (
        <Line
          points={[new THREE.Vector3(...co2Pos), new THREE.Vector3(...C2_ACCEPTOR)]}
          color="#fde047"
          lineWidth={1.5}
          transparent
          opacity={0.25 + couplingPulse * 0.45}
        />
      )}
      {mergeFlash > 0.05 && (
        <>
          <mesh position={SIX_CARBON_LAYOUT[2]} scale={0.6 + mergeFlash * 2.2}>
            <sphereGeometry args={[0.35, 24, 24]} />
            <meshBasicMaterial color="#bbf7d0" transparent opacity={mergeFlash * 0.45} depthWrite={false} />
          </mesh>
          <mesh position={SIX_CARBON_LAYOUT[2]} rotation={[Math.PI / 2, 0, 0]} scale={1 + mergeFlash * 2.5}>
            <ringGeometry args={[0.2, 0.28, 32]} />
            <meshBasicMaterial color="#86efac" transparent opacity={mergeFlash * 0.55} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        </>
      )}
    </group>
  );
}

const PGA_RADIUS = {
  carbon: 0.165,
  oxygen: 0.14,
  hydrogen: 0.085,
  phosphorus: 0.2,
} as const;

function PgaPhosphateGroup({ group, opacity = 1 }: { group: (typeof RUBP_PHOSPHATES)[0]; opacity?: number }) {
  const { p, bridgeO, oxygens } = group;
  const rP = PGA_RADIUS.phosphorus;
  const rO = PGA_RADIUS.oxygen;
  return (
    <group>
      <Atom position={p} color={MOL_COLORS.phosphorus} emissive={MOL_COLORS.phosphorus} radius={rP} opacity={opacity} emissiveIntensity={0.28} />
      <Atom position={bridgeO} color={MOL_COLORS.oxygen} radius={rO} opacity={opacity} />
      {oxygens.map((o, i) => (
        <Atom key={i} position={o} color={MOL_COLORS.oxygen} radius={rO} opacity={opacity} />
      ))}
      <TrimmedBond a={p} b={bridgeO} rA={rP} rB={rO} opacity={opacity} />
      {oxygens.map((o, i) => (
        <TrimmedBond key={i} a={p} b={o} rA={rP} rB={rO} opacity={opacity} />
      ))}
    </group>
  );
}

function PgaProduct({ side, appear }: { side: "left" | "right"; appear: number }) {
  const mol = PGA_STRUCTURES[side];
  const burst = useMemo(() => pgaBurstOffset(side, appear), [side, appear]);
  const visible = Math.min(1, appear);
  const scale = 0.86 + visible * 0.14;
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const rippleRef = useRef<THREE.Mesh>(null);
  const piGlowRef = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const phase = side === "left" ? 0 : Math.PI;

  const backbonePoints = useMemo(
    () => mol.carbons.map((p) => new THREE.Vector3(...p)),
    [mol.carbons]
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const pulse = 0.5 + Math.sin(t * 1.8 + phase) * 0.5;
    const slow = 0.5 + Math.sin(t * 0.9 + phase) * 0.5;

    if (ringARef.current) {
      ringARef.current.rotation.x = Math.PI / 2 + 0.35;
      ringARef.current.rotation.z = t * 0.35 + phase;
      const mat = ringARef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = (0.06 + pulse * 0.1) * visible;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.x = Math.PI / 2 - 0.5;
      ringBRef.current.rotation.z = -t * 0.28 + phase;
      const mat = ringBRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = (0.05 + slow * 0.08) * visible;
    }
    if (rippleRef.current) {
      const cycle = ((t * 0.38 + phase * 0.15) % 1 + 1) % 1;
      rippleRef.current.scale.setScalar(0.35 + cycle * 1.45);
      const mat = rippleRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - cycle) * (1 - cycle) * 0.28 * visible;
    }
    if (piGlowRef.current) {
      piGlowRef.current.scale.setScalar(0.85 + pulse * 0.25);
      const mat = piGlowRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = (0.05 + pulse * 0.09) * visible;
    }
    if (lightRef.current) {
      lightRef.current.intensity = (0.06 + pulse * 0.14) * visible;
    }
  });

  if (visible < 0.03) return null;

  const { carbons, carbonylO, carboxylOh, hydroxyl, phosphate, labelAnchor } = mol;
  const center = carbons[1];

  return (
    <group position={burst} scale={scale}>
      <Line
        points={backbonePoints}
        color="#d946ef"
        lineWidth={1.4}
        transparent
        opacity={0.12 + visible * 0.18}
        depthWrite={false}
      />

      <mesh ref={ringARef} position={center}>
        <ringGeometry args={[0.44, 0.455, 48]} />
        <meshBasicMaterial color="#e879f9" transparent opacity={0.1} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>

      <mesh ref={ringBRef} position={center}>
        <ringGeometry args={[0.52, 0.532, 48]} />
        <meshBasicMaterial color="#c084fc" transparent opacity={0.08} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>

      <mesh ref={rippleRef} position={phosphate.p} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.18, 0.22, 40]} />
        <meshBasicMaterial color="#fbbf24" transparent opacity={0.2} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>

      <Sparkles
        count={8}
        position={phosphate.p}
        scale={0.55}
        size={1.4}
        speed={0.12}
        opacity={0.28 * visible}
        color="#fcd34d"
      />

      <mesh ref={piGlowRef} position={phosphate.p}>
        <sphereGeometry args={[0.3, 20, 20]} />
        <meshBasicMaterial color="#fb923c" transparent opacity={0.07} depthWrite={false} />
      </mesh>

      <pointLight ref={lightRef} position={phosphate.p} intensity={0.1 * visible} distance={1.05} color="#fbbf24" decay={2} />

      {carbons.map((p, i) => (
        <Atom key={`c-${i}`} position={p} color="#78716c" radius={PGA_RADIUS.carbon} opacity={1} emissiveIntensity={0.06} />
      ))}

      <TrimmedBond a={carbons[0]} b={carbons[1]} rA={PGA_RADIUS.carbon} rB={PGA_RADIUS.carbon} opacity={1} />
      <TrimmedBond a={carbons[1]} b={carbons[2]} rA={PGA_RADIUS.carbon} rB={PGA_RADIUS.carbon} opacity={1} />

      <Atom position={carbonylO} color={MOL_COLORS.oxygen} emissive="#ef4444" radius={PGA_RADIUS.oxygen} opacity={1} emissiveIntensity={0.18} />
      <TrimmedBond a={carbons[0]} b={carbonylO} rA={PGA_RADIUS.carbon} rB={PGA_RADIUS.oxygen} opacity={1} />

      <Atom position={carboxylOh.o} color={MOL_COLORS.oxygen} radius={PGA_RADIUS.oxygen} opacity={1} />
      <Atom position={carboxylOh.h} color={MOL_COLORS.hydrogen} radius={PGA_RADIUS.hydrogen} opacity={1} />
      <TrimmedBond a={carbons[0]} b={carboxylOh.o} rA={PGA_RADIUS.carbon} rB={PGA_RADIUS.oxygen} opacity={1} />
      <TrimmedBond a={carboxylOh.o} b={carboxylOh.h} rA={PGA_RADIUS.oxygen} rB={PGA_RADIUS.hydrogen} opacity={1} />

      <Atom position={hydroxyl.o} color={MOL_COLORS.oxygen} radius={PGA_RADIUS.oxygen} opacity={1} />
      <Atom position={hydroxyl.h} color={MOL_COLORS.hydrogen} radius={PGA_RADIUS.hydrogen} opacity={1} />
      <TrimmedBond a={carbons[1]} b={hydroxyl.o} rA={PGA_RADIUS.carbon} rB={PGA_RADIUS.oxygen} opacity={1} />
      <TrimmedBond a={hydroxyl.o} b={hydroxyl.h} rA={PGA_RADIUS.oxygen} rB={PGA_RADIUS.hydrogen} opacity={1} />

      <TrimmedBond a={carbons[2]} b={phosphate.bridgeO} rA={PGA_RADIUS.carbon} rB={PGA_RADIUS.oxygen} opacity={1} />
      <PgaPhosphateGroup group={phosphate} opacity={1} />

      {visible > 0.4 && (
        <Html center position={labelAnchor} distanceFactor={9} zIndexRange={[40, 0]}>
          <span
            className="pointer-events-none whitespace-nowrap rounded border border-fuchsia-400/30 bg-[#3b0764]/92 px-2 py-0.5 text-[10px] font-bold text-fuchsia-100 shadow-[0_0_10px_rgba(192,132,252,0.35)]"
            style={{ opacity: visible }}
          >
            3-PGA
          </span>
        </Html>
      )}
    </group>
  );
}

function StromaEnvironment() {
  return (
    <>
      <color attach="background" args={["#061910"]} />
      <fog attach="fog" args={["#061910", 8, 22]} />
      <ambientLight intensity={0.58} color="#ffffff" />
      <directionalLight position={[4, 6, 5]} intensity={1.1} color="#ffffff" />
      <directionalLight position={[-4, 2, -3]} intensity={0.42} color="#e2e8f0" />
      <pointLight position={[0, 0.8, 3.5]} intensity={0.28} color="#bbf7d0" />
      {/* Soft focal glow — matches final 3-PGA frame backdrop */}
      {[0, 0.35, -0.25].map((x, i) => (
        <mesh key={i} position={[x, 0.15, -2.2]} scale={2.4 + i * 0.35}>
          <circleGeometry args={[1, 48]} />
          <meshBasicMaterial color="#166534" transparent opacity={0.07 - i * 0.015} depthWrite={false} />
        </mesh>
      ))}
      <Sparkles count={32} scale={10} size={1} speed={0.18} opacity={0.22} color="#86efac" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.35, 0]}>
        <circleGeometry args={[8, 48]} />
        <meshStandardMaterial color="#0a2e1f" emissive="#14532d" emissiveIntensity={0.12} roughness={0.92} />
      </mesh>
    </>
  );
}

export interface CalvinFixationSceneProps {
  sequenceMs: number;
  phase: CalvinPhase;
}

export default function CalvinFixationScene({ sequenceMs }: CalvinFixationSceneProps) {
  const p = calvinFixationProgress(sequenceMs);

  return (
    <>
      <StromaEnvironment />
      <group position={RUBP_DISPLAY.position} rotation={RUBP_DISPLAY.rotation}>
        <group scale={RUBP_DISPLAY.scale}>
          <RubiscoEnzyme opacity={p.rubiscoOpacity} coupling={p.couplingPulse} />

          <RubpMolecule opacity={p.rubpOpacity} couplingPulse={p.couplingPulse} />

          {p.showIntermediate && (
            <SixCarbonIntermediate
              morph={p.intermediateMorph}
              unstable={p.unstable}
              splitBurst={p.pgaSplit}
            />
          )}

          {p.co2Visible && (
            <Co2Molecule
              position={p.co2Pos}
              opacity={p.co2Opacity}
              scale={p.co2Scale}
              showLabel={p.attach < 0.45}
              rotation={p.co2Dock * 0.4}
            />
          )}

          {p.couplingPulse > 0.02 || p.mergeFlash > 0.02 ? (
            <CouplingEffects
              co2Pos={p.co2Pos}
              attach={p.attach}
              co2Approach={p.co2Approach}
              co2Dock={p.co2Dock}
              couplingPulse={p.couplingPulse}
              mergeFlash={p.mergeFlash}
            />
          ) : null}

          {p.showPga && (
            <>
              <PgaProduct side="left" appear={p.split} />
              <PgaProduct side="right" appear={p.split} />
            </>
          )}
        </group>
      </group>
    </>
  );
}
