import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  // 75 for cards and thumbnails, 90 for the large product gallery photo (it zooms).
  images: { qualities: [75, 90] },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // No other site can show ours in a frame (stops click-stealing on checkout).
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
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
