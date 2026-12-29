/**
 * Luna's Dust Jar's motif: grains of dust drifting down behind the page. Purely decorative, still
 * (not removed) under reduced motion. Fixed numbers, so the server and browser render the same thing.
 */
const COLORS = ["#ffd77a", "#f0abfc", "#ffffff", "#e5cdfe"];
const GRAINS = [
  [4, 18, 5, 26, 0, 24], [10, 66, 3, 21, 7, -18], [17, 38, 4, 29, 13, 30], [25, 84, 3, 23, 3, -26],
  [32, 12, 4, 27, 16, 18], [40, 56, 5, 31, 9, -30], [48, 92, 3, 20, 1, 22], [55, 28, 4, 26, 18, -20],
  [62, 74, 5, 30, 5, 28], [70, 14, 3, 22, 14, -24], [77, 46, 4, 25, 8, 20], [84, 88, 3, 28, 20, -18],
  [90, 24, 5, 27, 4, 26], [96, 62, 3, 24, 12, -22],
];

export function DustFall() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
      <div className="absolute left-1/2 top-24 h-72 w-[42rem] max-w-[120vw] -translate-x-1/2">
        <div className="glow-pulse h-full w-full rounded-full bg-violet/25 blur-3xl" />
      </div>
      {GRAINS.map(([left, rest, s, dur, delay, sway], i) => (
        <span
          key={i}
          className="grain"
          style={
            {
              left: `${left}%`,
              "--rest": rest,
              "--s": `${s}px`,
              "--c": COLORS[i % COLORS.length],
              "--dur": `${dur}s`,
              "--delay": `-${delay}s`,
              "--sway": `${sway}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
