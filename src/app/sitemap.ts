import type { MetadataRoute } from "next";
import { collectionList } from "@/data/collections";
import { getAllImages, getLookbook, products } from "@/data/products";
import { siteConfig } from "@/lib/site";

type Page = { path: string; priority: number; changeFrequency: "daily" | "weekly" | "monthly" | "yearly"; images?: string[] };

const abs = (path: string) => new URL(path, siteConfig.url).href;

/**
 * Every public route belongs here. Left out on purpose: /cart and /checkout/* (private),
 * and /testimonials (placeholder quotes, see src/data/testimonials.ts).
 */
const pages: Page[] = [
  { path: "", priority: 1, changeFrequency: "weekly" },
  { path: "/shop", priority: 0.9, changeFrequency: "daily" },
  ...collectionList.map((c): Page => ({ path: c.href, priority: 0.9, changeFrequency: "weekly", images: getLookbook(c.model).map((s) => s.src) })),
  { path: "/about", priority: 0.6, changeFrequency: "monthly" },
  { path: "/gallery", priority: 0.6, changeFrequency: "monthly", images: getLookbook().map((s) => s.src) },
  { path: "/services", priority: 0.5, changeFrequency: "monthly" },
  { path: "/pricing", priority: 0.5, changeFrequency: "monthly" },
  { path: "/faq", priority: 0.5, changeFrequency: "monthly" },
  { path: "/contact", priority: 0.5, changeFrequency: "yearly" },
  { path: "/track-order", priority: 0.4, changeFrequency: "yearly" },
  { path: "/shipping-policy", priority: 0.3, changeFrequency: "yearly" },
  { path: "/refund-policy", priority: 0.3, changeFrequency: "yearly" },
  { path: "/privacy-policy", priority: 0.2, changeFrequency: "yearly" },
  { path: "/terms", priority: 0.2, changeFrequency: "yearly" },
  // Product photos go in the sitemap too, so they can appear in Google Images.
  ...products.map((p): Page => ({ path: `/shop/${p.slug}`, priority: 0.8, changeFrequency: "weekly", images: getAllImages(p).map((i) => i.src) })),
];

// No lastModified: a build-time date would make this route dynamic, and Google ignores dates it can't trust.
export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map(({ path, images, ...rest }) => ({
    url: `${siteConfig.url}${path}`,
    ...rest,
    ...(images?.length && { images: images.map(abs) }),
  }));
}
