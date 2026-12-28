import { readdir, readFile, writeFile } from "node:fs/promises";

/**
 * Troca os caminhos absolutos dos arquivos do build por relativos. O mesmo
 * pacote roda no endereço configurado, dentro do portfólio ou aberto de uma
 * pasta qualquer. Dá para fazer com uma troca simples porque todas as páginas
 * ficam na raiz.
 */
export default function relativo(base = "/") {
  const escaped = `${base}arquivos/`.replaceAll(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`(["'(=])${escaped}`, "g");
  return {
    name: "relativo",
    hooks: {
      "astro:build:done": async ({ dir }) => {
        for (const name of await readdir(dir, { recursive: true })) {
          const inside = name.startsWith("arquivos/");
          if (!/\.(html|css|js)$/.test(name)) continue;
          const url = new URL(name, dir);
          const text = await readFile(url, "utf8");
          const changed = text.replaceAll(pattern, inside ? "$1./" : "$1./arquivos/");
          if (changed !== text) await writeFile(url, changed);
        }
      },
    },
  };
}
