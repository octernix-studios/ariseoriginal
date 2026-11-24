import { cn } from "@/lib/cn";
import { formatPrice, hasPrice, isOnSale, type Product } from "@/data/products";

/**
 * Product price. Sale items show the original struck through, then the sale price in the accent colour.
 * Products without a price yet read "Price launching soon".
 */
export function Price({ product, className }: { product: Product; className?: string }) {
  return (
    <p className={cn("type-price flex flex-wrap gap-x-1.5", className)}>
      {isOnSale(product) ? (
        <>
          <s className="text-subtle">
            <span className="sr-only">Original price </span>
            {formatPrice(product.compareAtPrice)}
          </s>
          <span className="text-accent">
            <span className="sr-only">Sale price </span>
            {formatPrice(product.price)}
          </span>
        </>
      ) : hasPrice(product) ? (
        <span className="text-muted">{formatPrice(product.price)}</span>
      ) : (
        <span className="text-muted">Price launching soon</span>
      )}
    </p>
  );
}
