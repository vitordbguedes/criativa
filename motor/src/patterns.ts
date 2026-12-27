import type { Token } from "./text.ts";

interface Pattern<T> {
  words: string[];
  /** A última palavra aceita qualquer final. */
  open: boolean;
  value: T;
}

export interface Match<T> {
  /** Quantas palavras o maior padrão cobre. Zero quando nada casou. */
  size: number;
  /** Uma mesma palavra pode mexer em mais de um eixo. */
  values: T[];
}

const NOTHING: Match<never> = { size: 0, values: [] };

/**
 * Padrões do léxico, agrupados pelas duas primeiras letras. A leitura roda a
 * cada tecla, e assim cada palavra é comparada com poucas dezenas de padrões.
 */
export class PatternSet<T> {
  private readonly groups = new Map<string, Pattern<T>[]>();

  add(list: string, value: T): this {
    for (const item of list.split(",")) {
      const words = item.trim().split(" ");
      const last = words[words.length - 1] ?? "";
      const open = last.endsWith("*");
      if (open) words[words.length - 1] = last.slice(0, -1);
      const key = (words[0] ?? "").slice(0, 2);
      const group = this.groups.get(key);
      const pattern = { words, open, value };
      if (group) group.push(pattern);
      else this.groups.set(key, [pattern]);
    }
    return this;
  }

  /** O maior padrão que casa a partir de `at`: "luz baixa" vence "luz". */
  match(tokens: Token[], at: number): Match<T> {
    const first = tokens[at];
    if (!first) return NOTHING;
    let size = 0;
    let values: T[] = [];
    for (const { words, open, value } of this.groups.get(first.text.slice(0, 2)) ?? []) {
      if (words.length < size || !fits(words, open, tokens, at)) continue;
      if (words.length > size) {
        size = words.length;
        values = [];
      }
      values.push(value);
    }
    return size ? { size, values } : NOTHING;
  }

  /** Quantas palavras casaram a partir de `at`. */
  size(tokens: Token[], at: number): number {
    return this.match(tokens, at).size;
  }
}

function fits(words: string[], open: boolean, tokens: Token[], at: number): boolean {
  return words.every((word, offset) => {
    const token = tokens[at + offset];
    // Uma expressão não atravessa vírgula nem fim de frase.
    if (!token || (offset > 0 && (token.afterStop || token.afterComma))) return false;
    return open && offset === words.length - 1 ? token.text.startsWith(word) : token.text === word;
  });
}
