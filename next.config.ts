import type { NextConfig } from "next";

// GitHub Pages static export mode:
//   GITHUB_PAGES=true NEXT_PUBLIC_BASE_PATH=/repo-name npm run build
// Produces ./out ready to be pushed to GitHub Pages.
const isGithubPages = process.env.GITHUB_PAGES === "true";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  ...(isGithubPages
    ? {
        output: "export" as const,
        trailingSlash: true,
        basePath,
        images: { unoptimized: true },
      }
    : {}),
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
