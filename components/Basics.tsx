"use client";

import { useState } from "react";
import { Page, More, Panel } from "@/components/ui";
import { ALLOCATION, LINKS, TOTAL_SUPPLY } from "@/content/rules";

const STEPS = [
  {
    name: "Get",
    title: "Get some DUST",
    body: "Supply or borrow on Neverland and you earn DUST while your position is open. You can also buy it on an exchange.",
  },
  {
    name: "Claim",
    title: "Claim what you earned",
    body: "Earned DUST waits for you until you claim it. Take it to your wallet, or put it straight into a lock.",
  },
  {
    name: "Lock",
    title: "Lock it to get veDUST",
    body: "Put DUST in a lock and you get veDUST: an NFT with a character on it that holds your DUST and your power.",
  },
  {
    name: "Get paid",
    title: "Collect USDC every week",
    body: "Part of what Neverland earns goes to veDUST holders each week. More DUST and a longer lock mean more power, and a bigger cut.",
  },
  {
    name: "Unlock",
    title: "Get your DUST back",
    body: "When a time lock ends, you can withdraw all the DUST inside without a penalty. An Infinite Lock has no end date.",
  },
];

export function Basics() {
  const [step, setStep] = useState(0);
  const [slice, setSlice] = useState(0);
  const s = STEPS[step];
  const part = ALLOCATION[slice];

  return (
    <Page href="/basics" title="Meet DUST" says="Hi, I'm Luna. I look after the dust jar. Follow one grain with me and you'll know how all of this fits together.">
      <Panel title="The life of a grain of DUST" intro="Tap a stop, or step through with the arrows.">
        <ol className="relative grid grid-cols-5">
          <span aria-hidden className="absolute left-[10%] right-[10%] top-[21px] h-0.5 rounded-full bg-white/15" />
          <span aria-hidden className="absolute left-[10%] top-[21px] h-0.5 rounded-full bg-gradient-to-r from-brand-from to-violet-strong transition-[width] duration-500" style={{ width: `${step * 20}%` }} />
          {STEPS.map((x, i) => (
            <li key={x.name} className="relative">
              <button type="button" onClick={() => setStep(i)} aria-current={i === step ? "step" : undefined} className="flex w-full cursor-pointer flex-col items-center gap-2 rounded-xl text-[13px] text-ink-secondary aria-[current=step]:text-ink sm:text-[15px]">
                <span className={`flex size-11 items-center justify-center rounded-full text-base tabular-nums transition-colors duration-300 ${i === step ? "bg-lavender text-night-deep shadow-[0_0_24px_rgba(229,205,254,0.55)]" : i < step ? "bg-[#7b35c4] text-ink" : "bg-[#3d1c66] text-ink-secondary"}`}>{i + 1}</span>
                {x.name}
              </button>
            </li>
          ))}
        </ol>
        <div className="well mt-6 p-5" aria-live="polite">
          <div key={step} className="pop min-h-32 sm:min-h-20">
            <p className="text-xl">{s.title}</p>
            <p className="mt-1.5 leading-relaxed text-ink-secondary">{s.body}</p>
          </div>
        </div>
        <div className="mt-4 flex justify-between">
          <button type="button" className="btn-ghost h-11" disabled={step === 0} onClick={() => setStep(step - 1)}>← Back</button>
          <button type="button" className="btn-ghost h-11" disabled={step === STEPS.length - 1} onClick={() => setStep(step + 1)}>Next →</button>
        </div>
      </Panel>

      <Panel title="There will only ever be 100 million" intro="All DUST was created once, at launch, and no more can be made. Every burn makes the total smaller. Tap a part to see who it was set aside for.">
        <div className="flex h-14 gap-0.5" role="group" aria-label="How the supply was set aside">
          {ALLOCATION.map((a, i) => (
            <button
              key={a.label}
              type="button"
              aria-pressed={i === slice}
              aria-label={`${a.label}, ${a.share}%`}
              onClick={() => setSlice(i)}
              style={{ flexGrow: a.share }}
              className={`min-w-6 basis-0 cursor-pointer text-sm tabular-nums transition-colors first:rounded-l-xl last:rounded-r-xl ${i === slice ? "bg-lavender text-night-deep" : "bg-[#6a35a8] text-ink hover:bg-[#7f45c4]"}`}
            >
              <span className={a.share < 8 ? "hidden sm:inline" : ""}>{a.share}<span className={a.share < 15 ? "hidden sm:inline" : ""}>%</span></span>
            </button>
          ))}
        </div>
        <p className="mt-4 min-h-14 leading-relaxed" aria-live="polite">
          <span className="text-lg">{part.label}: {part.share}%</span>
          <span className="block text-[15px] text-ink-secondary">{((TOTAL_SUPPLY * part.share) / 100).toLocaleString("en-US")} DUST. {part.note}</span>
        </p>
        <More href={LINKS.tokenomics}>Full tokenomics</More>
      </Panel>
    </Page>
  );
}
