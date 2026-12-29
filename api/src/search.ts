import type { BankPhoto } from "@criativa/motor";
import { type Env, Refusal } from "./env.ts";

const PER_BANK = 12;

type Fetch = (url: string, init?: RequestInit) => Promise<Response>;

/** Unsplash e Pexels. Um banco fora do ar não derruba o outro. */
export async function search(env: Env, query: unknown, get: Fetch = (url, init) => fetch(url, init)) {
  if (typeof query !== "string" || !query.trim() || query.length > 80) throw new Refusal(400, "busca-vazia");
  const banks: Promise<BankPhoto[]>[] = [];
  if (env.UNSPLASH_ACCESS_KEY) banks.push(unsplash(query, env.UNSPLASH_ACCESS_KEY, get));
  if (env.PEXELS_API_KEY) banks.push(pexels(query, env.PEXELS_API_KEY, get));
  if (!banks.length) throw new Refusal(503, "busca-desligada");
  const answers = await Promise.allSettled(banks);
  const photos = answers.flatMap((answer) => (answer.status === "fulfilled" ? answer.value : []));
  if (!photos.length && answers.some((answer) => answer.status === "rejected")) {
    throw new Refusal(502, "bancos-fora-do-ar");
  }
  return photos;
}

async function json(response: Response) {
  if (!response.ok) throw new Error(`banco respondeu ${response.status}`);
  return response.json();
}

interface UnsplashPhoto {
  id: string;
  width: number;
  height: number;
  alt_description: string | null;
  urls: { small: string };
  links: { html: string; download_location: string };
  user: { name: string; links: { html: string } };
}

const credit = (url: string) => `${url}?utm_source=criativa&utm_medium=referral`;

async function unsplash(query: string, key: string, get: Fetch): Promise<BankPhoto[]> {
  const params = new URLSearchParams({ query, per_page: String(PER_BANK), content_filter: "high" });
  const { results } = (await json(
    await get(`https://api.unsplash.com/search/photos?${params}`, { headers: { authorization: `Client-ID ${key}` } }),
  )) as { results: UnsplashPhoto[] };
  return results.map((photo) => ({
    id: `unsplash-${photo.id}`,
    bank: "Unsplash",
    // O Unsplash exige que a imagem seja servida do endereço dele e que o uso seja avisado.
    image: photo.urls.small,
    chosen: photo.links.download_location,
    width: photo.width,
    height: photo.height,
    alt: photo.alt_description ?? "",
    author: photo.user.name,
    authorUrl: credit(photo.user.links.html),
    source: credit(photo.links.html),
  }));
}

interface PexelsPhoto {
  id: number;
  width: number;
  height: number;
  url: string;
  alt: string;
  photographer: string;
  photographer_url: string;
  src: { medium: string };
}

async function pexels(query: string, key: string, get: Fetch): Promise<BankPhoto[]> {
  const params = new URLSearchParams({ query, per_page: String(PER_BANK) });
  const { photos } = (await json(
    await get(`https://api.pexels.com/v1/search?${params}`, { headers: { authorization: key } }),
  )) as { photos: PexelsPhoto[] };
  return photos.map((photo) => ({
    id: `pexels-${photo.id}`,
    bank: "Pexels",
    image: photo.src.medium,
    chosen: null,
    width: photo.width,
    height: photo.height,
    alt: photo.alt,
    author: photo.photographer,
    authorUrl: photo.photographer_url,
    source: photo.url,
  }));
}

/** Avisa o Unsplash que alguém escolheu a foto, como pedem as regras da API. */
export async function chosen(env: Env, address: unknown, get: Fetch = (url, init) => fetch(url, init)): Promise<void> {
  if (!env.UNSPLASH_ACCESS_KEY) throw new Refusal(503, "busca-desligada");
  // Só este endereço: a rota não pode virar um atalho para chamar qualquer site com a chave.
  if (typeof address !== "string" || !/^https:\/\/api\.unsplash\.com\/photos\/[\w-]+\/download\?/.test(address)) {
    throw new Refusal(400, "endereco-invalido");
  }
  await get(address, { headers: { authorization: `Client-ID ${env.UNSPLASH_ACCESS_KEY}` } });
}
