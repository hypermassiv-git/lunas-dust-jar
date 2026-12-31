"use client";

import { useEffect, useRef, useState } from "react";
import { ChestScene, type Goal } from "@/components/ChestScene";
import { InfinityIcon, More, Page, Panel } from "@/components/ui";
import { CLAIM, LINKS, LOCK } from "@/content/rules";
import { pct } from "@/lib/format";
import { reveal } from "@/lib/reveal";

const ROUTES = [
  {
    id: "wallet",
    name: "My wallet",
    short: "Wallet",
    idea: "Use it now",
    title: "It's yours to use right away",
    body: "Hold it, sell it, or spend it at Nadette's Shop. You can still lock it later.",
    keep: `You keep ${pct(1 - CLAIM.walletPenalty)} of what you claim. The rest is burned.`,
  },
  {
    id: "timed",
    name: "A time lock",
    short: "Time lock",
    idea: "Earn while you wait",
    title: "Earn USDC while you wait",
    body: `You get veDUST right away. When the lock ends, you can withdraw all the DUST inside.`,
    keep: `At ${LOCK.minDays} days you keep ${pct(1 - CLAIM.timedMaxPenalty)}. The longer you lock, the more you keep. At ${LOCK.freeClaimDays} days or more, you keep it all.`,
  },
  {
    id: "infinite",
    name: "An Infinite Lock",
    short: "Infinite Lock",
    idea: "Earn the most",
    title: "It earns as much USDC as it can, every week",
    body: "Your veDUST has full power from day one and it never fades. There's no end date.",
    keep: "You keep all of it.",
  },
] as const;
const START = { title: "This is the DUST you've earned", body: "It waits in the chest until you choose.", keep: "" };

export function Claiming() {
  const [goal, setGoal] = useState<Goal>("none");
  const r = ROUTES.find((x) => x.id === goal) ?? START;
  const scene = useRef<HTMLDivElement>(null), words = useRef<HTMLDivElement>(null);
  // On short screens, bring the chest, the choices and the words into view together.
  useEffect(() => { if (goal !== "none") reveal(scene.current, innerWidth < 1024 ? words.current : scene.current); }, [goal]);

  return (
    <Page href="/claim" title="Claiming your DUST" says="I keep the DUST you earn in this chest until you ask for it. Claiming just means choosing where it goes next.">
      <Panel title="Where would you like it to go?" intro="Tap a choice and follow the DUST.">
        <div ref={scene} className="flex flex-col gap-5">
          {/* On phones the chest sits above the choices, so it stays in view when you tap one. */}
          <div role="group" aria-label="Where to claim to" className="order-2 grid grid-cols-3 gap-2 sm:gap-3">
            {ROUTES.map((x) => (
              <button key={x.id} type="button" aria-label={`${x.name}: ${x.idea}`} aria-pressed={x.id === goal} onClick={() => setGoal(x.id === goal ? "none" : x.id)} className={`chip !gap-0.5 !rounded-2xl max-sm:!px-1 sm:!flex-col sm:!items-start sm:!px-4 sm:!py-3 sm:text-left ${x.id === "infinite" ? "chip-infinite" : ""}`}>
                <span className="text-[13px] text-ink sm:hidden">{x.short}</span>
                <span className="hidden items-center gap-1.5 text-base text-ink sm:flex">{x.id === "infinite" && <InfinityIcon />}{x.name}</span>
                <span className="max-sm:hidden">{x.idea}</span>
              </button>
            ))}
          </div>
          <div className="contents lg:order-3 lg:grid lg:grid-cols-[1.5fr_1fr] lg:items-center lg:gap-8">
            <div className="order-1 sm:order-3"><ChestScene goal={goal} /></div>
            <div aria-live="polite" className="order-4 text-center lg:text-left">
              <div ref={words} key={goal} className={`pop mx-auto max-w-xl ${goal === "none" ? "" : "min-h-52 sm:min-h-36 lg:min-h-0"}`}>
                <p className="text-balance text-xl leading-snug sm:text-2xl">{r.title}</p>
                <p className="mt-2 text-balance leading-relaxed text-ink-secondary">{r.body}</p>
                {r.keep && <p className="mt-3 text-balance text-[15px] leading-relaxed text-ink-secondary" data-testid="keep">{r.keep}</p>}
              </div>
              {goal !== "none" && <button type="button" className="btn-ghost mt-4 h-11" onClick={() => setGoal("none")}>↻ Back in the chest</button>}
            </div>
          </div>
        </div>
      </Panel>

      <div className="grid gap-4 sm:grid-cols-3">
        <Panel title="Starting a new lock?">
          <p className="leading-relaxed text-ink-secondary">You need at least {LOCK.newLockMinDust} DUST after the burn. I&apos;d pick at least five weeks for a time lock. The end date rounds down to Thursday at midnight UTC, so you need {LOCK.minDays} full days left after rounding.</p>
        </Panel>
        <Panel title="Have a lock already?">
          <p className="leading-relaxed text-ink-secondary">You can add as little as {LOCK.topUpMinDust} DUST after the burn. The less time left, the more you may burn. Below {LOCK.minDays} days, you can&apos;t add to a time lock. Infinite Locks skip the burn.</p>
        </Panel>
        <Panel title="Bought your DUST?">
          <p className="leading-relaxed text-ink-secondary">It&apos;s already yours to hold, use or lock. Only earned DUST waits in my chest. You can leave it there until you&apos;re ready.</p>
        </Panel>
      </div>
      <p className="text-center text-[15px]"><More href={LINKS.incentives}>Claim rules</More></p>
    </Page>
  );
}
