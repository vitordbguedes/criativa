import { type Direction, translate } from "@criativa/motor";
import { type DragEvent, useEffect, useRef, useState } from "react";
import type { Ui } from "../i18n/ui.ts";
import { dropPhoto, photoUrl } from "./assets.ts";
import { englishOf, fromFiles, fromOpenverse, MOST_PHOTOS, relabel } from "./guests.ts";
import type { Catalog, GuestPhoto, Source } from "./view.ts";

interface Props {
  ui: Ui;
  catalog: Catalog | null;
  direction: Direction;
  source: Source;
  guests: GuestPhoto[];
  onSource(source: Source): void;
  onGuests(change: (guests: GuestPhoto[]) => GuestPhoto[]): void;
}

/** De onde vêm as fotos: acervo da casa, arquivos da pessoa ou busca aberta. */
export function Sources({ ui, catalog, direction, source, guests, onSource, onGuests }: Props) {
  const text = ui.sources;
  const amount = (name: Source) => guests.filter((guest) => guest.source === name).length;
  const tab = (name: Source, label: string, total: number) => (
    <button type="button" aria-pressed={source === name} onClick={() => onSource(name)} disabled={!catalog}>
      {label} {total > 0 && <span>{total}</span>}
    </button>
  );
  return (
    <section className="sources">
      <fieldset>
        <legend>{text.legend}</legend>
        {tab("house", text.house, catalog?.photos.length ?? 0)}
        {tab("own", text.own, amount("own"))}
        {tab("net", text.net, amount("net"))}
      </fieldset>
      {catalog && source === "own" && (
        <Own ui={ui} catalog={catalog} guests={guests.filter((g) => g.source === "own")} onGuests={onGuests} />
      )}
      {catalog && source === "net" && <Net ui={ui} catalog={catalog} direction={direction} onGuests={onGuests} />}
    </section>
  );
}

function Own({ ui, catalog, guests, onGuests }: Pick<Props, "ui" | "guests" | "onGuests"> & { catalog: Catalog }) {
  const text = ui.sources;
  const [busy, setBusy] = useState(false);
  const [unread, setUnread] = useState(0);
  const [over, setOver] = useState(false);

  async function add(files: File[]) {
    if (busy || !files.length) return;
    setBusy(true);
    const result = await fromFiles(files.slice(0, MOST_PHOTOS - guests.length), catalog);
    onGuests((before) => [...before, ...result.guests]);
    setUnread(result.unread + Math.max(0, files.length - (MOST_PHOTOS - guests.length)));
    setBusy(false);
  }

  const drop = (event: DragEvent) => {
    event.preventDefault();
    setOver(false);
    add([...event.dataTransfer.files].filter((file) => file.type.startsWith("image/")));
  };

  return (
    <div className="source">
      <label
        className={over ? "drop over" : "drop"}
        onDragOver={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={drop}
      >
        <input
          type="file"
          accept="image/*"
          multiple
          disabled={busy}
          onChange={(event) => {
            add([...(event.target.files ?? [])]);
            event.target.value = "";
          }}
        />
        <b>{busy ? text.measuring : text.pick}</b>
        <span>{text.privacy}</span>
      </label>
      <p role="status">{unread > 0 && text.unread.replace("{n}", String(unread))}</p>
      {guests.length > 0 && (
        <details open={guests.length <= 12}>
          <summary>
            {text.describe
              .replace("{n}", String(guests.filter(({ photo }) => !photo.unlabelled).length))
              .replace("{all}", String(guests.length))}
          </summary>
          <p>{text.describeWhy}</p>
          <ul>
            {guests.map((guest, i) => (
              <li key={guest.id}>
                <img src={photoUrl(guest.id, "small")} alt="" />
                <input
                  type="text"
                  value={guest.alt}
                  maxLength={120}
                  placeholder={text.describeHint}
                  aria-label={text.describeOne.replace("{n}", String(i + 1))}
                  onChange={(event) => {
                    const alt = event.target.value;
                    onGuests((all) => all.map((one) => (one.id === guest.id ? relabel(one, alt, catalog) : one)));
                  }}
                />
                <button
                  type="button"
                  className="link"
                  aria-label={`${text.remove}: ${i + 1}`}
                  onClick={() => {
                    dropPhoto(guest.id);
                    onGuests((all) => all.filter((one) => one.id !== guest.id));
                  }}
                >
                  {text.remove}
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

/** Mais palavras do que isto e a busca, que exige todas, volta vazia. */
const QUERY_WORDS = 2;

function Net({
  ui,
  catalog,
  direction,
  onGuests,
}: Pick<Props, "ui" | "direction" | "onGuests"> & { catalog: Catalog }) {
  const text = ui.sources;
  const [query, setQuery] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "empty" | "failed">("idle");
  const typed = useRef(false);
  const subjects = direction.subjects.map(({ word }) => word).join("|");

  // A busca já vem escrita, em inglês, com os assuntos do briefing.
  useEffect(() => {
    if (typed.current) return;
    let current = true;
    englishOf(catalog).then(
      (english) => {
        const words = subjects.split("|").flatMap((word) => (word && translate(word, catalog.words, english)) || []);
        if (current) setQuery([...new Set(words)].slice(0, QUERY_WORDS).join(" "));
      },
      () => {},
    );
    return () => {
      current = false;
    };
  }, [subjects, catalog]);

  async function search() {
    if (!query.trim() || state === "busy") return;
    setState("busy");
    try {
      const found = await fromOpenverse(query.trim(), catalog);
      onGuests((before) => {
        const known = new Set(found.map(({ id }) => id));
        return [...before.filter(({ id }) => !known.has(id)), ...found];
      });
      setState(found.length ? "idle" : "empty");
    } catch {
      setState("failed");
    }
  }

  return (
    <form
      className="source"
      onSubmit={(event) => {
        event.preventDefault();
        search();
      }}
    >
      <label htmlFor="busca">{text.query}</label>
      <div className="ask">
        <input
          id="busca"
          type="search"
          enterKeyHint="search"
          value={query}
          maxLength={120}
          onChange={(event) => {
            typed.current = true;
            setQuery(event.target.value);
          }}
        />
        <button type="submit" disabled={state === "busy" || !query.trim()}>
          {state === "busy" ? ui.searching : text.search}
        </button>
      </div>
      <p role="status">{state === "empty" ? text.empty : state === "failed" ? text.failed : ""}</p>
      <p className="small">{text.netNote}</p>
    </form>
  );
}
