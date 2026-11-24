"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ProductCard } from "@/components/product/ProductCard";
import { cn } from "@/lib/cn";
import { categoryLabels, products, type Category } from "@/data/products";

type Props = { categories: Category[] };
type Active = Category | "all";

/** Reads ?category= from the URL. Render inside <Suspense> with <CatalogView active="all"> as the fallback. */
export function ShopCatalog({ categories }: Props) {
  const requested = useSearchParams().get("category");
  const active = categories.find((c) => c === requested) ?? "all";
  return <CatalogView active={active} categories={categories} />;
}

/** Category filter (real links, so filtered views can be shared) over the product grid. */
export function CatalogView({ active, categories }: Props & { active: Active }) {
  const visible = active === "all" ? products : products.filter((p) => p.category === active);
  const filters: [Active, string, string][] = [
    ["all", "All", "/shop"],
    ...categories.map((c): [Active, string, string] => [c, categoryLabels[c], `/shop?category=${c}`]),
  ];

  return (
    <>
      <nav aria-label="Categories" className="no-scrollbar overflow-x-auto">
        <ul className="flex w-max border-b border-line">
          {filters.map(([value, label, href]) => (
            <li key={value}>
              <Link
                href={href}
                scroll={false}
                aria-current={active === value ? "page" : undefined}
                className={cn(
                  "type-tab -mb-px block border-b-[3px] px-5 pb-4 transition-colors first:pl-0 lg:min-w-[8.4375rem] lg:first:pl-5",
                  active === value ? "border-foreground text-foreground" : "border-transparent text-muted hover:text-foreground",
                )}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <p className="type-caption mt-6 text-muted" aria-live="polite">
        {visible.length} {visible.length === 1 ? "style" : "styles"}
      </p>

      <ul key={active} className="mt-4 grid motion-safe:animate-fade-in grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4 lg:gap-y-10">
        {visible.map((p) => (
          <li key={p.id}>
            <ProductCard product={p} />
          </li>
        ))}
      </ul>
    </>
  );
}
