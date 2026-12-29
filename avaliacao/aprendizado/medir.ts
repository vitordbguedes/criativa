import { AXES, type AxisValues, dot, learn, type Mark, type Photo, rank, readBrief } from "@criativa/motor";
import { catalog, wordsOf } from "../dados.ts";
import { GOLD } from "../leitura/medir.ts";
import { random } from "../ordem/variantes.ts";

/**
 * Diretores de arte simulados. Cada um tem um gosto que a ferramenta não vê:
 * três eixos com um valor preferido e uma foto do acervo de que gosta muito. A
 * cada rodada ele marca a melhor ou a pior foto da folha que ainda não marcou.
 */
const PEOPLE = 60;
const MARKS = 8;
const SHEET = 24;
/** Uma pessoa não acerta sempre o próprio gosto: uma em cada dez marcas sai trocada. */
const SLIP = 0.1;

export function measureLearning() {
  const photos = catalog();
  const byId = new Map(photos.map((photo) => [photo.id, photo]));
  const curve = new Array(MARKS + 1).fill(0) as number[];
  const cases = GOLD.filter((gold) => gold.split === "test");

  for (let person = 0; person < PEOPLE; person++) {
    const next = random(7000 + person);
    const gold = cases[person % cases.length] as (typeof cases)[number];
    const words = wordsOf(gold.lang);
    const { direction } = readBrief(gold.text, gold.lang, words);
    const allowed = rank(photos, direction, words, { size: photos.length }).picks;
    const taste = tasteOf(photos, next);
    // O gosto age dentro do que o briefing pediu: metade do valor é a nota sem marcas, metade é gosto.
    const worth = new Map(allowed.map(({ photo, account }) => [photo.id, account.score / 100 + taste(photo)]));
    const best = new Set(
      [...worth]
        .sort((a, b) => b[1] - a[1])
        .slice(0, SHEET)
        .map(([id]) => id),
    );

    const marks: Mark[] = [];
    for (let round = 0; round <= MARKS; round++) {
      const learned = learn(direction, marks, [], {}, byId);
      const out = new Set(marks.filter((mark) => mark.kind === "no").map((mark) => mark.id));
      const sheet = rank(photos, learned.direction, words, { size: SHEET, taste: learned.taste, out }).picks;
      curve[round] = (curve[round] as number) + sheet.filter(({ photo }) => best.has(photo.id)).length;
      const open = sheet
        .filter(({ photo }) => !marks.some((mark) => mark.id === photo.id))
        .sort((a, b) => (worth.get(b.photo.id) as number) - (worth.get(a.photo.id) as number));
      // Duas aprovadas para cada recusada, que é como se costuma marcar uma folha.
      const kind = (round % 3 === 2) !== next() < SLIP ? "no" : "yes";
      const chosen = round % 3 === 2 ? open.at(-1) : open[0];
      if (chosen) marks.push({ id: chosen.photo.id, kind });
    }
  }
  return { people: PEOPLE, curve: curve.map((sum) => Math.round((sum / PEOPLE) * 10) / 10) };
}

function tasteOf(photos: Photo[], next: () => number): (photo: Photo) => number {
  const loved = photos[Math.floor(next() * photos.length)] as Photo;
  const liked: Partial<AxisValues> = {};
  while (Object.keys(liked).length < 3) liked[AXES[Math.floor(next() * AXES.length)] as keyof AxisValues] = next();
  return (photo) => {
    const gaps = Object.entries(liked).map(([axis, value]) => Math.abs(photo.axes[axis as keyof AxisValues] - value));
    const mood = 1 - gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length;
    return 0.6 * mood + 0.4 * Math.max(0, dot(photo.embedding, loved.embedding));
  };
}

if (import.meta.main) console.log(measureLearning());
