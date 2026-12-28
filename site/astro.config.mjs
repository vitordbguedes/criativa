import react from "@astrojs/react";
import { defineConfig } from "astro/config";
import relativo from "./relativo.mjs";

/**
 * Endereço público do site. Para outro lugar, por exemplo dentro do portfólio:
 *   SITE_URL=https://vitordbguedes.github.io SITE_BASE=/vitor-guedes-portfolio/p/criativa/ npm run build
 */
const site = process.env.SITE_URL || "https://vitordbguedes.github.io";
const base = `/${(process.env.SITE_BASE || "/criativa/").replace(/^\/+|\/+$/g, "")}/`.replace(/^\/\/$/, "/");

export default defineConfig({
  site,
  base,
  integrations: [react(), relativo(base)],
  build: { assets: "arquivos", format: "file" },
});
