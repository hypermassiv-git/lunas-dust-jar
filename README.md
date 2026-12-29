# Luna's Dust Jar

An interactive guide to DUST, Neverland's token. A companion to the veDUST Field Guide, Benny's Stick, Mermaid Maths, Hook's Nook and Wisdom of the Wind.

A home page and six pages, listed in `content/pages.tsx`:

1. **DUST Basics:** the life of a grain, and where the 100 million went
2. **Claiming:** where earned DUST can go, and what each choice gives you
3. **Locking:** what a time lock and an Infinite Lock each mean, and which one suits you
4. **Uses:** revenue share, voting, Legendaries and Nadette's Shop, all playable
5. **Leaving Early:** breaking a lock early, and the ways out that burn nothing
6. **Good to Know:** dates, top-ups, merging, selling, risks and the real token address

It has no live data, wallet connection or server code. Dollar figures are examples.

## Run it

```bash
npm install
npm run dev
```

## Checks

```bash
npm run lint   # type check
npm test       # unit tests, including the worked examples from Neverland's docs
npm run build
```

## When Neverland changes a rule

Every number is in `content/rules.ts`, with the docs page it came from. Shop prices are in `lib/magic.ts`. Update the date in `components/Disclaimer.tsx` after checking.

## Deploy

Vercel, framework Next.js, no environment variables. Not affiliated with or endorsed by Neverland.
