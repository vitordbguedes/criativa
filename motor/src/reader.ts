import { LEXICONS } from "./lexicon/index.ts";
import { PatternSet } from "./patterns.ts";
import { type Token, tokenize } from "./text.ts";
import {
  AXES,
  type Axis,
  type Evidence,
  type Format,
  type Lang,
  type Reading,
  type Side,
  type Target,
} from "./types.ts";

/**
 * Leitura do briefing por regra, sem modelo.
 *
 * É o que mantém o site de pé sem chave e serve de rede quando o modelo falha.
 * Toda decisão aponta para um trecho do texto: se a leitura errou, dá para ver
 * onde e corrigir o léxico.
 */

/** O que o acervo sabe procurar. Vem do índice de palavras do idioma. */
export interface Vocabulary {
  /** Chave do índice para a palavra ou expressão (já sem acento), ou null. */
  find(words: string): string | null;
  /** Dá para ver isto numa foto? "Padeiro" sim, "estratégia" não. */
  isVisual(key: string): boolean;
  /** Maior expressão do índice, em número de palavras. */
  longest: number;
}

interface Cue {
  axis: Axis;
  side: Side;
  weight: number;
  /** Além de mexer no eixo, é coisa que se vê na foto: "neblina", "mãos". */
  subject: boolean;
}

const WEAK = 0.5;
/** "Nada escuro" pede claro, mas com menos força do que "claro". */
const FLIPPED = 0.7;
/** Assunto que também é clima ("noite") divide o peso entre os dois. */
const SHARED = 0.6;
/** Item de lista mais longo que isto já é outra ideia. */
const LONGEST_ITEM = 4;

const WORD_LISTS = [
  "negation",
  "notNegation",
  "listNegation",
  "contrast",
  "and",
  "restart",
  "more",
  "less",
  "people",
] as const;

type Rules = Record<(typeof WORD_LISTS)[number], PatternSet<true>> & {
  cues: PatternSet<Cue>;
  formats: PatternSet<Format>;
  ignore: Set<string>;
};

const compiled = new Map<Lang, Rules>();

function rules(lang: Lang): Rules {
  const ready = compiled.get(lang);
  if (ready) return ready;
  const lexicon = LEXICONS[lang];

  const cues = new PatternSet<Cue>();
  for (const axis of AXES) {
    for (const [index, side] of (["low", "high"] as const).entries()) {
      for (const raw of (lexicon.axes[axis][index] ?? "").split(",")) {
        cues.add(raw.replace(/[~!]/g, ""), {
          axis,
          side,
          weight: raw.includes("~") ? WEAK : 1,
          subject: raw.includes("!"),
        });
      }
    }
  }
  const formats = new PatternSet<Format>();
  for (const [format, words] of Object.entries(lexicon.formats)) formats.add(words, format as Format);

  const lists = Object.fromEntries(
    WORD_LISTS.map((name) => [name, new PatternSet<true>().add(lexicon[name], true)]),
  ) as Record<(typeof WORD_LISTS)[number], PatternSet<true>>;
  const built = { ...lists, cues, formats, ignore: new Set(lexicon.ignore.split(", ")) };
  compiled.set(lang, built);
  return built;
}

interface Scope {
  negated: boolean[];
  /** Palavras que só servem à negação e não contam como assunto. */
  used: boolean[];
  /** Trecho a que a palavra pertence, para saber o que cada negação alcança. */
  segment: number[];
}

/**
 * Até onde vai cada "sem". A negação para no fim da frase e no "mas". Depois de
 * vírgula ela só continua quando a frase é uma lista fechada por "e": "evitar
 * capacete, obra e pose" nega os três, mas em "sem gente, luz natural" a luz é
 * pedido.
 */
function findScope(tokens: Token[], rules: Rules): Scope {
  const negated = tokens.map(() => false);
  const used = tokens.map(() => false);
  const segment = tokens.map(() => 0);
  let active = false;
  let openedByVerb = false;
  let current = 0;

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i] as Token;
    if (token.afterStop) active = false;
    if (token.afterStop || token.afterComma) current++;
    if (active && token.afterComma) active = listGoesOn(tokens, i, rules, openedByVerb);

    const affirms = rules.notNegation.size(tokens, i);
    const denies = affirms ? 0 : rules.negation.size(tokens, i);
    const size = affirms || denies;
    if (size) {
      active = denies > 0;
      openedByVerb = rules.listNegation.size(tokens, i) > 0;
      current++;
      for (let k = i; k < i + size; k++) used[k] = true;
      i += size - 1;
      continue;
    }

    if (active && rules.contrast.size(tokens, i)) active = false;
    if (rules.and.size(tokens, i)) {
      current++;
      if (rules.restart.size(tokens, i + 1)) active = false;
    }
    negated[i] = active;
    segment[i] = current;
  }
  return { negated, used, segment };
}

function listGoesOn(tokens: Token[], from: number, rules: Rules, openedByVerb: boolean): boolean {
  let length = 0;
  for (let i = from; i < tokens.length; i++) {
    const token = tokens[i] as Token;
    if (i > from && token.afterStop) return false;
    if (i > from && token.afterComma) length = 0;
    if (rules.negation.size(tokens, i) || rules.restart.size(tokens, i)) return false;
    // Numa lista aberta por "sem", uma pista só de clima é pedido novo.
    if (!openedByVerb && rules.cues.match(tokens, i).values.some((cue) => !cue.subject)) return false;
    if (rules.and.size(tokens, i)) return !rules.restart.size(tokens, i + 1);
    if (++length > LONGEST_ITEM) return false;
  }
  return false;
}

export function readBrief(text: string, lang: Lang, vocabulary: Vocabulary): Reading {
  const tokens = tokenize(text);
  const rulesOfLang = rules(lang);
  const { negated, used, segment } = findScope(tokens, rulesOfLang);

  const evidence: Evidence[] = [];
  const pull = new Map<Axis, Record<Side, number>>();
  const subjects = new Map<string, number>();
  const avoid = new Set<string>();
  /** Trechos negados que já têm um substantivo: ali o adjetivo não vira pedido. */
  const concrete = new Set<number>();
  const flips: { cue: Cue; amount: number; start: number; end: number; segment: number }[] = [];
  let format: Format | null = null;
  let noPeople = false;
  let force = 1;

  const pullAxis = (cue: Cue, amount: number, start: number, end: number, flipped = false) => {
    const side = flipped ? opposite(cue.side) : cue.side;
    const sides = pull.get(cue.axis) ?? { low: 0, high: 0 };
    sides[side] += amount;
    pull.set(cue.axis, sides);
    evidence.push({ start, end, kind: "axis", axis: cue.axis, side, flipped });
  };

  for (let i = 0; i < tokens.length; i++) {
    if (used[i]) continue;
    const token = tokens[i] as Token;
    const cue = rulesOfLang.cues.match(tokens, i);
    const asFormat = rulesOfLang.formats.match(tokens, i);
    const term = findTerm(tokens, i, vocabulary);
    const more = rulesOfLang.more.size(tokens, i);
    const less = rulesOfLang.less.size(tokens, i);
    const size = Math.max(cue.size, asFormat.size, term?.size ?? 0, more, less, 1);
    const { start } = token;
    const { end } = tokens[i + size - 1] as Token;
    const denied = negated[i] === true;
    const inSegment = segment[i] ?? 0;

    let subjectWeight = 0;
    if (cue.size === size) {
      const alsoSubject = cue.values.some((value) => value.subject);
      if (!denied) {
        for (const value of cue.values) pullAxis(value, value.weight * force, start, end);
      } else if (rulesOfLang.people.size(tokens, i)) {
        noPeople = true;
        evidence.push({ start, end, kind: "axis", axis: "people", side: "low", flipped: true });
      } else if (!alsoSubject) {
        for (const value of cue.values) {
          flips.push({ cue: value, amount: value.weight * force * FLIPPED, start, end, segment: inSegment });
        }
      }
      if (alsoSubject) subjectWeight = SHARED;
    } else if (asFormat.size === size) {
      const found = asFormat.values[0];
      if (!denied && found) {
        format ??= found;
        evidence.push({ start, end, kind: "format", format: found });
      }
    } else if (size > 1 || !rulesOfLang.ignore.has(token.text)) {
      subjectWeight = 1;
    }

    if (subjectWeight && term?.size === size) {
      if (denied) {
        concrete.add(inSegment);
        avoid.add(term.key);
        evidence.push({ start, end, kind: "avoid", word: term.key });
      } else if (vocabulary.isVisual(term.key)) {
        // Quem repete o assunto está dizendo que ele importa.
        const before = subjects.get(term.key) ?? 0;
        subjects.set(term.key, Math.min(1.5, Math.max(before, subjectWeight) + (before ? 0.3 : 0)));
        evidence.push({ start, end, kind: "subject", word: term.key });
      }
    }

    // "Muita cor" já é uma pista inteira; "muito" sozinho reforça a próxima.
    force = cue.size === size ? 1 : more === size ? 1.3 : less === size ? 0.6 : 1;
    i += size - 1;
  }

  for (const flip of flips) {
    if (!concrete.has(flip.segment)) pullAxis(flip.cue, flip.amount, flip.start, flip.end, true);
  }
  for (const word of avoid) subjects.delete(word);

  const targets: Partial<Record<Axis, Target>> = {};
  for (const [axis, sides] of pull) targets[axis] = toTarget(sides);
  if (noPeople) targets.people = { value: 0, weight: 1 };

  return {
    direction: {
      targets,
      subjects: [...subjects].map(([word, weight]) => ({ word, weight })),
      avoid: [...avoid].map((word) => ({ word, weight: 1 })),
      noPeople,
      format,
    },
    evidence: evidence.sort((a, b) => a.start - b.start || b.end - a.end),
  };
}

function opposite(side: Side): Side {
  return side === "low" ? "high" : "low";
}

/**
 * Uma pista forte leva o alvo a 0,1 ou 0,9. Pistas que se contradizem se
 * anulam: o alvo volta ao meio e perde peso, em vez de vencer a última lida.
 */
function toTarget({ low, high }: Record<Side, number>): Target {
  const total = low + high;
  const lean = (high - low) / total;
  const reach = 0.22 + 0.18 * Math.min(1, Math.abs(high - low));
  return { value: 0.5 + Math.sign(lean) * reach, weight: Math.min(1.5, total) * Math.sqrt(Math.abs(lean)) };
}

/** A maior expressão que o índice conhece: "aperto de mão" antes de "mão". */
function findTerm(tokens: Token[], at: number, vocabulary: Vocabulary): { key: string; size: number } | null {
  for (let size = Math.min(vocabulary.longest, tokens.length - at); size >= 1; size--) {
    const part = tokens.slice(at, at + size);
    if (part.some((token, index) => index > 0 && (token.afterStop || token.afterComma))) continue;
    const key = vocabulary.find(part.map((token) => token.text).join(" "));
    if (key) return { key, size };
  }
  return null;
}
