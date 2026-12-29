"use client";

import { useState } from "react";
import { Jar } from "@/components/Jar";
import { Chips } from "@/components/ui";
import { CLAIM } from "@/content/rules";
import { exitPenalty, timedClaimPenalty } from "@/lib/dust";
import { pct } from "@/lib/format";

const CHOICES = [
  { id: "year", label: "Lock it for a year", kept: 1 - timedClaimPenalty(365), closed: true, line: "Nothing burns, and it pays you USDC every week." },
  { id: "wallet", label: "Take it now", kept: 1 - CLAIM.walletPenalty, closed: false, line: "Half burns on the way to your wallet." },
  { id: "leave", label: "Lock it, then leave", kept: 1 - exitPenalty(365), closed: false, line: "Changing your mind on day one costs the most." },
] as const;

type Id = (typeof CHOICES)[number]["id"];

/** The first home page picture, kept so it can come back: swap <MagicJar> for <HomeJar /> in app/page.tsx. */
export function HomeJar() {
  const [id, setId] = useState<Id>("year");
  const c = CHOICES.find((x) => x.id === id)!;
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center">
      <Jar kept={c.kept} closed={c.closed} label={`${pct(c.kept)} of the DUST stays in the jar`} className="w-36 sm:w-60" />
      <p className="mt-4 text-center text-ink-secondary sm:mt-6">You&apos;ve earned some DUST. What now?</p>
      <div className="mt-3 [&>div]:justify-center">
        <Chips label="What to do with your DUST" options={CHOICES.map(({ id, label }) => ({ id, label }))} value={id} onChange={setId} />
      </div>
      <p className="mt-4 min-h-14 text-center leading-relaxed" aria-live="polite">
        <span className="text-xl tabular-nums" data-testid="home-kept">You keep {pct(c.kept)}</span>
        <span className="block text-ink-secondary">{c.line}</span>
      </p>
    </div>
  );
}
