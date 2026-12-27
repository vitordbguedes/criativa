/** Todas as páginas ficam na raiz do site, então o caminho relativo serve em qualquer endereço. */
export function photoUrl(id: string, size: "small" | "large"): string {
  return `./acervo/${size === "small" ? "p" : "g"}/${id}.webp`;
}

export function dataUrl(name: string): string {
  return `./dados/${name}.json`;
}
