"use client";

import { useEffect, useMemo, useRef } from "react";
import {
  buildFanPath,
  PHOTON_IMPACT_SVG,
  SUN_BEAM_SVG,
  SUN_CENTER,
  SUN_CORE_SVG,
  SUN_HALO_RADII,
  WAVE_RAYS,
  type WaveRayConfig,
} from "@/lib/photonWavePaths";
import { progressStore } from "@/lib/progressStore";

interface PhotonWaveRaysProps {
  onPhotonClick?: () => void;
}

function WaveRay({
  config,
  path,
  showLabel,
  onPhotonClick,
}: {
  config: WaveRayConfig;
  path: string;
  showLabel: boolean;
  onPhotonClick?: () => void;
}) {
  const labelX = config.startX + (config.ctrlX - config.startX) * 0.35;
  const labelY = config.startY + (config.ctrlY - config.startY) * 0.35;

  const handleRayClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onPhotonClick?.();
  };

  return (
    <g>
      <path
        d={path}
        fill="none"
        stroke="transparent"
        strokeWidth={3.2}
        strokeLinecap="round"
        className="photon-hit-path cursor-pointer"
        style={{ pointerEvents: "stroke" }}
        onClick={handleRayClick}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onPhotonClick?.();
          }
        }}
        role="button"
        tabIndex={0}
        aria-label="Learn about photons and light waves"
      />
      <path
        d={path}
        pathLength={100}
        fill="none"
        stroke="url(#photon-ray-gradient)"
        strokeWidth={config.strokeWidth}
        strokeLinecap="round"
        className="photon-wave-stroke pointer-events-none"
      />
      <path
        d={path}
        fill="none"
        stroke="#fffbeb"
        strokeWidth={config.strokeWidth * 0.35}
        strokeLinecap="round"
        opacity={0.5}
        className="pointer-events-none"
      />
      {Array.from({ length: config.particleCount }).map((_, pi) => (
        <circle
          key={pi}
          r="0.85"
          fill="#fde047"
          className="pointer-events-none"
        >
          <animateMotion
            dur={`${config.duration}s`}
            repeatCount="indefinite"
            path={path}
            keyPoints="0;1"
            keyTimes="0;1"
            calcMode="linear"
            begin={`${pi * (config.duration / config.particleCount)}s`}
          />
        </circle>
      ))}
      {showLabel && (
        <text
          x={labelX}
          y={labelY}
          className="photon-tag-svg pointer-events-none"
          textAnchor="middle"
          fill="rgba(253, 224, 71, 0.75)"
        >
          photon
        </text>
      )}
    </g>
  );
}

export default function PhotonWaveRays({ onPhotonClick }: PhotonWaveRaysProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const paths = useMemo(() => WAVE_RAYS.map((ray) => buildFanPath(ray)), []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const sync = () => {
      const z = progressStore.zoom;
      const opacity = Math.max(0, 1 - (z - 0.04) / 0.22);
      root.style.opacity = String(opacity);
      root.style.visibility = opacity > 0.03 ? "visible" : "hidden";
      root.style.pointerEvents = opacity > 0.08 ? "none" : "none";
    };
    sync();
    return progressStore.subscribe(sync);
  }, []);

  const handleSunClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onPhotonClick?.();
  };

  return (
    <div
      ref={rootRef}
      className="journey-photon-layer pointer-events-none fixed inset-0 z-[12] opacity-0"
      aria-hidden
    >
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-full [&_.photon-hit-path]:pointer-events-auto"
      >
        <defs>
          <linearGradient id="photon-ray-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fde047" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.25" />
          </linearGradient>
        </defs>

        <g
          className="sun-glow-stack pointer-events-none"
          transform={`translate(${SUN_CENTER.cx} ${SUN_CENTER.cy})`}
        >
          {[...SUN_HALO_RADII].reverse().map((radius, i) => (
            <circle
              key={`halo-${radius}`}
              cx={0}
              cy={0}
              r={radius}
              fill="rgba(251, 191, 36, 0.12)"
              opacity={0.28 + i * 0.1}
            />
          ))}
          <circle cx={0} cy={0} r={SUN_BEAM_SVG.r} fill="rgba(253, 224, 71, 0.55)" />
          <circle cx={0} cy={0} r={SUN_CORE_SVG.r} fill="#fde047" />
        </g>

        <g className="photon-rays-layer">
          {WAVE_RAYS.map((ray, i) => (
            <WaveRay
              key={ray.id}
              config={ray}
              path={paths[i]}
              showLabel={ray.id === "ray-heroLeafTop"}
              onPhotonClick={onPhotonClick}
            />
          ))}
        </g>

        {PHOTON_IMPACT_SVG.map((impact) => (
          <circle
            key={impact.key}
            cx={impact.x}
            cy={impact.y}
            r="2.2"
            fill="transparent"
            className="photon-hit-path cursor-pointer"
            style={{ pointerEvents: "all" }}
            onClick={handleSunClick}
            role="button"
            tabIndex={0}
            aria-label="Learn about light absorption at leaves"
          />
        ))}
      </svg>

      <p className="photon-caption pointer-events-none absolute left-1/2 top-[34%] w-[min(90vw,16rem)] -translate-x-1/2 text-center">
        Light energy travels as photons.
      </p>
    </div>
  );
}
