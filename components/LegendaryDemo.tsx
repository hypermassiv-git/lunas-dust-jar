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
  const recipe = useRef<HTMLDivElement>(null), hint = useRef<HTMLParagraphElement>(null);
  const see = () => reveal(recipe.current, hint.current);
  const amount = AMOUNTS[step];
  const { legendary, manuscript } = legendaryOutcome({ from, into, dust: amount });
  const who = legendary ? NADETTE : LUNA;

  const missing = [
    into !== "new" && "a brand-new lock",
    from !== "wallet" && "DUST from your wallet",
    amount < LEGENDARY.newLockDust && `at least ${n(LEGENDARY.newLockDust)} DUST`,
  ].filter(Boolean) as string[];

  return (
    <Panel title="Get one of the 10 rarest characters" intro="Every veDUST comes with a character. Three things together guarantee a Legendary. Can you find them?">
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
          <Slider label={into === "new" ? "DUST in the new lock" : "DUST in that lock afterwards"} value={step} min={0} max={AMOUNTS.length - 1} onChange={setStep} text={n(amount)} />
        </div>
        <figure className="text-center">
          <span className={`relative mx-auto block size-32 overflow-hidden rounded-panel transition-shadow duration-300 sm:size-52 ${legendary ? "shadow-[0_0_48px_rgba(255,215,122,0.45)] ring-2 ring-[#ffd77a]" : "ring-1 ring-white/15"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={who.name} src={art(who)} alt={`${who.name}, an example character`} width={208} height={208} className="pop size-full object-cover" />
          </span>
          <figcaption className="mt-2 text-[15px]" data-testid="legendary-result">{legendary ? "Legendary, guaranteed" : into === "new" ? "One of the 40 core characters" : "Keeps the character it has"}</figcaption>
        </figure>
      </div>
      <p ref={hint} className="mt-3 min-h-20 sm:mt-5 leading-relaxed text-ink-secondary sm:min-h-14" aria-live="polite">
        {legendary
          ? "That's it: DUST from your wallet, in a brand-new lock, 10,000 or more. A time lock or an Infinite Lock both work. Which of the 10 you get isn't your choice."
          : `Still missing: ${missing.join(", ")}.`}
        {manuscript && ` There's another way, though. With ${n(LEGENDARY.manuscriptLockDust)}+ DUST in the lock, an Ancient Manuscript from Nadette's Shop (${n(LEGENDARY.manuscriptCost)} DUST) makes it Legendary. Nadette only has a limited supply.`}
      </p>
      <p className="mt-2 text-[15px] leading-relaxed text-ink-secondary">
        <span className="text-ink">It&apos;s for collecting, not for income.</span> A Legendary has the same power and earns the same USDC as any other character with the same lock.
      </p>
      <p className="mt-2"><More href={`${LINKS.fieldGuide}/legendary`}>More in the veDUST Field Guide</More></p>
    </Panel>
  );
}
