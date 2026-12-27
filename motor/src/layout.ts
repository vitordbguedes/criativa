export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Linhas de mesma altura e largura variável, como tiras de negativo na folha
 * de contato: nenhuma foto é cortada. `ratios` é largura dividida por altura.
 */
export function strips(ratios: number[], width: number, height: number, gap: number): Box[][] {
  const rows: Box[][] = [];
  let row: number[] = [];
  let y = 0;
  const close = (full: boolean) => {
    const free = width - gap * (row.length - 1);
    const natural = row.reduce((sum, ratio) => sum + ratio, 0);
    // A última tira não estica para preencher a folha.
    const h = full ? free / natural : Math.min(height, free / natural);
    let x = 0;
    rows.push(
      row.map((ratio) => {
        const box = { x, y, w: ratio * h, h };
        x += box.w + gap;
        return box;
      }),
    );
    y += h + gap;
    row = [];
  };
  for (const ratio of ratios) {
    const before = row.reduce((sum, value) => sum + value, 0) * height + gap * Math.max(0, row.length - 1);
    const after = before + ratio * height + (row.length ? gap : 0);
    // Fecha a tira onde a altura final fica mais perto da pedida.
    if (row.length && after > width && after - width > width - before) close(true);
    row.push(ratio);
    if (after >= width) close(true);
  }
  if (row.length) close(false);
  return rows;
}

/**
 * Prancha: encaixa as fotos aprovadas numa área fixa sem cortar nenhuma. Testa
 * todos os jeitos de dividir a sequência em linhas e em colunas, com e sem uma
 * foto maior na frente, e fica com o que desperdiça menos área.
 */
export function collage(ratios: number[], width: number, height: number, gap: number): Box[] {
  if (!ratios.length) return [];
  let best: { boxes: Box[]; cost: number } | null = null;
  const consider = (boxes: Box[]) => {
    const cost = costOf(boxes, width, height);
    if (!best || cost < best.cost) best = { boxes, cost };
  };
  for (const parts of partitions(ratios.length)) {
    consider(center(byRows(ratios, parts, width, height, gap), width, height));
    consider(center(byColumns(ratios, parts, width, height, gap), width, height));
  }
  if (ratios.length >= 3) {
    const [hero, ...rest] = ratios as [number, ...number[]];
    for (const parts of partitions(rest.length)) {
      const beside = heroBeside(hero, rest, parts, width, height, gap);
      if (beside) consider(center(beside, width, height));
    }
  }
  return (best as { boxes: Box[] } | null)?.boxes ?? [];
}

/** Todas as formas de cortar uma fila de n itens em grupos seguidos. */
function partitions(n: number): number[][] {
  const all: number[][] = [];
  for (let mask = 0; mask < 1 << (n - 1); mask++) {
    const parts = [1];
    for (let i = 0; i < n - 1; i++) {
      if (mask & (1 << i)) parts.push(1);
      else parts[parts.length - 1] = (parts[parts.length - 1] as number) + 1;
    }
    all.push(parts);
  }
  return all;
}

function groupsOf(ratios: number[], parts: number[]): number[][] {
  let at = 0;
  return parts.map((size) => {
    const group = ratios.slice(at, at + size);
    at += size;
    return group;
  });
}

function byRows(ratios: number[], parts: number[], width: number, height: number, gap: number): Box[] {
  const groups = groupsOf(ratios, parts);
  const heightFor = (w: number) =>
    groups.reduce((sum, g) => sum + (w - gap * (g.length - 1)) / g.reduce((s, r) => s + r, 0), 0) +
    gap * (groups.length - 1);
  const w = shrinkToFit(width, height, heightFor);
  let y = 0;
  return groups.flatMap((group) => {
    const h = (w - gap * (group.length - 1)) / group.reduce((sum, ratio) => sum + ratio, 0);
    let x = 0;
    const boxes = group.map((ratio) => {
      const box = { x, y, w: ratio * h, h };
      x += box.w + gap;
      return box;
    });
    y += h + gap;
    return boxes;
  });
}

function byColumns(ratios: number[], parts: number[], width: number, height: number, gap: number): Box[] {
  // Coluna é linha deitada: inverte as proporções, monta e desinverte.
  return byRows(
    ratios.map((ratio) => 1 / ratio),
    parts,
    height,
    width,
    gap,
  ).map(({ x, y, w, h }) => ({ x: y, y: x, w: h, h: w }));
}

function heroBeside(
  hero: number,
  rest: number[],
  parts: number[],
  width: number,
  height: number,
  gap: number,
): Box[] | null {
  // Procura a largura da foto da frente em que os dois lados terminam na mesma altura.
  let low = 0.2;
  let high = 0.8;
  const side = (share: number) => byRows(rest, parts, width - gap - width * share, Number.POSITIVE_INFINITY, gap);
  const bottom = (boxes: Box[]) => Math.max(...boxes.map((box) => box.y + box.h));
  for (let i = 0; i < 30; i++) {
    const middle = (low + high) / 2;
    if ((width * middle) / hero < bottom(side(middle))) low = middle;
    else high = middle;
  }
  const share = (low + high) / 2;
  const h = (width * share) / hero;
  const others = side(share);
  if (Math.abs(bottom(others) - h) > 2) return null;
  const scale = Math.min(1, height / h);
  const place = (box: Box) => ({ x: box.x * scale, y: box.y * scale, w: box.w * scale, h: box.h * scale });
  return [
    place({ x: 0, y: 0, w: width * share, h }),
    ...others.map((box) => place({ ...box, x: box.x + width * share + gap })),
  ];
}

function shrinkToFit(width: number, height: number, heightFor: (w: number) => number): number {
  if (heightFor(width) <= height) return width;
  let low = 0;
  let high = width;
  for (let i = 0; i < 30; i++) {
    const middle = (low + high) / 2;
    if (heightFor(middle) <= height) low = middle;
    else high = middle;
  }
  return low;
}

function center(boxes: Box[], width: number, height: number): Box[] {
  const right = Math.max(...boxes.map((box) => box.x + box.w));
  const bottom = Math.max(...boxes.map((box) => box.y + box.h));
  const dx = (width - right) / 2;
  const dy = (height - bottom) / 2;
  return boxes.map((box) => ({ ...box, x: box.x + dx, y: box.y + dy }));
}

/** Área vazia, com multa para prancha em que uma foto vira selo ao lado de outra gigante. */
function costOf(boxes: Box[], width: number, height: number): number {
  const areas = boxes.map((box) => box.w * box.h);
  const empty = 1 - areas.reduce((sum, area) => sum + area, 0) / (width * height);
  const uneven = Math.max(...areas) / Math.min(...areas);
  return empty + 0.02 * Math.max(0, uneven - 4);
}
