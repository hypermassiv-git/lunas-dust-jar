"use client";

import { useState } from "react";
import { ChestScene, type Goal } from "@/components/ChestScene";
import { InfinityIcon, More, Page, Panel } from "@/components/ui";
import { CLAIM, LINKS, LOCK } from "@/content/rules";
import { pct } from "@/lib/format";

const ROUTES = [
  {
    id: "wallet",
    name: "My wallet",
    idea: "Use it now",
    title: "It's yours to use right away",
    body: "Hold it, sell it, or spend it at Nadette's Shop. You can still lock it later.",
    keep: `You keep ${pct(1 - CLAIM.walletPenalty)} of what you claim. The rest is burned.`,
  },
  {
    id: "timed",
    name: "A time lock",
    idea: "Earn while you wait",
    title: "It earns USDC every week, then comes back",
    body: `Lock it for ${LOCK.minDays} days to 1 year. You get veDUST straight away, and your DUST back at the end.`,
    keep: `Lock for a full year and you keep all of it. At ${LOCK.minDays} days, you keep ${pct(1 - CLAIM.timedMaxPenalty)}.`,
  },
  {
    id: "infinite",
    name: "An Infinite Lock",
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

  return (
    <Page href="/claim" title="Claiming your DUST" says="I keep the DUST you earn in this chest until you ask for it. Claiming just means choosing where it goes next.">
      <Panel title="Where would you like it to go?" intro="Tap a choice and follow the DUST.">
        <div className="flex flex-col gap-5">
          {/* On phones the chest sits above the choices, so it stays in view when you tap one. */}
          <div role="group" aria-label="Where to claim to" className="order-2 grid gap-2 sm:grid-cols-3 sm:gap-3">
            {ROUTES.map((x) => (
              <button key={x.id} type="button" aria-pressed={x.id === goal} onClick={() => setGoal(x.id === goal ? "none" : x.id)} className={`chip !flex-col !items-start !gap-0.5 !rounded-2xl !px-4 !py-3 text-left ${x.id === "infinite" ? "chip-infinite" : ""}`}>
                <span className="flex items-center gap-1.5 text-base text-ink">{x.id === "infinite" && <InfinityIcon />}{x.name}</span>
                <span>{x.idea}</span>
              </button>
            ))}
          </div>
          <div className="contents lg:order-3 lg:grid lg:grid-cols-[1.5fr_1fr] lg:items-center lg:gap-8">
            <div className="order-1 sm:order-3"><ChestScene goal={goal} /></div>
            <div aria-live="polite" className="order-4 text-center lg:text-left">
              <div key={goal} className={`pop mx-auto max-w-xl ${goal === "none" ? "" : "min-h-52 sm:min-h-36 lg:min-h-0"}`}>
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
        <Panel title="There's no rush">
          <p className="leading-relaxed text-ink-secondary">Your DUST waits as long as you like. When you claim doesn&apos;t change how much you keep.</p>
        </Panel>
        <Panel title="Have a lock already?">
          <p className="leading-relaxed text-ink-secondary">You can add to it instead of starting a new one, as long as it has {LOCK.minDays} days or more left.</p>
        </Panel>
        <Panel title="Bought your DUST?">
          <p className="leading-relaxed text-ink-secondary">Then there&apos;s nothing to claim. All of it is already yours to hold, use or lock.</p>
        </Panel>
      </div>
      <p className="text-center text-[15px]"><More href={LINKS.incentives}>Claim rules</More></p>
    </Page>
  );
}
