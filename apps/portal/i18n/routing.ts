import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "am"],
  defaultLocale: "am",
  localePrefix: "always",
  // Members get the SACCO's language (Amharic by default), not the browser's; they can switch.
  localeDetection: false,
});

export type AppLocale = (typeof routing.locales)[number];
