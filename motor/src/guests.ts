import { AXES, type Axis, type Photo } from "./types.ts";
import type { WordIndex } from "./words.ts";

/** Eixos que só quem olha a cena responde. Em foto que chega de fora ninguém respondeu. */
export const UNSEEN: readonly Axis[] = ["people", "motion", "distance"];

/** Foto de fora do acervo, com as palavras que alguém escreveu sobre ela. */
export interface Guest {
  id: string;
  terms: { index: WordIndex; words: string[] };
}

/** Ligação mais fraca que isto é coincidência entre dois assuntos. */
const RELATED = 0.5;
/** Para eliminar, a palavra precisa ser quase a mesma: recusar "atleta" não recusa "corrida". */
const SAME = 0.8;

/** O que a nota e o veto precisam saber de uma palavra. */
export interface Strengths {
  strength(word: string, position: number): number;
  /** Força para o veto, quando ela é mais exigente que a da nota. */
  refusal?(word: string, position: number): number;
}

/**
 * Compara duas palavras pelas fotos do acervo que elas têm em comum, mesmo em
 * idiomas diferentes: "corrida" e "running" apontam para as mesmas fotos.
 */
export function related(a: ReadonlyMap<number, number>, b: ReadonlyMap<number, number>): number {
  let sum = 0;
  let squaresA = 0;
  let squaresB = 0;
  for (const [photo, value] of a) {
    squaresA += value * value;
    sum += value * (b.get(photo) ?? 0);
  }
  for (const value of b.values()) squaresB += value * value;
  return squaresA && squaresB ? sum / Math.sqrt(squaresA * squaresB) : 0;
}

/** Palavra de outro idioma que aponta para as mesmas fotos. */
export function translate(word: string, from: WordIndex, to: WordIndex): string | null {
  const photos = from.photos(word);
  let best: string | null = null;
  let most = RELATED;
  for (const option of to.keys()) {
    const value = related(photos, to.photos(option));
    if (value > most) [best, most] = [option, value];
  }
  return best;
}

/** Índice do acervo seguido das fotos de fora, na mesma ordem da lista de fotos. */
export class GuestWords implements Strengths {
  private readonly known = new Map<string, number>();
  private readonly base: WordIndex;
  private readonly count: number;
  private readonly guests: Guest[];

  constructor(base: WordIndex, count: number, guests: Guest[]) {
    this.base = base;
    this.count = count;
    this.guests = guests;
  }

  refusal(word: string, position: number): number {
    const value = this.strength(word, position);
    return position < this.count || value >= SAME ? value : 0;
  }

  strength(word: string, position: number): number {
    const guest = this.guests[position - this.count];
    if (!guest) return this.base.strength(word, position);
    const key = `${position} ${word}`;
    let value = this.known.get(key);
    if (value === undefined) {
      const { index, words } = guest.terms;
      const asked = this.base.photos(word);
      const same = index === this.base && words.includes(word);
      const closest = same ? 1 : Math.max(0, ...words.map((term) => related(asked, index.photos(term))));
      value = closest >= RELATED ? closest : 0;
      this.known.set(key, value);
    }
    return value;
  }
}

/** Eixos que as duas fotos têm medidos. */
export function sharedAxes(a: Photo, b: Photo): Axis[] {
  return AXES.filter((axis) => !a.unknown?.includes(axis) && !b.unknown?.includes(axis));
}
