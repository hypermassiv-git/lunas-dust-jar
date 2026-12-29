import Link from "next/link";
import type { ReactNode } from "react";
import { ChestScene } from "@/components/ChestScene";
import { DustJar } from "@/components/DustJar";
import { NADETTE, art } from "@/content/characters";
import { PAGES } from "@/content/pages";

const TILE = "size-24 shrink-0 rounded-2xl sm:size-28";

function Picture({ src, plain = false }: { src: string; plain?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" width={112} height={112} className={`${TILE} ${plain ? "object-cover" : "bg-white/[0.06] object-contain p-3"}`} />;
}

function MiniJar({ fill }: { fill: number }) {
  return (
    <span aria-hidden className={`${TILE} flex items-center justify-center bg-white/[0.06]`}>
      <DustJar fill={fill} grains={900} label="" className="w-14 sm:w-16" />
    </span>
  );
}

function MiniChest() {
  return <span aria-hidden className={`${TILE} block bg-white/[0.06]`}><ChestScene goal="none" small /></span>;
}

const CARDS: Record<string, { title: string; body: string; picture: ReactNode }> = {
  "/basics": { title: "Follow one grain", body: "What DUST is, where it comes from, and how it turns into veDUST.", picture: <Picture src="/tokens/dust.svg" /> },
  "/claim": { title: "Claim your DUST", body: "Your wallet or a lock? See what each choice gives you.", picture: <MiniChest /> },
  "/lock": { title: "Time or Infinite?", body: "What each lock means, and which one suits you.", picture: <Picture src="/art/items/tick-tock-clock.avif" /> },
  "/uses": { title: "Put it to work", body: "Share revenue, vote, make a Legendary, or shop with Nadette.", picture: <Picture src={art(NADETTE)} plain /> },
  "/leave": { title: "Break a lock early", body: "What happens if you do, and the ways out that burn nothing.", picture: <MiniJar fill={0.45} /> },
  "/good-to-know": { title: "Read before you lock", body: "Dates, top-ups, selling, and the real DUST address.", picture: <Picture src="/art/items/ancient-manuscript.avif" /> },
};

export function HomeCards() {
  return (
    <section aria-label="Pages" className="mt-14 grid gap-4 sm:grid-cols-2">
      {PAGES.map((p) => {
        const c = CARDS[p.href];
        return (
          <Link key={p.href} href={p.href} className="panel group flex items-center gap-5 p-5 transition-[translate] duration-300 hover:-translate-y-0.5">
            {c.picture}
            <span className="min-w-0">
              <span className="label block">{p.label}</span>
              <span className="mt-1 block text-xl">{c.title}</span>
              <span className="mt-1 block text-[15px] leading-relaxed text-ink-secondary">{c.body}</span>
              <span className="mt-2 block text-[15px] text-lavender transition-transform group-hover:translate-x-0.5">Explore →</span>
            </span>
          </Link>
        );
      })}
    </section>
  );
}
