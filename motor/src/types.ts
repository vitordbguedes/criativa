export const LANGS = ["pt", "en", "es", "it", "fr"] as const;
export type Lang = (typeof LANGS)[number];

/**
 * Os oito eixos de direção de arte, todos de 0 a 1.
 *
 * light       0 escura            1 clara
 * contrast    0 suave             1 duro
 * temperature 0 fria              1 quente
 * color       0 contida           1 viva
 * air         0 cheia             1 com espaço
 * people      0 sem gente         1 gente no centro
 * motion      0 parada            1 em movimento
 * distance    0 de perto          1 aberta
 *
 * Os cinco primeiros saem dos pixels. Os três últimos dependem de entender a
 * cena, então vêm da leitura da foto.
 */
export const AXES = ["light", "contrast", "temperature", "color", "air", "people", "motion", "distance"] as const;
export type Axis = (typeof AXES)[number];
export type AxisValues = Record<Axis, number>;
export type Side = "low" | "high";

export const FORMATS = ["post", "carousel", "video", "ooh", "site", "packaging", "identity", "event"] as const;
export type Format = (typeof FORMATS)[number];

/** Retângulo em fração da foto, com origem no canto de cima à esquerda. */
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Swatch {
  hex: string;
  /** Fração da foto coberta por esta cor. */
  share: number;
}

/** Mapa de quanto detalhe há em cada pedaço da foto, linha por linha, de 0 a 1. */
export interface DetailGrid {
  cols: number;
  rows: number;
  cells: number[];
}

export interface Photo {
  id: string;
  width: number;
  height: number;
  axes: AxisValues;
  palette: Swatch[];
  detail: DetailGrid;
  /** Vetor curto de semelhança entre fotos. Tem comprimento 1. */
  embedding: number[];
  /** Eixos que ninguém mediu nesta foto. Não entram na conta. */
  unknown?: readonly Axis[];
  /** Foto sem descrição: não dá para dizer se ela cumpre o assunto. */
  unlabelled?: boolean;
}

export interface Target {
  value: number;
  weight: number;
}

export interface Term {
  word: string;
  weight: number;
}

/** O que o briefing pede, já em números. */
export interface Direction {
  targets: Partial<Record<Axis, Target>>;
  subjects: Term[];
  avoid: Term[];
  /** "Sem pessoas" não é preferência, é limite. */
  noPeople: boolean;
  format: Format | null;
}

/** Trecho do briefing que pesou na leitura. As posições contam em caracteres do texto original. */
export type Evidence = { start: number; end: number } & (
  | { kind: "axis"; axis: Axis; side: Side; flipped: boolean }
  | { kind: "subject"; word: string }
  | { kind: "avoid"; word: string }
  | { kind: "format"; format: Format }
);

export interface Reading {
  direction: Direction;
  evidence: Evidence[];
}

export interface Mark {
  id: string;
  kind: "yes" | "no";
}

export interface Answer {
  axis: Axis;
  /** null quando a pessoa respondeu "tanto faz". */
  side: Side | null;
}
