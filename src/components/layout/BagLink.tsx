"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { useCart } from "@/lib/cart";

/** Header bag link with a live item count. */
export function BagLink() {
  const count = useCart().reduce((n, l) => n + l.qty, 0);

  return (
    <Link
      href="/cart"
      aria-label={count ? `Bag, ${count} ${count === 1 ? "item" : "items"}` : "Bag"}
      className="relative -mr-2 flex items-center gap-2 p-2 hover:text-muted lg:m-0 lg:p-0"
    >
      <Icon name="bag" />
      <span className="hidden lg:inline">Bag</span>
      {count > 0 && (
        <span
          aria-hidden
          className="type-caption absolute top-0.5 right-0 grid min-w-4 place-items-center rounded-full bg-foreground px-1 text-inverse lg:static lg:min-w-5 lg:py-0.5"
        >
          {count}
        </span>
      )}
    </Link>
  );
}
