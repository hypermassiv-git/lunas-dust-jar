"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PAGES } from "@/content/pages";

const HOME = { href: "/", label: "Home", short: "Home", icon: <path d="M4 11.5 12 4l8 7.5M6 10v10h12V10M10 20v-5h4v5" /> };

/** Same pattern as the veDUST Field Guide: links across the top (centred, with Home in place of a logo), and only a tab bar at the bottom on phones. */
export function Nav() {
  const path = usePathname();
  const tabs = [HOME, ...PAGES];
  return (
    <>
      <header className="mx-auto hidden max-w-6xl justify-center px-6 pt-5 md:flex">
        <nav className="flex items-center gap-1" aria-label="Pages">
          {tabs.map((p) => (
            <Link
              key={p.href}
              href={p.href}
              aria-current={path === p.href ? "page" : undefined}
              className="whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-semibold text-ink-secondary transition-colors hover:text-ink aria-[current=page]:bg-white/[0.08] aria-[current=page]:text-ink lg:px-3"
            >
              {p.label}
            </Link>
          ))}
        </nav>
      </header>

      <nav className="panel fixed inset-x-3 bottom-3 z-50 grid grid-cols-5 gap-0.5 !rounded-[22px] p-1.5 ring-1 ring-white/10 md:hidden" aria-label="Pages">
        {tabs.map((p) => (
          <Link
            key={p.href}
            href={p.href}
            aria-current={path === p.href ? "page" : undefined}
            className="flex flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[12px] text-ink-secondary transition-colors aria-[current=page]:bg-white/[0.1] aria-[current=page]:text-ink"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              {p.icon}
            </svg>
            {p.short}
          </Link>
        ))}
      </nav>
    </>
  );
}
