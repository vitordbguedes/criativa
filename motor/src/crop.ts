import { FREE_DETAIL, largestFree } from "./measure.ts";
import type { DetailGrid, Format, Photo, Rect } from "./types.ts";

export interface FormatRule {
  /** Largura dividida pela altura. */
  ratio: number;
  /** Quanto o formato depende de ter lugar para texto, de 0 a 1. */
  text: number;
}

/** Proporções usuais de cada peça. O outdoor brasileiro mais comum tem 9 por 3 metros. */
export const FORMAT_RULES: Record<Format, FormatRule> = {
  post: { ratio: 4 / 5, text: 0.3 },
  carousel: { ratio: 4 / 5, text: 0.4 },
  video: { ratio: 9 / 16, text: 0.2 },
  ooh: { ratio: 3, text: 0.5 },
  site: { ratio: 16 / 9, text: 0.5 },
  packaging: { ratio: 1, text: 0.3 },
  identity: { ratio: 1, text: 0.1 },
  event: { ratio: 2, text: 0.4 },
};

/** Área livre que já resolve um título: 20% da peça. */
const ENOUGH_FREE = 0.2;

export interface Crop {
  /** Janela sugerida, em fração da foto. */
  window: Rect;
  /** Quanto do detalhe da foto sobra dentro da janela. */
  kept: number;
  /** Onde cabe o título, em fração da foto. */
  free: Rect | null;
  /** O quanto a foto serve ao formato, de 0 a 1. */
  fit: number;
}

/**
 * Melhor corte da foto para um formato: a janela que perde menos detalhe,
 * supondo que o detalhe está no assunto e não no fundo.
 */
export function fitFormat(photo: Pick<Photo, "width" | "height" | "detail">, rule: FormatRule): Crop {
  const own = photo.width / photo.height;
  const { detail } = photo;
  const wide = own > rule.ratio;
  const w = wide ? rule.ratio / own : 1;
  const h = wide ? 1 : own / rule.ratio;
  const along = wide ? sumBy(detail, "cols") : sumBy(detail, "rows");
  const total = along.reduce((sum, value) => sum + value, 0) || 1;
  const size = wide ? w : h;

  let best = { at: (1 - size) / 2, kept: covered(along, (1 - size) / 2, size) / total };
  const steps = 24;
  for (let i = 0; i <= steps; i++) {
    const at = ((1 - size) * i) / steps;
    const kept = covered(along, at, size) / total;
    // Só sai do centro se ganhar de verdade.
    if (kept > best.kept + 0.01) best = { at, kept };
  }

  const window = wide ? { x: best.at, y: 0, w, h } : { x: 0, y: best.at, w, h };
  const free = freeInside(detail, window);
  const room = free ? Math.min(1, (free.w * free.h) / (window.w * window.h) / ENOUGH_FREE) : 0;
  return { window, kept: best.kept, free, fit: (1 - rule.text) * best.kept + rule.text * room };
}

function sumBy({ cols, rows, cells }: DetailGrid, axis: "cols" | "rows"): number[] {
  const sums = new Array<number>(axis === "cols" ? cols : rows).fill(0);
  cells.forEach((cell, i) => {
    const at = axis === "cols" ? i % cols : Math.floor(i / cols);
    sums[at] = (sums[at] as number) + cell;
  });
  return sums;
}

/** Soma da faixa que vai de `at` a `at + size`, contando pedaços de célula. */
function covered(sums: number[], at: number, size: number): number {
  const from = at * sums.length;
  const to = (at + size) * sums.length;
  return sums.reduce((total, sum, i) => total + sum * Math.max(0, Math.min(to, i + 1) - Math.max(from, i)), 0);
}

function freeInside({ cols, rows, cells }: DetailGrid, window: Rect): Rect | null {
  const x0 = Math.round(window.x * cols);
  const y0 = Math.round(window.y * rows);
  const x1 = Math.max(x0 + 1, Math.round((window.x + window.w) * cols));
  const y1 = Math.max(y0 + 1, Math.round((window.y + window.h) * rows));
  const inside: DetailGrid = { cols: x1 - x0, rows: y1 - y0, cells: [] };
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) inside.cells.push(cells[y * cols + x] as number);
  const free = largestFree(inside, FREE_DETAIL);
  if (!free) return null;
  return {
    x: (x0 + free.x * inside.cols) / cols,
    y: (y0 + free.y * inside.rows) / rows,
    w: (free.w * inside.cols) / cols,
    h: (free.h * inside.rows) / rows,
  };
}
