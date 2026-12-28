import { type Axis, type CatalogPhoto, fold } from "@criativa/motor";
import type { Catalog } from "../studio/view.ts";

/** Eixos medidos nos pixels, onde a diferença entre fotos da mesma palavra aparece. */
const MEASURED: Axis[] = ["light", "contrast", "temperature", "color", "air"];
const POOL = 12;

export interface SameWord {
  word: string;
  photos: CatalogPhoto[];
  /** Eixo em que as quatro fotos mais se afastam. */
  axis: Axis;
}

/**
 * Quatro fotos que o índice liga à mesma palavra e que mais diferem entre si.
 * Sai da conta do acervo, sem foto escolhida à mão.
 */
export function sameWord(catalog: Catalog, word: string, size = 4): SameWord | null {
  const key = catalog.words.find(fold(word));
  if (!key) return null;
  const pool = [...catalog.words.photos(key)]
    .sort((a, b) => b[1] - a[1])
    .slice(0, POOL)
    .map(([at]) => catalog.photos[at])
    .filter((photo): photo is CatalogPhoto => photo !== undefined);
  if (pool.length < size) return null;
  const chosen = [pool[0] as CatalogPhoto];
  while (chosen.length < size) {
    let best = pool[0] as CatalogPhoto;
    let far = -1;
    for (const photo of pool) {
      if (chosen.includes(photo)) continue;
      const distance = Math.min(...chosen.map((other) => gap(photo, other)));
      if (distance > far) [best, far] = [photo, distance];
    }
    chosen.push(best);
  }
  const spread = (axis: Axis) => {
    const values = chosen.map((photo) => photo.axes[axis]);
    return Math.max(...values) - Math.min(...values);
  };
  const axis = MEASURED.reduce((a, b) => (spread(b) > spread(a) ? b : a));
  return { word, photos: [...chosen].sort((a, b) => a.axes[axis] - b.axes[axis]), axis };
}

function gap(a: CatalogPhoto, b: CatalogPhoto): number {
  return MEASURED.reduce((sum, axis) => sum + Math.abs(a.axes[axis] - b.axes[axis]), 0);
}
