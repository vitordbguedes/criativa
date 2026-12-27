import type { Axis, Side } from "@criativa/motor";
import type { Ui } from "../i18n/ui.ts";
import { photoUrl } from "./assets.ts";
import type { ShownPhoto } from "./view.ts";

interface Props {
  ui: Ui;
  axis: Axis;
  low: ShownPhoto;
  high: ShownPhoto;
  alt: Record<string, string>;
  onAnswer(axis: Axis, side: Side | null): void;
}

export function Question({ ui, axis, low, high, alt, onAnswer }: Props) {
  const side = (photo: ShownPhoto, name: Side) => (
    <button type="button" className="option" onClick={() => onAnswer(axis, name)}>
      <img src={photoUrl(photo.id, "small")} alt={alt[photo.id] ?? ""} width={photo.width} height={photo.height} />
      <span>{ui.axes[axis][name]}</span>
    </button>
  );
  return (
    <section className="question" aria-label={ui.question}>
      <div>
        <h2>{ui.questionAxis[axis]}</h2>
        <p>{ui.question}</p>
        <button type="button" className="link" onClick={() => onAnswer(axis, null)}>
          {ui.either}
        </button>
      </div>
      {side(low, "low")}
      {side(high, "high")}
    </section>
  );
}
