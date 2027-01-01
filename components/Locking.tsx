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
    <Page href="/lock" title="Time or Infinite?" says="Both can earn weekly USDC. What matters more to you?">
      <TwoJars />
      <section className="panel space-y-4 p-5 sm:p-6">
        <h3 className="text-lg tracking-[0.02em]">Another way out without a burn</h3>
        <div className="well space-y-2 p-4 text-[15px] leading-normal text-[#dfcfee]">
          <h4 className="text-lg text-white">Sell your veDUST</h4>
          <p>You can sell either lock as an NFT. A buyer may pay less than the DUST inside.</p>
          <p className="text-[#e7cdff]">Collectors may pay extra for special traits, like Shiny or Olympian.</p>
        </div>
        <p><More href={LINKS.mechanics}>Lock rules</More></p>
      </section>
      <Early />
    </Page>
  );
}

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
  const { days, infinite = false } = STAGES.find((s) => s.id === id)!;
  const burn = Math.round(exitPenalty(days) * 100) / 100, kept = 1 - burn;
  const scene = useRef<HTMLDivElement>(null);
  const [broken, setBroken] = useState(false);
  useEffect(() => {
    if (broken) reveal(scene.current, scene.current);
  }, [broken, id]);

  return (
    <div id="early" className="scroll-mt-6">
      <Panel
        title="What if I can't wait?"
        intro={
          <>
            <span className="block text-balance">
              You can break a lock early.{" "}
              <span className="block sm:inline">That burns 25–75% of your DUST.</span>
            </span>
            <span className="block text-balance max-[340px]:tracking-[-0.01em]">The less time left, the less you lose.</span>
          </>
        }
      >
        <Chips label="The lock you'd break" options={STAGES} value={id} onChange={setId} />
        <div ref={scene} className={`flex flex-col items-center justify-center gap-5 sm:flex-row sm:gap-8 ${broken ? "pt-14" : "pt-[26px]"}`}>
          <DustJar
            fill={broken ? kept : 1}
            closed={!broken}
            cold={infinite}
            label={broken ? `The jar, broken open, with about ${pct(kept)} of the DUST left` : "The jar, corked and full"}
            className="w-36 shrink-0 sm:w-40"
          />
          <div className="flex flex-col items-center gap-5 sm:items-start">
            <div aria-live="polite" aria-atomic="true" className="empty:hidden">
              {broken && (
                <>
                  <p className="text-xl leading-snug tabular-nums text-balance" data-testid="lock-state">You keep about {pct(kept)}, and {pct(burn)} burns</p>
                  <p className="mt-2 leading-relaxed text-ink-secondary">
                    {id === "done"
                      ? "It never burns less than that, so this close to the end it's worth the wait."
                      : "What you keep is yours right away. The burned part is gone for good."}
                  </p>
                </>
              )}
            </div>
            <button type="button" className="btn-ghost h-12! px-6!" onClick={() => setBroken(!broken)}>
              {broken ? "Put the cork back" : "Break it early"}
            </button>
          </div>
        </div>
        <p className="mt-6 border-t border-white/10 pt-4 text-[15px] leading-relaxed text-ink-secondary">
          <span className="text-ink">Need DUST now?</span> Claim to your wallet and keep 50%. Break a new Infinite Lock and you keep about 25%.
        </p>
      </Panel>
    </div>
  );
}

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
    <div>
      <div className="grid grid-cols-2 gap-x-2 sm:gap-x-4">
        <Lock
          name="Time lock"
          thought="I hope to sell DUST for more when my lock ends and earn USDC while I wait."
          picture={<DustJar fill={1} closed={!free} burn={false} label="A jar of DUST that opens when its time is up" className="w-[88px] sm:w-[118px]" />}
          coins={!free}
          fades
          bar={
            <>
              <span className="block h-2 overflow-hidden rounded-full bg-white/10">
                <span className="block h-full rounded-full bg-[#e0a23a]" style={{ width: free ? "0%" : "100%", animation: moving && !free ? `run-out ${LOCKED}s linear both` : undefined }} />
              </span>
              <span className="sr-only" data-testid="time-status">{free ? "Time's up! You can withdraw all your DUST." : "Counting down to the end date"}</span>
            </>
          }
        />
        <Lock
          infinite
          name="Infinite Lock"
          thought="I care more about weekly USDC than selling my DUST at a higher price."
          picture={<DustJar fill={1} closed cold label="A jar of icy blue DUST that stays closed and keeps paying" className="w-[88px] sm:w-[118px]" />}
          coins
          bar={
            <>
              <span className="diamond-bar block"><span className="diamond-beam" /></span>
            </>
          }
        />
      </div>
      <div className="mt-4 space-y-2 text-sm leading-normal text-[#dfcfee] sm:text-center sm:text-[15px] sm:text-balance">
        <p>Weekly USDC can go up or down. With either lock, you still own the DUST inside.</p>
        <p><strong>Picking a time lock?</strong> Dates round down to Thursday at midnight UTC. Pick five weeks to clear the 28-day minimum.</p>
      </div>
    </div>
  );
}

function Lock({ name, infinite = false, thought, picture, coins, fades = false, bar }: { name: string; infinite?: boolean; thought: string; picture: ReactNode; coins: boolean; fades?: boolean; bar: ReactNode }) {
  return (
    <section className={`panel row-span-7 grid grid-rows-subgrid min-w-0 px-2.5 py-3.5 text-center sm:p-[22px] ${infinite ? "panel-infinite" : ""}`}>
      <h3 className={`flex items-center justify-center gap-1 text-[17px] tracking-[0.02em] sm:gap-2 sm:text-[23px] ${infinite ? "diamond-text" : "text-[#ffdb91]"}`}>{infinite && <InfinityIcon className="size-[18px] sm:size-6" />}{name}</h3>
      <p className="pt-3 text-balance text-sm leading-[1.42] sm:text-lg sm:leading-[1.42]">&ldquo;{thought}&rdquo;</p>
      <div className="relative mt-[34px] flex items-end justify-center sm:mt-12">
        {/* USDC, week after week. A time lock's coins shrink as its power fades. */}
        {coins && [0, 1, 2, 3].map((i) => (
          <Usdc key={i} size={34} className="pay-coin max-sm:[zoom:0.63]" style={{ "--i": i, "--size": fades ? 1.1 - i * 0.2 : 1.1, "--x": `${[-74, 70, -58, 84][i]}px`, "--times": fades ? 1 : "infinite" } as CSSProperties} />
        ))}
        {picture}
      </div>
      <div className="my-4">{bar}</div>
      <Fact label="Duration">{infinite ? "No end date" : "28 days to 1 year"}</Fact>
      <Fact label="Voting power">{infinite ? <>Stays full<br />1 DUST = 1 veDUST</> : "Fades to zero by the end"}</Fact>
      <Fact label="Withdraw without a burn">{infinite ? "Switch to a time lock and wait about a year." : "Withdraw all your DUST at the end."}</Fact>
    </section>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <p className="border-t border-white/12 py-[13px] text-sm leading-[1.42] text-pretty last:pb-0 sm:text-base sm:leading-[1.42]">
      <span className="mb-1 block text-xs text-[#d2bedf] sm:text-[13px]">{label}</span>
      {children}
    </p>
  );
}
