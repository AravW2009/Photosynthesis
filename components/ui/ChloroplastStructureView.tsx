"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import {
  CHLOROPLAST_LABELS,
  GRANA_STACKS,
  STROMA_LAMELLAE,
  stackCenter,
} from "@/lib/chloroplastStructureData";
import {
  blendFocalToCenter,
  focalZoomTransform,
  layerOpacities,
  STROMA_VICINITY_ZOOM,
  THYLAKOID_VICINITY_ZOOM,
} from "@/lib/journeyProgress";
import { FOCAL_CHLOROPLAST_TARGET } from "@/lib/microscopicLeafData";
import { DEFAULT_STROMA_TARGET, STROMA_PURPLE_MARKER } from "@/lib/stromaStage";
import { CHLOROPLAST_THYLAKOID_TARGET } from "@/lib/thylakoidMembraneData";
import { enterThylakoidStage } from "@/lib/journeyScroll";
import { progressStore } from "@/lib/progressStore";

function StructureLabel({
  x,
  y,
  anchorX,
  anchorY,
  text,
  className = "chloroplast-label",
}: {
  x: number;
  y: number;
  anchorX: number;
  anchorY: number;
  text: string;
  className?: string;
}) {
  const padX = 1.8;
  const textW = text.length * 1.05 + padX * 2;
  return (
    <g className="chloroplast-label-group">
      <line
        x1={x}
        y1={y}
        x2={anchorX}
        y2={anchorY}
        className="chloroplast-label-line"
      />
      <rect
        x={x - textW / 2}
        y={y - 2.6}
        width={textW}
        height={3.2}
        rx={1.2}
        className="chloroplast-label-bg"
      />
      <text x={x} y={y} textAnchor="middle" className={className}>
        {text}
      </text>
    </g>
  );
}

function GranaStack({
  x,
  y,
  scale,
  discCount,
  tilt,
  stackIndex,
  lightTarget,
  clickable,
  onThylakoidClick,
}: {
  x: number;
  y: number;
  scale: number;
  discCount: number;
  tilt: number;
  stackIndex: number;
  lightTarget?: boolean;
  clickable?: boolean;
  onThylakoidClick?: () => void;
}) {
  const discSpacing = 1.25 * scale;
  const rx = 4.8 * scale;
  const ry = 1.05 * scale;
  const stackMidY = -((discCount - 1) * discSpacing) / 2;

  return (
    <g
      transform={`translate(${x} ${y}) rotate(${tilt})`}
      className={`chloroplast-grana${lightTarget ? " chloroplast-grana--focus" : ""}`}
      style={{ animationDelay: `${stackIndex * 0.18}s` }}
    >
      <ellipse
        cx={0.15}
        cy={1.2}
        rx={rx + 1.4}
        ry={ry * 0.55}
        className="chloroplast-grana-shadow"
      />

      {/* Cylinder walls */}
      <path
        d={`M ${-rx + 0.1} ${0.4} L ${-rx + 0.1} ${-(discCount - 1) * discSpacing - 0.4} Q ${-rx - 0.6} ${stackMidY} ${-rx + 0.1} ${stackMidY} L ${rx + 0.1} ${-(discCount - 1) * discSpacing - 0.4} Q ${rx + 0.7} ${stackMidY} ${rx + 0.1} ${0.4}`}
        className="chloroplast-grana-wall chloroplast-grana-wall--left"
        fill="none"
      />
      <path
        d={`M ${rx + 0.1} ${0.4} L ${rx + 0.1} ${-(discCount - 1) * discSpacing - 0.4}`}
        className="chloroplast-grana-wall chloroplast-grana-wall--right"
        fill="none"
      />

      {Array.from({ length: discCount }).map((_, i) => {
        const offset = i * discSpacing;
        const jx = i % 2 === 0 ? 0.2 : -0.15;
        const cy = -offset;
        return (
          <g key={i}>
            {i > 0 && (
              <ellipse
                cx={jx}
                cy={cy + 0.22}
                rx={rx - 0.15}
                ry={ry * 0.35}
                className="chloroplast-disc-gap"
              />
            )}
            <ellipse
              cx={jx}
              cy={cy}
              rx={rx}
              ry={ry}
              className="chloroplast-thylakoid-disc"
            />
            <ellipse
              cx={jx - rx * 0.22}
              cy={cy - ry * 0.18}
              rx={rx * 0.42}
              ry={ry * 0.28}
              className="chloroplast-disc-shine"
            />
            <ellipse
              cx={jx}
              cy={cy}
              rx={rx * 0.55}
              ry={ry * 0.45}
              className="chloroplast-disc-lumen"
              fill="none"
            />
          </g>
        );
      })}
      {lightTarget && (
        <>
          <ellipse
            cx={0}
            cy={stackMidY}
            rx={rx + 2.2}
            ry={ry + 2.4}
            className="chloroplast-absorption-glow"
            fill="none"
          />
          <ellipse
            cx={0}
            cy={stackMidY}
            rx={rx + 3.2}
            ry={ry + 3.6}
            className="chloroplast-absorption-halo"
            fill="none"
          />
          {clickable && onThylakoidClick && (
            <ellipse
              cx={0}
              cy={stackMidY}
              rx={rx + 2.2}
              ry={ry + 2.8}
              fill="transparent"
              className="thylakoid-disc-hit"
              role="button"
              tabIndex={0}
              aria-label="Zoom into thylakoid membrane"
              onClick={(e) => {
                e.stopPropagation();
                onThylakoidClick();
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onThylakoidClick();
                }
              }}
            />
          )}
        </>
      )}
    </g>
  );
}

function LightBeams() {
  const beams = useMemo(
    () => [
      { x1: 38, y1: 2, x2: 48, y2: 44, delay: 0 },
      { x1: 50, y1: 0, x2: 48, y2: 46, delay: 0.15 },
      { x1: 62, y1: 3, x2: 52, y2: 45, delay: 0.3 },
      { x1: 44, y1: 1, x2: 40, y2: 52, delay: 0.45 },
      { x1: 56, y1: 1, x2: 56, y2: 48, delay: 0.6 },
    ],
    []
  );

  return (
    <g className="chloroplast-light-beams">
      {beams.map((b, i) => (
        <g key={i}>
          <line
            x1={b.x1}
            y1={b.y1}
            x2={b.x2}
            y2={b.y2}
            className="chloroplast-light-beam chloroplast-light-beam--glow"
            style={{ animationDelay: `${b.delay}s` }}
          />
          <line
            x1={b.x1}
            y1={b.y1}
            x2={b.x2}
            y2={b.y2}
            className="chloroplast-light-beam chloroplast-light-beam--core"
            style={{ animationDelay: `${b.delay}s` }}
          />
          <circle r={0.55} className="chloroplast-photon">
            <animateMotion
              dur="1.6s"
              repeatCount="indefinite"
              begin={`${b.delay}s`}
              path={`M ${b.x1} ${b.y1} L ${b.x2} ${b.y2}`}
            />
          </circle>
          <circle r={0.3} className="chloroplast-photon chloroplast-photon--trail">
            <animateMotion
              dur="1.6s"
              repeatCount="indefinite"
              begin={`${b.delay + 0.4}s`}
              path={`M ${b.x1} ${b.y1} L ${b.x2} ${b.y2}`}
            />
          </circle>
        </g>
      ))}
    </g>
  );
}

const STROMA_PARTICLES = [
  { cx: 24, cy: 42, r: 0.42 },
  { cx: 32, cy: 58, r: 0.35 },
  { cx: 40, cy: 36, r: 0.38 },
  { cx: 66, cy: 38, r: 0.4 },
  { cx: 74, cy: 52, r: 0.32 },
  { cx: 82, cy: 44, r: 0.36 },
  { cx: 28, cy: 68, r: 0.3 },
  { cx: 62, cy: 68, r: 0.34 },
  { cx: 52, cy: 28, r: 0.28 },
  { cx: 44, cy: 72, r: 0.32 },
  { cx: 70, cy: 28, r: 0.3 },
  { cx: 36, cy: 48, r: 0.26 },
] as const;

function StromaFluid() {
  return (
    <g className="chloroplast-stroma-fluid">
      {STROMA_PARTICLES.map((p, i) => (
        <circle
          key={i}
          cx={p.cx}
          cy={p.cy}
          r={p.r}
          className="chloroplast-stroma-dot"
          style={{ animationDelay: `${i * 0.35}s` }}
        />
      ))}
    </g>
  );
}

function ChloroplastEnvelope() {
  const membraneDots = useMemo(() => {
    const dots: { cx: number; cy: number }[] = [];
    for (let a = 0; a < Math.PI * 2; a += 0.22) {
      dots.push({
        cx: 50 + Math.cos(a) * 41.2,
        cy: 50 + Math.sin(a) * 27.2,
      });
    }
    return dots;
  }, []);

  return (
    <g className="chloroplast-shell">
      <ellipse
        cx="50"
        cy="50"
        rx="46"
        ry="31"
        className="chloroplast-ambient-halo"
        fill="url(#chloroplastAmbient)"
      />
      <ellipse
        cx="50"
        cy="52"
        rx="43"
        ry="29"
        className="chloroplast-body-shadow"
      />
      <path
        d="M 10 50 C 10 30 26 19 50 19 C 74 19 90 30 90 50 C 90 70 74 81 50 81 C 26 81 10 70 10 50 Z"
        className="chloroplast-body-fill"
        fill="url(#stromaGradDeep)"
      />
      <path
        d="M 10 50 C 10 30 26 19 50 19 C 74 19 90 30 90 50 C 90 70 74 81 50 81 C 26 81 10 70 10 50 Z"
        className="chloroplast-body-shimmer"
        fill="url(#stromaShimmer)"
      />
      <ellipse
        cx="36"
        cy="38"
        rx="14"
        ry="8"
        className="chloroplast-specular"
      />
      <path
        d="M 10 50 C 10 30 26 19 50 19 C 74 19 90 30 90 50 C 90 70 74 81 50 81 C 26 81 10 70 10 50 Z"
        className="chloroplast-outer-membrane"
        fill="none"
        stroke="url(#membraneGrad)"
        strokeWidth="0.65"
      />
      <g className="chloroplast-lipid-layer">
        {membraneDots.map((d, i) => (
          <circle
            key={i}
            cx={d.cx}
            cy={d.cy}
            r={0.38}
            className="chloroplast-lipid-head"
          />
        ))}
      </g>
      <path
        d="M 13 50 C 13 32 28 22 50 22 C 72 22 87 32 87 50 C 87 68 72 78 50 78 C 28 78 13 68 13 50 Z"
        className="chloroplast-inner-membrane"
        fill="none"
        stroke="rgba(253, 224, 71, 0.4)"
        strokeWidth="0.28"
      />
    </g>
  );
}

/** 3D-style chloroplast interior — opacity driven by CSS vars from journey layers */
export default function ChloroplastStructureView() {
  const rootRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const handleThylakoidClick = useCallback(() => {
    enterThylakoidStage();
  }, []);

  const lamellae = useMemo(
    () =>
      STROMA_LAMELLAE.map(([a, b], i) => {
        const from = stackCenter(a);
        const to = stackCenter(b);
        if (!from || !to) return null;
        const midX = (from.x + to.x) / 2;
        const midY = (from.y + to.y) / 2 - 2;
        return (
          <path
            key={i}
            d={`M ${from.x} ${from.y} Q ${midX} ${midY} ${to.x} ${to.y}`}
            className="chloroplast-lamella"
            fill="none"
          />
        );
      }),
    []
  );

  useEffect(() => {
    const root = rootRef.current;
    const inner = innerRef.current;
    if (!root || !inner) return;

    const sync = () => {
      const z = progressStore.zoom;
      const focus = progressStore.chloroplastFocus;
      const thyla = progressStore.thylakoidFocus;
      const stroma = progressStore.stromaFocus;
      const layers = layerOpacities(z, focus, thyla, stroma);
      const target =
        progressStore.chloroplastTarget ?? FOCAL_CHLOROPLAST_TARGET;
      const thylakoidsClickable =
        layers.chloroplast > 0.45 &&
        layers.structureReveal > 0.4 &&
        thyla < 0.1 &&
        stroma < 0.08;

      const showChloroplast =
        focus >= 0.06 &&
        layers.chloroplast > 0.02 &&
        stroma < 0.62 &&
        thyla < 0.58;
      root.style.visibility = showChloroplast ? "visible" : "hidden";
      if (!showChloroplast) {
        root.style.opacity = "0";
        return;
      }
      root.style.pointerEvents = thylakoidsClickable ? "auto" : "none";
      root.dataset.thylakoidClickable = thylakoidsClickable ? "1" : "0";
      root.style.setProperty("--grana-dim", String(layers.granaDim));

      const stromaTarget = DEFAULT_STROMA_TARGET;
      const thylaTarget = CHLOROPLAST_THYLAKOID_TARGET;
      const zoomT = layers.chloroplastZoom;
      const stromaT = layers.stromaReveal;
      const thylaT = layers.thylakoidReveal;
      const divingStroma = stroma > 0.02 && stroma < 0.62;
      const divingThyla = thyla > 0.04 && stroma < 0.08;
      const diveAmount = divingStroma
        ? Math.min(1, Math.max(stroma, stromaT) / 0.48)
        : divingThyla
          ? Math.min(0.75, Math.max(thyla, thylaT) * 0.75)
          : Math.max(zoomT, stromaT * 0.95);
      const diveTarget = divingStroma
        ? stromaTarget
        : divingThyla
          ? thylaTarget
          : target;
      const dive = focalZoomTransform(
        diveTarget,
        diveAmount,
        divingThyla
          ? THYLAKOID_VICINITY_ZOOM
          : divingStroma
            ? STROMA_VICINITY_ZOOM
            : undefined
      );
      const centerBlend = divingThyla
        ? 0
        : divingStroma
          ? 0
          : blendFocalToCenter(zoomT) * (1 - stromaT * 0.85);
      const originX = dive.originX + (50 - dive.originX) * centerBlend;
      const originY = dive.originY + (50 - dive.originY) * centerBlend;
      const translateX =
        divingStroma || divingThyla ? 0 : dive.translateX * (1 - centerBlend);
      const translateY =
        divingStroma || divingThyla ? 0 : dive.translateY * (1 - centerBlend);
      const scale = divingStroma
        ? 0.92 + (dive.scale - 1) * 0.55
        : divingThyla
          ? 1.0 + (dive.scale - 1) * 0.08
          : 0.28 + zoomT * 1.05 + stromaT * 1.35;

      root.style.opacity = String(
        layers.chloroplast *
          (divingStroma
            ? Math.max(0.12, 1 - stroma * 0.88)
            : divingThyla
              ? 1 - Math.max(0, (thyla - 0.45) / 0.42) * 0.96
              : 1)
      );
      inner.style.transformOrigin = `${originX}% ${originY}%`;
      inner.style.transform = `translate(${translateX}%, ${translateY}%) scale(${scale})`;
      inner.classList.toggle("chloroplast-structure-inner--stroma", stroma > 0.12);
      root.dataset.stromaDive = divingStroma ? "1" : "0";
      root.dataset.thylakoidDive = divingThyla ? "1" : "0";
    };

    sync();
    return progressStore.subscribe(sync);
  }, []);

  const focusStackId = "g2";

  return (
    <div
      ref={rootRef}
      className="journey-chloroplast-layer pointer-events-none absolute inset-0 z-[16] flex items-center justify-center px-4 pb-28 pt-16 opacity-0 sm:pb-24 sm:pt-14 md:pr-[min(32vw,520px)]"
      role="img"
      aria-label="Chloroplast internal structure with thylakoid stacks"
    >
      <div
        ref={innerRef}
        className="chloroplast-structure-inner relative h-full w-full max-h-[min(78vh,680px)] max-w-2xl overflow-hidden will-change-transform"
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="xMidYMid meet"
          className="h-full w-full"
        >
          <defs>
            <radialGradient id="chloroplastGlow" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="rgba(190, 255, 120, 0.28)" />
              <stop offset="55%" stopColor="rgba(34, 120, 70, 0.12)" />
              <stop offset="100%" stopColor="rgba(3, 15, 12, 0)" />
            </radialGradient>
            <radialGradient id="chloroplastAmbient" cx="50%" cy="48%" r="50%">
              <stop offset="0%" stopColor="rgba(74, 222, 128, 0.18)" />
              <stop offset="70%" stopColor="rgba(34, 197, 94, 0.06)" />
              <stop offset="100%" stopColor="rgba(3, 15, 12, 0)" />
            </radialGradient>
            <linearGradient id="membraneGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(253, 224, 71, 0.75)" />
              <stop offset="50%" stopColor="rgba(134, 239, 172, 0.55)" />
              <stop offset="100%" stopColor="rgba(253, 224, 71, 0.45)" />
            </linearGradient>
            <radialGradient id="stromaGradDeep" cx="42%" cy="38%" r="62%">
              <stop offset="0%" stopColor="rgba(254, 243, 199, 0.42)" />
              <stop offset="35%" stopColor="rgba(180, 220, 100, 0.28)" />
              <stop offset="75%" stopColor="rgba(34, 120, 70, 0.22)" />
              <stop offset="100%" stopColor="rgba(12, 48, 38, 0.35)" />
            </radialGradient>
            <radialGradient id="stromaShimmer" cx="35%" cy="30%" r="45%">
              <stop offset="0%" stopColor="rgba(255, 255, 255, 0.12)" />
              <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
            </radialGradient>
            <linearGradient id="stromaGrad" x1="20%" y1="20%" x2="80%" y2="80%">
              <stop offset="0%" stopColor="rgba(254, 243, 199, 0.35)" />
              <stop offset="100%" stopColor="rgba(180, 220, 100, 0.18)" />
            </linearGradient>
            <linearGradient id="thylakoidDiscGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#6ee7b7" />
              <stop offset="35%" stopColor="#22c55e" />
              <stop offset="100%" stopColor="#14532d" />
            </linearGradient>
            <linearGradient id="lightBeamGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(253, 224, 71, 0.9)" />
              <stop offset="100%" stopColor="rgba(253, 224, 71, 0)" />
            </linearGradient>
            <filter id="chloroplastSoftGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="1.8" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="chloroplastBloom" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <rect width="100" height="100" fill="url(#chloroplastGlow)" />

          <g style={{ opacity: "var(--chloroplast-opacity, 0)" }}>
            <ChloroplastEnvelope />
          </g>

          <g
            className="chloroplast-stroma-particles"
            style={{ opacity: "var(--chloroplast-structure, 0)" }}
          >
            <StromaFluid />
            <circle
              cx={STROMA_PURPLE_MARKER.cx}
              cy={STROMA_PURPLE_MARKER.cy}
              r={STROMA_PURPLE_MARKER.r}
              className="stroma-purple-marker"
              fill="rgba(168, 85, 247, 0.72)"
            />
            <circle
              cx={STROMA_PURPLE_MARKER.cx}
              cy={STROMA_PURPLE_MARKER.cy}
              r={STROMA_PURPLE_MARKER.r + 2.2}
              className="stroma-purple-marker-ring"
              fill="none"
              stroke="rgba(192, 132, 252, 0.45)"
              strokeWidth={0.2}
            />
          </g>

          <g
            className="chloroplast-internals chloroplast-grana-group"
            style={{ opacity: "calc(var(--chloroplast-structure, 0) * (1 - var(--grana-dim, 0) * 0.65))" }}
          >
            {lamellae}
            {GRANA_STACKS.map((stack, i) => (
              <GranaStack
                key={stack.id}
                x={stack.x}
                y={stack.y}
                scale={stack.scale}
                discCount={stack.discCount}
                tilt={stack.tilt}
                stackIndex={i}
                lightTarget={stack.id === focusStackId}
                clickable={stack.id === focusStackId}
                onThylakoidClick={handleThylakoidClick}
              />
            ))}
          </g>

          <g style={{ opacity: "var(--chloroplast-light, 0)" }}>
            <LightBeams />
          </g>

          <g
            className="chloroplast-labels"
            style={{ opacity: "var(--chloroplast-labels, 0)" }}
          >
            <StructureLabel
              {...CHLOROPLAST_LABELS.chloroplast}
              text="Chloroplast"
            />
            <StructureLabel {...CHLOROPLAST_LABELS.stroma} text="Stroma" />
            <StructureLabel {...CHLOROPLAST_LABELS.grana} text="Grana" />
            <StructureLabel
              {...CHLOROPLAST_LABELS.thylakoids}
              text="Thylakoids"
            />
            <StructureLabel
              {...CHLOROPLAST_LABELS.lightAbsorption}
              text="Light is absorbed here"
              className="chloroplast-label chloroplast-label-sm"
            />
          </g>
        </svg>
      </div>
    </div>
  );
}
