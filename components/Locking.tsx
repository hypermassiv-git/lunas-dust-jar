"use client";

import { type CSSProperties, type ReactNode, useEffect, useState } from "react";
import { DustJar } from "@/components/DustJar";
import { InfinityIcon, More, Page, Panel, Usdc } from "@/components/ui";
import { LINKS } from "@/content/rules";
import { calm } from "@/lib/grains";

const LOCKED = 8, FREE = 4.5; // seconds the time lock's little story spends locked, then open

export function Locking() {
  return (
    <Page href="/lock" title="Time or Infinite?" says="Both locks pay you USDC every week. The real question is what you want from the DUST itself: to have it back one day, or to keep it paying.">
      <TwoJars />
      <Panel title="Can I leave an Infinite Lock?">
        <p className="leading-relaxed text-ink-secondary">Yes. It has no end date, but there are three ways out:</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            ["Switch it back", "Turn it into a 1-year time lock, then wait the year out. Nothing is burned."],
            ["Sell the veDUST", "It's an NFT, so you can list it. The buyer decides what it's worth, which may be less than the DUST inside."],
            ["Break it early", "About 75% of the DUST is burned. You keep the rest."],
          ].map(([t, b]) => (
            <li key={t} className="well p-4">
              <p>{t}</p>
              <p className="mt-1 text-[15px] leading-relaxed text-ink-secondary">{b}</p>
            </li>
          ))}
        </ul>
        <p className="mt-4"><More href={LINKS.mechanics}>Lock rules</More></p>
      </Panel>
    </Page>
  );
}

/** Both locks side by side: one pays and then hands the DUST back, the other keeps on paying. */
function TwoJars() {
  const [free, setFree] = useState(false);
  const [moving, setMoving] = useState(false);

  useEffect(() => {
    if (calm()) return;
    setMoving(true);
    const t = setTimeout(() => setFree(!free), (free ? FREE : LOCKED) * 1000);
    return () => clearTimeout(t);
  }, [free]);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Lock
        name="Time lock"
        thought="I think DUST will be worth more later."
        body="Lock it for 28 days to 1 year. You collect USDC every week while you wait, then get all your DUST back."
        note="Your weekly share gets smaller as the end gets closer."
        picture={<DustJar fill={free ? 0 : 1} closed={!free} burn={false} label="A jar of DUST that opens when its time is up" className="w-36 sm:w-44" />}
        coins={!free}
        fades
        bar={
          <>
            <span className="block h-2 overflow-hidden rounded-full bg-white/10">
              <span className="block h-full rounded-full bg-[#e0a23a]" style={{ width: free ? "0%" : "100%", animation: moving && !free ? `run-out ${LOCKED}s linear both` : undefined }} />
            </span>
            <span className="mt-2 block" data-testid="time-status">{free ? "Time's up. Your DUST is back!" : "Counting down to the end date"}</span>
          </>
        }
      />
      <Lock
        infinite
        name="Infinite Lock"
        thought="I'm here for the weekly rewards."
        body="You choose weekly USDC over DUST's price. Your DUST gets the most power it can have, and it never fades."
        note="There's no end date, so your DUST stays in the lock."
        picture={<DustJar fill={1} closed cold label="A jar of icy blue DUST that stays closed and keeps paying" className="w-36 sm:w-44" />}
        coins
        bar={
          <>
            <span className="diamond-bar block"><span className="diamond-beam" /></span>
            <span className="mt-2 block text-[#bae6fd]">No end date. It keeps on paying.</span>
          </>
        }
      />
    </div>
  );
}

function Lock({ name, infinite = false, thought, body, note, picture, coins, fades = false, bar }: { name: string; infinite?: boolean; thought: string; body: string; note: string; picture: ReactNode; coins: boolean; fades?: boolean; bar: ReactNode }) {
  return (
    <section className={`panel flex flex-col p-5 sm:p-6 ${infinite ? "panel-infinite" : ""}`}>
      <h3 className={`flex items-center gap-2 text-xl tracking-[0.02em] ${infinite ? "diamond-text" : ""}`}>{infinite && <InfinityIcon className="size-6" />}{name}</h3>
      <div className="relative mt-16 flex justify-center">
        {/* USDC, week after week. A time lock's coins shrink as its power fades. */}
        {coins && [0, 1, 2, 3].map((i) => (
          <Usdc key={i} size={34} className="pay-coin" style={{ "--i": i, "--size": fades ? 1.1 - i * 0.2 : 1.1, "--x": `${[-74, 70, -58, 84][i]}px`, "--times": fades ? 1 : "infinite" } as CSSProperties} />
        ))}
        {picture}
      </div>
      <div className="mt-6 text-center text-[15px] text-ink-secondary">{bar}</div>
      <p className="mt-6 text-xl leading-snug">&ldquo;{thought}&rdquo;</p>
      <p className="mt-3 leading-relaxed text-ink-secondary">{body}</p>
      <p className="mt-3 text-[15px] leading-relaxed text-ink-secondary">{note}</p>
    </section>
  );
}
