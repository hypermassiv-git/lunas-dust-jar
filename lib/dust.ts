import { CLAIM, EXIT, LEGENDARY, LOCK, SHINY } from "@/content/rules";

const DAY = 86_400_000;
const WEEK = 7 * DAY;

/** Locks end on a Thursday 00:00 UTC: the contract rounds the unlock time down to a whole week. */
export function unlockTime(now: number, days: number) {
  return Math.floor((now + days * DAY) / WEEK) * WEEK;
}

/** The time a new lock really runs for, in days, after that rounding. */
export function realDays(now: number, days: number) {
  return (unlockTime(now, days) - now) / DAY;
}

/** The shortest whole-day choice that still leaves 28 real days after rounding (28 to 35, depending on the weekday). */
export function shortestLock(now: number) {
  let d = LOCK.minDays;
  while (realDays(now, d) < LOCK.minDays) d++;
  return d;
}

/** Share of claimed DUST burned when it goes into a time lock with `days` left. */
export function timedClaimPenalty(days: number) {
  if (days >= LOCK.freeClaimDays) return 0;
  const d = Math.max(days, LOCK.minDays);
  return (CLAIM.timedMaxPenalty * (LOCK.maxDays - d)) / (LOCK.maxDays - LOCK.minDays);
}

/** Share of locked DUST burned when leaving early. `null` is an Infinite Lock, which first becomes a 1-year lock. */
export function exitPenalty(daysLeft: number | null) {
  const d = daysLeft === null ? LOCK.maxDays : Math.min(daysLeft, LOCK.maxDays);
  if (d <= 0) return 0;
  return EXIT.floor + ((EXIT.max - EXIT.floor) * d) / LOCK.maxDays;
}

/** veDUST power of `dust` with `daysLeft` to go. `null` is an Infinite Lock. */
export function power(dust: number, daysLeft: number | null) {
  if (daysLeft === null) return dust;
  return (dust * Math.min(Math.max(daysLeft, 0), LOCK.maxDays)) / LOCK.maxDays;
}

/**
 * Running total of USDC after 0, 1, 2 ... `weeks` weeks. Each week pays on the power held when it starts.
 * `perThousand` is the USDC paid each week per 1,000 veDUST.
 */
export function usdcByWeek(dust: number, lockDays: number | null, weeks: number, perThousand: number) {
  const totals = [0];
  for (let w = 0; w < weeks; w++) {
    const p = power(dust, lockDays === null ? null : lockDays - w * 7);
    totals.push(totals[w] + (p / 1_000) * perThousand);
  }
  return totals;
}

/** DUST you'd have in your wallet if you left the lock today, after any burn. */
export function dustIfYouLeft(dust: number, daysLeft: number | null) {
  return dust * (1 - exitPenalty(daysLeft));
}

export type LegendaryInput = { from: "wallet" | "claim"; into: "new" | "existing"; dust: number };

/** What character a deposit gives, and whether an Ancient Manuscript could be used afterwards. */
export function legendaryOutcome({ from, into, dust }: LegendaryInput) {
  const legendary = from === "wallet" && into === "new" && dust >= LEGENDARY.newLockDust;
  return { legendary, manuscript: !legendary && dust >= LEGENDARY.manuscriptLockDust };
}

export type Tally = { for: number; against: number; abstain: number };

/** Neverland's rule: enough veDUST must take part, abstentions included, and For must beat Against. */
export function voteResult(t: Tally, quorum: number) {
  if (t.for + t.against + t.abstain < quorum) return "no-quorum" as const;
  return t.for > t.against ? ("passed" as const) : ("rejected" as const);
}

/** Chance that the next shiny attempt works after `fails` failed ones. */
export function shinyChance(fails: number) {
  return Math.min(1, SHINY.base + SHINY.step * fails);
}
