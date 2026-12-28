import { describe, expect, it } from "vitest";
import { chance, column, layouts, STEPS } from "../src/mesa/layouts.ts";
import type { Plan } from "../src/mesa/plan.ts";

const plan: Plan = {
  near: Array.from({ length: 90 }, (_, i) => chance(i) - 0.5),
  axes: Array.from({ length: 90 }, (_, i) => chance(i + 90)),
  score: Array.from({ length: 30 }, (_, i) => i * 3),
  vetoed: [2, 3],
  sheet: [29, 28, 27, 26, 25, 24, 23, 22],
  learned: [29, 27, 28, 25, 24, 23, 21, 20],
  yes: [27],
  no: [26],
  question: [28, 25],
  close: [],
  target: [0.2, 0.2, 0.8],
};
const steps = layouts(plan);

describe("cena do acervo", () => {
  it("dá um lugar a cada foto em cada passo", () => {
    expect(steps).toHaveLength(STEPS);
    for (const step of steps) {
      expect(step).toHaveLength(plan.score.length);
      for (const spot of step) expect(Object.values(spot).every(Number.isFinite)).toBe(true);
    }
  });

  it("deixa a foto vetada fora de cena depois do veto", () => {
    for (const step of steps.slice(3)) for (const i of plan.vetoed) expect(step[i]?.light).toBe(0);
  });

  it("põe a nota maior mais à direita", () => {
    expect(column(80, 18)).toBeGreaterThan(column(20, 18));
    expect(steps[3]?.[29]?.x).toBeGreaterThan(steps[3]?.[5]?.x as number);
  });

  it("lê a folha da esquerda para a direita, de cima para baixo", () => {
    const [first, second, , , , , seventh] = plan.sheet.map((i) => steps[4]?.[i]);
    expect(second?.x).toBeGreaterThan(first?.x as number);
    expect(seventh?.y).toBeLessThan(first?.y as number);
  });

  it("marca de vermelho só o que a pessoa marcou", () => {
    const red = steps[5]?.flatMap((spot, i) => (spot.red > 0 && spot.light > 0 ? [i] : []));
    expect(red?.sort()).toEqual([26, 27]);
  });
});
