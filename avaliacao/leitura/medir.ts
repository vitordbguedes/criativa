/**
 * Compara a leitura por regra com o gabarito escrito antes do léxico.
 *
 *   node avaliacao/leitura/medir.ts            só os briefings de trabalho
 *   node avaliacao/leitura/medir.ts --prova    os de prova, que não orientam ajuste
 */
import { readFileSync } from "node:fs";
import { type Axis, fold, type Lang, readBrief, type Side } from "@criativa/motor";
import { wordsOf } from "../dados.ts";

export interface Gold {
  id: string;
  lang: Lang;
  split: "dev" | "test";
  format: string | null;
  text: string;
  axes: Partial<Record<Axis, Side>>;
  /** Eixos em que duas pessoas razoáveis discordariam: não contam nem a favor nem contra. */
  maybe: Axis[];
  subjects: string[];
  avoid: string[];
}

export const GOLD: Gold[] = JSON.parse(readFileSync(new URL("briefings.json", import.meta.url), "utf8"));

interface Tally {
  hit: number;
  said: number;
  due: number;
}

const rate = ({ hit, said, due }: Tally) => ({ precision: said ? hit / said : 0, recall: due ? hit / due : 0 });

export function measureReading(split: Gold["split"], show = false) {
  const axes: Tally = { hit: 0, said: 0, due: 0 };
  const avoid: Tally = { hit: 0, said: 0, due: 0 };
  const subjects: Tally = { hit: 0, said: 0, due: 0 };
  const cases = GOLD.filter((gold) => gold.split === split);
  for (const gold of cases) {
    const words = wordsOf(gold.lang);
    const { direction } = readBrief(gold.text, gold.lang, words);
    const wrong: string[] = [];

    const said = Object.entries(direction.targets).flatMap(([axis, target]) =>
      gold.maybe.includes(axis as Axis) || Math.abs(target.value - 0.5) < 0.1
        ? []
        : [[axis, target.value < 0.5 ? "low" : "high"] as const],
    );
    const due = Object.entries(gold.axes);
    axes.said += said.length;
    axes.due += due.length;
    for (const [axis, side] of said) {
      if (gold.axes[axis as Axis] === side) axes.hit++;
      else wrong.push(`eixo a mais: ${axis} ${side}`);
    }
    for (const [axis, side] of due) {
      if (!said.some(([name, value]) => name === axis && value === side))
        wrong.push(`eixo que faltou: ${axis} ${side}`);
    }

    const compare = (name: string, tally: Tally, found: string[], expected: string[]) => {
      const keys = expected.map((word) => words.find(fold(word)) ?? fold(word));
      tally.said += found.length;
      tally.due += keys.length;
      for (const word of found) {
        if (keys.some((key) => same(key, word))) continue;
        wrong.push(`${name} a mais: ${word}`);
      }
      for (const key of keys) {
        if (found.some((word) => same(key, word))) tally.hit++;
        else wrong.push(`${name} que faltou: ${key}`);
      }
    };
    compare(
      "evitar",
      avoid,
      direction.avoid.map(({ word }) => word),
      gold.avoid,
    );
    compare(
      "assunto",
      subjects,
      direction.subjects.map(({ word }) => word),
      gold.subjects,
    );
    if (show && wrong.length) console.log(`${gold.id}\n  ${wrong.join("\n  ")}`);
  }
  return {
    total: GOLD.length,
    test: cases.length,
    rows: { axes: rate(axes), avoid: rate(avoid), subjects: rate(subjects) },
  };
}

/** "Café gelado" responde ao gabarito "café": é a mesma coisa dita com mais detalhe. */
function same(a: string, b: string): boolean {
  return a === b || ` ${a} `.includes(` ${b} `) || ` ${b} `.includes(` ${a} `);
}

if (import.meta.main) {
  const final = process.argv.includes("--prova");
  const { rows } = measureReading(final ? "test" : "dev", !final);
  for (const [name, { precision, recall }] of Object.entries(rows)) {
    console.log(`${name.padEnd(9)} precisão ${precision.toFixed(2)}  cobertura ${recall.toFixed(2)}`);
  }
}
