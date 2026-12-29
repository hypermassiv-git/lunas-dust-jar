"use client";

import Link from "next/link";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { GRID, SHAPES, type Target, load, sample } from "@/components/DustShapes";
import { GlassBack, GlassFront, Cork, Glade } from "@/components/Glade";
import { LUNA, shinyArt } from "@/content/characters";
import { LUNA_ART } from "@/content/openers";
import { LEGENDARY } from "@/content/rules";
import { TINTS, calm, clamp, grainCanvas, letGo, smooth } from "@/lib/grains";

const OUT = 3.4, HOLD = 5, IN = 2.6, REST = 0.5; // seconds: pour out, hold the picture, drift home, breathe
const WAKE = 3.2; // the jar opens by itself after this long, unless the reader opens it first
const STAY = 0.2; // the share of the DUST that never leaves the jar, so it always glows
const FLIES = 46, SPARKS = 160;

/** What Luna says about each picture. They have to make sense to someone who owns no DUST. */
const SAYS: Record<string, { before?: string; name: string; after: string }> = {
  shut: { name: "Psst!", after: " I've been keeping something bright in this jar. Go on, open it." },
  dust: { before: "This is ", name: "DUST", after: ", Neverland's token. Watch what it can turn into!" },
  revenue: { before: "Ooh, ", name: "weekly USDC", after: "! Lock DUST and you share what Neverland earns. Some weeks bring more than others." },
  vote: { name: "A vote", after: "! Locked DUST is voting power, so you help decide what Neverland does next." },
  legendary: { before: "Look, ", name: "a Legendary", after: `! Put ${LEGENDARY.newLockDust.toLocaleString("en-US")} DUST or more from your wallet in a new lock, and one of our 10 rarest characters is yours.` },
  shop: { before: "That's me, but ", name: "shiny", after: "! Spend DUST at Nadette's Shop for a chance to make your character shiny, or swap it for another." },
};

type Api = { go: (i: number) => void; next: () => void };

/** The home page's opening: DUST pours out of Luna's jar, becomes one thing at a time, and drifts home again. */
export function MagicJar({ children }: { children: ReactNode }) {
  const [at, setAt] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const jar = useRef<HTMLButtonElement>(null);
  const real = useRef<HTMLDivElement>(null);
  const flash = useRef<HTMLSpanElement>(null);
  const api = useRef<Api>({ go: () => {}, next: () => {} });
  const shape = at === null ? null : SHAPES[at];

  useEffect(() => {
    const el = canvas.current!, box = stage.current!;
    const gl = el.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) {
      const show = (n: number) => [...real.current!.children].forEach((c, k) => { (c as HTMLElement).style.opacity = k === n ? "1" : "0"; });
      Object.assign(real.current!.style, { width: "15rem", height: "15rem", left: "calc(50% - 7.5rem)", top: "0" });
      // Without WebGL there is no DUST to fly, but the jar and the words still work.
      let i = -1;
      const go = (n: number) => { i = n; show(n); setOpen(true); setAt(n); };
      api.current = { go, next: () => go((i + 1) % SHAPES.length) };
      return;
    }
    const [jarLights, skyLights] = ["jar", "sky"].map((k) => box.parentElement!.querySelectorAll<HTMLElement>(`[data-light="${k}"]`));
    const still = calm();
    const N = innerWidth < 640 ? 6500 : 9000;
    const ALL = N + FLIES + SPARKS;
    const data = new Float32Array(ALL * 7);

    const view = grainCanvas(gl, data);

    // Every grain: where it swirls in the jar, when it leaves, and how far off the ribbon's middle it flies.
    const ang = new Float32Array(N), rad = new Float32Array(N), hgt = new Float32Array(N), spin = new Float32Array(N);
    const late = new Float32Array(N), wide = new Float32Array(N), big = new Float32Array(N), tint = new Uint8Array(N);
    const px = new Float32Array(N), py = new Float32Array(N), pvx = new Float32Array(N), pvy = new Float32Array(N);
    for (let n = 0; n < N; n++) {
      ang[n] = Math.random() * 6.283;
      rad[n] = Math.sqrt(Math.random());
      hgt[n] = Math.pow(Math.random(), 1.7);
      spin[n] = 0.25 + Math.random() * 0.5;
      late[n] = Math.random();
      wide[n] = (Math.random() + Math.random() + Math.random()) / 1.5 - 1;
      big[n] = 0.75 + Math.pow(Math.random(), 6) * 1.5;
      tint[n] = Math.floor(Math.pow(Math.random(), 1.2) * TINTS.length);
    }
    const flies = Array.from({ length: FLIES }, (_, i) => ({ x: Math.random(), y: Math.random(), a: Math.random() * 6.28, far: i % 5 === 0 }));
    const sparks = Array.from({ length: SPARKS }, () => ({ x: 0, y: 0, vx: 0, vy: 0, life: 0, c: 0 }));

    let W = 0, H = 0, R = 1, S = 1, cx = 0, sy = 0, jw = 0, jt = 0, jh = 0;
    let targets: Target[] = [], cur = 0, want: number | null = null, phase: "shut" | "out" | "hold" | "in" | "rest" = "shut", since = 0;
    let now = 0, last = 0, raf = 0, shown = false, dead = false, burst = false, told = false;
    let solid = 0; // how far the DUST has turned into the real picture, 0 to 1
    const ptr = { x: -999, y: -999, dx: 0, dy: 0 };

    const size = () => {
      if (dead || !jar.current) return;
      const b = el.getBoundingClientRect(), j = jar.current!.getBoundingClientRect();
      if (!b.width) return;
      R = Math.min(2, devicePixelRatio || 1);
      W = b.width;
      H = b.height;
      cx = j.left - b.left + j.width / 2;
      jw = j.width;
      jh = j.height;
      jt = j.top - b.top;
      const top = box.getBoundingClientRect().top - b.top;
      S = Math.min((jt - top) * 0.92, W * 0.86, 330);
      sy = top + (jt - top) * 0.51;
      Object.assign(real.current!.style, { width: `${S}px`, height: `${S}px`, left: `${cx - S / 2}px`, top: `${sy - top - S / 2}px` });
      el.width = Math.round(W * R);
      el.height = Math.round(H * R);
      gl.viewport(0, 0, el.width, el.height);
      gl.uniform2f(view, W, H);
    };

    const put = (i: number, x: number, y: number, s: number, r: number, g: number, b: number, a: number) => {
      const o = i * 7;
      data[o] = x; data[o + 1] = y; data[o + 2] = s * R; data[o + 3] = r / 255; data[o + 4] = g / 255; data[o + 5] = b / 255; data[o + 6] = a;
    };

    const draw = (dt: number) => {
      if (!real.current) return;
      const t = targets[cur], lasts = phase === "in" ? IN : OUT;
      const core = Math.max(1.5, S / GRID / 1.7);
      const neck = jt + jh * 0.1, rise = neck - sy;
      let away = 0;
      // Once the picture has gathered, it turns into the real thing, and some of its DUST circles it.
      solid += ((phase === "hold" && since > 0.15 ? 1 : 0) - solid) * Math.min(1, dt * (phase === "hold" ? 0.045 : 0.12));
      if (still) solid = 1;
      real.current.style.transform = `translateY(${still ? 0 : Math.sin(now * 0.9) * 4}px)`;
      for (let i = 0; i < SHAPES.length; i++) (real.current.children[i] as HTMLElement).style.opacity = String(i === cur ? solid : 0);
      for (let n = 0; n < N; n++) {
        // How far along its journey this grain is: 0 in the jar, 1 in its place in the picture.
        let p = 0;
        const travels = n >= N * STAY;
        if (travels) {
          if (phase === "hold") p = 1;
          else if (phase === "out") p = clamp((since / lasts - late[n] * 0.42) / 0.58);
          else if (phase === "in") p = 1 - clamp((since / lasts - late[n] * 0.42) / 0.58);
        }
        // In the jar: a slow whirlpool, wider in the belly and thinner towards the top.
        const h = hgt[n], a = ang[n] + now * spin[n] * (1.1 - h * 0.5), belly = 0.82 - Math.pow(Math.abs(h - 0.35), 2) * 0.55;
        const near = Math.sin(a);
        const jx = cx + Math.cos(a) * rad[n] * belly * jw * 0.47;
        const jy = jt + jh * (0.9 - h * 0.56) + near * rad[n] * jw * 0.05 + Math.sin(now * 0.8 + ang[n] * 3) * 2;
        let x = jx, y = jy, tr = TINTS[tint[n]][0], tg = TINTS[tint[n]][1], tb = TINTS[tint[n]][2];
        const arms = Math.pow(0.5 + 0.5 * Math.sin(a * 2 + h * 9 - now * 0.5), 2);
        let alpha = (0.09 + arms * 0.34) * (0.6 + 0.4 * near) * (1.2 - h * 0.6), s = core * 5.4 * big[n];
        if (p > 0) {
          away++;
          // Up through the neck, then along a curling ribbon that loosens as it climbs.
          const up = smooth(0.16, 0.86, p), bend = phase === "in" ? -1 : 1;
          const fan = 0.05 + up * 0.2, turn = up * 7 + now * 0.9 + ang[n];
          const rx = cx + bend * Math.sin(up * 5.4 + now * 0.35) * S * 0.36 * Math.sin(Math.min(1, up * 1.15) * 3.1416) + Math.cos(turn) * wide[n] * S * fan;
          const ry = neck - rise * up + Math.sin(turn) * wide[n] * S * fan * 0.5;
          const leave = smooth(0, 0.2, p);
          x = jx + (rx - jx) * leave;
          y = jy + (ry - jy) * leave;
          const home = smooth(0.56, 1, p);
          if (home > 0) {
            // It circles its place once as it arrives, which reads as a gather and not a snap.
            const tx = t.x[n] * S, ty = t.y[n] * S, o = (1 - home) * 2.1 * bend, co = Math.cos(o), si = Math.sin(o);
            const gx = cx + tx * co - ty * si + Math.sin(now * 0.9 + ang[n] * 5) * 0.8, gy = sy + tx * si + ty * co + Math.cos(now * 0.8 + ang[n] * 7) * 0.8 + Math.sin(now * 0.9) * 4;
            x += (gx - x) * home;
            y += (gy - y) * home;
            const wave = Math.pow(0.5 + 0.5 * Math.sin(now * 1.3 - (t.x[n] + t.y[n]) * 5), 12);
            if (solid > 0.01 && n % 6 === 0) {
              const r = S * (0.53 + wide[n] * 0.07 + 0.03 * Math.sin(now + ang[n] * 4)), w = ang[n] + now * 0.22;
              x += (cx + Math.cos(w) * r - x) * solid;
              y += (sy + Math.sin(w) * r - y) * solid;
            }
            const c = smooth(0.7, 1, p), lift = wave * 0.35;
            tr += (t.rgb[n * 3] + (255 - t.rgb[n * 3]) * lift - tr) * c;
            tg += (t.rgb[n * 3 + 1] + (244 - t.rgb[n * 3 + 1]) * lift - tg) * c;
            tb += (t.rgb[n * 3 + 2] + (255 - t.rgb[n * 3 + 2]) * lift - tb) * c;
          }
          const glint = big[n] > 1.5 ? 0.6 + 0.6 * Math.abs(Math.sin(now * 2.4 + ang[n] * 9)) : 1;
          alpha += ((0.36 + smooth(0.7, 1, p) * 0.3) * glint - alpha) * leave;
          if (n % 6) alpha *= 1 - solid * 0.94;
          s += (core * (6.4 - home * 1.7) * (1 + (big[n] - 1) * (1 - home * 0.55)) - s) * leave;
        }
        // The pointer stirs grains that are out of the jar.
        if (p > 0.3) {
          const dx = x + px[n] - ptr.x, dy = y + py[n] - ptr.y, q = dx * dx + dy * dy;
          if (q < 5200) {
            const l = Math.sqrt(q) + 0.01, f = 1 - l / 72.2;
            pvx[n] += ((dx / l) * 0.7 - (dy / l) * 0.5 + ptr.dx * 0.1) * f * dt;
            pvy[n] += ((dy / l) * 0.7 + (dx / l) * 0.5 + ptr.dy * 0.1) * f * dt;
          }
        }
        if (pvx[n] || pvy[n] || px[n] || py[n]) {
          const d = Math.pow(0.93, dt);
          pvx[n] = (pvx[n] - px[n] * 0.008 * dt) * d;
          pvy[n] = (pvy[n] - py[n] * 0.008 * dt) * d;
          px[n] += pvx[n] * dt;
          py[n] += pvy[n] * dt;
          x += px[n];
          y += py[n];
        }
        put(n, x, y, s, tr, tg, tb, alpha);
      }
      ptr.dx *= 0.8;
      ptr.dy *= 0.8;
      // The scene is lit by the DUST: the jar dims as it empties, and the picture lights the trees instead.
      const share = away / (N * (1 - STAY));
      jarLights.forEach((l) => { l.style.opacity = String((1 - share * 0.55) * (0.92 + 0.08 * Math.sin(now * 1.7))); });
      skyLights.forEach((l) => { l.style.opacity = String(0.25 + share * 0.6); });

      flies.forEach((f, i) => {
        const x = (f.x + Math.sin(now * 0.11 + f.a) * 0.06) * W, y = (f.y + Math.cos(now * 0.13 + f.a * 2) * 0.05) * H;
        const g = Math.pow(0.5 + 0.5 * Math.sin(now * 0.9 + f.a * 5), 2);
        // The big soft ones fade near the sides, where the canvas would cut them in a straight line.
        if (f.far) put(N + i, x, y, 90, 200, 150, 255, (0.1 + g * 0.1) * smooth(45, 110, Math.min(x, W - x)));
        else put(N + i, x, y, 15, 255, 220, 150, 0.15 + g * 0.6);
      });
      sparks.forEach((q, i) => {
        if (q.life > 0) {
          q.life -= 0.014 * dt;
          q.vx *= Math.pow(0.95, dt);
          q.vy = q.vy * Math.pow(0.95, dt) + 0.03 * dt;
          q.x += q.vx * dt;
          q.y += q.vy * dt;
        }
        const c = TINTS[q.c], l = Math.max(0, q.life);
        put(N + FLIES + i, q.x, q.y, 8 + l * 12, c[0], c[1], c[2], l * (0.6 + 0.4 * Math.sin(now * 20 + i)));
      });
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
      gl.drawArrays(gl.POINTS, 0, ALL);
    };

    const turn = (to: typeof phase) => { phase = to; since = 0; burst = told = false; };
    const start = (i: number) => { cur = i; setOpen(true); turn("out"); };
    const sparkle = () => {
      for (const q of sparks) {
        const a = Math.random() * 6.283, v = 1.5 + Math.random() * 5.5;
        Object.assign(q, { x: cx + Math.cos(a) * S * 0.3, y: sy + Math.sin(a) * S * 0.3, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.6, life: 0.5 + Math.random() * 0.5, c: Math.floor(Math.random() * TINTS.length) });
      }
      flash.current?.animate([{ opacity: 0, transform: "scale(0.4)" }, { opacity: 0.9, transform: "scale(0.9)", offset: 0.25 }, { opacity: 0, transform: "scale(1.5)" }], { duration: 1100, easing: "ease-out" });
    };

    const tick = (dt: number) => {
      since += dt / 60;
      if (phase === "shut" && since > WAKE && want === null) start(0);
      else if (phase === "out") {
        if (!told && since > OUT * 0.45) { told = true; setAt(cur); }
        if (!burst && since > OUT * 0.93) { burst = true; sparkle(); }
        if (since >= OUT) turn("hold");
      } else if (phase === "hold" && (since > HOLD || want !== null)) turn("in");
      else if (phase === "in" && since >= IN) turn("rest");
      else if (phase === "rest" && since > REST) {
        const next = want ?? cur + 1;
        want = null;
        if (next < SHAPES.length) start(next);
        else {
          // Everything has been shown once. The DUST is home, so the cork goes back in until someone opens it again.
          setOpen(false);
          setAt(null);
          turn("shut");
          since = -Infinity;
        }
      }
    };

    const loop = (ts: number) => {
      raf = 0;
      if (!shown || dead) return;
      const dt = Math.min(3, last ? (ts - last) / 16.67 : 1);
      last = ts;
      now += dt / 60;
      tick(dt);
      draw(dt);
      raf = requestAnimationFrame(loop);
    };
    const wake = () => { if (!still && !raf && targets.length) { last = 0; raf = requestAnimationFrame(loop); } };
    const rest = (i: number) => { cur = i; phase = "hold"; setOpen(true); setAt(i); draw(0); };

    api.current = {
      go: (i) => {
        if (!targets.length) return;
        if (still) return rest(i);
        if (phase === "shut") start(i);
        else if (i !== cur || phase === "in" || phase === "rest") {
          want = i;
          // Part-way out, the grains turn round from where they are.
          if (phase === "out") { const done = since / OUT; turn("in"); since = Math.max(0, (1 - done) * IN); }
        }
      },
      next: () => api.current.go(phase === "shut" ? 0 : ((want ?? cur) + 1) % SHAPES.length),
    };

    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
      if (ptr.x > -900) { ptr.dx = Math.max(-30, Math.min(30, x - ptr.x)); ptr.dy = Math.max(-30, Math.min(30, y - ptr.y)); }
      ptr.x = x;
      ptr.y = y;
    };
    const leave = () => { ptr.x = ptr.y = -999; };
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerleave", leave);
    box.addEventListener("pointercancel", leave);
    const resize = new ResizeObserver(() => { size(); if (still && targets.length) draw(0); });
    const seen = new IntersectionObserver(([e]) => { shown = e.isIntersecting; if (shown) wake(); });
    size();
    Promise.all(SHAPES.map((s) => Promise.all([load(s.src), s.figure ? load(s.figure) : undefined]))).then((imgs) => {
      if (dead) return;
      targets = imgs.map(([img, figure], i) => sample(img, SHAPES[i], figure, N));
      resize.observe(el);
      seen.observe(el);
      if (still) rest(0);
      else wake();
    });
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      resize.disconnect();
      seen.disconnect();
      letGo(gl);
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerleave", leave);
      box.removeEventListener("pointercancel", leave);
    };
  }, []);

  // On short screens the buttons can sit below the picture, so bring it back into view before it changes.
  const pick = (i: number) => {
    const b = stage.current!.getBoundingClientRect();
    if (b.top < 0) scrollBy({ top: b.top - 8, behavior: calm() ? "auto" : "smooth" });
    api.current.go(i);
  };

  return (
    <section aria-label="What the DUST in Luna's jar can become" className="relative">
      <div className="relative">
        {/* Dims the painted leaves behind the title, so every word stays easy to read. */}
        <span aria-hidden className="pointer-events-none absolute -inset-x-4 -bottom-6 top-0 -z-[5] mx-auto max-w-5xl bg-[radial-gradient(closest-side,rgba(18,0,44,0.82),rgba(18,0,44,0.66)_68%,transparent)]" />
        <span aria-hidden className="pointer-events-none absolute -top-24 left-1/2 -z-[5] h-36 w-screen -translate-x-1/2 bg-gradient-to-b from-[#1c0540] from-45% to-transparent opacity-80 lg:hidden" />
        {children}
      </div>
      <div ref={stage} className="relative mx-auto mt-1 h-[26rem] max-w-5xl sm:h-[clamp(31rem,calc(100svh-23rem),36rem)]" data-testid="stage">
        <Glade />
        <span ref={flash} aria-hidden className="pointer-events-none absolute left-1/2 top-[2%] -ml-48 size-96 rounded-full bg-[radial-gradient(closest-side,rgba(255,240,205,0.75),rgba(200,140,255,0.28)_45%,transparent)] opacity-0" />
        <div ref={real} aria-hidden className="pointer-events-none absolute" data-testid="real">
          {SHAPES.map((s) => {
            const [x, y, z] = s.crop ?? [0, 0, 1], coin = s.id === "revenue";
            const art = coin ? { width: "88%", left: "6%", top: "6%" } : { width: `${100 / z}%`, left: `${(-x / z) * 100}%`, top: `${(-y / z) * 100}%` };
            return (
              <span key={s.id} className={`absolute inset-0 rounded-full opacity-0 ${s.crop ? "overflow-hidden" : coin ? "bg-[radial-gradient(circle_at_35%_28%,#6fb0ff,#2a74d6_60%,#1d56ab)]" : ""}`} style={s.crop ? { mask: "radial-gradient(closest-side, #000 84%, transparent)" } : { filter: "drop-shadow(0 0 18px rgba(226,170,255,0.75))" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.src} alt="" className="absolute max-w-none" style={art} />
                {/* The real shiny moves. Until it loads, or if it can't, the still stays. */}
                {s.id === "shop" && s === shape && !calm() && (
                  <video src={shinyArt(LUNA)} autoPlay loop muted playsInline onError={(e) => { e.currentTarget.style.display = "none"; }} className="absolute max-w-none" style={art} />
                )}
              </span>
            );
          })}
        </div>
        {/* Her art has a dark background, so blending it as light leaves only Luna. */}
        <span className="luna-float pointer-events-none absolute mix-blend-screen bottom-6 left-[-9%] w-44 sm:bottom-10 sm:left-[9%] sm:w-72">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={LUNA_ART} alt="Luna" width={288} height={288} className="w-full" style={{ mask: "radial-gradient(closest-side, #000 55%, transparent 98%)" }} />
        </span>
        <button
          ref={jar}
          type="button"
          data-testid="jar"
          data-open={open || undefined}
          aria-label={open ? "Send the DUST home and see the next thing" : "Open the jar"}
          onClick={() => api.current.next()}
          className="magic-jar absolute bottom-3 left-1/2 w-32 -translate-x-1/2 cursor-pointer rounded-[40px] sm:bottom-4 sm:w-44"
        >
          <GlassBack />
        </button>
        <canvas ref={canvas} aria-hidden data-testid="magic" className="pointer-events-none absolute inset-x-0 -top-24 h-[calc(100%+6rem)] w-full" />
        <span aria-hidden className="magic-jar pointer-events-none absolute bottom-3 left-1/2 w-32 -translate-x-1/2 sm:bottom-4 sm:w-44" data-open={open || undefined}>
          <GlassFront />
          <Cork />
        </span>
        <Bubble shape={shape} className="absolute bottom-[19.5rem] left-0 hidden w-80 lg:block" tail="-bottom-2 left-[58%] border-b border-r" />
        {/* On phones her invitation floats in the empty sky, so it's on the first screen. It goes before the DUST needs the space. */}
        {!open && <Bubble shape={null} className="absolute bottom-[12.75rem] left-0 w-72 sm:hidden" tail="-bottom-2 left-12 border-b border-r" />}
      </div>
      <Bubble shape={shape} className={`relative mx-auto mt-4 min-h-44 max-w-xl sm:min-h-32 lg:hidden ${shape ? "" : "max-sm:invisible"}`} tail="-top-2 left-12 border-l border-t sm:left-28" />
      <div role="group" aria-label="What DUST can become" className="relative mt-3 flex flex-wrap justify-center gap-2 sm:mt-2">
        {SHAPES.map((s, i) => (
          <button key={s.id} type="button" className="chip jar-chip" aria-pressed={i === at} onClick={() => pick(i)}>{s.name}</button>
        ))}
      </div>
    </section>
  );
}

/** Luna's words about what the DUST has become. Above her head on wide screens, under her feet on smaller ones. */
function Bubble({ shape, className, tail }: { shape: (typeof SHAPES)[number] | null; className: string; tail: string }) {
  const { before = "", name, after } = SAYS[shape?.id ?? "shut"];
  return (
    <div className={className} aria-live="polite">
      <div key={shape?.id ?? "shut"} className="luna-says relative rounded-3xl border border-lavender/45 bg-[#2b1163] px-5 py-4 text-left text-[17px] leading-relaxed shadow-[0_0_36px_rgba(190,120,255,0.35)]">
        <span aria-hidden className={`absolute size-4 rotate-45 border-lavender/45 bg-[#2b1163] ${tail}`} />
        <p>
          <span className="sr-only">Luna says: </span>
          {before}<strong className="font-bold text-lavender" data-testid="magic-name">{name}</strong>{after}{" "}
          {shape?.link && <Link href={`/uses#${shape.id}`} className="whitespace-nowrap text-lavender underline decoration-white/30 underline-offset-4 hover:decoration-white/70">{shape.link} →</Link>}
        </p>
      </div>
    </div>
  );
}
