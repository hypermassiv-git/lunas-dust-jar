/** Luna's treasure chest, open. Drawn in two layers, so the DUST can glow between them. */
const LID = "M30 98C24 70 24 48 32 34 44 14 78 6 130 6s86 8 98 28c8 14 8 36 2 64z";
const BODY = "M16 118h228l-9 78c-1 8-6 12-14 12H39c-8 0-13-4-14-12z";

export function ChestBack() {
  return (
    <svg viewBox="0 0 260 226" className="block w-full overflow-visible" aria-hidden>
      <defs>
        <radialGradient id="ch-floor"><stop offset="0" stopColor="#14031f" stopOpacity="0.85" /><stop offset="0.6" stopColor="#14031f" stopOpacity="0.5" /><stop offset="1" stopColor="#14031f" stopOpacity="0" /></radialGradient>
        <linearGradient id="ch-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff0b8" /><stop offset="0.3" stopColor="#f3bf55" /><stop offset="0.7" stopColor="#c07a2a" /><stop offset="1" stopColor="#7d4320" /></linearGradient>
        <radialGradient id="ch-lining" cx="0.5" cy="1.02" r="0.95"><stop offset="0" stopColor="#ffdf9a" /><stop offset="0.28" stopColor="#d873d6" /><stop offset="0.6" stopColor="#7a2fb0" /><stop offset="1" stopColor="#36105f" /></radialGradient>
        <linearGradient id="ch-lining-off" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#30105a" /><stop offset="1" stopColor="#4c1c80" /></linearGradient>
        <linearGradient id="ch-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a8583f" /><stop offset="0.45" stopColor="#7c3a3a" /><stop offset="1" stopColor="#45203f" /></linearGradient>
        <radialGradient id="ch-light"><stop offset="0" stopColor="#ffe2a0" stopOpacity="0.8" /><stop offset="0.4" stopColor="#d47bff" stopOpacity="0.32" /><stop offset="1" stopColor="#8a4bff" stopOpacity="0" /></radialGradient>
        <linearGradient id="ch-heap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd98f" stopOpacity="0.9" /><stop offset="0.5" stopColor="#d982d2" stopOpacity="0.9" /><stop offset="1" stopColor="#8a3cc0" /></linearGradient>
        <clipPath id="ch-lid"><path d="M42 98C37 72 37 52 44 41 54 25 84 18 130 18s76 7 86 23c7 11 7 31 2 57z" /></clipPath>
      </defs>
      <ellipse cx="130" cy="212" rx="142" ry="17" fill="url(#ch-floor)" />
      <ellipse className="ch-lit" cx="130" cy="92" rx="190" ry="125" fill="url(#ch-light)" />
      {/* The lid, tipped back: wooden shell, gold rim, quilted lining lit from below. */}
      <path d={LID} fill="url(#ch-wood)" stroke="#260a3a" strokeWidth="4" strokeLinejoin="round" />
      <path d="M36 98C31 71 31 50 38 38 49 20 81 12 130 12s81 8 92 26c7 12 7 33 2 60" fill="none" stroke="url(#ch-gold)" strokeWidth="8" />
      <g clipPath="url(#ch-lid)">
        <rect x="30" y="10" width="200" height="92" fill="url(#ch-lining-off)" />
        <rect className="ch-lit" x="30" y="10" width="200" height="92" fill="url(#ch-lining)" />
        <g stroke="#2c0b52" strokeOpacity="0.42" strokeWidth="1.6" fill="none">
          {[-60, -30, 0, 30, 60, 90, 120, 150, 180, 210].map((x) => <path key={x} d={`M${x + 10} 104L${x + 100} 14M${x + 100} 104L${x + 10} 14`} />)}
        </g>
        {[[70, 44], [100, 44], [130, 44], [160, 44], [190, 44], [85, 59], [115, 59], [145, 59], [175, 59], [70, 74], [100, 74], [130, 74], [160, 74], [190, 74]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.7" fill="#ffe3a6" opacity="0.85" />)}
        <path d="M40 34C58 16 90 14 130 14s72 2 90 20v10c-20-16-52-19-90-19s-70 3-90 19z" fill="#1a0436" opacity="0.5" />
      </g>
      {/* Bolts round the rim, and hinges. */}
      {[[37, 74], [38, 48], [61, 21], [96, 13.5], [130, 12], [164, 13.5], [199, 21], [222, 48], [223, 74]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.3" fill="#fff3c9" stroke="#7d4320" strokeWidth="0.8" />)}
      {/* The dark inside. */}
      <path d="M31 96h198l16 24H15z" fill="#1a0533" stroke="#260a3a" strokeWidth="3" strokeLinejoin="round" />
      {/* A heap of DUST, which the glowing grains swirl over. */}
      <path className="ch-heap" d="M22 122C46 98 84 84 130 84s84 14 108 38z" fill="url(#ch-heap)" />
    </svg>
  );
}

export function ChestFront() {
  const bands = [16, 74, 168, 226];
  return (
    <svg viewBox="0 0 260 226" className="block w-full overflow-visible" aria-hidden>
      <defs>
        <linearGradient id="cf-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff0b8" /><stop offset="0.25" stopColor="#f5c661" /><stop offset="0.65" stopColor="#c8822f" /><stop offset="1" stopColor="#7d4320" /></linearGradient>
        <linearGradient id="cf-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b9654a" /><stop offset="0.4" stopColor="#86403f" /><stop offset="1" stopColor="#431d42" /></linearGradient>
        <linearGradient id="cf-side" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#1f0633" stopOpacity="0.55" /><stop offset="0.18" stopColor="#1f0633" stopOpacity="0" /><stop offset="0.82" stopColor="#1f0633" stopOpacity="0" /><stop offset="1" stopColor="#1f0633" stopOpacity="0.6" /></linearGradient>
        <linearGradient id="cf-rim" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#ffd98a" stopOpacity="0" /><stop offset="0.5" stopColor="#fff6d8" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></linearGradient>
        <clipPath id="cf-body"><path d={BODY} /></clipPath>
      </defs>
      <path d="M30 204h30l-4 12H36zM200 204h30l-6 12h-20z" fill="#7d4320" stroke="#260a3a" strokeWidth="3" strokeLinejoin="round" />
      <path d={BODY} fill="url(#cf-wood)" stroke="#260a3a" strokeWidth="4" strokeLinejoin="round" />
      <g clipPath="url(#cf-body)">
        <path d="M10 146h240M10 171h240" stroke="#2f0f33" strokeWidth="2.5" opacity="0.75" />
        <path d="M10 148.5h240M10 173.5h240" stroke="#e79a72" strokeWidth="1" opacity="0.28" />
        <path d="M92 137c12-3 20 2 30-1M46 158c9 3 16-2 24 1M182 160c10-3 18 2 28 0M96 186c14 3 22-3 34 0M190 188c8-2 14 1 20 0M182 138c8 2 14-1 22 1M46 186c8 2 14-2 22 0" stroke="#e09470" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0.42" />
        <rect x="10" y="118" width="240" height="96" fill="url(#cf-side)" />
        {bands.map((x, i) => (
          <g key={x}>
            <path d={`M${x - (i === 0 ? 2 : 0)} 118h18l${i < 2 ? 4 - i * 2 : i === 2 ? -2 : -4} 94h-18z`} fill="url(#cf-gold)" stroke="#260a3a" strokeWidth="2.5" />
            {[139, 159, 180].map((y) => <circle key={y} cx={x + 9 + (i < 2 ? 1 : -1) * (y - 118) * 0.02} cy={y} r="2.5" fill="#fff3c9" stroke="#7d4320" strokeWidth="0.9" />)}
          </g>
        ))}
        <path d="M10 196h240v14H10z" fill="url(#cf-gold)" stroke="#260a3a" strokeWidth="2.5" />
      </g>
      {/* The rim, catching the light from inside. */}
      <path d="M12 113h236c3 0 5 2 5 5v7c0 3-2 5-5 5H12c-3 0-5-2-5-5v-7c0-3 2-5 5-5z" fill="url(#cf-gold)" stroke="#260a3a" strokeWidth="3" />
      <path className="ch-lit" d="M14 114.5h232" stroke="url(#cf-rim)" strokeWidth="3.5" strokeLinecap="round" />
      {/* The lock plate wears DUST's star. */}
      <path d="M106 119h48v30c0 14-12 22-24 27-12-5-24-13-24-27z" fill="url(#cf-gold)" stroke="#260a3a" strokeWidth="3" strokeLinejoin="round" />
      <path d="M112 125h36v24c0 10-9 16-18 20-9-4-18-10-18-20z" fill="#4c1c80" stroke="#7d4320" strokeWidth="1.5" />
      <path d="M130 128c1.8 10 5 13.2 15 15-10 1.8-13.2 5-15 15-1.8-10-5-13.2-15-15 10-1.8 13.2-5 15-15z" fill="#f4e8ff" stroke="#b27bff" strokeWidth="1" />
    </svg>
  );
}
