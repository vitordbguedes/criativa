import react from "@astrojs/react";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://vitordbguedes.github.io",
  base: "/criativa",
  trailingSlash: "always",
  integrations: [react()],
  i18n: {
    defaultLocale: "pt",
    locales: ["pt", "en", "es", "it", "fr"],
    routing: { prefixDefaultLocale: false },
  },
  build: { assets: "arquivos" },
});
