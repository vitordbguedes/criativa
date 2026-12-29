import type { BankPhoto } from "@criativa/motor";
import { useState } from "react";
import type { Ui } from "../i18n/ui.ts";
import { type Live, searchBanks, tellChosen } from "./live.ts";

interface Props {
  ui: Ui;
  live: Live;
  query: string;
}

/** Fotos dos bancos externos. Elas não têm nota: a crIAtiva só mede o acervo próprio. */
export function Banks({ ui, live, query }: Props) {
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  const [found, setFound] = useState<{ query: string; photos: BankPhoto[] } | null>(null);
  const photos = found?.query === query ? found.photos : [];

  async function run() {
    setState("busy");
    try {
      setFound({ query, photos: await searchBanks(live, query) });
      setState("idle");
    } catch {
      setState("failed");
    }
  }

  return (
    <section className="banks" aria-label={ui.searchBanks}>
      <button type="button" className="link" disabled={state === "busy" || !query} onClick={run}>
        {state === "busy" ? ui.searching : ui.searchBanks}
      </button>
      {state === "failed" && <p role="status">{ui.banksFailed}</p>}
      {photos.length > 0 && (
        <>
          <p className="small">{ui.banksNote}</p>
          <ul>
            {photos.map((photo) => (
              <li key={photo.id}>
                <a href={photo.source} target="_blank" rel="noreferrer" onClick={() => tellChosen(live, photo)}>
                  <img src={photo.image} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" />
                </a>
                <span>
                  <a href={photo.authorUrl} target="_blank" rel="noreferrer">
                    {photo.author}
                  </a>
                  , {photo.bank}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
