import { account, type Lang, type Mark } from "@criativa/motor";
import { examplesFor } from "../data/examples.ts";
import { catalogOf } from "../data/initial.ts";
import { compute } from "../studio/view.ts";

/**
 * O que a cena em 3D mostra. Tudo sai do motor, na montagem do site, com o
 * primeiro briefing de exemplo: nenhuma posição é inventada.
 */
export interface Plan {
  /** Três números por foto: onde ela fica quando a distância é a semelhança. */
  near: number[];
  /** Luz, cor e espaço livre, de 0 a 1. */
  axes: number[];
  /** Nota de 0 a 100. */
  score: number[];
  vetoed: number[];
  /** Fotos da folha, na ordem da nota, antes e depois das marcas. */
  sheet: number[];
  learned: number[];
  yes: number[];
  no: number[];
  question: [number, number] | null;
  /** As duas da pergunta chegam perto da câmera, então têm imagem própria. */
  close: { id: string; ratio: number }[];
  /** Para onde o briefing aponta em luz, cor e espaço livre. null quando ele não diz. */
  target: (number | null)[];
}

export interface Told {
  plan: Plan;
  /** Números que a legenda da cena cita. */
  facts: { all: number; vetoed: number; sheet: number; marks: number; changed: number };
}

const round = (value: number) => Math.round(value * 100) / 100;

export function tell(lang: Lang): Told {
  const catalog = catalogOf(lang);
  const [example] = examplesFor(lang);
  if (!example) throw new Error("Falta um exemplo");
  const at = new Map(catalog.photos.map((photo, i) => [photo.id, i]));
  const place = (id: string) => at.get(id) as number;
  const input = { brief: example.brief, format: example.format, answers: [], manual: {} };

  const first = compute(catalog, { ...input, marks: [] });
  // Uma pessoa que prefere gente e movimento, dentro do que a folha ofereceu.
  const byPeople = [...first.frames].sort((a, b) => taste(b.photo.axes) - taste(a.photo.axes));
  const marks: Mark[] = [
    ...byPeople.slice(0, 3).map(({ photo }) => ({ id: photo.id, kind: "yes" as const })),
    ...byPeople.slice(-1).map(({ photo }) => ({ id: photo.id, kind: "no" as const })),
  ];
  const second = compute(catalog, { ...input, marks });
  const before = new Set(first.frames.map(({ photo }) => photo.id));

  return {
    plan: {
      near: catalog.photos.flatMap((photo) => photo.embedding.slice(0, 3).map(round)),
      axes: catalog.photos.flatMap(({ axes }) => [axes.light, axes.color, axes.air].map(round)),
      score: catalog.photos.map((photo, i) => Math.round(account(photo, i, first.direction, catalog.words).score)),
      vetoed: first.vetoed.map(({ photo }) => place(photo.id)),
      sheet: first.frames.map(({ photo }) => place(photo.id)),
      learned: second.frames.map(({ photo }) => place(photo.id)),
      yes: marks.filter((mark) => mark.kind === "yes").map((mark) => place(mark.id)),
      no: marks.filter((mark) => mark.kind === "no").map((mark) => place(mark.id)),
      question: first.question && [place(first.question.low.id), place(first.question.high.id)],
      close: first.question
        ? [first.question.low, first.question.high].map(({ id, width, height }) => ({ id, ratio: width / height }))
        : [],
      target: (["light", "color", "air"] as const).map((axis) => first.direction.targets[axis]?.value ?? null),
    },
    facts: {
      all: catalog.photos.length,
      vetoed: first.vetoed.length,
      sheet: first.frames.length,
      marks: marks.length,
      changed: second.frames.filter(({ photo }) => !before.has(photo.id)).length,
    },
  };
}

function taste(axes: { people: number; motion: number }): number {
  return axes.people + axes.motion;
}
