import { expect, it } from "vitest";
import { FRESH, crystal, manuscript, stew, tryDaily, tryShiny } from "@/lib/magic";

const lose = () => 0.999;
const win = () => 0;

it("charges for a clock only on a second try the same day", () => {
  const one = tryShiny(FRESH, lose);
  expect(one).toMatchObject({ shiny: false, fails: 1, spent: 5 });
  expect(tryShiny(one, lose)).toMatchObject({ fails: 2, spent: 30 });
});

it("tries once a day without clocks, and stops when it works", () => {
  expect(tryDaily(FRESH, 10, lose)).toMatchObject({ fails: 10, spent: 50, days: 10 });
  expect(tryDaily(FRESH, 10, win)).toMatchObject({ shiny: true, spent: 5, days: 1 });
});

it("rerolls follow each item's rules", () => {
  for (const r of [0, 0.3, 0.6, 0.99]) {
    const c = crystal(FRESH, () => r);
    expect(c.who.archetype).toBe("pixie");
    expect(c.who.index).not.toBe(FRESH.who.index);
    expect(["lostboy", "mermaid", "pirate"]).toContain(stew(FRESH, () => r).who.archetype);
  }
});

it("a Manuscript keeps shiny progress, and a Legendary uses the 50 DUST potion", () => {
  const m = manuscript(tryShiny(FRESH, lose), win);
  expect(m).toMatchObject({ fails: 1, spent: 1_005 });
  expect(m.who.archetype).toBe("legendary");
  expect(stew(m, win)).toBe(m);
  expect(tryShiny({ ...m, triedToday: false }, lose).spent).toBe(1_055);
});
