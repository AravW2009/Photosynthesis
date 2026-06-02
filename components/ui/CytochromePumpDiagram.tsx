"use client";

import {
  CYT_MODAL_ELECTRON_PATH,
  CYT_MODAL_PROTON_PATH,
} from "@/lib/cytochromePump";

interface CytochromePumpDiagramProps {
  onCytClick: () => void;
}

export default function CytochromePumpDiagram({ onCytClick }: CytochromePumpDiagramProps) {
  const protonBursts = [
    { x: 148, delay: "0s" },
    { x: 160, delay: "0.35s" },
    { x: 172, delay: "0.7s" },
  ];

  return (
    <svg
      viewBox="0 0 320 180"
      className="cyt-pump-diagram w-full"
      role="img"
      aria-label="Electrons flow through cytochrome while protons are pumped into the thylakoid lumen"
    >
      <defs>
        <linearGradient id="cytLumenGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="rgba(254, 243, 199, 0.35)" />
          <stop offset="100%" stopColor="rgba(34, 120, 70, 0.1)" />
        </linearGradient>
        <linearGradient id="cytStromaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="rgba(3, 15, 12, 0.2)" />
          <stop offset="100%" stopColor="rgba(12, 48, 38, 0.45)" />
        </linearGradient>
        <marker id="cytArrowH" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="rgba(253, 224, 71, 0.95)" />
        </marker>
        <marker id="cytArrowE" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="rgba(125, 211, 252, 0.95)" />
        </marker>
      </defs>

      <rect x={0} y={0} width={320} height={68} fill="url(#cytLumenGrad)" rx={4} />
      <rect x={0} y={112} width={320} height={68} fill="url(#cytStromaGrad)" rx={4} />

      <text x={16} y={22} className="cyt-pump-region-label">
        Thylakoid lumen
      </text>
      <text x={16} y={156} className="cyt-pump-region-label">
        Stroma
      </text>

      <rect x={8} y={78} width={304} height={34} fill="rgba(12, 48, 38, 0.55)" rx={3} />
      {Array.from({ length: 48 }).map((_, i) => (
        <circle
          key={`lipid-${i}`}
          cx={14 + i * 6.2}
          cy={i % 2 === 0 ? 84 : 106}
          r={2.2}
          fill="rgba(248, 113, 113, 0.85)"
          stroke="rgba(253, 224, 71, 0.4)"
          strokeWidth={0.4}
        />
      ))}

      <g
        className="cyt-pump-complex-group"
        role="button"
        tabIndex={0}
        aria-label="View 3D model of cytochrome b6f"
        onClick={(e) => {
          e.stopPropagation();
          onCytClick();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onCytClick();
          }
        }}
      >
        <rect x={138} y={86} width={44} height={18} rx={9} className="cyt-pump-complex-body" />
        <text x={160} y={99} textAnchor="middle" className="cyt-pump-complex-label">
          Cyt b₆f
        </text>
      </g>

      <path
        d={CYT_MODAL_ELECTRON_PATH}
        fill="none"
        stroke="rgba(56, 189, 248, 0.2)"
        strokeWidth={3}
        pathLength={100}
      />
      <path
        d={CYT_MODAL_ELECTRON_PATH}
        fill="none"
        stroke="rgba(125, 211, 252, 0.75)"
        strokeWidth={2}
        pathLength={100}
        className="cyt-pump-electron-track"
        markerEnd="url(#cytArrowE)"
      />
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} r={4} className="cyt-pump-electron-dot">
          <animateMotion
            dur="2.4s"
            repeatCount="indefinite"
            begin={`${i * 0.5}s`}
            path={CYT_MODAL_ELECTRON_PATH}
          />
        </circle>
      ))}

      <path
        d={CYT_MODAL_PROTON_PATH}
        fill="none"
        stroke="rgba(253, 224, 71, 0.35)"
        strokeWidth={2}
        strokeDasharray="4 3"
      />
      <path
        d={CYT_MODAL_PROTON_PATH}
        fill="none"
        stroke="rgba(253, 224, 71, 0.9)"
        strokeWidth={2.5}
        markerEnd="url(#cytArrowH)"
        className="cyt-pump-proton-arrow"
      />

      {protonBursts.map((p, i) => (
        <text
          key={i}
          x={p.x}
          y={58}
          className="cyt-pump-h-ion cyt-pump-h-ion--rise"
          style={{ animationDelay: p.delay }}
        >
          H⁺
        </text>
      ))}

    </svg>
  );
}
