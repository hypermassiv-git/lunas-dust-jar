"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import { ChestBack, ChestFront } from "@/components/Chest";
import { Cork, GlassBack, GlassFront } from "@/components/Glade";
import { COLD, TINTS, calm, grainCanvas, letGo, smooth } from "@/lib/grains";

export type Goal = "none" | "wallet" | "timed" | "infinite";
const TRIP = 1.7, SPREAD = 1.5; // seconds one grain flies for, and between the first and the last to leave
const FIRE = TRIP + SPREAD + 0.3, BURN = 2.6; // when the DUST for a wallet catches fire, and how long the fire takes to reach the middle

/** The chest holds DUST you've earned. Pick a goal and the DUST flies out: into a jar when it's locked. On its way to a wallet it stays loose, and half of it burns. */
export function ChestScene({ goal, small = false }: { goal: Goal; small?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null), stage = useRef<HTMLDivElement>(null);
  const chest = useRef<HTMLDivElement>(null), jar = useRef<HTMLDivElement>(null), front = useRef<HTMLDivElement>(null), glass = useRef<HTMLDivElement>(null), star = useRef<HTMLDivElement>(null);
  const want = useRef<Goal>(goal), poke = useRef(() => {});

  useEffect(() => { want.current = goal; poke.current(); }, [goal]);

  useEffect(() => {
    const el = canvas.current!, box = stage.current!;
    const gl = el.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return;
    const N = small ? 1500 : 5200, still = calm();
    const data = new Float32Array(N * 7), view = grainCanvas(gl, data);
    const g = Array.from({ length: N }, (_, n) => ({
      a: Math.random() * 6.283, r: Math.sqrt(Math.random()), h: Math.pow(Math.random(), 1.35), spin: 0.2 + Math.random() * 0.4,
      late: Math.random(), w: Math.random() * 2 - 1, big: 0.75 + Math.pow(Math.random(), 6) * 1.6, y: Math.random() * 2 - 1,
      tint: Math.floor(Math.pow(Math.random(), 1.2) * TINTS.length), wisp: n % 9 === 0, e: Math.random() * 4,
    }));
    let W = 0, H = 0, R = 1, now = 0, last = 0, raf = 0, shown = false;
    // The goal on show, seconds since the DUST set off, how bright the DUST is, and how far the chest has moved over to make room.
    let at: Goal = still ? want.current : "none", t = still ? 99 : -0.4, lit = 1, split = at === "none" ? 0 : 1;

    const size = () => {
      const b = el.getBoundingClientRect();
      if (!b.width) return;
      R = Math.min(2, devicePixelRatio || 1); W = b.width; H = b.height;
      el.width = Math.round(W * R); el.height = Math.round(H * R);
      gl.viewport(0, 0, el.width, el.height);
      gl.uniform2f(view, W, H);
    };

    const draw = (dt: number) => {
      if (!chest.current || !front.current) return; // the page is closing
      const w = want.current;
      if (still) { at = w; t = 99; split = w === "none" ? 0 : 1; lit = 1; }
      else if (w !== at) {
        // Whatever is on show fades, and all the DUST is back in the chest before it sets off again.
        lit -= dt * 3.2;
        if (lit <= 0) { at = w; t = w === "none" ? 0 : -0.9; lit = 0; }
      } else { lit = Math.min(1, lit + dt * 2.2); t += dt; }
      const open = at !== "none", gone = open ? smooth(0, TRIP + SPREAD, t) : 0;
      if (!small) split += ((open || w !== "none" ? 1 : 0) - split) * (still ? 1 : 1 - Math.pow(0.02, dt));
      const lock = at === "timed" || at === "infinite", there = smooth(0.4, 1, split) * (open ? 1 : 0);
      for (const c of [chest.current, front.current]) {
        c.style.setProperty("--split", split.toFixed(4)); // it also shrinks a little, to leave room for the jar
        c.style.setProperty("--lit", String((1 - gone * 0.86) * (0.35 + lit * 0.65)));
      }
      if (jar.current && star.current) {
        jar.current.style.opacity = String(lock ? there * Math.min(1, lit * 2) : 0);
        jar.current.style.setProperty("--glow", String(0.12 + gone * 0.88));
        glass.current!.style.opacity = jar.current.style.opacity;
        glass.current!.toggleAttribute("data-open", !(lock && t > TRIP + SPREAD - 0.1));
        jar.current.toggleAttribute("data-cold", at === "infinite");
        star.current.style.opacity = String(at === "wallet" ? smooth(1.4, 3, t) * lit : 0);
        star.current.style.setProperty("--burnt", String(smooth(FIRE + BURN + 0.5, FIRE + BURN + 1.3, t)));
      }
      const o = el.getBoundingClientRect(), c = chest.current.getBoundingClientRect();
      const cx = c.left - o.left + c.width / 2, cw = c.width, rim = c.top - o.top + c.height * 0.5;
      const d = (lock ? jar : star).current?.getBoundingClientRect() ?? c;
      const dx = d.left - o.left + d.width / 2, dy = d.top - o.top, dw = d.width, dh = d.height;
      const k = small ? 1.5 : 1;

      g.forEach((q, n) => {
        // In the chest: a slow, heaped whirlpool, with a few grains curling up into the air.
        const a = q.a + now * q.spin, near = Math.sin(a), heap = (1 - q.r * q.r) * 0.16;
        let x = cx + Math.cos(a) * q.r * cw * 0.385;
        let y = rim + cw * 0.012 + near * q.r * cw * 0.03 - heap * cw * (0.35 + 0.65 * q.h) + Math.sin(now * 0.9 + q.a * 3) * cw * 0.006;
        const arms = Math.pow(0.5 + 0.5 * Math.sin(a * 2 + q.r * 7 - now * 0.5), 2);
        let alpha = (0.1 + arms * 0.32) * (0.65 + 0.35 * near) * k * (small ? 0.8 : 0.62);
        if (q.wisp) {
          const life = ((now * 0.22 + q.late) % 1), up = life;
          x = cx + (Math.cos(a) * q.r * 0.3 + Math.sin(up * 4 + q.a) * 0.08 * up) * cw;
          y = rim - cw * (0.08 + up * 0.46);
          alpha = 0.55 * smooth(0, 0.15, up) * (1 - smooth(0.45, 1, up));
        }
        let [r, gr, b] = TINTS[q.tint], flare = 1;
        const p = open ? Math.min(1, Math.max(0, (t - q.late * SPREAD) / TRIP)) : 0;
        if (p > 0) {
          let tx: number, ty: number, ta: number;
          if (lock) {
            const near2 = Math.sin(a * 1.0), belly = 0.84 - Math.pow(Math.abs(q.h - 0.35), 2) * 0.5;
            tx = dx + Math.cos(a) * q.r * belly * dw * 0.47;
            ty = dy + dh * (0.9 - q.h * 0.62) + near2 * q.r * dw * 0.05;
            const arm2 = Math.pow(0.5 + 0.5 * Math.sin(a * 2 + q.h * 9 - now * 0.5), 2);
            ta = (0.09 + arm2 * 0.34) * (0.6 + 0.4 * near2) * (1.2 - q.h * 0.6) * 0.72;
          } else {
            // A slowly turning globe of loose DUST. Its top half is the half that burns.
            const wide = Math.sqrt(1 - q.y * q.y) * Math.pow(q.r, 0.7), turn = q.a + now * 0.45, depth = Math.sin(turn);
            tx = dx + Math.cos(turn) * wide * dw * 0.45;
            ty = dy + dh / 2 + (q.y * 0.45 + depth * wide * 0.045 * (1 - Math.abs(q.y))) * dh;
            ta = (0.12 + 0.22 * Math.pow(0.5 + 0.5 * Math.sin(turn * 2 + q.y * 6), 2)) * (0.65 + 0.35 * depth);
          }
          // One long arc over the rim. It narrows at the jar's mouth, and each grain wanders a little as it goes.
          const e = smooth(0, 1, p), top = Math.min(rim, dy) - (W < 560 ? 52 : 66);
          const mx = lock ? dx + q.w * dw * 0.15 : tx, my = lock ? dy + dh * 0.12 : ty;
          const leg = lock ? Math.min(1, e / 0.78) : e, u = 1 - leg, sx = x, sy = y;
          let fx = u * u * u * sx + 3 * u * u * leg * (cx + (dx - cx) * 0.12) + 3 * u * leg * leg * (cx + (dx - cx) * 0.9) + leg * leg * leg * mx;
          let fy = u * u * u * sy + 3 * u * u * leg * (top - 14) + 3 * u * leg * leg * (top - 14) + leg * leg * leg * my;
          const loose = Math.sin(leg * 3.1416);
          fx += Math.sin(leg * 7 + q.a + now) * loose * cw * 0.05; fy += (q.w * 0.09 + Math.cos(leg * 6 + q.a * 2) * 0.03) * loose * cw;
          if (lock && e > 0.78) { const f = smooth(0.78, 1, e); fx += (tx - fx) * f; fy += (ty - fy) * f; }
          const fly = 0.17;
          const from = smooth(0, 0.12, p), to = smooth(0.8, 1, p);
          alpha = alpha * (1 - from) + (fly * (1 - to) + ta * to) * from;
          x = fx; y = fy;
          if (at === "infinite") { const c2 = COLD[q.tint], f = smooth(0.25, 0.8, p); r += (c2[0] - r) * f; gr += (c2[1] - gr) * f; b += (c2[2] - b) * f; alpha *= 1 + f * 0.2; }
          if (at === "wallet" && q.y < 0) {
            // The fire eats down from the top to the middle. Each grain glows hot, flares, and goes up as an ember.
            const lick = Math.sin(q.a * 3 + now * 5) * 0.07, f = t - FIRE - (1 + q.y + lick + q.w * 0.05) * BURN, hot = smooth(-0.35, 0, f), up = f / (0.7 + q.late * 1.1);
            r += (255 - r) * hot; gr += (150 - gr) * hot; b += (40 - b) * hot;
            alpha += (0.42 - alpha) * hot;
            if (f > 0) {
              const v = Math.min(1, up);
              y -= Math.pow(v, 1.25) * dh * (0.34 + q.late * 0.42);
              x += (Math.sin(q.a * 5 + f * 5) * 0.07 * v - (x - dx) / dw * v * 0.5) * dw;
              gr -= smooth(0, 0.6, v) * 95; b -= smooth(0, 0.4, v) * 25;
              alpha = 0.5 * (1 - smooth(0.25, 1, v));
              flare = 1.35 - v * 0.7;
            }
          }
        }
        const i = n * 7, s = Math.max(small ? 3 : 3.4, cw * (small ? 0.06 : 0.045) * q.big * flare);
        data[i] = x; data[i + 1] = y; data[i + 2] = s * R; data[i + 3] = r / 255; data[i + 4] = gr / 255; data[i + 5] = b / 255; data[i + 6] = Math.max(0, alpha * lit);
      });
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
      gl.drawArrays(gl.POINTS, 0, N);
    };
    const loop = (ts: number) => {
      raf = 0;
      if (!shown) return;
      const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016;
      last = ts; now += dt;
      draw(dt);
      raf = requestAnimationFrame(loop);
    };
    const paint = () => { if (W) { draw(0); draw(0); } };
    if (still) poke.current = paint;
    const resize = new ResizeObserver(() => { size(); if (still) paint(); });
    const seen = new IntersectionObserver(([e]) => { shown = e.isIntersecting; last = 0; if (shown && !still && !raf) raf = requestAnimationFrame(loop); });
    resize.observe(box); seen.observe(box);
    return () => { shown = false; poke.current = () => {}; cancelAnimationFrame(raf); resize.disconnect(); seen.disconnect(); letGo(gl); };
  }, [small]);

  const place: CSSProperties = small ? { width: "92%", left: "4%", bottom: "4%" } : {};
  return (
    <div ref={stage} aria-hidden className={`relative ${small ? "size-full" : "chest-stage"}`} data-goal={goal}>
      <div ref={chest} className={small ? "chest absolute" : "chest chest-big absolute"} style={place}>
        <ChestBack />
      </div>
      {!small && (
        <>
          <div ref={jar} className="dust-jar chest-jar absolute" data-open style={{ opacity: 0 }}>
            <span className="warm block"><GlassBack /></span><span className="cold"><GlassBack cold /></span>
          </div>
          <div ref={star} className="chest-loose absolute" style={{ opacity: 0 }}>
            <span className="burnt">Half burned</span>
            <span className="yours">Half is yours</span>
          </div>
        </>
      )}
      <canvas ref={canvas} aria-hidden className={`pointer-events-none absolute ${small ? "inset-0 size-full" : "-left-5 -top-8 h-[calc(100%+2rem)] w-[calc(100%+2.5rem)]"}`} />
      <div ref={front} className={small ? "chest absolute" : "chest-big absolute"} style={place}><ChestFront /></div>
      {!small && <div ref={glass} className="dust-jar chest-jar absolute" data-open style={{ opacity: 0 }}><GlassFront /><Cork /></div>}
    </div>
  );
}
