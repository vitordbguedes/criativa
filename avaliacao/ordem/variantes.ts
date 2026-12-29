import { type Direction, fold, type Lang, type Photo, rank, readBrief, tokenize } from "@criativa/motor";
import { alts, catalog, wordsOf } from "../dados.ts";
import { GOLD, type Gold } from "../leitura/medir.ts";

export const TOP = 6;
/** Dois briefings de prova por idioma, os primeiros da lista: nenhum foi escolhido pelo resultado. */
export const BRIEFS: Gold[] = (["pt", "en", "es", "it", "fr"] as Lang[]).flatMap((lang) =>
  GOLD.filter((gold) => gold.split === "test" && gold.lang === lang).slice(0, 2),
);

/** Sorteio com semente, para a avaliação dar o mesmo resultado sempre. */
export function random(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: T[], seed: number): T[] {
  const next = random(seed);
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [list[i], list[j]] = [list[j] as T, list[i] as T];
  }
  return list;
}

/** As fotos do sorteio, que servem de piso para a comparação. */
export function drawnFor(id: string): string[] {
  const at = BRIEFS.findIndex((gold) => gold.id === id);
  return shuffle(
    catalog().map((photo) => photo.id),
    1000 + at,
  ).slice(0, TOP);
}

export type Variant = "full" | "noVeto" | "subject" | "mood" | "words";

/** As seis primeiras de cada variante. Todas usam a mesma leitura e o mesmo acervo. */
export function firstOf(gold: Gold): Record<Variant, string[]> {
  const words = wordsOf(gold.lang);
  const photos = catalog();
  const { direction } = readBrief(gold.text, gold.lang, words);
  const by = (change: Partial<Direction>) =>
    rank(photos, { ...direction, ...change }, words, { size: TOP }).picks.map(({ photo }) => photo.id);
  return {
    full: by({}),
    noVeto: by({ avoid: [], noPeople: false }),
    subject: by({ targets: {}, format: null }),
    mood: by({ subjects: [], format: null }),
    words: byDescription(gold),
  };

  /** Sem índice e sem eixos: conta quantas palavras do briefing aparecem na descrição da foto. */
  function byDescription({ text, lang }: Gold): string[] {
    const asked = new Set(tokenize(text).flatMap(({ text: word }) => (word.length > 3 ? [word] : [])));
    const score = (photo: Photo) =>
      new Set(
        tokenize(fold(alts(lang)[photo.id] ?? ""))
          .filter(({ text: word }) => asked.has(word))
          .map((t) => t.text),
      ).size;
    return photos
      .map((photo, at) => ({ id: photo.id, at, score: score(photo) }))
      .sort((a, b) => b.score - a.score || a.at - b.at)
      .slice(0, TOP)
      .map(({ id }) => id);
  }
}
