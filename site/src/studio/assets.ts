const base = import.meta.env.BASE_URL.replace(/\/?$/, "/");

export function photoUrl(id: string, size: "small" | "large"): string {
  return `${base}acervo/${size === "small" ? "p" : "g"}/${id}.webp`;
}

export function dataUrl(name: string): string {
  return `${base}dados/${name}.json`;
}
