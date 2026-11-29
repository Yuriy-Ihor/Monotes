// Decorative band of thin wave lines behind the header (after Ukrainian Live Classic).
const W = 1280;
const H = 200;
const LINES = 22;
const STEPS = 40;

const paths = Array.from({ length: LINES }, (_, k) => {
  const ph = k * 0.18;
  const amp = H * 0.28 * (0.4 + 0.6 * Math.sin((k / LINES) * Math.PI));
  const pts = [];
  for (let i = 0; i <= STEPS; i++) {
    const t = i / STEPS;
    const env = Math.sin(Math.PI * t) ** 1.5;
    const y = H / 2 + amp * env * Math.sin(t * Math.PI * 3 + ph) * Math.cos(t * Math.PI * 1.2 - ph * 0.6);
    pts.push(`${Math.round(W * t)},${y.toFixed(1)}`);
  }
  return pts.join(' ');
});

export default function Waves() {
  return (
    <svg className="waves" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
      {paths.map((p, i) => <polyline key={i} points={p} />)}
    </svg>
  );
}
