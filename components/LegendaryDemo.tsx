"use client";

import { useRef, useState } from "react";
import { Chips, More, Panel, Slider } from "@/components/ui";
import { LUNA, NADETTE, art } from "@/content/characters";
import { LEGENDARY, LINKS } from "@/content/rules";
import { legendaryOutcome } from "@/lib/dust";
import { reveal } from "@/lib/reveal";

const AMOUNTS = [100, 500, 1_000, 5_000, 9_999, 10_000, 12_500, 15_000, 25_000];
const n = (x: number) => x.toLocaleString("en-US");

export function LegendaryDemo() {
  const [into, setInto] = useState<"new" | "existing">("new");
  const [from, setFrom] = useState<"wallet" | "claim">("claim");
  const [step, setStep] = useState(4);
  const recipe = useRef<HTMLDivElement>(null), hint = useRef<HTMLDivElement>(null);
  const see = () => reveal(recipe.current, hint.current);
  const amount = AMOUNTS[step];
  const { legendary } = legendaryOutcome({ from, into, dust: amount });
  const who = legendary ? NADETTE : LUNA;

  const requirements = [
    { met: from === "wallet", label: "DUST from your wallet" },
    { met: into === "new", label: "A brand-new lock" },
    { met: amount >= LEGENDARY.newLockDust, label: `At least ${n(LEGENDARY.newLockDust)} DUST` },
  ];

  return (
    <Panel title="Get one of the 10 rarest characters" intro={
      <span className="grid" aria-live="polite">
        <span className="col-start-1 row-start-1 aria-hidden:invisible" aria-hidden={legendary}>Three things guarantee a Legendary. Can you find them?</span>
        <span className="col-start-1 row-start-1 aria-hidden:invisible" aria-hidden={!legendary}>
          <strong className="text-[#ffd77a]">You found it!</strong> Lock {n(LEGENDARY.newLockDust)}+ wallet DUST in a new Time or Infinite Lock. You’ll get one of 10 random Legendaries.
        </span>
      </span>
    }>
      <div ref={recipe} className="grid items-center gap-5 sm:gap-6 sm:grid-cols-[1fr_220px]">
        <div className="space-y-5">
          <div>
            <p className="mb-2 text-[15px] text-ink-secondary">The DUST comes from</p>
            <Chips label="The DUST comes from" options={[{ id: "claim", label: "Rewards I'm claiming" }, { id: "wallet", label: "My wallet" }]} value={from} onChange={(v) => { setFrom(v); see(); }} />
          </div>
          <div>
            <p className="mb-2 text-[15px] text-ink-secondary">It goes into</p>
            <Chips label="It goes into" options={[{ id: "new", label: "A new lock" }, { id: "existing", label: "A lock I have" }]} value={into} onChange={(v) => { setInto(v); see(); }} />
          </div>
          <div className="@container">
            <div className="[@container(width<275px)]:[&_label]:w-full">
              <Slider label={into === "new" ? "DUST in the new lock" : "DUST in that lock afterwards"} value={step} min={0} max={AMOUNTS.length - 1} onChange={setStep} text={n(amount)} />
            </div>
          </div>
        </div>
        <figure className="text-center">
          <span className={`relative mx-auto block size-32 overflow-hidden rounded-panel transition-shadow duration-300 sm:size-52 ${legendary ? "shadow-[0_0_48px_rgba(255,215,122,0.45)] ring-2 ring-[#ffd77a]" : "ring-1 ring-white/15"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={who.name} src={art(who)} alt={`${who.name}, an example character`} width={208} height={208} className="pop size-full object-cover" />
          </span>
          <figcaption className="mt-2 text-[15px]" data-testid="legendary-result">{legendary ? "Legendary, guaranteed" : into === "new" ? "One of the 40 core characters" : "Keeps the character it has"}</figcaption>
        </figure>
      </div>
      <div ref={hint} className="mt-5" aria-live="polite" aria-atomic="true">
        <ul className="grid gap-2 text-[15px] md:grid-cols-3" aria-label="Legendary requirements">
          {requirements.map(({ met, label }) => (
            <li key={label} className={`flex items-center gap-2 ${met ? "text-ink" : "text-ink-secondary"}`}>
              <span className={`grid size-5 shrink-0 place-items-center rounded-full border ${met ? "border-low bg-low/10 text-low" : "border-white/40"}`} aria-hidden>
                {met && <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M3 8l3 3 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>}
              </span>
              <span><span className="sr-only">{met ? "Met" : "Missing"}: </span>{label}</span>
            </li>
          ))}
        </ul>
      </div>
      <section className="well my-5 grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2 p-4 sm:gap-x-5 sm:p-5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/items/ancient-manuscript.avif" alt="" width={88} height={88} className="size-14 object-contain sm:row-span-3 sm:size-22" />
        <h4 className="text-lg leading-snug">Another way to become Legendary</h4>
        <p className="text-[15px] leading-relaxed text-ink-secondary max-sm:col-span-full">
          Already have {n(LEGENDARY.manuscriptLockDust)}+ DUST in one lock? An Ancient Manuscript from Nadette’s Shop makes your character Legendary for good.
        </p>
        <p className="flex flex-wrap items-center gap-x-3 text-[15px] max-sm:col-span-full">
          <strong className="text-lavender">{n(LEGENDARY.manuscriptCost)} DUST</strong>
          <span className="border-l border-white/25 pl-3 text-[#ffd77a]">Limited supply</span>
        </p>
      </section>
      <p className="mt-2 text-[15px] leading-relaxed text-ink-secondary">
        <span className="text-ink">It&apos;s for collecting, not for income.</span> A Legendary has the same power and earns the same USDC as any other character with the same lock.
      </p>
      <p className="mt-2"><More href={`${LINKS.fieldGuide}/legendary`}>More in the veDUST Field Guide</More></p>
    </Panel>
  );
}
