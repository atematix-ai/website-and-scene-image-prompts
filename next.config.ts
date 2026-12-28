import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// NAWWA_EXPORT=1 builds a static copy (used for previews and GitHub Pages).
// The normal build runs on a server so the proxy can pick the visitor's
// language. NAWWA_BASE_PATH serves the static copy from a folder, such as
// "/website-and-scene-image-prompts" on GitHub Pages (see lib/base.ts).
const isExport = process.env.NAWWA_EXPORT === "1";
const basePath = isExport ? (process.env.NAWWA_BASE_PATH ?? "").replace(/\/$/, "") : "";

const nextConfig: NextConfig = {
  ...(isExport ? { output: "export" as const, trailingSlash: true } : {}),
  ...(basePath ? { basePath } : {}),
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default createNextIntlPlugin("./i18n/request.ts")(nextConfig);
