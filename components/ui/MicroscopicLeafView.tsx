"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CHLOROPHYLL_LABEL,
  CHLOROPLAST_LABEL,
  FOCAL_CELL_ID,
  FOCAL_CHLOROPLAST_TARGET,
  isChloroplastInFocalCell,
  MICROSCOPIC_CELLS_LITE,
  type ChloroplastDot,
  type MicroscopicCell,
} from "@/lib/microscopicLeafData";
import {
  effectiveChloroplastFocus,
  focalZoomTransform,
  layerOpacities,
} from "@/lib/journeyProgress";
import { enterChloroplastStage } from "@/lib/journeyScroll";
import { progressStore } from "@/lib/progressStore";

function polygonPath(points: [number, number][]): string {
  return (
    points
      .map((p, i) => `${i === 0 ? "M" : "L"} ${p[0].toFixed(2)} ${p[1].toFixed(2)}`)
      .join(" ") + " Z"
  );
}

function ChloroplastDotShape({
  cp,
  clickable,
  isFocal,
  onSelect,
}: {
  cp: ChloroplastDot;
  clickable: boolean;
  isFocal: boolean;
  onSelect: (cp: ChloroplastDot) => void;
}) {
  const fill = `rgba(${Math.round(30 * cp.shade)}, ${Math.round(140 * cp.shade)}, ${Math.round(55 * cp.shade)}, 0.92)`;

  if (!clickable) {
    return (
      <circle
        cx={cp.cx}
        cy={cp.cy}
        r={cp.r}
        fill={fill}
        opacity={isFocal ? 1 : 0.85}
      />
    );
  }

  return (
    <circle
      cx={cp.cx}
      cy={cp.cy}
      r={cp.r}
      fill={fill}
      className={isFocal ? "micro-chloroplast-hit micro-chloroplast-focal" : "micro-chloroplast-hit"}
      role="button"
      tabIndex={isFocal ? 0 : -1}
      aria-label={
        isFocal
          ? "Zoom into this chloroplast cluster"
          : "Chloroplast in neighboring cell"
      }
      aria-disabled={!isFocal}
      onClick={(e) => {
        e.stopPropagation();
        if (isFocal) onSelect(cp);
      }}
      onKeyDown={(e) => {
        if (!isFocal) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(cp);
        }
      }}
    />
  );
}

function CellGroup({
  cell,
  gridOpacity,
  chloroplastOpacity,
  chloroplastsClickable,
  onFocalChloroplastClick,
}: {
  cell: MicroscopicCell;
  gridOpacity: number;
  chloroplastOpacity: number;
  chloroplastsClickable: boolean;
  onFocalChloroplastClick: () => void;
}) {
  const path = polygonPath(cell.polygon);
  const isFocalCell = cell.id === FOCAL_CELL_ID;

  return (
    <g
      className={isFocalCell ? "micro-cell-focal" : "micro-cell-dim"}
      data-focal-cell={isFocalCell ? "1" : "0"}
    >
      <path
        d={path}
        fill="rgba(72, 160, 190, 0.22)"
        stroke={
          isFocalCell
            ? "rgba(190, 255, 140, 0.85)"
            : "rgba(180, 255, 120, 0.55)"
        }
        strokeWidth={isFocalCell ? 0.5 : 0.35}
        opacity={gridOpacity}
      />
      <g opacity={chloroplastOpacity} className={isFocalCell ? "micro-cp-focal" : undefined}>
        {cell.chloroplasts.map((cp, i) => (
          <ChloroplastDotShape
            key={i}
            cp={cp}
            clickable={chloroplastsClickable && isChloroplastInFocalCell(cp)}
            isFocal={isChloroplastInFocalCell(cp)}
            onSelect={onFocalChloroplastClick}
          />
        ))}
      </g>
    </g>
  );
}

/** Static SVG; opacity/scale driven by journey progress (no React re-render per scroll frame). */
export default function MicroscopicLeafView() {
  const rootRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const cells = useMemo(() => MICROSCOPIC_CELLS_LITE, []);
  const [clickable, setClickable] = useState(false);
  const [labelOpacity, setLabelOpacity] = useState(1);

  const handleFocalChloroplastClick = useCallback(() => {
    progressStore.setChloroplastTarget(FOCAL_CHLOROPLAST_TARGET);
    enterChloroplastStage(FOCAL_CHLOROPLAST_TARGET);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const inner = innerRef.current;
    if (!root || !inner) return;

    const sync = () => {
      const z = progressStore.zoom;
      const focus = progressStore.chloroplastFocus;
      const effFocus = effectiveChloroplastFocus(z, focus);
      const layers = layerOpacities(z, focus, progressStore.thylakoidFocus);
      const target =
        progressStore.chloroplastTarget ?? FOCAL_CHLOROPLAST_TARGET;

      if (
        z >= 0.28 ||
        effFocus > 0.03 ||
        layers.chloroplast > 0.08 ||
        layers.plantCell > 0.06
      ) {
        root.style.opacity = "0";
        root.style.visibility = "hidden";
        root.style.pointerEvents = "none";
        setClickable(false);
        return;
      }

      root.style.opacity = String(layers.micro);
      root.style.visibility = layers.micro > 0.01 ? "visible" : "hidden";

      const canClick =
        z >= 0.52 && effFocus < 0.1 && layers.micro > 0.35;
      setClickable(canClick);
      root.style.pointerEvents = canClick ? "auto" : "none";
      setLabelOpacity(Math.max(0, 1 - effFocus * 5));

      const enter = Math.min(1, Math.max(0, (z - 0.34) / 0.32));
      const baseScale = 0.94 + enter * 0.06;
      const dive = focalZoomTransform(target, effFocus);
      const scale = baseScale * dive.scale;

      root.dataset.focalDive = effFocus > 0.04 ? "1" : "0";
      root.style.setProperty("--focal-dim", String(dive.dimSurroundings));
      root.style.setProperty("--focal-spot-x", `${target.cx}%`);
      root.style.setProperty("--focal-spot-y", `${target.cy}%`);
      root.style.setProperty("--focal-spotlight", String(dive.spotlight));
      root.style.setProperty(
        "--focal-ring-scale",
        String(1 + effFocus * 1.65)
      );

      inner.style.transformOrigin = `${dive.originX}% ${dive.originY}%`;

      if (layers.micro < 0.01) {
        inner.style.transform = "scale(1)";
        inner.style.transformOrigin = "50% 50%";
      } else if (effFocus > 0.02) {
        inner.style.transform = `translate(${dive.translateX}%, ${dive.translateY}%) scale(${scale})`;
      } else {
        inner.style.transform = `scale(${baseScale})`;
        inner.style.transformOrigin = "50% 50%";
      }
    };

    sync();
    return progressStore.subscribe(sync);
  }, []);

  return (
    <div
      ref={rootRef}
      className="journey-micro-layer absolute inset-0 z-[14] flex items-center justify-center px-4 pb-28 pt-20 opacity-0 sm:pb-24 sm:pt-16 md:pr-[min(32vw,520px)]"
      aria-hidden={!clickable}
    >
      <div
        ref={innerRef}
        className="relative h-full w-full max-h-[min(72vh,640px)] max-w-3xl will-change-transform"
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="xMidYMid meet"
          className="h-full w-full"
        >
          <rect width="100" height="100" fill="rgba(12, 48, 58, 0.35)" />
          {cells.map((cell) => (
            <CellGroup
              key={cell.id}
              cell={cell}
              gridOpacity={1}
              chloroplastOpacity={1}
              chloroplastsClickable={clickable}
              onFocalChloroplastClick={handleFocalChloroplastClick}
            />
          ))}

          <g className="micro-focal-ring" pointerEvents="none">
            <ellipse
              cx={FOCAL_CHLOROPLAST_TARGET.cx}
              cy={FOCAL_CHLOROPLAST_TARGET.cy}
              rx="5.5"
              ry="4.2"
              fill="none"
              stroke="rgba(253, 224, 71, 0.55)"
              strokeWidth={0.35}
            />
          </g>

          <rect width="100" height="100" fill="rgba(3, 15, 12, 0.4)" pointerEvents="none" />

          <g pointerEvents="none" opacity={labelOpacity}>
            <line
              x1={CHLOROPLAST_LABEL.x - 2}
              y1={CHLOROPLAST_LABEL.y + 1}
              x2={CHLOROPLAST_LABEL.anchorX}
              y2={CHLOROPLAST_LABEL.anchorY}
              stroke="rgba(190, 255, 140, 0.7)"
              strokeWidth={0.2}
            />
            <text
              x={CHLOROPLAST_LABEL.x}
              y={CHLOROPLAST_LABEL.y}
              textAnchor="start"
              className="microscopic-label"
            >
              Chloroplasts
            </text>
            <line
              x1={CHLOROPHYLL_LABEL.x + 3}
              y1={CHLOROPHYLL_LABEL.y}
              x2={CHLOROPHYLL_LABEL.x + 10}
              y2={CHLOROPHYLL_LABEL.y + 6}
              stroke="rgba(190, 255, 140, 0.5)"
              strokeWidth={0.18}
            />
            <text
              x={CHLOROPHYLL_LABEL.x + 10}
              y={CHLOROPHYLL_LABEL.y + 7}
              textAnchor="start"
              className="microscopic-label microscopic-label-sm"
            >
              Chlorophyll absorbs light
            </text>
          </g>
        </svg>

        <div
          className="micro-focal-spotlight pointer-events-none absolute inset-0"
          aria-hidden
        />

        {clickable && (
          <p className="pointer-events-none absolute bottom-2 left-1/2 max-w-xs -translate-x-1/2 text-center text-[10px] font-medium uppercase tracking-[0.16em] text-emerald-200/55">
            Click the labelled chloroplast cluster to zoom in
          </p>
        )}
      </div>
    </div>
  );
}
