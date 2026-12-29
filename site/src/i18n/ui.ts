import type { Axis, Format, Lang } from "@criativa/motor";

/** Textos da ferramenta. Os do artigo ficam em `article.*.ts`. */
export interface Ui {
  title: string;
  lead: string;
  brief: string;
  placeholder: string;
  examples: string;
  format: string;
  anyFormat: string;
  formats: Record<Format, string>;
  reading: string;
  readingEmpty: string;
  axes: Record<Axis, { name: string; low: string; high: string }>;
  notAsked: string;
  subject: string;
  leftOut: string;
  noPeople: string;
  missing: string;
  /** {n} fotos passaram, {out} saíram. */
  count: string;
  sheet: string;
  board: string;
  yes: string;
  no: string;
  undo: string;
  clear: string;
  legend: string;
  score: string;
  outOf: string;
  open: string;
  close: string;
  previous: string;
  next: string;
  why: string;
  /** Posição da foto na fila das fotos medidas. {n} é uma porcentagem. */
  facts: Record<Axis, { low: string; high: string }>;
  /** {words} aparecem na foto. */
  shows: string;
  /** O briefing pede {axis} {asked}, e a foto é {has}. */
  but: string;
  /** A foto não está em nenhum dos dois lados do eixo. */
  middle: string;
  noReason: string;
  noCut: string;
  parts: { subject: string; mood: string; format: string; marks: string };
  weight: string;
  value: string;
  points: string;
  asked: string;
  photoHas: string;
  words: string;
  use: string;
  care: string;
  cuts: string;
  freeArea: string;
  noFreeArea: string;
  kept: string;
  credit: string;
  question: string;
  questionAxis: Record<Axis, string>;
  either: string;
  whichOne: string;
  learned: string;
  boardEmpty: string;
  boardFill: string;
  direction: string;
  palette: string;
  paletteNote: string;
  takeAway: string;
  avoid: string;
  credits: string;
  download: string;
  copyText: string;
  copied: string;
  copyLink: string;
  print: string;
  vetoed: string;
  vetoedBecause: string;
  vetoedPeople: string;
  restore: string;
  reset: string;
  failed: string;
  demo: string;
  searchBanks: string;
  searching: string;
  banksFailed: string;
  banksNote: string;
  writeOwn: string;
  sources: {
    legend: string;
    house: string;
    own: string;
    net: string;
    pick: string;
    privacy: string;
    measuring: string;
    /** {n} fotos não abriram. */
    unread: string;
    /** {n} de {all} fotos têm descrição. */
    describe: string;
    describeWhy: string;
    describeHint: string;
    describeOne: string;
    remove: string;
    query: string;
    search: string;
    empty: string;
    failed: string;
    netNote: string;
  };
}

export const LANG_NAMES: Record<Lang, string> = {
  pt: "Português",
  en: "English",
  es: "Español",
  it: "Italiano",
  fr: "Français",
};
