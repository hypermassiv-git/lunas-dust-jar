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
const START = { id: "none", title: "This is the DUST you've earned", body: "It waits in the chest until you choose.", keep: "" };

export function Claiming() {
  const [goal, setGoal] = useState<Goal>("none");
  const scene = useRef<HTMLDivElement>(null), words = useRef<HTMLDivElement>(null);
  // On short screens, bring the chest, the choices and the words into view together.
  useEffect(() => { if (goal !== "none") reveal(scene.current, innerWidth < 1024 ? words.current : scene.current); }, [goal]);

  return (
    <Page href="/claim" title="Claiming your DUST" says="I've kept your DUST safe. Where shall we send it?">
      <Panel>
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
            <div ref={words} aria-live="polite" aria-atomic="true" className="order-4 mx-auto grid w-full max-w-xl items-center text-center lg:text-left">
              {[START, ...ROUTES].map((r) => (
                <div key={r.id} aria-hidden={goal !== r.id} className={`col-start-1 row-start-1 ${goal === r.id ? "pop" : "invisible"}`}>
                  <p className="text-balance text-xl leading-snug sm:text-2xl">{r.title}</p>
                  <p className="mt-2 text-balance leading-relaxed text-ink-secondary">{r.body}</p>
                  {r.keep && <p className="mt-3 text-balance text-[15px] leading-relaxed text-ink-secondary" data-testid={goal === r.id ? "keep" : undefined}>{r.keep}</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Panel>

      <ClaimQuestions />
      <p className="text-center text-[15px]"><More href={LINKS.incentives}>Claim rules</More></p>
    </Page>
  );
}

const QUESTIONS = [
  ["New lock", "Starting a new lock?", `You'll need at least ${LOCK.newLockMinDust} DUST after the burn. Pick five weeks to clear the ${LOCK.minDays}-day minimum. Unlock dates round down to Thursday at midnight UTC.`],
  ["Existing lock", "Have a lock already?", `Add at least ${LOCK.topUpMinDust} DUST after the burn. Time locks need ${LOCK.minDays} days left. Less time can mean a bigger burn. Infinite Locks skip it.`],
  ["Bought DUST", "Bought your DUST?", "It's already yours! Only earned DUST needs claiming."],
] as const;

function ClaimQuestions() {
  const [selected, setSelected] = useState(0);

  return (
    <section className="panel p-3.5 sm:p-6" aria-label="Claiming questions">
      <div role="group" aria-label="Choose a topic" className="grid grid-cols-3 gap-1.5 sm:gap-2.5">
        {QUESTIONS.map(([label], index) => (
          <button key={label} type="button" className="chip max-sm:!p-1 max-sm:!text-[13px]"
            aria-pressed={selected === index} onClick={() => setSelected(index)}>
            {label}
          </button>
        ))}
      </div>
      {/* Stack the answers in one grid cell so the longest sets the height at every width. */}
      <div className="well mt-3 grid p-4 sm:mt-4 sm:px-6 sm:py-[22px]" aria-live="polite" aria-atomic="true">
        {QUESTIONS.map(([label, question, answer], index) => (
          <div key={label} aria-hidden={selected !== index} className="col-start-1 row-start-1 aria-hidden:invisible">
            <h3 className="mb-1.5 text-[19px] sm:text-[21px]">{question}</h3>
            <p className="max-w-[68ch] text-[15px] leading-[1.6] text-ink-secondary sm:text-base">{answer}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
