/**
 * Static product catalog (Phase 1: no CMS, no database, up to 20 products).
 *
 * This file is the single source of truth for products AND prices.
 * The Razorpay create-order route must compute order amounts from here,
 * never from a price sent by the browser.
 *
 * To add a product: copy an entry, give it a unique `id` and `slug`,
 * and put its images in `public/products/<slug>/`.
 *
 * ⚠️ The three products below are PLACEHOLDERS for development.
 * Replace them with the client's real catalog before launch.
 */

export const categories = [
  "compression",
  "sweatshirts",
  "joggers",
  "hoodies",
  "tees",
] as const;

export type Category = (typeof categories)[number];

export const categoryLabels: Record<Category, string> = {
  compression: "Compression",
  sweatshirts: "Sweatshirts",
  joggers: "Joggers",
  hoodies: "Hoodies",
  tees: "Tees",
};

/** Size order here is the display order everywhere on the site. */
export const sizes = ["XS", "S", "M", "L", "XL", "XXL"] as const;

export type Size = (typeof sizes)[number];

export type ProductColour = {
  /** Shown to customers, e.g. "Jet Black". Must be unique within a product. */
  name: string;
  /** Swatch colour. */
  hex: string;
  /** Units in stock per size. A size missing here (or 0) is sold out in this colour. */
  stock: Partial<Record<Size, number>>;
};

export type ProductImage = {
  /** Path under /public, e.g. "/products/core-compression-tee/1.jpg". */
  src: string;
  /** Describe the photo for screen readers and SEO. */
  alt: string;
};

export type Product = {
  /** Stable internal id. Goes into Razorpay order notes; never change it once orders exist. */
  id: string;
  /** URL segment: /shop/<slug>. Lowercase, hyphenated, unique. */
  slug: string;
  name: string;
  category: Category;
  /** Selling price in whole rupees (INR), GST inclusive. */
  price: number;
  /** Optional original price in rupees, shown struck through when higher than `price`. */
  compareAtPrice?: number;
  description: string;
  /** Sizes offered for this product, in display order. */
  sizes: Size[];
  colours: ProductColour[];
  /** First image is the main/listing image. Empty until real photos arrive. */
  images: ProductImage[];
};

export const products: Product[] = [
  {
    id: "placeholder-001",
    slug: "placeholder-compression-tee",
    name: "Compression Tee (Placeholder)",
    category: "compression",
    price: 1299,
    compareAtPrice: 1599,
    description:
      "Placeholder product for development. Replace with the real product name, description, price and photos before launch.",
    sizes: ["S", "M", "L", "XL"],
    colours: [
      { name: "Black", hex: "#0a0a0a", stock: { S: 10, M: 15, L: 12, XL: 6 } },
      { name: "White", hex: "#f5f5f4", stock: { S: 4, M: 8, L: 0, XL: 3 } },
    ],
    images: [],
  },
  {
    id: "placeholder-002",
    slug: "placeholder-oversized-hoodie",
    name: "Oversized Hoodie (Placeholder)",
    category: "hoodies",
    price: 2499,
    description:
      "Placeholder product for development. Replace with the real product name, description, price and photos before launch.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colours: [
      { name: "Charcoal", hex: "#36454f", stock: { S: 5, M: 9, L: 9, XL: 4, XXL: 2 } },
    ],
    images: [],
  },
  {
    id: "placeholder-003",
    slug: "placeholder-tapered-joggers",
    name: "Tapered Joggers (Placeholder)",
    category: "joggers",
    price: 1899,
    description:
      "Placeholder product for development. Replace with the real product name, description, price and photos before launch.",
    sizes: ["S", "M", "L", "XL"],
    colours: [
      { name: "Black", hex: "#0a0a0a", stock: { S: 0, M: 7, L: 11, XL: 5 } },
      { name: "Olive", hex: "#556b2f", stock: { M: 3, L: 2 } },
    ],
    images: [],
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
    if (!Number.isInteger(p.price) || p.price <= 0) {
      throw new Error(`${where}: price must be a positive whole number of rupees`);
    }
    if (p.compareAtPrice !== undefined && p.compareAtPrice <= p.price) {
      throw new Error(`${where}: compareAtPrice must be higher than price`);
    }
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
