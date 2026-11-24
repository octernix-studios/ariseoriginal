"use client";

import Image from "next/image";
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { hero } from "@/data/home";

type HeroSlide = (typeof hero.slides)[number];

const SLIDE_MS = 6000;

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
 * The background and model stay still; the wordmark has its own cursor effect (GlitchWordmark).
 * - Slideshow: cross-fades every 6s when there's more than one slide (paused on hover).
 */
export function HeroStage({ slides, wordmark, children, className }: HeroStageProps) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const many = slides.length > 1;

  useEffect(() => {
    if (!many || paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setActive((i) => (i + 1) % slides.length), SLIDE_MS);
    return () => clearInterval(id);
  }, [many, paused, slides.length]);

  return (
    <section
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

      <div className="absolute inset-x-0 top-0 -z-20">
        {wordmark}
      </div>

      {/* The model fills the hero's height and stays centred, so the head is never cropped. */}
      <div className="pointer-events-none absolute inset-0 -z-10">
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
