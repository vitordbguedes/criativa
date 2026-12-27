import { describe, expect, it } from "vitest";
import {
  type Box,
  boardPalette,
  collage,
  contrastRatio,
  decodeSession,
  encodeSession,
  type Session,
  strips,
} from "../src/index.ts";
import { index } from "./helpers.ts";

const overlaps = (a: Box, b: Box) =>
  a.x < b.x + b.w - 0.01 && b.x < a.x + a.w - 0.01 && a.y < b.y + b.h - 0.01 && b.y < a.y + a.h - 0.01;

describe("tiras da folha de contato", () => {
  const ratios = [1.5, 0.67, 1.5, 1, 1.33, 1.5, 0.75, 1.5, 1.5, 0.67];

  it("não corta nem deforma nenhuma foto", () => {
    const boxes = strips(ratios, 900, 160, 8).flat();
    expect(boxes).toHaveLength(ratios.length);
    boxes.forEach((box, i) => {
      expect(box.w / box.h).toBeCloseTo(ratios[i] as number, 6);
    });
  });

  it("toda tira cheia vai de ponta a ponta", () => {
    const rows = strips(ratios, 900, 160, 8);
    for (const row of rows.slice(0, -1)) {
      const last = row[row.length - 1] as Box;
      expect(last.x + last.w).toBeCloseTo(900, 4);
    }
  });

  it("no celular, foto larga ocupa a tira sozinha sem estourar", () => {
    for (const box of strips([1.78, 1.5], 200, 160, 6).flat()) expect(box.x + box.w).toBeLessThanOrEqual(200.001);
  });
});

describe("prancha", () => {
  it.each([1, 2, 3, 4, 5, 6, 7, 8])("com %i fotos: cabe, não corta e não sobrepõe", (count) => {
    const ratios = [1.5, 0.67, 1.5, 1, 1.78, 0.75, 1.33, 1.5].slice(0, count);
    const boxes = collage(ratios, 1200, 800, 12);
    expect(boxes).toHaveLength(count);
    boxes.forEach((box, i) => {
      expect(box.w / box.h).toBeCloseTo(ratios[i] as number, 2);
      expect(box.x).toBeGreaterThanOrEqual(-0.01);
      expect(box.y).toBeGreaterThanOrEqual(-0.01);
      expect(box.x + box.w).toBeLessThanOrEqual(1200.01);
      expect(box.y + box.h).toBeLessThanOrEqual(800.01);
      for (const other of boxes.slice(i + 1)) expect(overlaps(box, other)).toBe(false);
    });
  });

  it("sem foto não quebra", () => expect(collage([], 100, 100, 4)).toEqual([]));
});

describe("paleta da prancha", () => {
  it("funde cores parecidas e guarda a cor rara", () => {
    const palette = boardPalette([
      {
        palette: [
          { hex: "#101418", share: 0.6 },
          { hex: "#12161b", share: 0.36 },
          { hex: "#e2321b", share: 0.04 },
        ],
      },
      { palette: [{ hex: "#0f1317", share: 1 }] },
    ]);
    expect(palette).toHaveLength(2);
    expect(palette[0]?.share).toBeCloseTo(0.98, 5);
    expect(palette[1]?.hex).toBe("#e2321b");
  });

  it("indica a cor de texto que se lê melhor", () => {
    const [dark] = boardPalette([{ palette: [{ hex: "#101418", share: 1 }] }]);
    expect(dark?.ink).toBe("#ffffff");
    expect(dark?.contrast).toBeGreaterThan(15);
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
  });
});

describe("link da sessão", () => {
  const session: Session = {
    lang: "pt",
    brief: "Café gelado, verão. Sem “pose” ☀",
    format: "post",
    marks: [
      { id: "00a1", kind: "yes" },
      { id: "00b2", kind: "no" },
    ],
    answers: [
      { axis: "light", side: "high" },
      { axis: "air", side: null },
    ],
    manual: { motion: 0.25 },
  };

  it("vai e volta sem perder nada, inclusive acento", () => {
    const text = encodeSession(session);
    expect(text).toMatch(/^[\w-]+$/);
    expect(decodeSession(text)).toEqual(session);
  });

  it("link estragado ou de outra versão não derruba o site", () => {
    for (const text of ["", "%%%", "abc", btoa("[1]"), btoa("{}"), btoa('[2,"xx","oi"]')]) {
      expect(decodeSession(text)).toBeNull();
    }
  });

  it("descarta campo inesperado em vez de confiar nele", () => {
    const text = btoa(JSON.stringify([2, "pt", "oi", "<script>", ["+ok", "*x", "+<b>"], [[99, 1]], [[0, 900]]]));
    expect(decodeSession(text)).toEqual({
      lang: "pt",
      brief: "oi",
      format: null,
      marks: [{ id: "ok", kind: "yes" }],
      answers: [],
      manual: { light: 1 },
    });
  });
});

describe("índice de palavras", () => {
  const words = index({ janela: { 3: 1, 40: 0.4 }, mao: { 1: 0.5 }, "aperto de mao": { 2: 0.8 } });

  it("acha plural e feminino quando a forma exata não existe", () => {
    expect(words.find("janelas")).toBe("janela");
    expect(words.find("maos")).toBe("mao");
    expect(words.find("aperto de mao")).toBe("aperto de mao");
    expect(words.find("xyz")).toBeNull();
    expect(words.longest).toBe(3);
  });

  it("lê a força de cada foto", () => {
    expect(words.strength("janela", 3)).toBe(1);
    expect(words.strength("janela", 40)).toBeCloseTo(0.4, 2);
    expect(words.strength("janela", 41)).toBe(0);
    expect(words.best("janela")).toBe(1);
  });

  it("palavra que por acaso é nome de função não confunde o índice", () => {
    expect(words.find("constructor")).toBeNull();
  });
});
