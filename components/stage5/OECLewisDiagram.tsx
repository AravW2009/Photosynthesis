/** Schematic Lewis-style diagram for the Mn₄CaO₅ oxygen-evolving cluster */

function LonePairs({
  cx,
  cy,
  pairs,
}: {
  cx: number;
  cy: number;
  pairs: [number, number][];
}) {
  return (
    <>
      {pairs.map(([dx, dy], i) => (
        <g key={i}>
          <circle cx={cx + dx - 3} cy={cy + dy} r={2.2} className="oec-lewis-dot" />
          <circle cx={cx + dx + 3} cy={cy + dy} r={2.2} className="oec-lewis-dot" />
        </g>
      ))}
    </>
  );
}

function AtomNode({
  x,
  y,
  symbol,
  fill,
  stroke,
  r = 22,
}: {
  x: number;
  y: number;
  symbol: string;
  fill: string;
  stroke: string;
  r?: number;
}) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={fill} stroke={stroke} strokeWidth={2} />
      <text
        x={x}
        y={y + 5}
        textAnchor="middle"
        className="oec-lewis-symbol"
        fill="#f8fafc"
      >
        {symbol}
      </text>
    </g>
  );
}

export default function OECLewisDiagram() {
  return (
    <svg
      viewBox="0 0 320 240"
      className="oec-lewis-diagram w-full max-w-sm"
      role="img"
      aria-label="Lewis-style schematic of the Mn4CaO5 cluster"
    >
      <defs>
        <linearGradient id="oec-bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(15, 118, 110, 0.35)" />
          <stop offset="100%" stopColor="rgba(3, 15, 12, 0.6)" />
        </linearGradient>
      </defs>
      <rect
        x={8}
        y={8}
        width={304}
        height={224}
        rx={12}
        fill="url(#oec-bg)"
        stroke="rgba(45, 212, 191, 0.25)"
        strokeWidth={1}
      />

      {/* Bridging bonds */}
      <g className="oec-lewis-bond" strokeWidth={2.5} strokeLinecap="round">
        <line x1={160} y1={72} x2={108} y2={108} />
        <line x1={160} y1={72} x2={212} y2={108} />
        <line x1={108} y1={108} x2={160} y2={148} />
        <line x1={212} y1={108} x2={160} y2={148} />
        <line x1={108} y1={108} x2={72} y2={148} />
        <line x1={212} y1={108} x2={248} y2={148} />
        <line x1={160} y1={148} x2={160} y2={188} />
        <line x1={160} y1={108} x2={160} y2={72} />
      </g>

      <AtomNode x={160} y={56} symbol="Ca" fill="#166534" stroke="#4ade80" r={20} />
      <text x={160} y={86} textAnchor="middle" className="oec-lewis-charge" fill="#86efac">
        Ca²⁺
      </text>

      <AtomNode x={88} y={108} symbol="Mn" fill="#4c1d95" stroke="#a78bfa" />
      <AtomNode x={232} y={108} symbol="Mn" fill="#5b21b6" stroke="#8b5cf6" />
      <AtomNode x={72} y={168} symbol="Mn" fill="#6d28d9" stroke="#c4b5fd" />
      <AtomNode x={248} y={168} symbol="Mn" fill="#4c1d95" stroke="#a78bfa" />

      <AtomNode x={160} y={108} symbol="O" fill="#7f1d1d" stroke="#f87171" r={18} />
      <AtomNode x={160} y={168} symbol="O" fill="#991b1b" stroke="#ef4444" r={18} />
      <AtomNode x={160} y={208} symbol="O" fill="#991b1b" stroke="#ef4444" r={16} />

      <LonePairs
        cx={160}
        cy={208}
        pairs={[
          [-14, -10],
          [14, -10],
          [0, 12],
        ]}
      />
      <LonePairs cx={72} cy={168} pairs={[[-18, 0], [0, -16]]} />
      <LonePairs cx={248} cy={168} pairs={[[18, 0], [0, -16]]} />

      <text x={160} y={228} textAnchor="middle" className="oec-lewis-caption" fill="#99f6e4">
        μ-oxo bridges (O²⁻) link Mn centers; Ca²⁺ stabilizes the core
      </text>
    </svg>
  );
}
