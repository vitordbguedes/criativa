import { AXES, type AxisValues, type Photo } from "./types.ts";

export interface Credit {
  author: string;
  authorUrl: string;
  title: string;
  source: string;
  /** Vazio nas fotos do acervo, que têm todas a mesma licença. */
  license?: string;
}

/** Foto do acervo: as medidas do motor mais o que o site mostra dela. */
export interface CatalogPhoto extends Photo {
  credit: Credit;
  /** Códigos do que vale aproveitar e do que não levar. O texto fica por idioma. */
  use: string[];
  care: string[];
}

/** Como a foto viaja até o navegador: valores curtos, sem repetir nome de campo. */
export type PackedPhoto = [
  id: string,
  width: number,
  height: number,
  axes: number[],
  palette: [hex: string, share: number][],
  detail: string,
  embedding: string,
  credit: [author: string, authorUrl: string, title: string, source: string],
  use: string[],
  care: string[],
];

export function pack(photo: CatalogPhoto): PackedPhoto {
  const { detail, credit } = photo;
  return [
    photo.id,
    photo.width,
    photo.height,
    AXES.map((axis) => Math.round(photo.axes[axis] * 100)),
    photo.palette.map(({ hex, share }) => [hex, Math.round(share * 100)]),
    `${detail.cols}x${detail.rows}:${detail.cells.map((cell) => Math.round(cell * 35).toString(36)).join("")}`,
    photo.embedding.map((value) => (Math.round(value * 127) & 255).toString(16).padStart(2, "0")).join(""),
    [credit.author, credit.authorUrl, credit.title, credit.source],
    photo.use,
    photo.care,
  ];
}

export function unpack(packed: PackedPhoto): CatalogPhoto {
  const [id, width, height, axes, palette, detail, embedding, credit, use, care] = packed;
  const [size = "", cells = ""] = detail.split(":");
  const [cols = 0, rows = 0] = size.split("x").map(Number);
  const vector = (embedding.match(/../g) ?? []).map((byte) => {
    const value = Number.parseInt(byte, 16);
    return value > 127 ? value - 256 : value;
  });
  const length = Math.hypot(...vector) || 1;
  const [author, authorUrl, title, source] = credit;
  return {
    id,
    width,
    height,
    axes: Object.fromEntries(AXES.map((axis, i) => [axis, (axes[i] ?? 50) / 100])) as AxisValues,
    palette: palette.map(([hex, share]) => ({ hex, share: share / 100 })),
    detail: { cols, rows, cells: Array.from(cells, (cell) => Number.parseInt(cell, 36) / 35) },
    embedding: vector.map((value) => value / length),
    credit: { author, authorUrl, title, source },
    use,
    care,
  };
}
