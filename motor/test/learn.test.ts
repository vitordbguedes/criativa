import { describe, expect, it } from "vitest";
import { ask, learn, type Mark, type Photo, rank } from "../src/index.ts";
import { direction, index, photo } from "./helpers.ts";

const byId = (...photos: Photo[]) => new Map(photos.map((item) => [item.id, item]));
const yes = (id: string): Mark => ({ id, kind: "yes" });
const no = (id: string): Mark => ({ id, kind: "no" });

describe("aprender com as marcas", () => {
  const dark1 = photo("d1", { light: 0.1, color: 0.1 });
  const dark2 = photo("d2", { light: 0.12, color: 0.9 });
  const bright = photo("b1", { light: 0.9, color: 0.5 });
  const photos = byId(dark1, dark2, bright);

  it("sem marca, a direção é a do briefing", () => {
    const asked = direction({ targets: { light: { value: 0.9, weight: 1 } } });
    expect(learn(asked, [], [], {}, photos).direction).toEqual(asked);
  });

  it("o alvo anda para as fotos aprovadas sem esquecer o briefing", () => {
    const asked = direction({ targets: { light: { value: 0.9, weight: 1 } } });
    const one = learn(asked, [yes("d1")], [], {}, photos).direction.targets.light?.value ?? 0;
    const two = learn(asked, [yes("d1"), yes("d2")], [], {}, photos).direction.targets.light?.value ?? 0;
    expect(one).toBeLessThan(0.9);
    expect(two).toBeLessThan(one);
    expect(two).toBeGreaterThan(0.12);
  });

  it("pesa mais o eixo em que as aprovadas concordam", () => {
    const { targets } = learn(direction(), [yes("d1"), yes("d2")], [], {}, photos).direction;
    expect(targets.light?.weight).toBeGreaterThan(targets.color?.weight ?? 0);
  });

  it("recusar uma foto clara afasta o alvo do claro", () => {
    const base = learn(direction(), [yes("d1"), yes("d2")], [], {}, photos).direction.targets.light;
    const after = learn(direction(), [yes("d1"), yes("d2"), no("b1")], [], {}, photos).direction.targets.light;
    expect(after?.value).toBeLessThan(base?.value ?? 0);
    expect(after?.weight).toBeGreaterThan(base?.weight ?? 0);
  });

  it("só recusas não inventam um alvo", () => {
    expect(learn(direction(), [no("b1")], [], {}, photos).direction.targets).toEqual({});
  });

  it("marca de foto que não existe mais é ignorada", () => {
    expect(learn(direction(), [yes("sumiu")], [], {}, photos).taste.liked).toEqual([]);
  });

  it("o ajuste feito com a mão vence", () => {
    const { targets } = learn(direction(), [yes("d1")], [], { light: 0.7 }, photos).direction;
    expect(targets.light?.value).toBe(0.7);
  });

  it("'tanto faz' tira o eixo da conta", () => {
    const asked = direction({ targets: { light: { value: 0.9, weight: 1 } } });
    expect(learn(asked, [], [{ axis: "light", side: null }], {}, photos).direction.targets.light).toBeUndefined();
  });

  it("nenhuma marca derruba 'sem pessoas'", () => {
    const crowd = photo("c", { people: 1 });
    const { targets } = learn(direction({ noPeople: true }), [yes("c")], [], {}, byId(crowd)).direction;
    expect(targets.people?.value).toBe(0);
  });
});

describe("pergunta", () => {
  const split = Array.from({ length: 20 }, (_, i) => photo(`s${i}`, { contrast: i % 2 ? 0.9 : 0.1 }));
  const top = (photos: Photo[], asked = direction()) => rank(photos, asked, index({}), { size: 20 }).picks;

  it("pergunta sobre o eixo que divide a folha", () => {
    const question = ask(top(split), direction(), []);
    expect(question?.axis).toBe("contrast");
    expect(question?.low.axes.contrast).toBeLessThan(question?.high.axes.contrast ?? 0);
  });

  it("não repete eixo já respondido", () => {
    expect(ask(top(split), direction(), [{ axis: "contrast", side: null }])).toBeNull();
  });

  it("não pergunta quando a folha já concorda", () => {
    const same = Array.from({ length: 20 }, (_, i) => photo(`s${i}`));
    expect(ask(top(same), direction(), [])).toBeNull();
  });

  it("prefere o que o briefing não disse", () => {
    const both = Array.from({ length: 20 }, (_, i) =>
      photo(`s${i}`, { contrast: i % 2 ? 0.9 : 0.1, light: i % 4 > 1 ? 0.9 : 0.1 }),
    );
    const asked = direction({ targets: { contrast: { value: 0.9, weight: 1.2 } } });
    expect(ask(top(both, asked), asked, [])?.axis).toBe("light");
  });

  it("mostra um par que muda no eixo e se parece no resto", () => {
    const twins = [
      photo("a", { contrast: 0.1, light: 0.5 }),
      photo("b", { contrast: 0.9, light: 0.5 }),
      photo("c", { contrast: 0.95, light: 1, color: 1, air: 1 }),
      ...Array.from({ length: 6 }, (_, i) => photo(`z${i}`, { contrast: 0.5 })),
    ];
    const question = ask(top(twins), direction(), []);
    expect([question?.low.id, question?.high.id]).toEqual(["a", "b"]);
  });
});
