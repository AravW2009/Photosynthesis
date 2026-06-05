"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  buildFanPath,
  PHOTON_IMPACT_SVG,
  SUN_BEAM_SVG,
  SUN_CENTER,
  SUN_HALO_RADII,
  WAVE_RAYS,
  type WaveRayConfig,
} from "@/lib/photonWavePaths";
import { layerOpacities } from "@/lib/journeyProgress";
import { canOpenPhotonModal } from "@/lib/photonInteraction";
import { progressStore } from "@/lib/progressStore";
import { stage1TransitionVisuals } from "@/lib/stage1Transition";

interface PhotonWaveRaysProps {
  onPhotonClick?: () => void;
}

function WaveRay({
  config,
  path,
  showLabel,
  clicksEnabled,
  onPhotonClick,
}: {
  config: WaveRayConfig;
  path: string;
  showLabel: boolean;
  clicksEnabled: boolean;
  onPhotonClick?: () => void;
}) {
  const labelX = config.startX + (config.ctrlX - config.startX) * 0.35;
  const labelY = config.startY + (config.ctrlY - config.startY) * 0.35;

  const handleRayClick = (e: React.MouseEvent) => {
    if (!canOpenPhotonModal()) return;
    e.stopPropagation();
    onPhotonClick?.();
  };

  return (
    <g>
      <path
        d={path}
        fill="none"
        stroke="#fbbf24"
        strokeWidth={config.strokeWidth * 2.4}
        strokeLinecap="round"
        opacity={0.22}
        className="photon-ray-glow pointer-events-none"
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
        strokeWidth={config.strokeWidth * 0.38}
        strokeLinecap="round"
        opacity={0.82}
        className="photon-ray-core pointer-events-none"
      />
      {clicksEnabled && (
        <path
          d={path}
          fill="none"
          stroke="transparent"
          strokeWidth={5.5}
          strokeLinecap="round"
          className="photon-ray-hit photon-hit-path cursor-pointer"
          style={{ pointerEvents: "stroke" }}
          onClick={handleRayClick}
          onKeyDown={(e) => {
            if (!canOpenPhotonModal()) return;
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onPhotonClick?.();
            }
          }}
          role="button"
          tabIndex={0}
          aria-label="Learn about photons and light waves"
        />
      )}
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

function SunStack() {
  return (
    <g className="photon-sun-stack pointer-events-none" aria-hidden>
      {SUN_HALO_RADII.map((radius, index) => (
        <circle
          key={radius}
          cx={SUN_CENTER.cx}
          cy={SUN_CENTER.cy}
          r={radius}
          fill="none"
          stroke="rgba(253, 224, 71, 0.28)"
          strokeWidth={0.35}
          className="photon-sun-halo photon-sun-pulse"
          style={{ animationDelay: `${index * 0.45}s` }}
        />
      ))}
      <circle
        cx={SUN_BEAM_SVG.cx}
        cy={SUN_BEAM_SVG.cy}
        r={SUN_BEAM_SVG.r}
        fill="url(#photon-sun-beam-gradient)"
        className="photon-sun-disc photon-sun-pulse"
      />
    </g>
  );
}

export default function PhotonWaveRays({ onPhotonClick }: PhotonWaveRaysProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const bundleRef = useRef<HTMLDivElement>(null);
  const [clicksEnabled, setClicksEnabled] = useState(false);
  const paths = useMemo(() => WAVE_RAYS.map((ray) => buildFanPath(ray)), []);

  useEffect(() => {
    const root = rootRef.current;
    const bundle = bundleRef.current;
    if (!root || !bundle) return;
    const sync = () => {
      const zoom = progressStore.zoom;
      const layers = layerOpacities(
        zoom,
        progressStore.chloroplastFocus,
        progressStore.thylakoidFocus,
        progressStore.stromaFocus
      );
      const stage1 = stage1TransitionVisuals(zoom);
      const opacity = layers.photons;
      root.style.opacity = String(opacity);
      root.style.visibility = opacity > 0.03 ? "visible" : "hidden";

      bundle.style.transform = `translateY(${stage1.bundleTranslateY}%) scale(${stage1.bundleScale})`;
      bundle.style.transformOrigin = `${SUN_CENTER.cx}% ${SUN_CENTER.cy}%`;

      const enabled = canOpenPhotonModal();
      root.dataset.rayClicksEnabled = enabled ? "1" : "0";
      setClicksEnabled(enabled);
    };
    sync();
    return progressStore.subscribe(sync);
  }, []);

  return (
    <div
      ref={rootRef}
      className="journey-photon-layer pointer-events-none absolute inset-0 z-[12]"
      data-ray-clicks-enabled="0"
      aria-hidden
    >
      <div ref={bundleRef} className="photon-bundle-inner absolute inset-0">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="xMidYMid meet"
          className="h-full w-full"
        >
          <defs>
            <radialGradient id="photon-sun-beam-gradient" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fef9c3" stopOpacity="1" />
              <stop offset="35%" stopColor="#fde047" stopOpacity="0.95" />
              <stop offset="72%" stopColor="#fbbf24" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="photon-ray-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" stopOpacity="0.95" />
              <stop offset="45%" stopColor="#fde047" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.55" />
            </linearGradient>
            <filter id="photon-ray-illuminate" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="0.45" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <SunStack />

          <g className="photon-rays-layer" filter="url(#photon-ray-illuminate)">
            {WAVE_RAYS.map((ray, i) => (
              <WaveRay
                key={ray.id}
                config={ray}
                path={paths[i]}
                showLabel={ray.id === "ray-heroLeafTop"}
                clicksEnabled={clicksEnabled}
                onPhotonClick={onPhotonClick}
              />
            ))}
          </g>

          {PHOTON_IMPACT_SVG.map((impact) => (
            <g key={impact.key} className="pointer-events-none">
              <circle
                cx={impact.x}
                cy={impact.y}
                r="2.8"
                fill="rgba(253, 224, 71, 0.18)"
                className="photon-leaf-impact"
              />
              <circle
                cx={impact.x}
                cy={impact.y}
                r="1.1"
                fill="rgba(254, 240, 138, 0.72)"
                className="photon-leaf-impact"
              />
            </g>
          ))}
        </svg>

        <p className="photon-caption pointer-events-none absolute left-1/2 top-[34%] w-[min(90vw,16rem)] -translate-x-1/2 text-center">
          Light energy travels as photons.
        </p>
      </div>
    </div>
  );
}
