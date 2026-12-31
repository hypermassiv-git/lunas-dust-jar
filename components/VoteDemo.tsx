"use client";

import { useRef, useState } from "react";
import { More, Panel, Slider } from "@/components/ui";
import { GOVERNANCE, LINKS } from "@/content/rules";
import { type Tally, voteResult } from "@/lib/dust";
import { reveal } from "@/lib/reveal";

/** Made-up votes, just short of quorum and close enough that the reader's vote decides it. */
const OTHERS: Tally = { for: 245_000, against: 215_000, abstain: 10_000 };
const CHOICES = [
  { id: "for", label: "For" },
  { id: "against", label: "Against" },
  { id: "abstain", label: "Abstain" },
] as const;

const n = (x: number) => x.toLocaleString("en-US");

export function VoteDemo() {
  const [vote, setVote] = useState<keyof Tally | null>(null);
  const [mine, setMine] = useState(40_000);
  const paper = useRef<HTMLDivElement>(null), outcome = useRef<HTMLDivElement>(null);
  const tally: Tally = { ...OTHERS };
  if (vote) tally[vote] += mine;
  const total = tally.for + tally.against + tally.abstain;
  const result = voteResult(tally, GOVERNANCE.quorum);

  return (
    <Panel title="A say in where Neverland goes" intro="When a proposal is published, Neverland takes a snapshot of your voting power. It stays fixed for that vote. Extra power counts from the next proposal.">
      <div ref={paper} className="well p-4 sm:p-5">
        <p className="text-[15px] text-ink-secondary">Practice proposal, not a real one</p>
        <p className="mt-0.5 text-xl leading-snug">Should Neverland list a new token?</p>
        <div className="mt-4"><Slider label="Power at the snapshot" value={mine} min={1_000} max={60_000} step={1_000} onChange={(power) => { setVote(null); setMine(power); }} text={n(mine)} /></div>
        <div className="mt-3 grid grid-cols-3 gap-2" role="group" aria-label="Your vote">
          {CHOICES.map((c) => (
            <button key={c.id} type="button" className="chip !px-2" aria-pressed={vote === c.id} onClick={() => { setVote(vote === c.id ? null : c.id); reveal(paper.current, outcome.current); }}>
              {c.label}
            </button>
          ))}
        </div>
        <dl className="mt-5 space-y-3">
          {CHOICES.map((c) => (
            <div key={c.id} className="grid grid-cols-[4.5rem_1fr_4.5rem] items-center gap-3 text-[15px]">
              <dt className="text-ink-secondary">{c.label}</dt>
              <dd className="flex h-4 gap-0.5" aria-hidden>
                <span className="rounded-l-sm bg-[#7b45c0]" style={{ width: `${(OTHERS[c.id] / 320_000) * 100}%` }} />
                <span className="rounded-r-[4px] bg-lavender transition-[width] duration-300" style={{ width: vote === c.id ? `${(mine / 320_000) * 100}%` : 0 }} />
              </dd>
              <dd className="text-right tabular-nums">{n(tally[c.id])}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div ref={outcome} className="mt-4 min-h-28 sm:min-h-24" aria-live="polite">
        <p className="text-lg" data-testid="vote-result">
          {result === "no-quorum" ? <span className="text-medium">Not enough votes yet</span> : result === "passed" ? <span className="text-low">✓ It passes</span> : <span className="text-high">✕ It&apos;s rejected</span>}
        </p>
        <p className="mt-1 leading-relaxed text-ink-secondary">
          {result === "no-quorum"
            ? `${n(total)} of the ${n(GOVERNANCE.quorum)} veDUST needed has voted. ${vote ? "Try a new practice round with a different starting balance." : "Cast yours to help it count."}`
            : `${n(total)} veDUST voted, which is enough to count. ${result === "passed" ? "For beat Against." : "For has to beat Against, and it didn't."}`}
          {vote === "abstain" && " Abstaining helps reach the minimum but doesn't pick a side."}
        </p>
      </div>
      <ul className="mt-2 grid gap-3 text-[15px] leading-relaxed text-ink-secondary sm:grid-cols-3">
        <li><span className="text-ink">Free to vote.</span> You sign a message, not a transaction, and have {GOVERNANCE.votingDays} days.</li>
        <li><span className="text-ink">Delegation.</span> If you let someone vote for you, your power counts with theirs instead.</li>
        <li><span className="text-ink">Big decisions only.</span> Token listings, risk and direction. The team runs day-to-day work and sets the revenue split.</li>
      </ul>
      <p className="mt-3"><More href={LINKS.governance}>How voting works</More></p>
    </Panel>
  );
}
