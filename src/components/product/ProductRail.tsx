"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

type ProductRailProps = {
  /** Section heading block, rendered left of the arrows. */
  header: ReactNode;
  /** Accessible name for the scrolling list. */
  label: string;
  items: ReactNode[];
  /** Arrow button fill: pick the one that contrasts with the section background. */
  arrowTone?: "surface" | "background";
};

/**
 * Horizontal product row: swipe/scroll-snap on touch, arrow buttons from md up.
 * 4 cards fit on desktop; arrows disable themselves at either end.
 */
export function ProductRail({ header, label, items, arrowTone = "surface" }: ProductRailProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: true });

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const update = () =>
      setEdge({
        start: list.scrollLeft <= 1,
        end: list.scrollLeft + list.clientWidth >= list.scrollWidth - 1,
      });
    // ResizeObserver fires once on observe, which sets the initial state.
    const observer = new ResizeObserver(update);
    observer.observe(list);
    list.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      list.removeEventListener("scroll", update);
    };
  }, []);

  // Scroll one "page" of cards. CSS `scroll-smooth` handles easing (and respects reduced motion).
  const page = (dir: 1 | -1) => listRef.current?.scrollBy({ left: dir * listRef.current.clientWidth });

  const arrow = (dir: 1 | -1) => {
    const disabled = dir === 1 ? edge.end : edge.start;
    return (
      <button
        type="button"
        onClick={() => page(dir)}
        disabled={disabled}
        aria-label={dir === 1 ? "Next products" : "Previous products"}
        className={cn(
          "grid size-10 place-items-center transition-colors disabled:text-subtle",
          arrowTone === "surface" ? "bg-surface" : "bg-background",
        )}
      >
        <Icon name={dir === 1 ? "arrowRight" : "arrowLeft"} />
      </button>
    );
  };

  return (
    <>
      <div className="flex items-end justify-between gap-6">
        {header}
        <div className="hidden shrink-0 gap-2 md:flex">
          {arrow(-1)}
          {arrow(1)}
        </div>
      </div>
      {/* Bleeds to the screen edge on phones so the next card peeks in. */}
      <ul
        ref={listRef}
        aria-label={label}
        className="no-scrollbar -mx-4 mt-8 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 motion-safe:scroll-smooth sm:mx-0 sm:scroll-px-0 sm:gap-5 sm:px-0 lg:mt-10"
      >
        {items.map((item, i) => (
          <li
            key={i}
            className="shrink-0 basis-[72%] snap-start sm:basis-[calc((100%-1.25rem)/2)] lg:basis-[calc((100%-3.75rem)/4)]"
          >
            {item}
          </li>
        ))}
      </ul>
    </>
  );
}
