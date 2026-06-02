"use client";

import { chlorophyllRing2D, helixArcPath } from "@/lib/psiDiagramLayout";

export type PsiDiagramView = "top" | "side";

function TopViewSvg() {
  const inner = chlorophyllRing2D(12, 14);
  const outer = chlorophyllRing2D(18, 28);
  const helixPaths = Array.from({ length: 6 }).map((_, i) => {
    const a0 = (i / 6) * Math.PI * 2;
    return helixArcPath(50, 50, 22 + (i % 2) * 4, a0, a0 + Math.PI * 0.55);
  });

  const purplePath = [
    ...inner.slice(0, 4),
    { x: 50, y: 50 },
    ...outer.slice(6, 10),
    { x: 72, y: 50 },
    ...outer.slice(0, 4),
  ];
  const purpleD =
    purplePath.length > 0
      ? `M ${purplePath.map((p) => `${p.x} ${p.y}`).join(" L ")}`
      : "";

  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" role="img" aria-label="PSI top view">
      <defs>
        <radialGradient id="psiTopGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(34, 211, 238, 0.15)" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>
      <rect width="100" height="100" fill="url(#psiTopGlow)" />
      {helixPaths.map((d, i) => (
        <path
          key={i}
          d={d}
          fill="none"
          stroke="rgba(148, 163, 184, 0.45)"
          strokeWidth={1.8}
          strokeLinecap="round"
        />
      ))}
      {outer.map((p, i) => (
        <g key={`o-${i}`}>
          <circle cx={p.x} cy={p.y} r={2.2} fill="#22d3ee" opacity={0.9} />
          <circle cx={p.x + 0.8} cy={p.y - 0.6} r={1} fill="#06b6d4" opacity={0.7} />
        </g>
      ))}
      {inner.map((p, i) => (
        <circle key={`in-${i}`} cx={p.x} cy={p.y} r={1.6} fill="#67e8f9" />
      ))}
      <path
        d={purpleD}
        fill="none"
        stroke="#c026d3"
        strokeWidth={1.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.95}
      />
      <circle cx={50} cy={50} r={3} fill="#4ade80" stroke="#22d3ee" strokeWidth={0.6} />
    </svg>
  );
}

function SideViewSvg() {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" role="img" aria-label="PSI side view">
      <defs>
        <linearGradient id="psiMemSide" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(6, 78, 59, 0.5)" />
          <stop offset="100%" stopColor="rgba(3, 15, 12, 0.9)" />
        </linearGradient>
      </defs>
      <rect x={8} y={38} width={84} height={24} rx={2} fill="url(#psiMemSide)" stroke="rgba(52, 211, 153, 0.25)" />
      {[18, 32, 48, 62, 76].map((x) => (
        <ellipse key={x} cx={x} cy={42} rx={3} ry={1.2} fill="#f87171" opacity={0.85} />
      ))}
      {[18, 32, 48, 62, 76].map((x) => (
        <ellipse key={`b-${x}`} cx={x} cy={58} rx={3} ry={1.2} fill="#38bdf8" opacity={0.75} />
      ))}
      <rect x={22} y={44} width={56} height={14} rx={3} fill="rgba(148, 163, 184, 0.2)" stroke="rgba(148, 163, 184, 0.35)" />
      {[28, 38, 48, 58, 68].map((x, i) => (
        <g key={x}>
          <ellipse cx={x} cy={51 - (i % 2) * 2} rx={4} ry={6} fill="none" stroke="rgba(148, 163, 184, 0.4)" strokeWidth={1} />
          <circle cx={x} cy={51} r={2} fill="#22d3ee" />
        </g>
      ))}
      <path
        d="M 30 51 Q 45 44 55 51 T 75 51"
        fill="none"
        stroke="#c026d3"
        strokeWidth={1.1}
        strokeLinecap="round"
      />
      <text x={50} y={72} textAnchor="middle" fill="rgba(167, 243, 208, 0.45)" fontSize={5}>
        membrane
      </text>
    </svg>
  );
}

export default function PsiStructureDiagram({ view }: { view: PsiDiagramView }) {
  return view === "top" ? <TopViewSvg /> : <SideViewSvg />;
}
