"use client";

import Link from "next/link";
import { useState } from "react";
import { buttonClass } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { cart } from "@/lib/cart";
import { cn } from "@/lib/cn";
import { siteConfig } from "@/lib/site";
import { getStock, hasPrice, type Product, type Size } from "@/data/products";

const LOW_STOCK = 3;
const optionClass =
  "type-ui flex h-12 cursor-pointer items-center justify-center border border-line bg-surface transition-colors hover:border-foreground has-checked:border-foreground has-checked:bg-foreground has-checked:text-inverse has-disabled:cursor-not-allowed has-disabled:text-subtle has-disabled:line-through has-disabled:hover:border-line has-focus-visible:outline-2 has-focus-visible:outline-offset-2";

type ProductPurchaseProps = {
  product: Product;
  /** The colour is owned by the parent so the gallery can follow it. */
  colour: string;
  onColourChange: (name: string) => void;
};

/**
 * Colour and size pickers plus the buy button: "Add to bag" when checkout is on and the
 * product has a price, a disabled "Coming soon" otherwise.
 */
export function ProductPurchase({ product, colour, onColourChange }: ProductPurchaseProps) {
  const [size, setSize] = useState<Size | null>(null);
  const [status, setStatus] = useState<"idle" | "added" | "needSize">("idle");

  const stock = size ? getStock(product, colour, size) : 0;
  const soldOut = !product.colours.some((c) => product.sizes.some((s) => (c.stock[s] ?? 0) > 0));
  const canBuy = siteConfig.checkoutEnabled && hasPrice(product);

  const pickColour = (name: string) => {
    onColourChange(name);
    setStatus("idle");
    // Keep the size only if it's still available in the new colour.
    if (size && getStock(product, name, size) === 0) setSize(null);
  };

  const addToBag = () => {
    if (!size) return setStatus("needSize");
    cart.add({ productId: product.id, colour, size, qty: 1 });
    setStatus("added");
  };

  return (
    <div className="space-y-8">
      <fieldset>
        <legend className="type-eyebrow text-muted">
          Colour: <span className="text-foreground">{colour}</span>
        </legend>
        <div className="mt-3 flex flex-wrap gap-3">
          {product.colours.map((c) => (
            <label
              key={c.name}
              title={c.name}
              className="grid size-10 cursor-pointer place-items-center rounded-full ring-1 ring-line transition-shadow has-checked:ring-2 has-checked:ring-foreground has-checked:ring-offset-2 has-checked:ring-offset-background has-focus-visible:outline-2 has-focus-visible:outline-offset-4"
            >
              <input
                type="radio"
                name="colour"
                value={c.name}
                checked={colour === c.name}
                onChange={() => pickColour(c.name)}
                className="sr-only"
              />
              <span className="size-8 rounded-full ring-1 ring-foreground/10 ring-inset" style={{ backgroundColor: c.hex }} />
              <span className="sr-only">{c.name}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset aria-describedby="size-hint">
        <div className="flex items-baseline justify-between">
          <legend className="type-eyebrow text-muted">
            Size{size && <>: <span className="text-foreground">{size}</span></>}
          </legend>
          <Link href="/faq#size-guide" className="type-caption text-muted underline underline-offset-4 hover:text-foreground">
            Size guide
          </Link>
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
          {product.sizes.map((s) => {
            const out = getStock(product, colour, s) === 0;
            return (
              <label key={s} className={optionClass}>
                <input
                  type="radio"
                  name="size"
                  value={s}
                  checked={size === s}
                  disabled={out}
                  onChange={() => {
                    setSize(s);
                    setStatus("idle");
                  }}
                  className="sr-only"
                />
                {s}
                {out && <span className="sr-only"> (sold out)</span>}
              </label>
            );
          })}
        </div>
        <p id="size-hint" aria-live="polite" className={cn("type-caption mt-3", status === "needSize" ? "text-accent" : "text-muted")}>
          {status === "needSize"
            ? "Pick a size first."
            : size && stock <= LOW_STOCK
              ? `Only ${stock} left in ${colour}, size ${size}.`
              : "Crossed-out sizes are sold out in this colour."}
        </p>
      </fieldset>

      {soldOut ? (
        <p className={buttonClass("solid", "w-full cursor-not-allowed opacity-50")}>Sold out</p>
      ) : canBuy ? (
        <div>
          <button type="button" onClick={addToBag} className={buttonClass("solid", "w-full")}>
            Add to bag
            <Icon name="plus" />
          </button>
          <p aria-live="polite" className="type-small mt-3 min-h-5">
            {status === "added" && (
              <>
                Added to your bag.{" "}
                <Link href="/cart" className="font-semibold underline underline-offset-4">
                  View bag
                </Link>
              </>
            )}
          </p>
        </div>
      ) : (
        <div>
          <p aria-disabled className={buttonClass("solid", "w-full cursor-not-allowed opacity-60")}>
            Coming soon
          </p>
          <p className="type-small mt-3 text-muted">
            Online orders open soon. Follow{" "}
            <a href={siteConfig.social.instagram.url} target="_blank" rel="noopener noreferrer" className="text-foreground underline underline-offset-4">
              {siteConfig.social.instagram.handle}
            </a>{" "}
            to hear the moment it drops.
          </p>
        </div>
      )}
    </div>
  );
}
