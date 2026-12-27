/** Pedaço do texto que é palavra, com a posição original e a forma sem acento. */
export interface Token {
  text: string;
  start: number;
  end: number;
  /** Fim de frase entre esta palavra e a anterior. */
  afterStop: boolean;
  /** Vírgula entre esta palavra e a anterior. */
  afterComma: boolean;
}

export function fold(text: string): string {
  return text.toLowerCase().replace(/œ/g, "oe").replace(/æ/g, "ae").normalize("NFD").replace(/\p{M}/gu, "");
}

/** Hífen e apóstrofo separam palavras: "d'été" vira "d" e "ete". */
export function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  let last = 0;
  for (const match of text.matchAll(/[\p{L}\p{N}\p{M}]+/gu)) {
    const between = text.slice(last, match.index);
    tokens.push({
      text: fold(match[0]),
      start: match.index,
      end: match.index + match[0].length,
      afterStop: /[.;:!?\n…]/.test(between),
      afterComma: between.includes(","),
    });
    last = match.index + match[0].length;
  }
  return tokens;
}
