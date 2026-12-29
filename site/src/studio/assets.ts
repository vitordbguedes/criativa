/** Endereços das fotos que chegaram nesta visita. Existem só na memória desta aba. */
const guests = new Map<string, string>();

export function keepPhoto(id: string, url: string): void {
  guests.set(id, url);
}

export function dropPhoto(id: string): void {
  const url = guests.get(id);
  if (url) URL.revokeObjectURL(url);
  guests.delete(id);
}

/** Todas as páginas ficam na raiz do site, então o caminho relativo serve em qualquer endereço. */
export function photoUrl(id: string, size: "small" | "large"): string {
  return guests.get(id) ?? `./acervo/${size === "small" ? "p" : "g"}/${id}.webp`;
}

export function dataUrl(name: string): string {
  return `./dados/${name}.json`;
}
