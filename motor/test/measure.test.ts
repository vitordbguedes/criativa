import { describe, expect, it } from "vitest";
import {
  buildRuler,
  FORMAT_RULES,
  FORMATS,
  fitFormat,
  largestFree,
  MEASURED_AXES,
  measure,
  type Pixels,
  place,
  toAxes,
} from "../src/index.ts";
import { photo } from "./helpers.ts";

/** Pinta uma foto pixel a pixel. */
function paint(color: (x: number, y: number) => [number, number, number], width = 60, height = 40): Pixels {
  const data = new Uint8ClampedArray(width * height * 3);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) data.set(color(x, y), (y * width + x) * 3);
  return { data, width, height, channels: 3 };
}

const noise = (x: number, y: number) => ((x * 7919 + y * 104729) % 251) as number;

describe("medidas", () => {
  it("luz: preto, cinza e branco em ordem", () => {
    const light = (v: number) => measure(paint(() => [v, v, v])).raw.light;
    expect(light(0)).toBeCloseTo(0, 5);
    expect(light(128)).toBeGreaterThan(light(40));
    expect(light(255)).toBeCloseTo(1, 3);
  });

  it("contraste: xadrez preto e branco ganha de cinza liso", () => {
    const checks = measure(paint((x, y) => (((x >> 3) + (y >> 3)) % 2 ? [255, 255, 255] : [0, 0, 0])));
    expect(checks.raw.contrast).toBeGreaterThan(0.4);
    expect(measure(paint(() => [120, 120, 120])).raw.contrast).toBeLessThan(0.001);
  });

  it("temperatura: laranja é mais quente que azul", () => {
    const orange = measure(paint(() => [230, 140, 40])).raw.temperature;
    const blue = measure(paint(() => [40, 90, 200])).raw.temperature;
    expect(orange).toBeGreaterThan(0);
    expect(blue).toBeLessThan(0);
  });

  it("cor: preto e branco é contida, arco-íris é viva", () => {
    const gray = measure(paint((x) => [x * 4, x * 4, x * 4])).raw.color;
    const vivid = measure(paint((x) => (x < 20 ? [230, 20, 20] : x < 40 ? [20, 200, 40] : [30, 40, 220]))).raw.color;
    expect(gray).toBeCloseTo(0, 5);
    expect(vivid).toBeGreaterThan(80);
  });

  it("respiro: parede lisa tem espaço, ruído não tem", () => {
    const wall = measure(paint(() => [200, 190, 180])).raw.air;
    const crowd = measure(paint((x, y) => [noise(x, y), noise(y, x), noise(x + 3, y)])).raw.air;
    expect(wall).toBeCloseTo(1, 5);
    expect(crowd).toBe(0);
  });

  it("ignora transparência: RGB e RGBA dão o mesmo resultado", () => {
    const rgb = paint((x, y) => [noise(x, y), 80, 120]);
    const rgba = {
      ...rgb,
      channels: 4 as const,
      data: Array.from({ length: 60 * 40 }, (_, i) => [...Array.from(rgb.data).slice(i * 3, i * 3 + 3), 255]).flat(),
    };
    expect(measure(rgba)).toEqual(measure(rgb));
  });

  it("a paleta soma perto de 1, vem da maior para a menor e se repete", () => {
    const pixels = paint((x) => (x < 45 ? [20, 30, 60] : [230, 60, 40]));
    const { palette } = measure(pixels);
    expect(palette.reduce((sum, swatch) => sum + swatch.share, 0)).toBeCloseTo(1, 1);
    expect(palette[0]?.share).toBeGreaterThanOrEqual(palette[1]?.share ?? 0);
    expect(measure(pixels).palette).toEqual(palette);
  });
});

describe("régua", () => {
  it("devolve a posição na fila", () => {
    const ruler = [0, 10, 20, 30, 40];
    expect(place(-5, ruler)).toBe(0);
    expect(place(20, ruler)).toBe(0.5);
    expect(place(25, ruler)).toBe(0.625);
    expect(place(99, ruler)).toBe(1);
  });

  it("metade da amostra fica abaixo de 0,5 em cada eixo", () => {
    const sample = Array.from({ length: 201 }, (_, i) => ({ light: i, contrast: i, temperature: i, color: i, air: i }));
    const ruler = buildRuler(sample);
    const axes = toAxes({ light: 100, contrast: 0, temperature: 200, color: 50, air: 150 }, ruler);
    expect(MEASURED_AXES.map((axis) => axes[axis])).toEqual([0.5, 0, 1, 0.25, 0.75]);
  });
});

describe("corte por formato", () => {
  /** Detalhe só na ponta direita: é lá que está o assunto. */
  const right = {
    cols: 12,
    rows: 8,
    cells: Array.from({ length: 96 }, (_, i) => (i % 12 >= 9 ? 0.9 : 0.05)),
  };

  it.each(FORMATS)("a janela de %s tem a proporção certa e cabe na foto", (format) => {
    const shot = photo("a", {}, { detail: right });
    const { window } = fitFormat(shot, FORMAT_RULES[format]);
    expect((window.w * shot.width) / (window.h * shot.height)).toBeCloseTo(FORMAT_RULES[format].ratio, 5);
    expect(window.x).toBeGreaterThanOrEqual(0);
    expect(window.x + window.w).toBeLessThanOrEqual(1.0000001);
    expect(window.y + window.h).toBeLessThanOrEqual(1.0000001);
  });

  it("o corte vertical vai atrás do assunto", () => {
    const { window, kept } = fitFormat(photo("a", {}, { detail: right }), FORMAT_RULES.video);
    expect(window.x + window.w).toBeGreaterThan(0.95);
    expect(kept).toBeGreaterThan(0.85);
  });

  it("acha o lugar do título fora do assunto", () => {
    expect(largestFree(right)).toEqual({ x: 0, y: 0, w: 0.75, h: 1 });
  });

  it("foto cheia não tem lugar para título", () => {
    expect(largestFree({ cols: 2, rows: 2, cells: [1, 1, 1, 1] })).toBeNull();
  });
});
