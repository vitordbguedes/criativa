import { expect, it } from "vitest";
import { type CatalogPhoto, pack, unpack } from "../src/index.ts";
import { photo } from "./helpers.ts";

it("a foto chega ao navegador com as mesmas medidas, a menos do arredondamento", () => {
  const original: CatalogPhoto = {
    ...photo("00a1", { light: 0.13, motion: 0.75 }),
    palette: [
      { hex: "#101418", share: 0.7 },
      { hex: "#e2321b", share: 0.3 },
    ],
    embedding: [0.6, -0.8],
    credit: { author: "Ana", authorUrl: "https://a", title: "Rua", source: "https://b" },
    use: ["low-angle"],
    care: [],
  };
  const copy = unpack(JSON.parse(JSON.stringify(pack(original))));
  expect(copy.axes).toEqual(original.axes);
  expect(copy.palette).toEqual(original.palette);
  expect(copy.credit).toEqual(original.credit);
  expect(copy.detail.cells).toHaveLength(96);
  expect(copy.detail.cells[0]).toBeCloseTo(0.5, 1);
  expect(copy.embedding[0]).toBeCloseTo(0.6, 2);
  expect(copy.embedding[1]).toBeCloseTo(-0.8, 2);
});
