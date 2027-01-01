"use client";

import { useEffect, useRef, useState } from "react";
import { More, Panel } from "@/components/ui";
import { ARCHETYPE_LABEL, type Character, art, shinyArt } from "@/content/characters";
import { LEGENDARY, LINKS } from "@/content/rules";
import { shinyChance } from "@/lib/dust";
import { pct } from "@/lib/format";
import { CLOCK_COST, FRESH, type Pet, REROLL_COST, shinyCost, crystal, manuscript, stew, tryDaily, tryShiny } from "@/lib/magic";
import { reveal } from "@/lib/reveal";

const roll = () => Math.random();

export function ShopDemo() {
  const [pet, setPet] = useState<Pet>(FRESH);
  const { item, clock, total } = shinyCost(pet);
  const isLegendary = pet.who.archetype === "legendary";
  const counter = useRef<HTMLDivElement>(null), log = useRef<HTMLParagraphElement>(null);
  // Bring the character back into view when it changes. On phones the items sit below it.
  useEffect(() => { if (pet !== FRESH) reveal(counter.current, log.current); }, [pet]);
  const use = (fn: (p: Pet) => Pet) => setPet(fn(pet));

  return (
    <Panel title="Nadette's Shop" intro="Spend DUST on items that change your character. This is a practice counter with the shop's real prices and odds, so you can see what it might cost before you spend a thing.">
      <div ref={counter} className="grid gap-4 md:grid-cols-[230px_1fr] md:gap-x-6">
        <div className="grid grid-cols-[38%_1fr] items-center gap-3 md:block md:text-center">
          <div className={`relative aspect-square w-full overflow-hidden rounded-panel ring-1 ring-white/15 ${pet.shiny ? "shadow-[0_0_44px_rgba(240,171,252,0.5)]" : ""}`}>
            {pet.shiny ? <ShinyVideo key={shinyArt(pet.who)} who={pet.who} /> : (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={art(pet.who)} src={art(pet.who)} alt={pet.who.name} width={230} height={230} className="pop size-full object-cover" />
            )}
          </div>
          <div className="min-w-0">
            <p className="flex min-h-12 items-end text-lg leading-tight md:mt-3 md:justify-center" data-testid="pet-name">{pet.shiny && "Shiny "}{pet.who.name}</p>
            <p className="text-[15px] text-ink-secondary">{ARCHETYPE_LABEL[pet.who.archetype]}</p>
            <div className="well mt-2 flex flex-col px-2 py-2 min-[390px]:flex-row min-[390px]:items-center min-[390px]:justify-between md:px-4">
              <span className="text-sm text-ink-secondary">DUST spent</span>
              <span className="text-lg tabular-nums" data-testid="spent">{pet.spent.toLocaleString("en-US")}</span>
            </div>
          </div>
        </div>
        <section className="well flex flex-col justify-center gap-3 p-3 sm:p-5" aria-label="Shiny attempts">
          <h4 className="flex items-center justify-between gap-2 text-lg">
            Shiny chance
            <span className="text-lavender tabular-nums" data-testid="chance">{pet.shiny ? "Shiny!" : pct(shinyChance(pet.fails))}</span>
          </h4>
          <dl className="space-y-2 text-sm tabular-nums sm:text-[15px]">
            <CostRow slug={item.slug} name={item.name} price={`${item.cost} DUST`} />
            <CostRow slug="tick-tock-clock" name="Tick-Tock Clock" price={clock ? `${clock} DUST` : "Not needed"} />
            <div className="flex justify-between border-t border-white/15 pt-3 text-base">
              <dt>Total for one try</dt>
              <dd className="text-lavender" data-testid="total">{pet.shiny ? "—" : `${total} DUST`}</dd>
            </div>
          </dl>
          <button type="button" className="btn-primary h-11" data-item={item.slug} disabled={pet.shiny} onClick={() => use((p) => tryShiny(p, roll))}>
            {pet.shiny ? "Already shiny" : "Try now"}
          </button>
          <button type="button" className="btn-ghost h-11 justify-center" disabled={pet.shiny} onClick={() => use((p) => tryDaily(p, 10, roll))}>Try once a day for 10 days</button>
          <div className="flex items-center justify-between text-[15px] text-ink-secondary">
            <span className="tabular-nums">Day {pet.days}</span>
            <button type="button" className="min-h-11 text-lavender disabled:opacity-50" disabled={pet === FRESH} onClick={() => setPet(FRESH)}>↻ Start over</button>
          </div>
        </section>
        <p ref={log} className="min-h-12 text-[15px] leading-6 md:col-span-2 md:min-h-6" aria-live="polite" data-testid="log">{pet.log}</p>
      </div>
      <h4 className="mt-4 mb-3 text-lg">Change your character</h4>
      <div className="space-y-2">
        <Item slug="rare-crystal" name="Rare Crystal" cost={`${REROLL_COST} DUST`} onClick={() => use((p) => crystal(p, roll))}>
          <span className="invisible col-start-1 row-start-1" aria-hidden>Swap for another Legendary.</span>
          <span className="col-start-1 row-start-1">Swap for another {ARCHETYPE_LABEL[pet.who.archetype]}.</span>
        </Item>
        <Item slug="transmogrification-stew" name="Transmogrification Stew" cost={`${REROLL_COST} DUST`} disabled={isLegendary} unavailable="Doesn’t work on a Legendary." onClick={() => use((p) => stew(p, roll))}>
          Change your character type. Excludes Legendaries.
        </Item>
        <Item slug="ancient-manuscript" name="Ancient Manuscript" cost={`${LEGENDARY.manuscriptCost.toLocaleString("en-US")} DUST`} disabled={isLegendary} unavailable="Already Legendary." onClick={() => use((p) => manuscript(p, roll))}>
          Become Legendary forever. Requires {LEGENDARY.manuscriptLockDust.toLocaleString("en-US")}+ DUST in this lock. Limited stock.
        </Item>
      </div>
      <ul className="mt-5 grid gap-3 md:grid-cols-3">
        {[
          ["fairy-wand", "Better odds", "Start at 1%. Each miss adds 0.5 percentage points. Progress stays with your veDUST."],
          ["tick-tock-clock", "Daily reset", `At midnight UTC, you can try without a Clock. Spend ${CLOCK_COST} DUST on a Clock to skip the wait.`],
          ["enchanted-coral", "Shiny bonus", "Each shiny earns you 5% more Pearls. Voting power and USDC stay the same."],
        ].map(([slug, title, body]) => (
          <li key={slug} className="well grid grid-cols-[36px_1fr] content-start items-center gap-x-3 gap-y-1 p-4 md:gap-y-2">
            <ItemArt slug={slug} />
            <h4>{title}</h4>
            <p className="col-start-2 text-sm leading-normal text-ink-secondary md:col-span-full md:text-[15px]">{body}</p>
          </li>
        ))}
      </ul>
      <p className="mt-2"><More href={`${LINKS.fieldGuide}/magic`}>All 9 items in the veDUST Field Guide</More></p>
    </Panel>
  );
}

/** Neverland's own animated shiny. The ordinary picture shows while it loads, as in the veDUST Field Guide.
    With reduced motion it rests on the video's first frame, so there the ordinary picture is left out. */
function ShinyVideo({ who }: { who: Character }) {
  const [failed, setFailed] = useState(false);
  const still = typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  return (
    <>
      <video src={shinyArt(who)} poster={still ? undefined : art(who)} autoPlay={!still} loop muted playsInline preload="auto" onError={() => setFailed(true)} aria-label={`Shiny ${who.name}`} className="size-full object-cover" />
      {failed && <span className="absolute inset-x-0 bottom-0 bg-night-deep/85 px-2 py-1.5 text-[13px]">The shiny picture couldn&apos;t load</span>}
    </>
  );
}

function ItemArt({ slug }: { slug: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/art/items/${slug}.avif`} alt="" width={36} height={36} className="size-9 shrink-0 object-contain" />;
}

function CostRow({ slug, name, price }: { slug: string; name: string; price: string }) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-2">
      <dt className="flex items-center gap-2"><ItemArt slug={slug} />{name}</dt>
      <dd className="shrink-0 text-lavender">{price}</dd>
    </div>
  );
}

function Item({ slug, name, cost, disabled, unavailable, onClick, children }: { slug: string; name: string; cost: string; disabled?: boolean; unavailable?: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" disabled={disabled} onClick={onClick} data-item={slug} className="well flex w-full cursor-pointer items-center gap-3 p-3 text-left transition-colors hover:bg-white/[0.08] disabled:cursor-default disabled:opacity-55 disabled:hover:bg-white/[0.03]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/art/items/${slug}.avif`} alt="" width={52} height={52} className="size-13 shrink-0 object-contain" />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-baseline justify-between gap-x-3">
          <span>{name}</span>
          <span className="text-[15px] tabular-nums text-lavender">{cost}</span>
        </span>
        <span className="mt-0.5 grid text-[14px] leading-snug text-ink-secondary">
          <span className="col-start-1 row-start-1 grid aria-hidden:invisible" aria-hidden={disabled}>{children}</span>
          {unavailable && <span className="col-start-1 row-start-1 aria-hidden:invisible" aria-hidden={!disabled}>{unavailable}</span>}
        </span>
      </span>
    </button>
  );
}
