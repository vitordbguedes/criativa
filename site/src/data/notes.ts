import type { Lang } from "@criativa/motor";
import { en } from "./notes.en.ts";
import { es } from "./notes.es.ts";
import { fr } from "./notes.fr.ts";
import { it } from "./notes.it.ts";
import { pt } from "./notes.pt.ts";

/**
 * O que aproveitar de cada foto e o que não levar, em frases reutilizáveis.
 * Cada foto aponta para códigos, e não para texto solto: a mesma observação
 * aparece igual nos cinco idiomas e dá para contar o que se repete na prancha.
 */
export interface Notes {
  use: Record<string, string>;
  care: Record<string, string>;
}

const NOTES: Record<Lang, Notes> = { pt, en, es, it, fr };

export function notesOf(lang: Lang): Notes {
  return NOTES[lang];
}
