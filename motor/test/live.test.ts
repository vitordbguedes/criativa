import { describe, expect, it } from "vitest";
import { type ModelReading, mergeReading, readBrief } from "../src/index.ts";
import { index } from "./helpers.ts";

const words = index({ cafe: { 0: 1 }, praia: { 1: 1 }, copo: { 2: 1 } });
const text = "Café gelado na praia, com luz de fim de tarde. Sem copo.";
const rules = readBrief(text, "pt", words);
const model = (change: Partial<ModelReading> = {}): ModelReading => ({
  axes: [],
  subjects: [],
  avoid: [],
  no_people: false,
  search: "",
  ...change,
});

describe("leitura do modelo junto com a regra", () => {
  it("usa o que o modelo achou e aponta o trecho certo", () => {
    const { direction, evidence } = mergeReading(
      text,
      model({
        axes: [{ axis: "temperature", side: "high", strong: true, quote: "fim de tarde" }],
        subjects: [{ word: "café", quote: "Café gelado" }],
      }),
      rules,
      words,
    );
    expect(direction.targets.temperature).toEqual({ value: 0.9, weight: 1 });
    expect(direction.subjects).toEqual([{ word: "cafe", weight: 1 }]);
    const axis = evidence.find((item) => item.kind === "axis");
    expect(text.slice(axis?.start, axis?.end)).toBe("fim de tarde");
  });

  it("descarta o que cita um trecho que não existe", () => {
    const { direction } = mergeReading(
      text,
      model({
        axes: [{ axis: "light", side: "low", strong: true, quote: "clima sombrio" }],
        subjects: [{ word: "praia", quote: "areia branca" }],
      }),
      rules,
      words,
    );
    expect(direction.targets).toEqual({});
    expect(direction.subjects).toEqual([]);
  });

  it("mantém o veto da regra mesmo que o modelo peça a mesma coisa", () => {
    const { direction } = mergeReading(text, model({ subjects: [{ word: "copo", quote: "copo" }] }), rules, words);
    expect(direction.avoid.map(({ word }) => word)).toEqual(["copo"]);
    expect(direction.subjects).toEqual([]);
  });
});
