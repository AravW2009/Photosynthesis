/** Decorative SVG layers for Calvin fixation stage */

export function CalvinStromaField() {
  const vesicles = [
    { cx: 42, cy: 48, rx: 28, ry: 14 },
    { cx: 268, cy: 62, rx: 32, ry: 16 },
    { cx: 280, cy: 148, rx: 24, ry: 12 },
    { cx: 48, cy: 162, rx: 26, ry: 13 },
    { cx: 160, cy: 178, rx: 36, ry: 14 },
  ];

  return (
    <g className="calvin-stroma-field" aria-hidden>
      <ellipse cx={160} cy={100} rx={120} ry={70} className="calvin-stroma-pool" />
      {vesicles.map((v, i) => (
        <ellipse key={i} cx={v.cx} cy={v.cy} rx={v.rx} ry={v.ry} className="calvin-stroma-vesicle" />
      ))}
      {Array.from({ length: 12 }, (_, i) => (
        <circle
          key={`dust-${i}`}
          cx={24 + (i * 27) % 280}
          cy={20 + ((i * 41) % 160)}
          r={0.8 + (i % 3) * 0.4}
          className="calvin-stroma-dust"
          style={{ animationDelay: `${i * 0.35}s` }}
        />
      ))}
    </g>
  );
}

export function CalvinReactionStage({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} className="calvin-reaction-stage" aria-hidden>
      <ellipse cx={0} cy={0} rx={52} ry={32} className="calvin-reaction-stage-glow" />
      <g className="calvin-reaction-stage-rotor">
        <ellipse cx={0} cy={0} rx={38} ry={22} fill="none" className="calvin-reaction-stage-ring" />
      </g>
    </g>
  );
}
