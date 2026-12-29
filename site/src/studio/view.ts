import {
  type Account,
  type Answer,
  type Axis,
  ask,
  type CatalogPhoto,
  type Direction,
  type Evidence,
  type Format,
  type Guest,
  GuestWords,
  type Lang,
  learn,
  type Mark,
  type ModelReading,
  mergeReading,
  rank,
  readBrief,
  type Vetoed,
  type WordIndex,
} from "@criativa/motor";

/** Quantas fotos cabem na folha e quantas a crIAtiva já circula para a prancha. */
export const SHEET_SIZE = 24;
export const BOARD_SIZE = 6;
/** Daqui para baixo da melhor nota a foto só encheria espaço. A folha encolhe, mas não some. */
const WORTH_SHOWING = 0.5;
const SMALLEST_SHEET = 12;
/** Abaixo disto a melhor foto do acervo ainda é fraca para a palavra. */
const COVERED = 0.5;

export interface Catalog {
  lang: Lang;
  photos: CatalogPhoto[];
  byId: ReadonlyMap<string, CatalogPhoto>;
  words: WordIndex;
  /** Descrição de cada foto no idioma da página. */
  alt: Record<string, string>;
}

/** De onde vêm as fotos que concorrem na folha. */
export type Source = "house" | "own" | "net";

/** Foto que a pessoa trouxe ou buscou nesta visita. */
export interface GuestPhoto extends Guest {
  source: Exclude<Source, "house">;
  photo: CatalogPhoto;
  alt: string;
}

/** O que a pessoa fez. É tudo o que precisa ser guardado para refazer a folha. */
export interface Input {
  brief: string;
  format: Format | null;
  marks: Mark[];
  answers: Answer[];
  manual: Partial<Record<Axis, number>>;
}

export type Choice = "yes" | "suggested" | null;
/** O vetor de semelhança só serve ao cálculo e não precisa chegar à tela. */
export type ShownPhoto = Omit<CatalogPhoto, "embedding">;

export interface Frame {
  photo: ShownPhoto;
  account: Account;
  alt: string;
  choice: Choice;
}

export interface View {
  evidence: Evidence[];
  /** Direção já ajustada pelas marcas, pelas respostas e pela mão. */
  direction: Direction;
  frames: Frame[];
  vetoed: { photo: ShownPhoto; alt: string; because: string | null }[];
  counts: { all: number; allowed: number; onSubject: number };
  question: { axis: Axis; low: ShownPhoto; high: ShownPhoto } | null;
  /** Assuntos que o briefing cita e o acervo não cobre. */
  missing: string[];
}

export function compute(
  catalog: Catalog,
  input: Input,
  model: ModelReading | null = null,
  source: Source = "house",
  guests: GuestPhoto[] = [],
): View {
  const { words } = catalog;
  const photos = [...catalog.photos, ...guests.map(({ photo }) => photo)];
  const byId = new Map([...catalog.byId, ...guests.map(({ id, photo }) => [id, photo] as const)]);
  const alt: Record<string, string> = { ...catalog.alt, ...Object.fromEntries(guests.map((g) => [g.id, g.alt])) };
  const from = new Map(guests.map((guest) => [guest.id, guest.source]));
  const strengths = new GuestWords(words, catalog.photos.length, guests);
  const byRules = readBrief(input.brief, catalog.lang, words);
  const reading = model ? mergeReading(input.brief, model, byRules, words) : byRules;
  const asked: Direction = { ...reading.direction, format: input.format ?? reading.direction.format };
  const { direction, taste } = learn(asked, input.marks, input.answers, input.manual, byId);
  const out = new Set(input.marks.filter((mark) => mark.kind === "no").map((mark) => mark.id));
  const yes = new Set(input.marks.filter((mark) => mark.kind === "yes").map((mark) => mark.id));

  // Folga na lista para a pergunta olhar além do que está na folha.
  // O que a pessoa já aprovou continua na folha quando ela troca de fonte.
  const only = ({ id }: { id: string }) => (from.get(id) ?? "house") === source || yes.has(id);
  const sheet = rank(photos, direction, strengths, { size: SHEET_SIZE * 2, taste, out, only });
  const chosen = sheet.picks.filter((pick) => yes.has(pick.photo.id));
  const others = sheet.picks.filter((pick) => !yes.has(pick.photo.id));
  const floor = WORTH_SHOWING * Math.max(0, ...sheet.picks.map((pick) => pick.account.score));
  const picks = [...chosen, ...others]
    .filter(
      (pick, at) => source === "own" || at < Math.max(SMALLEST_SHEET, chosen.length) || pick.account.score >= floor,
    )
    .slice(0, SHEET_SIZE)
    .sort((a, b) => b.account.score - a.account.score);
  const suggested = new Set(others.slice(0, Math.max(0, BOARD_SIZE - chosen.length)).map((pick) => pick.photo.id));
  const question = ask(sheet.picks, direction, input.answers);

  return {
    evidence: reading.evidence,
    direction,
    frames: picks.map(({ photo, account }) => ({
      photo: strip(byId.get(photo.id) as CatalogPhoto),
      account,
      alt: alt[photo.id] ?? "",
      choice: yes.has(photo.id) ? "yes" : suggested.has(photo.id) ? "suggested" : null,
    })),
    vetoed: sheet.vetoed.map(({ photo, because }: Vetoed) => ({
      photo: strip(byId.get(photo.id) as CatalogPhoto),
      alt: alt[photo.id] ?? "",
      because,
    })),
    counts: sheet.counts,
    question: question && {
      axis: question.axis,
      low: strip(byId.get(question.low.id) as CatalogPhoto),
      high: strip(byId.get(question.high.id) as CatalogPhoto),
    },
    missing: (source === "house" ? asked.subjects : [])
      .filter(({ word }) => words.best(word) < COVERED)
      .map(({ word }) => word),
  };
}

function strip({ embedding: _, ...photo }: CatalogPhoto): ShownPhoto {
  return photo;
}

/**
 * Depois de uma marca, quem fica na folha não sai do lugar: só a foto que
 * perdeu a vaga é trocada. A pessoa está com o olho naquela posição, e a folha
 * inteira pulando a cada clique faria perder o fio.
 */
export function settle(before: string[], after: string[]): string[] {
  const stays = new Set(after);
  const entering = after.filter((id) => !before.includes(id));
  const kept = before.map((id) => (stays.has(id) ? id : entering.shift())).filter((id) => id !== undefined);
  return [...kept, ...entering];
}

/** Junta os trechos do briefing que pesaram, para sublinhar ou riscar. */
export function segments(text: string, evidence: Evidence[]): { text: string; mark: "in" | "out" | null }[] {
  const parts: { text: string; mark: "in" | "out" | null }[] = [];
  let at = 0;
  for (const item of evidence) {
    if (item.start < at) continue;
    if (item.start > at) parts.push({ text: text.slice(at, item.start), mark: null });
    const denied = item.kind === "avoid" || (item.kind === "axis" && item.flipped);
    parts.push({ text: text.slice(item.start, item.end), mark: denied ? "out" : "in" });
    at = item.end;
  }
  if (at < text.length) parts.push({ text: text.slice(at), mark: null });
  return parts;
}
