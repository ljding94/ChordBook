import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static files in `out/`, which Cloudflare Pages can publish as-is.
  output: "export",
  // The README opens 127.0.0.1. Dev assets are blocked unless that host is allowed.
  allowedDevOrigins: ["127.0.0.1"],
  images: { unoptimized: true },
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
