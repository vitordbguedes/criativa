import type { Vocabulary } from "./reader.ts";
import type { Lang } from "./types.ts";

/**
 * Índice palavra → fotos, calculado uma vez pelo SigLIP 2 e guardado em texto.
 * O navegador só consulta: não há modelo rodando no site.
 *
 * Cada valor começa com um caractere que diz o quanto a palavra é visível
 * numa foto. Depois vêm grupos de três: dois para a posição da foto no acervo
 * e um para a força, todos em base 36.
 */
export interface WordFile {
  lang: Lang;
  photos: number;
  words: Record<string, string>;
  /** Forma escrita das palavras que perdem acento ou apóstrofo na chave. */
  spelling: Record<string, string>;
}

/** A partir daqui a palavra conta como assunto. Abaixo, só serve para evitar. */
const VISUAL = 12 / 35;

/** Finais trocados quando a forma exata não está no índice: plural, feminino e diminutivo. */
const ENDINGS: Record<Lang, [from: string, to: string][]> = {
  pt: [
    ["oes", "ao"],
    ["aes", "ao"],
    ["ais", "al"],
    ["eis", "el"],
    ["ns", "m"],
    ["res", "r"],
    ["zes", "z"],
    ["inhos", "o"],
    ["inhas", "a"],
    ["inho", "o"],
    ["inha", "a"],
    ["s", ""],
    ["", "s"],
    ["a", "o"],
    ["o", "a"],
    ["as", "o"],
    ["os", "a"],
  ],
  en: [
    ["ies", "y"],
    ["ing", ""],
    ["ing", "e"],
    ["ers", "er"],
    ["es", ""],
    ["s", ""],
    ["", "s"],
    ["ed", ""],
  ],
  es: [
    ["ces", "z"],
    ["ones", "on"],
    ["es", ""],
    ["s", ""],
    ["", "s"],
    ["a", "o"],
    ["o", "a"],
    ["as", "o"],
    ["os", "a"],
  ],
  it: [
    ["chi", "co"],
    ["che", "ca"],
    ["ghi", "go"],
    ["ghe", "ga"],
    ["i", "o"],
    ["i", "e"],
    ["i", "a"],
    ["e", "a"],
    ["o", "i"],
    ["a", "e"],
    ["e", "i"],
    ["a", "o"],
  ],
  fr: [
    ["eaux", "eau"],
    ["aux", "al"],
    ["euses", "eur"],
    ["euse", "eur"],
    ["es", ""],
    ["e", ""],
    ["s", ""],
    ["x", ""],
    ["", "s"],
    ["", "e"],
  ],
};

export class WordIndex implements Vocabulary {
  readonly longest: number;
  private readonly file: WordFile;
  private readonly decoded = new Map<string, Map<number, number>>();
  private readonly found = new Map<string, string | null>();

  constructor(file: WordFile) {
    this.file = file;
    this.longest = Math.max(1, ...Object.keys(file.words).map((word) => word.split(" ").length));
  }

  find(words: string): string | null {
    const known = this.found.get(words);
    if (known !== undefined) return known;
    const key = this.search(words);
    this.found.set(words, key);
    return key;
  }

  private search(words: string): string | null {
    if (Object.hasOwn(this.file.words, words)) return words;
    if (words.length < 4 || words.includes(" ")) return null;
    for (const [from, to] of ENDINGS[this.file.lang]) {
      if (!words.endsWith(from)) continue;
      const stem = words.slice(0, words.length - from.length);
      if (stem.length < 3) continue;
      if (Object.hasOwn(this.file.words, stem + to)) return stem + to;
    }
    return null;
  }

  keys(): string[] {
    return Object.keys(this.file.words);
  }

  spelling(key: string): string {
    return this.file.spelling[key] ?? key;
  }

  isVisual(key: string): boolean {
    return digit(this.file.words[key]?.[0]) >= VISUAL;
  }

  /** Força da ligação entre a palavra e cada foto, de 0 a 1. Foto ausente vale 0. */
  photos(key: string): ReadonlyMap<number, number> {
    const known = this.decoded.get(key);
    if (known) return known;
    const list = new Map<number, number>();
    const packed = this.file.words[key] ?? "";
    for (let i = 1; i + 2 < packed.length; i += 3) {
      list.set(Number.parseInt(packed.slice(i, i + 2), 36), digit(packed[i + 2]));
    }
    this.decoded.set(key, list);
    return list;
  }

  strength(key: string, photo: number): number {
    return this.photos(key).get(photo) ?? 0;
  }

  /** Melhor nota que o acervo consegue para a palavra. Baixa quer dizer que falta foto. */
  best(key: string): number {
    return Math.max(0, ...this.photos(key).values());
  }
}

function digit(char: string | undefined): number {
  return char === undefined ? 0 : Number.parseInt(char, 36) / 35;
}
