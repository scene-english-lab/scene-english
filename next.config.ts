import type { NextConfig } from "next";

// GitHub project sites are served from /<repo>/, while user sites
// (<user>.github.io) are served from the root. The Pages workflow sets
// BASE_PATH accordingly; local builds default to the root.
const basePath = process.env.BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  assetPrefix: basePath || undefined,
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
