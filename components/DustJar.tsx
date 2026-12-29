"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { Cork, GlassBack, GlassFront } from "@/components/Glade";
import { COLD, TINTS, calm, grainCanvas, letGo, smooth } from "@/lib/grains";

const FLIGHT = 1.5; // seconds a grain takes to leave the jar

type Look = { fill: number; cold: boolean; burn: boolean };

/**
 * Luna's jar from the home page, for every other page: the same glowing DUST, swirling behind the same glass.
 * `fill` is how much of the DUST is in it, from 0 to 1. The rest flies out of the top: as embers when it burns,
 * or still golden when `burn` is false, because then it's on its way back to its owner.
 */
export function DustJar({ fill, closed = false, cold = false, burn = true, grains = 3600, label, className = "" }: { fill: number; closed?: boolean; cold?: boolean; burn?: boolean; grains?: number; label: string; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const look = useRef<Look>({ fill, cold, burn });
  const redraw = useRef(() => {});
  const [flat, setFlat] = useState(false);

  useEffect(() => {
    look.current = { fill, cold, burn };
    redraw.current();
  }, [fill, cold, burn]);

  useEffect(() => {
    const el = canvas.current!, jar = box.current!;
    const gl = el.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return setFlat(true);
    const N = grains, still = calm();
    const data = new Float32Array(N * 7), view = grainCanvas(gl, data);
    // Every grain: its place in the whirlpool, when it goes, and how far on its way out it is.
    const g = Array.from({ length: N }, () => ({
      ang: Math.random() * 6.283, rad: Math.sqrt(Math.random()), h: Math.pow(Math.random(), 1.35), spin: 0.25 + Math.random() * 0.5,
      go: Math.random(), late: Math.random(), wide: Math.random() * 2 - 1, big: 0.75 + Math.pow(Math.random(), 6) * 1.5,
      tint: Math.floor(Math.pow(Math.random(), 1.2) * TINTS.length), out: 0, seen: 1,
    }));
    let W = 0, H = 0, R = 1, jx = 0, jt = 0, jw = 0, jh = 0;
    let level = look.current.fill, ice = look.current.cold ? 1 : 0, now = 0, last = 0, raf = 0, shown = false;
    for (const q of g) q.out = q.go >= level ? 1 : -q.late;

    const size = () => {
      const b = el.getBoundingClientRect(), j = jar.getBoundingClientRect();
      if (!b.width) return;
      R = Math.min(2, devicePixelRatio || 1);
      W = b.width; H = b.height; jw = j.width; jh = j.height; jx = j.left - b.left + jw / 2; jt = j.top - b.top;
      el.width = Math.round(W * R);
      el.height = Math.round(H * R);
      gl.viewport(0, 0, el.width, el.height);
      gl.uniform2f(view, W, H);
    };

    const draw = (dt: number) => {
      const to = look.current, ease = still ? 1 : 1 - Math.pow(0.03, dt);
      level += (to.fill - level) * ease;
      ice += ((to.cold ? 1 : 0) - ice) * ease;
      // Fewer grains than on the home page, so each one shines a little brighter.
      const lit = Math.sqrt(6200 / N) * (1 - ice * 0.25), top = 0.12 + level * 0.52;
      g.forEach((q, n) => {
        const leaving = q.go >= to.fill;
        // Below 0 a grain is still waiting its turn, so they leave in a stream and not all at once.
        if (still) q.out = +leaving;
        else if (leaving) q.out = Math.min(1, q.out + dt / FLIGHT);
        // DUST never squeezes back in past the cork. It fades from the air, then glows up again inside the glass.
        const lost = !leaving && q.out > 0;
        q.seen = still ? 1 : Math.min(1, q.seen + (lost ? -dt * 4 : dt * 1.2));
        if (lost && (q.seen <= 0 || q.out === 1)) { q.out = -q.late * 1.5; q.seen = -q.late * 0.8; }
        const a = q.ang + now * q.spin * (1.1 - q.h * 0.5), near = Math.sin(a), belly = 0.84 - Math.pow(Math.abs(q.h * level - 0.35), 2) * 0.5;
        let x = jx + Math.cos(a) * q.rad * belly * jw * 0.47;
        let y = jt + jh * (0.9 - q.h * top) + near * q.rad * jw * 0.05 + Math.sin(now * 0.8 + q.ang * 3) * jw * 0.011;
        const arms = Math.pow(0.5 + 0.5 * Math.sin(a * 2 + q.h * 9 - now * 0.5), 2);
        let alpha = (0.09 + arms * 0.34) * (0.6 + 0.4 * near) * (1.2 - q.h * 0.6) * lit;
        const [w, c] = [TINTS[q.tint], COLD[q.tint]];
        let r = w[0] + (c[0] - w[0]) * ice, gr = w[1] + (c[1] - w[1]) * ice, b = w[2] + (c[2] - w[2]) * ice;
        if (q.out > 0) {
          // Up through the neck, then out in a loose curl that fades into the air.
          const up = smooth(0, 0.45, q.out), away = smooth(0.35, 1, q.out), curl = away * 4 + q.ang;
          const nx = jx + q.wide * jw * 0.17, ny = jt + jh * (0.12 + q.rad * 0.08);
          // They share one sway, like smoke, and each wanders a little on its own.
          x += (nx - x) * up + (Math.sin(away * 3.6 - now * 1.6) * 0.13 + Math.sin(curl) * 0.11) * away * jw;
          y += (ny - y) * up - away * jh * (0.2 + q.late * 0.26);
          // So many pass through the neck together that at full brightness they would add up to plain white.
          alpha = (alpha + (0.13 * lit - alpha) * up) * (1 - smooth(0.6, 1, q.out));
          if (to.burn) { const e = smooth(0.2, 0.7, q.out); r += (255 - r) * e; gr += (112 - gr) * e; b += (48 - b) * e; }
        }
        const o = n * 7;
        data[o] = x; data[o + 1] = y; data[o + 2] = Math.max(3, jw * 0.066 * q.big) * R;
        data[o + 3] = r / 255; data[o + 4] = gr / 255; data[o + 5] = b / 255; data[o + 6] = alpha * Math.max(0, q.seen);
      });
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
      gl.drawArrays(gl.POINTS, 0, N);
    };

    const loop = (ts: number) => {
      raf = 0;
      if (!shown) return;
      const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016;
      last = ts;
      now += dt;
      draw(dt);
      raf = requestAnimationFrame(loop);
    };
    if (still) redraw.current = () => { if (W) draw(0); };
    const resize = new ResizeObserver(() => { size(); if (still) draw(0); });
    // Off the screen, or in a tab that's closed, the DUST rests.
    const seen = new IntersectionObserver(([e]) => { shown = e.isIntersecting; last = 0; if (shown && !still && !raf) raf = requestAnimationFrame(loop); });
    resize.observe(el);
    seen.observe(el);
    return () => {
      shown = false;
      redraw.current = () => {};
      cancelAnimationFrame(raf);
      resize.disconnect();
      seen.disconnect();
      letGo(gl);
    };
  }, [grains]);

  return (
    <div ref={box} role={label ? "img" : undefined} aria-label={label || undefined} data-fill={Math.round(fill * 100)} data-open={!closed || undefined} className={`dust-jar relative ${className}`} style={{ "--glow": 0.15 + fill * 0.85 } as CSSProperties}>
      <GlassBack cold={cold} />
      {/* Only when a browser can't draw the glowing grains. */}
      {flat && <span className={`absolute inset-x-[10%] bottom-[9%] rounded-b-2xl opacity-70 transition-[height] duration-700 ${cold ? "bg-gradient-to-t from-[#c7deff] to-[#4a8cff]" : "bg-gradient-to-t from-[#ffd98a] to-[#c77bff]"}`} style={{ height: `${fill * 58}%` }} />}
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute -bottom-[6%] -left-[30%] h-[156%] w-[160%]" />
      <span aria-hidden className="pointer-events-none absolute inset-0">
        <GlassFront />
        <Cork />
      </span>
    </div>
  );
}
