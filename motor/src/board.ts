import { oklabToHex, toOklab } from "./measure.ts";
import type { Photo, Swatch } from "./types.ts";

export interface BoardSwatch extends Swatch {
  /** Cor de texto que se lê melhor em cima desta. */
  ink: "#000000" | "#ffffff";
  /** Contraste entre as duas, na conta da WCAG. Acima de 4,5 serve para texto corrido. */
  contrast: number;
}

/** Duas cores mais próximas do que isto viram uma só na prancha. */
const SAME_COLOR = 0.075;

/**
 * Paleta da prancha: junta as cores de todas as fotos aprovadas, funde as
 * parecidas e guarda quanto cada uma ocupa. Não é uma paleta inventada: cada
 * cor existe em alguma foto escolhida.
 */
export function boardPalette(photos: Pick<Photo, "palette">[], size = 6): BoardSwatch[] {
  const groups: { lab: [number, number, number]; share: number }[] = [];
  for (const { palette } of photos) {
    for (const { hex, share } of palette) groups.push({ lab: hexToOklab(hex), share: share / photos.length });
  }
  while (groups.length > 1) {
    let pair: [number, number] | null = null;
    let min = groups.length > size ? Number.POSITIVE_INFINITY : SAME_COLOR;
    for (let i = 0; i < groups.length; i++) {
      for (let j = i + 1; j < groups.length; j++) {
        const a = groups[i] as (typeof groups)[number];
        const b = groups[j] as (typeof groups)[number];
        // Cor rara e viva não some: juntar duas cores custa mais quanto maiores elas são.
        const cost = gap(a.lab, b.lab) * (0.6 + Math.min(0.4, 4 * Math.min(a.share, b.share)));
        if (cost < min) {
          min = cost;
          pair = [i, j];
        }
      }
    }
    if (!pair) break;
    const [i, j] = pair;
    const a = groups[i] as (typeof groups)[number];
    const [b] = groups.splice(j, 1) as [(typeof groups)[number]];
    const share = a.share + b.share;
    const mix = (k: 0 | 1 | 2) => (a.lab[k] * a.share + b.lab[k] * b.share) / share;
    groups[i] = { lab: [mix(0), mix(1), mix(2)], share };
  }
  return groups
    .sort((a, b) => b.share - a.share)
    .map(({ lab, share }) => {
      const hex = oklabToHex(...lab);
      const onBlack = contrastRatio(hex, "#000000");
      const onWhite = contrastRatio(hex, "#ffffff");
      return onBlack >= onWhite
        ? { hex, share, ink: "#000000", contrast: onBlack }
        : { hex, share, ink: "#ffffff", contrast: onWhite };
    });
}

function hexToRgb(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function hexToOklab(hex: string): [number, number, number] {
  return toOklab(...hexToRgb(hex));
}

function gap(a: [number, number, number], b: [number, number, number]): number {
  return Math.sqrt((a[0] - b[0]) ** 2 + 3 * ((a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2));
}

export function contrastRatio(a: string, b: string): number {
  const luminance = (hex: string) => {
    const [r, g, bl] = hexToRgb(hex).map((v) => {
      const s = v / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    }) as [number, number, number];
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}
