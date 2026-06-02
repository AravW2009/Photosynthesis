"use client";

import { useMemo, type ReactNode } from "react";
import { openCalvinStage } from "@/lib/journeyScroll";
import {
  AIR_SPACES,
  EPIDERMIS_CELLS,
  FOCAL_CALVIN,
  FUTURE_COLORS,
  LOWER_EPIDERMIS,
  palisadeChloroplasts,
  PALISADE_CELLS,
  spongyChloroplasts,
  SPONGY_CELLS,
  STOMA,
  STROMA_VIEWBOX,
  UPPER_EPIDERMIS,
} from "@/lib/stromaDiagramLayout";

function HudGrid() {
  const lines: ReactNode[] = [];
  for (let x = 0; x <= STROMA_VIEWBOX.w; x += 40) {
    lines.push(
      <line
        key={`vx-${x}`}
        x1={x}
        y1={0}
        x2={x}
        y2={STROMA_VIEWBOX.h}
        className="stroma-grid-line"
      />
    );
  }
  for (let y = 0; y <= STROMA_VIEWBOX.h; y += 40) {
    lines.push(
      <line
        key={`hy-${y}`}
        x1={0}
        y1={y}
        x2={STROMA_VIEWBOX.w}
        y2={y}
        className="stroma-grid-line"
      />
    );
  }
  return <g className="stroma-hud-grid">{lines}</g>;
}

function EpidermisRow({ y, h }: { y: number; h: number }) {
  return (
    <g className="stroma-epidermis-row">
      {EPIDERMIS_CELLS.map((cell, i) => (
        <g key={i}>
          <rect
            x={cell.x}
            y={y}
            width={cell.w}
            height={h}
            rx={5}
            className="stroma-epidermis-cell"
            fill={FUTURE_COLORS.epidermis}
            stroke={FUTURE_COLORS.epidermisNeon}
            strokeWidth={1}
          />
          <circle
            cx={cell.x + cell.w / 2}
            cy={y + h / 2}
            r={3.5}
            className="stroma-nucleus"
            fill={FUTURE_COLORS.nucleus}
          />
        </g>
      ))}
    </g>
  );
}

function StomaOpening() {
  const { cx, cy, gapW } = STOMA;
  const particles = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => ({
        cx: cx + (i % 4) * 6 - 9,
        delay: i * 0.35,
      })),
    [cx]
  );

  return (
    <g className="stroma-stoma">
      <ellipse
        cx={cx}
        cy={cy + 6}
        rx={gapW / 2 + 4}
        ry={9}
        fill={FUTURE_COLORS.air}
        opacity={0.85}
      />
      <ellipse
        cx={cx - 22}
        cy={cy}
        rx={16}
        ry={11}
        className="stroma-guard-cell"
        fill={FUTURE_COLORS.guardCell}
        stroke={FUTURE_COLORS.cellNeon}
        strokeWidth={1}
      />
      <ellipse
        cx={cx + 22}
        cy={cy}
        rx={16}
        ry={11}
        className="stroma-guard-cell"
        fill={FUTURE_COLORS.guardCell}
        stroke={FUTURE_COLORS.cellNeon}
        strokeWidth={1}
      />
      {particles.map((p, i) => (
        <circle
          key={i}
          cx={p.cx}
          cy={cy + 14}
          r={2}
          className="stroma-stoma-particle"
          style={{ animationDelay: `${p.delay}s` }}
        />
      ))}
    </g>
  );
}

function CalvinFocalMarker({ show, interactive }: { show: number; interactive: boolean }) {
  const { cx, cy } = FOCAL_CALVIN;
  return (
    <g className="stroma-calvin-focal" opacity={show} filter="url(#purpleBloom)">
      <g transform={`translate(${cx} ${cy})`}>
        <circle r={22} className="stroma-calvin-ring stroma-calvin-ring--outer" />
        <circle r={14} className="stroma-calvin-ring stroma-calvin-ring--mid" />
      </g>
      <circle cx={cx} cy={cy} r={8} fill="rgba(236, 72, 153, 0.35)" />
      <circle cx={cx} cy={cy} r={4.5} fill="#f0abfc" className="stroma-calvin-core" />
      <circle cx={cx} cy={cy} r={2} fill="#ffffff" />
      {interactive && (
        <circle
          cx={cx}
          cy={cy}
          r={28}
          fill="transparent"
          className="stroma-calvin-hit"
          role="button"
          tabIndex={0}
          aria-label="Open Calvin cycle carbon fixation animation"
          onClick={(e) => {
            e.stopPropagation();
            openCalvinStage();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openCalvinStage();
            }
          }}
        />
      )}
      <line x1={cx + 24} y1={cy} x2={cx + 58} y2={cy - 18} className="stroma-hud-leader" />
      <text x={cx + 62} y={cy - 14} className="stroma-hud-label">
        Calvin cycle
      </text>
    </g>
  );
}

export default function StromaDiagram2D({ reveal }: { reveal: number }) {
  const show = Math.min(1, reveal * 1.15);

  const palisadeDetail = useMemo(
    () =>
      PALISADE_CELLS.map((cell, i) => ({
        cell,
        cps: palisadeChloroplasts(cell.x, cell.y, cell.w, cell.h, 14, i * 2),
        nucleus: { cx: cell.x + cell.w / 2, cy: cell.y + cell.h / 2 },
        focal: i === 1,
      })),
    []
  );

  const spongyDetail = useMemo(
    () =>
      SPONGY_CELLS.map((cell, i) => ({
        cell,
        cps: spongyChloroplasts(cell.x, cell.y, cell.w, cell.h, 10, i * 3),
        nucleus: { cx: cell.x + cell.w * 0.55, cy: cell.y + cell.h * 0.45 },
      })),
    []
  );

  return (
    <svg
      viewBox={`0 0 ${STROMA_VIEWBOX.w} ${STROMA_VIEWBOX.h}`}
      preserveAspectRatio="xMidYMid meet"
      className="stroma-2d-svg h-full w-full"
      role="img"
      aria-label="Futuristic leaf cross-section — mesophyll tissue"
    >
      <defs>
        <linearGradient id="stromaDeepBg" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0a1a12" />
          <stop offset="50%" stopColor="#061008" />
          <stop offset="100%" stopColor="#020806" />
        </linearGradient>
        <linearGradient id="palisadeNeon" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(110, 255, 160, 0.35)" />
          <stop offset="100%" stopColor="rgba(34, 197, 94, 0.12)" />
        </linearGradient>
        <linearGradient id="spongyNeon" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="rgba(74, 222, 128, 0.28)" />
          <stop offset="100%" stopColor="rgba(22, 101, 52, 0.15)" />
        </linearGradient>
        <filter id="cellGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="purpleBloom" x="-150%" y="-150%" width="400%" height="400%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feColorMatrix
            in="blur"
            type="matrix"
            values="1 0 0 0 0  0 0.2 0 0 0  0.8 0 1 0 0  0 0 0 1.2 0"
            result="glow"
          />
          <feMerge>
            <feMergeNode in="glow" />
            <feMergeNode in="glow" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="chloroNeon" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="1.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect width="100%" height="100%" fill="url(#stromaDeepBg)" />

      <HudGrid />

      <g opacity={show * 0.85} filter="url(#cellGlow)">
        <g className="stroma-2d-air">
          {AIR_SPACES.map((d, i) => (
            <path
              key={i}
              d={d}
              fill="rgba(248, 250, 252, 0.06)"
              stroke="rgba(148, 163, 184, 0.12)"
              strokeWidth={0.5}
            />
          ))}
        </g>

        {palisadeDetail.map(({ cell, cps, nucleus, focal }, i) => (
          <g key={`pal-${i}`} className={focal ? "stroma-palisade-focal" : undefined}>
            <rect
              x={cell.x}
              y={cell.y}
              width={cell.w}
              height={cell.h}
              rx={10}
              fill="url(#palisadeNeon)"
              stroke={focal ? FUTURE_COLORS.focalStroke : FUTURE_COLORS.cellNeon}
              strokeWidth={focal ? 1.8 : 1}
              className="stroma-meso-cell"
            />
            {cps.map((cp, j) => (
              <ellipse
                key={j}
                cx={cp.cx}
                cy={cp.cy}
                rx={cp.r}
                ry={cp.r * 0.85}
                className="stroma-chloroplast"
                filter="url(#chloroNeon)"
              />
            ))}
            {!focal && (
              <circle cx={nucleus.cx} cy={nucleus.cy} r={3.5} className="stroma-nucleus" />
            )}
          </g>
        ))}

        {spongyDetail.map(({ cell, cps, nucleus }, i) => (
          <g key={`spo-${i}`}>
            <rect
              x={cell.x}
              y={cell.y}
              width={cell.w}
              height={cell.h}
              rx={cell.rx}
              fill="url(#spongyNeon)"
              stroke={FUTURE_COLORS.cellNeon}
              strokeWidth={0.9}
              className="stroma-meso-cell"
            />
            {cps.map((cp, j) => (
              <ellipse
                key={j}
                cx={cp.cx}
                cy={cp.cy}
                rx={cp.r}
                ry={cp.r * 0.9}
                className="stroma-chloroplast stroma-chloroplast--dim"
                filter="url(#chloroNeon)"
              />
            ))}
            <circle cx={nucleus.cx} cy={nucleus.cy} r={3.2} className="stroma-nucleus" />
          </g>
        ))}

        <EpidermisRow y={UPPER_EPIDERMIS.y} h={UPPER_EPIDERMIS.h} />
        <EpidermisRow y={LOWER_EPIDERMIS.y} h={LOWER_EPIDERMIS.h} />
        <StomaOpening />
      </g>

      <CalvinFocalMarker show={show} interactive={show > 0.55} />
    </svg>
  );
}
