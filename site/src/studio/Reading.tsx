import { AXES, type Axis, type Direction } from "@criativa/motor";
import type { Ui } from "../i18n/ui.ts";
import type { Frame } from "./view.ts";

interface Props {
  ui: Ui;
  direction: Direction;
  manual: Partial<Record<Axis, number>>;
  frames: Frame[];
  missing: string[];
  label(word: string): string;
  onAxis(axis: Axis, value: number): void;
  onReset(): void;
}

export function Reading({ ui, direction, manual, frames, missing, label, onAxis, onReset }: Props) {
  const { targets, subjects, avoid, noPeople } = direction;
  const covered = subjects.filter(({ word }) => !missing.includes(word));
  const empty = !Object.keys(targets).length && !subjects.length && !avoid.length;
  return (
    <section className="reading" aria-label={ui.reading}>
      <h2>{ui.reading}</h2>
      {empty && <p className="note">{ui.readingEmpty}</p>}
      <dl className="terms">
        {covered.length > 0 && (
          <div>
            <dt>{ui.subject}</dt>
            <dd>
              {covered.map(({ word }) => (
                <mark className="in" key={word}>
                  {label(word)}
                </mark>
              ))}
            </dd>
          </div>
        )}
        {(avoid.length > 0 || noPeople) && (
          <div>
            <dt>{ui.leftOut}</dt>
            <dd>
              {noPeople && <mark className="out">{ui.noPeople}</mark>}
              {avoid.map(({ word }) => (
                <mark className="out" key={word}>
                  {label(word)}
                </mark>
              ))}
            </dd>
          </div>
        )}
        {missing.length > 0 && (
          <div>
            <dt>{ui.missing}</dt>
            <dd>{missing.map(label).join(", ")}</dd>
          </div>
        )}
      </dl>
      <div className="axes">
        {AXES.map((axis) => {
          const target = targets[axis];
          const { name, low, high } = ui.axes[axis];
          const value = Math.round((target?.value ?? 0.5) * 100);
          const said = value < 42 ? low : value > 58 ? high : `${low} / ${high}`;
          return (
            <div className={target ? "axis" : "axis quiet"} key={axis}>
              <span className="low">{low}</span>
              <div className="track">
                {frames.map(
                  ({ photo }) =>
                    !photo.unknown?.includes(axis) && (
                      <i key={photo.id} style={{ left: `${photo.axes[axis] * 100}%` }} />
                    ),
                )}
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={value}
                  aria-label={name}
                  aria-valuetext={target ? said : ui.notAsked}
                  title={target ? `${name}: ${said}` : `${name}: ${ui.notAsked}`}
                  onChange={(event) => onAxis(axis, Number(event.target.value) / 100)}
                />
              </div>
              <span className="high">{high}</span>
            </div>
          );
        })}
      </div>
      {Object.keys(manual).length > 0 && (
        <button type="button" className="link" onClick={onReset}>
          {ui.reset}
        </button>
      )}
    </section>
  );
}
