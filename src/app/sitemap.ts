import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";

// Add future routes (/shop, /about, …) here as they are built in Phase 2.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: siteConfig.url,
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
