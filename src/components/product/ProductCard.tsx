import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { siteConfig } from "@/lib/site";
import { getCardImages, getDiscountPercent, isOnSale, type Model, type Product } from "@/data/products";
import { ImagePlaceholder } from "./ImagePlaceholder";
import { Price } from "./Price";

/** One badge per card: "Coming soon" while checkout is off, else discount, then New, then Best seller. */
function getBadge(p: Product) {
  if (!siteConfig.checkoutEnabled) return { label: "Coming soon", tone: "dark" as const };
  if (isOnSale(p)) return { label: `${getDiscountPercent(p)}% off`, tone: "accent" as const };
  if (p.tags?.includes("new")) return { label: "New", tone: "dark" as const };
  if (p.tags?.includes("bestseller")) return { label: "Best seller", tone: "dark" as const };
  return null;
}

/** Both photos share the zoom (hover-zoom in globals.css), so the cross-fade stays aligned. */
const imageClass = "hover-zoom object-cover";

/** Image `sizes` for the 2-up (phone) → 4-up (desktop) grids and rails. */
export const PRODUCT_IMAGE_SIZES = "(min-width: 1024px) 25vw, (min-width: 640px) 45vw, 72vw";

type ProductCardProps = {
  product: Product;
  /** "sale" swaps the colour swatches for the flash-sale progress bar. */
  variant?: "default" | "sale";
  /** Lead with the photo on this model (For him / For her) and open the product page on that edit. */
  model?: Model;
};

export function ProductCard({ product, variant = "default", model }: ProductCardProps) {
  const href = `/shop/${product.slug}${model ? `?for=${model}` : ""}`;
  const [main, hover] = getCardImages(product, model);
  const badge = getBadge(product);

  return (
    <article className="group relative">
      <div className="skeleton relative aspect-[63/78] overflow-hidden transition-opacity duration-(--dur-fast) [@media(hover:none)]:active:opacity-80">
        {main ? (
          <Image src={main.src} alt={main.alt} fill sizes={PRODUCT_IMAGE_SIZES} className={imageClass} />
        ) : (
          <ImagePlaceholder name={product.name} />
        )}
        {/* Second photo cross-fades in on hover, on devices that can hover. */}
        {hover && (
          <Image
            src={hover.src}
            alt=""
            fill
            sizes={PRODUCT_IMAGE_SIZES}
            className={`${imageClass} opacity-0 [@media(hover:hover)]:group-hover:opacity-100 group-has-focus-visible:opacity-100`}
          />
        )}
        {badge && (
          <Badge tone={badge.tone} className="absolute left-2.5 top-2.5">
            {badge.label}
          </Badge>
        )}
        {/* Hover reveal on desktop. It opens the product page, where the size is picked. */}
        <Link
          href={href}
          tabIndex={-1}
          aria-hidden
          className="type-button absolute inset-x-1.5 bottom-1.5 z-10 hidden h-12 translate-y-2 items-center justify-between bg-surface px-5 opacity-0 transition duration-(--dur-base) ease-(--ease-out) lg:flex lg:group-hover:translate-y-0 lg:group-hover:opacity-100"
        >
          {siteConfig.checkoutEnabled ? "Quick add" : "View product"}
          <Icon name={siteConfig.checkoutEnabled ? "plus" : "arrowRight"} />
        </Link>
      </div>

      <h3 className="type-title mt-4">
        {/* Stretched link: the whole card is clickable. */}
        <Link href={href} className="after:absolute after:inset-0">
          {product.name}
        </Link>
      </h3>
      <Price product={product} className="mt-1" />

      {variant === "sale" && product.claimedPercent !== undefined ? (
        <div className="mt-3">
          <div
            role="progressbar"
            aria-label="Sale stock claimed"
            aria-valuenow={product.claimedPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-[3px] bg-line"
          >
            <div className="h-full bg-foreground" style={{ width: `${product.claimedPercent}%` }} />
          </div>
          <p className="type-progress mt-2.5 text-muted">{product.claimedPercent}% claimed</p>
        </div>
      ) : (
        <p className="mt-2.5 flex items-center gap-2">
          <span className="flex gap-1.5" aria-hidden>
            {product.colours.map((c) => (
              <span
                key={c.name}
                title={c.name}
                className="size-3.5 rounded-full ring-1 ring-foreground/10 ring-inset"
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </span>
          <span className="type-caption text-subtle">
            {product.colours.length} {product.colours.length === 1 ? "colour" : "colours"}
            <span className="sr-only">: {product.colours.map((c) => c.name).join(", ")}</span>
          </span>
        </p>
      )}
    </article>
  );
}
