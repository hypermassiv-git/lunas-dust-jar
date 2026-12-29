import Link from "next/link";
import { PAGES } from "@/content/pages";

/** Back and next links at the end of a page, for reading the guide in order. */
export function Pager({ href }: { href: string }) {
  const i = PAGES.findIndex((p) => p.href === href);
  const back = PAGES[i - 1];
  const next = PAGES[i + 1];
  return (
    <nav aria-label="Next and previous page" className="flex items-center justify-between gap-3 pt-4">
      {back ? <Link href={back.href} className="btn-ghost h-11">← {back.label}</Link> : <span />}
      {next ? <Link href={next.href} className="btn-primary">{next.label} →</Link> : <Link href="/" className="btn-ghost h-11">Back to the start</Link>}
    </nav>
  );
}

/** On phones the last page isn't in the tab bar, so it's linked at the end of every other page. */
export function PhoneLink({ href }: { href: string }) {
  const last = PAGES[PAGES.length - 1];
  if (href === last.href) return null;
  return (
    <p className="text-center text-[15px] text-ink-secondary md:hidden">
      <Link href={last.href} className="inline-block py-2.5 underline decoration-white/25 underline-offset-4">{last.label}</Link>
    </p>
  );
}
