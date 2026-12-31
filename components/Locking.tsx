"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { DustJar } from "@/components/DustJar";
import { Chips, InfinityIcon, More, Page, Panel, Usdc } from "@/components/ui";
import { LINKS, LOCK } from "@/content/rules";
import { exitPenalty } from "@/lib/dust";
import { pct } from "@/lib/format";
import { calm } from "@/lib/grains";
import { reveal } from "@/lib/reveal";

const LOCKED = 8, FREE = 4.5; // seconds the time lock's little story spends locked, then open

export function Locking() {
  return (
    <Page href="/lock" title="Time or Infinite?" says="Both locks let you earn USDC each week. Would you like an end date, or would you like your power to stay full?">
      <TwoJars />
      <Panel title="Ways out that burn nothing" intro="You never have to break a lock to leave it.">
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
      <Early />
    </Page>
  );
}

const WAYS = [
  ["Wait for the end date", "When time is up, withdraw all your DUST. Nothing burns."],
  ["Switch an Infinite Lock back", "Turn it into a time lock. In about a year, you can withdraw all your DUST."],
  ["Sell the veDUST", "It's an NFT, so you can list either kind of lock. The buyer decides what it's worth, which may be less than the DUST inside."],
];

// An Infinite Lock first turns into a 1-year lock, so breaking it costs the same as breaking a brand-new one.
const STAGES: { id: string; label: string; days: number; infinite?: boolean }[] = [
  { id: "new", label: "A year left", days: LOCK.maxDays },
  { id: "half", label: "6 months left", days: LOCK.maxDays / 2 },
  { id: "done", label: "1 day left", days: 1 },
  { id: "infinite", label: "Infinite Lock", days: LOCK.maxDays, infinite: true },
];

/** What pulling the cork out early does. It comes last on the page and stays small, because it's optional. */
function Early() {
  const [id, setId] = useState("half");
  const [broken, setBroken] = useState(false);
  const { days, infinite = false } = STAGES.find((s) => s.id === id)!;
  const burn = Math.round(exitPenalty(days) * 100) / 100, kept = broken ? 1 - burn : 1;
  const scene = useRef<HTMLDivElement>(null), before = useRef("");
  // On short screens, bring the jar and what happened to it into view.
  useEffect(() => {
    const now = `${id}${broken}`;
    if (before.current && before.current !== now) reveal(scene.current, scene.current);
    before.current = now;
  }, [id, broken]);

  return (
    <div id="early" className="scroll-mt-6">
      <Panel title="What if I can't wait?" intro="You can break a lock early, and part of the DUST inside burns. The closer a time lock is to its end, the less that is.">
        <Chips label="The lock you'd break" options={STAGES} value={id} onChange={setId} />
        <div ref={scene} className="mt-2 grid items-center gap-5 sm:grid-cols-[200px_1fr] sm:gap-8">
          <DustJar fill={kept} closed={!broken} cold={infinite} label={broken ? `The jar, broken open, with about ${pct(kept)} of the DUST left` : "The jar, corked and full"} className="mx-auto mt-12 w-36 sm:w-40" />
          <div className="sm:pt-6">
            <div aria-live="polite" className="min-h-32 sm:min-h-24">
              <div key={`${id}${broken}`} className="pop">
                <p className="text-xl leading-snug" data-testid="lock-state">{broken ? `You keep about ${pct(kept)}, and ${pct(burn)} burns` : "While the cork is in, nothing burns."}</p>
                <p className="mt-2 leading-relaxed text-ink-secondary">
                  {!broken
                    ? infinite ? "It keeps paying you USDC every week, for as long as you leave it." : "You can earn USDC each week and withdraw all your DUST at the end."
                    : id === "done" ? "It never burns less than that, so this close to the end it's worth the wait." : "What you keep is yours right away. The burned part is gone for good."}
                </p>
              </div>
            </div>
            <button type="button" className="btn-ghost !h-12 !px-6" onClick={() => setBroken(!broken)}>{broken ? "Put the cork back" : "Break it early"}</button>
          </div>
        </div>
        <p className="mt-6 border-t border-white/10 pt-4 text-[15px] leading-relaxed text-ink-secondary">
          <span className="text-ink">Claiming into an Infinite Lock just to break it?</span> You&apos;d keep about 25%. Claiming to your wallet keeps 50%.
        </p>
      </Panel>
    </div>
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
        body="Lock for 28 days to a year. The end date rounds down to Thursday at midnight UTC. Pick five weeks to be sure you get 28 full days."
        note="Your power fades as the end gets closer. Your weekly USDC can go up or down."
        picture={<DustJar fill={1} closed={!free} burn={false} label="A jar of DUST that opens when its time is up" className="w-36 sm:w-44" />}
        coins={!free}
        fades
        bar={
          <>
            <span className="block h-2 overflow-hidden rounded-full bg-white/10">
              <span className="block h-full rounded-full bg-[#e0a23a]" style={{ width: free ? "0%" : "100%", animation: moving && !free ? `run-out ${LOCKED}s linear both` : undefined }} />
            </span>
            <span className="mt-2 block" data-testid="time-status">{free ? "Time's up! You can withdraw all your DUST." : "Counting down to the end date"}</span>
          </>
        }
      />
      <Lock
        infinite
        name="Infinite Lock"
        thought="I'm here for the weekly rewards."
        body="Each DUST gives you one veDUST of voting power. It stays at full strength for as long as you leave it here."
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
