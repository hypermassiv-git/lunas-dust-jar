"use client";

import { type ReactNode, useState } from "react";
import { Page, More, Panel } from "@/components/ui";
import { DUST_ADDRESS, LINKS, LOCK } from "@/content/rules";

const FACTS: { title: string; body: ReactNode }[] = [
  { title: "Everything happens on Thursdays", body: "Locks end on a Thursday at 00:00 UTC. That's also when a new reward week starts, and your cut is based on your power at that moment." },
  { title: "You can top up a lock", body: `Add ${LOCK.topUpMinDust} DUST or more at any time. A time lock needs at least ${LOCK.minDays} days left. New locks start at ${LOCK.newLockMinDust} DUST.` },
  { title: "You can extend to win power back", body: "A time lock's power fades as the end gets closer. Extending it, or switching to an Infinite Lock, brings it back up." },
  { title: "You can merge locks, not split them", body: "Two active locks become one, with the later end date. An Infinite Lock can take in a time lock, but not the other way round. The app has no way to split one." },
  { title: "You can sell or send your veDUST", body: "The DUST and time left move with it. Rewards it already earned stay yours, and later ones go to the new owner. Some marketplaces take a 10% royalty." },
  { title: "Rewards can pay your loan", body: <>If you borrow on Neverland, your weekly USDC can go straight to paying that loan down. You turn it on from the Rewards page. <More href={LINKS.selfRepay}>Self-repaying loans</More></> },
];

export function GoodToKnow() {
  return (
    <Page href="/good-to-know" title="Before you lock" says="A few handy things to know before you put real DUST in the jar.">
      <Panel>
        <div className="-my-2 divide-y divide-white/10">
          {FACTS.map((f) => (
            <details key={f.title} className="group [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-2">
                {f.title}
                <span aria-hidden className="text-xl text-lavender transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="pb-4 pr-8 leading-relaxed text-ink-secondary">{f.body}</p>
            </details>
          ))}
        </div>
      </Panel>
      <div className="grid gap-4 sm:grid-cols-2">
        <Panel title="Worth keeping in mind">
          <ul className="space-y-3 text-[15px] leading-relaxed text-ink-secondary">
            <li><span className="text-ink">DUST&apos;s price moves both ways</span>, and locked DUST stays put until the lock ends.</li>
            <li><span className="text-ink">Weekly USDC varies.</span> It follows how much Neverland earns, and how much veDUST is sharing it.</li>
            <li><span className="text-ink">Neverland can grow and change</span>, and its rules with it, including how revenue is split.</li>
            <li><span className="text-ink">All DeFi runs on smart contracts</span>, which carry risk. Lock only what you can afford to lose.</li>
          </ul>
        </Panel>
        <Address />
      </div>
    </Page>
  );
}

function Address() {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(DUST_ADDRESS);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2500);
  };
  return (
    <Panel title="Make sure it's the real DUST">
      <p className="text-[15px] leading-relaxed text-ink-secondary">Anyone can make a token with the same name. Neverland&apos;s DUST lives on Monad at this address:</p>
      <p className="well mt-3 break-all px-4 py-3 font-mono text-[13px] leading-relaxed">{DUST_ADDRESS}</p>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="button" className="btn-ghost h-11" onClick={copy} aria-live="polite">{state === "copied" ? "✓ Copied" : state === "failed" ? "Select it to copy" : "Copy address"}</button>
        <span className="text-[15px]"><More href={LINKS.contracts}>Check it in the docs</More></span>
      </div>
    </Panel>
  );
}
