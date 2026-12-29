"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { collectionList } from "@/data/collections";
import { getGallery, getModels, type Model, type Product } from "@/data/products";
import { ImagePlaceholder } from "./ImagePlaceholder";
import { ProductGallery } from "./ProductGallery";
import { ProductPurchase } from "./ProductPurchase";

type ProductViewProps = {
  product: Product;
  /** Server-rendered blocks above (badge, name, price) and below (shipping, details) the pickers. */
  info: ReactNode;
  details: ReactNode;
};

/**
 * Gallery + purchase panel. `?for=women` (links from the For her page) opens on that edit.
 * The fallback is the same view on the default edit, so the page is still fully prerendered.
 */
export function ProductView(props: ProductViewProps) {
  return (
    <Suspense fallback={<View {...props} />}>
      <ViewFromUrl {...props} />
    </Suspense>
  );
}

function ViewFromUrl(props: ProductViewProps) {
  const edit = useSearchParams().get("for");
  const model = edit === "men" || edit === "women" ? edit : undefined;
  return <View key={model} {...props} initialModel={model} />;
}

/** Picking a colour or For him / For her swaps the gallery: product photos first, then that model. */
function View({ product, info, details, initialModel }: ProductViewProps & { initialModel?: Model }) {
  const firstInStock = product.colours.find((c) => product.sizes.some((s) => (c.stock[s] ?? 0) > 0));
  const [colour, setColour] = useState(firstInStock?.name ?? product.colours[0].name);
  const models = getModels(product);
  const [picked, setPicked] = useState<Model>(initialModel ?? "men");
  const model = models.includes(picked) ? picked : (models[0] ?? picked);
  const images = getGallery(product, colour, model);

  return (
    <div className="mt-4 grid gap-8 lg:mt-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-15">
      <div>
        {models.length > 1 && (
          <div role="group" aria-label="Show photos" className="mb-4 flex border-b border-line lg:mb-5">
            {collectionList.map((c) => (
              <button
                key={c.model}
                type="button"
                aria-pressed={model === c.model}
                onClick={() => setPicked(c.model)}
                className={cn(
                  "type-tab -mb-px flex-1 border-b-[3px] px-5 pb-3 transition-colors sm:flex-none lg:min-w-[8.4375rem]",
                  model === c.model ? "border-foreground text-foreground" : "border-transparent text-muted hover:text-foreground",
                )}
              >
                {c.label}
              </button>
            ))}
          </div>
        )}
        {images.length > 0 ? (
          // Keyed so a new colour or edit starts from its first photo.
          <ProductGallery key={`${colour}-${model}`} images={images} />
        ) : (
          <div className="relative aspect-[63/78]">
            <ImagePlaceholder name={product.name} />
          </div>
        )}
      </div>

      <div className="lg:sticky lg:top-32 lg:self-start">
        {info}
        <div className="mt-8">
          <ProductPurchase product={product} colour={colour} onColourChange={setColour} />
        </div>
        {details}
      </div>
    </div>
  );
}
