import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";

// Pages stay crawlable even when noindexed: search engines must fetch a page to see its noindex
// tag (the cart, checkout and testimonials pages rely on this). Only the API is blocked.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: siteConfig.indexable ? `${siteConfig.url}/sitemap.xml` : undefined,
  };
}
