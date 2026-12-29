import type { Strengths } from "./guests.ts";
import { type Account, account, dot, type Taste } from "./score.ts";
import type { Direction, Photo } from "./types.ts";

export interface Ranked {
  photo: Photo;
  position: number;
  account: Account;
}

export interface Vetoed {
  photo: Photo;
  /** Palavra do briefing que tirou a foto. null quando o motivo foi "sem gente". */
  because: string | null;
}

export interface Sheet {
  /** Fotos escolhidas, na ordem de leitura. */
  picks: Ranked[];
  vetoed: Vetoed[];
  /** Quantas fotos havia, quantas passaram pelo veto e quantas tocam no assunto. */
  counts: { all: number; allowed: number; onSubject: number };
}

/** Ligação com a palavra vetada que já tira a foto. */
export const VETO = 0.5;
/** "Sem gente" aceita uma figura mínima na paisagem, mais que isso não. */
export const PEOPLE_LIMIT = 0.3;
/** Entre a melhor nota e a variedade, quanto vale a nota. */
export const RELEVANCE = 0.9;

/**
 * O que o briefing manda evitar elimina a foto. Se fosse desconto, uma foto de
 * hospital com luz perfeita ainda entraria na folha.
 */
export function vetoOf(photo: Photo, position: number, direction: Direction, words: Strengths): Vetoed | null {
  if (direction.noPeople && !photo.unknown?.includes("people") && photo.axes.people > PEOPLE_LIMIT)
    return { photo, because: null };
  let worst: { word: string; strength: number } | null = null;
  for (const { word } of direction.avoid) {
    const strength = words.refusal?.(word, position) ?? words.strength(word, position);
    if (strength >= VETO && strength > (worst?.strength ?? 0)) worst = { word, strength };
  }
  return worst ? { photo, because: worst.word } : null;
}

export interface RankOptions {
  size: number;
  taste?: Taste;
  /** Fotos recusadas nesta sessão: ficam fora da folha. */
  out?: ReadonlySet<string>;
  /** Quais fotos concorrem. Sem isto, todas. */
  only?: (photo: Photo) => boolean;
}

export function rank(photos: Photo[], direction: Direction, words: Strengths, options: RankOptions): Sheet {
  const { size, taste, out, only } = options;
  const vetoed: Vetoed[] = [];
  const pool: Ranked[] = [];
  let all = 0;
  photos.forEach((photo, position) => {
    if (only && !only(photo)) return;
    all++;
    const veto = vetoOf(photo, position, direction, words);
    if (veto) vetoed.push(veto);
    else pool.push({ photo, position, account: account(photo, position, direction, words, taste) });
  });
  return {
    picks: vary(
      pool.filter((item) => !out?.has(item.photo.id)),
      size,
    ),
    vetoed,
    counts: {
      all,
      allowed: pool.length,
      onSubject: pool.filter((item) => item.account.words.length > 0).length,
    },
  };
}

/**
 * Vinte e quatro fotos boas e quase iguais não ajudam ninguém a decidir. A cada
 * passo entra a foto que soma nota alta e pouca semelhança com as já escolhidas
 * (relevância marginal máxima, Carbonell e Goldstein, 1998).
 */
export function vary(pool: Ranked[], size: number, relevance = RELEVANCE): Ranked[] {
  const left = [...pool]
    .sort((a, b) => b.account.score - a.account.score || a.position - b.position)
    .slice(0, size * 6);
  const closest = left.map(() => 0);
  const picks: Ranked[] = [];
  while (picks.length < size && left.length) {
    let best = 0;
    let bestValue = Number.NEGATIVE_INFINITY;
    left.forEach((item, i) => {
      const value = (relevance * item.account.score) / 100 - (1 - relevance) * (closest[i] as number);
      if (value > bestValue) {
        bestValue = value;
        best = i;
      }
    });
    const [chosen] = left.splice(best, 1);
    closest.splice(best, 1);
    if (!chosen) break;
    picks.push(chosen);
    left.forEach((item, i) => {
      closest[i] = Math.max(closest[i] as number, dot(item.photo.embedding, chosen.photo.embedding));
    });
  }
  return picks;
}
