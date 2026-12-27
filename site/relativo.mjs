import { readdir, readFile, writeFile } from "node:fs/promises";

/**
 * Troca os caminhos absolutos do build por relativos. O mesmo pacote roda em
 * /criativa/, dentro do portfólio ou aberto de uma pasta qualquer. Dá para
 * fazer com uma troca simples porque todas as páginas ficam na raiz.
 */
export default function relativo() {
  return {
    name: "relativo",
    hooks: {
      "astro:build:done": async ({ dir }) => {
        for (const name of await readdir(dir, { recursive: true })) {
          const inside = name.startsWith("arquivos/");
          if (!/\.(html|css|js)$/.test(name)) continue;
          const url = new URL(name, dir);
          const text = await readFile(url, "utf8");
          const changed = text.replaceAll(/(["'(=])\/arquivos\//g, inside ? "$1./" : "$1./arquivos/");
          if (changed !== text) await writeFile(url, changed);
        }
      },
    },
  };
}
