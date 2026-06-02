"use client";

import { useMemo, useRef } from "react";
import { Html, Line, Sparkles } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  REGENERATION_DISPLAY,
  adpExitPoint,
  calvinRegenerationProgress,
  g3pWorldPosition,
  phosphorylationAtpPoint,
  regenerationAtpPoint,
  regenerationCo2Point,
  regenerationRecyclePoints,
  rubpPhosphorylationLevel,
  rubpWorldPosition,
  travelingPhosphateState,
} from "@/lib/calvinRegeneration3d";
import {
  MOL_COLORS,
  MOL_RADIUS,
  RUBP_CARBONS,
  RUBP_CARBONYL_O,
  RUBP_HYDROGENS,
  RUBP_HYDROXYLS,
  RUBP_PHOSPHATES,
  type PhosphateGroup,
  type Vec3,
} from "@/lib/calvinFixation3d";
import { G3P_STRUCTURES } from "@/lib/calvinReduction3d";
import { Atom, PGA_RADIUS, StromaEnvironment, TrimmedBond } from "@/components/calvin/molecularPrimitives";
import { CalvinStageSign } from "@/components/calvin/CalvinStageSign";

const G3P_MINI_SCALE = 0.36;
const RUBP_MINI_SCALE = 0.58;

function PhosphateGroupView({ group, opacity = 1, scale = 1 }: { group: PhosphateGroup; opacity?: number; scale?: number }) {
  const { p, bridgeO, oxygens } = group;
  const rP = PGA_RADIUS.phosphorus * scale;
  const rO = PGA_RADIUS.oxygen * scale;
  const s = (v: Vec3): Vec3 => [v[0] * scale, v[1] * scale, v[2] * scale];

  return (
    <group>
      <Atom position={s(p)} color={MOL_COLORS.phosphorus} emissive={MOL_COLORS.phosphorus} radius={rP} opacity={opacity} emissiveIntensity={0.24} />
      <Atom position={s(bridgeO)} color={MOL_COLORS.oxygen} radius={rO} opacity={opacity} />
      {oxygens.map((o, i) => (
        <Atom key={i} position={s(o)} color={MOL_COLORS.oxygen} radius={rO} opacity={opacity} />
      ))}
      <TrimmedBond a={s(p)} b={s(bridgeO)} rA={rP} rB={rO} opacity={opacity} />
      {oxygens.map((o, i) => (
        <TrimmedBond key={i} a={s(p)} b={s(o)} rA={rP} rB={rO} opacity={opacity} />
      ))}
    </group>
  );
}

function G3pMini({
  index,
  ms,
  opacity,
  pulse,
}: {
  index: number;
  ms: number;
  opacity: number;
  pulse: number;
}) {
  const side = index % 2 === 0 ? "left" : "right";
  const g3p = G3P_STRUCTURES[side];
  const position = g3pWorldPosition(index, ms);
  const glowRef = useRef<THREE.Mesh>(null);
  const rC = PGA_RADIUS.carbon * G3P_MINI_SCALE;
  const rO = PGA_RADIUS.oxygen * G3P_MINI_SCALE;
  const rH = PGA_RADIUS.hydrogen * G3P_MINI_SCALE;
  const s = (v: Vec3): Vec3 => [v[0] * G3P_MINI_SCALE, v[1] * G3P_MINI_SCALE, v[2] * G3P_MINI_SCALE];

  useFrame((state) => {
    if (!glowRef.current || opacity < 0.03) return;
    const beat = 0.5 + Math.sin(state.clock.elapsedTime * 2.2 + index) * 0.5;
    const mat = glowRef.current.material as THREE.MeshBasicMaterial;
    mat.opacity = (0.05 + beat * pulse * 0.07) * opacity;
    glowRef.current.scale.setScalar(0.55 + beat * 0.1);
  });

  if (opacity < 0.03) return null;

  return (
    <group position={position} rotation={[0, side === "right" ? Math.PI : 0, 0]}>
      <mesh ref={glowRef} position={s(g3p.carbons[1])}>
        <sphereGeometry args={[0.55, 20, 20]} />
        <meshBasicMaterial color="#a855f7" transparent opacity={0.06} depthWrite={false} />
      </mesh>

      {g3p.carbons.map((p, i) => (
        <Atom
          key={`c-${i}`}
          position={s(p)}
          color="#8b5cf6"
          emissive="#c4b5fd"
          radius={rC}
          opacity={opacity}
          emissiveIntensity={0.28}
        />
      ))}

      <TrimmedBond a={s(g3p.carbons[0])} b={s(g3p.carbons[1])} rA={rC} rB={rC} opacity={opacity} />
      <TrimmedBond a={s(g3p.carbons[1])} b={s(g3p.carbons[2])} rA={rC} rB={rC} opacity={opacity} />

      <Atom position={s(g3p.carbonylO)} color={MOL_COLORS.oxygen} emissive="#ef4444" radius={rO} opacity={opacity} emissiveIntensity={0.16} />
      <TrimmedBond a={s(g3p.carbons[0])} b={s(g3p.carbonylO)} rA={rC} rB={rO} opacity={opacity} />

      <Atom position={s(g3p.aldehydeH)} color={MOL_COLORS.hydrogen} radius={rH} opacity={opacity} />
      <TrimmedBond a={s(g3p.carbons[0])} b={s(g3p.aldehydeH)} rA={rC} rB={rH} opacity={opacity} />

      <Atom position={s(g3p.hydroxyl.o)} color={MOL_COLORS.oxygen} radius={rO} opacity={opacity} />
      <Atom position={s(g3p.hydroxyl.h)} color={MOL_COLORS.hydrogen} radius={rH} opacity={opacity} />
      <TrimmedBond a={s(g3p.carbons[1])} b={s(g3p.hydroxyl.o)} rA={rC} rB={rO} opacity={opacity} />
      <TrimmedBond a={s(g3p.hydroxyl.o)} b={s(g3p.hydroxyl.h)} rA={rO} rB={rH} opacity={opacity} />

      <TrimmedBond a={s(g3p.carbons[2])} b={s(g3p.phosphate.bridgeO)} rA={rC} rB={rO} opacity={opacity} />
      <PhosphateGroupView group={g3p.phosphate} opacity={opacity} scale={G3P_MINI_SCALE} />

      <Sparkles count={3} position={s(g3p.carbons[1])} scale={0.35} size={1} speed={0.08} opacity={0.25 * opacity} color="#e9d5ff" />

      <Html center position={[s(g3p.labelAnchor)[0], s(g3p.labelAnchor)[1] - 0.08, 0]} distanceFactor={10}>
        <span
          className="pointer-events-none whitespace-nowrap rounded border border-fuchsia-400/30 bg-[#3b0764]/90 px-1.5 py-px text-[8px] font-bold text-fuchsia-100"
          style={{ opacity }}
        >
          G3P · 3C
        </span>
      </Html>
    </group>
  );
}

function RubpMini({
  index,
  ms,
  opacity,
  pulse,
  phosC1,
  phosC5,
}: {
  index: number;
  ms: number;
  opacity: number;
  pulse: number;
  phosC1: number;
  phosC5: number;
}) {
  const position = rubpWorldPosition(index, ms);
  const glowRef = useRef<THREE.Mesh>(null);
  const s = (v: Vec3): Vec3 => [v[0] * RUBP_MINI_SCALE, v[1] * RUBP_MINI_SCALE, v[2] * RUBP_MINI_SCALE];
  const rC = MOL_RADIUS.carbon * RUBP_MINI_SCALE;
  const rO = MOL_RADIUS.oxygen * RUBP_MINI_SCALE;
  const rH = MOL_RADIUS.hydrogen * RUBP_MINI_SCALE;
  const carbons = RUBP_CARBONS;
  const isRubp = phosC1 > 0.85 && phosC5 > 0.85;

  useFrame((state) => {
    if (!glowRef.current || opacity < 0.03) return;
    const beat = 0.5 + Math.sin(state.clock.elapsedTime * 1.8 + index * 1.2) * 0.5;
    const mat = glowRef.current.material as THREE.MeshBasicMaterial;
    mat.opacity = (0.06 + beat * pulse * 0.1 + opacity * 0.08) * opacity;
    glowRef.current.scale.setScalar(0.9 + beat * 0.12);
  });

  if (opacity < 0.03) return null;

  const renderPhosphate = (pg: PhosphateGroup, attachCarbon: Vec3, level: number, key: string) => {
    if (level < 0.02) return null;
    const scaleIn = 0.25 + level * 0.75;
    const piOpacity = opacity * Math.min(1, level * 1.15);
    const glow = level > 0.85 ? 0.28 : 0.45 + Math.sin(level * Math.PI) * 0.35;

    return (
      <group key={key}>
        <group scale={scaleIn}>
          <PhosphateGroupView group={pg} opacity={piOpacity} scale={RUBP_MINI_SCALE} />
          <TrimmedBond a={s(pg.bridgeO)} b={s(attachCarbon)} rA={rO} rB={rC} opacity={piOpacity} />
        </group>
        {level > 0.2 && level < 0.95 && (
          <mesh position={s(pg.p)}>
            <sphereGeometry args={[0.22, 16, 16]} />
            <meshBasicMaterial color="#fde047" transparent opacity={glow * 0.25 * opacity} depthWrite={false} />
          </mesh>
        )}
      </group>
    );
  };

  return (
    <group position={position} rotation={[0, index === 1 ? 0.08 : index === 2 ? -0.12 : 0, 0]}>
      <mesh ref={glowRef} position={s(carbons[2])}>
        <sphereGeometry args={[0.85, 22, 22]} />
        <meshBasicMaterial color="#d8b4fe" transparent opacity={0.07} depthWrite={false} />
      </mesh>

      {carbons.map((p, i) => (
        <Atom key={`c-${i}`} position={s(p)} color="#a855f7" emissive="#e9d5ff" radius={rC} opacity={opacity} emissiveIntensity={0.32} />
      ))}

      {carbons.slice(0, -1).map((p, i) => (
        <TrimmedBond key={`cb-${i}`} a={s(p)} b={s(carbons[i + 1])} rA={rC} rB={rC} opacity={opacity} />
      ))}

      <Atom position={s(RUBP_CARBONYL_O)} color={MOL_COLORS.oxygen} emissive="#f472b6" radius={rO} opacity={opacity} emissiveIntensity={0.22} />
      <TrimmedBond a={s(carbons[1])} b={s(RUBP_CARBONYL_O)} rA={rC} rB={rO} opacity={opacity} />

      {RUBP_HYDROXYLS.map((oh, i) => (
        <group key={`oh-${i}`}>
          <Atom position={s(oh.o)} color={MOL_COLORS.oxygen} radius={rO} opacity={opacity} />
          <Atom position={s(oh.h)} color={MOL_COLORS.hydrogen} radius={rH} opacity={opacity} />
          <TrimmedBond a={s(carbons[i + 2])} b={s(oh.o)} rA={rC} rB={rO} opacity={opacity} />
          <TrimmedBond a={s(oh.o)} b={s(oh.h)} rA={rO} rB={rH} opacity={opacity} />
        </group>
      ))}

      {RUBP_HYDROGENS.map((h, i) => (
        <group key={`h-${i}`}>
          <Atom position={s(h)} color={MOL_COLORS.hydrogen} radius={rH} opacity={opacity} />
          <TrimmedBond a={s(h)} b={s(i === 0 ? carbons[0] : i === 1 ? carbons[2] : carbons[4])} rA={rH} rB={rC} opacity={opacity} />
        </group>
      ))}

      {renderPhosphate(RUBP_PHOSPHATES[0], carbons[0], phosC1, "pi-c1")}
      {renderPhosphate(RUBP_PHOSPHATES[1], carbons[4], phosC5, "pi-c5")}

      <Sparkles count={5} position={s(carbons[2])} scale={0.45} size={1.1} speed={0.1} opacity={0.35 * opacity * (isRubp ? 1 : 0.5)} color="#f5d0fe" />

      <Html center position={[0, -0.62 * RUBP_MINI_SCALE, 0]} distanceFactor={10}>
        <span
          className="pointer-events-none whitespace-nowrap rounded border border-fuchsia-300/35 bg-[#581c87]/92 px-1.5 py-px text-[8px] font-bold text-fuchsia-50"
          style={{ opacity }}
        >
          {isRubp ? "RuBP · 5C" : "Ru5P · 5C"}
        </span>
      </Html>
    </group>
  );
}

function TravelingPhosphate({ position, opacity }: { position: Vec3; opacity: number }) {
  if (opacity < 0.04) return null;
  return (
    <group position={position}>
      <Atom position={[0, 0, 0]} color={MOL_COLORS.phosphorus} emissive="#fde047" radius={0.14} opacity={opacity} emissiveIntensity={0.55} />
      <Sparkles count={4} scale={0.35} size={1.2} speed={0.2} opacity={0.5 * opacity} color="#fef08a" />
    </group>
  );
}

function PhosphorylationSite({ index, ms, phosphorylation }: { index: number; ms: number; phosphorylation: number }) {
  const levels = rubpPhosphorylationLevel(index, phosphorylation);
  const piC5 = travelingPhosphateState(index, 1, phosphorylation, ms);
  const piC1 = travelingPhosphateState(index, 0, phosphorylation, ms);

  if (phosphorylation < 0.02) return null;

  const atpOpacity = levels.c5 < 0.95 ? Math.max(0, 1 - levels.c1 * 0.5) : 0;
  const adpOpacity = levels.c1 > 0.75 ? Math.min(1, (levels.c1 - 0.75) / 0.25) : 0;

  return (
    <group>
      {atpOpacity > 0.05 && (
        <EnergyCarrier position={phosphorylationAtpPoint(index, levels.c5 < 0.5 ? levels.c5 * 2 : 0.92, ms)} opacity={atpOpacity * 0.9} />
      )}

      {piC5.active && <TravelingPhosphate position={piC5.position} opacity={0.95} />}
      {piC1.active && <TravelingPhosphate position={piC1.position} opacity={0.95} />}

      {adpOpacity > 0.05 && (
        <AdpCarrier position={adpExitPoint(index, adpOpacity, ms)} opacity={adpOpacity} />
      )}
    </group>
  );
}

function AdpCarrier({ position, opacity }: { position: Vec3; opacity: number }) {
  if (opacity < 0.03) return null;
  return (
    <group position={position}>
      <mesh>
        <sphereGeometry args={[0.11, 16, 16]} />
        <meshStandardMaterial color="#94a3b8" emissive="#cbd5e1" emissiveIntensity={0.35} transparent opacity={opacity} />
      </mesh>
      <Html center position={[0, -0.22, 0]} distanceFactor={10}>
        <span className="pointer-events-none rounded bg-black/65 px-1 py-px text-[8px] font-bold text-slate-200" style={{ opacity }}>
          ADP
        </span>
      </Html>
    </group>
  );
}

function EnergyCarrier({ position, opacity }: { position: Vec3; opacity: number }) {
  if (opacity < 0.03) return null;

  return (
    <group position={position}>
      <mesh>
        <sphereGeometry args={[0.13, 18, 18]} />
        <meshStandardMaterial color="#fde047" emissive="#fef08a" emissiveIntensity={0.55} transparent opacity={opacity} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <sphereGeometry args={[0.055, 12, 12]} />
        <meshStandardMaterial color="#fbbf24" emissive="#fcd34d" emissiveIntensity={0.42} transparent opacity={opacity} />
      </mesh>
      <Html center position={[0, -0.26, 0]} distanceFactor={10}>
        <span className="pointer-events-none rounded bg-black/70 px-1 py-px text-[8px] font-bold text-[#fef08a]" style={{ opacity }}>
          ATP
        </span>
      </Html>
    </group>
  );
}

function Co2Hint({ t, opacity }: { t: number; opacity: number }) {
  if (opacity < 0.04) return null;
  const pos = regenerationCo2Point(t);
  const c = pos;
  const o1: Vec3 = [pos[0] - 0.28, pos[1] + 0.05, pos[2]];
  const o2: Vec3 = [pos[0] + 0.28, pos[1] + 0.05, pos[2]];

  return (
    <group rotation={[0, 0, 0.25]}>
      <Atom position={c} color={MOL_COLORS.carbon} radius={0.16} opacity={opacity} />
      <Atom position={o1} color={MOL_COLORS.oxygen} radius={0.14} opacity={opacity} />
      <Atom position={o2} color={MOL_COLORS.oxygen} radius={0.14} opacity={opacity} />
      <TrimmedBond a={c} b={o1} rA={0.16} rB={0.14} opacity={opacity} />
      <TrimmedBond a={c} b={o2} rA={0.16} rB={0.14} opacity={opacity} />
      <Html center position={[pos[0], pos[1] - 0.38, pos[2]]} distanceFactor={10}>
        <span className="pointer-events-none rounded bg-black/65 px-1 py-px text-[8px] font-bold text-[#fde047]" style={{ opacity }}>
          CO₂
        </span>
      </Html>
    </group>
  );
}

function RecycleLoop({ opacity }: { opacity: number }) {
  const points = useMemo(() => regenerationRecyclePoints().map((p) => new THREE.Vector3(...p)), []);
  if (opacity < 0.05) return null;

  return (
    <Line
      points={points}
      color="#c084fc"
      lineWidth={1.2}
      transparent
      opacity={opacity * 0.55}
      dashed
      dashSize={0.12}
      gapSize={0.08}
    />
  );
}

export default function CalvinRegenerationScene({ sequenceMs }: { sequenceMs: number }) {
  const p = calvinRegenerationProgress(sequenceMs);

  return (
    <>
      <StromaEnvironment />
      <group position={REGENERATION_DISPLAY.position} rotation={REGENERATION_DISPLAY.rotation}>
        <group scale={REGENERATION_DISPLAY.scale}>
          <RecycleLoop opacity={p.recycleOpacity} />

          {Array.from({ length: 5 }, (_, i) => (
            <G3pMini key={`g3p-${i}`} index={i} ms={sequenceMs} opacity={p.g3pOpacity} pulse={p.regenPulse} />
          ))}

          {Array.from({ length: 3 }, (_, i) => {
            const phos = rubpPhosphorylationLevel(i, p.phosphorylation);
            return (
              <RubpMini
                key={`rubp-${i}`}
                index={i}
                ms={sequenceMs}
                opacity={p.rubpOpacity}
                pulse={p.regenPulse}
                phosC1={phos.c1}
                phosC5={phos.c5}
              />
            );
          })}

          {p.showPhosphorylation &&
            [0, 1, 2].map((i) => (
              <PhosphorylationSite key={`phos-site-${i}`} index={i} ms={sequenceMs} phosphorylation={p.phosphorylation} />
            ))}

          {p.atpTravel &&
            [0, 1, 2].map((i) => (
              <EnergyCarrier key={`atp-${i}`} position={regenerationAtpPoint(i, p.atp)} opacity={p.atp * (1 - p.ru5p * 0.6)} />
            ))}

          {p.showCo2 && <Co2Hint t={p.reset} opacity={p.reset} />}

          {p.intro > 0.2 && (
            <CalvinStageSign stage={3} title="Regeneration" subtitle="of RuBP" position={[0, 1.12, 0]} />
          )}

          {p.carbon > 0.08 && p.rubp < 0.35 && (
            <Html center position={[-2.05, 0.95, 0.2]} distanceFactor={11}>
              <span className="pointer-events-none rounded bg-black/55 px-2 py-0.5 text-[9px] font-semibold text-fuchsia-100" style={{ opacity: 0.45 + p.carbon * 0.55 }}>
                5 G3P = 15 total carbons
              </span>
            </Html>
          )}

          {p.atp > 0.12 && p.phosphorylation < 0.85 && (
            <Html center position={[0.15, 0.98, 0.15]} distanceFactor={11}>
              <span className="pointer-events-none rounded bg-black/55 px-2 py-0.5 text-[9px] text-fuchsia-100/90" style={{ opacity: Math.max(p.atp, p.phosphorylation) }}>
                {p.phosphorylation > 0.08 ? "Pi transferring…" : "ATP → ADP + Pi"}
              </span>
            </Html>
          )}
        </group>
      </group>
    </>
  );
}
