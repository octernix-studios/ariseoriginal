import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  // 75 for cards and thumbnails, 90 for the large product gallery photo (it zooms).
  images: { qualities: [75, 90] },
  async redirects() {
    return [
      // The single compression top became two products (half and full sleeve), Dec 2026.
      { source: "/shop/compression-top", destination: "/shop?category=compression", permanent: true },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
