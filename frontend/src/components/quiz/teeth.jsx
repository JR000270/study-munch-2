// A row of teeth, one per item in `flags`: true draws a white tooth, false draws a gap (just the outline).
// up: teeth point up, like a bottom jaw. dark: for use on a light background.
const W = 30, H = 32;

export default function Teeth({ flags, up = false, dark = false, className = "" }) {
  const base = up ? H - 1.5 : 1.5;
  const tip = up ? 1.5 : H - 1.5;
  const fill = dark ? "#2e1113" : "#fff";
  const outline = dark ? "#b98b78" : "#a8655a";

  return (
    <svg viewBox={`0 0 ${flags.length * W} ${H}`} preserveAspectRatio="xMinYMid meet" aria-hidden="true" className={className}>
      {flags.map((on, i) => (
        <path key={i} d={`M${i * W + 1.5} ${base} L${i * W + W / 2} ${tip} L${(i + 1) * W - 1.5} ${base} Z`}
          fill={on ? fill : "none"} stroke={on ? fill : outline} strokeWidth="1.5" strokeLinejoin="round" />
      ))}
    </svg>
  );
}
