"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LUNA_ART, PETER_ART, SHINY_LUNA_ART, USES } from "@/content/openers";

type Shape = { id: string; name: string; line: string; link?: string; src: string; crop?: [number, number, number]; keep?: number; figure?: string };

const use = (id: string) => USES.find((u) => u.id === id)!;

/** `crop` is x, y and size as a share of the picture. `keep` drops darker pixels, so only the lit figure forms.
    `figure` is a second picture in the same pose that says where the figure is, for art with a bright background. */
export const SHAPES: Shape[] = [
  { id: "dust", name: "DUST", line: "This is DUST, Neverland's token. Watch what it can turn into.", src: "/tokens/dust.svg" },
  { ...use("revenue"), src: "/tokens/usdc.svg" },
  { ...use("vote"), src: "/art/home/ballot.svg" },
  { ...use("legendary"), src: PETER_ART, crop: [0.02, 0, 0.98], keep: 74 },
  { ...use("shop"), name: "A shiny", src: SHINY_LUNA_ART, figure: LUNA_ART, crop: [0.08, 0.08, 0.86], keep: 62 },
];

export const GRID = 104;
const GRAINS = 6000;
const LOOSE = 260; // grains that never join a shape and drift around it
const HOLD_MS = 5200;

export type Target = { x: Float32Array; y: Float32Array; rgb: Uint8Array };

function drawCrop(g: CanvasRenderingContext2D, img: HTMLImageElement, shape: Shape) {
  const [x, y, s] = shape.crop ?? [0, 0, 1];
  const w = img.naturalWidth || 256;
  g.drawImage(img, x * w, y * w, s * w, s * w, 0, 0, GRID, GRID);
}

/** Turns a picture into one place and one colour for every grain, in a square from -0.5 to 0.5. */
export function sample(img: HTMLImageElement, shape: Shape, figure?: HTMLImageElement, count = GRAINS): Target {
  const c = document.createElement("canvas");
  c.width = c.height = GRID;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  if (shape.id === "revenue") {
    g.fillStyle = "#2f7fe0";
    g.beginPath();
    g.arc(GRID / 2, GRID / 2, GRID / 2 - 1, 0, 7);
    g.fill();
    g.filter = "brightness(1.3)";
    g.drawImage(img, GRID * 0.06, GRID * 0.06, GRID * 0.88, GRID * 0.88);
  } else {
    drawCrop(g, img, shape);
  }
  const px = g.getImageData(0, 0, GRID, GRID).data;
  if (figure) drawCrop(g, figure, shape);
  const lit = figure ? g.getImageData(0, 0, GRID, GRID).data : px;
  const cells: number[] = [];
  for (let i = 0; i < GRID * GRID; i++) {
    const [r, gr, b, a] = [lit[i * 4], lit[i * 4 + 1], lit[i * 4 + 2], lit[i * 4 + 3]];
    // Cropped pictures thin out towards a round edge, so no square outline forms.
    const far = Math.hypot((i % GRID) / GRID - 0.5, Math.floor(i / GRID) / GRID - 0.5);
    if (shape.crop && far > 0.52 - Math.random() * 0.12) continue;
    // Around a figure, a few grains keep the colours of its background.
    if (a > 120 && (Math.max(r, gr, b) >= (shape.keep ?? 0) || (figure && Math.random() < 0.14))) cells.push(i);
  }
  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }
  const t: Target = { x: new Float32Array(count), y: new Float32Array(count), rgb: new Uint8Array(count * 3) };
  for (let n = 0; n < count; n++) {
    const cell = cells[n % cells.length];
    const again = n >= cells.length ? 1 : 0.35; // a second grain in the same place sits a little off it
    t.x[n] = ((cell % GRID) + 0.5 + (Math.random() - 0.5) * again) / GRID - 0.5;
    t.y[n] = (Math.floor(cell / GRID) + 0.5 + (Math.random() - 0.5) * again) / GRID - 0.5;
    let rgb = [px[cell * 4], px[cell * 4 + 1], px[cell * 4 + 2]];
    if (shape.id === "dust") {
      const d = Math.min(1, Math.hypot(t.x[n] + 0.04, t.y[n] + 0.06) * 2.2);
      rgb = Math.random() < 0.1 ? [255, 215, 122] : [255 - 84 * d, 255 - 132 * d, 255 - 8 * d];
    }
    t.rgb.set(rgb, n * 3);
  }
  return t;
}

export const load = (src: string) =>
  new Promise<HTMLImageElement>((ok, fail) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = fail;
    i.src = src;
  });

/** The second home page opening, kept so it can come back: swap <MagicJar /> for it in app/page.tsx. Its shapes are shared with MagicJar. */
export function DustShapes() {
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(true);
  const canvas = useRef<HTMLCanvasElement>(null);
  const goTo = useRef<(i: number) => void>(() => {});
  const swipe = useRef<number | null>(null);
  const shape = SHAPES[at];

  const choose = (i: number) => {
    setPlaying(false);
    setAt((i + SHAPES.length) % SHAPES.length);
  };

  useEffect(() => goTo.current(at), [at]);

  // It shows every shape once by itself, then rests on the token. Any tap hands control to the reader.
  useEffect(() => {
    if (!playing || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => {
      const next = (at + 1) % SHAPES.length;
      if (next === 0) setPlaying(false);
      setAt(next);
    }, HOLD_MS);
    return () => clearTimeout(t);
  }, [at, playing]);

  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const x = new Float32Array(GRAINS), y = new Float32Array(GRAINS), vx = new Float32Array(GRAINS), vy = new Float32Array(GRAINS);
    const rgb = new Float32Array(GRAINS * 3).fill(200), seed = new Float32Array(GRAINS), wait = new Float32Array(GRAINS);
    let W = 0, H = 0, R = 1, S = 1, frame: ImageData, raf = 0, last = 0, now = 0, shown = true, dead = false;
    let targets: Target[] = [], cur = 0;
    const ptr = { x: -999, y: -999, dx: 0, dy: 0 };

    const size = () => {
      const b = el.getBoundingClientRect();
      if (!b.width && W) return; // hidden while another page shows; keep the picture as it was
      R = Math.min(2, devicePixelRatio || 1);
      W = b.width;
      H = b.height;
      S = Math.min(H * 0.9, W * 0.92);
      el.width = Math.max(1, Math.round(W * R));
      el.height = Math.max(1, Math.round(H * R));
      frame = ctx.createImageData(el.width, el.height);
    };

    const draw = () => {
      const d = frame.data, w = el.width, h = el.height;
      d.fill(0);
      const r = Math.max(1.15, S / GRID / 2.1) * R;
      for (let n = 0; n < GRAINS; n++) {
        const px = x[n] * R, py = y[n] * R;
        const loose = n < LOOSE;
        const rr = loose ? r * (0.7 + seed[n] * 0.7) : r * (0.8 + seed[n] * 0.35);
        const x0 = Math.max(0, Math.floor(px - rr)), x1 = Math.min(w - 1, Math.ceil(px + rr));
        const y0 = Math.max(0, Math.floor(py - rr)), y1 = Math.min(h - 1, Math.ceil(py + rr));
        const twinkle = loose ? 0.35 + 0.45 * Math.abs(Math.sin(now / 900 + seed[n] * 40)) : 1;
        const cr = rgb[n * 3], cg = rgb[n * 3 + 1], cb = rgb[n * 3 + 2];
        for (let yy = y0; yy <= y1; yy++)
          for (let xx = x0; xx <= x1; xx++) {
            const a = Math.min(1, rr + 0.5 - Math.hypot(xx + 0.5 - px, yy + 0.5 - py)) * 255 * twinkle;
            const o = (yy * w + xx) * 4;
            if (a > d[o + 3]) {
              d[o] = cr; d[o + 1] = cg; d[o + 2] = cb; d[o + 3] = a;
            }
          }
      }
      ctx.putImageData(frame, 0, 0);
    };

    const step = (dt: number) => {
      const t = targets[cur], ox = W / 2, oy = H / 2, reach = Math.min(90, W * 0.16), damp = Math.pow(0.88, dt);
      for (let n = 0; n < GRAINS; n++) {
        const s = seed[n];
        if (n < LOOSE) {
          vx[n] += Math.sin(now / 2300 + s * 50) * 0.012 * dt;
          vy[n] += (Math.cos(now / 2900 + s * 70) * 0.012 + 0.002) * dt;
          vx[n] *= Math.pow(0.985, dt);
          vy[n] *= Math.pow(0.985, dt);
          if (x[n] < -8) x[n] = W + 8; else if (x[n] > W + 8) x[n] = -8;
          if (y[n] < -8) y[n] = H + 8; else if (y[n] > H + 8) y[n] = -8;
        } else if (wait[n] > 0) {
          wait[n] -= dt * 16.7;
          vx[n] *= Math.pow(0.96, dt);
          vy[n] *= Math.pow(0.96, dt);
        } else {
          const k = 0.008 + s * 0.012;
          vx[n] = (vx[n] + (ox + t.x[n] * S + Math.sin(now / 700 + s * 60) * 0.7 - x[n]) * k * dt) * damp;
          vy[n] = (vy[n] + (oy + t.y[n] * S + Math.cos(now / 800 + s * 90) * 0.7 - y[n]) * k * dt) * damp;
          for (let c = 0; c < 3; c++) rgb[n * 3 + c] += (t.rgb[n * 3 + c] - rgb[n * 3 + c]) * 0.06 * dt;
        }
        const dx = x[n] - ptr.x, dy = y[n] - ptr.y, q = dx * dx + dy * dy;
        if (q < reach * reach) {
          const f = 1 - Math.sqrt(q) / reach, l = Math.sqrt(q) + 0.01;
          vx[n] += ((dx / l) * 0.9 - (dy / l) * 0.5 + ptr.dx * 0.12) * f * dt;
          vy[n] += ((dy / l) * 0.9 + (dx / l) * 0.5 + ptr.dy * 0.12) * f * dt;
        }
        x[n] += vx[n] * dt;
        y[n] += vy[n] * dt;
      }
      ptr.dx *= 0.8;
      ptr.dy *= 0.8;
    };

    const settle = () => {
      const t = targets[cur];
      for (let n = LOOSE; n < GRAINS; n++) {
        x[n] = W / 2 + t.x[n] * S;
        y[n] = H / 2 + t.y[n] * S;
        for (let c = 0; c < 3; c++) rgb[n * 3 + c] = t.rgb[n * 3 + c];
      }
      draw();
    };

    const loop = (ts: number) => {
      raf = 0;
      if (!shown || dead) return;
      const dt = Math.min(2.5, last ? (ts - last) / 16.7 : 1);
      last = ts;
      now = ts;
      step(dt);
      draw();
      raf = requestAnimationFrame(loop);
    };
    const wake = () => {
      if (still || raf || !targets.length) return;
      last = 0;
      raf = requestAnimationFrame(loop);
    };

    goTo.current = (i) => {
      if (i === cur || !targets.length) { cur = i; return; }
      cur = i;
      if (still) return settle();
      for (let n = LOOSE; n < GRAINS; n++) {
        const dx = x[n] - W / 2, dy = y[n] - H / 2, l = Math.hypot(dx, dy) + 1, push = 1.5 + Math.random() * 5;
        vx[n] += (dx / l) * push - (dy / l) * push * 0.9;
        vy[n] += (dy / l) * push + (dx / l) * push * 0.9 - 1;
        wait[n] = Math.random() * 520;
      }
    };

    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      const nx = e.clientX - b.left, ny = e.clientY - b.top;
      if (ptr.x > -900) { ptr.dx = Math.max(-30, Math.min(30, nx - ptr.x)); ptr.dy = Math.max(-30, Math.min(30, ny - ptr.y)); }
      ptr.x = nx;
      ptr.y = ny;
    };
    const leave = () => { ptr.x = ptr.y = -999; ptr.dx = ptr.dy = 0; };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointercancel", leave);
    const resize = new ResizeObserver(() => {
      size();
      if (still && targets.length) settle();
    });
    const seen = new IntersectionObserver(([e]) => { shown = e.isIntersecting; if (shown) wake(); });

    size();
    for (let n = 0; n < GRAINS; n++) {
      seed[n] = Math.random();
      x[n] = Math.random() * W;
      y[n] = Math.random() * H;
      wait[n] = Math.random() * 700;
      if (n < LOOSE) rgb.set([[255, 215, 122], [240, 171, 252], [229, 205, 254]][n % 3], n * 3);
    }
    Promise.all(SHAPES.map((s) => Promise.all([load(s.src), s.figure ? load(s.figure) : undefined]))).then((imgs) => {
      if (dead) return;
      targets = imgs.map(([img, figure], i) => sample(img, SHAPES[i], figure));
      resize.observe(el);
      seen.observe(el);
      if (still) settle();
      else wake();
    });
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      resize.disconnect();
      seen.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointercancel", leave);
    };
  }, []);

  return (
    <section aria-label="What DUST can become" className="mx-auto max-w-4xl">
      <div className="relative">
        <div className="glow-pulse absolute inset-x-[20%] inset-y-[12%] -z-10 rounded-full bg-violet/30 blur-3xl" aria-hidden />
        <canvas
          ref={canvas}
          aria-hidden
          data-testid="shapes"
          className="block h-80 w-full cursor-pointer touch-pan-y sm:h-[27rem]"
          onPointerDown={(e) => { swipe.current = e.clientX; }}
          onPointerUp={(e) => {
            const moved = e.clientX - (swipe.current ?? e.clientX);
            choose(moved > 40 ? at - 1 : at + 1);
          }}
        />
      </div>
      <div className="mx-auto mt-4 min-h-32 max-w-lg text-center sm:min-h-28" aria-live={playing ? "off" : "polite"}>
        <p className="text-2xl" data-testid="shape-name">{shape.name}</p>
        <p className="mt-1 text-[17px] leading-relaxed text-ink-secondary">
          {shape.line}{" "}
          {shape.link && <Link href={`/uses#${shape.id}`} className="whitespace-nowrap text-lavender underline decoration-white/30 underline-offset-4 hover:decoration-white/70">{shape.link} →</Link>}
        </p>
      </div>
      <div role="group" aria-label="Shapes" className="mt-3 flex flex-wrap justify-center gap-2">
        {SHAPES.map((s, i) => (
          <button key={s.id} type="button" className="chip" aria-pressed={i === at} onClick={() => choose(i)}>{s.name}</button>
        ))}
      </div>
    </section>
  );
}
