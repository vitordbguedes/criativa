import { AXES, LANGS, readBrief } from "@criativa/motor";
import { describe, expect, it } from "vitest";
import { examplesFor } from "../src/data/examples.ts";
import { modelOf, piecesOf } from "../src/maquete/reading.ts";
import { FULL_WEIGHT, heightAt, ROW, rowOf, TRACK, terrain } from "../src/maquete/terrain.ts";

const noIndex = { find: () => null, isVisual: () => false, longest: 1 };

describe("maquete do topo", () => {
  for (const lang of LANGS) {
    it(`em ${lang}, termina na leitura do briefing inteiro`, () => {
      const model = modelOf(lang);
      const { targets } = readBrief(model.brief, lang, noIndex).direction;
      const last = model.stages.at(-1) ?? [];
      expect(last.map(([axis]) => axis).sort()).toEqual(Object.keys(targets).sort());
      for (const [axis, value, weight] of last) {
        expect(value).toBeCloseTo(targets[axis]?.value ?? Number.NaN);
        expect(weight).toBeCloseTo(targets[axis]?.weight ?? Number.NaN);
      }
    });

    it(`em ${lang}, cada palavra sublinhada é uma pista do motor e o texto volta inteiro`, () => {
      const model = modelOf(lang);
      expect(model.name).toBe(examplesFor(lang)[0]?.name);
      expect(model.landings.length).toBeGreaterThan(3);
      for (const landing of model.landings) {
        expect(landing.stage).toBeGreaterThanOrEqual(0);
        expect(landing.stage).toBeLessThan(model.stages.length);
        expect(model.stages[landing.stage]?.some(([axis]) => axis === landing.axis)).toBe(true);
      }
      expect(
        piecesOf(model)
          .map((piece) => piece.text)
          .join(""),
      ).toBe(model.brief);
    });

    it(`em ${lang}, a leitura do exemplo não depende do índice que falta`, () => {
      // Sem o índice, uma negação perto de um assunto pode virar pedido de clima. O exemplo não tem isso.
      const { evidence } = readBrief(modelOf(lang).brief, lang, noIndex);
      expect(evidence.some((item) => item.kind === "axis" && item.flipped)).toBe(false);
    });
  }
});

describe("relevo", () => {
  it("sobe no alvo até o peso do eixo e fica plano onde o briefing não diz nada", () => {
    const heights = terrain([["motion", 0.9, FULL_WEIGHT]]);
    expect(heightAt(heights, 0.9 * TRACK, rowOf("motion"))).toBeCloseTo(1, 1);
    expect(heightAt(heights, 0.1 * TRACK, rowOf("motion"))).toBeLessThan(0.01);
    expect(heightAt(heights, 0.9 * TRACK, rowOf("light"))).toBeLessThan(0.01);
  });

  it("palavras que concordam levantam mais do que uma sozinha", () => {
    const one = terrain([["air", 0.9, 1]]);
    const two = terrain([
      ["air", 0.9, 1],
      ["motion", 0.9, 1],
    ]);
    const between = (AXES.indexOf("air") + 1.5) * ROW;
    expect(heightAt(two, 0.9 * TRACK, between)).toBeGreaterThan(heightAt(one, 0.9 * TRACK, between));
  });
});
