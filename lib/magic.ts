import { ARCHETYPE_LABEL, type Archetype, CORE, type Character, LUNA, character } from "@/content/characters";
import { LEGENDARY } from "@/content/rules";
import { shinyChance } from "@/lib/dust";

/** The practice counter in the guide: one veDUST, played with the shop's real prices and odds. */
export type Pet = { who: Character; shiny: boolean; fails: number; triedToday: boolean; days: number; spent: number; log: string };

export const SHINY_ITEM: Record<Archetype, { slug: string; name: string; cost: number }> = {
  lostboy: { slug: "rainbow-fruit", name: "Rainbow Fruit", cost: 5 },
  mermaid: { slug: "enchanted-coral", name: "Enchanted Coral", cost: 5 },
  pirate: { slug: "lucky-doubloon", name: "Lucky Doubloon", cost: 5 },
  pixie: { slug: "fairy-wand", name: "Fairy Wand", cost: 5 },
  legendary: { slug: "mysterious-potion", name: "Mysterious Potion", cost: 50 },
};
export const CLOCK_COST = 20;
export const REROLL_COST = 50;

export const FRESH: Pet = { who: LUNA, shiny: false, fails: 0, triedToday: false, days: 1, spent: 0, log: "This is Luna's veDUST. Pick an item to use on it." };

type Rng = () => number;
const pick = <T,>(list: T[], rng: Rng) => list[Math.min(list.length - 1, Math.floor(rng() * list.length))];

export function tryShiny(p: Pet, rng: Rng): Pet {
  if (p.shiny) return p;
  const item = SHINY_ITEM[p.who.archetype];
  const won = rng() < shinyChance(p.fails);
  const clock = p.triedToday ? CLOCK_COST : 0;
  return {
    ...p,
    shiny: won,
    fails: won ? p.fails : p.fails + 1,
    triedToday: true,
    spent: p.spent + item.cost + clock,
    log: `${won ? `It worked! ${p.who.name} is shiny.` : "No luck this time. The next try has a better chance."}${clock ? ` A Tick-Tock Clock (${CLOCK_COST} DUST) was used to try again today.` : ""}`,
  };
}

export function nextDay(p: Pet): Pet {
  return { ...p, triedToday: false, days: p.days + 1, log: "A new day. You get one shiny try without a Tick-Tock Clock." };
}

/** One try a day until it works or `n` days pass. */
export function tryDaily(p: Pet, n: number, rng: Rng): Pet {
  let next = p;
  let tries = 0;
  while (tries < n && !next.shiny) {
    if (next.triedToday) next = nextDay(next);
    next = tryShiny(next, rng);
    tries++;
  }
  const took = `${tries} ${tries === 1 ? "try" : "tries"}, one a day`;
  return tries === 0 ? p : { ...next, log: next.shiny ? `It worked after ${took}! ${next.who.name} is shiny.` : `${took}, and no luck yet. The chance keeps going up.` };
}

export function crystal(p: Pet, rng: Rng): Pet {
  const others = Array.from({ length: 10 }, (_, i) => i + 1).filter((i) => i !== p.who.index);
  const who = character(p.who.archetype, pick(others, rng));
  return { ...p, who, spent: p.spent + REROLL_COST, log: `Meet ${who.name}, another ${ARCHETYPE_LABEL[who.archetype]}.` };
}

export function stew(p: Pet, rng: Rng): Pet {
  if (p.who.archetype === "legendary") return p;
  const kind = pick(CORE.filter((a) => a !== p.who.archetype), rng);
  const who = character(kind, 1 + Math.min(9, Math.floor(rng() * 10)));
  return { ...p, who, spent: p.spent + REROLL_COST, log: `Meet ${who.name}, a ${ARCHETYPE_LABEL[who.archetype]}.` };
}

export function manuscript(p: Pet, rng: Rng): Pet {
  if (p.who.archetype === "legendary") return p;
  const who = character("legendary", 1 + Math.min(9, Math.floor(rng() * 10)));
  return { ...p, who, spent: p.spent + LEGENDARY.manuscriptCost, log: `${who.name}! This veDUST is Legendary for good.` };
}
