import type { Taste } from "./score.ts";
import { type Answer, AXES, type Axis, type Direction, type Mark, type Photo, type Target } from "./types.ts";

/**
 * Aprende com o que a pessoa marcou, sem modelo e sem servidor.
 *
 * É a ideia de "relevance feedback" da busca de imagens (Rui, Huang, Ortega e
 * Mehrotra, 1998): o alvo de cada eixo anda na direção das fotos aprovadas, e
 * o eixo em que as aprovadas concordam entre si ganha peso.
 */

/** Uma pista forte do briefing vale tanto quanto duas fotos aprovadas. */
const BRIEF_COUNTS_AS = 2;
/** Desvio de quem marca ao acaso, num eixo de 0 a 1. */
const RANDOM_SPREAD = 0.29;
/** Quanto uma foto recusada empurra o alvo para longe. */
const PUSH = 0.25;
const MAX_WEIGHT = 1.5;

export interface Learned {
  direction: Direction;
  taste: Taste;
}

export function learn(
  direction: Direction,
  marks: Mark[],
  answers: Answer[],
  manual: Partial<Record<Axis, number>>,
  byId: ReadonlyMap<string, Photo>,
): Learned {
  const pick = (kind: Mark["kind"]) =>
    marks.flatMap((mark) => (mark.kind === kind ? [byId.get(mark.id)] : [])).filter((photo) => photo !== undefined);
  const liked = pick("yes");
  const disliked = pick("no");

  const targets: Partial<Record<Axis, Target>> = {};
  for (const axis of AXES) {
    const target = moved(direction.targets[axis], valuesOf(liked, axis), valuesOf(disliked, axis));
    if (target) targets[axis] = target;
  }
  for (const { axis, side } of answers) {
    if (side === null) {
      delete targets[axis];
      continue;
    }
    const before = targets[axis];
    const asked = side === "low" ? 0.15 : 0.85;
    targets[axis] = {
      value: before ? (before.value + 2 * asked) / 3 : asked,
      weight: Math.min(MAX_WEIGHT, (before?.weight ?? 0) + 0.9),
    };
  }
  // O que a pessoa arrastou com a mão vale mais do que qualquer conta.
  for (const [axis, value] of Object.entries(manual)) {
    targets[axis as Axis] = { value, weight: MAX_WEIGHT };
  }
  if (direction.noPeople) targets.people = { value: 0, weight: 1 };

  return {
    direction: { ...direction, targets },
    taste: { liked: liked.map((p) => p.embedding), disliked: disliked.map((p) => p.embedding) },
  };
}

function valuesOf(photos: Photo[], axis: Axis): number[] {
  return photos.filter((photo) => !photo.unknown?.includes(axis)).map((photo) => photo.axes[axis]);
}

function moved(target: Target | undefined, liked: number[], disliked: number[]): Target | undefined {
  if (!liked.length && !disliked.length) return target;
  if (!liked.length) {
    // Só recusas dizem o que não é, não o que é: sem alvo do briefing, não há para onde andar.
    if (!target) return undefined;
    const away = target.value - mean(disliked);
    return { value: clamp(target.value + PUSH * away * (1 - Math.exp(-disliked.length / 2))), weight: target.weight };
  }

  const center = mean(liked);
  const prior = (target?.weight ?? 0) * BRIEF_COUNTS_AS;
  let value = ((target?.value ?? 0) * prior + center * liked.length) / (prior + liked.length);
  let weight = target?.weight ?? 0;

  // Com uma foto só não dá para saber qual eixo importou: pesa pouco.
  const agreement = liked.length > 1 ? Math.max(0, 1 - spread(liked) / RANDOM_SPREAD) : 0.3;
  weight += 0.6 * agreement * (1 - Math.exp(-liked.length / 2));
  if (disliked.length) {
    const gap = center - mean(disliked);
    // Eixo que separa aprovada de recusada é o que a pessoa está olhando.
    weight += 0.8 * Math.abs(gap);
    value += PUSH * gap * Math.abs(gap);
  }
  return { value: clamp(value), weight: Math.min(MAX_WEIGHT, weight) };
}

function mean(values: number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function spread(values: number[]): number {
  const center = mean(values);
  return Math.sqrt(mean(values.map((value) => (value - center) ** 2)));
}

function clamp(value: number): number {
  return Math.min(1, Math.max(0, value));
}
