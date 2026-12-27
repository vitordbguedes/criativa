import { type KeyboardEvent, useRef, useState } from "react";
import type { Ui } from "../i18n/ui.ts";
import { photoUrl } from "./assets.ts";
import { useFlip } from "./flip.ts";
import { Circle, CircleIcon, CrossIcon } from "./Pencil.tsx";
import type { Frame } from "./view.ts";

interface Props {
  ui: Ui;
  frames: Frame[];
  onOpen(id: string): void;
  onMark(id: string, kind: "yes" | "no" | null): void;
  reason(frame: Frame): string;
}

export function Sheet({ ui, frames, onOpen, onMark, reason }: Props) {
  const list = useRef<HTMLOListElement>(null);
  const [at, setAt] = useState(0);
  useFlip(list, frames.map((frame) => `${frame.photo.id}${frame.choice}`).join());
  const current = frames[Math.min(at, frames.length - 1)];

  function move(event: KeyboardEvent, index: number) {
    const frame = frames[index];
    if (!frame) return;
    const steps: Record<string, number> = {
      ArrowRight: 1,
      ArrowLeft: -1,
      Home: -index,
      End: frames.length - 1 - index,
    };
    const key = event.key.toLowerCase();
    if (event.key in steps) focus(index + (steps[event.key] as number));
    else if (event.key === "ArrowDown" || event.key === "ArrowUp") focus(nextRow(index, event.key === "ArrowDown"));
    else if (key === "c") onMark(frame.photo.id, frame.choice === "yes" ? null : "yes");
    else if (key === "x") onMark(frame.photo.id, "no");
    else return;
    event.preventDefault();
  }

  const button = (index: number) => list.current?.querySelectorAll<HTMLElement>("button.photo")[index];

  function focus(index: number) {
    button(Math.max(0, Math.min(frames.length - 1, index)))?.focus();
  }

  /** As tiras têm quantidades diferentes de fotos: a de baixo é a mais próxima na horizontal. */
  function nextRow(index: number, down: boolean): number {
    const here = button(index)?.getBoundingClientRect();
    if (!here) return index;
    const center = here.left + here.width / 2;
    let best = index;
    let min = Number.POSITIVE_INFINITY;
    frames.forEach((_, i) => {
      const box = button(i)?.getBoundingClientRect();
      if (!box || (down ? box.top <= here.top + 4 : box.top >= here.top - 4)) return;
      const cost = Math.abs(box.top - here.top) * 10 + Math.abs(box.left + box.width / 2 - center);
      if (cost < min) {
        min = cost;
        best = i;
      }
    });
    return best;
  }

  return (
    <>
      <ol className="strips" ref={list}>
        {frames.map((frame, i) => {
          const { photo, choice, account, alt } = frame;
          return (
            <li
              key={photo.id}
              className={choice ? `frame ${choice}` : "frame"}
              data-flip={photo.id}
              style={{ "--ratio": photo.width / photo.height } as React.CSSProperties}
            >
              <button
                type="button"
                className="photo"
                tabIndex={i === Math.min(at, frames.length - 1) ? 0 : -1}
                aria-label={`${ui.open.replace("{n}", String(i + 1))}. ${alt}`}
                aria-keyshortcuts="C X"
                onClick={() => onOpen(photo.id)}
                onKeyDown={(event) => move(event, i)}
                onFocus={() => setAt(i)}
                onPointerEnter={() => setAt(i)}
              >
                <img
                  src={photoUrl(photo.id, "small")}
                  alt=""
                  width={photo.width}
                  height={photo.height}
                  decoding="async"
                />
                {choice && <Circle id={photo.id} own={choice === "yes"} />}
              </button>
              <div className="edge">
                <span className="number">{i + 1}</span>
                <span className="score" title={`${ui.score}: ${Math.round(account.score)} ${ui.outOf}`}>
                  {Math.round(account.score)}
                </span>
                <button
                  type="button"
                  tabIndex={-1}
                  aria-pressed={choice === "yes"}
                  aria-label={`${ui.yes}: ${i + 1}`}
                  title={ui.yes}
                  onClick={() => onMark(photo.id, choice === "yes" ? null : "yes")}
                >
                  <CircleIcon />
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={`${ui.no}: ${i + 1}`}
                  title={ui.no}
                  onClick={() => onMark(photo.id, "no")}
                >
                  <CrossIcon />
                </button>
              </div>
            </li>
          );
        })}
        <li className="rest" aria-hidden="true" />
      </ol>
      {current && (
        <p className="caption">
          <b>
            {Math.min(at, frames.length - 1) + 1}
            <span>
              {Math.round(current.account.score)} {ui.outOf}
            </span>
          </b>
          <span>{reason(current)}</span>
        </p>
      )}
    </>
  );
}
