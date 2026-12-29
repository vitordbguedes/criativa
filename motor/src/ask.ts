import { sharedAxes } from "./guests.ts";
import type { Ranked } from "./rank.ts";
import { type Answer, AXES, type Axis, type Direction, type Photo } from "./types.ts";

export interface Question {
  axis: Axis;
  low: Photo;
  high: Photo;
  /** Quanto a resposta divide a folha atual, de 0 a 1. */
  gain: number;
}

/** Abaixo disto a folha já concorda e perguntar só cansa. */
const WORTH_ASKING = 0.1;
const MAX_QUESTIONS = 4;
/** Distância mínima entre as duas fotos no eixo perguntado. */
const APART = 0.3;

/**
 * Escolhe a pergunta que mais ajuda: o eixo em que as melhores fotos discordam
 * e sobre o qual o briefing ainda não falou. Mostra duas fotos boas que mudam
 * nesse eixo e se parecem no resto, porque comparar é mais fácil do que
 * responder "você prefere contraste suave ou duro?".
 */
export function ask(top: Ranked[], direction: Direction, answers: Answer[]): Question | null {
  if (answers.length >= MAX_QUESTIONS || top.length < 6) return null;
  const answered = new Set(answers.map((answer) => answer.axis));
  const options = AXES.filter((axis) => !answered.has(axis) && !(axis === "people" && direction.noPeople))
    .map((axis) => ({ axis, gain: gainOf(axis, seen(axis, top), direction) }))
    .filter((option) => option.gain >= WORTH_ASKING)
    .sort((a, b) => b.gain - a.gain);
  for (const { axis, gain } of options) {
    const pair = pairFor(axis, seen(axis, top));
    if (pair) return { axis, gain, ...pair };
  }
  return null;
}

/** Só as fotos em que alguém mediu o eixo. */
function seen(axis: Axis, top: Ranked[]): Ranked[] {
  return top.filter((item) => !item.photo.unknown?.includes(axis));
}

function gainOf(axis: Axis, top: Ranked[], direction: Direction): number {
  if (!top.length) return 0;
  // Mais um: com o briefing vazio todas têm nota zero, e é aí que a pergunta mais ajuda.
  const weights = top.map((item) => item.account.score + 1);
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const mean = (value: (photo: Photo) => number) =>
    top.reduce((sum, item, i) => sum + value(item.photo) * (weights[i] as number), 0) / total;
  const center = mean((photo) => photo.axes[axis]);
  const variance = mean((photo) => (photo.axes[axis] - center) ** 2);
  const known = Math.min(1, (direction.targets[axis]?.weight ?? 0) / 1.2);
  return Math.sqrt(variance) * (1 - 0.75 * known);
}

function pairFor(axis: Axis, top: Ranked[]): { low: Photo; high: Photo } | null {
  let best: { low: Photo; high: Photo; value: number } | null = null;
  for (const a of top) {
    for (const b of top) {
      const apart = b.photo.axes[axis] - a.photo.axes[axis];
      if (apart < APART) continue;
      const others = sharedAxes(a.photo, b.photo).filter((other) => other !== axis);
      const unlike =
        others.reduce((sum, other) => sum + Math.abs(a.photo.axes[other] - b.photo.axes[other]), 0) / others.length;
      const value = (a.account.score + b.account.score) / 200 + 0.5 * apart - 0.9 * unlike;
      if (!best || value > best.value) best = { low: a.photo, high: b.photo, value };
    }
  }
  return best && { low: best.low, high: best.high };
}
