import { LUNA, art, character } from "@/content/characters";
import { LEGENDARY } from "@/content/rules";

/** The four uses, as the home page introduces them. They have to make sense to someone who owns no DUST. */
export type Use = { id: "revenue" | "vote" | "legendary" | "shop"; name: string; line: string; link: string };

export const USES: Use[] = [
  { id: "revenue", name: "Weekly USDC", line: "Lock DUST and share what Neverland earns, paid in USDC every week. The amount goes up and down.", link: "See where it comes from" },
  { id: "vote", name: "A vote", line: "Locked DUST is voting power. Help decide what Neverland does next.", link: "Try a vote" },
  { id: "legendary", name: "A Legendary", line: `Put ${LEGENDARY.newLockDust.toLocaleString("en-US")} or more from your wallet in a new lock, and one of the 10 rarest characters is yours.`, link: "See how to get one" },
  { id: "shop", name: "Nadette's Shop", line: "Spend DUST on a chance to make your character shiny, or swap it for another.", link: "Try the shop" },
];

export const PETER_ART = art(character("legendary", 1));
export const LUNA_ART = art(LUNA);
/** A still from Neverland's own shiny Luna video. */
export const SHINY_LUNA_ART = "/art/shiny/pixie_8.jpg";
