import { type Lang, type PackedPhoto, unpack, type WordFile, WordIndex } from "@criativa/motor";
import { dataUrl } from "./assets.ts";
import type { Catalog } from "./view.ts";

export function toCatalog(lang: Lang, packed: PackedPhoto[], alt: Record<string, string>, words: WordFile): Catalog {
  const photos = packed.map(unpack);
  return { lang, photos, byId: new Map(photos.map((photo) => [photo.id, photo])), words: new WordIndex(words), alt };
}

export async function loadCatalog(lang: Lang): Promise<Catalog> {
  const [photos, alt, words] = await Promise.all([
    json<PackedPhoto[]>("acervo"),
    json<Record<string, string>>(`fotos.${lang}`),
    json<WordFile>(`palavras.${lang}`),
  ]);
  return toCatalog(lang, photos, alt, words);
}

async function json<T>(name: string): Promise<T> {
  const response = await fetch(dataUrl(name));
  if (!response.ok) throw new Error(`${name}: ${response.status}`);
  return response.json();
}
