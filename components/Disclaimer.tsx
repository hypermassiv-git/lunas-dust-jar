import { LINKS } from "@/content/rules";

export function Disclaimer() {
  return (
    <footer className="mx-auto mt-16 max-w-3xl px-4 pb-10 text-center text-xs leading-relaxed text-ink-muted">
      <p>
        Not financial advice. This is an independent guide and is not affiliated with or endorsed by Neverland. It never asks you to connect a
        wallet, sign a message or send a transaction. Dollar figures are examples, not live prices or forecasts. Rules were checked against{" "}
        <a href={LINKS.docs} target="_blank" rel="noopener noreferrer" className="underline decoration-white/30 underline-offset-4 hover:text-ink">
          Neverland&apos;s docs
        </a>{" "}
        on 28 December 2026 and can change. Character and item art belongs to Neverland.
      </p>
    </footer>
  );
}
