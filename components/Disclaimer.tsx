import { LINKS } from "@/content/rules";

export function Disclaimer() {
  return (
    <footer className="mx-auto mt-16 max-w-3xl px-4 pb-10 text-center text-xs font-normal leading-relaxed text-ink-muted">
      <p>
        An independent guide, not affiliated with or endorsed by Neverland, and not financial advice. Rules can change, so check{" "}
        <a href={LINKS.docs} target="_blank" rel="noopener noreferrer" className="underline decoration-white/30 underline-offset-4 hover:text-ink">
          Neverland&apos;s docs
        </a>{" "}
        before using your DUST. Character and item art belongs to Neverland.
      </p>
    </footer>
  );
}
