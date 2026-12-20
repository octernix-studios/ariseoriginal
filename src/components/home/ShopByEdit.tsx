"use client";

import { useState } from "react";
import { ProductCard } from "@/components/product/ProductCard";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { cn } from "@/lib/cn";
import { collectionList } from "@/data/collections";
import { products, type Model } from "@/data/products";

/** Products shown per edit: one row on desktop, two on phones. */
const LIMIT = 4;

/**
 * "For him / For her": a toggle over a few products styled on that model, and a button to the full
 * page. Not in the Figma design: it reuses the "Shop the latest" tabs and product grid.
 * The products are unisex, so both edits list the same styles; only the photos change.
 */
export function ShopByEdit() {
  const [active, setActive] = useState<Model>("women");
  const edit = collectionList.find((c) => c.model === active)!;
  // Only styles photographed on this model, so the row never shows a "Launching soon" tile.
  const shown = products.filter((p) => p.colours.some((c) => c.images.some((i) => i.model === active))).slice(0, LIMIT);

  // Same background as "Latest products" above, so a hairline at the top separates the two.
  return (
    <section id="shop-by-edit" aria-labelledby="edit-title" className="scroll-mt-14 pb-14 lg:scroll-mt-[4.25rem] lg:pb-15">
      <Container>
        {/* Inside the gutter, so the line spans the content width like the product grid. */}
        <div className="border-t border-line pt-14 lg:pt-15">
          <SectionHeader id="edit-title" eyebrow="Shop the edit" title="Styled for you" align="center" />

          {/* Two filter buttons over one list, styled like the "Shop the latest" tabs. */}
          <ul className="mx-auto mt-6 flex w-max border-b border-line lg:mt-8">
            {collectionList.map((c) => (
              <li key={c.model}>
                <button
                  type="button"
                  aria-pressed={active === c.model}
                  onClick={() => setActive(c.model)}
                  className={cn(
                    "type-tab -mb-px border-b-[3px] px-5 pb-4 transition-colors lg:min-w-[8.4375rem]",
                    active === c.model ? "border-foreground text-foreground" : "border-transparent text-muted hover:text-foreground",
                  )}
                >
                  {c.label}
                </button>
              </li>
            ))}
          </ul>

          <ul key={active} className="mt-8 grid motion-safe:animate-fade-in grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:mt-10 lg:grid-cols-4 lg:gap-y-5">
            {shown.map((p) => (
              <li key={p.id}>
                <ProductCard product={p} model={active} />
              </li>
            ))}
          </ul>

          <div className="mt-10 text-center">
            <ButtonLink href={edit.href}>{edit.cta}</ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
