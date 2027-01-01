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

  const selected = result === "no-quorum" ? 0 : result === "passed" ? 1 : tally.for === tally.against ? 2 : 3;
  // Reserve the tallest message so switching votes never pushes the next section down.
  const outcomes = [
    { title: "Not enough votes yet", detail: `Another ${n(Math.max(0, GOVERNANCE.quorum - total))} veDUST needed.`, color: "text-medium" },
    { title: "✓ It passes!", detail: "More votes For than Against.", color: "text-low" },
    { title: "It’s a tie!", detail: "A proposal needs more For votes to pass.", color: "text-high" },
    { title: "✕ It’s rejected", detail: "More votes Against than For.", color: "text-high" },
  ];

  return (
    <Panel title="A say in where Neverland goes" intro="When a proposal is published, Neverland takes a snapshot of your voting power. It stays fixed for that vote. Extra power counts from the next proposal.">
      <div ref={paper} className="well p-4 sm:p-5">
        <p className="text-[15px] text-ink-secondary">Practice proposal</p>
        <p className="mt-0.5 text-xl leading-snug">Should Neverland list a new token?</p>
        <div className="mt-4"><Slider label="Your voting power" value={mine} min={1_000} max={60_000} step={1_000} onChange={(power) => { setVote(null); setMine(power); }} text={n(mine)} /></div>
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
        <div className="mt-5 border-t border-white/10 pt-4">
          <p className="text-[15px]">Minimum participation</p>
          <div className="my-2 h-2.5 overflow-hidden rounded-full bg-white/10" role="progressbar"
            aria-label="Minimum participation" aria-valuemin={0} aria-valuemax={GOVERNANCE.quorum}
            aria-valuenow={Math.min(total, GOVERNANCE.quorum)}
            aria-valuetext={`${n(total)} veDUST voted. Minimum ${n(GOVERNANCE.quorum)} veDUST.`}>
            <div className={`h-full rounded-full transition-[width] duration-300 ${result === "no-quorum" ? "bg-lavender" : "bg-low"}`}
              style={{ width: `${Math.min(total / GOVERNANCE.quorum, 1) * 100}%` }} />
          </div>
          <p className="flex justify-between text-[15px] tabular-nums">
            {n(total)} / {n(GOVERNANCE.quorum)} veDUST
            {result !== "no-quorum" && <span className="text-low" aria-label="Minimum reached">✓</span>}
          </p>
          <p className="mt-1 text-sm text-ink-secondary">Abstain counts towards the minimum without picking a side.</p>
        </div>
      </div>
      <div ref={outcome} className="my-4 grid" aria-live="polite" aria-atomic="true">
        {outcomes.map(({ title, detail, color }, i) => (
          <div key={title} className="col-start-1 row-start-1 aria-hidden:invisible" aria-hidden={i !== selected}>
            <p className={`text-lg ${color}`} data-testid={i === selected ? "vote-result" : undefined}>{title}</p>
            <p className="mt-1 leading-relaxed text-ink-secondary">{detail}</p>
          </div>
        ))}
      </div>
      <ul className="mt-2 grid gap-2.5 text-ink-secondary min-[860px]:grid-cols-3 min-[860px]:gap-3">
        {VOTING_INFO.map(({ title, body, color, icon }) => (
          <li key={title} className="well grid grid-cols-[36px_1fr] content-start items-center gap-x-[11px] gap-y-[5px] p-3.5 min-[860px]:gap-y-[9px] min-[860px]:p-4">
            <span className={`grid size-9 place-items-center rounded-xl max-[860px]:row-span-2 max-[860px]:self-start ${color}`} aria-hidden="true">
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                {icon}
              </svg>
            </span>
            <h4 className="text-[17px] leading-[1.3] text-white">{title}</h4>
            <p className="col-start-2 text-pretty text-sm leading-normal min-[860px]:col-span-full min-[860px]:text-[15px]">{body}</p>
          </li>
        ))}
      </ul>
      <p className="mt-3"><More href={LINKS.governance}>How voting works</More></p>
    </Panel>
  );
}

const VOTING_INFO = [
  {
    title: "Free to vote",
    body: `You have ${GOVERNANCE.votingDays} days to sign a message. No fees.`,
    color: "text-[#e4c4ff] bg-[#e4c4ff15]",
    icon: <path d="M14 5l5 5M4 15L16.5 2.5a2 2 0 012.8 0l2.2 2.2a2 2 0 010 2.8L9 20l-6 1zM14 21h7" />,
  },
  {
    title: "Delegate your vote",
    body: "Choose someone to vote for you. Your voting power counts with theirs.",
    color: "text-[#97e6ff] bg-[#97e6ff15]",
    icon: (
      <>
        <circle cx="6" cy="7" r="3" />
        <path d="M1 18v-2a5 5 0 016-5M13 6h8m-3-3 3 3-3 3" />
        <circle cx="16" cy="14" r="3" />
        <path d="M10 22a6 5 0 0112 0" />
      </>
    ),
  },
  {
    title: "What you decide",
    body: "Vote on token listings, risk and direction. The team handles daily work and revenue splits.",
    color: "text-[#ffd993] bg-[#ffd99315]",
    icon: <path d="M4 13h16l2 8H2zM8 4h8v9H8zM10 8l1.5 1.5L14 7M8 17h8" />,
  },
];
