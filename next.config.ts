import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep firebase-admin on the server only
  serverExternalPackages: ["firebase-admin"],
  // Keep the Next.js badge off the footer wordmark
  devIndicators: {
    position: "bottom-right",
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
