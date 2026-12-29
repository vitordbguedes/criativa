import { FORMAT_RULES, fitFormat } from "./crop.ts";
import type { Strengths } from "./guests.ts";
import { AXES, type Axis, type Direction, type Photo } from "./types.ts";

/**
 * Aderência de uma foto ao briefing, de 0 a 100. É uma média ponderada de até
 * quatro partes, e a conta inteira volta junto com a nota para o site mostrar.
 */

export type PartName = "subject" | "mood" | "format" | "marks";

export interface Part {
  name: PartName;
  /** Quanto esta parte pesa na nota, de 0 a 1. As partes presentes somam 1. */
  weight: number;
  /** Quanto a foto cumpre esta parte, de 0 a 1. */
  value: number;
  /** Pontos que ela soma à nota final. */
  points: number;
}

export interface AxisAccount {
  axis: Axis;
  asked: number;
  has: number;
  weight: number;
  closeness: number;
}

export interface Account {
  score: number;
  parts: Part[];
  axes: AxisAccount[];
  words: { word: string; strength: number }[];
}

/** Fotos aprovadas e recusadas, pelo vetor de semelhança. */
export interface Taste {
  liked: number[][];
  disliked: number[][];
}

/** Peso de cada parte antes de tirar as que o briefing não trouxe. */
export const WEIGHTS = { subject: 0.5, mood: 0.4, format: 0.1 } as const;
/** Distância num eixo que já zera a proximidade. */
export const TOLERANCE = 0.6;
/** Na parte de assunto, quanto vale cobrir todas as palavras em vez de acertar uma em cheio. */
export const COVERAGE = 0.4;
/** Teto do peso das marcas: o briefing nunca some, por mais que a pessoa marque. */
export const MARKS_LIMIT = 0.35;

export function account(
  photo: Photo,
  position: number,
  direction: Direction,
  words: Strengths,
  taste: Taste = { liked: [], disliked: [] },
): Account {
  const found = direction.subjects
    .map(({ word, weight }) => ({ word, weight, strength: words.strength(word, position) }))
    .sort((a, b) => b.weight * b.strength - a.weight * a.strength);
  const axes = AXES.flatMap((axis) => {
    const target = direction.targets[axis];
    if (!target || target.weight <= 0 || photo.unknown?.includes(axis)) return [];
    const has = photo.axes[axis];
    const closeness = Math.max(0, 1 - Math.abs(has - target.value) / TOLERANCE);
    return [{ axis, asked: target.value, has, weight: target.weight, closeness }];
  });

  const values: Partial<Record<PartName, number>> = {};
  if (found.length && !photo.unlabelled) values.subject = subjectValue(found);
  if (axes.length) values.mood = average(axes.map((a) => [a.closeness, a.weight]));
  if (direction.format) values.format = fitFormat(photo, FORMAT_RULES[direction.format]).fit;
  const seen = taste.liked.length + taste.disliked.length;
  if (seen) values.marks = tasteValue(photo.embedding, taste);

  const marksWeight = seen ? MARKS_LIMIT * (1 - Math.exp(-seen / 3)) : 0;
  const present = (["subject", "mood", "format"] as const).filter((name) => values[name] !== undefined);
  const total = present.reduce((sum, name) => sum + WEIGHTS[name], 0);
  const weightOf = (name: PartName) =>
    name === "marks" ? (total ? marksWeight : 1) : (WEIGHTS[name] / total) * (1 - marksWeight);

  const parts = (Object.entries(values) as [PartName, number][]).map(([name, value]) => {
    const weight = weightOf(name);
    return { name, weight, value, points: 100 * weight * value };
  });
  return {
    score: parts.reduce((sum, part) => sum + part.points, 0),
    parts,
    axes: axes.sort((a, b) => b.weight * b.closeness - a.weight * a.closeness),
    words: found.filter((item) => item.strength > 0).map(({ word, strength }) => ({ word, strength })),
  };
}

/**
 * Um briefing cita vários assuntos e a foto não precisa ter todos: "o padeiro,
 * a costureira, o mecânico" pede três fotos, não uma. Por isso acertar um em
 * cheio vale mais do que tocar em todos de leve.
 */
function subjectValue(found: { weight: number; strength: number }[]): number {
  const heaviest = Math.max(...found.map((item) => item.weight));
  const best = Math.max(...found.map((item) => (item.weight / heaviest) * item.strength));
  return (1 - COVERAGE) * best + COVERAGE * average(found.map((item) => [item.strength, item.weight]));
}

function tasteValue(embedding: number[], { liked, disliked }: Taste): number {
  const near = liked
    .map((other) => dot(embedding, other))
    .sort((a, b) => b - a)
    .slice(0, 2);
  const like = near.length ? near.reduce((sum, value) => sum + value, 0) / near.length : 0;
  const dislike = Math.max(0, ...disliked.map((other) => dot(embedding, other)));
  return Math.min(1, Math.max(0, 0.5 + 0.5 * (like - dislike)));
}

export function dot(a: number[], b: number[]): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += (a[i] as number) * (b[i] as number);
  return sum;
}

function average(pairs: [value: number, weight: number][]): number {
  const weight = pairs.reduce((sum, pair) => sum + pair[1], 0);
  return weight ? pairs.reduce((sum, pair) => sum + pair[0] * pair[1], 0) / weight : 0;
}
