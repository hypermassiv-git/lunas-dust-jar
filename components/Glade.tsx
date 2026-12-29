/** The painted parts of the home page's opening: a night glade, and Luna's glass jar in front of and behind the DUST. */

/** Fixed "random" numbers, so the server and the browser paint the same leaves. */
const at = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return Math.round((v - Math.floor(v)) * 1000) / 1000; };

/** A bough of many small leaves around a few centres, so its edge looks full and uneven. */
function Leaves({ boughs, fill, seed }: { boughs: number[][]; fill: string; seed: number }) {
  return (
    <g fill={fill}>
      {boughs.flatMap(([x, y, r], b) =>
        Array.from({ length: Math.round(r / 2.4) }, (_, i) => {
          const a = at(i, seed + b) * 6.283, d = Math.sqrt(at(i, seed + b + 40)) * r, s = 9 + at(i, seed + b + 80) * 17;
          return <ellipse key={`${b}-${i}`} cx={Math.round(x + Math.cos(a) * d)} cy={Math.round(y + Math.sin(a) * d * 0.72)} rx={s} ry={s * 0.62} transform={`rotate(${Math.round(at(i, seed + 7) * 150 - 75)} ${Math.round(x + Math.cos(a) * d)} ${Math.round(y + Math.sin(a) * d * 0.72)})`} />;
        }),
      )}
    </g>
  );
}

function Tree({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 420 900" preserveAspectRatio="xMinYMax meet" className={`absolute bottom-0 h-full w-auto ${className}`} aria-hidden>
      <defs>
        <linearGradient id="bark" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0a0120" />
          <stop offset="0.6" stopColor="#160538" />
          <stop offset="1" stopColor="#4a2180" />
        </linearGradient>
      </defs>
      <Leaves seed={3} fill="#2a0f60" boughs={[[70, 110, 150], [220, 80, 120], [320, 120, 70], [170, 220, 90], [270, 200, 60]]} />
      <path d="M0 900V240c30 40 44 60 60 60 34-10 90-70 196-124-62 54-112 104-136 148-14 30-6 60 0 92 40-34 96-56 170-52-70 18-128 48-160 98-8 60 4 132 22 206 16 70 46 150 108 232z" fill="url(#bark)" />
      <path d="M96 520c-18 70-12 180 22 300M60 470c-20 100-24 230-6 380" fill="none" stroke="#3b1470" strokeWidth="4" strokeLinecap="round" opacity="0.5" />
      <Leaves seed={11} fill="#14043a" boughs={[[20, 60, 160], [150, 20, 130], [280, 10, 90], [60, 200, 80]]} />
      <g className="max-sm:hidden"><Leaves seed={15} fill="#14043a" boughs={[[300, 366, 44]]} /></g>
    </svg>
  );
}

/** Grass along the ground, with a few glowing mushrooms near the jar. */
function Undergrowth() {
  return (
    <svg viewBox="0 0 1600 150" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-6 h-40 w-full" aria-hidden>
      <defs>
        <radialGradient id="spore">
          <stop offset="0" stopColor="#ffc9f4" stopOpacity="0.55" />
          <stop offset="0.4" stopColor="#d77bff" stopOpacity="0.2" />
          <stop offset="1" stopColor="#d77bff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="cap" cx="0.5" cy="0.9" r="0.9">
          <stop offset="0" stopColor="#fff0c8" />
          <stop offset="0.5" stopColor="#f09bff" />
          <stop offset="1" stopColor="#7c3bd0" />
        </radialGradient>
      </defs>
      {[["#2c0f63", 30, 0], ["#180541", 0, 200]].map(([fill, up, k]) => (
        <path
          key={String(fill)}
          fill={String(fill)}
          d={Array.from({ length: 190 }, (_, i) => {
            const x = Math.round(i * 8.5 + at(i, Number(k)) * 10), h = Math.round(24 + at(i, Number(k) + 1) * 44), lean = Math.round((at(i, Number(k) + 2) - 0.5) * 34);
            return `M${x} 150Q${x + 2} ${150 - Number(up) - h / 2} ${x + lean} ${150 - Number(up) - h}Q${x + 7} ${150 - Number(up) - h / 2} ${x + 9} 150z`;
          }).join("")}
        />
      ))}
      {[[676, 1], [656, 0.62], [470, 0.7], [1290, 0.9], [1312, 0.6], [310, 0.8], [936, 0.8], [962, 0.55]].map(([x, s], i) => (
        <g key={x} className={i > 5 ? "sm:hidden" : undefined} transform={`translate(${x} 128) scale(${s})`}>
          <circle cy="-26" r="64" fill="url(#spore)" />
          <path d="M-4 0c1-12 0-18-1-26H5c-1 8-2 14-1 26z" fill="#e9d4ff" />
          <path d="M-22-22c0-16 10-24 22-24s22 8 22 24c-12 5-32 5-44 0z" fill="url(#cap)" />
          <g fill="#fff" opacity="0.75"><circle cx="-8" cy="-34" r="2.6" /><circle cx="5" cy="-39" r="2" /><circle cx="11" cy="-29" r="2.2" /></g>
        </g>
      ))}
    </svg>
  );
}

/** The painted night glade. It hangs from the bottom of the stage, so the pool of light is always under the jar.
    `--h` is its height: the light sits 15% up from the bottom edge, and the picture is never narrower than the screen,
    whether that is the wide painting (16:9) or the portrait one for smaller screens (9:16). */
export function Glade() {
  return (
    <div
      className="pointer-events-none absolute left-1/2 -z-10 h-(--h) w-screen -translate-x-1/2 overflow-hidden [--h:max(46rem,178.5vw)] lg:[--h:max(60rem,56.3vw)]"
      style={{ bottom: "calc(1.5rem - var(--h) * 0.155)", mask: "linear-gradient(transparent, #000 14%, #000 82%, transparent)" }}
      aria-hidden
    >
      {/* Phones and upright tablets get the portrait painting, with the light in the same place. */}
      <picture>
        <source media="(max-width: 1023px)" srcSet="/art/home/glade-phone.jpg" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/home/glade.jpg" alt="" className="size-full object-cover" />
      </picture>
      {/* The light the DUST throws: on the sky once it is out of the jar, and on the ground while it is in. */}
      <div className="absolute bottom-[34%] left-1/2 h-[46%] w-[46rem] max-w-[130vw] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(214,160,255,0.5),transparent)]" style={{ opacity: 0.25 }} data-light="sky" />
      <div className="absolute bottom-0 left-1/2 h-[24rem] w-[44rem] max-w-[190vw] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(255,196,100,0.45),rgba(214,110,255,0.2)_45%,transparent)]" data-light="jar" />
    </div>
  );
}

/** The first, drawn version of the glade, kept so it can come back: in MagicJar, put <DrawnGlade /> first in the section and take <Glade /> out of the stage. */
export function DrawnGlade() {
  return (
    <div className="pointer-events-none absolute bottom-10 left-1/2 -top-20 -z-10 w-screen -translate-x-1/2 overflow-hidden" style={{ mask: "linear-gradient(#000 90%, transparent)" }} aria-hidden>
      <div className="absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_62%,#5a2aa6_0%,#2c0d63_45%,transparent_100%)] opacity-80" />
      {/* Moonlight, and the light the DUST throws once it is out of the jar. */}
      <div className="absolute left-1/2 top-[34%] h-[56%] w-[46rem] max-w-[130vw] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(214,160,255,0.5),transparent)]" style={{ opacity: 0.25 }} data-light="sky" />
      <svg viewBox="0 0 1600 500" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 h-[62%] w-full">
        <path d="M0 330c120-70 190-20 280-60 90-44 150-10 240-34 110-30 190 30 300 6 120-26 180-40 290-2 100 30 170-20 260 16 90 30 150 4 230 50v194H0z" fill="#3a1678" opacity="0.55" />
        <path d="M0 372c60-60 80-120 100-120s30 60 60 84c20-70 40-110 56-110s36 66 60 106c60-20 120 10 190 6 90-6 160 20 260 16 100-4 210-14 300 0 60 8 100-10 150-30 20-60 36-100 52-100s34 60 50 92c26-60 44-124 62-124s40 90 70 140c60 10 130 0 190 24v144H0z" fill="#260b58" opacity="0.85" />
        <path d="M0 440c260-50 480-66 800-66s560 20 800 66v60H0z" fill="#190540" />
      </svg>
      <Tree className="left-0 -translate-x-[70%] sm:-translate-x-[34%] lg:-translate-x-[8%]" />
      <Tree className="right-0 -scale-x-100 max-sm:translate-x-[70%] max-lg:translate-x-[34%] lg:translate-x-[8%]" />
      {/* Beams of moonlight through the leaves. */}
      {[[-34, 30], [-24, 52], [-13, 26], [-4, 40]].map(([turn, wide]) => (
        <div key={turn} className="absolute top-0 left-[26%] h-[88%] origin-top bg-gradient-to-b from-transparent via-[#cdb4ff]/18 to-transparent" style={{ width: wide * 6, mask: "linear-gradient(90deg, transparent, #000 50%, transparent)", transform: `translateX(-50%) rotate(${turn}deg)` }} />
      ))}
      <Undergrowth />
      {/* The jar's light on the ground. */}
      <div className="absolute -bottom-10 left-1/2 h-[30rem] w-[52rem] max-w-[190vw] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(255,196,100,0.62),rgba(214,110,255,0.3)_42%,transparent)]" data-light="jar" />
    </div>
  );
}

const BODY = "M52 30v14c0 12-10 17-22 26C16 80 10 94 10 112v66c0 24 14 36 40 36h80c26 0 40-12 40-36v-66c0-18-6-32-20-42-12-9-22-14-22-26V30z";

export function GlassBack({ cold = false }: { cold?: boolean }) {
  return (
    <svg viewBox="0 0 180 226" className="block w-full overflow-visible" aria-hidden>
      <defs>
        <radialGradient id="jar-shadow">
          <stop offset="0" stopColor="#1d0630" stopOpacity="0.85" />
          <stop offset="0.62" stopColor="#1d0630" stopOpacity="0.6" />
          <stop offset="1" stopColor="#1d0630" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="jar-light" cx="0.5" cy="0.78" r="0.7">
          <stop offset="0" stopColor="#ffd98a" stopOpacity="0.75" />
          <stop offset="0.45" stopColor="#c77bff" stopOpacity="0.38" />
          <stop offset="1" stopColor="#6a35c9" stopOpacity="0.12" />
        </radialGradient>
        <radialGradient id="jar-light-cold" cx="0.5" cy="0.78" r="0.7">
          <stop offset="0" stopColor="#c7deff" stopOpacity="0.7" />
          <stop offset="0.45" stopColor="#4a8cff" stopOpacity="0.4" />
          <stop offset="1" stopColor="#1d56ab" stopOpacity="0.16" />
        </radialGradient>
      </defs>
      <ellipse cx="90" cy="213" rx="112" ry="17" fill="url(#jar-shadow)" />
      <path d={BODY} fill="#1a0640" opacity="0.5" />
      <path d={BODY} fill={cold ? "url(#jar-light-cold)" : "url(#jar-light)"} data-light="jar" />
      <ellipse cx="90" cy="30" rx="38" ry="7" fill="#12022e" opacity="0.7" />
    </svg>
  );
}

export function GlassFront() {
  return (
    <svg viewBox="0 0 180 226" className="block w-full overflow-visible" aria-hidden>
      <defs>
        <linearGradient id="glass-edge" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="0.4" stopColor="#d9b8ff" stopOpacity="0.45" />
          <stop offset="0.75" stopColor="#ffdc9c" stopOpacity="0.6" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id="glass-shine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.75" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.04" />
        </linearGradient>
      </defs>
      <path d={BODY} fill="none" stroke="url(#glass-edge)" strokeWidth="2.5" />
      <path d="M22 116c0-18 7-28 22-37-8 14-11 26-11 44v48c0 12 2 20 6 28-12-5-17-14-17-28z" fill="url(#glass-shine)" />
      <path d="M156 104c3 8 4 14 4 24v40c0 14-4 24-14 30 5-10 6-20 6-34v-38c0-8 1-14 4-22z" fill="#fff" opacity="0.18" />
      <path d="M46 206c26 5 62 5 88 0" fill="none" stroke="#ffe9bd" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
      <path d="M46 28c0-6 20-9 44-9s44 3 44 9-20 9-44 9-44-3-44-9z" fill="none" stroke="url(#glass-edge)" strokeWidth="4" />
      {/* Twine round the neck, with a DUST star for a charm. */}
      <path d="M51 47c20 7 58 7 78 0M51 52c20 7 58 7 78 0" fill="none" stroke="#e0b070" strokeWidth="3" strokeLinecap="round" />
      <path d="M112 54c6 8 8 14 9 20" fill="none" stroke="#e0b070" strokeWidth="1.5" />
      <path d="M122 72c2 11 5 14 16 16-11 2-14 5-16 16-2-11-5-14-16-16 11-2 14-5 16-16z" fill="#f1e2ff" stroke="#b27bff" strokeWidth="1" />
    </svg>
  );
}

export function Cork() {
  return (
    <svg viewBox="0 0 80 50" className="magic-cork absolute left-[27.5%] top-[-3%] w-[45%] overflow-visible" aria-hidden>
      <path d="M8 12l6 30c1 5 51 5 52 0l6-30z" fill="#a8683a" />
      <path d="M8 12l6 30c1 3 10 4 14 4l-6-34z" fill="#d79a62" />
      <ellipse cx="40" cy="12" rx="32" ry="8" fill="#e8b683" />
      <g fill="#8a5029"><circle cx="30" cy="11" r="1.5" /><circle cx="46" cy="14" r="2" /><circle cx="52" cy="9" r="1.2" /><circle cx="46" cy="30" r="2" /><circle cx="34" cy="36" r="1.5" /></g>
    </svg>
  );
}
