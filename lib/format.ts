/** Whole DUST from 1,000 up, one decimal below, no trailing ".0". */
export function dust(n: number) {
  return n.toLocaleString("en-US", { maximumFractionDigits: n >= 1_000 ? 0 : 1 });
}

/** Cents below $100 (dropped when .00), whole dollars from $100 up. */
export function usd(n: number) {
  if (n > 0 && n < 0.01) return "<$0.01";
  const cents = n < 99.995 && Math.round(n * 100) % 100 !== 0;
  return `$${n.toLocaleString("en-US", { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 })}`;
}

export function pct(x: number) {
  return `${(x * 100).toLocaleString("en-US", { maximumFractionDigits: 1 })}%`;
}

export function day(ms: number) {
  return new Date(ms).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

export function parseAmount(s: string) {
  const n = Number(s.replace(/,/g, ""));
  return Number.isFinite(n) && n > 0 ? n : 0;
}
