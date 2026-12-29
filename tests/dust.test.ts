import { describe, expect, it } from "vitest";
import { ALLOCATION, REVENUE_SPLIT } from "@/content/rules";
import { dustIfYouLeft, exitPenalty, legendaryOutcome, power, realDays, shinyChance, shortestLock, timedClaimPenalty, unlockTime, usdcByWeek, voteResult } from "@/lib/dust";

const DAY = 86_400_000;

describe("claim penalty", () => {
  it("matches the worked examples in Neverland's docs", () => {
    expect(timedClaimPenalty(28)).toBeCloseTo(0.4, 10);
    expect(timedClaimPenalty(35)).toBeCloseTo(0.392, 3);
    expect(timedClaimPenalty(91)).toBeCloseTo(0.325, 3);
    expect(timedClaimPenalty(182)).toBeCloseTo(0.217, 3);
    expect(timedClaimPenalty(274)).toBeCloseTo(0.108, 3);
  });
  it("is zero from 358 days, and not a day before", () => {
    expect(timedClaimPenalty(358)).toBe(0);
    expect(timedClaimPenalty(357.99)).toBeGreaterThan(0);
  });
  it("always makes a 1-year lock free, whatever day it is", () => {
    for (let i = 0; i < 14; i++) {
      const now = Date.UTC(2026, 11, 28, 9) + i * DAY * 0.5;
      expect(timedClaimPenalty(realDays(now, 365))).toBe(0);
    }
  });
});

describe("lock dates", () => {
  it("round down to a Thursday at 00:00 UTC", () => {
    const end = new Date(unlockTime(Date.UTC(2026, 11, 28, 9), 180));
    expect(end.getUTCDay()).toBe(4);
    expect(end.getUTCHours()).toBe(0);
  });
  it("never offer a length that rounds to under 28 days", () => {
    for (let i = 0; i < 7; i++) {
      const now = Date.UTC(2026, 11, 28, 9) + i * DAY;
      const d = shortestLock(now);
      expect(realDays(now, d)).toBeGreaterThanOrEqual(28);
      expect(realDays(now, d - 1)).toBeLessThan(28);
      expect(d).toBeLessThanOrEqual(35);
    }
  });
});

describe("leaving early", () => {
  it("matches the docs", () => {
    expect(exitPenalty(365)).toBeCloseTo(0.75);
    expect(exitPenalty(null)).toBeCloseTo(0.75);
    expect(exitPenalty(182.5)).toBeCloseTo(0.5);
    expect(exitPenalty(91.25)).toBeCloseTo(0.375);
    expect(exitPenalty(30)).toBeCloseTo(0.29, 2);
    expect(exitPenalty(1)).toBeGreaterThan(0.25);
    expect(exitPenalty(0)).toBe(0);
  });
  it("leaves the DUST that isn't burned", () => {
    expect(dustIfYouLeft(1_000, null)).toBeCloseTo(250);
    expect(dustIfYouLeft(1_000, 0)).toBe(1_000);
  });
});

describe("power and weekly USDC", () => {
  it("fades on a time lock and holds on an Infinite Lock", () => {
    expect(power(1_000, 365)).toBe(1_000);
    expect(power(1_000, 182.5)).toBe(500);
    expect(power(1_000, 0)).toBe(0);
    expect(power(1_000, null)).toBe(1_000);
  });
  it("adds up week by week, and stops when the time lock ends", () => {
    expect(usdcByWeek(1_000, null, 104, 0.1)[104]).toBeCloseTo(10.4);
    const t = usdcByWeek(1_000, 91, 104, 0.1);
    expect(t[1]).toBeCloseTo(0.1 * (91 / 365));
    expect(t[13]).toBeGreaterThan(t[12]);
    expect(t[104]).toBe(t[13]);
  });
});

describe("Legendary rules", () => {
  it("needs wallet DUST, a new lock and 10,000", () => {
    expect(legendaryOutcome({ from: "wallet", into: "new", dust: 10_000 }).legendary).toBe(true);
    expect(legendaryOutcome({ from: "wallet", into: "new", dust: 9_999 }).legendary).toBe(false);
    expect(legendaryOutcome({ from: "claim", into: "new", dust: 25_000 })).toEqual({ legendary: false, manuscript: true });
    expect(legendaryOutcome({ from: "wallet", into: "existing", dust: 12_500 })).toEqual({ legendary: false, manuscript: false });
  });
});

describe("votes", () => {
  it("need quorum, abstentions included, then For over Against", () => {
    expect(voteResult({ for: 400, against: 0, abstain: 99 }, 500)).toBe("no-quorum");
    expect(voteResult({ for: 251, against: 200, abstain: 49 }, 500)).toBe("passed");
    expect(voteResult({ for: 250, against: 250, abstain: 0 }, 500)).toBe("rejected");
  });
});

it("shiny odds start at 1%, rise 0.5% a try and reach 100% on try 199", () => {
  expect(shinyChance(0)).toBe(0.01);
  expect(shinyChance(10)).toBeCloseTo(0.06);
  expect(shinyChance(197)).toBeLessThan(1);
  expect(shinyChance(198)).toBeCloseTo(1);
});

it("shares add up to 100%", () => {
  expect(ALLOCATION.reduce((t, a) => t + a.share, 0)).toBe(100);
  expect(REVENUE_SPLIT.reduce((t, a) => t + a.share, 0)).toBeCloseTo(1);
});
