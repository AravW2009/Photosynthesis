"use client";

import { useMemo, useRef } from "react";
import { Html, Line, Sparkles } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  G3P_STRUCTURES,
  CO2_INPUT,
  G3P_CLUSTER,
  G3P_EXIT_DEST,
  REDUCTION_CAMERA,
  REDUCTION_DISPLAY,
  calvinReductionProgress,
  carrierPathPoint,
  co2InputOpacity,
  exitG3pPosition,
  exitPathPoints,
  g3pClusterReveal,
  lerpG3pFromPga,
  outcomeCameraOffset,
  reductionCarrierSites,
  reductionCarrierAttachPoint,
} from "@/lib/calvinReduction3d";
import { MOL_COLORS, PGA_STRUCTURES, type PhosphateGroup, type Vec3 } from "@/lib/calvinFixation3d";
import { Atom, PGA_RADIUS, StromaEnvironment, TrimmedBond } from "@/components/calvin/molecularPrimitives";
import { CalvinStageSign } from "@/components/calvin/CalvinStageSign";

function PhosphateGroupView({ group, opacity = 1 }: { group: PhosphateGroup; opacity?: number }) {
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

function ReducedMolecule({
  side,
  morph,
  pulse,
  label,
}: {
  side: "left" | "right";
  morph: number;
  pulse: number;
  label: string;
}) {
  const pga = PGA_STRUCTURES[side];
  const g3p = G3P_STRUCTURES[side];
  const mol = useMemo(() => lerpG3pFromPga(pga, g3p, morph), [pga, g3p, morph]);
  const center = mol.carbons[1];
  const glowRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!glowRef.current) return;
    const t = state.clock.elapsedTime;
    const beat = 0.5 + Math.sin(t * 2 + (side === "left" ? 0 : Math.PI)) * 0.5;
    const mat = glowRef.current.material as THREE.MeshBasicMaterial;
    mat.opacity = (0.04 + beat * pulse * 0.08 + morph * 0.1) * (0.5 + pulse * 0.5);
    glowRef.current.scale.setScalar(0.85 + beat * 0.12 + morph * 0.15);
  });

  return (
    <group>
      <mesh ref={glowRef} position={center}>
        <sphereGeometry args={[0.75, 24, 24]} />
        <meshBasicMaterial color={morph > 0.5 ? "#c084fc" : "#a78bfa"} transparent opacity={0.06} depthWrite={false} />
      </mesh>

      {mol.carbons.map((p, i) => (
        <Atom
          key={`c-${i}`}
          position={p}
          color={morph > 0.45 ? "#8b5cf6" : "#78716c"}
          emissive={morph > 0.45 ? "#c4b5fd" : "#000000"}
          radius={PGA_RADIUS.carbon}
          emissiveIntensity={morph * 0.35 + 0.06}
        />
      ))}

      <TrimmedBond a={mol.carbons[0]} b={mol.carbons[1]} rA={PGA_RADIUS.carbon} rB={PGA_RADIUS.carbon} />
      <TrimmedBond a={mol.carbons[1]} b={mol.carbons[2]} rA={PGA_RADIUS.carbon} rB={PGA_RADIUS.carbon} />

      <Atom position={mol.carbonylO} color={MOL_COLORS.oxygen} emissive="#ef4444" radius={PGA_RADIUS.oxygen} emissiveIntensity={0.18} />
      <TrimmedBond a={mol.carbons[0]} b={mol.carbonylO} rA={PGA_RADIUS.carbon} rB={PGA_RADIUS.oxygen} />

      {mol.carboxylFade > 0.05 && (
        <>
          <Atom position={mol.carboxylOh.o} color={MOL_COLORS.oxygen} radius={PGA_RADIUS.oxygen} opacity={mol.carboxylFade} />
          <Atom position={mol.carboxylOh.h} color={MOL_COLORS.hydrogen} radius={PGA_RADIUS.hydrogen} opacity={mol.carboxylFade} />
          <TrimmedBond a={mol.carbons[0]} b={mol.carboxylOh.o} rA={PGA_RADIUS.carbon} rB={PGA_RADIUS.oxygen} opacity={mol.carboxylFade} />
          <TrimmedBond a={mol.carboxylOh.o} b={mol.carboxylOh.h} rA={PGA_RADIUS.oxygen} rB={PGA_RADIUS.hydrogen} opacity={mol.carboxylFade} />
        </>
      )}

      {morph > 0.08 && (
        <>
          <Atom position={mol.aldehydeH} color={MOL_COLORS.hydrogen} radius={PGA_RADIUS.hydrogen} opacity={morph} />
          <TrimmedBond a={mol.carbons[0]} b={mol.aldehydeH} rA={PGA_RADIUS.carbon} rB={PGA_RADIUS.hydrogen} opacity={morph} />
        </>
      )}

      <Atom position={mol.hydroxyl.o} color={MOL_COLORS.oxygen} radius={PGA_RADIUS.oxygen} />
      <Atom position={mol.hydroxyl.h} color={MOL_COLORS.hydrogen} radius={PGA_RADIUS.hydrogen} />
      <TrimmedBond a={mol.carbons[1]} b={mol.hydroxyl.o} rA={PGA_RADIUS.carbon} rB={PGA_RADIUS.oxygen} />
      <TrimmedBond a={mol.hydroxyl.o} b={mol.hydroxyl.h} rA={PGA_RADIUS.oxygen} rB={PGA_RADIUS.hydrogen} />

      <TrimmedBond a={mol.carbons[2]} b={mol.phosphate.bridgeO} rA={PGA_RADIUS.carbon} rB={PGA_RADIUS.oxygen} />
      <PhosphateGroupView group={mol.phosphate} />

      {morph > 0.55 && (
        <Sparkles count={6} position={center} scale={0.5} size={1.2} speed={0.1} opacity={0.35 * morph} color="#e9d5ff" />
      )}

      <Html center position={[pga.labelAnchor[0], pga.labelAnchor[1], 0]} distanceFactor={9} zIndexRange={[40, 0]}>
        <span className="pointer-events-none whitespace-nowrap rounded border border-fuchsia-400/30 bg-[#3b0764]/92 px-2 py-0.5 text-[10px] font-bold text-fuchsia-100">
          {label}
        </span>
      </Html>
    </group>
  );
}

function EnergyCarrier({
  position,
  kind,
  opacity,
  labelOffset = [0, -0.28, 0] as Vec3,
}: {
  position: Vec3;
  kind: "atp" | "nadph" | "adp" | "nadp";
  opacity: number;
  labelOffset?: Vec3;
}) {
  if (opacity < 0.03) return null;

  const isAtp = kind === "atp" || kind === "adp";
  const core = isAtp ? "#fde047" : kind === "nadph" ? "#22d3ee" : "#94a3b8";
  const emissive = isAtp ? "#fef08a" : kind === "nadph" ? "#67e8f9" : "#cbd5e1";
  const label = kind === "atp" ? "ATP" : kind === "nadph" ? "NADPH" : kind === "adp" ? "ADP" : "NADP⁺";

  return (
    <group position={position}>
      <mesh>
        <sphereGeometry args={[0.14, 20, 20]} />
        <meshStandardMaterial color={core} emissive={emissive} emissiveIntensity={0.55} transparent opacity={opacity} />
      </mesh>
      {kind === "nadph" &&
        [-0.12, 0.1, 0.08].map((x, i) => (
          <mesh key={i} position={[x, (i - 1) * 0.08, 0.06]}>
            <sphereGeometry args={[0.035, 10, 10]} />
            <meshBasicMaterial color="#a5f3fc" transparent opacity={opacity * 0.9} />
          </mesh>
        ))}
      {isAtp && (
        <mesh position={[0, 0.1, 0]}>
          <sphereGeometry args={[0.06, 12, 12]} />
          <meshStandardMaterial color="#fbbf24" emissive="#fcd34d" emissiveIntensity={0.4} transparent opacity={opacity} />
        </mesh>
      )}
      <Html center position={labelOffset} distanceFactor={10}>
        <span
          className="pointer-events-none rounded bg-black/70 px-1 py-px text-[8px] font-bold"
          style={{ color: isAtp ? "#fef08a" : kind === "nadph" ? "#a5f3fc" : "#e2e8f0", opacity }}
        >
          {label}
        </span>
      </Html>
    </group>
  );
}

function CarrierTether({
  carrier,
  target,
  color,
  opacity,
}: {
  carrier: Vec3;
  target: Vec3;
  color: string;
  opacity: number;
}) {
  const points = useMemo(
    () => [new THREE.Vector3(...carrier), new THREE.Vector3(...target)],
    [carrier, target]
  );
  if (opacity < 0.05) return null;

  return (
    <>
      <Line points={points} color={color} lineWidth={1.4} transparent opacity={opacity * 0.65} />
      <Line
        points={points}
        color={color}
        lineWidth={2.2}
        transparent
        opacity={opacity * 0.2}
        dashed
        dashSize={0.06}
        gapSize={0.05}
      />
      <mesh position={target}>
        <sphereGeometry args={[0.055, 12, 12]} />
        <meshBasicMaterial color={color} transparent opacity={opacity * 0.85} depthWrite={false} />
      </mesh>
    </>
  );
}

function ReactionBurst({ center, t }: { center: Vec3; t: number }) {
  if (t <= 0 || t >= 1) return null;
  const scale = 0.5 + t * 2.2;
  const opacity = (1 - t) * 0.7;
  return (
    <group position={center}>
      <mesh scale={scale}>
        <sphereGeometry args={[0.35, 24, 24]} />
        <meshBasicMaterial color="#e9d5ff" transparent opacity={opacity * 0.35} depthWrite={false} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} scale={scale * 1.1}>
        <ringGeometry args={[0.22, 0.28, 32]} />
        <meshBasicMaterial color="#c084fc" transparent opacity={opacity} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function ApproachTrail({ side, kind, progress }: { side: "left" | "right"; kind: "atp" | "nadph"; progress: number }) {
  const points = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      const p = carrierPathPoint(side, kind, (i / steps) * Math.min(1, progress + 0.05));
      pts.push(new THREE.Vector3(...p));
    }
    return pts;
  }, [side, kind, progress]);

  if (progress < 0.04) return null;

  return (
    <Line
      points={points}
      color={kind === "atp" ? "#fde047" : "#67e8f9"}
      lineWidth={1}
      transparent
      opacity={0.22 + progress * 0.25}
      dashed
      dashSize={0.1}
      gapSize={0.07}
    />
  );
}

function ReducingSite({ side, ms, fade }: { side: "left" | "right"; ms: number; fade: number }) {
  const p = calvinReductionProgress(ms);
  const sites = reductionCarrierSites(side);
  const center: Vec3 = side === "left" ? [-1.25, 0.32, 0] : [1.25, 0.32, 0];
  const atpLabelOffset: Vec3 = side === "left" ? [-0.12, 0.18, 0.06] : [0.12, 0.18, 0.06];
  const nadphLabelOffset: Vec3 = side === "left" ? [-0.1, -0.16, 0.05] : [0.1, -0.16, 0.05];

  const atpTravelPos = carrierPathPoint(side, "atp", p.atp);
  const nadphTravelPos = carrierPathPoint(side, "nadph", p.nadph);
  const atpAttachPos = reductionCarrierAttachPoint(side, "atp");
  const nadphAttachPos = reductionCarrierAttachPoint(side, "nadph");
  const adpPos = carrierPathPoint(side, "adp", p.byprod);
  const nadpPos = carrierPathPoint(side, "nadp", p.byprod);

  const label = p.g3pMorph < 0.45 ? "3-PGA" : "G3P";
  const scale = 0.88 + p.intro * 0.12;
  const siteOpacity = 1 - fade;
  const dockOpacity = 0.92 * (1 - p.byprod * 4) * siteOpacity;

  if (siteOpacity < 0.03) return null;

  return (
    <group scale={scale}>
      {siteOpacity > 0.08 && (
        <>
          <ApproachTrail side={side} kind="atp" progress={p.atp} />
          <ApproachTrail side={side} kind="nadph" progress={p.nadph} />
        </>
      )}

      {siteOpacity > 0.08 && (
        <>
          <ReducedMolecule side={side} morph={p.g3pMorph} pulse={p.sitePulse} label={label} />
          <ReactionBurst center={center} t={p.react} />
        </>
      )}

      {p.showAtpTravel && (
        <EnergyCarrier position={atpTravelPos} kind="atp" opacity={(1 - p.byprod) * siteOpacity} labelOffset={atpLabelOffset} />
      )}
      {p.showAtpDocked && (
        <>
          <CarrierTether carrier={atpAttachPos} target={sites.atpTarget} color="#fde047" opacity={dockOpacity} />
          <EnergyCarrier position={atpAttachPos} kind="atp" opacity={dockOpacity} labelOffset={atpLabelOffset} />
        </>
      )}

      {p.showNadphTravel && (
        <EnergyCarrier position={nadphTravelPos} kind="nadph" opacity={(1 - p.byprod) * siteOpacity} labelOffset={nadphLabelOffset} />
      )}
      {p.showNadphDocked && (
        <>
          <CarrierTether carrier={nadphAttachPos} target={sites.nadphTarget} color="#67e8f9" opacity={dockOpacity} />
          <EnergyCarrier position={nadphAttachPos} kind="nadph" opacity={dockOpacity} labelOffset={nadphLabelOffset} />
        </>
      )}

      {p.showByproducts && (
        <>
          <EnergyCarrier position={adpPos} kind="adp" opacity={p.byprod * siteOpacity} labelOffset={atpLabelOffset} />
          <EnergyCarrier position={nadpPos} kind="nadp" opacity={p.byprod * siteOpacity} labelOffset={nadphLabelOffset} />
        </>
      )}
    </group>
  );
}

const TOKEN_CARBONS: Vec3[] = [
  [-0.14, 0.02, 0],
  [0, 0.12, 0],
  [0.14, 0.02, 0],
];
const TOKEN_PHOSPHATE: Vec3 = [0, -0.14, 0.02];

function G3pClusterToken({
  position,
  opacity,
  highlighted,
  exiting,
}: {
  position: Vec3;
  opacity: number;
  highlighted?: boolean;
  exiting?: boolean;
}) {
  const glowRef = useRef<THREE.Mesh>(null);
  const rC = PGA_RADIUS.carbon * 0.72;
  const rP = PGA_RADIUS.phosphorus * 0.78;

  useFrame((state) => {
    if (!glowRef.current || opacity < 0.05) return;
    const beat = 0.5 + Math.sin(state.clock.elapsedTime * 2.4) * 0.5;
    const mat = glowRef.current.material as THREE.MeshBasicMaterial;
    mat.opacity = (0.04 + (highlighted ? 0.08 : 0.03) * beat) * opacity;
    glowRef.current.scale.setScalar(0.42 + beat * 0.06);
  });

  if (opacity < 0.03) return null;

  const carbonColor = exiting ? "#e9d5ff" : highlighted ? "#a855f7" : "#8b5cf6";

  return (
    <group position={position}>
      <mesh ref={glowRef} position={[0, 0, 0]}>
        <sphereGeometry args={[0.32, 16, 16]} />
        <meshBasicMaterial color="#c084fc" transparent opacity={0.05} depthWrite={false} />
      </mesh>

      {TOKEN_CARBONS.map((p, i) => (
        <Atom
          key={i}
          position={p}
          color={carbonColor}
          emissive="#c4b5fd"
          radius={rC}
          opacity={opacity}
          emissiveIntensity={highlighted ? 0.35 : 0.2}
        />
      ))}
      <TrimmedBond a={TOKEN_CARBONS[0]} b={TOKEN_CARBONS[1]} rA={rC} rB={rC} opacity={opacity} />
      <TrimmedBond a={TOKEN_CARBONS[1]} b={TOKEN_CARBONS[2]} rA={rC} rB={rC} opacity={opacity} />
      <Atom position={TOKEN_PHOSPHATE} color={MOL_COLORS.phosphorus} emissive={MOL_COLORS.phosphorus} radius={rP} opacity={opacity} emissiveIntensity={0.22} />
      <TrimmedBond a={TOKEN_CARBONS[1]} b={TOKEN_PHOSPHATE} rA={rC} rB={rP} opacity={opacity} />

      {highlighted && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.28, 0.34, 32]} />
          <meshBasicMaterial color="#e9d5ff" transparent opacity={0.35 * opacity} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}

function Co2InputMolecule({ position, opacity }: { position: Vec3; opacity: number }) {
  if (opacity < 0.03) return null;
  const c = position;
  const o1: Vec3 = [position[0] - 0.12, position[1] + 0.02, position[2]];
  const o2: Vec3 = [position[0] + 0.12, position[1] + 0.02, position[2]];

  return (
    <group>
      <Atom position={c} color={MOL_COLORS.carbon} radius={0.1} opacity={opacity} />
      <Atom position={o1} color={MOL_COLORS.oxygen} radius={0.085} opacity={opacity} />
      <Atom position={o2} color={MOL_COLORS.oxygen} radius={0.085} opacity={opacity} />
      <TrimmedBond a={c} b={o1} rA={0.1} rB={0.085} opacity={opacity} />
      <TrimmedBond a={c} b={o2} rA={0.1} rB={0.085} opacity={opacity} />
      <Html center position={[position[0], position[1] - 0.22, position[2]]} distanceFactor={12}>
        <span className="calvin-outcome-tag calvin-outcome-tag--co2" style={{ opacity }}>
          CO₂
        </span>
      </Html>
    </group>
  );
}

function G3pOutcomeSequence({ ms }: { ms: number }) {
  const p = calvinReductionProgress(ms);
  const exitPath = useMemo(() => exitPathPoints(24).map((pt) => new THREE.Vector3(...pt)), []);
  const co2Opacity = co2InputOpacity(p.scale);
  const outcomeOpacity = Math.max(p.scale, p.exit, p.remain * 0.85);

  if (!p.showOutcome || outcomeOpacity < 0.02) return null;

  const exitPos = exitG3pPosition(p.exit);

  return (
    <group>
      {CO2_INPUT.map((pos, i) => (
        <Co2InputMolecule key={`co2-${i}`} position={pos} opacity={co2Opacity * (0.85 + i * 0.05)} />
      ))}

      {G3P_CLUSTER.map((pos, i) => {
        if (i === 0) {
          const clusterOpacity = g3pClusterReveal(0, p.scale) * (1 - p.exit * 0.15);
          const exitOpacity = Math.max(clusterOpacity, p.exit, p.remain * 0.9);
          const position = p.exit > 0.02 ? exitPos : pos;
          return (
            <G3pClusterToken
              key="g3p-0"
              position={position}
              opacity={exitOpacity}
              exiting={p.exit > 0.15 || p.remain > 0.1}
              highlighted={p.remain > 0.2 && p.exit > 0.85}
            />
          );
        }

        const reveal = g3pClusterReveal(i, p.scale);
        const remainBoost = p.remain > 0.1 ? 0.15 + p.remain * 0.2 : 0;
        return (
          <G3pClusterToken
            key={`g3p-${i}`}
            position={pos}
            opacity={reveal * (0.85 + remainBoost)}
            highlighted={p.remain > 0.25}
          />
        );
      })}

      {p.showExitPhase && (
        <Line
          points={exitPath}
          color="#e9d5ff"
          lineWidth={1.1}
          transparent
          opacity={0.2 + p.exit * 0.45}
          dashed
          dashSize={0.08}
          gapSize={0.06}
        />
      )}

      {p.showScalePhase && p.scale > 0.35 && (
        <>
          <Html center position={[-1.55, 0.72, 0.1]} distanceFactor={11}>
            <div className="calvin-outcome-hud" style={{ opacity: p.scale }}>
              <p className="calvin-outcome-hud__title">After 3 turns</p>
              <p className="calvin-outcome-hud__line">3 CO₂ enter</p>
              <p className="calvin-outcome-hud__line calvin-outcome-hud__line--accent">6 G3P produced</p>
            </div>
          </Html>
          <Sparkles count={12} position={[0, 0.12, 0.05]} scale={1.8} size={1} speed={0.12} opacity={0.28 * p.scale} color="#e9d5ff" />
        </>
      )}

      {p.showExitPhase && p.exit > 0.2 && (
        <Html center position={[G3P_EXIT_DEST[0], G3P_EXIT_DEST[1] + 0.18, G3P_EXIT_DEST[2]]} distanceFactor={11}>
          <div className="calvin-outcome-hud calvin-outcome-hud--exit" style={{ opacity: p.exit }}>
            <p className="calvin-outcome-hud__line calvin-outcome-hud__line--accent">1 G3P exits</p>
            <p className="calvin-outcome-hud__sub">→ glucose, starch, cellulose</p>
          </div>
        </Html>
      )}

      {p.showRemainPhase && p.remain > 0.15 && (
        <Html center position={[0, -0.42, 0.08]} distanceFactor={11}>
          <div className="calvin-outcome-hud calvin-outcome-hud--remain" style={{ opacity: p.remain }}>
            <p className="calvin-outcome-hud__line calvin-outcome-hud__line--accent">5 G3P stay in the cycle</p>
            <p className="calvin-outcome-hud__sub">→ regenerate RuBP in Stage 3</p>
          </div>
        </Html>
      )}

      {p.remain > 0.35 && (
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.02, 0.02]}>
          <ringGeometry args={[0.52, 0.58, 48]} />
          <meshBasicMaterial color="#c084fc" transparent opacity={0.22 * p.remain} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}

function OutcomeCameraRig({ ms }: { ms: number }) {
  const { camera } = useThree();
  const baseZ = REDUCTION_CAMERA.position[2];
  const baseY = REDUCTION_CAMERA.position[1];

  useFrame(() => {
    const offset = outcomeCameraOffset(ms);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, baseZ + offset.z, 0.06);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, baseY + offset.y, 0.06);
    camera.lookAt(0, 0.08 + offset.y * 0.4, 0);
  });

  return null;
}

export default function CalvinReductionScene({ sequenceMs }: { sequenceMs: number }) {
  const p = calvinReductionProgress(sequenceMs);

  return (
    <>
      <StromaEnvironment />
      <OutcomeCameraRig ms={sequenceMs} />
      <group position={REDUCTION_DISPLAY.position} rotation={REDUCTION_DISPLAY.rotation}>
        <group scale={REDUCTION_DISPLAY.scale}>
          <ReducingSite side="left" ms={sequenceMs} fade={p.mainSiteFade} />
          <ReducingSite side="right" ms={sequenceMs} fade={p.mainSiteFade} />

          <G3pOutcomeSequence ms={sequenceMs} />

          {p.intro > 0.25 && p.mainSiteFade < 0.85 && <CalvinStageSign stage={2} title="Reduction" />}
        </group>
      </group>
    </>
  );
}
