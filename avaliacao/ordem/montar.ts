/**
 * Junta as fotos de todas as variantes, embaralha e grava uma lista para
 * julgar. A lista não diz de qual variante cada foto veio.
 *
 *   node avaliacao/ordem/montar.ts <arquivo de saída>
 */
import { writeFileSync } from "node:fs";
import { BRIEFS, drawnFor, firstOf, shuffle } from "./variantes.ts";

const [target] = process.argv.slice(2);
if (!target) throw new Error("Falta o arquivo de saída");

const lists = BRIEFS.map((gold, at) => {
  const pool = [...new Set([...Object.values(firstOf(gold)).flat(), ...drawnFor(gold.id)])].sort();
  return { id: gold.id, text: gold.text, photos: shuffle(pool, 2000 + at) };
});
writeFileSync(target, JSON.stringify(lists, null, 1));
console.log(`${lists.length} briefings, ${lists.reduce((sum, list) => sum + list.photos.length, 0)} fotos para julgar`);
