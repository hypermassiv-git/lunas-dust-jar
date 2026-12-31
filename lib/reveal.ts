import { calm } from "@/lib/grains";

/** After a tap, scrolls just far enough to show everything from `first` to `last`. If both can't fit, it keeps the top of `first`. */
export function reveal(first: Element | null, last: Element | null) {
  if (!first || !last) return;
  const top = first.getBoundingClientRect().top;
  const under = last.getBoundingClientRect().bottom - (innerHeight - (innerWidth < 768 ? 92 : 16)); // 92 clears the phone tab bar
  const by = top < 0 ? top - 8 : Math.min(Math.max(0, under), Math.max(0, top - 8));
  if (Math.abs(by) > 1) scrollBy({ top: by, behavior: calm() ? "auto" : "smooth" });
}
