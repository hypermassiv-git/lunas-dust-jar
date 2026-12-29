"use client";

import { useState } from "react";
import { DustJar } from "@/components/DustJar";
import { Chips, More, Page, Panel } from "@/components/ui";
import { LINKS, LOCK } from "@/content/rules";
import { exitPenalty } from "@/lib/dust";
import { pct } from "@/lib/format";

type Kind = "timed" | "infinite";

const LEFT = [
  { id: "365", label: "Almost all of it" },
  { id: "182.5", label: "About half" },
  { id: "1", label: "Almost none" },
];

const WAYS = [
  ["Wait for the end date", "A time lock opens by itself when its time is up. All your DUST comes back. If that's close, it's worth the wait: breaking a lock always burns at least 25%."],
  ["Switch an Infinite Lock back", "Turn it into a 1-year time lock, then wait the year out. All your DUST comes back."],
  ["Sell the veDUST", "It's an NFT, so you can list either kind of lock. The buyer decides what it's worth, which may be less than the DUST inside."],
];

export function LeavingEarly() {
  const [kind, setKind] = useState<Kind>("timed");
  const [left, setLeft] = useState("182.5");
  const [broken, setBroken] = useState(false);
  const infinite = kind === "infinite";
  // An Infinite Lock first turns into a 1-year lock, so breaking it costs the same as breaking a brand-new one.
  const burn = Math.round(exitPenalty(infinite ? LOCK.maxDays : Number(left)) * 100) / 100;
  const kept = broken ? 1 - burn : 1;
  const pick = (k: Kind) => { setKind(k); setBroken(false); };

  return (
    <Page href="/leave" title="Breaking a lock early" says="Leave the cork in and your DUST is safe with me. This page is only about pulling it out before it's time.">
      <Panel title="What if I break my lock?" intro="This isn't the price of having a lock. Your DUST stays whole while the lock is closed, and part of it burns only if you break it open early.">
        <Chips label="The lock you have" options={[{ id: "timed", label: "I have a time lock" }, { id: "infinite", label: "I have an Infinite Lock", infinite: true }]} value={kind} onChange={pick} />
        {!infinite && (
          <div className="mt-5">
            <p className="mb-2 text-[15px] text-ink-secondary">How much of the lock is left? The less there is, the less breaking it burns.</p>
            <Chips label="Time left on the lock" options={LEFT} value={left} onChange={setLeft} />
          </div>
        )}
        <div className="mt-6 grid items-center gap-6 sm:grid-cols-[220px_1fr] sm:gap-10">
          <DustJar fill={kept} closed={!broken} cold={infinite} label={broken ? `The jar, broken open, with about ${pct(kept)} of the DUST left` : "The jar, corked and full"} className="mx-auto mt-12 w-40 sm:w-48" />
          <div>
            <div aria-live="polite" className="min-h-40 sm:min-h-32">
              <div key={`${kind}${broken}`} className="pop">
                <p className="text-2xl leading-snug" data-testid="lock-state">{broken ? `Breaking it early burns about ${pct(burn)}` : "Your lock is closed. Nothing burns."}</p>
                <p className="mt-2 leading-relaxed text-ink-secondary">
                  {broken
                    ? `You'd get the other ${pct(kept)} of your DUST right away. The burned part is gone for good.`
                    : infinite
                      ? "It keeps paying you USDC every week, for as long as you leave it."
                      : "It pays you USDC every week, and gives all your DUST back on the end date."}
                </p>
              </div>
            </div>
            <button type="button" className={broken ? "btn-ghost !h-12 !px-6" : "btn-primary"} onClick={() => setBroken(!broken)}>{broken ? "Put the cork back" : "Break the lock early"}</button>
          </div>
        </div>
      </Panel>

      <Panel title="Ways out that burn nothing" intro="You don't have to break a lock to leave it.">
        <ul className="grid gap-3 sm:grid-cols-3">
          {WAYS.map(([t, b]) => (
            <li key={t} className="well p-4">
              <p>{t}</p>
              <p className="mt-1 text-[15px] leading-relaxed text-ink-secondary">{b}</p>
            </li>
          ))}
        </ul>
        <p className="mt-4"><More href={LINKS.mechanics}>Lock rules</More></p>
      </Panel>

      <Panel title="The shortcut that isn't" intro="Claiming into an Infinite Lock burns nothing. So why not do that, then break it right away?">
        <div className="space-y-4">
          <Compare name="Claim to your wallet" kept={50} note="Half is burned, once." />
          <Compare name="Claim to an Infinite Lock, then break it" kept={25} note="Nothing burned on the way in, 75% burned for breaking it." />
        </div>
        <p className="mt-4 leading-relaxed">You&apos;d end up with half as much. Only lock DUST you&apos;re happy to leave alone.</p>
      </Panel>
    </Page>
  );
}

function Compare({ name, kept, note }: { name: string; kept: number; note: string }) {
  return (
    <div>
      <p className="flex items-baseline justify-between gap-3">
        <span>{name}</span>
        <span className="shrink-0 tabular-nums">keep {kept}%</span>
      </p>
      <div className="mt-1.5 h-4 rounded-[4px] bg-white/[0.07]" aria-hidden>
        <div className="h-full rounded-[4px] bg-lavender" style={{ width: `${kept}%` }} />
      </div>
      <p className="mt-1 text-[15px] text-ink-secondary">{note}</p>
    </div>
  );
}
