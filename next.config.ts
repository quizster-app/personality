import type { NextConfig } from "next";

// Fully static site: `next build` emits HTML into `out/`, deployed to Cloudflare Pages.
// Cache Components and Partial Prefetching are not supported with static exports.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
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
