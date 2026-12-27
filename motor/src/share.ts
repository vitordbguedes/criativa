import { type Answer, AXES, type Axis, FORMATS, type Format, LANGS, type Lang, type Mark } from "./types.ts";

/** Tudo o que recria uma sessão. Vai inteiro no endereço, sem passar por servidor. */
export interface Session {
  lang: Lang;
  brief: string;
  format: Format | null;
  marks: Mark[];
  answers: Answer[];
  manual: Partial<Record<Axis, number>>;
}

export const MAX_BRIEF = 900;

/**
 * O endereço guarda o briefing depois do "#", parte que o navegador não envia
 * para o servidor. Quem recebe o link vê a mesma folha, e ninguém mais.
 */
export function encodeSession(session: Session): string {
  const compact = [
    2,
    session.lang,
    session.brief.slice(0, MAX_BRIEF),
    session.format ?? 0,
    session.marks.map((mark) => (mark.kind === "yes" ? "+" : "-") + mark.id),
    session.answers.map((answer) => [
      AXES.indexOf(answer.axis),
      answer.side === null ? 0 : answer.side === "low" ? 1 : 2,
    ]),
    Object.entries(session.manual).map(([axis, value]) => [AXES.indexOf(axis as Axis), Math.round(value * 100)]),
  ];
  const bytes = new TextEncoder().encode(JSON.stringify(compact));
  return btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}

/** Link é texto que veio de fora: tudo o que não for esperado é descartado. */
export function decodeSession(text: string): Session | null {
  try {
    const binary = atob(text.replaceAll("-", "+").replaceAll("_", "/"));
    const data: unknown = JSON.parse(new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0))));
    if (!Array.isArray(data) || data[0] !== 2) return null;
    const [, lang, brief, format, marks, answers, manual] = data;
    if (!LANGS.includes(lang) || typeof brief !== "string") return null;
    const pairs = (value: unknown) =>
      (Array.isArray(value) ? value : []).flatMap((pair) => {
        const axis = Array.isArray(pair) ? AXES[pair[0]] : undefined;
        return axis && typeof pair[1] === "number" ? [{ axis, value: pair[1] as number }] : [];
      });
    return {
      lang,
      brief: brief.slice(0, MAX_BRIEF),
      format: FORMATS.includes(format) ? format : null,
      marks: (Array.isArray(marks) ? marks : []).flatMap((mark): Mark[] => {
        const match = typeof mark === "string" ? /^([+-])([\w-]{1,40})$/.exec(mark) : null;
        return match ? [{ id: match[2] as string, kind: match[1] === "+" ? "yes" : "no" }] : [];
      }),
      answers: pairs(answers).map(({ axis, value }) => ({
        axis,
        side: value === 1 ? "low" : value === 2 ? "high" : null,
      })),
      manual: Object.fromEntries(pairs(manual).map(({ axis, value }) => [axis, Math.min(1, Math.max(0, value / 100))])),
    };
  } catch {
    return null;
  }
}
