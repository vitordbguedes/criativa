import type { Lang } from "@criativa/motor";
import { en } from "./ui.en.ts";
import { es } from "./ui.es.ts";
import { fr } from "./ui.fr.ts";
import { it } from "./ui.it.ts";
import { pt } from "./ui.pt.ts";
import type { Ui } from "./ui.ts";

export const UI: Record<Lang, Ui> = { pt, en, es, it, fr };
