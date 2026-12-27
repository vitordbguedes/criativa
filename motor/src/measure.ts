import type { AxisValues, DetailGrid, Swatch } from "./types.ts";

/**
 * Mede a foto a partir dos pixels. A mesma função roda na montagem do acervo
 * (Node) e no navegador, no modo real: assim uma foto do acervo e uma foto que
 * acabou de chegar de um banco de imagem são comparadas pela mesma régua.
 */

export interface Pixels {
  data: ArrayLike<number>;
  width: number;
  height: number;
  channels: 3 | 4;
}

/** Medidas físicas, antes de virar posição entre 0 e 1. */
export interface RawMeasures {
  light: number;
  contrast: number;
  temperature: number;
  color: number;
  air: number;
}

export type MeasuredAxis = keyof RawMeasures;
export const MEASURED_AXES = ["light", "contrast", "temperature", "color", "air"] as const;

/**
 * Régua: para cada eixo, 21 valores que dividem as fotos de referência em
 * fatias de 5%. O eixo final é a posição da foto nessa fila, então 0,2 em luz
 * quer dizer "mais escura que 80% das fotos de referência".
 */
export type Ruler = Record<MeasuredAxis, number[]>;

export interface Measured {
  raw: RawMeasures;
  palette: Swatch[];
  detail: DetailGrid;
}

/** Lado maior com que as medidas são feitas. Detalhe menor que isso é ruído. */
export const MEASURE_SIZE = 256;
/** Abaixo disto o pedaço da foto aceita texto por cima. */
export const FREE_DETAIL = 0.16;
const CELLS = 96;
const SWATCHES = 5;

const toLinear = Float64Array.from({ length: 256 }, (_, value) => {
  const s = value / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
});

/** OKLab: distância entre dois pontos parecida com a diferença que o olho vê. */
export function toOklab(r: number, g: number, b: number): [number, number, number] {
  const lr = toLinear[r] as number;
  const lg = toLinear[g] as number;
  const lb = toLinear[b] as number;
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

export function oklabToHex(L: number, a: number, b: number): string {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return `#${linear
    .map((v) => {
      const c = Math.min(1, Math.max(0, v));
      const encoded = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
      return Math.round(encoded * 255)
        .toString(16)
        .padStart(2, "0");
    })
    .join("")}`;
}

export function measure(pixels: Pixels): Measured {
  const { data, width, height, channels } = pixels;
  const count = width * height;
  const L = new Float32Array(count);
  const A = new Float32Array(count);
  const B = new Float32Array(count);
  let sumL = 0;
  let sumWarm = 0;
  let sumRg = 0;
  let sumYb = 0;
  let sqL = 0;
  let sqRg = 0;
  let sqYb = 0;

  for (let i = 0, p = 0; i < count; i++, p += channels) {
    const r = data[p] as number;
    const g = data[p + 1] as number;
    const b = data[p + 2] as number;
    const [l, a, bb] = toOklab(r, g, b);
    L[i] = l;
    A[i] = a;
    B[i] = bb;
    sumL += l;
    sqL += l * l;
    // Amarelo e vermelho aquecem, azul esfria.
    sumWarm += bb + 0.5 * a;
    const rg = r - g;
    const yb = (r + g) / 2 - b;
    sumRg += rg;
    sumYb += yb;
    sqRg += rg * rg;
    sqYb += yb * yb;
  }

  const meanL = sumL / count;
  const meanRg = sumRg / count;
  const meanYb = sumYb / count;
  const variance = (square: number, mean: number) => Math.max(0, square / count - mean * mean);
  const detail = detailGrid(L, width, height);

  return {
    raw: {
      light: meanL,
      contrast: Math.sqrt(variance(sqL, meanL)),
      temperature: sumWarm / count,
      // Hasler e Süsstrunk (2003), "Measuring colourfulness in natural images".
      color: Math.sqrt(variance(sqRg, meanRg) + variance(sqYb, meanYb)) + 0.3 * Math.hypot(meanRg, meanYb),
      air: airOf(detail),
    },
    palette: paletteOf(L, A, B),
    detail,
  };
}

/** Quanto a luz muda de um pixel para o vizinho, em média, em cada pedaço da foto. */
function detailGrid(L: Float32Array, width: number, height: number): DetailGrid {
  const cols = Math.max(4, Math.min(24, Math.round(Math.sqrt((CELLS * width) / height))));
  const rows = Math.max(4, Math.min(24, Math.round(CELLS / cols)));
  const sums = new Float64Array(cols * rows);
  const counts = new Uint32Array(cols * rows);
  for (let y = 0; y < height - 1; y++) {
    const row = Math.min(rows - 1, Math.floor((y * rows) / height));
    for (let x = 0; x < width - 1; x++) {
      const i = y * width + x;
      const here = L[i] as number;
      const change = Math.abs((L[i + 1] as number) - here) + Math.abs((L[i + width] as number) - here);
      const cell = row * cols + Math.min(cols - 1, Math.floor((x * cols) / width));
      sums[cell] = (sums[cell] as number) + change;
      counts[cell] = (counts[cell] as number) + 1;
    }
  }
  // 0,12 de mudança média por pixel já é textura cerrada, como folhagem ou multidão.
  const cells = Array.from(sums, (sum, i) => round(Math.min(1, sum / Math.max(1, counts[i] as number) / 0.12)));
  return { cols, rows, cells };
}

/** Respiro: metade é quanto da foto está livre, metade é se o espaço livre está junto. */
function airOf(detail: DetailGrid): number {
  const free = detail.cells.filter((cell) => cell < FREE_DETAIL).length / detail.cells.length;
  const block = largestFree(detail);
  return 0.5 * free + 0.5 * (block ? block.w * block.h : 0);
}

/** Maior retângulo sem detalhe. É onde cabe o título. */
export function largestFree(
  detail: DetailGrid,
  threshold = FREE_DETAIL,
): { x: number; y: number; w: number; h: number } | null {
  const { cols, rows, cells } = detail;
  const heights = new Array<number>(cols).fill(0);
  let best = { area: 0, x: 0, y: 0, w: 0, h: 0 };
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      heights[col] = (cells[row * cols + col] as number) < threshold ? (heights[col] as number) + 1 : 0;
    }
    for (let left = 0; left < cols; left++) {
      let height = heights[left] as number;
      for (let right = left; right < cols && height > 0; right++) {
        height = Math.min(height, heights[right] as number);
        const area = height * (right - left + 1);
        if (area > best.area) best = { area, x: left, y: row - height + 1, w: right - left + 1, h: height };
      }
    }
  }
  if (!best.area) return null;
  return { x: best.x / cols, y: best.y / rows, w: best.w / cols, h: best.h / rows };
}

/**
 * Cinco cores da foto, por k-médias em OKLab. O começo é fixo (a cor média e,
 * depois, sempre o ponto mais distante), para a mesma foto dar sempre a mesma
 * paleta.
 */
function paletteOf(L: Float32Array, A: Float32Array, B: Float32Array): Swatch[] {
  const step = Math.max(1, Math.floor(L.length / 4096));
  const points: [number, number, number][] = [];
  for (let i = 0; i < L.length; i += step) points.push([L[i] as number, A[i] as number, B[i] as number]);

  const mean = points.reduce<[number, number, number]>(
    (sum, p) => [sum[0] + p[0] / points.length, sum[1] + p[1] / points.length, sum[2] + p[2] / points.length],
    [0, 0, 0],
  );
  const centers = [mean];
  const nearest = points.map((p) => distance(p, mean));
  while (centers.length < SWATCHES) {
    let far = 0;
    for (let i = 1; i < points.length; i++) if ((nearest[i] as number) > (nearest[far] as number)) far = i;
    const next = points[far] as [number, number, number];
    centers.push([...next]);
    points.forEach((p, i) => {
      nearest[i] = Math.min(nearest[i] as number, distance(p, next));
    });
  }

  let sizes: number[] = [];
  for (let round = 0; round < 12; round++) {
    const sums = centers.map(() => [0, 0, 0, 0] as [number, number, number, number]);
    for (const p of points) {
      let best = 0;
      let min = Number.POSITIVE_INFINITY;
      centers.forEach((c, i) => {
        const d = distance(p, c);
        if (d < min) {
          min = d;
          best = i;
        }
      });
      const sum = sums[best] as [number, number, number, number];
      sum[0] += p[0];
      sum[1] += p[1];
      sum[2] += p[2];
      sum[3] += 1;
    }
    sums.forEach((sum, i) => {
      if (sum[3]) centers[i] = [sum[0] / sum[3], sum[1] / sum[3], sum[2] / sum[3]];
    });
    sizes = sums.map((sum) => sum[3] / points.length);
  }
  return centers
    .map((c, i) => ({ hex: oklabToHex(...c), share: round(sizes[i] as number) }))
    .filter((swatch) => swatch.share > 0.005)
    .sort((a, b) => b.share - a.share);
}

/** A cor pesa mais que a luz, para um detalhe vermelho pequeno não sumir no cinza. */
function distance(p: [number, number, number], q: [number, number, number]): number {
  return (p[0] - q[0]) ** 2 + 4 * ((p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2);
}

/** Posição da medida na fila das fotos de referência, de 0 a 1. */
export function place(value: number, ruler: number[]): number {
  const last = ruler.length - 1;
  if (value <= (ruler[0] as number)) return 0;
  if (value >= (ruler[last] as number)) return 1;
  let i = 0;
  while ((ruler[i + 1] as number) < value) i++;
  const from = ruler[i] as number;
  const to = ruler[i + 1] as number;
  return (i + (to > from ? (value - from) / (to - from) : 0)) / last;
}

export function toAxes(raw: RawMeasures, ruler: Ruler): Pick<AxisValues, MeasuredAxis> {
  return {
    light: round(place(raw.light, ruler.light)),
    contrast: round(place(raw.contrast, ruler.contrast)),
    temperature: round(place(raw.temperature, ruler.temperature)),
    color: round(place(raw.color, ruler.color)),
    air: round(place(raw.air, ruler.air)),
  };
}

/** Régua a partir de uma amostra de fotos. */
export function buildRuler(sample: RawMeasures[], steps = 20): Ruler {
  const cut = (axis: MeasuredAxis) => {
    const sorted = sample.map((raw) => raw[axis]).sort((a, b) => a - b);
    return Array.from({ length: steps + 1 }, (_, i) => {
      const value = sorted[Math.round((i / steps) * (sorted.length - 1))] as number;
      return Number(value.toPrecision(5));
    });
  };
  return {
    light: cut("light"),
    contrast: cut("contrast"),
    temperature: cut("temperature"),
    color: cut("color"),
    air: cut("air"),
  };
}

function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}
