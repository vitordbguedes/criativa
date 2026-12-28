import { contourLines, GROUND, levels, type Ring, ROWS, TRACK } from "./terrain.ts";

/**
 * Desenho da maquete num canvas 2D: projeção oblíqua, degraus por curva de
 * nível e luz vinda de cima à esquerda. Mesmo ofício do mapa do Quiz de
 * Cápsulas, com a folha dividida em eixos.
 */

/** De onde se olha: 0 é a planta, vista de cima; 1 é a maquete, vista de lado. */
export interface Camera {
  tilt: number;
  /** Giro extra, em radianos, além do giro que acompanha a inclinação. */
  turn: number;
  /** Maior inclinação que a câmera vai ter, para fixar a escala. */
  steepest: number;
  width: number;
  height: number;
}

export interface Projection {
  /** Transformação do plano, na ordem do canvas: a, b, c, d, e, f. */
  plane: [number, number, number, number, number, number];
  /** Quantos pixels sobe a altura 1. */
  rise: number;
  /** Pixels por célula da folha. */
  scale: number;
  tilt: number;
}

/** A folha vai além da faixa dos eixos: à esquerda o nome e o lado baixo, à direita o lado alto. */
export const SHEET = { left: -36, right: TRACK + 22, top: -5, bottom: ROWS + 5 };

const TURN = (-15 * Math.PI) / 180;
const FLATTEN = 0.6;
const RISE = 0.2;
/** Altura que o relevo costuma alcançar, para reservar espaço acima da folha. */
const HEADROOM = 0.7;
const SLAB = 2.6;
const LIGHT = { x: -0.8, y: -0.6 };

const mix = (from: number, to: number, share: number) => from + (to - from) * share;

function frame(tilt: number, turn: number) {
  const angle = TURN * tilt + turn;
  const squash = mix(1, FLATTEN, tilt);
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const corners = [
    [SHEET.left, SHEET.top],
    [SHEET.right, SHEET.top],
    [SHEET.right, SHEET.bottom],
    [SHEET.left, SHEET.bottom],
  ].map(([x = 0, y = 0]) => [x * cos - y * sin, (x * sin + y * cos) * squash] as const);
  const xs = corners.map(([x]) => x);
  const ys = corners.map(([, y]) => y);
  const left = Math.min(...xs);
  const top = Math.min(...ys);
  const spanX = Math.max(...xs) - left;
  const spanY = Math.max(...ys) - top;
  const headroom = RISE * TRACK * HEADROOM * tilt;
  const slab = SLAB * tilt;
  return { cos, sin, squash, left, top, spanX, spanY, headroom, slab };
}

/**
 * Encaixa a folha na área disponível. A escala é a menor entre a planta e a
 * maquete, para a folha não encolher e crescer enquanto a câmera se inclina.
 */
export function project({ tilt, turn, steepest, width, height }: Camera): Projection {
  const fit = (shape: ReturnType<typeof frame>) =>
    Math.min(width / shape.spanX, height / (shape.spanY + shape.headroom + shape.slab));
  const now = frame(tilt, turn);
  const scale = Math.min(fit(now), fit(frame(0, turn)), fit(frame(steepest, turn)));
  const offsetX = (width - now.spanX * scale) / 2 - now.left * scale;
  const offsetY = (height - (now.spanY + now.headroom + now.slab) * scale) / 2 + (now.headroom - now.top) * scale;
  return {
    plane: [
      now.cos * scale,
      now.sin * now.squash * scale,
      -now.sin * scale,
      now.cos * now.squash * scale,
      offsetX,
      offsetY,
    ],
    rise: RISE * TRACK * scale * tilt,
    scale,
    tilt,
  };
}

export type Place = (x: number, y: number) => [number, number];

export const placer =
  ({ plane }: Projection): Place =>
  (x, y) => [plane[0] * x + plane[2] * y + plane[4], plane[1] * x + plane[3] * y + plane[5]];

/** Um ponto da folha, a uma altura do relevo, na tela. */
export function toScreen(x: number, y: number, height: number, projection: Projection): [number, number] {
  const [sx, sy] = placer(projection)(x, y);
  return [sx, sy - lift(height) * projection.rise];
}

const lift = (height: number) => Math.max(0, height - GROUND);

export interface Colors {
  sheet: string;
  sheetSide: string;
  line: string;
}

export function drawSheet(context: CanvasRenderingContext2D, projection: Projection, colors: Colors): void {
  const at = placer(projection);
  const corners = [
    at(SHEET.left, SHEET.top),
    at(SHEET.right, SHEET.top),
    at(SHEET.right, SHEET.bottom),
    at(SHEET.left, SHEET.bottom),
  ];
  const [, right, bottom, left] = corners as [[number, number], [number, number], [number, number], [number, number]];
  const thickness = SLAB * projection.scale * projection.tilt;
  if (thickness > 0.5) {
    context.beginPath();
    context.moveTo(...left);
    context.lineTo(...bottom);
    context.lineTo(...right);
    context.lineTo(right[0], right[1] + thickness);
    context.lineTo(bottom[0], bottom[1] + thickness);
    context.lineTo(left[0], left[1] + thickness);
    context.closePath();
    context.fillStyle = colors.sheetSide;
    context.fill();
  }
  context.beginPath();
  trace(context, corners, 0);
  context.fillStyle = colors.sheet;
  context.fill();
}

/** Degraus do relevo, de baixo para cima. */
export function drawTerrain(context: CanvasRenderingContext2D, heights: Float32Array, projection: Projection): void {
  const at = placer(projection);
  const { rise } = projection;
  const step = (levels[1] ?? 0) - (levels[0] ?? 0);
  const wall = step * rise;
  contourLines(heights).forEach((rings, index) => {
    if (rings.length === 0) return;
    const level = levels[index] ?? 0;
    const color = heightColor(level);
    const outline = rings.map((ring) => ring.map(([x = 0, y = 0]) => at(x, y)));
    const top = lift(level) * rise;
    if (wall > 0.5) {
      drawShadow(context, outline, top - wall, wall);
      drawWalls(context, outline, rings, top - wall, wall, color);
    }
    context.beginPath();
    for (const ring of outline) trace(context, ring, -top);
    context.fillStyle = css(color);
    context.fill();
    context.strokeStyle = css(shade(color, level < 0.5 ? -0.22 : 0.2));
    context.lineWidth = index % 5 === 4 ? 1.3 : 0.6;
    context.stroke();
  });
}

type Color = readonly [number, number, number];

/**
 * Cinzas neutros, do papel ao grafite: o relevo não pode puxar a cor para
 * lado nenhum, pela mesma razão que a mesa de luz é cinza.
 */
const LOW: Color = [222, 223, 219];
const HIGH: Color = [58, 58, 55];

export function heightColor(level: number): Color {
  const share = Math.min(1, Math.max(0, level / 1.1)) ** 0.9;
  return [0, 1, 2].map((channel) => Math.round(mix(LOW[channel] ?? 0, HIGH[channel] ?? 0, share))) as unknown as Color;
}

export function css([red, green, blue]: Color, alpha = 1): string {
  return alpha === 1 ? `rgb(${red} ${green} ${blue})` : `rgb(${red} ${green} ${blue} / ${alpha})`;
}

function shade([red, green, blue]: Color, amount: number): Color {
  const toward = amount > 0 ? 255 : 0;
  const move = (channel: number) => Math.round(channel + (toward - channel) * Math.abs(amount));
  return [move(red), move(green), move(blue)];
}

export function trace(
  context: CanvasRenderingContext2D | Path2D,
  ring: readonly (readonly [number, number])[],
  shift: number,
): void {
  ring.forEach(([x, y], index) => {
    if (index === 0) context.moveTo(x, y + shift);
    else context.lineTo(x, y + shift);
  });
  context.closePath();
}

/** Sombra curta de cada degrau sobre o de baixo. */
function drawShadow(
  context: CanvasRenderingContext2D,
  outline: readonly (readonly [number, number])[][],
  floor: number,
  step: number,
): void {
  context.beginPath();
  for (const ring of outline) {
    trace(
      context,
      ring.map(([x, y]) => [x + step * 0.7, y + step * 0.35] as const),
      -floor,
    );
  }
  context.fillStyle = "rgb(14 14 13 / 0.13)";
  context.fill();
}

const FACES = 10;

/** Laterais do degrau, separadas em faixas pela direção em que cada trecho recebe luz. */
function drawWalls(
  context: CanvasRenderingContext2D,
  outline: readonly (readonly [number, number])[][],
  rings: readonly Ring[],
  floor: number,
  step: number,
  color: Color,
): void {
  const faces = Array.from({ length: FACES }, () => new Path2D());
  const used = new Array<boolean>(FACES).fill(false);
  outline.forEach((points, r) => {
    const turn = Math.sign(area(rings[r] ?? [])) || 1;
    for (let i = 0; i < points.length - 1; i++) {
      const [x1, y1] = points[i] as [number, number];
      const [x2, y2] = points[i + 1] as [number, number];
      const length = Math.hypot(x2 - x1, y2 - y1);
      if (length < 1e-6) continue;
      const nx = (turn * (y2 - y1)) / length;
      const ny = (-turn * (x2 - x1)) / length;
      if (ny < -0.05) continue;
      const lit = (nx * LIGHT.x + ny * LIGHT.y + 1) / 2;
      const face = Math.min(FACES - 1, Math.max(0, Math.floor(lit * FACES)));
      const [ax, ay, bx, by] = x1 < x2 ? [x1, y1, x2, y2] : [x2, y2, x1, y1];
      const path = faces[face] as Path2D;
      path.moveTo(ax, ay - floor + 0.4);
      path.lineTo(bx + 0.4, by - floor + 0.4);
      path.lineTo(bx + 0.4, by - floor - step - 0.4);
      path.lineTo(ax, ay - floor - step - 0.4);
      path.closePath();
      used[face] = true;
    }
  });
  faces.forEach((path, face) => {
    if (!used[face]) return;
    context.fillStyle = css(shade(color, -0.4 + (face / (FACES - 1)) * 0.36));
    context.fill(path);
  });
}

function area(ring: Ring): number {
  let sum = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    const [ax = 0, ay = 0] = ring[i] ?? [];
    const [bx = 0, by = 0] = ring[i + 1] ?? [];
    sum += ax * by - bx * ay;
  }
  return sum;
}
