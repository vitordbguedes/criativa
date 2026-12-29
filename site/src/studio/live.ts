import type { BankPhoto, Lang, ModelReading } from "@criativa/motor";
import { useEffect, useState } from "react";

/**
 * Modo com servidor. O endereço vem de `config.json` e a rota de saúde diz o
 * que está ligado. Sem endereço, sem resposta ou com erro, o site fica com a
 * leitura por regra e o acervo próprio, sem aviso de falha para quem usa.
 */
export interface Live {
  url: string;
  reading: boolean;
  search: boolean;
}

const OFF: Live = { url: "", reading: false, search: false };
/** Espera a pessoa parar de digitar antes de gastar uma leitura. */
const PAUSE = 1200;
const SHORTEST = 12;

export function useLive(): Live {
  const [live, setLive] = useState(OFF);
  useEffect(() => {
    (async () => {
      const { api } = await (await fetch("./config.json")).json();
      if (!api) return;
      const response = await fetch(`${api}/v1/saude`, { signal: AbortSignal.timeout(4000) });
      const { leitura, busca } = await response.json();
      setLive({ url: api, reading: leitura === true, search: busca === true });
    })().catch(() => {});
  }, []);
  return live;
}

/** Leitura do modelo para este texto, ou null enquanto ela não chega. */
export function useModelReading(live: Live, brief: string, lang: Lang, wanted: boolean): ModelReading | null {
  const [last, setLast] = useState<{ brief: string; reading: ModelReading } | null>(null);
  useEffect(() => {
    if (!live.reading || !wanted || brief.trim().length < SHORTEST) return;
    const stop = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const reading = await post<ModelReading>(live, "leitura", { briefing: brief, lang }, stop.signal);
        setLast({ brief, reading });
      } catch {}
    }, PAUSE);
    return () => {
      clearTimeout(timer);
      stop.abort();
    };
  }, [live, brief, lang, wanted]);
  return last?.brief === brief ? last.reading : null;
}

export function searchBanks(live: Live, query: string): Promise<BankPhoto[]> {
  return post(live, "busca", { busca: query.slice(0, 80) });
}

export function tellChosen(live: Live, photo: BankPhoto): void {
  if (photo.chosen) post(live, "escolha", { endereco: photo.chosen }).catch(() => {});
}

async function post<T>(live: Live, route: string, body: object, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${live.url}/v1/${route}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    signal: signal ?? AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`${route}: ${response.status}`);
  return response.json();
}
