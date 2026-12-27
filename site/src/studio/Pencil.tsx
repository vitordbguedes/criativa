/**
 * Lápis dermatográfico vermelho, o que fotógrafo e editor usam para marcar a
 * folha de contato. É a única cor de destaque do site e sempre quer dizer
 * decisão: da crIAtiva quando o traço é fino, da pessoa quando é grosso.
 */

/** Traço que não fecha certinho, sempre igual para a mesma foto. */
function loop(id: string): string {
  const seed = [...id].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 9973, 7);
  const jitter = (i: number) => (((seed * (i + 3) * 7919) % 100) / 100 - 0.5) * 3.2;
  const start = -2.1 + jitter(1) * 0.12;
  const points = Array.from({ length: 15 }, (_, i) => {
    const angle = start + (i / 12.6) * Math.PI * 2;
    const drift = i * 0.22;
    return [
      50 + Math.cos(angle) * (47 + jitter(i) * 0.5 - drift),
      50 + Math.sin(angle) * (46 + jitter(i + 20) * 0.6 - drift),
    ];
  }) as [number, number][];
  let path = `M${fixed(points[0] as [number, number])}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i] as [number, number];
    const [nx, ny] = points[i + 1] as [number, number];
    path += `Q${fixed([x, y])} ${fixed([(x + nx) / 2, (y + ny) / 2])}`;
  }
  return path;
}

const fixed = ([x, y]: [number, number]) => `${x.toFixed(1)} ${y.toFixed(1)}`;

export function Circle({ id, own }: { id: string; own: boolean }) {
  return (
    <svg className={own ? "pencil own" : "pencil"} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path d={loop(id)} pathLength={1} />
    </svg>
  );
}

export function CircleIcon() {
  return (
    <svg className="icon" viewBox="0 0 20 20" aria-hidden="true">
      <path d="M12.6 3.3C8.3 1.7 3.4 4.6 3 9.4c-.4 4.700 3.600 7.900 7.900 7.500 4.200-.4 6.900-3.900 6.200-7.900C16.500 5.800 13.700 3.700 9.800 3.900" />
    </svg>
  );
}

export function CrossIcon() {
  return (
    <svg className="icon" viewBox="0 0 20 20" aria-hidden="true">
      <path d="M4.200 4.600 15.700 15.800M15.900 4.200 4.400 15.600" />
    </svg>
  );
}
