import { describe, expect, it } from "vitest";
import { LANGS, type Lang, readBrief, type Vocabulary } from "../src/index.ts";
import { fold } from "../src/text.ts";

/** Aceita as palavras citadas e nada mais. */
function knows(...words: string[]): Vocabulary {
  const known = new Set(words.map(fold));
  return {
    find: (word) => (known.has(word) ? word : null),
    isVisual: () => true,
    longest: Math.max(1, ...words.map((word) => word.split(" ").length)),
  };
}

const none = knows();
const read = (text: string, vocabulary = none, lang: Lang = "pt") => readBrief(text, lang, vocabulary).direction;
const names = (terms: { word: string }[]) => terms.map((term) => term.word).sort();

describe("clima", () => {
  it("leva a pista para o lado certo do eixo", () => {
    const { targets } = read("Luz dura, cidade escura, poucas cores");
    expect(targets.contrast?.value).toBeGreaterThan(0.8);
    expect(targets.light?.value).toBeLessThan(0.2);
    expect(targets.color?.value).toBeLessThan(0.2);
  });

  it("prefere a expressão inteira: 'luz baixa' não é 'luz'", () => {
    expect(read("Quero luz baixa").targets.light?.value).toBeLessThan(0.2);
  });

  it("pista fraca move menos do que pista forte", () => {
    const weak = read("cinza e forte").targets.contrast;
    const strong = read("luz dura").targets.contrast;
    expect(weak?.weight).toBeLessThan(strong?.weight ?? 0);
    expect(weak?.value).toBeLessThan(strong?.value ?? 0);
  });

  it("duas pistas contrárias se anulam em vez de vencer a última", () => {
    const { targets } = read("Quente e frio");
    expect(targets.temperature?.value).toBe(0.5);
    expect(targets.temperature?.weight).toBe(0);
  });

  it("'muito' reforça e 'um pouco' enfraquece", () => {
    const weight = (text: string) => read(text).targets.color?.weight ?? 0;
    expect(weight("muito colorido")).toBeGreaterThan(weight("colorido"));
    expect(weight("um pouco colorido")).toBeLessThan(weight("colorido"));
  });
});

describe("o que evitar", () => {
  const words = knows("hospital", "jaleco", "capacete", "obra", "terno", "mão", "aperto de mão", "biblioteca", "vela");

  it("separa assunto de veto", () => {
    const { subjects, avoid } = read("Clínica sem parecer hospital. Nada de jaleco.", words);
    expect(names(avoid)).toEqual(["hospital", "jaleco"]);
    expect(subjects).toEqual([]);
  });

  it("nega a lista inteira quando ela fecha com 'e'", () => {
    expect(names(read("Evitar capacete, obra e terno.", words).avoid)).toEqual(["capacete", "obra", "terno"]);
  });

  it("depois da vírgula, clima é pedido novo e não item da lista", () => {
    const { avoid, targets } = read("Sem vela, luz natural e muito espaço vazio.", words);
    expect(names(avoid)).toEqual(["vela"]);
    expect(targets.light?.value).toBeGreaterThan(0.8);
    expect(targets.air?.value).toBeGreaterThan(0.8);
  });

  it("para no 'mas' e no fim da frase", () => {
    expect(read("Nada escuro, mas quente. Cores vivas.").targets).toMatchObject({
      light: { value: expect.closeTo(0.846, 2) },
      temperature: { value: expect.closeTo(0.9, 2) },
      color: { value: expect.closeTo(0.9, 2) },
    });
  });

  it("'nada escuro' pede claro, com menos força do que 'claro'", () => {
    const flipped = read("Nada escuro").targets.light;
    expect(flipped?.value).toBeGreaterThan(0.5);
    expect(flipped?.weight).toBeLessThan(read("Claro").targets.light?.weight ?? 0);
  });

  it("'sem perder a delicadeza' é pedido de delicadeza", () => {
    expect(read("Forte, sem perder a delicadeza").targets.contrast?.value).toBeLessThan(0.5);
  });

  it("nega 'aperto de mão' sem expulsar as mãos", () => {
    const { subjects, avoid } = read("Mão na massa. Sem aperto de mão.", words);
    expect(names(avoid)).toEqual(["aperto de mao"]);
    expect(names(subjects)).toEqual(["mao"]);
  });

  it("adjetivo colado num substantivo vetado não vira pedido", () => {
    const { avoid, targets } = read("Sem cara de biblioteca escura.", words);
    expect(names(avoid)).toEqual(["biblioteca"]);
    expect(targets.light).toBeUndefined();
  });

  it("'sem pessoas' é limite, não preferência", () => {
    const result = read("Paisagem ampla, sem pessoas.");
    expect(result.noPeople).toBe(true);
    expect(result.targets.people?.value).toBe(0);
  });
});

describe("assunto e formato", () => {
  it("ignora vocabulário de agência", () => {
    const words = knows("campanha", "carrossel", "marca", "padeiro");
    const { subjects, format } = read("Campanha em carrossel para uma marca de padeiro", words);
    expect(names(subjects)).toEqual(["padeiro"]);
    expect(format).toBe("carousel");
  });

  it("palavra que é clima e assunto conta nos dois, com peso dividido", () => {
    const { subjects, targets } = read("Noite na cidade", knows("noite", "cidade"));
    expect(targets.light?.value).toBeLessThan(0.2);
    expect(subjects.find((term) => term.word === "noite")?.weight).toBeLessThan(
      subjects.find((term) => term.word === "cidade")?.weight ?? 0,
    );
  });

  it("aponta o trecho exato do texto original, com acento", () => {
    const text = "Café à noite";
    const { evidence } = readBrief(text, "pt", knows("café"));
    expect(evidence.map(({ start, end }) => text.slice(start, end))).toEqual(["Café", "noite"]);
  });
});

describe("cinco idiomas", () => {
  const same: Record<Lang, string> = {
    pt: "Luz suave e quente, gente em movimento. Sem hospital.",
    en: "Soft and warm light, people in motion. No hospital.",
    es: "Luz suave y cálida, gente en movimiento. Sin hospital.",
    it: "Luce morbida e calda, gente in movimento. Senza ospedale.",
    fr: "Lumière douce et chaude, des gens en mouvement. Sans hôpital.",
  };
  const words = knows("hospital", "ospedale", "hôpital");

  it.each(LANGS)("o mesmo briefing em %s dá a mesma direção", (lang) => {
    const { targets, avoid } = read(same[lang], words, lang);
    expect(targets.contrast?.value).toBeLessThan(0.3);
    expect(targets.temperature?.value).toBeGreaterThan(0.7);
    expect(targets.people?.value).toBeGreaterThan(0.7);
    expect(targets.motion?.value).toBeGreaterThan(0.7);
    expect(avoid).toHaveLength(1);
  });

  it.each(LANGS)("texto vazio ou sem pista não inventa direção (%s)", (lang) => {
    for (const text of ["", "   ", "???", "12345"]) {
      expect(read(text, words, lang)).toEqual({ targets: {}, subjects: [], avoid: [], noPeople: false, format: null });
    }
  });
});
