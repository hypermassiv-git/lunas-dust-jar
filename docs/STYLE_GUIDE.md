# Style guide

These values were measured from app.neverland.money's computed styles. They live as tokens in
`app/globals.css` (`@theme` block plus `.panel`, `.btn-primary`, `.btn-ghost`, `.label` and `.skeleton`).
Components only use those tokens, so the whole look can be changed in one place.

## Mood
The app has only a dark theme: deep purple gradients, frosted cards, soft violet glows and rounded shapes.

## Color
| Role | Value |
|---|---|
| Page background | `#12002C` base (`--color-night-deep`) under `linear-gradient(116deg, #2E0958, #10002C 50%, #200041)` plus violet radial glows, on a fixed `body::before` layer |
| Card | `linear-gradient(180deg, #370F64, #2A0B51)` |
| Text: primary / secondary / muted | `#FFFFFF` / `#D4CEDC` / `#A194B3` |
| Section label | `rgba(178,189,224,.9)` |
| Primary button | `#C757D8 → #9A00B2`; hover `#CF6EDD → #B500D1`; pressed `#9125A1 → #9A00B2` |
| Accent violet | `#9A5CFF` / `#B16EFF` |
| Lavender (title gradient, highlights) | `#E5CDFE` |
| Risk levels: Low / Medium / High | `#34D399` / `#F4B256` / `#FB7185` |
| Rewards | sky-200 `#BAE6FD` |
| Dividers | list rows `divide-white/5`, section breaks `border-white/10` |

## Type
- **Quicksand** (Google Fonts) for all interface text. Body text is 16/24 and numbers use tabular figures.
- **Card and panel titles:** `text-lg font-semibold tracking-[0.02em]`.
- **Cinzel** for the page title only, with 0.06em letter-spacing.
- **Section labels (`.label`):** 0.68rem, weight 600, uppercase, 0.18em letter-spacing.
- **Weights:** the body is set to 600, and the hero is wrapped in `font-normal` so the title, tagline and "Made with love" line keep their lighter weights. Use `font-semibold` for emphasis and hero numbers; never `font-bold`. `.btn-primary` is 700 and `.btn-ghost` is 600.

## Shape and depth
- **Corner radii:** cards 28px, inner panels 16px, chips, pills and buttons fully round (`rounded-full`).
- **Padding:** panels `p-5 sm:p-6`; empty and error states `p-8`.
- **Inner wells:** `rounded-panel bg-white/[0.03] ring-1 ring-white/10` (the `WELL` constant in `components/steps.tsx`).
- **Small buttons:** hover fill `hover:bg-white/5`.
- **Card shadow:** `0 26px 56px -42px rgba(3,7,18,.78), 0 0 84px -60px rgba(177,110,255,.12)` plus a 1px inner top highlight.
- **Frosted glass:** `backdrop-filter: blur(26px) saturate(132%)`.

## Motion
- Transitions are 150–200ms.
- Loading skeletons use a shimmer animation, which is turned off when the user prefers reduced motion.
- The hero entry (`.rise`), the bubbles, `glow-pulse`, the heartbeat and `.modal-in` only animate under `prefers-reduced-motion: no-preference`.

## Family and signature motifs
Benny's Stick, Mermaid Maths, Wisdom of the Wind, Hook's Nook and veDUST Field Guide are one family by Hyper (Hyper's Hideout). **Wisdom of the Wind is canonical:** when the guides disagree, its code and guide win. The motif is the only place the apps differ visually.

- **Motif contract:** a fixed layer (`aria-hidden pointer-events-none fixed inset-0 -z-10 overflow-hidden`) rendered from `app/layout.tsx`, so it shows on every page. Positions come from deterministic arrays, animation is CSS only, and the shared `glow-pulse` blob sits near the top. Use roughly 12 to 16 elements on slow cycles; under reduced motion they stay visible but still, at about 0.45 to 0.55 opacity.
- **This app's motif:** falling dust (`components/DustFall.tsx`: 14 small round grains in gold, pink, white and lavender, 20–31s cycles; still at 0.5 opacity under reduced motion).
- **Benny's Stick's motif:** drifting candlesticks (`components/Sticks.tsx`: 14 sticks, 18–30s cycles; green-tinted ones rise, rose-tinted ones fall, like long and short; when still they rest spread down the page at 0.5 opacity). Wisdom of the Wind has wind motes, Mermaid Maths bubbles and Hook's Nook gold four-point glints.
- **Badge:** `components/Badge.tsx`. Sentence case, `rounded-full px-2.5 py-1 text-xs font-semibold ring-1`, tones neutral, violet, low, medium and high.
- **Notice:** `components/Notice.tsx`. A yellow strip for warnings, with an optional action such as "Try again".
- **Status row:** "Checked at 3:45 PM" (`clockTime()` in `lib/format.ts`) with a ghost "↻ Refresh" button. A refresh lasts at least 600 ms, and results dim to `opacity-50` while refreshing.
- **Hero rhythm:** `pt-20 sm:pt-28`, a `max-w-3xl` column, subtitle `text-lg leading-relaxed text-ink-secondary sm:text-xl`, credit `mt-3`, stagger delays 0, 120, 180, 240 and 360 ms. The entry control sits on a pulsing glow.
- **Pop-ups:** `components/ModalShell.tsx`. A bottom sheet on phones and a centred card from `sm` up, backdrop `bg-black/60 backdrop-blur-sm`. The shared `.modal-in` animation (0.22s, only under no-preference reduced motion) plays on open only. Height: walkthrough pop-ups with steps (Mermaid Maths' `ModalShell`) keep a fixed height, so the shell never resizes between steps. Single-purpose pop-ups (Wisdom of the Wind's `ShareModal`) size to their content up to a max height and may grow slightly as their steps reveal content. Never transform or move the whole pop-up after it opens; only the content inside changes.
- **Glyphs:** "…" not "...", "→" forward, "↗" external, "↻" refresh, "−" (U+2212, not a hyphen) for negatives, which `usd()` and `money()` in `lib/format.ts` print.
- **Formats:** money uses `money()` in `lib/format.ts`: cents below $100 (dropped when .00) and whole dollars at $100 and above. Times read "Checked at 3:45 PM". Metadata titles follow "Name: Sentence-case tagline".
- **Brand assets:** `lib/brand.tsx` is copied from Benny's Stick, with this app's `"jar"` motif added. It draws the favicon, apple icon and the 1200x630 link-preview image (Cinzel gradient title, tagline, domain, motif decorations). Each app only picks its motif; this one uses `"jar"`. Theme colour is `#12002c`.

## Kept independent on purpose
We don't use the Neverland name or wordmark, the Nadette mascot, the moon or other app illustrations, the floating sidebar rail, themed names ("Pixie Dust", "Captain's Ledger"), or Cinzel *Decorative*. This keeps the tool from being mistaken for an official Neverland page.

## Pages and navigation (this app only)
Built like the veDUST Field Guide: a home page with picture cards, links centred across the top with Home first (there is no logo), and only a tab bar at the bottom on phones, with the same links. A soft purple fade keeps the top links easy to read over the painting. The four home page cards copy the veDUST Field Guide's: two to a row (one on phones), the picture on the left, then the label, title, one line and "Explore →". Each picture fills its tile, standing in a piece of the painted forest, so they look as rich as the character art. Keep an even number of pages, or change the grid. No tab may read like leaving the app. Breaking a lock is the last and smallest part of the Locking page, not a page of its own. Like the Field Guide, pages have no forward or back buttons at the end. Page order, names and icons live in `content/pages.tsx`.

## The home page picture (this app only)
Luna's jar stands in Hyper's painted Neverland night (`public/art/home/glade.jpg`, and the portrait `glade-phone.jpg` below 1024 px), full of glowing DUST (`components/MagicJar.tsx`, scene in `components/Glade.tsx`, which keeps the jar in the painting's pool of light). It only opens when someone clicks, taps, swipes or uses the keyboard, never by itself or on hover. While it waits, the DUST swirls and glows, the cork rattles and a few sparks slip out. Once it's open the show carries on by itself: the DUST pours out, gathers into one picture at a time (the token, USDC, a ballot box, a Legendary and a shiny), turns into the real thing, and drifts home. The light in the scene always comes from the DUST. On desktop Luna leads: the last line of her bubble, with a twinkling gold star, is in her own words and brings the next picture (`next` in `SAYS`). It stays in one place while her words change, and the picture waits while someone points at her bubble. The plain underlined link in her words opens a page. On phones and tablets people swipe, or use the row of small DUST stars under the jar. The jar and the arrow keys turn the pictures too. Keep the sky for the picture and Luna: no named pills, dots or arrows on desktop. Luna, the jar, the title and the subtitle never shrink to make room for something else; close up the gaps around them instead (`squat` in `app/globals.css`). Luna explains each picture in a speech bubble (`SAYS` in `MagicJar.tsx`), so write those lines in her voice. The first two openings are kept in `components/HomeJar.tsx` and `components/DustShapes.tsx`; a comment in each says how to bring it back. It has to make sense to someone who owns no DUST, so it has no percentages, and it must not reuse the veDUST Field Guide's fan of cards. A shiny is always shown with Neverland's own shiny art (`shinyArt` in `content/characters.ts`), never a recoloured or filtered ordinary picture.

## The jar and Luna (this app only)
- **The jar** (`components/DustJar.tsx`) is the home page's jar with the same swirling, glowing DUST (`lib/grains.ts`). `fill` is how much DUST is in it. Burned DUST flies off as embers, and DUST that goes back to its owner stays golden. The cork is on when DUST is locked. DUST in an Infinite Lock is icy blue. Keep these meanings the same everywhere. `components/Jar.tsx` is the first, flat jar, kept only for the first home page opening.
- **The chest** (`components/ChestScene.tsx`, drawn in `components/Chest.tsx`) means DUST you've earned and haven't claimed yet. The corked jar means locked DUST. On the Claiming page, DUST flies from the chest into a jar and the cork goes on when it's locked, icy blue for an Infinite Lock. DUST for a wallet never goes into a jar: it stays loose and its top half burns away. The home page's Claiming card shows the same chest, so if one picture changes, change the other too.
- **Pictures explain, they don't calculate.** Each graphic should make one idea clear at a glance: no calculators, amounts to type in, or long timelines.
- **Tone:** say what people get first, then the facts to keep in mind. Keep every risk and burn fact, but don't lead with them or put them in a heading that sounds like a warning about Neverland.
- **Luna** (`LunaSays` in `components/ui.tsx`) is the guide's voice. She speaks once, at the top of each page (and in the bubble on the home page), in one or two short friendly lines.
- **Lock colours:** the time lock's bar is amber `#E0A23A`. Infinite Lock uses Neverland's own "diamond" look, taken from its master stylesheet and app: `.diamond-bar` with its travelling beam, `.diamond-text`, `.panel-infinite` and `.chip-infinite` in `app/globals.css`, plus the infinity icon and `#BAE6FD` text. Diamond is only ever for Infinite Locks.
