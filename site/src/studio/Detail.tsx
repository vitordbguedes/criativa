import { FORMAT_RULES, FORMATS, type Format, fitFormat, type Rect } from "@criativa/motor";
import { useEffect, useRef, useState } from "react";
import type { Notes } from "../data/notes.ts";
import type { Ui } from "../i18n/ui.ts";
import { photoUrl } from "./assets.ts";
import { creditLine } from "./boardContent.ts";
import { Circle, CircleIcon, CrossIcon } from "./Pencil.tsx";
import type { Frame } from "./view.ts";

interface Props {
  ui: Ui;
  notes: Notes;
  frame: Frame;
  number: number;
  total: number;
  format: Format | null;
  reason: string;
  label(word: string): string;
  onClose(): void;
  onStep(by: 1 | -1): void;
  onMark(kind: "yes" | "no" | null): void;
}

/** Distância, em px, para o dedo trocar de foto em vez de só tocar nela. */
const SWIPE = 48;

export function Detail(props: Props) {
  const { ui, notes, frame, number, total, reason, label, onClose, onStep, onMark } = props;
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [cut, setCut] = useState<Format | null>(props.format);
  const { photo, account, alt, choice } = frame;
  const crop = cut ? fitFormat(photo, FORMAT_RULES[cut]) : null;

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog
      className="detail"
      ref={dialog}
      aria-label={alt}
      onClose={onClose}
      onKeyDown={(event) => {
        if (event.target instanceof HTMLSelectElement) return;
        if (event.key === "ArrowRight") onStep(1);
        else if (event.key === "ArrowLeft") onStep(-1);
        else if (event.key.toLowerCase() === "c") onMark(choice === "yes" ? null : "yes");
        else if (event.key.toLowerCase() === "x") onMark("no");
      }}
    >
      <div
        className="stage"
        onTouchStart={({ touches }) => {
          const finger = touches.length === 1 ? touches[0] : undefined;
          touch.current = finger ? { x: finger.clientX, y: finger.clientY } : null;
        }}
        onTouchEnd={({ changedTouches }) => {
          const from = touch.current;
          const to = changedTouches[0];
          touch.current = null;
          if (!from || !to) return;
          const [dx, dy] = [to.clientX - from.x, to.clientY - from.y];
          if (Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(dy) * 1.5) onStep(dx < 0 ? 1 : -1);
        }}
      >
        <figure
          style={
            {
              aspectRatio: `${photo.width} / ${photo.height}`,
              "--ratio": photo.width / photo.height,
            } as React.CSSProperties
          }
        >
          <img src={photoUrl(photo.id, "large")} alt={alt} width={photo.width} height={photo.height} />
          {crop && <Window window={crop.window} free={crop.free} />}
          {choice && !cut && <Circle id={photo.id} own={choice === "yes"} />}
        </figure>
      </div>
      <div className="facts">
        <header>
          <p className="edge">
            {number} / {total}
          </p>
          <button type="button" onClick={() => onStep(-1)}>
            {ui.previous}
          </button>
          <button type="button" onClick={() => onStep(1)}>
            {ui.next}
          </button>
          <button type="button" onClick={() => dialog.current?.close()}>
            {ui.close}
          </button>
        </header>
        <p className="alt">{alt}</p>
        <div className="verdict">
          <button
            type="button"
            className="yes"
            aria-pressed={choice === "yes"}
            onClick={() => onMark(choice === "yes" ? null : "yes")}
          >
            <CircleIcon />
            {ui.yes}
          </button>
          <button type="button" className="no" onClick={() => onMark("no")}>
            <CrossIcon />
            {ui.no}
          </button>
        </div>
        <h3>
          {ui.why}
          <span>
            {Math.round(account.score)} {ui.outOf}
          </span>
        </h3>
        <p>{reason}</p>
        <table>
          <thead>
            <tr>
              <td />
              <th scope="col">{ui.weight}</th>
              <th scope="col">{ui.value}</th>
              <th scope="col">{ui.points}</th>
            </tr>
          </thead>
          <tbody>
            {account.parts.map((part) => (
              <tr key={part.name}>
                <th scope="row">{ui.parts[part.name]}</th>
                <td>{Math.round(part.weight * 100)}%</td>
                <td>{Math.round(part.value * 100)}%</td>
                <td>{part.points.toFixed(0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {account.words.length > 0 && (
          <p className="small">
            {ui.words}:{" "}
            {account.words.map((item) => `${label(item.word)} (${Math.round(item.strength * 100)}%)`).join(", ")}
          </p>
        )}
        {account.axes.length > 0 && (
          <ul className="pairs">
            {account.axes.map((item) => (
              <li key={item.axis}>
                <span>{ui.axes[item.axis].name}</span>
                <div className="pair">
                  <i className="asked" style={{ left: `${item.asked * 100}%` }} title={ui.asked} />
                  <i className="has" style={{ left: `${item.has * 100}%` }} title={ui.photoHas} />
                </div>
              </li>
            ))}
          </ul>
        )}
        {photo.use.length > 0 && (
          <>
            <h3>{ui.use}</h3>
            <p>{photo.use.map((code) => notes.use[code]).join(" ")}</p>
          </>
        )}
        {photo.care.length > 0 && (
          <>
            <h3>{ui.care}</h3>
            <p>{photo.care.map((code) => notes.care[code]).join(" ")}</p>
          </>
        )}
        <h3>{ui.cuts}</h3>
        <label className="format">
          <span>{ui.format}</span>
          <select value={cut ?? ""} onChange={(event) => setCut((event.target.value || null) as Format | null)}>
            <option value="">{ui.noCut}</option>
            {FORMATS.map((name) => (
              <option key={name} value={name}>
                {ui.formats[name]}
              </option>
            ))}
          </select>
        </label>
        {crop && (
          <p className="small">
            {ui.kept.replace("{n}", String(Math.round(crop.kept * 100)))} {crop.free ? ui.freeArea : ui.noFreeArea}
          </p>
        )}
        {photo.credit.author && (
          <p className="small credit">
            <a href={photo.credit.source || undefined} rel="noreferrer" target="_blank">
              {creditLine(ui, photo.credit)}
            </a>
          </p>
        )}
      </div>
    </dialog>
  );
}

const box = (rect: Rect) => ({
  left: `${rect.x * 100}%`,
  top: `${rect.y * 100}%`,
  width: `${rect.w * 100}%`,
  height: `${rect.h * 100}%`,
});

function Window({ window, free }: { window: Rect; free: Rect | null }) {
  return (
    <>
      <div className="window" style={box(window)} />
      {free && <div className="free" style={box(free)} />}
    </>
  );
}
