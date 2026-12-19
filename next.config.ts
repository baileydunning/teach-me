import type { NextConfig } from "next";

/**
 * GitHub Pages serves static files from a subpath (/teach-me), so the Pages
 * workflow sets STATIC_EXPORT=true and PAGES_BASE_PATH. Locally neither is set,
 * and `npm run build && npm start` works as usual.
 */
const staticExport = process.env.STATIC_EXPORT === "true";
const basePath = process.env.PAGES_BASE_PATH || undefined;

const nextConfig: NextConfig = {
  // Static export cannot use Partial Prerendering, so these are server-only.
  ...(!staticExport && { cacheComponents: true, partialPrefetching: true }),
  ...(staticExport && {
    output: "export",
    basePath,
    // A static host has no image optimizer; the photos are already sized for the web.
    images: { unoptimized: true },
    trailingSlash: true,
  }),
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
