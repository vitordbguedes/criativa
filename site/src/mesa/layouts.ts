import type { Plan } from "./plan.ts";

/** Onde cada foto está em cada passo da cena, e quanto ela aparece. */
export interface Spot {
  x: number;
  y: number;
  z: number;
  scale: number;
  /** Giro em torno do eixo vertical e no plano da foto. */
  turn: number;
  roll: number;
  /** 1 é a luz cheia. */
  light: number;
  /** 1 é o vermelho de quem saiu ou foi marcado. */
  red: number;
}

export const STEPS = 7;
export const BOX = { x: 13.5, y: 9, z: 10 };
const BIN = 5;
const DEEP = 8;

/** Sorteio com semente: a mesma foto cai sempre no mesmo lugar. */
export function chance(seed: number): number {
  const value = Math.sin(seed * 127.1 + 11.7) * 43758.5453;
  return value - Math.floor(value);
}

export const column = (score: number, bins: number) => (Math.floor(score / BIN) - (bins - 1) / 2) * 1.36 - 0.6;
export const binsOf = (plan: Plan) => Math.floor(Math.max(...plan.score) / BIN) + 1;

/** Em tela estreita a folha tem quatro colunas em vez de seis. */
export function layouts(plan: Plan, narrow = false): Spot[][] {
  const count = plan.score.length;
  const all = Array.from({ length: count }, (_, i) => i);
  const vetoed = new Set(plan.vetoed);
  const tilt = (i: number) => (chance(i) - 0.5) * 0.5;
  const spot = (change: Partial<Spot>): Spot => ({
    x: 0,
    y: 0,
    z: 0,
    scale: 1,
    turn: 0,
    roll: 0,
    light: 1,
    red: 0,
    ...change,
  });

  const cloud = all.map((i) => {
    const [x, y, z] = [0, 1, 2].map((axis) => plan.near[i * 3 + axis] as number) as [number, number, number];
    return spot({ x: x * 14, y: y * 9, z: z * 11, turn: tilt(i), roll: tilt(i + 500) * 0.3 });
  });

  const read = all.map((i) => {
    const [light, color, air] = [0, 1, 2].map((axis) => plan.axes[i * 3 + axis] as number) as [number, number, number];
    return spot({
      x: (light - 0.5) * BOX.x,
      y: (color - 0.5) * BOX.y,
      z: (air - 0.5) * BOX.z,
      scale: 0.78,
      turn: tilt(i) * 0.4,
    });
  });

  const cut = all.map((i) => {
    const here = read[i] as Spot;
    if (!vetoed.has(i)) return { ...here, light: 0.72 };
    // Quem foi vetado sai da caixa e espera em baixo, de vermelho, até cair.
    const order = plan.vetoed.indexOf(i);
    const line = Math.min(6, plan.vetoed.length);
    const row = Math.floor(order / line);
    return {
      ...here,
      x: ((order % line) - (line - 1) / 2) * 2.15,
      y: -3.6 - row * 1.5,
      z: BOX.z / 2 + 3,
      scale: 1.35,
      turn: 0,
      roll: tilt(i) * 0.5,
      red: 1,
    };
  });

  const bins = binsOf(plan);
  const stack = new Map<number, number>();
  const inSheet = new Set(plan.sheet);
  const scored = [...all]
    .sort((a, b) => Number(inSheet.has(b)) - Number(inSheet.has(a)))
    .reduce<Spot[]>((spots, i) => {
      if (vetoed.has(i)) {
        spots[i] = { ...(cut[i] as Spot), y: -26, roll: tilt(i) * 8, light: 0 };
        return spots;
      }
      const score = plan.score[i] as number;
      const bin = Math.floor(score / BIN);
      const level = stack.get(bin) ?? 0;
      stack.set(bin, level + 1);
      spots[i] = spot({
        x: column(score, bins),
        y: -5 + Math.floor(level / DEEP) * 0.86,
        z: 4 - (level % DEEP) * 1.1,
        scale: 0.86,
        light: inSheet.has(i) ? 1.15 : 0.5,
      });
      return spots;
    }, []);

  /** Quem não está na folha vira a parede do fundo. */
  const wall = (i: number, light: number) =>
    vetoed.has(i)
      ? (scored[i] as Spot)
      : spot({ x: ((i % 28) - 13.5) * 1.62, y: (Math.floor(i / 28) - 7) * 1.24, z: -13, scale: 1.12, light });
  const cols = narrow ? 4 : 6;
  const grid = (order: number, total: number, scale: number, z: number) => {
    const rows = Math.ceil(total / cols);
    return {
      x: ((order % cols) - (cols - 1) / 2) * scale * 1.42,
      y: ((rows - 1) / 2 - Math.floor(order / cols)) * scale * 1.1,
      z,
      scale,
    };
  };
  const sheetOf = (ids: number[], light: number, scale: number, z: number, marked: boolean) =>
    all.map((i) => {
      const order = ids.indexOf(i);
      if (order < 0) {
        if (marked && plan.no.includes(i)) {
          return { ...wall(i, 0.5), z: 3, y: -15, scale: 2, roll: 0.8, red: 1 };
        }
        return wall(i, 0.16);
      }
      return spot({ ...grid(order, ids.length, scale, z), light, red: marked && plan.yes.includes(i) ? 0.5 : 0 });
    });

  const sheet = sheetOf(plan.sheet, 1, 2.05, 3, false);
  const learned = sheetOf(plan.learned, 1, 2.05, 3, true);
  const ask = sheetOf(plan.learned, 0.2, 2.05, -5, false).map((here, i) => {
    const side = plan.question?.indexOf(i) ?? -1;
    if (side < 0) return here;
    if (narrow) return spot({ y: side ? -3.6 : 3.6, z: 6, scale: 6.2, turn: 0.1 });
    return spot({ x: side ? 3.9 : -3.9, z: 6, scale: 5, turn: side ? -0.16 : 0.16 });
  });

  return [cloud, read, cut, scored, sheet, learned, ask];
}
