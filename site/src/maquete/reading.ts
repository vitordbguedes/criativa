import { AXES, type Axis, type Lang, readBrief, type Side, type Vocabulary } from "@criativa/motor";
import { examplesFor } from "../data/examples.ts";

/**
 * O que a maquete do topo mostra: a leitura que o motor faz do primeiro
 * briefing de exemplo, calculada na montagem do site.
 *
 * O índice de palavras do acervo não está no repositório. Sem ele o leitor
 * ainda acha todas as pistas de clima do léxico; só assunto e veto dependem
 * do índice, e a maquete deixa os dois de fora.
 */
const NO_INDEX: Vocabulary = { find: () => null, isVisual: () => false, longest: 1 };

/** Alvo de um eixo: [eixo, valor de 0 a 1, peso]. */
export type Pull = [axis: Axis, value: number, weight: number];

/** Palavra do briefing que moveu um eixo. */
export interface Landing {
  start: number;
  end: number;
  axis: Axis;
  side: Side;
  /** Etapa da leitura em que ela entra. Palavras que terminam no mesmo ponto entram juntas. */
  stage: number;
}

export interface Model {
  name: string;
  brief: string;
  landings: Landing[];
  /** Alvos depois de cada etapa. A última é a leitura do briefing inteiro. */
  stages: Pull[][];
}

const pulls = (text: string, lang: Lang): Pull[] => {
  const { targets } = readBrief(text, lang, NO_INDEX).direction;
  return AXES.flatMap((axis) => {
    const target = targets[axis];
    return target ? [[axis, target.value, target.weight] as Pull] : [];
  });
};

export function modelOf(lang: Lang): Model {
  const [example] = examplesFor(lang);
  if (!example) throw new Error("Falta um exemplo");
  const { brief, name } = example;
  const { evidence } = readBrief(brief, lang, NO_INDEX);
  const ends = [...new Set(evidence.flatMap((item) => (item.kind === "axis" ? [item.end] : [])))].sort((a, b) => a - b);
  const landings = evidence.flatMap((item) =>
    item.kind === "axis"
      ? [{ start: item.start, end: item.end, axis: item.axis, side: item.side, stage: ends.indexOf(item.end) }]
      : [],
  );
  // Cada etapa é o motor lendo o texto até a palavra que acabou de cair.
  const stages = ends.map((end, index) => pulls(index === ends.length - 1 ? brief : brief.slice(0, end), lang));
  return { name, brief, landings, stages };
}

/** Pedaços do briefing, com a palavra que pesou marcada pela etapa em que entra. */
export function piecesOf({ brief, landings }: Model): { text: string; stage: number | null }[] {
  const pieces: { text: string; stage: number | null }[] = [];
  let at = 0;
  for (const { start, end, stage } of landings) {
    if (start < at) continue;
    if (start > at) pieces.push({ text: brief.slice(at, start), stage: null });
    pieces.push({ text: brief.slice(start, end), stage });
    at = end;
  }
  if (at < brief.length) pieces.push({ text: brief.slice(at), stage: null });
  return pieces;
}
