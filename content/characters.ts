/* The 50 veDUST characters, same names and art as the veDUST Field Guide. */
export type Archetype = "lostboy" | "mermaid" | "pirate" | "pixie" | "legendary";
export type Character = { archetype: Archetype; index: number; name: string };

export const ARCHETYPE_LABEL: Record<Archetype, string> = {
  lostboy: "Lost Boy",
  mermaid: "Mermaid",
  pirate: "Pirate",
  pixie: "Pixie",
  legendary: "Legendary",
};

export const CORE: Archetype[] = ["lostboy", "mermaid", "pirate", "pixie"];

const NAMES: Record<Archetype, string[]> = {
  lostboy: ["Tootles", "Davy", "Nibs", "Cubby", "Dan-Dan", "Benny", "Gendry", "Pip", "Jack", "Curly"],
  mermaid: ["Nerida", "Tsuyu", "Tempest", "Crimsyn", "Inga", "Coralie", "Kailani", "Pearl", "Thalassa", "Marina"],
  pirate: ["Boomskull Calder", "Two Pistol Perry", "Cutlass Jake", "Blue Fins Phil", "Needles Northwick", "Mad Barrel Billy", "Finn Blackscale", "Dread Roberts", "Star-Eye Selwyn", "Cpt George Redwake"],
  pixie: ["Sierra", "Hikaru", "Afina", "Ember", "Hazel", "Rayna", "Aurelia", "Luna", "Seraphina", "Nyx"],
  legendary: ["Peter Pan", "Wendy Darling", "Nadette", "Captain Hook", "Tick-Tock Croc", "Michael Darling", "John Darling", "Tiger Lily", "Mr. Smee", "Nana"],
};

export function character(archetype: Archetype, index: number): Character {
  return { archetype, index, name: NAMES[archetype][index - 1] };
}

export function charactersOf(archetype: Archetype) {
  return NAMES[archetype].map((_, i) => character(archetype, i + 1));
}

export function art(c: Character) {
  return `/art/characters/${c.archetype}_${c.index}.avif`;
}

const SHINY_FOLDER: Record<Archetype, string> = { lostboy: "lost-boys", mermaid: "mermaids", pirate: "pirates", pixie: "pixies", legendary: "legendaries" };

/** Neverland's own shiny art. It is animated and has different colours, so never recolour the ordinary picture instead. */
export function shinyArt(c: Character) {
  return `https://artwork.neverland.money/shinies/${SHINY_FOLDER[c.archetype]}/${c.archetype}_${c.index}.mp4`;
}

export const LUNA = character("pixie", 8);
export const NADETTE = character("legendary", 3);
