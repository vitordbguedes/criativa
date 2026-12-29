import { readFileSync } from "node:fs";
import { type CatalogPhoto, type Lang, unpack, WordIndex } from "@criativa/motor";

const read = (name: string) =>
  JSON.parse(readFileSync(new URL(`../site/public/dados/${name}.json`, import.meta.url), "utf8"));

const indexes = new Map<Lang, WordIndex>();

/** Os mesmos arquivos que o site carrega: a avaliação mede o que está no ar. */
export function wordsOf(lang: Lang): WordIndex {
  let index = indexes.get(lang);
  if (!index) {
    index = new WordIndex(read(`palavras.${lang}`));
    indexes.set(lang, index);
  }
  return index;
}

let photos: CatalogPhoto[] | null = null;

export function catalog(): CatalogPhoto[] {
  photos ??= read("acervo").map(unpack) as CatalogPhoto[];
  return photos;
}

const descriptions = new Map<Lang, Record<string, string>>();

export function alts(lang: Lang): Record<string, string> {
  let text = descriptions.get(lang);
  if (!text) {
    text = read(`fotos.${lang}`) as Record<string, string>;
    descriptions.set(lang, text);
  }
  return text;
}
