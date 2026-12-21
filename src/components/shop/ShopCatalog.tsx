"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ProductCard } from "@/components/product/ProductCard";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import {
  availabilities,
  availabilityLabels,
  categoryLabels,
  getAvailability,
  occasionLabels,
  occasions,
  products,
  type Availability,
  type Category,
  type Occasion,
} from "@/data/products";
import { SizeChart } from "./SizeChart";

type Props = { categories: Category[] };

/** Active filters. Each one is a URL param, so every filtered view can be shared. */
type Filters = { category?: Category; occasion?: Occasion; availability?: Availability };

const pick = <T extends string>(list: readonly T[], value: string | null) => list.find((v) => v === value);

/** /shop URL for the current filters with one changed (undefined clears it). */
function shopHref(filters: Filters, change: Partial<Filters>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...filters, ...change })) if (value) params.set(key, value);
  const query = params.toString();
  return query ? `/shop?${query}` : "/shop";
}

// Only offer options that match at least one product.
const occasionOptions = occasions.filter((o) => products.some((p) => p.occasions.includes(o)));
const availabilityOptions = availabilities.filter((a) => products.some((p) => getAvailability(p) === a));

/** Reads the filters from the URL. Render inside <Suspense> with <CatalogView filters={{}}> as the fallback. */
export function ShopCatalog({ categories }: Props) {
  const params = useSearchParams();
  const filters: Filters = {
    category: pick(categories, params.get("category")),
    occasion: pick(occasionOptions, params.get("occasion")),
    availability: pick(availabilityOptions, params.get("availability")),
  };
  return <CatalogView filters={filters} categories={categories} />;
}

/** Category tabs, occasion and availability filters and the size chart, over the product grid. */
export function CatalogView({ filters, categories }: Props & { filters: Filters }) {
  const { category, occasion, availability } = filters;
  const visible = products.filter(
    (p) =>
      (!category || p.category === category) &&
      (!occasion || p.occasions.includes(occasion)) &&
      (!availability || getAvailability(p) === availability),
  );
  const tabs: [Category | undefined, string][] = [
    [undefined, "All"],
    ...categories.map((c): [Category, string] => [c, categoryLabels[c]]),
  ];

  return (
    <>
      <nav aria-label="Categories" className="no-scrollbar overflow-x-auto">
        <ul className="flex w-max border-b border-line">
          {tabs.map(([value, label]) => (
            <li key={label}>
              <Link
                href={shopHref(filters, { category: value })}
                scroll={false}
                aria-current={category === value ? "page" : undefined}
                className={cn(
                  "type-tab -mb-px block border-b-[3px] px-5 pb-4 transition-colors first:pl-0 lg:min-w-[8.4375rem] lg:first:pl-5",
                  category === value ? "border-foreground text-foreground" : "border-transparent text-muted hover:text-foreground",
                )}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-6 flex flex-wrap items-end gap-x-4 gap-y-4">
        <FilterSelect
          label="Occasion"
          allLabel="All occasions"
          value={occasion}
          options={occasionOptions.map((o) => [o, occasionLabels[o]])}
          hrefFor={(o) => shopHref(filters, { occasion: o })}
        />
        <FilterSelect
          label="Availability"
          allLabel="Any"
          value={availability}
          options={availabilityOptions.map((a) => [a, availabilityLabels[a]])}
          hrefFor={(a) => shopHref(filters, { availability: a })}
        />
        <SizeChart className="ml-auto mb-1" />
      </div>

      <p className="type-caption mt-6 text-muted" aria-live="polite">
        {visible.length} {visible.length === 1 ? "style" : "styles"}
      </p>

      {visible.length > 0 ? (
        <ul
          key={`${category}-${occasion}-${availability}`}
          className="mt-4 grid motion-safe:animate-fade-in grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4 lg:gap-y-10"
        >
          {visible.map((p) => (
            <li key={p.id}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-4 border-t border-line pt-8">
          <p className="type-body">No styles match these filters.</p>
          <Link href="/shop" scroll={false} className="type-button mt-4 inline-block border-b border-current pb-2 hover:opacity-70">
            Clear filters
          </Link>
        </div>
      )}
    </>
  );
}

type FilterSelectProps<T extends string> = {
  label: string;
  allLabel: string;
  value?: T;
  options: [T, string][];
  hrefFor: (value?: T) => string;
};

/** Labelled native select (best on phones) that navigates to the filtered URL. */
function FilterSelect<T extends string>({ label, allLabel, value, options, hrefFor }: FilterSelectProps<T>) {
  const router = useRouter();
  const id = `filter-${label.toLowerCase()}`;

  return (
    <div>
      <label htmlFor={id} className="type-eyebrow block text-muted">
        {label}
      </label>
      <div className="relative mt-2">
        <select
          id={id}
          value={value ?? ""}
          onChange={(e) => router.push(hrefFor((e.target.value || undefined) as T | undefined), { scroll: false })}
          className="type-ui h-11 appearance-none border border-line bg-surface pl-4 pr-10 text-foreground outline-none transition-colors hover:border-foreground focus:border-foreground"
        >
          <option value="">{allLabel}</option>
          {options.map(([v, text]) => (
            <option key={v} value={v}>
              {text}
            </option>
          ))}
        </select>
        <Icon name="chevronDown" className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2" />
      </div>
    </div>
  );
}
