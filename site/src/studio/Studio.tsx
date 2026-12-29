import { type Axis, decodeSession, encodeSession, type Lang, type Side } from "@criativa/motor";
import { useCallback, useDeferredValue, useEffect, useMemo, useReducer, useRef, useState } from "react";
import type { Example } from "../data/examples.ts";
import type { Notes } from "../data/notes.ts";
import type { Ui } from "../i18n/ui.ts";
import { photoUrl } from "./assets.ts";
import { Banks } from "./Banks.tsx";
import { Board } from "./Board.tsx";
import { Brief } from "./Brief.tsx";
import { loadCatalog } from "./catalog.ts";
import { Detail } from "./Detail.tsx";
import { explain } from "./explain.ts";
import { useLive, useModelReading } from "./live.ts";
import { Question } from "./Question.tsx";
import { Reading } from "./Reading.tsx";
import { Sheet } from "./Sheet.tsx";
import { Sources } from "./Sources.tsx";
import {
  type Catalog,
  compute,
  type Frame,
  type GuestPhoto,
  type Input,
  type Source,
  settle,
  type View,
} from "./view.ts";

export interface Initial {
  example: Example;
  view: View;
  /** Grafia original das palavras do índice que aparecem na primeira tela. */
  spelling: Record<string, string>;
}

interface Props {
  lang: Lang;
  ui: Ui;
  notes: Notes;
  examples: Example[];
  initial: Initial;
}

type State = Input & { example: string | null };

type Action =
  | { type: "brief"; text: string }
  | { type: "example"; example: Example }
  | { type: "format"; format: Input["format"] }
  | { type: "mark"; id: string; kind: "yes" | "no" | null }
  | { type: "answer"; axis: Axis; side: Side | null }
  | { type: "axis"; axis: Axis; value: number }
  | { type: "resetAxes" }
  | { type: "clear" }
  | { type: "restore"; input: Input };

const blank = { marks: [], answers: [], manual: {} };

function reduce(state: State, action: Action): State {
  switch (action.type) {
    case "brief":
      return { ...state, brief: action.text, example: null };
    case "example":
      return { ...blank, brief: action.example.brief, format: action.example.format, example: action.example.id };
    case "format":
      return { ...state, format: action.format };
    case "mark": {
      const marks = state.marks.filter((mark) => mark.id !== action.id);
      return { ...state, marks: action.kind ? [...marks, { id: action.id, kind: action.kind }] : marks };
    }
    case "answer":
      return { ...state, answers: [...state.answers, { axis: action.axis, side: action.side }] };
    case "axis":
      return { ...state, manual: { ...state.manual, [action.axis]: action.value } };
    case "resetAxes":
      return { ...state, manual: {} };
    case "clear":
      return { ...state, ...blank };
    case "restore":
      return { ...action.input, example: null };
  }
}

export default function Studio({ lang, ui, notes, examples, initial }: Props) {
  const [state, act] = useReducer(reduce, {
    ...blank,
    brief: initial.example.brief,
    format: initial.example.format,
    example: initial.example.id,
  });
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState<"sheet" | "board">("sheet");
  const [open, setOpen] = useState<string | null>(null);
  const [source, setSource] = useState<Source>("house");
  const [guests, setGuests] = useState<GuestPhoto[]>([]);
  const [showVetoed, setShowVetoed] = useState(false);

  useEffect(() => {
    loadCatalog(lang).then(setCatalog, () => setFailed(true));
    const shared = decodeSession(location.hash.slice(1));
    if (shared) act({ type: "restore", input: shared });
  }, [lang]);

  // Digitar não pode travar: a folha acompanha o texto, mas o texto vem antes.
  const input = useDeferredValue(state);
  const live = useLive();
  const model = useModelReading(live, input.brief, lang, input.example === null);
  const view = useMemo(
    () => (catalog ? compute(catalog, input, model, source, guests) : initial.view),
    [catalog, input, model, source, guests, initial.view],
  );
  const frames = useSettled(view.frames, input, source);
  const { direction } = view;

  const label = useCallback(
    (word: string) => catalog?.words.spelling(word) ?? initial.spelling[word] ?? word,
    [catalog, initial.spelling],
  );
  const reason = useCallback(
    (frame: Frame) => explain(ui, lang, frame.account, direction, label) || frame.alt,
    [ui, lang, direction, label],
  );

  useEffect(() => {
    if (!catalog) return;
    // Foto que só existe nesta aba não viaja no link.
    const shareable = input.marks.filter((mark) => catalog.byId.has(mark.id));
    const untouched = input.example === initial.example.id && !input.marks.length && !input.answers.length;
    const hash =
      untouched && !Object.keys(input.manual).length ? "" : `#${encodeSession({ lang, ...input, marks: shareable })}`;
    history.replaceState(null, "", location.pathname + location.search + hash);
  }, [catalog, input, initial.example.id, lang]);

  const mark = (id: string, kind: "yes" | "no" | null) => {
    if (open === id && kind === "no") step(1);
    act({ type: "mark", id, kind });
  };
  const at = frames.findIndex((frame) => frame.photo.id === open);
  const step = (by: 1 | -1) => setOpen(frames[(at + by + frames.length) % frames.length]?.photo.id ?? null);
  const current = frames[at];
  const chosen = frames.filter((frame) => frame.choice).length;
  const touched = state.marks.length > 0 || state.answers.length > 0;

  return (
    <div className="studio">
      <div className="desk">
        <div className="pinned">
          <Brief
            ui={ui}
            brief={state.brief}
            evidence={input.brief === state.brief ? view.evidence : []}
            format={state.format ?? direction.format}
            examples={examples}
            example={state.example}
            onBrief={(text) => act({ type: "brief", text })}
            onFormat={(format) => act({ type: "format", format })}
            onExample={(example) => act({ type: "example", example })}
          />
          <Reading
            ui={ui}
            direction={direction}
            manual={state.manual}
            frames={frames}
            missing={view.missing}
            label={label}
            onAxis={(axis, value) => act({ type: "axis", axis, value })}
            onReset={() => act({ type: "resetAxes" })}
          />
        </div>
      </div>

      <div className={tab === "sheet" ? "table" : "table lit"}>
        <header className="bar">
          <div role="tablist" aria-label={ui.sheet}>
            <button type="button" role="tab" aria-selected={tab === "sheet"} onClick={() => setTab("sheet")}>
              {ui.sheet}
            </button>
            <button type="button" role="tab" aria-selected={tab === "board"} onClick={() => setTab("board")}>
              {ui.board} <span>{chosen}</span>
            </button>
          </div>
          <p aria-live="polite">
            {failed
              ? ui.failed
              : ui.count.replace("{shown}", String(frames.length)).replace("{all}", String(view.counts.all))}
            {view.vetoed.length > 0 && (
              <button
                type="button"
                className="link"
                aria-expanded={showVetoed}
                onClick={() => setShowVetoed(!showVetoed)}
              >
                {ui.vetoed.replace("{n}", String(view.vetoed.length))}
              </button>
            )}
            {touched && (
              <button type="button" className="link" onClick={() => act({ type: "clear" })}>
                {ui.clear}
              </button>
            )}
          </p>
        </header>

        {showVetoed && view.vetoed.length > 0 && (
          <ul className="vetoed">
            {view.vetoed.map(({ photo, alt, because }) => (
              <li key={photo.id}>
                <img
                  src={photoUrl(photo.id, "small")}
                  alt={alt}
                  width={photo.width}
                  height={photo.height}
                  loading="lazy"
                />
                <span>{because === null ? ui.vetoedPeople : ui.vetoedBecause.replace("{word}", label(because))}</span>
              </li>
            ))}
          </ul>
        )}

        {tab === "sheet" ? (
          <>
            <Sources
              ui={ui}
              catalog={catalog}
              direction={direction}
              source={source}
              guests={guests}
              onSource={setSource}
              onGuests={setGuests}
            />
            <Sheet ui={ui} frames={frames} onOpen={setOpen} onMark={mark} reason={reason} />
            {frames.length > 0 && <p className="legend">{ui.legend}</p>}
            {view.question && (
              <Question
                ui={ui}
                axis={view.question.axis}
                low={view.question.low}
                high={view.question.high}
                alt={{ ...catalog?.alt, ...Object.fromEntries(guests.map(({ id, alt }) => [id, alt])) }}
                onAnswer={(axis, side) => act({ type: "answer", axis, side })}
              />
            )}
            {live.search && (
              <Banks
                ui={ui}
                live={live}
                query={model?.search || direction.subjects.map(({ word }) => label(word)).join(" ")}
              />
            )}
          </>
        ) : (
          <Board
            ui={ui}
            lang={lang}
            notes={notes}
            frames={frames}
            direction={direction}
            label={label}
            onOpen={setOpen}
          />
        )}
      </div>

      {current && (
        <Detail
          key={current.photo.id}
          ui={ui}
          notes={notes}
          frame={current}
          number={at + 1}
          total={frames.length}
          format={state.format ?? direction.format}
          reason={reason(current)}
          label={label}
          onClose={() => setOpen(null)}
          onStep={step}
          onMark={(kind) => mark(current.photo.id, kind)}
        />
      )}
    </div>
  );
}

/** Mantém no lugar as fotos que continuam na folha quando só as marcas mudaram. */
function useSettled(frames: Frame[], input: State, source: Source): Frame[] {
  const last = useRef<{ key: string; order: string[] }>({ key: "", order: [] });
  return useMemo(() => {
    const key = `${source}|${input.brief}|${input.format}|${JSON.stringify(input.manual)}|${input.answers.length}`;
    const ids = frames.map((frame) => frame.photo.id);
    const order = key === last.current.key ? settle(last.current.order, ids) : ids;
    last.current = { key, order };
    const byId = new Map(frames.map((frame) => [frame.photo.id, frame]));
    return order.flatMap((id) => byId.get(id) ?? []);
  }, [frames, input, source]);
}
