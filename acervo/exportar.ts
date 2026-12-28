/**
 * Junta as fichas escritas à mão, as medidas dos pixels e o crédito de cada
 * foto, e grava tudo o que o site carrega.
 *
 *   node acervo/exportar.ts <pasta de dados>
 */
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { availableParallelism } from "node:os";
import {
  type AxisValues,
  type CatalogPhoto,
  LANGS,
  type Lang,
  MEASURE_SIZE,
  measure,
  pack,
  type Ruler,
  toAxes,
} from "@criativa/motor";
import sharp from "sharp";
import { pixelsOf } from "./fotos.ts";

/** Uma linha por foto: o que só dá para saber olhando. */
interface Card {
  id: string;
  /** gente, movimento e plano, de 0 a 1 */
  scene: [people: number, motion: number, distance: number];
  use: string[];
  care: string[];
  alt: Record<Lang, string>;
}

interface Candidate {
  id: string;
  autor: string;
  autor_url: string;
  titulo: string;
  origem: string;
}

/** Grade do quadro com todas as fotos. A cena do site usa os mesmos números. */
const ATLAS = { cols: 21, rows: 20, w: 96, h: 72 };

const [folder] = process.argv.slice(2);
if (!folder) throw new Error("Falta a pasta de dados");
const here = (path: string) => new URL(path, import.meta.url);
const read = async (path: URL | string) => JSON.parse(await readFile(path, "utf8"));

const cards: Card[] = [];
for (const file of (await readdir(here("fichas"))).sort()) cards.push(...(await read(here(`fichas/${file}`))));
const ids = new Set(cards.map((card) => card.id));
if (ids.size !== cards.length) throw new Error("Há foto repetida nas fichas");

const sources = new Map((await read(`${folder}/candidatas.json`)).map((row: Candidate) => [row.id, row]));
const embeddings: Record<string, number[]> = await read(`${folder}/semelhanca.json`);
const ruler: Ruler = await read(here("regua.json"));
const images = here("../site/public/acervo/");
const data = here("../site/public/dados/");
await rm(images, { recursive: true, force: true });
for (const url of [new URL("p/", images), new URL("g/", images), data]) await mkdir(url, { recursive: true });

const photos: CatalogPhoto[] = new Array(cards.length);
const queue = [...cards.keys()];
await Promise.all(
  Array.from({ length: availableParallelism() }, async () => {
    for (let at = queue.shift(); at !== undefined; at = queue.shift()) {
      const card = cards[at] as Card;
      const source = sources.get(card.id) as Candidate | undefined;
      const embedding = embeddings[card.id];
      if (!source || !embedding) throw new Error(`Falta origem ou vetor da foto ${card.id}`);
      const path = `${folder}/fotos/${card.id}.jpg`;
      const { raw, palette, detail } = measure(await pixelsOf(path, MEASURE_SIZE));
      const [people, motion, distance] = card.scene;
      const image = sharp(path).rotate().toColourspace("srgb");
      const { width, height } = await image.metadata();
      await image
        .clone()
        .resize({ height: 300 })
        .webp({ quality: 74 })
        .toFile(pathOf(images, `p/${card.id}.webp`));
      await image
        .clone()
        .resize({ height: 900, width: 1280, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 74 })
        .toFile(pathOf(images, `g/${card.id}.webp`));
      const axes = { ...toAxes(raw, ruler), people, motion, distance };
      photos[at] = {
        id: card.id,
        width: width as number,
        height: height as number,
        axes,
        palette,
        detail,
        embedding,
        credit: { author: source.autor, authorUrl: source.autor_url, title: source.titulo, source: source.origem },
        use: card.use,
        care: [...card.care, ...warnings(axes, (width as number) / (height as number))],
      };
    }
  }),
);

// Todas as fotos num quadro só: a cena em 3D desenha o acervo inteiro com uma textura.
await sharp({ create: { width: ATLAS.cols * ATLAS.w, height: ATLAS.rows * ATLAS.h, channels: 3, background: "#000" } })
  .composite(
    await Promise.all(
      cards.map(async (card, at) => ({
        input: await sharp(`${folder}/fotos/${card.id}.jpg`)
          .rotate()
          .toColourspace("srgb")
          .resize({ width: ATLAS.w, height: ATLAS.h, fit: "cover", position: "attention" })
          .toBuffer(),
        left: (at % ATLAS.cols) * ATLAS.w,
        top: Math.floor(at / ATLAS.cols) * ATLAS.h,
      })),
    ),
  )
  .webp({ quality: 68 })
  .toFile(pathOf(images, "todas.webp"));

await writeFile(new URL("acervo.json", data), JSON.stringify(photos.map(pack)));
for (const lang of LANGS) {
  const alt = Object.fromEntries(cards.map((card) => [card.id, card.alt[lang]]));
  await writeFile(new URL(`fotos.${lang}.json`, data), JSON.stringify(alt));
}

const credits = photos.map(({ id, credit }) => {
  const title = credit.title.replace(/[[\]|*_<>]/g, " ").trim() || "sem título";
  return `| ${id} | [${title}](${credit.source}) | [${credit.author.replace(/[[\]|*_<>]/g, " ")}](${credit.authorUrl}) |`;
});
await writeFile(
  here("../CREDITOS.md"),
  `# Créditos das fotos\n\nAs ${photos.length} fotos do acervo vêm do conjunto Open Images e têm licença [Creative Commons Atribuição 2.0](https://creativecommons.org/licenses/by/2.0/). Foram reduzidas e convertidas para WebP, sem outra alteração. Este arquivo é gerado por \`acervo/exportar.ts\`.\n\n| Foto | Título e origem | Autoria |\n| --- | --- | --- |\n${credits.join("\n")}\n`,
);
console.log(`${photos.length} fotos exportadas`);

/** Cuidados que saem da conta, e não do olho. Os limites são a posição da foto na régua. */
function warnings(axes: AxisValues, ratio: number): string[] {
  const rules: [boolean, string][] = [
    [axes.light < 0.12, "dark"],
    [axes.light > 0.93, "bright"],
    [axes.air < 0.15, "busy"],
    [axes.color > 0.92, "color"],
    [axes.contrast < 0.12, "soft"],
    [ratio < 0.8, "vert"],
    [ratio > 1.6, "horiz"],
  ];
  return rules.filter(([applies]) => applies).map(([, code]) => code);
}

function pathOf(base: URL, name: string): string {
  return new URL(name, base).pathname;
}
