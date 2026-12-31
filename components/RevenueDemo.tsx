"use client";

import { type CSSProperties, useState } from "react";
import { DustJar } from "@/components/DustJar";
import { More, Panel, Usdc } from "@/components/ui";
import { LINKS, REVENUE_SPLIT } from "@/content/rules";

/** One stream for each place the money goes. Its width and its coins follow the split in Neverland's docs. */
const STREAMS = [
  { d: "M300 0C300 80 100 50 100 150", wide: 30, coins: 5 },
  { d: "M300 0C300 60 300 90 300 150", wide: 18, coins: 3 },
  { d: "M300 0C300 80 500 50 500 150", wide: 12, coins: 2 },
];

const HOLDERS = [
  { name: "A little DUST, a short lock", fill: 0.25, coins: 1 },
  { name: "More DUST, a longer lock", fill: 0.6, coins: 2 },
  { name: "Lots of DUST, an Infinite Lock", fill: 1, coins: 4, infinite: true },
];

export function RevenueDemo() {
  const [part, setPart] = useState(0);

  return (
    <Panel title="A cut of what Neverland earns" intro="Neverland earns when people use it. Some of that goes to veDUST holders every week, in USDC. Tap a place to see what happens there.">
      <div className="well overflow-hidden p-4 sm:p-6">
        <p className="relative z-[1] mx-auto flex w-fit items-center gap-2 rounded-full bg-[#3d1c66] px-5 py-2.5 ring-1 ring-lavender/40"><Usdc size={24} />Neverland earns</p>
        <svg viewBox="0 0 600 150" className="-mt-1 block w-full" aria-hidden>
          {STREAMS.map((s, i) => (
            <path key={s.d} d={s.d} fill="none" stroke={i === part ? "#b16eff" : "#5a2c93"} strokeOpacity={i === part ? 0.75 : 0.6} strokeWidth={s.wide} className="transition-[stroke] duration-300" />
          ))}
          {STREAMS.flatMap((s) => Array.from({ length: s.coins }, (_, k) => (
            <g key={s.d + k} className="stream-coin" style={{ offsetPath: `path("${s.d}")`, "--at": `${((k + 0.5) / s.coins) * 100}%`, "--delay": `${(-6 * k) / s.coins}s` } as CSSProperties}>
              <circle r="14" fill="#2a74d6" />
              <image href="/tokens/usdc.svg" x="-12" y="-12" width="24" height="24" />
            </g>
          )))}
        </svg>
        <div className="grid grid-cols-3 gap-2 sm:gap-4" role="group" aria-label="Where the revenue goes">
          {REVENUE_SPLIT.map((s, i) => (
            <button key={s.id} type="button" aria-pressed={i === part} onClick={() => setPart(i)} className="chip !rounded-2xl !px-2 !py-3 sm:!text-base">{s.label}</button>
          ))}
        </div>
        <p className="mt-4 min-h-12 text-center leading-relaxed text-ink-secondary" aria-live="polite" data-testid="stream">{REVENUE_SPLIT[part].body}</p>
      </div>

      <h4 className="mt-8 text-lg tracking-[0.02em]">How much USDC is yours?</h4>
      <p className="mt-1 text-[15px] leading-relaxed text-ink-secondary">Every Thursday at midnight UTC, Neverland takes a snapshot of everyone&apos;s veDUST power. If you have 1% of the power, you can claim 1% of that week&apos;s USDC for holders. How much you get depends on what Neverland earned and how much power everyone else has.</p>
      <ul className="mt-5 grid grid-cols-3 gap-2 sm:gap-4">
        {HOLDERS.map((h) => (
          <li key={h.name} className="flex flex-col items-center text-center text-[13px] leading-snug text-ink-secondary sm:text-[15px]">
            <span className="flex h-14 items-end justify-center -space-x-2" aria-label={`${h.coins} of the USDC coins`} role="img">
              {Array.from({ length: h.coins }, (_, k) => <Usdc key={k} size={30} className="ring-2 ring-surface" />)}
            </span>
            <DustJar fill={h.fill} closed cold={h.infinite} grains={1500} label="" className="mb-3 mt-3 w-16 sm:w-24" />
            {h.name}
          </li>
        ))}
      </ul>

      <p className="mt-6 text-[15px] leading-relaxed text-ink-secondary">
        You don&apos;t have to vote to get paid. How the money is split is up to the team and can change. veDUST holders&apos; part can be up to half.
      </p>
      <p className="mt-2"><More href={LINKS.revenue}>How revenue is shared</More></p>
    </Panel>
  );
}
