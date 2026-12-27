import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// NAWWA_EXPORT=1 builds a static copy (used for previews). The normal build
// runs on a server so the proxy can pick the visitor's language.
const isExport = process.env.NAWWA_EXPORT === "1";

const nextConfig: NextConfig = {
  ...(isExport ? { output: "export" as const, trailingSlash: true } : {}),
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
