"use client";

import { useState } from "react";
import { More, Panel } from "@/components/ui";
import { ARCHETYPE_LABEL, type Character, art, shinyArt } from "@/content/characters";
import { LEGENDARY, LINKS } from "@/content/rules";
import { shinyChance } from "@/lib/dust";
import { pct } from "@/lib/format";
import { CLOCK_COST, FRESH, type Pet, REROLL_COST, SHINY_ITEM, crystal, manuscript, stew, tryDaily, tryShiny } from "@/lib/magic";

const roll = () => Math.random();

export function ShopDemo() {
  const [pet, setPet] = useState<Pet>(FRESH);
  const item = SHINY_ITEM[pet.who.archetype];
  const isLegendary = pet.who.archetype === "legendary";
  const use = (fn: (p: Pet) => Pet) => setPet(fn(pet));

  return (
    <Panel title="Nadette's Shop" intro="Spend DUST on items that change your character. This is a practice counter with the shop's real prices and odds, so you can see what it might cost before you spend a thing.">
      <div className="grid gap-6 sm:grid-cols-[230px_1fr]">
        <div className="text-center">
          <div className={`relative mx-auto size-48 overflow-hidden rounded-panel ring-1 ring-white/15 sm:size-auto sm:aspect-square ${pet.shiny ? "shadow-[0_0_44px_rgba(240,171,252,0.5)]" : ""}`}>
            {pet.shiny ? <ShinyVideo key={shinyArt(pet.who)} who={pet.who} /> : (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={art(pet.who)} src={art(pet.who)} alt={pet.who.name} width={230} height={230} className="pop size-full object-cover" />
            )}
          </div>
          <p className="mt-3 text-lg leading-tight" data-testid="pet-name">{pet.shiny && "Shiny "}{pet.who.name}</p>
          <p className="text-[15px] text-ink-secondary">{ARCHETYPE_LABEL[pet.who.archetype]}</p>
          <div className="well mt-3 flex items-center justify-between px-4 py-3">
            <span className="text-[15px] text-ink-secondary">DUST spent</span>
            <span className="text-xl tabular-nums" data-testid="spent">{pet.spent.toLocaleString("en-US")}</span>
          </div>
        </div>
        <div className="min-w-0 space-y-2">
          <Item slug={item.slug} name={item.name} cost={`${item.cost + (pet.triedToday && !pet.shiny ? CLOCK_COST : 0)} DUST`} disabled={pet.shiny} onClick={() => use((p) => tryShiny(p, roll))}>
            {pet.shiny ? "Already shiny." : `Try to make it shiny. ${pct(shinyChance(pet.fails))} chance${pet.triedToday ? `, with a Tick-Tock Clock (${CLOCK_COST}) to try again today` : ""}.`}
          </Item>
          <Item slug="rare-crystal" name="Rare Crystal" cost={`${REROLL_COST} DUST`} onClick={() => use((p) => crystal(p, roll))}>
            Swap for another {ARCHETYPE_LABEL[pet.who.archetype]}.
          </Item>
          <Item slug="transmogrification-stew" name="Transmogrification Stew" cost={`${REROLL_COST} DUST`} disabled={isLegendary} onClick={() => use((p) => stew(p, roll))}>
            {isLegendary ? "Doesn't work on a Legendary." : "Swap for a different kind of character. Never a Legendary."}
          </Item>
          <Item slug="ancient-manuscript" name="Ancient Manuscript" cost={`${LEGENDARY.manuscriptCost.toLocaleString("en-US")} DUST`} disabled={isLegendary} onClick={() => use((p) => manuscript(p, roll))}>
            {isLegendary ? "Already Legendary." : `Make it Legendary for good. The real one needs ${LEGENDARY.manuscriptLockDust.toLocaleString("en-US")}+ DUST in the lock.`}
          </Item>
        </div>
      </div>
      <p className="mt-5 min-h-14 leading-relaxed sm:min-h-7" aria-live="polite" data-testid="log">{pet.log}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" className="btn-ghost h-11" disabled={pet.shiny} onClick={() => use((p) => tryDaily(p, 10, roll))}>Try once a day for 10 days</button>
        <button type="button" className="btn-ghost h-11" disabled={pet === FRESH} onClick={() => setPet(FRESH)}>↻ Start over</button>
        <span className="text-[15px] tabular-nums text-ink-secondary">Day {pet.days}</span>
      </div>
      <p className="mt-5 text-[15px] leading-relaxed text-ink-secondary">
        <span className="text-ink">Good to know:</span> every failed try adds 0.5% to the next one, and that progress stays with the veDUST. A shiny character is animated and adds 5% to the Pearls you earn on Neverland&apos;s leaderboard. It doesn&apos;t change your power or your USDC.
      </p>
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

function Item({ slug, name, cost, disabled, onClick, children }: { slug: string; name: string; cost: string; disabled?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" disabled={disabled} onClick={onClick} data-item={slug} className="well flex w-full cursor-pointer items-center gap-3 p-3 text-left transition-colors hover:bg-white/[0.08] disabled:cursor-default disabled:opacity-55 disabled:hover:bg-white/[0.03]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/art/items/${slug}.avif`} alt="" width={52} height={52} className="size-13 shrink-0 object-contain" />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-baseline justify-between gap-x-3">
          <span>{name}</span>
          <span className="text-[15px] tabular-nums text-lavender">{cost}</span>
        </span>
        <span className="mt-0.5 block text-[14px] leading-snug text-ink-secondary">{children}</span>
      </span>
    </button>
  );
}
