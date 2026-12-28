import type { Account, Axis, Direction, Lang } from "@criativa/motor";
import type { Ui } from "../i18n/ui.ts";

/** Estes eixos são posição na fila de fotos medidas, então dá para dizer "mais escura que 88%". */
const RANKED: ReadonlySet<Axis> = new Set(["light", "contrast", "temperature", "color", "air"]);

const MIDDLE = [0.42, 0.58] as const;

export function list(lang: Lang, items: string[]): string {
  return new Intl.ListFormat(lang, { type: "conjunction" }).format(items);
}

/** O que a foto tem naquele eixo, em palavras. Vazio quando ela está no meio do caminho. */
export function fact(ui: Ui, axis: Axis, value: number): string {
  if (value > MIDDLE[0] && value < MIDDLE[1]) return "";
  const high = value >= 0.5;
  const text = ui.facts[axis][high ? "high" : "low"];
  // Arredonda para baixo e nunca diz 100%: a própria foto não é maior que ela mesma.
  const share = Math.min(99, Math.floor((high ? value : 1 - value) * 100));
  return RANKED.has(axis) ? text.replace("{n}", String(share)) : text;
}

/**
 * Motivo em uma frase, montado com a conta e nada mais: as palavras do briefing
 * que a foto mostra, os dois eixos que mais somaram e, se houver, o que tirou
 * ponto. Se a conta mudar, a frase muda junto.
 */
export function explain(ui: Ui, lang: Lang, account: Account, direction: Direction, label: (word: string) => string) {
  const shown = account.words.filter((item) => item.strength >= 0.45).slice(0, 3);
  const helped = account.axes
    .filter((item) => item.closeness >= 0.55)
    .map((item) => fact(ui, item.axis, item.has))
    .filter(Boolean)
    .slice(0, 2);
  const [hurt] = account.axes
    .filter((item) => item.closeness < 0.35 && item.weight >= 0.4)
    .sort((a, b) => b.weight * (1 - b.closeness) - a.weight * (1 - a.closeness));
  const sentences: string[] = [];
  if (shown.length) {
    sentences.push(
      ui.shows.replace(
        "{words}",
        list(
          lang,
          shown.map((item) => label(item.word)),
        ),
      ),
    );
  }
  if (helped.length) sentences.push(`${capital(list(lang, helped))}.`);
  if (hurt) {
    const side = hurt.asked < 0.5 ? "low" : "high";
    sentences.push(
      ui.but
        .replace("{axis}", ui.axes[hurt.axis].name.toLowerCase())
        .replace("{asked}", ui.axes[hurt.axis][side])
        .replace("{has}", place(ui, hurt.axis, hurt.has)),
    );
  }
  if (!sentences.length && direction.subjects.length === 0 && !account.axes.length) return ui.noReason;
  return sentences.join(" ");
}

/** O lado do eixo em que a foto está. No meio do caminho, dizer um dos dois seria mentira. */
function place(ui: Ui, axis: Axis, value: number): string {
  if (value > MIDDLE[0] && value < MIDDLE[1]) return ui.middle;
  return ui.axes[axis][value < 0.5 ? "low" : "high"];
}

/** A direção inteira numa linha, para abrir a prancha. */
export function directionLine(ui: Ui, direction: Direction): string {
  const parts = (Object.entries(direction.targets) as [Axis, { value: number; weight: number }][])
    .filter(([, target]) => target.weight >= 0.35 && Math.abs(target.value - 0.5) >= 0.1)
    .sort((a, b) => b[1].weight - a[1].weight)
    .map(
      ([axis, target]) => `${ui.axes[axis].name.toLowerCase()} ${ui.axes[axis][target.value < 0.5 ? "low" : "high"]}`,
    );
  return parts.length ? `${capital(parts.join(", "))}.` : "";
}

function capital(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
