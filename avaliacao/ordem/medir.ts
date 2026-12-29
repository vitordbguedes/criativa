import { readFileSync } from "node:fs";
import { BRIEFS, drawnFor, firstOf, type Variant } from "./variantes.ts";

/** 0 não serve, 1 lembra de longe, 2 serve, 3 é o que o briefing pede. */
const GOOD = 2;
const FILE = new URL("julgamentos.json", import.meta.url);

/** Média de fotos adequadas entre as seis primeiras de cada variante. */
export function measureOrder() {
  const grades: Record<string, Record<string, number>> = JSON.parse(readFileSync(FILE, "utf8"));
  const sums: Record<Variant | "random", number> = { full: 0, noVeto: 0, subject: 0, mood: 0, words: 0, random: 0 };
  const missing: string[] = [];
  for (const gold of BRIEFS) {
    const own = grades[gold.id] ?? {};
    for (const [name, ids] of Object.entries(firstOf(gold))) {
      for (const id of ids) {
        if (own[id] === undefined) missing.push(`${gold.id} ${id}`);
        else if (own[id] >= GOOD) sums[name as Variant]++;
      }
    }
    for (const id of drawnFor(gold.id)) {
      if (own[id] === undefined) missing.push(`${gold.id} ${id}`);
      else if (own[id] >= GOOD) sums.random++;
    }
  }
  const rows = Object.fromEntries(
    Object.entries(sums).map(([name, sum]) => [name, Math.round((sum / BRIEFS.length) * 10) / 10]),
  ) as typeof sums;
  const judged = BRIEFS.reduce((sum, gold) => sum + Object.keys(grades[gold.id] ?? {}).length, 0);
  return { briefs: BRIEFS.length, judged, rows, missing };
}
