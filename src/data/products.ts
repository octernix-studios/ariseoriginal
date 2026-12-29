/**
 * Static product catalog (Phase 1: no CMS, no database, up to 20 products).
 *
 * This file is the single source of truth for products AND prices.
 * The Razorpay create-order route must compute order amounts from here,
 * never from a price sent by the browser.
 *
 * To add a product: copy an entry, give it a unique `id` and `slug`, and put its
 * photos in `public/products/<folder>/<colour>/`. Catalog order is display order.
 *
 * Real products, prices, sizes and colours from the client (Dec 2026). Still to confirm: stock,
 * descriptions and hoodie fabric. Product and men's photos are the client's own shoot; the women's
 * photos are AI images. Still missing: black compression tops, and women in both compression tops.
 */

/** Display order everywhere (filter tabs, shop filters). */
export const categories = [
  "compression",
  "hoodies",
  "sweatshirts",
  "joggers",
  "tees",
] as const;

export type Category = (typeof categories)[number];

export const categoryLabels: Record<Category, string> = {
  compression: "Compression",
  sweatshirts: "Sweatshirts",
  joggers: "Joggers",
  hoodies: "Hoodies",
  tees: "Henleys",
};

/** Merchandising flags. They drive badges and the homepage "Best sellers" rail. */
export type ProductTag = "new" | "bestseller";

/** Size order here is the display order everywhere on the site. */
export const sizes = ["XS", "S", "M", "L", "XL", "XXL"] as const;

export type Size = (typeof sizes)[number];

/** What a product is worn for. Drives the "Shop by occasion" filter on /shop. */
export const occasions = ["training", "running", "everyday", "layering"] as const;

export type Occasion = (typeof occasions)[number];

// ⚠️ PLACEHOLDER: occasion names and which product fits which are ours; the client should confirm.
export const occasionLabels: Record<Occasion, string> = {
  training: "Gym & training",
  running: "Running & cardio",
  everyday: "Rest day & everyday",
  layering: "Layering",
};

/** Who wears the garment in a model photo. Drives the For him / For her pages. */
export type Model = "men" | "women";

export type ProductImage = {
  /** Path under /public, e.g. "/products/zip-hoodie/black/arise-zip-hoodie-black-product-front.webp". */
  src: string;
  /** Describe the photo for screen readers and SEO. */
  alt: string;
  /** Left out for product-only photos (no model). */
  model?: Model;
  view?: "front" | "side" | "back";
};

export type ProductColour = {
  /** Shown to customers, e.g. "Black". Must be unique within a product. */
  name: string;
  /** Swatch colour. */
  hex: string;
  /** Units in stock per size. A size missing here (or 0) is sold out in this colour. */
  stock: Partial<Record<Size, number>>;
  /** Photos of this colour, product-only shots first, then models. Empty until shot. */
  images: ProductImage[];
};

export type Product = {
  /** Stable internal id. Goes into Razorpay order notes; never change it once orders exist. */
  id: string;
  /** URL segment: /shop/<slug>. Lowercase, hyphenated, unique. */
  slug: string;
  name: string;
  category: Category;
  /**
   * Selling price in whole rupees (INR), GST inclusive. Leave it out until the price
   * is set: the site then shows "Price launching soon" and the product can't be bought.
   */
  price?: number;
  /**
   * Optional original price in rupees. When set, the product is on sale: the
   * price shows struck through. End a sale by removing this field.
   */
  compareAtPrice?: number;
  /** Share of sale stock already sold, 0–100. Must reflect real numbers; omit to hide the bar. */
  claimedPercent?: number;
  tags?: ProductTag[];
  description: string;
  /** Fabric and construction points, listed on the product page. */
  details?: string[];
  /** What it's worn for, in display order (at least one). */
  occasions: Occasion[];
  /** Sizes offered for this product, in display order. */
  sizes: Size[];
  colours: ProductColour[];
};

const sizesSL: Size[] = ["S", "M", "L"];

// PLACEHOLDER stock: checkout is off, so every size shows as available until real counts arrive.
const stock = { S: 10, M: 10, L: 10 };

type View = NonNullable<ProductImage["view"]>;
type ShotList = { men?: View[]; women?: View[] };

const frontBack: View[] = ["front", "back"];
const allViews: View[] = ["front", "side", "back"];

/** File name part per model. Women become "studio-women" once the studio photos replace the gym ones. */
const modelFile: Record<Model, string> = { men: "studio-men", women: "women" };

/**
 * The photos of one colour, in gallery order: the product on its own, then men, then women.
 * Files follow one SEO-friendly pattern:
 * `public/products/<slug>/<colour>/arise-<slug>-<colour>-<product|studio-men|women>-<front|side|back>.webp`.
 * Give a replaced photo a new name: browsers and the image cache keep the old one under the same name.
 */
function shots(slug: string, colour: string, alt: string, { men = allViews, women = frontBack }: ShotList = {}): ProductImage[] {
  const src = (who: string, view: View) => `/products/${slug}/${colour}/arise-${slug}-${colour}-${who}-${view}.webp`;
  const onModel = (model: Model, views: View[]) =>
    views.map((view) => ({
      src: src(modelFile[model], view),
      alt: `${alt}, worn by a ${model === "men" ? "male" : "female"} model, ${view} view`,
      model,
      view,
    }));
  return [
    ...frontBack.map((view) => ({ src: src("product", view), alt: `${alt}, ${view} view`, view })),
    ...onModel("men", men),
    ...onModel("women", women),
  ];
}

export const products: Product[] = [
  {
    id: "zip-hoodie",
    slug: "zip-hoodie",
    name: "Zip Hoodie",
    category: "hoodies",
    price: 1399,
    compareAtPrice: 2798,
    tags: ["new"],
    occasions: ["everyday", "layering"],
    description: "A full-zip hoodie with a relaxed fit and front pockets. Fabric details coming soon.",
    sizes: sizesSL,
    colours: [
      { name: "Black", hex: "#1a1a1a", stock, images: shots("zip-hoodie", "black", "ARISE full-zip hoodie in black") },
      { name: "Grey", hex: "#cfcdc8", stock, images: shots("zip-hoodie", "grey", "ARISE full-zip hoodie in heather grey") },
    ],
  },
  {
    id: "classic-hoodie",
    slug: "classic-hoodie",
    name: "Classic Hoodie",
    category: "hoodies",
    price: 1299,
    compareAtPrice: 2598,
    tags: ["new"],
    occasions: ["everyday", "layering"],
    description: "A pullover hoodie with a relaxed fit and a kangaroo pocket. Fabric details coming soon.",
    sizes: sizesSL,
    colours: [
      { name: "Black", hex: "#1a1a1a", stock, images: shots("classic-hoodie", "black", "ARISE pullover hoodie in black") },
    ],
  },
  // The old single "compression-top" page redirects to the compression category (next.config.ts).
  {
    id: "compression-half-sleeve",
    slug: "compression-half-sleeve",
    name: "Compression Half Sleeve",
    category: "compression",
    price: 799,
    compareAtPrice: 1598,
    occasions: ["training", "running"],
    description: "A half-sleeve, second-skin compression top in a breathable nylon-spandex mesh that moves with every rep.",
    details: ["N1 mesh fabric", "77% nylon, 23% spandex", "Flat-seam stitching"],
    sizes: sizesSL,
    colours: [
      // White first: black hasn't been photographed yet.
      { name: "White", hex: "#f4f4f2", stock, images: shots("compression-half-sleeve", "white", "ARISE half-sleeve compression top in white", { women: [] }) },
      { name: "Black", hex: "#1a1a1a", stock, images: [] },
    ],
  },
  {
    id: "compression-full-sleeve",
    slug: "compression-full-sleeve",
    name: "Compression Full Sleeve",
    category: "compression",
    price: 899,
    compareAtPrice: 1798,
    occasions: ["training", "running", "layering"],
    description: "A full-sleeve, second-skin compression top in a breathable nylon-spandex mesh that moves with every rep.",
    details: ["N1 mesh fabric", "77% nylon, 23% spandex", "Flat-seam stitching"],
    sizes: sizesSL,
    colours: [
      // White first: black hasn't been photographed yet.
      { name: "White", hex: "#f4f4f2", stock, images: shots("compression-full-sleeve", "white", "ARISE full-sleeve compression top in white", { women: [] }) },
      { name: "Black", hex: "#1a1a1a", stock, images: [] },
    ],
  },
  {
    id: "waffle-henley",
    slug: "waffle-henley",
    name: "Waffle Henley",
    category: "tees",
    price: 899,
    compareAtPrice: 1798,
    occasions: ["training", "everyday"],
    description: "A textured cotton waffle henley, bio-washed for a soft feel from the first wear.",
    details: ["Cotton waffle knit, 240 GSM", "Silicone finish", "Bio-washed"],
    sizes: sizesSL,
    colours: [
      { name: "Black", hex: "#1a1a1a", stock, images: shots("waffle-henley", "black", "ARISE waffle henley in black") },
      { name: "Acid Wash Grey", hex: "#7a7a76", stock, images: shots("waffle-henley", "acid-wash-grey", "ARISE waffle henley in acid wash grey") },
    ],
  },
  {
    id: "terry-joggers",
    slug: "terry-joggers",
    name: "Terry Joggers",
    category: "joggers",
    price: 899,
    compareAtPrice: 1798,
    occasions: ["training", "everyday"],
    description: "Heavyweight cotton terry joggers for training days and rest days.",
    details: ["280 GSM cotton terry", "100% cotton"],
    sizes: sizesSL,
    colours: [
      { name: "Black", hex: "#1a1a1a", stock, images: shots("terry-joggers", "black", "ARISE terry joggers in black") },
      { name: "Grey", hex: "#9a9a98", stock, images: shots("terry-joggers", "grey", "ARISE terry joggers in grey", { men: frontBack }) },
    ],
  },
];

// ---------------------------------------------------------------------------
// Lookups
// ---------------------------------------------------------------------------

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getProductById(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}

export function getProductsByCategory(category: Category): Product[] {
  return products.filter((p) => p.category === category);
}

export function getColour(product: Product, colourName: string): ProductColour | undefined {
  return product.colours.find((c) => c.name === colourName);
}

/** Units in stock for one colour + size. 0 if the combination doesn't exist. */
export function getStock(product: Product, colourName: string, size: Size): number {
  if (!product.sizes.includes(size)) return 0;
  return getColour(product, colourName)?.stock[size] ?? 0;
}

export function isInStock(product: Product): boolean {
  return product.colours.some((c) => product.sizes.some((s) => (c.stock[s] ?? 0) > 0));
}

/**
 * Stock status for the /shop "Availability" filter. "launching-soon" = no photos or price yet.
 * Separate from the checkout switch: while checkout is off every card still says "Coming soon".
 */
export const availabilities = ["in-stock", "sold-out", "launching-soon"] as const;

export type Availability = (typeof availabilities)[number];

export const availabilityLabels: Record<Availability, string> = {
  "in-stock": "In stock",
  "sold-out": "Sold out",
  "launching-soon": "Launching soon",
};

export function getAvailability(p: Product): Availability {
  if (!hasPrice(p) || getImages(p).length === 0) return "launching-soon";
  return isInStock(p) ? "in-stock" : "sold-out";
}

/** Products without a price yet show "Price launching soon" and can't be added to the bag. */
export const hasPrice = (p: Product): p is Product & { price: number } => p.price !== undefined;

export const isOnSale = (p: Product): p is Product & { price: number; compareAtPrice: number } =>
  hasPrice(p) && p.compareAtPrice !== undefined;

export const getSaleProducts = () => products.filter(isOnSale);

export const getProductsByTag = (tag: ProductTag) =>
  products.filter((p) => p.tags?.includes(tag));

/** Categories that currently have products, in `categories` order. */
export const getActiveCategories = () =>
  categories.filter((c) => products.some((p) => p.category === c));

/** Photos of one colour (empty if it hasn't been shot), or of the first colour that has any. */
export function getImages(product: Product, colourName?: string): ProductImage[] {
  if (colourName) return getColour(product, colourName)?.images ?? [];
  return product.colours.find((c) => c.images.length > 0)?.images ?? [];
}

/** Gallery photos for one edit: the product on its own first, then only that model. */
export const getGallery = (product: Product, colourName: string, model: Model): ProductImage[] =>
  getImages(product, colourName).filter((i) => !i.model || i.model === model);

/** Models this product was photographed on, in any colour. */
export const getModels = (product: Product): Model[] =>
  (["men", "women"] as const).filter((m) => product.colours.some((c) => c.images.some((i) => i.model === m)));

/**
 * Card photos [main, hover]. By default the product on its own, then worn; with a model
 * (For him / For her), worn on that model first, then the product.
 */
export function getCardImages(product: Product, model?: Model): ProductImage[] {
  const images = getImages(product);
  const flat = images.find((i) => !i.model);
  const worn = images.find((i) => i.model && (!model || i.model === model));
  return (model ? [worn, flat] : [flat, worn]).filter((i) => i !== undefined);
}

/**
 * Front-view photos of every colour, optionally on one model only, with where each one links.
 * Used by the Gallery and the For him / For her pages. Products without photos are skipped.
 */
export const getLookbook = (model?: Model) =>
  products.flatMap((p) =>
    p.colours.flatMap((c) =>
      c.images
        .filter((img) => img.view === "front" && (!model || img.model === model))
        .map((img) => ({ ...img, href: `/shop/${p.slug}`, caption: `${p.name} · ${c.name}` })),
    ),
  );

/** Every photo of the product, all colours (for SEO). */
export const getAllImages = (p: Product) => p.colours.flatMap((c) => c.images);

/** Whole-percent discount for a sale product, e.g. 30. */
export const getDiscountPercent = (p: Product & { price: number; compareAtPrice: number }) =>
  Math.round((1 - p.price / p.compareAtPrice) * 100);

// ---------------------------------------------------------------------------
// Money
// ---------------------------------------------------------------------------

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/** 1299 → "₹1,299" */
export function formatPrice(rupees: number): string {
  return inrFormatter.format(rupees);
}

/** Razorpay amounts are in paise. 1299 → 129900 */
export function toPaise(rupees: number): number {
  return Math.round(rupees * 100);
}

// ---------------------------------------------------------------------------
// Catalog checks: run when the module loads, so a bad edit fails the build
// instead of breaking checkout in production.
// ---------------------------------------------------------------------------

function validateCatalog(list: Product[]): void {
  const ids = new Set<string>();
  const slugs = new Set<string>();

  for (const p of list) {
    const where = `Product "${p.name}" (${p.id})`;

    if (ids.has(p.id)) throw new Error(`${where}: duplicate id`);
    if (slugs.has(p.slug)) throw new Error(`${where}: duplicate slug "${p.slug}"`);
    ids.add(p.id);
    slugs.add(p.slug);

    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug)) {
      throw new Error(`${where}: slug must be lowercase and hyphenated`);
    }
    if (p.price !== undefined && (!Number.isInteger(p.price) || p.price <= 0)) {
      throw new Error(`${where}: price must be a positive whole number of rupees`);
    }
    if (p.compareAtPrice !== undefined && (p.price === undefined || p.compareAtPrice <= p.price)) {
      throw new Error(`${where}: compareAtPrice must be higher than price`);
    }
    if (p.claimedPercent !== undefined) {
      if (p.compareAtPrice === undefined) throw new Error(`${where}: claimedPercent only applies to sale products`);
      if (!Number.isInteger(p.claimedPercent) || p.claimedPercent < 0 || p.claimedPercent > 100) {
        throw new Error(`${where}: claimedPercent must be a whole number from 0 to 100`);
      }
    }
    if (p.occasions.length === 0) throw new Error(`${where}: needs at least one occasion`);
    if (p.sizes.length === 0) throw new Error(`${where}: needs at least one size`);
    if (p.colours.length === 0) throw new Error(`${where}: needs at least one colour`);

    const colourNames = new Set<string>();
    for (const c of p.colours) {
      if (colourNames.has(c.name)) throw new Error(`${where}: duplicate colour "${c.name}"`);
      colourNames.add(c.name);

      for (const [size, qty] of Object.entries(c.stock)) {
        if (!p.sizes.includes(size as Size)) {
          throw new Error(`${where}: colour "${c.name}" has stock for size ${size}, which isn't offered`);
        }
        if (!Number.isInteger(qty) || qty < 0) {
          throw new Error(`${where}: colour "${c.name}" size ${size} stock must be a whole number ≥ 0`);
        }
      }
    }
  }

  if (list.length > 20) {
    throw new Error(`Catalog has ${list.length} products; the agreed Phase 1 limit is 20`);
  }
}

validateCatalog(products);
