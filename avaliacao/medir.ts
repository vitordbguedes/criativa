/**
 * Roda as três medidas e grava `resultados.json`, que o site mostra.
 *
 *   node avaliacao/medir.ts             confere se os números pioraram
 *   node avaliacao/medir.ts --gravar    grava os números novos
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { measureLearning } from "./aprendizado/medir.ts";
import { measureReading } from "./leitura/medir.ts";
import { measureOrder } from "./ordem/medir.ts";

const FILE = new URL("resultados.json", import.meta.url);
/** Oscilação aceita antes de a verificação falhar. */
const SLACK = 0.02;

const { missing, ...order } = measureOrder();
const now = { reading: measureReading("test"), order, learning: measureLearning() };

if (process.argv.includes("--gravar")) {
  // Foto nova entre as seis primeiras precisa de julgamento antes de o número valer.
  if (missing.length) throw new Error(`Faltam ${missing.length} julgamentos:\n${missing.join("\n")}`);
  const root = new URL("../", import.meta.url);
  execFileSync("npx", ["vitest", "run", "--reporter=json", "--outputFile=.vitest/total.json"], { cwd: root });
  const tests = JSON.parse(readFileSync(new URL(".vitest/total.json", root), "utf8")).numTotalTests as number;
  writeFileSync(FILE, `${JSON.stringify({ tests, ...now }, null, 2)}\n`);
  console.log(JSON.stringify({ tests, ...now }, null, 1));
} else {
  if (!existsSync(FILE)) throw new Error("Rode com --gravar primeiro");
  const before = JSON.parse(readFileSync(FILE, "utf8")) as typeof now;
  const worse: string[] = [];
  for (const [name, row] of Object.entries(before.reading.rows)) {
    const current = now.reading.rows[name as keyof typeof now.reading.rows];
    for (const key of ["precision", "recall"] as const) {
      if (current[key] < row[key] - SLACK) worse.push(`leitura, ${name}, ${key}: ${row[key]} → ${current[key]}`);
    }
  }
  if (now.order.rows.full < before.order.rows.full - 0.1 && !missing.length) {
    worse.push(`ordem: ${before.order.rows.full} → ${now.order.rows.full}`);
  }
  const last = (curve: number[]) => curve.at(-1) ?? 0;
  if (last(now.learning.curve) < last(before.learning.curve) - 0.5) worse.push("aprendizado");
  if (worse.length) {
    console.error(`Piorou:\n${worse.join("\n")}`);
    process.exit(1);
  }
  console.log(missing.length ? `Sem piora. ${missing.length} fotos novas sem julgamento.` : "Sem piora.");
}
