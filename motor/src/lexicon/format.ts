import type { Axis, Format } from "../types.ts";

/**
 * Pistas de um idioma, escritas para serem lidas e corrigidas por quem escreve
 * briefing, não só por quem programa. Em cada eixo, a primeira linha puxa para
 * 0 e a segunda para 1.
 *
 *   escur*      vale para qualquer final: escuro, escura, escuridão
 *   noite!      além de mexer no eixo, é assunto: a foto pode mostrar isso
 *   ~cinza      pista fraca, pesa metade
 *   luz baixa   expressão inteira, vale mais do que as palavras soltas
 */
export interface Lexicon {
  axes: Record<Axis, [low: string, high: string]>;
  formats: Record<Format, string>;
  /** Abrem uma negação: tudo até o fim do trecho vira o que evitar. */
  negation: string;
  /** Parecem negação, mas afirmam: "sem perder a delicadeza" pede delicadeza. */
  notNegation: string;
  /** Verbos de lista: "evitar capacete, obra e pose" nega os três. */
  listNegation: string;
  /** Fecham a negação: "sem pressa, mas com energia". */
  contrast: string;
  /** Emendam itens: "sem vela e incenso". */
  and: string;
  /** Depois de um "e", mostram que o assunto mudou: "sem casa e com luz". */
  restart: string;
  more: string;
  less: string;
  /** Palavras de gente. "Sem gente" vira limite, e não preferência. */
  people: string;
  /** Palavras comuns e vocabulário de agência: aparecem no briefing, mas não na foto. */
  ignore: string;
}
