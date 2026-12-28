import { AXES, type Axis, type Side } from "@criativa/motor";
import type { Pull } from "./reading.ts";
import { type Colors, drawSheet, drawTerrain, type Projection, project, SHEET, toScreen } from "./relief.ts";
import { blend, heightAt, ROW, rowOf, TRACK, terrain } from "./terrain.ts";

/** O que a página entrega pronto ao script, já no idioma dela. */
export interface Scene {
  stages: Pull[][];
  landings: { axis: Axis; side: Side; stage: number; word: string }[];
  axes: Record<Axis, { name: string; low: string; high: string }>;
  notAsked: string;
}

/** Tempos em milissegundos. Uma palavra por vez, devagar o bastante para ler. */
const INTRO = 1400;
const STEP = 1700;
const DROP = 700;
const MORPH = 1000;
const PATH = 2200;
const HOLD = 6500;
const RESET = 2400;

/** Onde cai a palavra: perto da ponta do lado que ela puxa, uma ao lado da outra. */
const POLE = 0.9;
const BESIDE = 3.4;
const NARROW = 560;

const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const easeOut = (share: number) => 1 - (1 - clamp(share)) ** 3;
const easeInOut = (share: number) => {
  const t = clamp(share);
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
};

interface Palette extends Colors {
  ink: string;
  soft: string;
  paper: string;
  red: string;
  sans: string;
  serif: string;
}

function readPalette(element: Element): Palette {
  const style = getComputedStyle(element);
  const read = (name: string) => style.getPropertyValue(name).trim();
  return {
    sheet: read("--sheet"),
    sheetSide: read("--sheet-side"),
    line: read("--sheet-line"),
    ink: read("--ink"),
    soft: read("--soft"),
    paper: read("--paper"),
    red: read("--red"),
    sans: read("--sans"),
    serif: read("--serif"),
  };
}

export function play(root: HTMLElement): void {
  const parsed = JSON.parse(root.dataset.maquete ?? "null") as Scene | null;
  const stage = root.querySelector<HTMLElement>(".maquete-stage");
  const canvas = root.querySelector("canvas");
  const context = canvas?.getContext("2d");
  if (!parsed || !stage || !canvas || !context || parsed.stages.length === 0) return;
  const scene = parsed;
  const words = [...root.querySelectorAll<HTMLElement>("[data-etapa]")];
  root.dataset.vivo = "";

  const flat = new Float32Array(TRACK * AXES.length * ROW);
  const grounds = scene.stages.map(terrain);
  const work = new Float32Array(flat.length);
  const count = scene.stages.length;
  const final = scene.stages[count - 1] ?? [];
  const landed = INTRO + count * STEP;
  const pathStart = landed + 200;
  const resetStart = pathStart + PATH + HOLD;
  const loop = resetStart + RESET + 600;
  /** Quadro parado, para quem pede menos movimento: tudo lido e a câmera inclinada. */
  const still = pathStart + PATH;

  const spots = placeLandings(scene);
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let palette: Palette | null = null;
  let clock = motion.matches ? still : 0;
  let visible = false;
  let request = 0;
  let last = 0;
  const pointer = { x: 0, y: 0, toX: 0, toY: 0 };
  let lit = -2;

  function paint() {
    if (!canvas || !context || !stage) return;
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (width === 0 || height === 0) return;
    palette ??= readPalette(root);
    const density = Math.min(2.5, window.devicePixelRatio || 1);
    const pixelWidth = Math.round(width * density);
    const pixelHeight = Math.round(height * density);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    context.setTransform(density, 0, 0, density, 0, 0);
    context.clearRect(0, 0, width, height);

    const t = clock;
    const resetting = clamp((t - resetStart) / RESET);
    const back = easeInOut(resetting);
    // Numa tela estreita a folha inclina menos, para os nomes dos eixos não se encostarem.
    const most = width < NARROW ? 0.72 : 1;
    const tiltBase = easeInOut((t - INTRO) / (count * STEP + 600)) * (1 - back) * most;
    const tilt = clamp(tiltBase - pointer.y * 0.14, 0, most);
    const turn = pointer.x * 0.1;
    const projection = project({ tilt, turn, steepest: most, width, height });

    // Etapa atual: a última que já começou, crescendo a partir da anterior.
    let heights: Float32Array = flat;
    let current = -1;
    for (let k = 0; k < count; k++) if (t >= INTRO + k * STEP) current = k;
    if (current >= 0) {
      const from = current === 0 ? flat : (grounds[current - 1] as Float32Array);
      const share = easeInOut((t - INTRO - current * STEP - DROP * 0.4) / MORPH);
      heights = blend(from, grounds[current] as Float32Array, share, work);
    }
    if (back > 0) heights = blend(grounds[count - 1] as Float32Array, flat, back, work);
    const asked = new Set((current >= 0 ? (scene.stages[current] ?? []) : []).map(([axis]) => axis));

    const colors = palette;
    drawSheet(context, projection, colors);
    printSheet(context, projection, colors, scene, asked, 1 - back);
    drawTerrain(context, heights, projection);
    const fade = 1 - back;
    drawPath(context, projection, heights, final, colors, easeInOut((t - pathStart) / PATH) * fade);
    drawLandings(context, projection, heights, scene, spots, colors, t, fade);
    syncWords(back > 0 ? -1 : current);
  }

  function syncWords(upTo: number) {
    if (upTo === lit) return;
    lit = upTo;
    for (const word of words) word.classList.toggle("lida", Number(word.dataset.etapa) <= upTo);
  }

  function frame(now: number) {
    request = 0;
    const step = last ? Math.min(64, now - last) : 16;
    last = now;
    if (!motion.matches) clock = (clock + step) % loop;
    const ease = Math.min(1, step / 220);
    pointer.x += (pointer.toX - pointer.x) * ease;
    pointer.y += (pointer.toY - pointer.y) * ease;
    paint();
    if (running()) request = requestAnimationFrame(frame);
  }

  const running = () => visible && !document.hidden && !motion.matches;

  function wake() {
    if (request || !running()) return;
    last = 0;
    request = requestAnimationFrame(frame);
  }

  function sleep() {
    if (!request) return;
    cancelAnimationFrame(request);
    request = 0;
  }

  const update = () => (running() ? wake() : sleep());

  new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
    update();
  }).observe(stage);
  document.addEventListener("visibilitychange", update);
  motion.addEventListener("change", () => {
    if (motion.matches) clock = still;
    update();
    paint();
  });
  new ResizeObserver(() => paint()).observe(stage);
  document.fonts?.ready.then(() => {
    palette = null;
    paint();
  });

  const aim = (event: PointerEvent) => {
    const box = stage.getBoundingClientRect();
    pointer.toX = clamp(((event.clientX - box.left) / box.width) * 2 - 1, -1, 1);
    pointer.toY = clamp(((event.clientY - box.top) / box.height) * 2 - 1, -1, 1);
    if (motion.matches) {
      pointer.x = pointer.toX;
      pointer.y = pointer.toY;
      paint();
    }
  };
  stage.addEventListener("pointermove", aim);
  stage.addEventListener("pointerleave", () => {
    pointer.toX = 0;
    pointer.toY = 0;
    if (motion.matches) {
      pointer.x = 0;
      pointer.y = 0;
      paint();
    }
  });

  paint();
}

/** Posição de cada palavra na folha. Palavras do mesmo lado do mesmo eixo ficam lado a lado. */
function placeLandings(scene: Scene): [number, number][] {
  const seen = new Map<string, number>();
  return scene.landings.map(({ axis, side }) => {
    const key = `${axis}.${side}`;
    const order = seen.get(key) ?? 0;
    seen.set(key, order + 1);
    const inward = order * BESIDE;
    const x = side === "high" ? POLE * TRACK - inward : (1 - POLE) * TRACK + inward;
    return [x, rowOf(axis)];
  });
}

/** Linhas dos eixos e nomes, impressos na folha: acompanham a inclinação dela. */
function printSheet(
  context: CanvasRenderingContext2D,
  projection: Projection,
  colors: Palette,
  scene: Scene,
  asked: Set<Axis>,
  fade: number,
): void {
  context.save();
  context.transform(...projection.plane);
  const unit = 1 / projection.scale;
  context.lineWidth = unit;
  context.strokeStyle = colors.line;
  context.beginPath();
  for (let row = 1; row < AXES.length; row++) {
    context.moveTo(SHEET.left + 2, row * ROW);
    context.lineTo(SHEET.right - 2, row * ROW);
  }
  context.stroke();

  const size = clamp(projection.scale * ROW * 0.36, 10, 13.5) * unit;
  const fit = (text: string, room: number, weight: number, family: string, base: number) => {
    context.font = `${weight} ${base}px ${family}`;
    const width = context.measureText(text).width;
    if (width > room) context.font = `${weight} ${(base * room) / width}px ${family}`;
  };
  for (const axis of AXES) {
    const y = rowOf(axis);
    const { name, low, high } = scene.axes[axis];
    const on = asked.has(axis);

    // Eixo que o briefing não pede: a linha abre espaço para dizer isso no meio da faixa.
    const quiet = !on && fade > 0;
    let gap = 0;
    let quietFont = "";
    if (quiet) {
      fit(scene.notAsked, TRACK * 0.6, 400, colors.serif, size * 0.95);
      quietFont = `italic ${context.font}`;
      context.font = quietFont;
      gap = context.measureText(scene.notAsked).width / 2 + 2;
    }
    context.strokeStyle = colors.soft;
    context.globalAlpha = on ? 0.9 : 0.45;
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(TRACK / 2 - gap, y);
    context.moveTo(TRACK / 2 + gap, y);
    context.lineTo(TRACK, y);
    for (const x of quiet ? [0, TRACK] : [0, TRACK / 2, TRACK]) {
      context.moveTo(x, y - 1.3);
      context.lineTo(x, y + 1.3);
    }
    context.stroke();
    context.globalAlpha = 1;

    context.textBaseline = "middle";
    context.textAlign = "right";
    context.fillStyle = colors.ink;
    fit(name, -SHEET.left - 4, 650, colors.sans, size);
    context.fillText(name, -2.5, y - ROW * 0.2);
    context.fillStyle = colors.soft;
    fit(low, -SHEET.left - 4, 400, colors.sans, size);
    context.fillText(low, -2.5, y + ROW * 0.22);
    context.textAlign = "left";
    fit(high, SHEET.right - TRACK - 4, 400, colors.sans, size);
    context.fillText(high, TRACK + 2.5, y + ROW * 0.22);

    if (quiet) {
      context.globalAlpha = 0.85 * fade;
      context.textAlign = "center";
      context.font = quietFont;
      context.fillText(scene.notAsked, TRACK / 2, y);
      context.globalAlpha = 1;
    }
  }
  context.restore();
}

/** A direção da busca: o caminho que liga o alvo de cada eixo pedido, por cima do relevo. */
function drawPath(
  context: CanvasRenderingContext2D,
  projection: Projection,
  heights: Float32Array,
  pulls: readonly Pull[],
  colors: Palette,
  share: number,
): void {
  if (share <= 0) return;
  const targets = [...pulls]
    .sort((a, b) => rowOf(a[0]) - rowOf(b[0]))
    .map(([axis, value]) => [value * TRACK, rowOf(axis)]);
  const PIECES = 28;
  const points: [number, number][] = [];
  targets.forEach(([x = 0, y = 0], index) => {
    const [px = x, py = y] = targets[index - 1] ?? [];
    for (let piece = index === 0 ? PIECES : 1; piece <= PIECES; piece++) {
      const along = piece / PIECES;
      const sx = px + (x - px) * along;
      const sy = py + (y - py) * along;
      points.push(toScreen(sx, sy, heightAt(heights, sx, sy), projection));
    }
  });
  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1] as [number, number];
    const [bx, by] = points[i] as [number, number];
    lengths.push((lengths[i - 1] ?? 0) + Math.hypot(bx - ax, by - ay));
  }
  const reach = (lengths[lengths.length - 1] ?? 0) * share;
  const trail = new Path2D();
  points.forEach(([x, y], i) => {
    if ((lengths[i] ?? 0) > reach) return;
    if (i === 0) trail.moveTo(x, y);
    else trail.lineTo(x, y);
  });
  context.lineJoin = "round";
  context.lineCap = "round";
  context.strokeStyle = colors.paper;
  context.lineWidth = 4.5;
  context.stroke(trail);
  context.strokeStyle = colors.red;
  context.lineWidth = 1.8;
  context.stroke(trail);

  targets.forEach(([x = 0, y = 0], index) => {
    const at = index * PIECES;
    if ((lengths[at] ?? 0) > reach) return;
    const [sx, sy] = toScreen(x, y, heightAt(heights, x, y), projection);
    context.beginPath();
    context.arc(sx, sy, 4.2, 0, 2 * Math.PI);
    context.fillStyle = colors.paper;
    context.fill();
    context.lineWidth = 1.8;
    context.strokeStyle = colors.red;
    context.stroke();
  });
}

/** Cada palavra cai como um ponto no seu eixo, com o nome por cima enquanto é a palavra da vez. */
function drawLandings(
  context: CanvasRenderingContext2D,
  projection: Projection,
  heights: Float32Array,
  scene: Scene,
  spots: [number, number][],
  colors: Palette,
  t: number,
  fade: number,
): void {
  const width = context.canvas.width / (context.getTransform().a || 1);
  const tags: { x: number; y: number; word: string; alpha: number }[] = [];
  scene.landings.forEach(({ stage, word }, index) => {
    const start = INTRO + stage * STEP;
    if (t < start || fade <= 0) return;
    const fall = easeOut((t - start) / DROP);
    const [x, y] = spots[index] as [number, number];
    const [sx, sy] = toScreen(x, y, heightAt(heights, x, y), projection);
    const dotY = sy - (1 - fall) * 46;
    context.globalAlpha = fade * Math.min(1, fall * 1.6);
    context.beginPath();
    context.arc(sx, dotY, 3.1, 0, 2 * Math.PI);
    context.fillStyle = colors.ink;
    context.fill();
    context.lineWidth = 1.4;
    context.strokeStyle = colors.paper;
    context.stroke();
    context.globalAlpha = 1;
    const showing = clamp((t - start) / 250) * clamp((start + STEP + 300 - t) / 350);
    if (showing > 0) tags.push({ x: sx, y: dotY, word, alpha: showing * fade });
  });

  context.font = `600 12.5px ${colors.sans}`;
  context.textBaseline = "middle";
  context.textAlign = "center";
  for (const { x, y, word, alpha } of tags) {
    const textWidth = context.measureText(word).width;
    const boxWidth = textWidth + 12;
    const left = clamp(x - boxWidth / 2, 4, Math.max(4, width - boxWidth - 4));
    const top = y - 34;
    context.globalAlpha = alpha;
    context.beginPath();
    context.moveTo(Math.round(x) + 0.5, top + 21);
    context.lineTo(Math.round(x) + 0.5, y - 4);
    context.lineWidth = 1;
    context.strokeStyle = colors.ink;
    context.stroke();
    context.fillStyle = colors.paper;
    context.fillRect(left, top, boxWidth, 21);
    context.strokeRect(left + 0.5, top + 0.5, boxWidth - 1, 20);
    context.fillStyle = colors.ink;
    context.fillText(word, left + boxWidth / 2, top + 11);
    context.globalAlpha = 1;
  }
}
