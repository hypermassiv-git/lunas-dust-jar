export function Hero() {
  return (
    <div className="pt-6 text-center font-normal sm:pt-14 squat:pt-6">
      <h1 className="rise text-gradient font-display text-4xl leading-tight tracking-title sm:text-5xl lg:text-6xl">Luna&apos;s Dust Jar</h1>
      <p className="rise mx-auto mt-3 max-w-2xl text-lg leading-snug text-ink-secondary sm:mt-5 sm:text-xl sm:leading-relaxed squat:mt-3" style={{ "--d": "120ms" } as React.CSSProperties}>
        DUST is Neverland&apos;s token. Lock it for a share of the revenue and a say in what happens next, and collect characters along the way.
      </p>
      <p className="rise mt-2 text-sm text-ink-secondary" style={{ "--d": "180ms" } as React.CSSProperties}>
        Made with love <Heart /> by{" "}
        <a href="https://x.com/hypermassiv" target="_blank" rel="noopener noreferrer" className="font-semibold text-ink underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white/70">
          Hyper
        </a>
      </p>
    </div>
  );
}

function Heart() {
  return (
    <svg viewBox="0 0 24 24" className="heartbeat inline-block size-4 -translate-y-px align-middle text-[#ff7eb6] drop-shadow-[0_0_6px_rgba(255,126,182,0.6)]" fill="currentColor" aria-label="love" role="img">
      <path d="M12 21s-7.5-4.6-9.6-9.4C.9 8.2 3 4.5 6.6 4.5c2.1 0 3.6 1.1 5.4 3.1 1.8-2 3.3-3.1 5.4-3.1 3.6 0 5.7 3.7 4.2 7.1C19.5 16.4 12 21 12 21z" />
    </svg>
  );
}
