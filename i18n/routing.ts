import { defineRouting } from "next-intl/routing";
import { locales } from "@/content/site";

export const routing = defineRouting({
  locales,
  defaultLocale: "en",
  localePrefix: "always",
});
