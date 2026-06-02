"use client";

import { useEffect, useMemo, useState } from "react";

const WIDTH = 320;
const HEIGHT = 88;
const POINTS = 64;

function buildSinePath(phase: number): string {
  const amp = 22;
  const mid = HEIGHT / 2;
  const cycles = 2.2;
  const parts: string[] = [];

  for (let i = 0; i <= POINTS; i++) {
    const t = i / POINTS;
    const x = t * WIDTH;
    const y =
      mid +
      amp * Math.sin(t * Math.PI * 2 * cycles + phase);
    parts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return parts.join(" ");
}

export default function PhotonWaveAnimation() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    let frame = 0;
    let raf = 0;
    const tick = () => {
      frame += 0.07;
      setPhase(frame);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const path = useMemo(() => buildSinePath(phase), [phase]);
  const wavelengthX1 = WIDTH * 0.38;
  const wavelengthX2 = WIDTH * 0.62;
  const wavelengthY = HEIGHT / 2 + 32;

  return (
    <div className="relative w-full overflow-hidden rounded-xl bg-[#041612]/60 px-2 py-3 ring-1 ring-amber-400/15">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="h-auto w-full"
        aria-hidden
      >
        <defs>
          <linearGradient id="photon-wave-stroke" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.2" />
            <stop offset="35%" stopColor="#fde047" />
            <stop offset="70%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#fef08a" stopOpacity="0.25" />
          </linearGradient>
          <filter id="photon-wave-blur">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path
          d={path}
          fill="none"
          stroke="url(#photon-wave-stroke)"
          strokeWidth="3"
          strokeLinecap="round"
          filter="url(#photon-wave-blur)"
          className="photon-sine-wave"
        />
        <path
          d={path}
          fill="none"
          stroke="#fffbeb"
          strokeWidth="1"
          strokeLinecap="round"
          opacity={0.45}
        />
        <line
          x1={wavelengthX1}
          y1={wavelengthY}
          x2={wavelengthX2}
          y2={wavelengthY}
          stroke="#fde047"
          strokeWidth="1.2"
          opacity={0.85}
        />
        <polygon
          points={`${wavelengthX1},${wavelengthY - 3} ${wavelengthX1 - 4},${wavelengthY} ${wavelengthX1},${wavelengthY + 3}`}
          fill="#fde047"
        />
        <polygon
          points={`${wavelengthX2},${wavelengthY - 3} ${wavelengthX2 + 4},${wavelengthY} ${wavelengthX2},${wavelengthY + 3}`}
          fill="#fde047"
        />
      </svg>
      <p className="mt-1 text-center text-[10px] font-medium uppercase tracking-[0.18em] text-amber-200/70">
        wavelength
      </p>
      <p className="text-center text-xs font-medium text-emerald-100/80">
        Light as a wave
      </p>
    </div>
  );
}
