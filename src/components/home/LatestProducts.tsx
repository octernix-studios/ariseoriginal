"use client";

import { useState } from "react";
import { ProductCard } from "@/components/product/ProductCard";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { cn } from "@/lib/cn";
import { categoryLabels, type Category, type Product } from "@/data/products";

type LatestProductsProps = {
  products: Product[];
  /** Only categories that have products, so no tab is ever empty. */
  categories: Category[];
};

/** "Shop the latest": category filter tabs over a 2-up (phone) / 4-up (desktop) grid. */
export function LatestProducts({ products, categories }: LatestProductsProps) {
  const [active, setActive] = useState<Category | "all">("all");
  const visible = active === "all" ? products : products.filter((p) => p.category === active);
  const tabs = [["all", "All"], ...categories.map((c) => [c, categoryLabels[c]])] as [Category | "all", string][];

  return (
    <section aria-labelledby="latest-title" className="py-14 lg:py-15">
      <Container>
        <SectionHeader id="latest-title" eyebrow="New this week" title="Shop the latest" align="center" />

        {/* Filter buttons (not ARIA tabs): they filter one list rather than switch panels. Scrolls sideways on phones. */}
        <div className="no-scrollbar mt-6 overflow-x-auto lg:mt-8">
          <ul className="mx-auto flex w-max border-b border-line">
            {tabs.map(([value, label]) => (
              <li key={value}>
                <button
                  type="button"
                  aria-pressed={active === value}
                  onClick={() => setActive(value)}
                  className={cn(
                    "type-tab -mb-px border-b-[3px] px-5 pb-4 transition-colors lg:min-w-[8.4375rem]",
                    active === value ? "border-foreground text-foreground" : "border-transparent text-muted hover:text-foreground",
                  )}
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <ul key={active} className="mt-8 grid motion-safe:animate-fade-in grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:mt-10 lg:grid-cols-4 lg:gap-y-5">
          {visible.map((p) => (
            <li key={p.id}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>

        <div className="mt-10 text-center">
          <ButtonLink href="/shop">View all {products.length} styles</ButtonLink>
        </div>
      </Container>
    </section>
  );
}
