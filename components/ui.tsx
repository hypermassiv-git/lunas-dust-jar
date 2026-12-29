"use client";

import { type CSSProperties, type ReactNode, useId } from "react";
import { Pager, PhoneLink } from "@/components/Pager";
import { LUNA, art } from "@/content/characters";
import { PAGES } from "@/content/pages";

/** The frame every page shares: a centred title like the Field Guide's, Luna's line, then the content. */
export function Page({ href, title, says, children }: { href: string; title: string; says: ReactNode; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-4xl px-4 sm:px-6">
      <div className="pt-12 text-center sm:pt-16">
        <p className="rise label">{PAGES.find((p) => p.href === href)?.label}</p>
        <h1 className="rise text-gradient mt-3 font-display text-3xl font-normal leading-tight tracking-title sm:text-5xl" style={{ "--d": "60ms" } as CSSProperties}>
          {title}
        </h1>
      </div>
      <div className="rise mt-7 flex justify-center" style={{ "--d": "120ms" } as CSSProperties}>
        <LunaSays>{says}</LunaSays>
      </div>
      <div className="mt-10 space-y-6">
        {children}
        <Pager href={href} />
        <PhoneLink href={href} />
      </div>
    </main>
  );
}

/** Luna's voice: her face and a short line, once at the top of each page. */
export function LunaSays({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span className="relative inline-block size-12 shrink-0 overflow-hidden rounded-full ring-2 ring-lavender/40">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={art(LUNA)} alt="" width={48} height={48} className="size-full object-cover" style={{ transform: "scale(2)", transformOrigin: "46% 38%" }} />
      </span>
      <p className="mt-1 max-w-2xl rounded-2xl rounded-tl-sm bg-white/[0.06] px-4 py-2.5 leading-relaxed text-ink ring-1 ring-white/10">{children}</p>
    </div>
  );
}

export function Panel({ title, intro, children, className = "" }: { title?: string; intro?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={`panel p-5 sm:p-6 ${className}`}>
      {title && <h3 className="text-lg tracking-[0.02em]">{title}</h3>}
      {intro && <p className="mt-1 max-w-2xl text-[15px] leading-relaxed text-ink-secondary">{intro}</p>}
      <div className={intro ? "mt-5" : title ? "mt-3" : ""}>{children}</div>
    </div>
  );
}

export function Chips<T extends string>({ label, options, value, onChange }: { label: string; options: { id: T; label: ReactNode; infinite?: boolean }[]; value: T; onChange: (id: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button key={o.id} type="button" className={`chip ${o.infinite ? "chip-infinite" : ""}`} aria-pressed={value === o.id} onClick={() => onChange(o.id)}>
          {o.infinite && <InfinityIcon />}{o.label}
        </button>
      ))}
    </div>
  );
}

export function Slider({ label, value, min, max, step = 1, onChange, text, ends }: { label: ReactNode; value: number; min: number; max: number; step?: number; onChange: (n: number) => void; text: string; ends?: [string, string] }) {
  const id = useId();
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <label htmlFor={id} className="text-[15px] text-ink-secondary">{label}</label>
        <span className="tabular-nums">{text}</span>
      </div>
      <input
        id={id}
        type="range"
        className="slider"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={text}
        style={{ "--fill": `${((value - min) / (max - min)) * 100}%` } as CSSProperties}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      {ends && (
        <div className="flex justify-between text-[13px] text-ink-muted" aria-hidden>
          <span>{ends[0]}</span>
          <span>{ends[1]}</span>
        </div>
      )}
    </div>
  );
}

export function More({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="inline-block py-1 text-lavender underline decoration-lavender/40 underline-offset-4 hover:decoration-lavender">
      {children}{"\u00a0"}↗
    </a>
  );
}

/** Neverland's own infinity mark. */
export function InfinityIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6.66452 9.50813L6.12139 10.1213C5.70184 10.5408 5.16729 10.8266 4.58534 10.9423C4.0034 11.0581 3.40019 10.9987 2.852 10.7717C2.30381 10.5446 1.83526 10.1601 1.5056 9.66673C1.17595 9.17338 1 8.59335 1 8C1 7.40665 1.17595 6.82662 1.5056 6.33327C1.83526 5.83992 2.30381 5.4554 2.852 5.22834C3.40019 5.00129 4.0034 4.94189 4.58534 5.05766C5.16729 5.17343 5.70184 5.45917 6.12139 5.87875L9.87889 10.1213C10.2984 10.5408 10.833 10.8266 11.4149 10.9423C11.9969 11.0581 12.6001 10.9987 13.1483 10.7717C13.6965 10.5446 14.165 10.1601 14.4947 9.66673C14.8243 9.17338 15.0003 8.59335 15.0003 8C15.0003 7.40665 14.8243 6.82662 14.4947 6.33327C14.165 5.83992 13.6965 5.4554 13.1483 5.22834C12.6001 5.00129 11.9969 4.94189 11.4149 5.05766C10.833 5.17343 10.2984 5.45917 9.87889 5.87875L9.33577 6.49188" />
    </svg>
  );
}

/** A USDC coin, blue like the real one. */
export function Usdc({ size, className = "", style }: { size: number; className?: string; style?: CSSProperties }) {
  return (
    <span className={`inline-flex shrink-0 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_28%,#6fb0ff,#2a74d6_60%,#1d56ab)] ${className}`} style={{ width: size, height: size, ...style }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/tokens/usdc.svg" alt="" width={size} height={size} className="size-[88%]" />
    </span>
  );
}
