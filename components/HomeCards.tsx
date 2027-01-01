import Link from "next/link";
import type { ReactNode } from "react";
import { ChestScene } from "@/components/ChestScene";
import { DustJar } from "@/components/DustJar";
import { NADETTE, art } from "@/content/characters";
import { PAGES } from "@/content/pages";

// Each picture stands in a piece of Hyper's painted forest: how far across and down the painting to look.
const SCENES = { sky: "35% 3%", mushrooms: "2% 84%", clearing: "55% 79%" };

function Tile({ scene, children }: { scene: keyof typeof SCENES; children: ReactNode }) {
  return (
    <span aria-hidden className="relative block size-24 shrink-0 overflow-hidden rounded-2xl sm:size-28 bg-[url(/art/home/glade-phone.jpg)] bg-[length:238%_auto]" style={{ backgroundPosition: SCENES[scene] }}>
      {children}
    </span>
  );
}

const CARDS: Record<string, { title: string; body: string; picture: ReactNode }> = {
  "/basics": {
    title: "Follow one grain", body: "What DUST is, and how it turns into veDUST.",
    // eslint-disable-next-line @next/next/no-img-element
    picture: <Tile scene="sky"><img src="/tokens/dust.svg" alt="" width={84} height={84} className="absolute inset-0 m-auto size-16 sm:size-[4.75rem] drop-shadow-[0_0_14px_rgba(226,170,255,0.95)]" /></Tile>,
  },
  "/claim": { title: "Claim your DUST", body: "Your wallet or a lock? See what each gives you.", picture: <Tile scene="mushrooms"><ChestScene goal="none" small /></Tile> },
  "/lock": { title: "Time or Infinite?", body: "Find the lock that suits you.", picture: <Tile scene="clearing"><DustJar fill={0.9} closed grains={1400} label="" className="!absolute bottom-1.5 left-1/2 w-14 -translate-x-1/2 sm:bottom-2 sm:w-16" /></Tile> },
  "/uses": {
    title: "Put it to work", body: "Earn USDC, vote and play with characters.",
    // eslint-disable-next-line @next/next/no-img-element
    picture: <img src={art(NADETTE)} alt="" width={112} height={112} className="size-24 shrink-0 rounded-2xl object-cover sm:size-28" />,
  },
};

export function HomeCards() {
  return (
    <section aria-label="Pages" className="mt-14 grid gap-4 max-sm:peer-data-begun:mt-6 sm:grid-cols-2">
      {PAGES.map((p) => {
        const c = CARDS[p.href];
        return (
          <Link key={p.href} href={p.href} className="panel group flex items-center gap-5 p-5 transition-[translate] duration-300 hover:-translate-y-0.5">
            {c.picture}
            <span className="min-w-0">
              <span className="label block">{p.label}</span>
              <span className="mt-1 block text-xl font-bold">{c.title}</span>
              <span className="mt-1 block text-sm font-normal leading-relaxed text-ink-secondary">{c.body}</span>
              <span className="mt-2 block text-sm text-lavender transition-transform group-hover:translate-x-0.5">Explore →</span>
            </span>
          </Link>
        );
      })}
    </section>
  );
}
