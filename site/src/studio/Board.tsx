import type { Direction, Lang } from "@criativa/motor";
import { useMemo, useState } from "react";
import type { Notes } from "../data/notes.ts";
import type { Ui } from "../i18n/ui.ts";
import { photoUrl } from "./assets.ts";
import { boardContent, boardText, licenseOf, PHOTO_AREA } from "./boardContent.ts";
import { boardImage } from "./boardImage.ts";
import type { Frame } from "./view.ts";

interface Props {
  ui: Ui;
  lang: Lang;
  notes: Notes;
  frames: Frame[];
  direction: Direction;
  label(word: string): string;
  onOpen(id: string): void;
}

export function Board({ ui, lang, notes, frames, direction, label, onOpen }: Props) {
  const board = useMemo(() => boardContent(ui, notes, frames, direction, label), [ui, notes, frames, direction, label]);
  const [done, setDone] = useState<"text" | "link" | "busy" | null>(null);
  const own = board.frames.filter((frame) => frame.choice === "yes").length;

  const credited = board.frames.filter(({ photo }) => photo.credit.author);

  async function copy(kind: "text" | "link") {
    const text = kind === "text" ? boardText(ui, lang, board) : location.href;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Navegador dentro de outro aplicativo às vezes proíbe copiar: o menu de compartilhar resolve.
      await navigator.share?.({ text }).catch(() => {});
      return;
    }
    setDone(kind);
    setTimeout(() => setDone(null), 1800);
  }

  async function download() {
    setDone("busy");
    try {
      const image = await boardImage(ui, board);
      if (await saveOnApple(image)) return;
      const url = URL.createObjectURL(image);
      const link = Object.assign(document.createElement("a"), { href: url, download: "criativa-prancha.png" });
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } finally {
      setDone(null);
    }
  }

  if (!board.frames.length) return <p className="caption">{ui.boardEmpty}</p>;
  return (
    <div className="board">
      <div className="page">
        <div className="collage" style={{ aspectRatio: `${PHOTO_AREA.width} / ${PHOTO_AREA.height}` }}>
          {board.frames.map(({ photo, alt }, i) => {
            const box = board.boxes[i];
            return (
              box && (
                <button
                  type="button"
                  key={photo.id}
                  onClick={() => onOpen(photo.id)}
                  style={{
                    left: `${(box.x / PHOTO_AREA.width) * 100}%`,
                    top: `${(box.y / PHOTO_AREA.height) * 100}%`,
                    width: `${(box.w / PHOTO_AREA.width) * 100}%`,
                    height: `${(box.h / PHOTO_AREA.height) * 100}%`,
                  }}
                >
                  <img src={photoUrl(photo.id, "large")} alt={alt} width={photo.width} height={photo.height} />
                </button>
              )
            );
          })}
        </div>
        <div className="guide">
          {board.direction && (
            <section>
              <h3>{ui.direction}</h3>
              <p>{board.direction}</p>
            </section>
          )}
          {(board.subjects.length > 0 || board.avoid.length > 0) && (
            <section>
              <h3>{ui.subject}</h3>
              <p>
                {board.subjects.join(", ")}
                {board.avoid.length > 0 && (
                  <>
                    {board.subjects.length > 0 && ". "}
                    {ui.leftOut}:{" "}
                    {board.avoid.map((word) => (
                      <mark className="out" key={word}>
                        {word}
                      </mark>
                    ))}
                  </>
                )}
              </p>
            </section>
          )}
          <section>
            <h3>{ui.palette}</h3>
            <div className="palette">
              {board.palette.map(({ hex, share, ink }) => (
                <span key={hex} style={{ background: hex, color: ink, flexGrow: Math.max(0.06, share) }}>
                  {share > 0.09 && hex.toUpperCase()}
                </span>
              ))}
            </div>
            <p className="small">{ui.paletteNote}</p>
          </section>
          {board.use.length > 0 && (
            <section>
              <h3>{ui.takeAway}</h3>
              <ul>
                {board.use.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            </section>
          )}
          {board.care.length > 0 && (
            <section>
              <h3>{ui.avoid}</h3>
              <ul>
                {board.care.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            </section>
          )}
          {credited.length > 0 && (
            <section className="small">
              <h3>{ui.credits}</h3>
              <p>
                {credited.map(({ photo }, i) => (
                  <span key={photo.id}>
                    {i > 0 && ", "}
                    <a href={photo.credit.source || undefined} target="_blank" rel="noreferrer">
                      {photo.credit.author}
                    </a>{" "}
                    ({licenseOf(photo.credit)})
                  </span>
                ))}
              </p>
            </section>
          )}
        </div>
      </div>
      <div className="deliver">
        <p>{own < board.frames.length ? fill(ui.boardFill, own, board.frames.length - own) : ""}</p>
        <button type="button" className="main" disabled={done === "busy"} onClick={download}>
          {ui.download}
        </button>
        <button type="button" onClick={() => copy("text")}>
          {done === "text" ? ui.copied : ui.copyText}
        </button>
        <button type="button" onClick={() => copy("link")}>
          {done === "link" ? ui.copied : ui.copyLink}
        </button>
        <button type="button" onClick={() => print()}>
          {ui.print}
        </button>
      </div>
    </div>
  );
}

/** No iPhone e no iPad a imagem vai para Fotos pelo menu do sistema. Nos outros, ela baixa. */
async function saveOnApple(image: Blob): Promise<boolean> {
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && hasTouch());
  const files = [new File([image], "criativa-prancha.png", { type: "image/png" })];
  if (!apple || !navigator.canShare?.({ files })) return false;
  try {
    await navigator.share({ files });
    return true;
  } catch (error) {
    // Fechar o menu sem escolher não é erro.
    return error instanceof DOMException && error.name === "AbortError";
  }
}

const hasTouch = () => navigator.maxTouchPoints > 1;

function fill(text: string, yes: number, more: number): string {
  return text.replace("{yes}", String(yes)).replace("{more}", String(more));
}
