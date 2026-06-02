"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { ChevronDown } from "lucide-react";
import {
  ETC_ELECTRON_PATH,
  THYLAKOID_HOTSPOTS,
  isEtcCarriersActive,
  type EtcCarrierProteinId,
  type ThylakoidHotspotId,
} from "@/lib/thylakoidMembraneData";
import { enterStromaStage, goToNextStageFromPsii, openPsiStage } from "@/lib/journeyScroll";
import { layerOpacities } from "@/lib/journeyProgress";
import { progressStore } from "@/lib/progressStore";
import PSIIExcitationStage from "./PSIIExcitationStage";
import CytochromePumpModal from "./CytochromePumpModal";

function thylakoidAnimLevel(focus: number): number {
  return Math.min(1, Math.max(0, (focus - 0.22) / 0.65));
}

function LipidHead({ x, y }: { x: number; y: number }) {
  return (
    <circle
      cx={x}
      cy={y}
      r={1.1}
      fill="rgba(248, 113, 113, 0.9)"
      stroke="rgba(253, 224, 71, 0.5)"
      strokeWidth={0.15}
    />
  );
}

function MembraneBilayer() {
  const heads: { x: number; y: number }[] = [];
  for (let x = 8; x <= 152; x += 3.2) {
    heads.push({ x, y: 44 });
    heads.push({ x: x + 1.2, y: 56 });
  }
  return (
    <g className="thylakoid-membrane-bilayer">
      <rect x={4} y={38} width={152} height={24} rx={3} fill="rgba(12, 48, 38, 0.5)" />
      {heads.map((h, i) => (
        <LipidHead key={i} x={h.x} y={h.y} />
      ))}
      <path
        d="M 4 50 Q 80 46 156 50"
        fill="none"
        stroke="rgba(134, 255, 170, 0.35)"
        strokeWidth={0.4}
      />
    </g>
  );
}

function ProteinComplex({
  x,
  y,
  w,
  h,
  label,
  id,
  active,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  id: ThylakoidHotspotId | EtcCarrierProteinId;
  active: boolean;
}) {
  return (
    <g
      className={`thylakoid-protein thylakoid-protein--${id}${active ? " thylakoid-protein--active" : ""}`}
      transform={`translate(${x - w / 2} ${y - h / 2})`}
    >
      <rect
        width={w}
        height={h}
        rx={h * 0.35}
        className="thylakoid-protein-body"
      />
      <text
        x={w / 2}
        y={h / 2 + 1}
        textAnchor="middle"
        className="thylakoid-protein-label"
      >
        {label}
      </text>
    </g>
  );
}

function AnimatedElectrons({ active }: { active: number }) {
  if (active < 0.2) return null;
  return (
    <g style={{ opacity: active }} className="thylakoid-electrons">
      <path
        d={ETC_ELECTRON_PATH}
        fill="none"
        stroke="rgba(56, 189, 248, 0.25)"
        strokeWidth={0.6}
        pathLength={100}
      />
      <path
        d={ETC_ELECTRON_PATH}
        fill="none"
        stroke="rgba(125, 211, 252, 0.85)"
        strokeWidth={0.45}
        pathLength={100}
        className="thylakoid-electron-path"
      />
      {[0, 1, 2, 3, 4].map((i) => (
        <circle
          key={i}
          r={0.9}
          className="thylakoid-electron-dot"
          style={{ animationDelay: `${i * 0.55}s` }}
        >
          <animateMotion
            dur="3.2s"
            repeatCount="indefinite"
            begin={`${i * 0.55}s`}
            path={ETC_ELECTRON_PATH}
          />
        </circle>
      ))}
    </g>
  );
}

const LUMEN_PROTONS: { x: number; y: number; size?: number }[] = [
  { x: 14, y: 24, size: 0.92 },
  { x: 22, y: 17, size: 0.88 },
  { x: 30, y: 22, size: 1 },
  { x: 38, y: 15, size: 0.96 },
  { x: 46, y: 26, size: 0.9 },
  { x: 54, y: 18, size: 1.05 },
  { x: 62, y: 24, size: 0.92 },
  { x: 70, y: 16, size: 0.98 },
  { x: 78, y: 22, size: 0.95 },
  { x: 86, y: 28, size: 0.9 },
  { x: 94, y: 19, size: 1.02 },
  { x: 102, y: 25, size: 0.93 },
  { x: 110, y: 17, size: 0.97 },
  { x: 118, y: 23, size: 0.9 },
  { x: 126, y: 15, size: 0.96 },
  { x: 134, y: 21, size: 0.92 },
  { x: 142, y: 27, size: 0.88 },
  { x: 148, y: 18, size: 0.94 },
];

function FuturisticProton({
  x,
  y,
  delay,
  size = 1,
}: {
  x: number;
  y: number;
  delay: number;
  size?: number;
}) {
  const coreR = 1.65 * size;
  const bobDur = 2.6 + (delay % 3) * 0.35;
  return (
    <g className="thylakoid-proton" transform={`translate(${x} ${y})`}>
      <animateTransform
        attributeName="transform"
        type="translate"
        additive="sum"
        values={`0 0; 0 -2.4; 0 0; 0 1.8; 0 0`}
        dur={`${bobDur}s`}
        begin={`${delay}s`}
        repeatCount="indefinite"
        calcMode="spline"
        keySplines="0.45 0 0.55 1; 0.45 0 0.55 1; 0.45 0 0.55 1; 0.45 0 0.55 1"
        keyTimes="0; 0.35; 0.55; 0.85; 1"
      />
      <circle r={coreR * 2.8} className="thylakoid-proton-halo" />
      <circle r={coreR * 1.55} className="thylakoid-proton-ring" />
      <circle r={coreR} className="thylakoid-proton-core" />
      <circle r={coreR * 0.28} className="thylakoid-proton-spark" />
      <text
        y={coreR * 0.38}
        textAnchor="middle"
        className="thylakoid-proton-label"
      >
        H
        <tspan className="thylakoid-proton-charge" dy="-0.55em" dx="0.05em">
          +
        </tspan>
      </text>
    </g>
  );
}

function ProtonParticles() {
  return (
    <g className="thylakoid-protons-lumen">
      {LUMEN_PROTONS.map((p, i) => (
        <FuturisticProton
          key={i}
          x={p.x}
          y={p.y}
          size={p.size}
          delay={i * 0.22}
        />
      ))}
    </g>
  );
}

function PhotonBeams({ active }: { active: number }) {
  if (active < 0.15) return null;
  return (
    <g style={{ opacity: active }} className="thylakoid-photons" />
  );
}

const ATP_BUBBLES: { x: number; y: number; size?: number }[] = [
  { x: 26, y: 74, size: 0.95 },
  { x: 44, y: 82, size: 0.9 },
  { x: 58, y: 70, size: 1.02 },
  { x: 74, y: 86, size: 0.88 },
  { x: 92, y: 76, size: 0.98 },
  { x: 110, y: 84, size: 0.9 },
  { x: 126, y: 72, size: 1.05 },
  { x: 144, y: 80, size: 0.92 },
];

const NADPH_BUBBLES: { x: number; y: number; size?: number }[] = [
  { x: 18, y: 80, size: 0.95 },
  { x: 36, y: 70, size: 1 },
  { x: 52, y: 86, size: 0.92 },
  { x: 68, y: 76, size: 1.02 },
  { x: 84, y: 88, size: 0.88 },
  { x: 102, y: 72, size: 0.95 },
  { x: 118, y: 90, size: 0.9 },
  { x: 136, y: 76, size: 0.96 },
];

function MoleculeBobble({
  x,
  y,
  delay,
  children,
}: {
  x: number;
  y: number;
  delay: number;
  children: ReactNode;
}) {
  const bobDur = 2.8 + (delay % 4) * 0.4;
  return (
    <g className="thylakoid-energy-molecule" transform={`translate(${x} ${y})`}>
      <animateTransform
        attributeName="transform"
        type="translate"
        additive="sum"
        values="0 0; 0 -2.2; 0 0; 0 1.6; 0 0"
        dur={`${bobDur}s`}
        begin={`${delay}s`}
        repeatCount="indefinite"
        calcMode="spline"
        keySplines="0.42 0 0.58 1; 0.42 0 0.58 1; 0.42 0 0.58 1; 0.42 0 0.58 1"
        keyTimes="0; 0.35; 0.55; 0.85; 1"
      />
      {children}
    </g>
  );
}

function AtpMolecule({ x, y, delay, size = 1 }: { x: number; y: number; delay: number; size?: number }) {
  const s = size;
  return (
    <MoleculeBobble x={x} y={y} delay={delay}>
      <g className="thylakoid-molecule thylakoid-molecule--atp">
        <ellipse rx={3.2 * s} ry={2.4 * s} className="atp-mol-halo" />
        <ellipse rx={2 * s} ry={1.35 * s} className="atp-mol-core" />
        <circle cx={-2.4 * s} cy={0} r={0.65 * s} className="atp-mol-phosphate" />
        <circle cx={-1.1 * s} cy={0} r={0.65 * s} className="atp-mol-phosphate" />
        <circle cx={0.2 * s} cy={0} r={0.65 * s} className="atp-mol-phosphate" />
        <circle cx={1.4 * s} cy={0} r={0.45 * s} className="atp-mol-phosphate atp-mol-phosphate--gamma" />
      </g>
    </MoleculeBobble>
  );
}

function NadphMolecule({
  x,
  y,
  delay,
  size = 1,
}: {
  x: number;
  y: number;
  delay: number;
  size?: number;
}) {
  const s = size;
  return (
    <MoleculeBobble x={x} y={y} delay={delay}>
      <g className="thylakoid-molecule thylakoid-molecule--nadph">
        <ellipse rx={3.4 * s} ry={2.5 * s} className="nadph-mol-halo" />
        <ellipse rx={1.5 * s} ry={1.1 * s} cx={-0.8 * s} className="nadph-mol-nicotinamide" />
        <ellipse rx={1.35 * s} ry={1 * s} cx={1.1 * s} className="nadph-mol-phosphate" />
        <path
          d={`M ${-0.2 * s} 0 Q ${0.4 * s} ${-0.3 * s} ${0.7 * s} 0`}
          className="nadph-mol-bridge"
          fill="none"
        />
      </g>
    </MoleculeBobble>
  );
}

function AtpBubbles() {
  return (
    <g className="thylakoid-atp-bubbles">
      {ATP_BUBBLES.map((p, i) => (
        <AtpMolecule key={i} x={p.x} y={p.y} size={p.size} delay={i * 0.24} />
      ))}
    </g>
  );
}

function NadphBubbles() {
  return (
    <g className="thylakoid-nadph-bubbles">
      {NADPH_BUBBLES.map((p, i) => (
        <NadphMolecule key={i} x={p.x} y={p.y} size={p.size} delay={i * 0.26 + 0.1} />
      ))}
    </g>
  );
}

function AtpMoleculeMini() {
  return (
    <g className="thylakoid-molecule thylakoid-molecule--atp thylakoid-atp-spew-mol">
      <ellipse rx={2.4} ry={1.75} className="atp-mol-halo" />
      <ellipse rx={1.45} ry={0.95} className="atp-mol-core" />
      <circle cx={-1.7} cy={0} r={0.42} className="atp-mol-phosphate" />
      <circle cx={-0.78} cy={0} r={0.42} className="atp-mol-phosphate" />
      <circle cx={0.12} cy={0} r={0.42} className="atp-mol-phosphate" />
      <circle cx={0.95} cy={0} r={0.32} className="atp-mol-phosphate atp-mol-phosphate--gamma" />
    </g>
  );
}

/** Curved exit paths from F₁ head into the stroma */
const ATP_OUTFLOW_PATHS = [
  "M 128 62 C 116 68 104 76 92 82",
  "M 128 62 C 124 72 120 80 114 88",
  "M 128 62 C 132 72 136 80 142 86",
  "M 128 62 C 118 76 108 86 98 92",
  "M 128 62 C 138 76 146 86 152 90",
] as const;

function AtpFlowParticle({ path, delay }: { path: string; delay: number }) {
  return (
    <g className="thylakoid-atp-flow-particle">
      <AtpMoleculeMini />
      <animateMotion
        dur="2.4s"
        repeatCount="indefinite"
        begin={`${delay}s`}
        path={path}
        rotate="auto"
        calcMode="spline"
        keySplines="0.35 0 0.65 1; 0.35 0 0.65 1"
        keyTimes="0;0.5;1"
      />
      <animate
        attributeName="opacity"
        values="0;1;1;0.7;0"
        keyTimes="0;0.08;0.65;0.85;1"
        dur="2.4s"
        begin={`${delay}s`}
        repeatCount="indefinite"
      />
    </g>
  );
}

function AtpSpewEmission({ active }: { active: number }) {
  if (active < 0.12) return null;

  return (
    <g className="thylakoid-atp-spew" style={{ opacity: active }}>
      <circle cx={128} cy={62} r={3.2} className="thylakoid-atp-spew-flash" />
      {ATP_OUTFLOW_PATHS.map((path, i) => (
        <g key={i}>
          <path d={path} className="thylakoid-atp-flow-trail" pathLength={100} />
          {[0, 1, 2].map((j) => (
            <AtpFlowParticle key={j} path={path} delay={i * 0.38 + j * 0.8} />
          ))}
        </g>
      ))}
    </g>
  );
}

function AtpSynthase({
  active,
  animLevel,
}: {
  active: boolean;
  animLevel: number;
}) {
  const cRingCount = 10;
  const glow = active ? 1 : Math.max(0.4, animLevel * 0.9);

  return (
    <g
      className={`thylakoid-atp-synthase${active ? " thylakoid-protein--active thylakoid-atp-synthase--active" : ""}`}
      transform="translate(118 38)"
      style={{ opacity: glow }}
    >
      {/* H⁺ influx from lumen → F₀ channel */}
      <path
        d="M 10 0 L 10 8"
        className="thylakoid-h-flow thylakoid-atp-h-in"
        markerEnd="url(#arrowH)"
      />
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} r={0.5} className="thylakoid-atp-h-dot">
          <animateMotion
            dur="1.4s"
            repeatCount="indefinite"
            begin={`${i * 0.32}s`}
            path="M 10 1 L 10 15"
          />
        </circle>
      ))}

      {/* F₀ — membrane-embedded rotor ring */}
      <ellipse cx={10} cy={12} rx={10} ry={4.6} className="thylakoid-atp-f0-shell" />
      <path d="M 4.5 9 Q 10 5.5 15.5 9" className="thylakoid-atp-a-subunit" />
      <rect x={8.4} y={6} width={3.2} height={12} rx={1.2} className="thylakoid-atp-channel" />
      <g className="thylakoid-atp-c-ring">
        {Array.from({ length: cRingCount }).map((_, i) => {
          const angle = (i / cRingCount) * Math.PI * 2 - Math.PI / 2;
          const cx = 10 + Math.cos(angle) * 7.4;
          const cy = 12 + Math.sin(angle) * 2.5;
          return (
            <ellipse
              key={i}
              cx={cx}
              cy={cy}
              rx={1.2}
              ry={0.78}
              className="thylakoid-atp-c-subunit"
              transform={`rotate(${(angle * 180) / Math.PI} ${cx} ${cy})`}
            />
          );
        })}
      </g>
      <circle cx={10} cy={12} r={2.4} className="thylakoid-atp-rotor-disc" />

      {/* γ stalk through membrane */}
      <rect x={9} y={14} width={2} height={8} rx={0.5} className="thylakoid-atp-stalk" />

      {/* F₁ catalytic head — mushroom cap in stroma */}
      <g className="thylakoid-atp-f1">
        <ellipse cx={10} cy={24} rx={11} ry={3} className="thylakoid-atp-f1-base" />
        <path
          d="M 10 20 C 2 20 0 27 2.5 31 C 5 35 15 35 17.5 31 C 20 27 18 20 10 20 Z"
          className="thylakoid-atp-head"
        />
        <ellipse cx={4.8} cy={29} rx={3.5} ry={2.5} className="thylakoid-atp-f1-lobe" />
        <ellipse cx={10} cy={31} rx={3.8} ry={2.8} className="thylakoid-atp-f1-lobe thylakoid-atp-f1-lobe--center" />
        <ellipse cx={15.2} cy={29} rx={3.5} ry={2.5} className="thylakoid-atp-f1-lobe" />
        <ellipse cx={7.2} cy={24} rx={3} ry={1.4} className="thylakoid-atp-head-shine" />
      </g>
    </g>
  );
}

/** Stage 4 — light-dependent reactions on the thylakoid membrane (SVG faux-3D) */
export default function ThylakoidLightReactionStage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<ThylakoidHotspotId | null>(null);
  const [psiiOpen, setPsiiOpen] = useState(false);
  const [cytOpen, setCytOpen] = useState(false);

  const thylakoidFocus = useSyncExternalStore(
    progressStore.subscribe,
    () => progressStore.getSnapshot().thylakoidFocus,
    () => 0
  );
  const stromaFocus = useSyncExternalStore(
    progressStore.subscribe,
    () => progressStore.getSnapshot().stromaFocus,
    () => 0
  );
  const animLevel = thylakoidAnimLevel(thylakoidFocus);
  const showStromaArrow = thylakoidFocus > 0.55 && stromaFocus < 0.06;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const sync = () => {
      const z = progressStore.zoom;
      const chloro = progressStore.chloroplastFocus;
      const thyla = progressStore.thylakoidFocus;
      const stroma = progressStore.stromaFocus;
      const layers = layerOpacities(z, chloro, thyla, stroma);

      const visible = layers.thylakoid;
      root.style.opacity = String(visible >= 0.92 ? 1 : visible);
      root.style.visibility = visible > 0.01 ? "visible" : "hidden";
      root.style.pointerEvents =
        layers.thylakoid > 0.35 && stroma < 0.08 ? "auto" : "none";
      root.style.setProperty("--thylakoid-reveal", String(layers.thylakoidReveal));
      root.dataset.stromaExit = stroma > 0.06 ? "1" : "0";
      root.dataset.thylakoidSharp = thyla >= 0.58 ? "1" : "0";
    };

    sync();
    return progressStore.subscribe(sync);
  }, []);

  useEffect(() => {
    const inner = innerRef.current;
    if (!inner) return;

    const sync = () => {
      const thyla = progressStore.thylakoidFocus;
      const stroma = progressStore.stromaFocus;
      if (stroma > 0.06) {
        const pullY = (1 - thyla) * 2;
        inner.style.transform = `translate(0%, ${pullY}%) scale(${Math.max(0.62, 0.92 + thyla * 0.08)})`;
      } else {
        inner.style.transform = "none";
      }
    };

    sync();
    return progressStore.subscribe(sync);
  }, []);
  const activeHotspot = hovered;
  const etcActive = isEtcCarriersActive(hovered, cytOpen);

  const tooltip =
    psiiOpen || cytOpen || activeHotspot === "psii" || activeHotspot === "etc-carriers"
      ? null
      : THYLAKOID_HOTSPOTS.find((h) => h.id === activeHotspot);

  return (
    <div
      ref={rootRef}
      className="journey-thylakoid-layer absolute inset-0 z-[18] flex items-center justify-center px-3 pb-28 pt-16 opacity-0 sm:pb-24 sm:pt-14 md:pr-[min(32vw,520px)]"
      aria-label="Thylakoid membrane light-dependent reactions"
    >
      <div
        ref={innerRef}
        className="thylakoid-stage-inner relative mx-auto w-full max-w-[min(98vw,980px)]"
      >
        <svg
          viewBox="0 0 160 100"
          width={980}
          height={612}
          preserveAspectRatio="xMidYMid meet"
          className="thylakoid-diagram-svg block h-auto w-full"
          role="img"
        >
          <defs>
            <linearGradient id="lumenGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(254, 243, 199, 0.2)" />
              <stop offset="100%" stopColor="rgba(34, 120, 70, 0.08)" />
            </linearGradient>
            <linearGradient id="stromaGradT" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(12, 48, 38, 0.15)" />
              <stop offset="100%" stopColor="rgba(3, 15, 12, 0.4)" />
            </linearGradient>
            <marker id="arrowH" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
              <path d="M0,0 L4,2 L0,4 Z" fill="rgba(253, 224, 71, 0.8)" />
            </marker>
            <marker id="arrowE" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
              <path d="M0,0 L4,2 L0,4 Z" fill="rgba(125, 211, 252, 0.9)" />
            </marker>
            <radialGradient id="protonCoreGrad" cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#fffbeb" />
              <stop offset="40%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#f59e0b" />
            </radialGradient>
            <radialGradient id="protonHaloGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(56, 189, 248, 0.55)" />
              <stop offset="55%" stopColor="rgba(251, 191, 36, 0.2)" />
              <stop offset="100%" stopColor="rgba(56, 189, 248, 0)" />
            </radialGradient>
            <linearGradient id="protonRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(34, 211, 238, 0.9)" />
              <stop offset="50%" stopColor="rgba(253, 224, 71, 0.85)" />
              <stop offset="100%" stopColor="rgba(34, 211, 238, 0.9)" />
            </linearGradient>
            <radialGradient id="atpMolCoreGrad" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="50%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#d97706" />
            </radialGradient>
            <radialGradient id="atpMolHaloGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(251, 191, 36, 0.45)" />
              <stop offset="100%" stopColor="rgba(251, 191, 36, 0)" />
            </radialGradient>
            <radialGradient id="nadphMolCoreGrad" cx="45%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#bbf7d0" />
              <stop offset="55%" stopColor="#4ade80" />
              <stop offset="100%" stopColor="#15803d" />
            </radialGradient>
            <radialGradient id="nadphMolHaloGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(192, 132, 252, 0.35)" />
              <stop offset="45%" stopColor="rgba(74, 222, 128, 0.25)" />
              <stop offset="100%" stopColor="rgba(74, 222, 128, 0)" />
            </radialGradient>
            <linearGradient id="atpSynthF0Grad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(14, 116, 144, 0.95)" />
              <stop offset="55%" stopColor="rgba(8, 145, 178, 0.88)" />
              <stop offset="100%" stopColor="rgba(21, 94, 117, 0.92)" />
            </linearGradient>
            <linearGradient id="atpSynthF1Grad" x1="15%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stopColor="rgba(56, 189, 248, 0.95)" />
              <stop offset="45%" stopColor="rgba(14, 165, 233, 0.9)" />
              <stop offset="100%" stopColor="rgba(3, 105, 161, 0.95)" />
            </linearGradient>
            <linearGradient id="atpSynthStalkGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(125, 211, 252, 0.75)" />
              <stop offset="50%" stopColor="rgba(224, 242, 254, 0.95)" />
              <stop offset="100%" stopColor="rgba(125, 211, 252, 0.75)" />
            </linearGradient>
            <radialGradient id="atpSynthBurstGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(251, 191, 36, 0.8)" />
              <stop offset="100%" stopColor="rgba(251, 191, 36, 0)" />
            </radialGradient>
          </defs>

          <rect x={0} y={0} width={160} height={36} fill="url(#lumenGrad)" rx={2} />
          <rect x={0} y={64} width={160} height={36} fill="url(#stromaGradT)" rx={2} />


          <g className="thylakoid-membrane-group">
            <MembraneBilayer />
            <PhotonBeams active={animLevel} />

            <ProteinComplex
              x={22}
              y={48}
              w={18}
              h={14}
              label="PSII"
              id="psii"
              active={activeHotspot === "psii" || psiiOpen}
            />

            <ProteinComplex x={42} y={48} w={8} h={10} label="Pq" id="pq" active={etcActive} />
            <ProteinComplex x={54} y={48} w={12} h={12} label="Cyt b₆f" id="cyt" active={etcActive} />
            <ProteinComplex x={66} y={48} w={8} h={10} label="Pc" id="pc" active={etcActive} />
            <ProteinComplex x={82} y={48} w={16} h={14} label="PSI" id="psi" active={activeHotspot === "psi"} />

            <AnimatedElectrons active={animLevel} />

            <g
              className={`thylakoid-h-pump${etcActive ? " thylakoid-h-pump--active" : ""}`}
              style={{ opacity: Math.max(0.55, animLevel) }}
            >
              <path
                d="M 54 62 L 54 42"
                className="thylakoid-h-pump-beam"
                fill="none"
              />
              <text x={56} y={52} className="thylakoid-h-pump-label">
                H⁺ pump
              </text>
            </g>

            <ProtonParticles />


            <NadphBubbles />

            <AtpSynthase
              active={activeHotspot === "atp-synthase"}
              animLevel={animLevel}
            />

            <AtpSpewEmission active={animLevel} />

            <AtpBubbles />

            {THYLAKOID_HOTSPOTS.map((spot) => {
              const isClickable =
                spot.id === "psii" || spot.id === "etc-carriers" || spot.id === "psi";
              const openModal =
                spot.id === "psii"
                  ? () => setPsiiOpen(true)
                  : spot.id === "etc-carriers"
                    ? () => setCytOpen(true)
                    : spot.id === "psi"
                      ? () => openPsiStage()
                      : undefined;
              return (
                <rect
                  key={spot.id}
                  x={spot.x}
                  y={spot.y}
                  width={spot.w}
                  height={spot.h}
                  fill="transparent"
                  className={
                    spot.id === "psii"
                      ? "thylakoid-hotspot-hit thylakoid-hotspot-hit--psii"
                      : spot.id === "etc-carriers"
                        ? "thylakoid-hotspot-hit thylakoid-hotspot-hit--etc"
                        : "thylakoid-hotspot-hit"
                  }
                  role={isClickable ? "button" : undefined}
                  tabIndex={isClickable ? 0 : undefined}
                  aria-label={
                    spot.id === "psii"
                      ? "Open Photosystem II electron excitation view"
                      : spot.id === "etc-carriers"
                        ? "Open electron transport and proton pump animation"
                        : spot.id === "psi"
                          ? "Open Photosystem I 3D animation"
                          : undefined
                  }
                  onMouseEnter={() => setHovered(spot.id)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(spot.id)}
                  onBlur={() => setHovered(null)}
                  onClick={(e) => {
                    if (openModal) {
                      e.stopPropagation();
                      openModal();
                    }
                  }}
                  onKeyDown={(e) => {
                    if (openModal && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      openModal();
                    }
                  }}
                />
              );
            })}
          </g>
        </svg>

        {tooltip && (
          <div className="thylakoid-tooltip glass-card pointer-events-none absolute bottom-4 left-1/2 max-w-sm -translate-x-1/2 px-4 py-3 text-center md:left-auto md:right-[8%] md:translate-x-0">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300/90">
              {tooltip.label}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-emerald-50/90">
              {tooltip.tooltip}
            </p>
          </div>
        )}

        {!psiiOpen && !cytOpen && activeHotspot === "psii" && (
          <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 text-[10px] font-medium uppercase tracking-[0.16em] text-amber-200/60">
            Click PSII to explore the reaction center
          </p>
        )}
        {!psiiOpen && !cytOpen && activeHotspot === "etc-carriers" && (
          <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 text-[10px] font-medium uppercase tracking-[0.16em] text-amber-200/60">
            Click Pq, Cyt b₆f, or Pc to explore the complex
          </p>
        )}
        {!psiiOpen && !cytOpen && activeHotspot === "psi" && (
          <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 text-[10px] font-medium uppercase tracking-[0.16em] text-amber-200/60">
            Click PSI to open the P700 → NADPH animation
          </p>
        )}

        {showStromaArrow && !psiiOpen && !cytOpen && (
          <button
            type="button"
            onClick={() => enterStromaStage()}
            className="stroma-enter-arrow pointer-events-auto absolute -bottom-20 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-1 rounded-full border border-amber-400/40 bg-amber-400/12 px-4 py-2 text-[11px] font-semibold text-amber-100/95 shadow-[0_0_24px_rgba(251,191,36,0.2)] transition hover:border-amber-300/60 hover:bg-amber-400/20 sm:-bottom-24"
            aria-label="Zoom out to chloroplast and enter the stroma"
          >
            <span className="uppercase tracking-[0.14em]">Enter stroma</span>
            <ChevronDown className="h-4 w-4 animate-bounce text-amber-300" />
          </button>
        )}
      </div>

      <PSIIExcitationStage
        open={psiiOpen}
        onClose={() => setPsiiOpen(false)}
        onGoToNextStage={goToNextStageFromPsii}
      />
      <CytochromePumpModal open={cytOpen} onClose={() => setCytOpen(false)} />
    </div>
  );
}
