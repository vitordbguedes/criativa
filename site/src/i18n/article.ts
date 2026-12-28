import type { Lang } from "@criativa/motor";
import { en } from "./article.en.ts";
import { es } from "./article.es.ts";
import { fr } from "./article.fr.ts";
import { it } from "./article.it.ts";
import { pt } from "./article.pt.ts";

export interface Text {
  skip: string;
  languages: string;
  code: string;
  footer: string;
  /** Assinatura do topo: "{by} Vitor✦". */
  by: string;
  portfolio: string;
  copyright: string;
  /** Aparece no lugar da ferramenta enquanto o acervo não está em public/dados. */
  pending: string;
  /** Maquete do topo: a leitura do primeiro briefing de exemplo. */
  model: { label: string; caption: string; aria: string };
  problem: {
    title: string;
    body: string[];
    source: string;
    ask: string;
    words: [string, string, string];
    answer: string;
  };
  decide: {
    title: string;
    intro: string;
    steps: [name: string, text: string][];
    who: string;
    roles: [who: string, what: string][];
  };
  evidence: {
    title: string;
    intro: string;
    /** Frases com {campo}, preenchidas com avaliacao/resultados.json. */
    reading: {
      title: string;
      text: string;
      rows: Record<"axes" | "avoid" | "subjects", string>;
      precision: string;
      recall: string;
    };
    order: {
      title: string;
      text: string;
      rows: Record<"full" | "noVeto" | "subject" | "mood" | "words" | "random", string>;
      axis: string;
    };
    learning: { title: string; text: string; axis: string; unit: string };
    honest: string;
    more: string;
  };
  limits: { title: string; items: string[] };
  next: { title: string; body: string; measures: string[] };
  record: { title: string; rows: [name: string, value: string][] };
}

export const TEXT: Record<Lang, Text> = { pt, en, es, it, fr };
