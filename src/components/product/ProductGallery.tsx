"use client";

import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";
import { cn } from "@/lib/cn";
import type { ProductImage } from "@/data/products";

const ZOOM = 1.8;
const isDesktop = () => matchMedia("(min-width: 64rem)").matches;

/**
 * Product photos with thumbnails.
 * - Phones: swipe between photos; the thumbnail strip below follows and can be tapped.
 * - Desktop: thumbnails in a column on the left, one large photo that cross-fades on click
 *   and zooms toward the cursor on hover.
 * One set of <img> serves both layouts (no double downloads). Remount it with a `key`
 * to reset to the first photo, e.g. when the colour changes.
 */
export function ProductGallery({ images }: { images: ProductImage[] }) {
  const scroller = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);

  const show = (i: number) => {
    setActive(i);
    const el = scroller.current;
    // On phones the photos are a scroll strip, so bring the chosen one into view.
    if (el && !isDesktop()) el.scrollTo({ left: (el.children[i] as HTMLElement).offsetLeft - el.offsetLeft });
  };

  // Phones: keep the active thumbnail in sync with swiping.
  const onScroll = () => {
    const el = scroller.current;
    if (!el || isDesktop()) return;
    const items = Array.from(el.children) as HTMLElement[];
    const nearest = items.reduce(
      (best, item, i) => (Math.abs(item.offsetLeft - el.offsetLeft - el.scrollLeft) < Math.abs(items[best].offsetLeft - el.offsetLeft - el.scrollLeft) ? i : best),
      0,
    );
    if (nearest !== active) setActive(nearest);
  };

  // Desktop hover zoom: the photo scales up around the cursor and follows it.
  const zoom = (e: PointerEvent<HTMLLIElement>, on: boolean) => {
    if (e.pointerType !== "mouse" || !isDesktop()) return;
    const img = e.currentTarget.querySelector("img");
    if (!img) return;
    const r = e.currentTarget.getBoundingClientRect();
    img.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
    img.style.scale = on ? String(ZOOM) : "1";
  };

  return (
    <div className="lg:grid lg:grid-cols-[4.5rem_minmax(0,1fr)] lg:gap-3">
      <ul
        ref={scroller}
        onScroll={onScroll}
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 motion-safe:scroll-smooth sm:mx-0 sm:px-0 lg:col-start-2 lg:grid lg:overflow-visible lg:[grid-template-areas:'photo']"
      >
        {images.map((img, i) => (
          <li
            key={img.src}
            onPointerMove={(e) => zoom(e, true)}
            onPointerLeave={(e) => zoom(e, false)}
            aria-hidden={i !== active ? true : undefined}
            className={cn(
              "skeleton relative aspect-[63/78] shrink-0 basis-[88%] snap-start overflow-hidden sm:basis-full",
              "lg:cursor-zoom-in lg:transition-opacity lg:duration-500 lg:[grid-area:photo]",
              i === active ? "lg:opacity-100" : "lg:pointer-events-none lg:opacity-0",
            )}
          >
            <Image
              src={img.src}
              alt={img.alt}
              fill
              sizes="(min-width: 1024px) 50vw, 90vw"
              loading={i === 0 ? "eager" : undefined}
              fetchPriority={i === 0 ? "high" : undefined}
              quality={90}
              className="object-cover transition-[scale] duration-300 ease-out"
            />
          </li>
        ))}
      </ul>

      {images.length > 1 && (
        <ul aria-label="Product photos" className="no-scrollbar mt-3 flex gap-2 overflow-x-auto lg:col-start-1 lg:row-start-1 lg:mt-0 lg:flex-col lg:overflow-visible">
          {images.map((img, i) => (
            <li key={img.src} className="shrink-0">
              <button
                type="button"
                onClick={() => show(i)}
                onPointerEnter={(e) => e.pointerType === "mouse" && isDesktop() && setActive(i)}
                aria-label={`Show photo ${i + 1} of ${images.length}`}
                aria-current={i === active}
                className={cn(
                  "skeleton relative block aspect-[63/78] w-16 overflow-hidden ring-1 transition-[box-shadow,opacity] duration-200 lg:w-full",
                  i === active ? "ring-2 ring-foreground" : "ring-line opacity-70 hover:opacity-100",
                )}
              >
                <Image src={img.src} alt="" fill sizes="72px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
