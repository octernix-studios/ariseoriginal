"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

/* Dot grid measured from the design: ≈2px dots on a 4.6px pitch. */
const PITCH = 4.6;
const DOT = 1.8;
/* Fragments: a grid of CELL-px squares, each split into two triangular shards. */
const CELL = 26;
/* How far from the cursor (px) letters start to break up. */
const RADIUS = 170;
/* Soft dark blob that follows the cursor, drawn above the letters. */
const BLOB = 95;
/*
 * The canvas reaches PAD px past the letters on every side, so scattered shards and the blob
 * never get cut off by a hard edge. The blob fades out as the cursor leaves the letters and is
 * gone before it could touch the canvas edge (PAD - BLOB px out).
 */
const PAD = BLOB * 2;
/* How fast shards break (toward the cursor) and reassemble (after it leaves), per frame. */
const BREAK = 0.22;
const MEND = 0.07;
/* New glitch jitter every N ms, so the flicker reads as digital steps, not noise. */
const TICK_MS = 70;

const WORDMARK = "/brand/arise-wordmark-dark.svg";

/** Cheap deterministic 0–1 hash, so each shard/dot glitches the same way within a tick. */
const hash = (a: number, b: number) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

type Scene = {
  w: number;
  h: number;
  ox: Float32Array; // dot origin x
  oy: Float32Array; // dot origin y
  frag: Int32Array; // which shard each dot belongs to
  shift: Float32Array; // scanline shift for each dot's band (±)
  fx: Float32Array; // shard scatter vector x
  fy: Float32Array; // shard scatter vector y
  cx: Float32Array; // shard centre x
  cy: Float32Array; // shard centre y
  amount: Float32Array; // current break-up 0–1 per shard
};

/** Samples the wordmark SVG on the dot grid and builds the shards. */
async function buildScene(w: number, h: number): Promise<Scene> {
  const img = new Image();
  img.src = WORDMARK;
  await img.decode();
  const off = document.createElement("canvas");
  off.width = Math.round(w);
  off.height = Math.round(h);
  const octx = off.getContext("2d", { willReadFrequently: true })!;
  octx.drawImage(img, 0, 0, off.width, off.height);
  const pixels = octx.getImageData(0, 0, off.width, off.height).data;

  const cols = Math.ceil(w / CELL);
  const rows = Math.ceil(h / CELL);
  const shards = cols * rows * 2;
  const fx = new Float32Array(shards);
  const fy = new Float32Array(shards);
  const cx = new Float32Array(shards);
  const cy = new Float32Array(shards);
  for (let c = 0; c < cols * rows; c++) {
    const gx = (c % cols) * CELL;
    const gy = Math.floor(c / cols) * CELL;
    for (let t = 0; t < 2; t++) {
      const k = c * 2 + t;
      const r1 = hash(k, 1);
      const r2 = hash(k, 2);
      const r3 = hash(k, 3);
      const side = r1 < 0.5 ? -1 : 1;
      if (r3 < 0.3) {
        // Diagonal shard.
        fx[k] = side * (8 + r2 * 14);
        fy[k] = (hash(k, 4) < 0.5 ? -1 : 1) * (8 + r2 * 14);
      } else {
        // Mostly horizontal slice.
        fx[k] = side * (10 + r2 * 22);
        fy[k] = (r3 - 0.5) * 8;
      }
      cx[k] = gx + CELL * (t ? 0.66 : 0.33);
      cy[k] = gy + CELL * (t ? 0.66 : 0.33);
    }
  }

  const ox: number[] = [];
  const oy: number[] = [];
  const frag: number[] = [];
  const shift: number[] = [];
  for (let j = 0; ; j++) {
    const y = j * PITCH + PITCH / 2;
    if (y >= h) break;
    const band = Math.floor(j / 2);
    const bandShift = (band % 2 ? 1 : -1) * (4 + hash(band, 9) * 10);
    for (let i = 0; ; i++) {
      const x = i * PITCH + PITCH / 2;
      if (x >= w) break;
      const alpha = pixels[(Math.floor(y) * off.width + Math.floor(x)) * 4 + 3];
      if (alpha < 128) continue;
      const col = Math.floor(x / CELL);
      const row = Math.floor(y / CELL);
      const u = (x % CELL) / CELL;
      const v = (y % CELL) / CELL;
      // Each cell is cut along one of its diagonals, alternating, to make triangles.
      const tri = (col + row) % 2 ? (u > v ? 1 : 0) : u + v > 1 ? 1 : 0;
      ox.push(x);
      oy.push(y);
      frag.push((row * cols + col) * 2 + tri);
      shift.push(bandShift);
    }
  }

  return {
    w,
    h,
    ox: Float32Array.from(ox),
    oy: Float32Array.from(oy),
    frag: Int32Array.from(frag),
    shift: Float32Array.from(shift),
    fx,
    fy,
    cx,
    cy,
    amount: new Float32Array(shards),
  };
}

/**
 * The oversized dotted "ARISE" in the hero.
 * - Everywhere: a static CSS dot pattern (also what server rendering, touch screens and
 *   reduced-motion visitors see).
 * - Mouse devices: the same dots redrawn on a canvas. Around the cursor the letters break into
 *   scanline slices and triangular shards that scatter, flicker and drop dots, then glide back
 *   when the cursor moves on. A soft dark blob trails the cursor above the letters.
 * Listens to pointer movement on the closest <section>, so it reacts even with the cursor
 * over the model photo in front.
 */
export function GlitchWordmark({ className }: { className?: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    const section = box?.closest("section");
    if (!box || !canvas || !section) return;
    if (!matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;

    const ctx = canvas.getContext("2d")!;
    const colour = getComputedStyle(box).color;
    const shade = getComputedStyle(document.documentElement).getPropertyValue("--foreground").trim() || "#101010";
    let scene: Scene | null = null;
    let frame = 0;
    let disposed = false;
    const cursor = { x: 0, y: 0, inside: false };
    const blob = { x: 0, y: 0, alpha: 0 };

    const draw = (now: number) => {
      frame = 0;
      if (!scene) return;
      const { ox, oy, frag, shift, fx, fy, cx, cy, amount } = scene;
      const tick = Math.floor(now / TICK_MS);
      let busy = cursor.inside;

      // Ease each shard toward its target break-up (fast to break, slow to mend).
      for (let k = 0; k < amount.length; k++) {
        let target = 0;
        if (cursor.inside) {
          const d = Math.hypot(cursor.x - cx[k], cursor.y - cy[k]);
          if (d < RADIUS) {
            const t = 1 - d / RADIUS;
            target = t * t * (3 - 2 * t);
          }
        }
        const a = amount[k];
        amount[k] = a + (target - a) * (target > a ? BREAK : MEND);
        if (amount[k] > 0.002) busy = true;
        else amount[k] = 0;
      }

      const dpr = canvas.width / (scene.w + PAD * 2);
      ctx.setTransform(dpr, 0, 0, dpr, PAD * dpr, PAD * dpr);
      ctx.clearRect(-PAD, -PAD, scene.w + PAD * 2, scene.h + PAD * 2);
      ctx.fillStyle = colour;
      for (let i = 0; i < ox.length; i++) {
        const k = frag[i];
        const a = amount[k];
        if (a === 0) {
          ctx.fillRect(ox[i] - DOT / 2, oy[i] - DOT / 2, DOT, DOT);
          continue;
        }
        // Crumble: some dots in a broken shard blink out, like missing scanlines.
        if (a > 0.35 && hash(i, tick) < 0.14 * a) continue;
        const jitter = (hash(k, tick) - 0.5) * 6 * a;
        const x = ox[i] + a * (fx[k] + shift[i] * 0.6) + jitter;
        const y = oy[i] + a * fy[k];
        ctx.fillRect(x - DOT / 2, y - DOT / 2, DOT, DOT);
      }

      // The trailing dark blob, above the letters (the model photo still sits in front).
      // Full strength over the letters, fading to nothing PAD - BLOB px away from them.
      const out = Math.hypot(Math.max(-cursor.x, 0, cursor.x - scene.w), Math.max(-cursor.y, 0, cursor.y - scene.h));
      const near = cursor.inside ? Math.max(0, 1 - out / (PAD - BLOB)) : 0;
      blob.alpha += (near - blob.alpha) * 0.12;
      blob.x += (cursor.x - blob.x) * 0.18;
      blob.y += (cursor.y - blob.y) * 0.18;
      if (blob.alpha > 0.01) {
        busy = true;
        const g = ctx.createRadialGradient(blob.x, blob.y, 0, blob.x, blob.y, BLOB);
        g.addColorStop(0, shade);
        g.addColorStop(0.55, shade);
        g.addColorStop(1, "transparent");
        ctx.globalAlpha = 0.92 * blob.alpha;
        ctx.fillStyle = g;
        ctx.fillRect(blob.x - BLOB, blob.y - BLOB, BLOB * 2, BLOB * 2);
        ctx.globalAlpha = 1;
      }

      if (busy) frame = requestAnimationFrame(draw);
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const build = async () => {
      const { width, height } = box.getBoundingClientRect();
      if (!width || !height) return;
      const next = await buildScene(width, height).catch(() => null);
      if (disposed || !next) return;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round((width + PAD * 2) * dpr);
      canvas.height = Math.round((height + PAD * 2) * dpr);
      scene = next;
      setLive(true);
      wake();
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = box.getBoundingClientRect();
      cursor.x = e.clientX - r.left;
      cursor.y = e.clientY - r.top;
      if (!cursor.inside) {
        cursor.inside = true;
        blob.x = cursor.x;
        blob.y = cursor.y;
      }
      wake();
    };
    const leave = () => {
      cursor.inside = false;
      wake();
    };

    const observer = new ResizeObserver(() => void build());
    observer.observe(box);
    section.addEventListener("pointermove", move);
    section.addEventListener("pointerleave", leave);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      section.removeEventListener("pointermove", move);
      section.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={boxRef} aria-hidden className={cn("relative aspect-[747/160] w-full text-inverse", className)}>
      {/* Static dots: the default, and the fallback for touch and reduced motion. */}
      <div
        className={cn("absolute inset-0 transition-opacity duration-300", live && "opacity-0")}
        style={{
          backgroundImage: "radial-gradient(circle, currentColor 0.9px, transparent 1.4px)",
          backgroundSize: `${PITCH}px ${PITCH}px`,
          mask: `url(${WORDMARK}) center / contain no-repeat`,
        }}
      />
      <canvas
        ref={canvasRef}
        style={{ inset: -PAD, width: `calc(100% + ${PAD * 2}px)`, height: `calc(100% + ${PAD * 2}px)` }}
        className={cn("pointer-events-none absolute max-w-none transition-opacity duration-300", live ? "opacity-100" : "opacity-0")}
      />
    </div>
  );
}
