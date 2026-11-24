"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { getImages, type Product } from "@/data/products";
import { ImagePlaceholder } from "./ImagePlaceholder";
import { ProductPurchase } from "./ProductPurchase";

type ProductViewProps = {
  product: Product;
  /** Server-rendered blocks above (badge, name, price) and below (shipping, details) the pickers. */
  info: ReactNode;
  details: ReactNode;
};

/** Gallery + purchase panel. Picking a colour swaps the gallery to that colour's photos. */
export function ProductView({ product, info, details }: ProductViewProps) {
  const firstInStock = product.colours.find((c) => product.sizes.some((s) => (c.stock[s] ?? 0) > 0));
  const [colour, setColour] = useState(firstInStock?.name ?? product.colours[0].name);
  const images = getImages(product, colour);

  return (
    <div className="mt-4 grid gap-8 lg:mt-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-15">
      {/* Gallery: swipe on phones, stacked on desktop. Keyed by colour so a new colour starts at its first photo. */}
      {images.length > 0 ? (
        <ul
          key={colour}
          className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-2 lg:gap-3 lg:overflow-visible"
        >
          {images.map((img, i) => (
            <li
              key={img.src}
              className={cn(
                "skeleton relative aspect-[63/78] shrink-0 basis-[88%] snap-start overflow-hidden motion-safe:animate-fade-in sm:basis-full",
                (images.length === 1 || i === 0) && "lg:col-span-2",
              )}
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                sizes={i === 0 ? "(min-width: 1024px) 55vw, 90vw" : "(min-width: 1024px) 28vw, 90vw"}
                loading={i === 0 ? "eager" : undefined}
                fetchPriority={i === 0 ? "high" : undefined}
                className="object-cover"
              />
            </li>
          ))}
        </ul>
      ) : (
        <div className="relative aspect-[63/78]">
          <ImagePlaceholder name={product.name} />
        </div>
      )}

      <div className="lg:sticky lg:top-24 lg:self-start">
        {info}
        <div className="mt-8">
          <ProductPurchase product={product} colour={colour} onColourChange={setColour} />
        </div>
        {details}
      </div>
    </div>
  );
}
