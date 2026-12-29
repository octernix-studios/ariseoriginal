import Link from "next/link";
import { getDiscountPercent, getSaleProducts } from "@/data/products";

/**
 * Sale strip at the top of the sticky header, on every page. The text follows the catalog's
 * `compareAtPrice`s, and SiteHeader hides it when nothing is on sale.
 */
export function SaleBanner() {
  const discounts = getSaleProducts().map(getDiscountPercent);
  const top = Math.max(...discounts);
  const upTo = discounts.some((d) => d !== top) ? "Up to " : "";

  return (
    <Link href="/shop" className="type-ui flex h-(--sale-banner) items-center justify-center gap-2 bg-foreground px-4 text-inverse">
      <strong>
        {upTo}
        {top}% off
      </strong>
      <span>Limited time offer</span>
      <span className="underline underline-offset-4">Shop now</span>
    </Link>
  );
}
