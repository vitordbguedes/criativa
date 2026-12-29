import { fold } from "./text.ts";
import { AXES, type Axis, type Evidence, type Reading, type Side, type Target } from "./types.ts";
import type { WordIndex } from "./words.ts";

/**
 * O que o modelo de linguagem devolve quando o servidor está ligado. Ele só lê
 * o texto: veto, nota, ordem e explicação continuam sendo a regra deste pacote.
 */
export interface ModelReading {
  axes: { axis: Axis; side: Side; strong: boolean; quote: string }[];
  subjects: { word: string; quote: string }[];
  avoid: { word: string; quote: string }[];
  no_people: boolean;
  /** Busca em inglês para os bancos de imagem. */
  search: string;
}

const STRONG: Target = { value: 0.4, weight: 1 };
const MILD: Target = { value: 0.25, weight: 0.5 };

/**
 * Junta a leitura do modelo com a da regra. Todo item precisa citar um trecho
 * que existe no briefing. Sem trecho, o item cai: é assim que uma invenção do
 * modelo não chega à folha.
 */
export function mergeReading(text: string, model: ModelReading, rules: Reading, words: WordIndex): Reading {
  const evidence: Evidence[] = rules.evidence.filter((item) => item.kind === "format");
  const locate = (quote: string) => {
    const start = quote.trim() ? fold(text).indexOf(fold(quote.trim())) : -1;
    // `fold` só encurta ligaduras raras. Se o tamanho mudou, a posição não é confiável.
    if (start < 0 || fold(text).length !== text.length) return null;
    return { start, end: start + quote.trim().length };
  };

  const targets: Reading["direction"]["targets"] = {};
  for (const { axis, side, strong, quote } of model.axes) {
    const at = locate(quote);
    if (!at || !AXES.includes(axis)) continue;
    const { value, weight } = strong ? STRONG : MILD;
    targets[axis] = { value: 0.5 + (side === "high" ? value : -value), weight };
    evidence.push({ ...at, kind: "axis", axis, side, flipped: false });
  }

  const pick = (items: ModelReading["subjects"], kind: "subject" | "avoid") => {
    const found = new Set<string>();
    for (const { word, quote } of items) {
      const at = locate(quote);
      const key = at && words.find(fold(word));
      if (!at || !key || (kind === "subject" && !words.isVisual(key))) continue;
      found.add(key);
      evidence.push({ ...at, kind, word: key });
    }
    return found;
  };
  const avoid = pick(model.avoid, "avoid");
  // O que a regra mandou evitar continua fora, mesmo que o modelo tenha deixado passar.
  for (const item of rules.evidence) {
    if (item.kind === "avoid" && !avoid.has(item.word)) {
      avoid.add(item.word);
      evidence.push(item);
    }
  }
  const subjects = [...pick(model.subjects, "subject")].filter((word) => !avoid.has(word));
  const noPeople = model.no_people || rules.direction.noPeople;
  if (noPeople) targets.people = { value: 0, weight: 1 };

  return {
    direction: {
      targets,
      subjects: subjects.map((word) => ({ word, weight: 1 })),
      avoid: [...avoid].map((word) => ({ word, weight: 1 })),
      noPeople,
      format: rules.direction.format,
    },
    evidence: evidence.sort((a, b) => a.start - b.start || b.end - a.end),
  };
}

/** Foto de um banco externo, já no formato que o site mostra. */
export interface BankPhoto {
  id: string;
  bank: "Unsplash" | "Pexels";
  image: string;
  /** Endereço que avisa o banco quando a foto é escolhida. */
  chosen: string | null;
  width: number;
  height: number;
  alt: string;
  author: string;
  authorUrl: string;
  source: string;
}
