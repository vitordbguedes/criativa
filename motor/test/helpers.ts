import type { AxisValues, Direction, Photo } from "../src/index.ts";
import { WordIndex } from "../src/index.ts";

export const flat: AxisValues = {
  light: 0.5,
  contrast: 0.5,
  temperature: 0.5,
  color: 0.5,
  air: 0.5,
  people: 0.5,
  motion: 0.5,
  distance: 0.5,
};

/** Foto de mentira: só o que o teste precisa muda. */
export function photo(id: string, axes: Partial<AxisValues> = {}, extra: Partial<Photo> = {}): Photo {
  const angle = [...id].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return {
    id,
    width: 1024,
    height: 683,
    axes: { ...flat, ...axes },
    palette: [{ hex: "#808080", share: 1 }],
    detail: { cols: 12, rows: 8, cells: new Array(96).fill(0.5) },
    embedding: [Math.cos(angle), Math.sin(angle)],
    ...extra,
  };
}

export function direction(change: Partial<Direction> = {}): Direction {
  return { targets: {}, subjects: [], avoid: [], noPeople: false, format: null, ...change };
}

/** Índice com as ligações escritas à mão: { palavra: { posição: força } }. */
export function index(links: Record<string, Record<number, number>>, lang: "pt" | "en" = "pt"): WordIndex {
  const words = Object.fromEntries(
    Object.entries(links).map(([word, photos]) => [
      word,
      `z${Object.entries(photos)
        .map(([at, strength]) => Number(at).toString(36).padStart(2, "0") + Math.round(strength * 35).toString(36))
        .join("")}`,
    ]),
  );
  return new WordIndex({ lang, photos: 100, words, spelling: {} });
}
