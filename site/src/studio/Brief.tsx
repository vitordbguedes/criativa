import { type Evidence, FORMATS, type Format, MAX_BRIEF } from "@criativa/motor";
import { useEffect, useRef, useState } from "react";
import type { Example } from "../data/examples.ts";
import type { Ui } from "../i18n/ui.ts";
import { segments } from "./view.ts";

interface Props {
  ui: Ui;
  brief: string;
  evidence: Evidence[];
  format: Format | null;
  examples: Example[];
  example: string | null;
  onBrief(text: string): void;
  onFormat(format: Format | null): void;
  onExample(example: Example): void;
}

export function Brief({ ui, brief, evidence, format, examples, example, onBrief, onFormat, onExample }: Props) {
  const field = useRef<HTMLTextAreaElement>(null);
  // Em rede lenta a pessoa escreve antes de a ferramenta ligar. Sem isto, o React devolveria o exemplo.
  const [early] = useState(() => (typeof document === "undefined" ? null : earlyText()));
  // biome-ignore lint/correctness/useExhaustiveDependencies: só vale para o que já estava no campo ao ligar.
  useEffect(() => {
    if (early !== null && early !== brief) onBrief(early);
  }, []);
  return (
    <div className="brief">
      <label className="field" htmlFor="briefing">
        {ui.brief}
      </label>
      <div className="paper">
        {/* O texto marcado fica atrás de um campo transparente: a pessoa edita texto comum. */}
        <div className="marked" aria-hidden="true">
          {segments(brief, evidence).map((part, i) =>
            part.mark ? (
              // biome-ignore lint/suspicious/noArrayIndexKey: os trechos não têm identidade própria
              <mark key={i} className={part.mark}>
                {part.text}
              </mark>
            ) : (
              part.text
            ),
          )}
          {"\n"}
        </div>
        <textarea
          ref={field}
          id="briefing"
          value={brief}
          maxLength={MAX_BRIEF}
          placeholder={ui.placeholder}
          spellCheck={false}
          onChange={(event) => onBrief(event.target.value)}
        />
      </div>
      <div className="choices">
        <fieldset>
          <legend>{ui.examples}</legend>
          <button
            type="button"
            className="own"
            onClick={() => {
              onBrief("");
              field.current?.focus();
            }}
          >
            {ui.writeOwn}
          </button>
          {examples.map((item) => (
            <button type="button" key={item.id} aria-pressed={item.id === example} onClick={() => onExample(item)}>
              {item.name}
            </button>
          ))}
        </fieldset>
        <label className="format">
          <span>{ui.format}</span>
          <select value={format ?? ""} onChange={(event) => onFormat((event.target.value || null) as Format | null)}>
            <option value="">{ui.anyFormat}</option>
            {FORMATS.map((name) => (
              <option key={name} value={name}>
                {ui.formats[name]}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="jump"
          onClick={() => document.querySelector(".table")?.scrollIntoView({ block: "start" })}
        >
          {ui.sheet} <span aria-hidden="true">↓</span>
        </button>
      </div>
    </div>
  );
}

const earlyText = () => document.querySelector<HTMLTextAreaElement>("#briefing")?.value ?? null;
