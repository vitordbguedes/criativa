import { existsSync, readFileSync } from "node:fs";
import type { Lang, PackedPhoto, WordFile } from "@criativa/motor";
import { toCatalog } from "../studio/catalog.ts";
import type { Initial } from "../studio/Studio.tsx";
import { type Catalog, compute } from "../studio/view.ts";
import { examplesFor } from "./examples.ts";

const read = (name: string) => JSON.parse(readFileSync(`public/dados/${name}.json`, "utf8"));
const ready = new Map<Lang, Catalog>();

/** O acervo sai de `acervo/exportar.ts` e não fica no repositório enquanto não for exportado. */
export function hasCatalog(): boolean {
  return existsSync("public/dados/acervo.json");
}

export function catalogOf(lang: Lang): Catalog {
  let catalog = ready.get(lang);
  if (!catalog) {
    catalog = toCatalog(
      lang,
      read("acervo") as PackedPhoto[],
      read(`fotos.${lang}`) as Record<string, string>,
      read(`palavras.${lang}`) as WordFile,
    );
    ready.set(lang, catalog);
  }
  return catalog;
}

/** Primeira tela calculada na montagem do site: ela aparece pronta, antes de qualquer script. */
export function initialOf(lang: Lang): Initial {
  const [example] = examplesFor(lang);
  if (!example) throw new Error("Falta um exemplo");
  const catalog = catalogOf(lang);
  const view = compute(catalog, { brief: example.brief, format: example.format, marks: [], answers: [], manual: {} });
  const { subjects, avoid } = view.direction;
  const words = [...subjects, ...avoid].map(({ word }) => word);
  return { example, view, spelling: Object.fromEntries(words.map((word) => [word, catalog.words.spelling(word)])) };
}
