"use client";

import { CALVIN_DIAGRAM, lerpPoint } from "@/lib/calvinDiagramLayout";
import { calvinSegmentT } from "@/lib/calvinStage";

type Point = { x: number; y: number };

function quadPoint(start: Point, control: Point, end: Point, t: number): Point {
  const u = 1 - t;
  return {
    x: u * u * start.x + 2 * u * t * control.x + t * t * end.x,
    y: u * u * start.y + 2 * u * t * control.y + t * t * end.y,
  };
}

function PgaMolecule({
  x,
  y,
  opacity,
  pulse = 0,
}: {
  x: number;
  y: number;
  opacity: number;
  pulse?: number;
}) {
  const c1 = { x: x - 11, y: y + 3 };
  const c2 = { x, y: y - 9 };
  const c3 = { x: x + 11, y: y + 3 };
  const glow = 0.35 + pulse * 0.65;

  return (
    <g opacity={opacity} className="calvin-pga-molecule">
      <circle cx={x} cy={y} r={14 + pulse * 4} className="calvin-pga-molecule-glow" opacity={glow * 0.35} />
      <line x1={c1.x} y1={c1.y} x2={c2.x} y2={c2.y} className="calvin-pga-bond" />
      <line x1={c2.x} y1={c2.y} x2={c3.x} y2={c3.y} className="calvin-pga-bond" />
      <circle cx={c1.x - 5} cy={c1.y - 4} r={2.2} className="calvin-pga-oxygen" />
      <circle cx={c2.x} cy={c2.y - 6} r={2} className="calvin-pga-oxygen" />
      <circle cx={c3.x} cy={c3.y + 7} r={2.4} className="calvin-pga-phosphorus" />
      <circle cx={c1.x} cy={c1.y} r={3.4} className="calvin-pga-carbon" />
      <circle cx={c2.x} cy={c2.y} r={3.4} className="calvin-pga-carbon" />
      <circle cx={c3.x} cy={c3.y} r={3.4} className="calvin-pga-carbon" />
    </g>
  );
}

function G3pHexagon({ x, y, opacity, pulse = 0 }: { x: number; y: number; opacity: number; pulse?: number }) {
  const d = `M${x - 9},${y - 4} L${x},${y - 11} L${x + 8},${y - 6} L${x + 10},${y + 2} L${x + 2},${y + 10} L${x - 8},${y + 6} Z`;
  return (
    <g opacity={opacity}>
      <circle cx={x} cy={y} r={12 + pulse * 3} className="calvin-g3p-glow" opacity={0.25 + pulse * 0.35} />
      <path d={d} fill="url(#g3pGrad)" className="calvin-g3p-shape" />
    </g>
  );
}

function EnergyCarrier({
  x,
  y,
  kind,
  label,
  opacity,
  active,
}: {
  x: number;
  y: number;
  kind: "atp" | "nadph" | "adp" | "nadp";
  label: string;
  opacity: number;
  active?: boolean;
}) {
  const cls =
    kind === "atp" || kind === "adp"
      ? "calvin-carrier-atp"
      : kind === "nadph"
        ? "calvin-carrier-nadph"
        : "calvin-carrier-nadp";

  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity} className={cls}>
      {active && <circle r={9} className="calvin-carrier-trail" />}
      <circle r={5.5} className="calvin-carrier-core" />
      {kind === "nadph" && (
        <>
          <circle cx={-7} cy={-2} r={1.4} className="calvin-carrier-electron" />
          <circle cx={-5} cy={4} r={1.2} className="calvin-carrier-electron" />
          <circle cx={6} cy={-3} r={1.3} className="calvin-carrier-electron" />
        </>
      )}
      <text y={1.5} textAnchor="middle" className="calvin-carrier-label">
        {label}
      </text>
    </g>
  );
}

function ReactionBurst({ x, y, t }: { x: number; y: number; t: number }) {
  if (t <= 0 || t >= 1) return null;
  const scale = 0.4 + t * 1.6;
  const opacity = (1 - t) * 0.75;
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <circle r={18 * scale} className="calvin-reaction-burst" />
      <circle r={11 * scale} className="calvin-reaction-burst-inner" />
    </g>
  );
}

export function calvinReductionCaption(ms: number): string {
  if (ms < 1600) return "Two 3-PGA molecules from carbon fixation await reduction.";
  if (ms < 4300) return "ATP adds phosphate energy to 3-PGA — ATP → ADP.";
  if (ms < 7700) return "NADPH donates high-energy electrons — NADPH → NADP⁺.";
  if (ms < 10800) return "3-PGA is reduced to G3P, a high-energy 3-carbon sugar.";
  if (ms < 13200) return "After 3 turns of the cycle, 6 G3P are produced from 3 CO₂.";
  if (ms < 15600) return "1 G3P exits the cycle to build glucose and other sugars.";
  if (ms < 17600) return "5 G3P remain in the cycle for RuBP regeneration.";
  return "Reduction: ATP and NADPH convert 3-PGA into high-energy G3P.";
}

export default function CalvinReductionStage({ ms }: { ms: number }) {
  const s2Atp = calvinSegmentT(ms, 1600, 4300);
  const s2Nadph = calvinSegmentT(ms, 4300, 7700);
  const s2React = calvinSegmentT(ms, 7700, 9200);
  const s2G3p = calvinSegmentT(ms, 7700, 10800);
  const s2Byprod = calvinSegmentT(ms, 9200, 11200);
  const s2Scale = calvinSegmentT(ms, 10800, 13200);
  const s2Exit = calvinSegmentT(ms, 13200, 15600);
  const s2Remain = calvinSegmentT(ms, 15600, 17600);

  const pgaL = { x: CALVIN_DIAGRAM.pgaLeft.x - 4, y: CALVIN_DIAGRAM.pgaLeft.y };
  const pgaR = { x: CALVIN_DIAGRAM.pgaRight.x + 4, y: CALVIN_DIAGRAM.pgaRight.y };

  const atpStartL = { x: 28, y: 52 };
  const atpStartR = { x: 292, y: 52 };
  const atpCtrlL = { x: 52, y: 88 };
  const atpCtrlR = { x: 268, y: 88 };
  const atpL = quadPoint(atpStartL, atpCtrlL, pgaL, s2Atp);
  const atpR = quadPoint(atpStartR, atpCtrlR, pgaR, s2Atp);

  const nadphStartL = { x: 28, y: 146 };
  const nadphStartR = { x: 292, y: 146 };
  const nadphCtrlL = { x: 50, y: 118 };
  const nadphCtrlR = { x: 270, y: 118 };
  const nadphL = quadPoint(nadphStartL, nadphCtrlL, pgaL, s2Nadph);
  const nadphR = quadPoint(nadphStartR, nadphCtrlR, pgaR, s2Nadph);

  const adpL = lerpPoint(pgaL, { x: pgaL.x - 22, y: pgaL.y - 32 }, s2Byprod);
  const adpR = lerpPoint(pgaR, { x: pgaR.x + 22, y: pgaR.y - 32 }, s2Byprod);
  const nadpL = lerpPoint(pgaL, { x: pgaL.x - 18, y: pgaL.y + 30 }, s2Byprod);
  const nadpR = lerpPoint(pgaR, { x: pgaR.x + 18, y: pgaR.y + 30 }, s2Byprod);

  const six = [
    { x: 130, y: 64 },
    { x: 145, y: 55 },
    { x: 162, y: 60 },
    { x: 174, y: 75 },
    { x: 157, y: 86 },
    { x: 138, y: 82 },
  ];
  const exit = lerpPoint(six[0], { x: 252, y: 38 }, s2Exit);

  const reactPulse = Math.sin(s2React * Math.PI);
  const pgaPulse = Math.max(s2Atp, s2Nadph) * (1 - s2G3p);
  const showAtpTravel = s2Atp > 0.02 && s2Atp < 0.96 && s2Byprod < 0.15;
  const showNadphTravel = s2Nadph > 0.02 && s2Nadph < 0.96 && s2Byprod < 0.15;
  const showAtpDocked = s2Atp >= 0.96 && s2Nadph > 0.05 && s2Byprod < 0.12;
  const showNadphDocked = s2Nadph >= 0.96 && s2React < 0.12 && s2Byprod < 0.12;

  return (
    <g className="calvin-reduction-stage">
      <text x={160} y={24} textAnchor="middle" className="calvin-stage2-title">
        Stage 2: Reduction
      </text>

      <text x={30} y={40} className="calvin-flow-label" opacity={1 - s2Atp * 0.5}>
        ATP from light-dependent reactions
      </text>
      <text x={182} y={48} className="calvin-flow-note" opacity={0.4 + s2Atp * 0.6}>
        ATP adds phosphate energy · ATP → ADP
      </text>

      <text x={30} y={156} className="calvin-flow-label calvin-flow-label--nadph" opacity={1 - s2Nadph * 0.5}>
        NADPH from light-dependent reactions
      </text>
      <text x={174} y={148} className="calvin-flow-note calvin-flow-note--nadph" opacity={0.4 + s2Nadph * 0.6}>
        NADPH donates electrons · NADPH → NADP⁺
      </text>

      <path
        d={`M${atpStartL.x},${atpStartL.y} Q${atpCtrlL.x},${atpCtrlL.y} ${pgaL.x},${pgaL.y}`}
        className="calvin-reduction-path calvin-reduction-path--atp"
        opacity={0.15 + s2Atp * 0.35}
      />
      <path
        d={`M${atpStartR.x},${atpStartR.y} Q${atpCtrlR.x},${atpCtrlR.y} ${pgaR.x},${pgaR.y}`}
        className="calvin-reduction-path calvin-reduction-path--atp"
        opacity={0.15 + s2Atp * 0.35}
      />
      <path
        d={`M${nadphStartL.x},${nadphStartL.y} Q${nadphCtrlL.x},${nadphCtrlL.y} ${pgaL.x},${pgaL.y}`}
        className="calvin-reduction-path calvin-reduction-path--nadph"
        opacity={0.15 + s2Nadph * 0.35}
      />
      <path
        d={`M${nadphStartR.x},${nadphStartR.y} Q${nadphCtrlR.x},${nadphCtrlR.y} ${pgaR.x},${pgaR.y}`}
        className="calvin-reduction-path calvin-reduction-path--nadph"
        opacity={0.15 + s2Nadph * 0.35}
      />

      <PgaMolecule x={pgaL.x} y={pgaL.y} opacity={1 - s2G3p} pulse={pgaPulse} />
      <PgaMolecule x={pgaR.x} y={pgaR.y} opacity={1 - s2G3p} pulse={pgaPulse} />

      <G3pHexagon x={pgaL.x} y={pgaL.y} opacity={s2G3p} pulse={reactPulse} />
      <G3pHexagon x={pgaR.x} y={pgaR.y} opacity={s2G3p} pulse={reactPulse} />

      <ReactionBurst x={pgaL.x} y={pgaL.y} t={s2React} />
      <ReactionBurst x={pgaR.x} y={pgaR.y} t={s2React} />

      {showAtpTravel && (
        <>
          <EnergyCarrier x={atpL.x} y={atpL.y} kind="atp" label="ATP" opacity={1 - s2Byprod} active={s2Atp < 0.98} />
          <EnergyCarrier x={atpR.x} y={atpR.y} kind="atp" label="ATP" opacity={1 - s2Byprod} active={s2Atp < 0.98} />
        </>
      )}
      {showAtpDocked && (
        <>
          <EnergyCarrier x={pgaL.x + 14} y={pgaL.y - 12} kind="atp" label="ATP" opacity={0.85 * (1 - s2Byprod * 4)} />
          <EnergyCarrier x={pgaR.x - 14} y={pgaR.y - 12} kind="atp" label="ATP" opacity={0.85 * (1 - s2Byprod * 4)} />
        </>
      )}

      {showNadphTravel && (
        <>
          <EnergyCarrier x={nadphL.x} y={nadphL.y} kind="nadph" label="NADPH" opacity={1 - s2Byprod} active={s2Nadph < 0.96} />
          <EnergyCarrier x={nadphR.x} y={nadphR.y} kind="nadph" label="NADPH" opacity={1 - s2Byprod} active={s2Nadph < 0.96} />
        </>
      )}
      {showNadphDocked && (
        <>
          <EnergyCarrier x={pgaL.x - 14} y={pgaL.y + 12} kind="nadph" label="NADPH" opacity={0.85 * (1 - s2Byprod * 4)} />
          <EnergyCarrier x={pgaR.x + 14} y={pgaR.y + 12} kind="nadph" label="NADPH" opacity={0.85 * (1 - s2Byprod * 4)} />
        </>
      )}

      {s2Byprod > 0.05 && (
        <>
          <EnergyCarrier x={adpL.x} y={adpL.y} kind="adp" label="ADP" opacity={s2Byprod} />
          <EnergyCarrier x={adpR.x} y={adpR.y} kind="adp" label="ADP" opacity={s2Byprod} />
          <EnergyCarrier x={nadpL.x} y={nadpL.y} kind="nadp" label="NADP⁺" opacity={s2Byprod} />
          <EnergyCarrier x={nadpR.x} y={nadpR.y} kind="nadp" label="NADP⁺" opacity={s2Byprod} />
        </>
      )}

      <text x={pgaL.x} y={pgaL.y + 22} textAnchor="middle" className="calvin-mol-label">
        {s2G3p < 0.45 ? "3-PGA" : "G3P"}
      </text>
      <text x={pgaR.x} y={pgaR.y + 22} textAnchor="middle" className="calvin-mol-label">
        {s2G3p < 0.45 ? "3-PGA" : "G3P"}
      </text>

      <text x={20} y={22} className="calvin-scale-title" opacity={s2Scale}>
        After 3 turns of the Calvin Cycle:
      </text>
      <text x={20} y={30} className="calvin-scale-note" opacity={s2Scale}>
        3 CO₂ molecules enter
      </text>
      <text x={20} y={38} className="calvin-scale-note" opacity={s2Scale}>
        6 G3P molecules are produced
      </text>
      {six.map((g, i) => (
        <circle key={i} cx={g.x} cy={g.y} r={4} fill="#c084fc" opacity={s2Scale} />
      ))}

      <circle cx={exit.x} cy={exit.y} r={4} fill="#e9d5ff" opacity={s2Exit} className="calvin-g3p-exit" />
      <text x={210} y={22} className="calvin-flow-note calvin-flow-note--exit" opacity={s2Exit}>
        1 G3P exits
      </text>
      <text x={210} y={30} className="calvin-flow-note calvin-flow-note--exit-sub" opacity={s2Exit}>
        Used to build glucose, cellulose, or starch
      </text>

      <text x={104} y={112} className="calvin-flow-note calvin-flow-note--remain" opacity={s2Remain}>
        5 G3P stay in the cycle
      </text>
      <text x={104} y={120} className="calvin-flow-note calvin-flow-note--remain-sub" opacity={s2Remain}>
        Used later to regenerate RuBP
      </text>
    </g>
  );
}
