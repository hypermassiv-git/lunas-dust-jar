/**
 * The jar every page shares. It always holds 100 grains, so one grain is 1% of the DUST in it.
 * Burned grains float off the top; the lid closes when the DUST is locked.
 */
const COLORS = ["#ffd77a", "#f0abfc", "#ffffff", "#e5cdfe", "#ffd77a", "#c98bff"];

const GRAINS = (() => {
  const out: { x: number; y: number; r: number; c: string }[] = [];
  for (let row = 0; out.length < 100; row++) {
    const wide = row % 2 === 0;
    const n = Math.min(wide ? 11 : 10, 100 - out.length);
    // A short top row sits in the middle, like a heap.
    const skip = Math.floor(((wide ? 11 : 10) - n) / 2);
    for (let i = 0; i < n; i++) {
      const k = out.length;
      out.push({
        x: (wide ? 35 : 42.5) + (i + skip) * 15 + ((k * 7) % 5) * 0.6 - 1.2,
        y: 236 - row * 13 + ((k * 3) % 4) * 0.7,
        r: 5.6 + ((k * 5) % 4) * 0.45,
        c: COLORS[(k * 11 + row) % COLORS.length],
      });
    }
  }
  return out;
})();

const BODY = "M74 48h72v14c30 8 50 28 50 58v114a16 16 0 0 1-16 16H40a16 16 0 0 1-16-16V120c0-30 20-50 50-58z";

export function Jar({ kept, closed = false, label, className = "" }: { kept: number; closed?: boolean; label: string; className?: string }) {
  const count = Math.round(Math.min(1, Math.max(0, kept)) * 100);
  return (
    <svg viewBox="0 -14 220 270" className={`overflow-visible ${className}`} role="img" aria-label={label} data-kept={count}>
      <defs>
        <linearGradient id="jar-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.16" />
          <stop offset="0.5" stopColor="#b16eff" stopOpacity="0.08" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id="jar-cork" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9a06c" />
          <stop offset="1" stopColor="#9c6238" />
        </linearGradient>
      </defs>
      <path d={BODY} fill="url(#jar-glass)" />
      {GRAINS.map((g, i) => (
        <circle
          key={i}
          className="jar-grain"
          data-gone={i >= count}
          cx={g.x.toFixed(1)}
          cy={g.y.toFixed(1)}
          r={g.r.toFixed(1)}
          fill={g.c}
          style={{ transitionDelay: `${(i % 7) * 25}ms` }}
        />
      ))}
      <path d={BODY} fill="none" stroke="#e5cdfe" strokeOpacity="0.65" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M40 118c2-18 12-30 28-37" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="5" strokeLinecap="round" />
      <g className="jar-lid" data-open={!closed}>
        <rect x="70" y="22" width="80" height="27" rx="8" fill="url(#jar-cork)" />
        <rect x="76" y="27" width="68" height="4" rx="2" fill="#fff" fillOpacity="0.25" />
      </g>
    </svg>
  );
}
