"use client";

import { type CSSProperties, useState } from "react";
import { DustJar } from "@/components/DustJar";
import { More, Panel, Usdc } from "@/components/ui";
import { dust, pct } from "@/lib/format";
import { LINKS, REVENUE_SPLIT } from "@/content/rules";

/** One stream for each place the money goes. Its width and its coins follow the split in Neverland's docs. */
const STREAMS = [
  { d: "M300 0C300 80 100 50 100 150", wide: 30, coins: 5 },
  { d: "M300 0C300 60 300 90 300 150", wide: 18, coins: 3 },
  { d: "M300 0C300 80 500 50 500 150", wide: 12, coins: 2, share: 0.02 },
];

const EXAMPLE_USDC = 1_000;
const HOLDERS = [
  { name: "A little DUST, a short lock", fill: 0.25, coins: 1, share: 0.01 },
  { name: "More DUST, a longer lock", fill: 0.6, coins: 2, share: 0.02 },
  { name: "Lots of DUST, an Infinite Lock", fill: 1, coins: 4, share: 0.04, infinite: true },
];

export function RevenueDemo() {
  const [holder, setHolder] = useState(0);
  const { share } = HOLDERS[holder];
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
        <div className="grid grid-cols-3 gap-1.5 sm:gap-4" role="group" aria-label="Where the revenue goes">
          {REVENUE_SPLIT.map((s, i) => (
            <button key={s.id} type="button" aria-pressed={i === part} onClick={() => setPart(i)} className="chip min-w-0 !rounded-2xl !px-1 !py-3 max-sm:!text-[13px] sm:!px-2 sm:!text-base">{s.label}</button>
          ))}
        </div>
        {/* All three descriptions size the same row, including when the text wraps. */}
        <div className="mt-4 grid text-center leading-relaxed text-ink-secondary" aria-live="polite" aria-atomic="true">
          {REVENUE_SPLIT.map((s, i) => (
            <p key={s.id} className="col-start-1 row-start-1 aria-hidden:invisible" aria-hidden={i !== part} data-testid={i === part ? "stream" : undefined}>
              {s.body}
            </p>
          ))}
        </div>
      </div>

      <h4 className="mt-8 text-lg tracking-[0.02em]">How much USDC is yours?</h4>
      <p className="mt-1 text-[15px] leading-relaxed text-ink-secondary">
        Every Thursday at midnight UTC, Neverland checks your voting power.
        {" "}<strong className="text-ink">1% of the voting power earns 1% of the holders’ USDC.</strong> Your earnings can change each week.
      </p>
      <p className="mt-5 text-[15px]">Tap a jar to see your share!</p>
      <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-4" role="group" aria-label="Example voting power">
        {HOLDERS.map((h, i) => (
          <div key={h.name} className="relative isolate flex min-w-0 flex-col items-center py-3 text-center text-[13px] leading-snug text-ink-secondary sm:text-[15px]">
            <span className="pointer-events-none relative z-20 flex h-7 items-end justify-center -space-x-2" aria-hidden>
              {Array.from({ length: h.coins }, (_, k) => <Usdc key={k} size={22} className="ring-2 ring-surface" />)}
            </span>
            <DustJar fill={h.fill} closed cold={h.infinite} grains={1500} label="" className="pointer-events-none z-20 my-3 w-16 sm:w-24" />
            <button type="button" aria-pressed={i === holder} onClick={() => setHolder(i)}
              className="chip absolute inset-0 z-10 !rounded-2xl !p-0">
              <span className="sr-only">{h.name}, {pct(h.share)} of voting power</span>
            </button>
            <span aria-hidden className="pointer-events-none relative z-20 px-1 text-balance">{h.name}</span>
          </div>
        ))}
      </div>
      <p className="well mt-3 p-4 text-center text-[15px] text-balance tabular-nums sm:text-lg" aria-live="polite" aria-atomic="true">
        If holders share <strong className="whitespace-nowrap text-lavender">{dust(EXAMPLE_USDC)} USDC</strong> this week,{" "}
        your <strong className="text-lavender">{pct(share)} voting power</strong> earns you{" "}
        <strong className="whitespace-nowrap text-lavender">{dust(EXAMPLE_USDC * share)} USDC</strong>.
      </p>
      <p className="mt-2"><More href={LINKS.revenue}>How revenue is shared</More></p>
    </Panel>
  );
}
