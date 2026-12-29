import { type BoardSwatch, boardPalette, collage, type Direction, type Lang } from "@criativa/motor";
import type { Notes } from "../data/notes.ts";
import type { Ui } from "../i18n/ui.ts";
import { directionLine } from "./explain.ts";
import type { Frame } from "./view.ts";

/** Área das fotos na prancha, na proporção do arquivo de 1920 por 1080. */
export const PHOTO_AREA = { width: 1200, height: 984, gap: 14 };
/** Mais do que isto ninguém lê, e a prancha vira relatório. */
const MOST_NOTES = 5;

export interface BoardContent {
  frames: Frame[];
  boxes: { x: number; y: number; w: number; h: number }[];
  direction: string;
  subjects: string[];
  avoid: string[];
  palette: BoardSwatch[];
  use: string[];
  care: string[];
}

export function boardContent(
  ui: Ui,
  notes: Notes,
  frames: Frame[],
  direction: Direction,
  label: (word: string) => string,
): BoardContent {
  // A foto escolhida pela pessoa abre a prancha; depois, a de maior nota.
  const chosen = frames
    .filter((frame) => frame.choice)
    .sort((a, b) => Number(b.choice === "yes") - Number(a.choice === "yes") || b.account.score - a.account.score)
    .slice(0, 8);
  const ratios = chosen.map(({ photo }) => photo.width / photo.height);
  return {
    frames: chosen,
    boxes: collage(ratios, PHOTO_AREA.width, PHOTO_AREA.height, PHOTO_AREA.gap),
    direction: directionLine(ui, direction),
    subjects: direction.subjects.map(({ word }) => label(word)),
    avoid: [...(direction.noPeople ? [ui.noPeople] : []), ...direction.avoid.map(({ word }) => label(word))],
    palette: chosen.length ? boardPalette(chosen.map((frame) => frame.photo)) : [],
    use: common(chosen.map(({ photo }) => photo.use)).map((code) => notes.use[code] ?? ""),
    care: common(chosen.map(({ photo }) => photo.care)).map((code) => notes.care[code] ?? ""),
  };
}

/** As fotos do acervo têm todas a mesma licença. As de fora dizem a sua. */
export function creditLine(ui: Ui, credit: Frame["photo"]["credit"]): string {
  return ui.credit.replace("{author}", credit.author).replace("{license}", licenseOf(credit));
}

export function licenseOf(credit: Frame["photo"]["credit"]): string {
  return credit.license ?? "CC BY 2.0";
}

/** O que se repete em mais fotos vem primeiro: é o que elas têm em comum. */
function common(codes: string[][]): string[] {
  const counts = new Map<string, number>();
  for (const code of codes.flat()) counts.set(code, (counts.get(code) ?? 0) + 1);
  return [...counts]
    .sort((a, b) => b[1] - a[1])
    .slice(0, MOST_NOTES)
    .map(([code]) => code);
}

/** Versão em texto, para colar no chamado ou na mensagem de quem vai desenhar. */
export function boardText(ui: Ui, lang: Lang, board: BoardContent): string {
  const block = (title: string, lines: string[]) =>
    lines.length ? `${title}\n${lines.map((line) => `- ${line}`).join("\n")}\n` : "";
  return [
    block(ui.direction, [board.direction].filter(Boolean)),
    block(ui.subject, board.subjects),
    block(ui.leftOut, board.avoid),
    block(
      ui.palette,
      board.palette.map(({ hex, share }) => `${hex.toUpperCase()} ${share.toLocaleString(lang, { style: "percent" })}`),
    ),
    block(ui.takeAway, board.use),
    block(ui.avoid, board.care),
    block(
      ui.credits,
      board.frames.flatMap(({ photo, alt }) =>
        photo.credit.author ? [`${alt} ${creditLine(ui, photo.credit)}. ${photo.credit.source}`] : [],
      ),
    ),
  ]
    .filter(Boolean)
    .join("\n");
}
