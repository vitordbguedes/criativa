import react from "@astrojs/react";
import { defineConfig } from "astro/config";
import relativo from "./relativo.mjs";

export default defineConfig({
  site: "https://vitordbguedes.github.io/criativa/",
  integrations: [react(), relativo()],
  build: { assets: "arquivos", format: "file" },
});
