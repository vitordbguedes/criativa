import { fold, GuestWords, type Photo, rank, readBrief, related, translate, UNSEEN } from "@criativa/motor";
import { expect, test } from "vitest";
import { catalog, wordsOf } from "../dados.ts";

const pt = wordsOf("pt");
const en = wordsOf("en");
const house = catalog();
const sample = house[0] as Photo;

const guest = (id: string, change: Partial<Photo>): Photo => ({
  ...sample,
  id,
  embedding: sample.embedding.map(() => 0),
  unknown: UNSEEN,
  axes: { ...sample.axes, people: 0.5, motion: 0.5, distance: 0.5 },
  ...change,
});

test("palavras de idiomas diferentes se encontram pelas fotos", () => {
  expect(translate(pt.find(fold("cidade")) as string, pt, en)).toMatch(/^cit(y|ies)$/);
  expect(translate(pt.find(fold("cachorro")) as string, pt, en)).toBe("dog");
  const night = pt.photos(pt.find("noite") as string);
  expect(related(night, night)).toBeCloseTo(1);
  expect(related(night, pt.photos(pt.find("praia") as string))).toBeLessThan(0.5);
});

test("a descrição de uma foto de fora entra na nota e no veto", () => {
  const { direction } = readBrief("Corrida de rua à noite. Sem praia, sem atleta.", "pt", pt);
  const guests = [
    { id: "a", terms: { index: en, words: ["running"] } },
    { id: "b", terms: { index: pt, words: ["cadeira"] } },
    { id: "c", terms: { index: en, words: ["beach"] } },
  ];
  const photos = [...house, ...guests.map(({ id }) => guest(id, {}))];
  const words = new GuestWords(pt, house.length, guests);
  const sheet = rank(photos, direction, words, { size: 9, only: ({ id }) => id.length === 1 });
  expect(sheet.counts.all).toBe(3);
  expect(sheet.vetoed.map(({ photo }) => photo.id)).toEqual(["c"]);
  expect(sheet.picks.map(({ photo }) => photo.id)).toEqual(["a", "b"]);
});

test("o que ninguém mediu não vira nota nem veto", () => {
  const { direction } = readBrief("Cidade escura, em movimento, sem gente.", "pt", pt);
  const words = new GuestWords(pt, 0, [{ id: "a", terms: { index: pt, words: [] } }]);
  const [pick] = rank([guest("a", { unlabelled: true })], direction, words, { size: 1 }).picks;
  expect(pick?.account.parts.map(({ name }) => name)).toEqual(["mood"]);
  expect(pick?.account.axes.map(({ axis }) => axis)).not.toContain("motion");
});
