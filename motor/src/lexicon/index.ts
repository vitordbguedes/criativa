import type { Lang } from "../types.ts";
import { en } from "./en.ts";
import { es } from "./es.ts";
import type { Lexicon } from "./format.ts";
import { fr } from "./fr.ts";
import { it } from "./it.ts";
import { pt } from "./pt.ts";

export const LEXICONS: Record<Lang, Lexicon> = { pt, en, es, it, fr };
export type { Lexicon };
