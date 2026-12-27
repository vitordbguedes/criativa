/**
 * Mede uma amostra das candidatas e grava a régua dos eixos.
 *
 * A régua sai das 17 mil fotos variadas, e não do acervo escolhido: "mais
 * escura que 80% das fotos" precisa ser verdade fora da nossa seleção.
 *
 *   node acervo/regua.ts <pasta de dados> [tamanho da amostra]
 */
import { readFile, writeFile } from "node:fs/promises";
import { availableParallelism } from "node:os";
import { buildRuler, MEASURE_SIZE, measure, type RawMeasures } from "@criativa/motor";
import { pixelsOf } from "./fotos.ts";

const [folder, amount = "3000"] = process.argv.slice(2);
if (!folder) throw new Error("Falta a pasta de dados");

const photos: { id: string }[] = JSON.parse(await readFile(`${folder}/candidatas.json`, "utf8"));
const step = Math.max(1, Math.floor(photos.length / Number(amount)));
const queue = photos.filter((_, i) => i % step === 0).map((photo) => photo.id);
const sample: RawMeasures[] = [];
const total = queue.length;

await Promise.all(
  Array.from({ length: availableParallelism() }, async () => {
    for (let id = queue.pop(); id; id = queue.pop()) {
      sample.push(measure(await pixelsOf(`${folder}/fotos/${id}.jpg`, MEASURE_SIZE)).raw);
    }
  }),
);

await writeFile(new URL("regua.json", import.meta.url), `${JSON.stringify(buildRuler(sample), null, 1)}\n`);
console.log(`Régua feita com ${sample.length} de ${total} fotos`);
