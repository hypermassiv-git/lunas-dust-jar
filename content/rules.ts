/*
 * Every number the guide shows, in one place. Checked on 28 December 2026 against:
 *   https://docs.neverland.money/dust-incentives      claim penalties
 *   https://docs.neverland.money/vedust-mechanics     lock lengths, power, early exit
 *   https://docs.neverland.money/revenue-distribution revenue split
 *   https://docs.neverland.money/governance           votes and quorum
 *   https://docs.neverland.money/tokenomics           supply and allocation
 *   https://docs.neverland.money/profiles-and-shop    Legendaries and Nadette's Shop
 */
export const LINKS = {
  app: "https://app.neverland.money",
  docs: "https://docs.neverland.money",
  incentives: "https://docs.neverland.money/dust-incentives",
  mechanics: "https://docs.neverland.money/vedust-mechanics",
  revenue: "https://docs.neverland.money/revenue-distribution",
  governance: "https://docs.neverland.money/governance",
  tokenomics: "https://docs.neverland.money/tokenomics",
  contracts: "https://docs.neverland.money/smart-contracts",
  selfRepay: "https://docs.neverland.money/loan-self-repayment-system",
  fieldGuide: "https://vedustguide.neverland.money",
};

export const DUST_ADDRESS = "0xAD96C3dffCD6374294e2573A7fBBA96097CC8d7c";

export const LOCK = {
  minDays: 28,
  maxDays: 365,
  /** At this commitment or more, claiming into a time lock costs nothing. */
  freeClaimDays: 358,
  newLockMinDust: 10,
  topUpMinDust: 1,
};

export const CLAIM = { walletPenalty: 0.5, timedMaxPenalty: 0.4 };

export const EXIT = { floor: 0.25, max: 0.75 };

export const LEGENDARY = { newLockDust: 10_000, manuscriptLockDust: 15_000, manuscriptCost: 1_000 };

export const SHINY = { base: 0.01, step: 0.005 };

export const GOVERNANCE = { quorum: 500_000, votingDays: 7 };

/** The split Neverland's docs use as their worked example. The team sets the real weights and can change them. */
export const REVENUE_SPLIT = [
  { id: "vedust", label: "veDUST holders", share: 0.5, body: "Paid to people with locked DUST, in USDC, every week." },
  { id: "buyback", label: "Buy back and burn DUST", share: 0.3, body: "Used to buy DUST on the open market and burn it, so there's less of it." },
  { id: "lp", label: "Liquidity rewards", share: 0.2, body: "Paid to people who provide USDC/DUST liquidity, so DUST is easier to trade." },
] as const;

export const TOTAL_SUPPLY = 100_000_000;

export const ALLOCATION = [
  { label: "Ecosystem incentives", share: 40, note: "No vesting period is listed for this part." },
  { label: "Team", share: 20, note: "Released over 24 months." },
  { label: "Treasury and liquidity", share: 15, note: "No vesting period is listed for this part." },
  { label: "Marketing and partnerships", share: 10, note: "Released over 24 months." },
  { label: "Investors", share: 8, note: "Released over 24 months, starting after a 6-month wait." },
  { label: "Advisors", share: 5, note: "Released over 24 months." },
  { label: "Expenses", share: 2, note: "Released over 24 months." },
];
