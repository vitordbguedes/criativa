import type { Ui } from "../i18n/ui.ts";
import { photoUrl } from "./assets.ts";
import { type BoardContent, licenseOf, PHOTO_AREA } from "./boardContent.ts";

const WIDTH = 1920;
const HEIGHT = 1080;
const MARGIN = 48;
const COLUMN = { x: MARGIN + PHOTO_AREA.width + 48, width: WIDTH - MARGIN * 2 - PHOTO_AREA.width - 48 };
const INK = "#121211";
const SOFT = "#5c5c58";
const FACE = '"Special Gothic Variable", sans-serif';

/** Desenha a prancha em PNG no próprio navegador. Nada sobe para servidor nenhum. */
export async function boardImage(ui: Ui, board: BoardContent): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const paint = canvas.getContext("2d");
  if (!paint) throw new Error("Este navegador não desenha imagem");
  await Promise.all([document.fonts.load(`700 26px ${FACE}`), document.fonts.load(`400 20px ${FACE}`)]);
  const images = await Promise.all(board.frames.map(({ photo }) => load(photoUrl(photo.id, "large"))));

  paint.fillStyle = "#ffffff";
  paint.fillRect(0, 0, WIDTH, HEIGHT);
  board.boxes.forEach((box, i) => {
    const image = images[i];
    if (image) paint.drawImage(image, MARGIN + box.x, MARGIN + box.y, box.w, box.h);
  });

  let y = MARGIN + 22;
  const title = (text: string) => {
    paint.fillStyle = INK;
    paint.font = `700 24px ${FACE}`;
    paint.fillText(text, COLUMN.x, y);
    y += 32;
  };
  const lines = (text: string, size = 19, color = INK) => {
    paint.fillStyle = color;
    paint.font = `400 ${size}px ${FACE}`;
    for (const line of wrap(paint, text, COLUMN.width)) {
      if (y > HEIGHT - MARGIN) return;
      paint.fillText(line, COLUMN.x, y);
      y += Math.round(size * 1.38);
    }
  };
  const section = (name: string, content: string[]) => {
    if (!content.length) return;
    title(name);
    for (const text of content) {
      lines(text);
      y += 5;
    }
    y += 22;
  };

  section(ui.direction, [board.direction].filter(Boolean));
  if (board.subjects.length) section(ui.subject, [board.subjects.join(", ")]);
  if (board.avoid.length) section(ui.leftOut, [board.avoid.join(", ")]);

  title(ui.palette);
  const total = board.palette.reduce((sum, swatch) => sum + Math.max(0.06, swatch.share), 0);
  let x = COLUMN.x;
  for (const { hex, share, ink } of board.palette) {
    const w = (Math.max(0.06, share) / total) * COLUMN.width;
    paint.fillStyle = hex;
    paint.fillRect(x, y - 12, w, 84);
    if (w > 84) {
      paint.fillStyle = ink;
      paint.font = `500 16px ${FACE}`;
      paint.fillText(hex.toUpperCase(), x + 10, y + 60);
    }
    x += w;
  }
  y += 116;

  section(ui.takeAway, board.use);
  section(ui.avoid, board.care);

  // O crédito é condição da licença: fica no rodapé da imagem, sempre.
  const names = board.frames
    .filter(({ photo }) => photo.credit.author)
    .map(({ photo }) => `${photo.credit.author} (${licenseOf(photo.credit)})`);
  const credits = names.length ? `${ui.credits}: ${names.join(", ")}.` : "";
  paint.font = `400 14px ${FACE}`;
  paint.fillStyle = SOFT;
  const rows = credits ? wrap(paint, credits, COLUMN.width) : [];
  paint.clearRect(COLUMN.x, HEIGHT - MARGIN - rows.length * 19 - 10, COLUMN.width, rows.length * 19 + 10);
  paint.fillStyle = "#ffffff";
  paint.fillRect(COLUMN.x, HEIGHT - MARGIN - rows.length * 19 - 10, COLUMN.width, rows.length * 19 + 10);
  paint.fillStyle = SOFT;
  rows.forEach((row, i) => {
    paint.fillText(row, COLUMN.x, HEIGHT - MARGIN - (rows.length - 1 - i) * 19);
  });

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("A imagem não foi gerada"))), "image/png");
  });
}

function load(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Foto não carregou: ${url}`));
    image.src = url;
  });
}

function wrap(paint: CanvasRenderingContext2D, text: string, width: number): string[] {
  const rows: string[] = [];
  let row = "";
  for (const word of text.split(" ")) {
    const longer = row ? `${row} ${word}` : word;
    if (row && paint.measureText(longer).width > width) {
      rows.push(row);
      row = word;
    } else row = longer;
  }
  if (row) rows.push(row);
  return rows;
}
