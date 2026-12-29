import { expect, test } from "vitest";
import { describe as describeFile, licenseName } from "../src/studio/guests.ts";

test("o nome do arquivo só vira descrição quando diz alguma coisa", () => {
  expect(describeFile("corrida_noite-02.jpg")).toBe("corrida noite");
  expect(describeFile("IMG_2041.JPG")).toBe("");
  expect(describeFile("PXL_20261201_1530.jpg")).toBe("");
});

test("a licença aparece com nome e versão", () => {
  expect(licenseName("by-sa", "2.0")).toBe("CC BY-SA 2.0");
  expect(licenseName("cc0", "1.0")).toBe("CC0 1.0");
  expect(licenseName("pdm", "1.0")).toBe("Public Domain Mark");
});
