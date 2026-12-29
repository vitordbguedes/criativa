import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { measureReading } from "../leitura/medir.ts";
import { measureOrder } from "../ordem/medir.ts";

const saved = JSON.parse(readFileSync(new URL("../resultados.json", import.meta.url), "utf8"));

test("os números publicados de leitura saem do código atual", () => {
  expect(measureReading("test")).toEqual(saved.reading);
});

test("os números publicados de ordem saem do código atual, com toda foto julgada", () => {
  const { missing, ...order } = measureOrder();
  expect(missing).toEqual([]);
  expect(order).toEqual(saved.order);
});
