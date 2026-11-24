"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { hero } from "@/data/home";

type HeroSlide = (typeof hero.slides)[number];

const SLIDE_MS = 6000;
/** How far (px) the layers drift at the edge of the hero: wordmark toward the cursor, model away. */
const PULL = { wordmark: 18, model: -8 };
const ease = "transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)]";

type HeroStageProps = {
  slides: readonly HeroSlide[];
  /** The dotted ARISE, layered between the background and the model. */
  wordmark: ReactNode;
  /** Heading and buttons, layered on top. */
  children: ReactNode;
  className?: string;
};

/**
 * Hero layers, back to front: background → dotted wordmark → cut-out model → copy.
 * - Pull effect: on devices with a mouse, the wordmark drifts toward the cursor and the model
 *   slightly away, which gives depth. Off for reduced motion and touch screens.
 * - Slideshow: cross-fades every 6s when there's more than one slide (paused on hover).
 */
export function HeroStage({ slides, wordmark, children, className }: HeroStageProps) {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const many = slides.length > 1;

  useEffect(() => {
    if (!many || paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setActive((i) => (i + 1) % slides.length), SLIDE_MS);
    return () => clearInterval(id);
  }, [many, paused, slides.length]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    let frame = 0;
    const set = (x: number, y: number) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        el.style.setProperty("--px", x.toFixed(3));
        el.style.setProperty("--py", y.toFixed(3));
      });
    };
    // Cursor position as -1…1 from the centre of the hero.
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      set(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    };
    const leave = () => set(0, 0);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  const drift = (px: number) => ({
    transform: `translate3d(calc(var(--px, 0) * ${px}px), calc(var(--py, 0) * ${px * 0.6}px), 0)`,
  });

  return (
    <section
      ref={ref}
      aria-roledescription={many ? "carousel" : undefined}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={cn("relative isolate overflow-hidden bg-foreground text-inverse", className)}
    >
      {slides.map((slide, i) => (
        <Image
          key={slide.background}
          src={slide.background}
          alt=""
          fill
          sizes="100vw"
          loading={i === 0 ? "eager" : undefined}
          className={cn("-z-30 object-cover transition-opacity duration-1000", i === active ? "opacity-100" : "opacity-0")}
        />
      ))}

      <div aria-hidden className={cn("absolute inset-x-0 top-0 -z-20 will-change-transform", ease)} style={drift(PULL.wordmark)}>
        {wordmark}
      </div>

      {/* The model fills the hero's height and stays centred, so the head is never cropped. */}
      <div className={cn("absolute inset-0 -z-10 will-change-transform", ease)} style={drift(PULL.model)}>
        {slides.map((slide, i) => (
          <Image
            key={slide.model.src}
            src={slide.model.src}
            alt={slide.model.alt}
            width={2048}
            height={1028}
            sizes="(min-width: 1024px) 100vw, 1400px"
            loading={i === 0 ? "eager" : undefined}
            fetchPriority={i === 0 ? "high" : undefined}
            className={cn(
              "absolute bottom-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2 transition-opacity duration-1000",
              i === active ? "opacity-100" : "opacity-0",
            )}
          />
        ))}
      </div>

      {children}

      {many && (
        <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2">
          {slides.map((slide, i) => (
            <button
              key={slide.background}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show slide ${i + 1} of ${slides.length}`}
              aria-current={i === active}
              className={cn("h-1 w-8 transition-colors", i === active ? "bg-inverse" : "bg-inverse/40 hover:bg-inverse/70")}
            />
          ))}
        </div>
      )}
    </section>
  );
}
