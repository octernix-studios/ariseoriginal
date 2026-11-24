"use client";

import { useState, type ReactNode } from "react";
import { getImages, type Product } from "@/data/products";
import { ImagePlaceholder } from "./ImagePlaceholder";
import { ProductGallery } from "./ProductGallery";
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
      {images.length > 0 ? (
        // Keyed by colour so a new colour starts from its first photo.
        <ProductGallery key={colour} images={images} />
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
