import { describe, expect, it } from "vitest";
import { account, dot, rank, vary } from "../src/index.ts";
import { direction, index, photo } from "./helpers.ts";

describe("nota", () => {
  const words = index({ padeiro: { 0: 0.9 }, forno: { 0: 0.6, 1: 0.8 } });
  const asked = direction({
    subjects: [
      { word: "padeiro", weight: 1 },
      { word: "forno", weight: 1 },
    ],
    targets: { temperature: { value: 0.9, weight: 1 } },
    format: "ooh",
  });

  it("as parcelas somam a nota e os pesos somam 1", () => {
    const result = account(photo("a", { temperature: 0.8 }), 0, asked, words);
    expect(result.parts.reduce((sum, part) => sum + part.points, 0)).toBeCloseTo(result.score, 6);
    expect(result.parts.reduce((sum, part) => sum + part.weight, 0)).toBeCloseTo(1, 6);
  });

  it("fica entre 0 e 100", () => {
    for (const temperature of [0, 0.5, 1]) {
      const { score } = account(photo("a", { temperature }), 0, asked, words);
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(100);
    }
  });

  it("mais perto do pedido, nota maior", () => {
    const near = account(photo("a", { temperature: 0.9 }), 0, asked, words).score;
    const far = account(photo("a", { temperature: 0.2 }), 0, asked, words).score;
    expect(near).toBeGreaterThan(far);
  });

  it("acertar um assunto em cheio vale mais do que tocar em dois de leve", () => {
    const links = index({ padeiro: { 0: 1, 1: 0.45 }, forno: { 1: 0.45 } });
    const only = direction({ subjects: asked.subjects });
    expect(account(photo("a"), 0, only, links).score).toBeGreaterThan(account(photo("b"), 1, only, links).score);
  });

  it("sem assunto no briefing, a parte de assunto não entra na conta", () => {
    const { parts } = account(photo("a"), 0, direction({ targets: asked.targets }), words);
    expect(parts.map((part) => part.name)).toEqual(["mood"]);
    expect(parts[0]?.weight).toBe(1);
  });

  it("as marcas nunca apagam o briefing", () => {
    const liked = Array.from({ length: 30 }, () => [1, 0]);
    const { parts } = account(photo("a"), 0, asked, words, { liked, disliked: [] });
    expect(parts.find((part) => part.name === "marks")?.weight).toBeLessThanOrEqual(0.35);
  });
});

describe("folha", () => {
  it("o veto elimina, mesmo que a foto tivesse a maior nota", () => {
    const words = index({ clinica: { 0: 1, 1: 0.6 }, hospital: { 0: 0.8 } });
    const asked = direction({ subjects: [{ word: "clinica", weight: 1 }], avoid: [{ word: "hospital", weight: 1 }] });
    const sheet = rank([photo("a"), photo("b")], asked, words, { size: 5 });
    expect(sheet.picks.map((pick) => pick.photo.id)).toEqual(["b"]);
    expect(sheet.vetoed).toMatchObject([{ photo: { id: "a" }, because: "hospital" }]);
    expect(sheet.counts).toEqual({ all: 2, allowed: 1, onSubject: 1 });
  });

  it("'sem pessoas' tira quem tem gente e aceita a figura minúscula na paisagem", () => {
    const photos = [photo("a", { people: 1 }), photo("b", { people: 0.25 }), photo("c", { people: 0 })];
    const sheet = rank(photos, direction({ noPeople: true }), index({}), { size: 5 });
    expect(sheet.picks.map((pick) => pick.photo.id).sort()).toEqual(["b", "c"]);
  });

  it("foto recusada sai e a próxima entra no lugar", () => {
    const photos = [photo("a"), photo("b"), photo("c")];
    const sheet = rank(photos, direction(), index({}), { size: 2, out: new Set(["a"]) });
    expect(sheet.picks.map((pick) => pick.photo.id).sort()).toEqual(["b", "c"]);
  });

  it("troca a segunda foto igual por uma diferente quase tão boa", () => {
    const score = { parts: [], axes: [], words: [] };
    const pool = [
      { photo: photo("a", {}, { embedding: [1, 0] }), position: 0, account: { ...score, score: 90 } },
      { photo: photo("b", {}, { embedding: [1, 0] }), position: 1, account: { ...score, score: 89 } },
      { photo: photo("c", {}, { embedding: [0, 1] }), position: 2, account: { ...score, score: 80 } },
    ];
    expect(vary(pool, 2).map((pick) => pick.photo.id)).toEqual(["a", "c"]);
    expect(vary(pool, 2, 1).map((pick) => pick.photo.id)).toEqual(["a", "b"]);
  });

  it("a mesma entrada dá sempre a mesma folha", () => {
    const photos = Array.from({ length: 60 }, (_, i) => photo(`p${i}`, { light: ((i * 7) % 10) / 10 }));
    const asked = direction({ targets: { light: { value: 0.1, weight: 1 } } });
    const ids = () => rank(photos, asked, index({}), { size: 24 }).picks.map((pick) => pick.photo.id);
    expect(ids()).toEqual(ids());
    expect(new Set(ids()).size).toBe(24);
  });

  it("produto entre vetores", () => expect(dot([1, 2], [3, 4])).toBe(11));
});
