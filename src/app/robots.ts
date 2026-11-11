import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";

// Crawling stays allowed even while the site is noindexed: search engines must be able
// to fetch the page to see its noindex tag. Blocking it here could leave the bare URL
// listed in search results.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: siteConfig.indexable ? `${siteConfig.url}/sitemap.xml` : undefined,
  };
}
