import {
  type AxisValues,
  fold,
  type Lang,
  MEASURE_SIZE,
  measure,
  type Ruler,
  readBrief,
  toAxes,
  UNSEEN,
  type WordFile,
  WordIndex,
} from "@criativa/motor";
import ruler from "../../../acervo/regua.json";
import { dataUrl, keepPhoto } from "./assets.ts";
import type { Catalog, GuestPhoto, Source } from "./view.ts";

/** Lado maior com que a foto fica guardada na aba. Basta para ver e para a prancha. */
const KEEP_SIZE = 1400;
export const MOST_PHOTOS = 60;
const OPENVERSE = "https://api.openverse.org/v1/images/";
/** Limite do Openverse por página para quem não tem conta. */
const PAGE = 20;

interface About {
  id: string;
  source: Exclude<Source, "house">;
  alt: string;
  credit: GuestPhoto["photo"]["credit"];
  terms: GuestPhoto["terms"];
}

/** Mede a foto na aba, com a mesma régua do acervo. Nenhuma imagem sai do aparelho. */
async function toGuest(file: Blob, about: About, vector: number): Promise<GuestPhoto> {
  const bitmap = await createImageBitmap(file);
  const { width, height } = bitmap;
  const { data, ...small } = draw(bitmap, MEASURE_SIZE).pixels();
  const { raw, palette, detail } = measure({ data, ...small, channels: 4 });
  const kept = await draw(bitmap, KEEP_SIZE).blob();
  bitmap.close();
  keepPhoto(about.id, URL.createObjectURL(kept));
  const axes: AxisValues = { ...toAxes(raw, ruler as Ruler), people: 0.5, motion: 0.5, distance: 0.5 };
  return {
    id: about.id,
    source: about.source,
    alt: about.alt,
    terms: about.terms,
    photo: {
      id: about.id,
      width,
      height,
      axes,
      palette,
      detail,
      embedding: new Array(vector).fill(0),
      unknown: UNSEEN,
      unlabelled: about.terms.words.length === 0,
      credit: about.credit,
      use: [],
      care: [],
    },
  };
}

function draw(bitmap: ImageBitmap, longest: number) {
  const scale = Math.min(1, longest / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(2, Math.round(bitmap.width * scale));
  const height = Math.max(2, Math.round(bitmap.height * scale));
  const canvas = Object.assign(document.createElement("canvas"), { width, height });
  const paint = canvas.getContext("2d", { willReadFrequently: true });
  if (!paint) throw new Error("Este navegador não desenha imagem");
  paint.fillStyle = "#ffffff";
  paint.fillRect(0, 0, width, height);
  paint.imageSmoothingQuality = "high";
  paint.drawImage(bitmap, 0, 0, width, height);
  return {
    pixels: () => ({ data: paint.getImageData(0, 0, width, height).data, width, height }),
    blob: () =>
      new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Foto não coube"))), "image/jpeg", 0.88);
      }),
  };
}

/** As palavras que o índice conhece no que a pessoa escreveu sobre a foto. */
export function termsOf(text: string, lang: Lang, index: WordIndex): GuestPhoto["terms"] {
  return { index, words: readBrief(text, lang, index).direction.subjects.map(({ word }) => word) };
}

/** "corrida_noite-02.jpg" descreve a foto. "IMG_2041.jpg" não. */
export function describe(name: string): string {
  const text = name
    .replace(/\.\w+$/, "")
    .replace(/[\d_\-.()]+/g, " ")
    .replace(/\b(img|dsc|dscn|dscf|pxl|screenshot|image|foto|photo|whatsapp|untitled|captura|tela)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > 2 ? text : "";
}

let last = 0;

export async function fromFiles(files: File[], catalog: Catalog): Promise<{ guests: GuestPhoto[]; unread: number }> {
  const guests: GuestPhoto[] = [];
  let unread = 0;
  // Uma por vez: vinte fotos de câmera abertas juntas derrubam a aba no celular.
  for (const file of files) {
    const alt = describe(file.name);
    try {
      const about: About = {
        id: `own-${++last}`,
        source: "own",
        alt,
        credit: { author: "", authorUrl: "", title: file.name, source: "", license: "" },
        terms: termsOf(alt, catalog.lang, catalog.words),
      };
      guests.push(await toGuest(file, about, vectorOf(catalog)));
    } catch {
      unread++;
    }
  }
  return { guests, unread };
}

export function relabel(guest: GuestPhoto, alt: string, catalog: Catalog): GuestPhoto {
  const terms = termsOf(alt, catalog.lang, catalog.words);
  return { ...guest, alt, terms, photo: { ...guest.photo, unlabelled: terms.words.length === 0 } };
}

let english: Promise<WordIndex> | null = null;

/** O Openverse é descrito quase todo em inglês, então a busca e as etiquetas usam esse índice. */
export function englishOf(catalog: Catalog): Promise<WordIndex> {
  if (catalog.lang === "en") return Promise.resolve(catalog.words);
  english ??= fetch(dataUrl("palavras.en"))
    .then((response) => response.json())
    .then((file: WordFile) => new WordIndex(file));
  english.catch(() => {
    english = null;
  });
  return english;
}

interface Found {
  id: string;
  title: string | null;
  creator: string | null;
  creator_url: string | null;
  foreign_landing_url: string;
  license: string;
  license_version: string | null;
  tags: { name: string }[] | null;
  thumbnail: string;
}

/** Fotos com licença que permite uso comercial e adaptação, medidas aqui como as outras. */
export async function fromOpenverse(query: string, catalog: Catalog): Promise<GuestPhoto[]> {
  const address = new URL(OPENVERSE);
  address.search = new URLSearchParams({
    q: query.slice(0, 200),
    page_size: String(PAGE),
    license_type: "commercial,modification",
    category: "photograph",
  }).toString();
  const [response, index] = await Promise.all([
    fetch(address, { signal: AbortSignal.timeout(20_000) }),
    englishOf(catalog),
  ]);
  if (!response.ok) throw new Error(`Openverse: ${response.status}`);
  const { results } = (await response.json()) as { results: Found[] };
  const guests = await Promise.all(
    results.map(async (item) => {
      try {
        const thumb = await fetch(webAddress(item.thumbnail), { signal: AbortSignal.timeout(20_000) });
        if (!thumb.ok) return [];
        const title = item.title?.trim() || query;
        const text = [title, ...(item.tags ?? []).map(({ name }) => name)].join(". ").slice(0, 900);
        const about: About = {
          id: `net-${item.id}`.slice(0, 40).replace(/[^\w-]/g, ""),
          source: "net",
          alt: title,
          credit: {
            author: item.creator?.trim() || "Openverse",
            authorUrl: webAddress(item.creator_url),
            title,
            source: webAddress(item.foreign_landing_url),
            license: licenseName(item.license, item.license_version),
          },
          terms: termsOf(fold(text), "en", index),
        };
        return [await toGuest(await thumb.blob(), about, vectorOf(catalog))];
      } catch {
        return [];
      }
    }),
  );
  return guests.flat();
}

/** Endereço que veio de fora só vira link se for de página da web. */
function webAddress(address: string | null): string {
  return address && /^https?:\/\//i.test(address) ? address : "";
}

export function licenseName(code: string, version: string | null): string {
  if (code === "pdm") return "Public Domain Mark";
  const name = code === "cc0" ? "CC0" : `CC ${code.toUpperCase()}`;
  return version ? `${name} ${version}` : name;
}

function vectorOf(catalog: Catalog): number {
  return catalog.photos[0]?.embedding.length ?? 0;
}
