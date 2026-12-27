"""Ordena as candidatas de cada tema e monta folhas numeradas para a escolha a olho.

O modelo só faz a primeira peneira: põe na frente as fotos que combinam com as
frases do tema, tira as que parecem amadoras, com marca d'água ou rosto em
destaque, e evita mostrar dez versões da mesma cena. Quem escolhe é gente,
olhando as folhas. A escolha fica em `escolhidas.json`.

    python acervo/escolher.py --dados <pasta> --modelo <pasta> --saida <pasta>
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

from siglip2 import SigLIP2

GOOD = [
    "a striking professional photograph with beautiful light",
    "an award winning photograph with strong composition",
    "a cinematic photo with depth and atmosphere",
]
BAD = [
    "a blurry low quality amateur snapshot",
    "a photo with a watermark or a date stamp",
    "a photo with a white border or a frame around it",
    "a collage of several photos",
    "a photo with text or a logo on it",
    "a close up portrait of a person looking at the camera",
    "a group of people posing for a photo",
    "a flash photo of an indoor party",
    "a messy cluttered background",
]
COLUMNS, ROWS, CELL = 8, 5, 196


def spread(order: np.ndarray, vectors: np.ndarray, amount: int, limit: float) -> list[int]:
    """Percorre a lista e pula quem é parecido demais com alguém que já entrou."""
    picked: list[int] = []
    for i in order:
        if picked and (vectors[picked] @ vectors[i]).max() > limit:
            continue
        picked.append(int(i))
        if len(picked) == amount:
            break
    return picked


def sheet(photos: list[tuple[int, Path]], target: Path) -> None:
    canvas = Image.new("RGB", (COLUMNS * CELL, ROWS * CELL), "#111")
    draw = ImageDraw.Draw(canvas)
    font = ImageFont.load_default(15)
    for i, (number, path) in enumerate(photos):
        image = Image.open(path)
        image.draft("RGB", (CELL * 2, CELL * 2))
        image = image.convert("RGB")
        image.thumbnail((CELL - 6, CELL - 24), Image.Resampling.LANCZOS)
        x, y = (i % COLUMNS) * CELL, (i // COLUMNS) * CELL
        canvas.paste(image, (x + (CELL - image.width) // 2, y + 20))
        draw.text((x + 6, y + 1), str(number), fill="#fff", font=font)
    canvas.save(target, quality=82)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dados", type=Path, required=True)
    parser.add_argument("--modelo", type=Path, required=True)
    parser.add_argument("--saida", type=Path, required=True)
    parser.add_argument("--por-tema", type=int, default=80)
    args = parser.parse_args()
    args.saida.mkdir(parents=True, exist_ok=True)

    photos = json.loads((args.dados / "candidatas.json").read_text())
    vectors = np.load(args.dados / "vetores.npy").astype(np.float32)
    photos = photos[: len(vectors)]
    model = SigLIP2(args.modelo)
    themes = json.loads((Path(__file__).parent / "temas.json").read_text())

    def z(sentences: list[str]) -> np.ndarray:
        scores = vectors @ model.texts(sentences).T
        return (scores - scores.mean(0)) / scores.std(0)

    quality = z(GOOD).mean(1) - 0.35 * np.maximum(z(BAD), 0).max(1) - 0.35 * np.maximum(z(BAD), 0).mean(1)
    numbered: dict[str, list[str]] = {}
    for theme, spec in themes.items():
        inside = np.array([theme in photo["tema"] for photo in photos])
        phrases = z(spec["frases"])
        # Cada frase puxa a sua parte, para a cena mais fácil do tema não ocupar tudo.
        each = args.por_tema // phrases.shape[1] + 4
        chosen: list[int] = []
        for column in range(phrases.shape[1]):
            order = np.argsort(-np.where(inside, phrases[:, column] + 0.8 * quality, -np.inf))
            order = np.array([i for i in order[:600] if i not in chosen])
            chosen += spread(order, vectors, each, 0.86)
        kept = spread(np.array(chosen), vectors, args.por_tema, 0.9)
        numbered[theme] = [photos[i]["id"] for i in kept]
        size = COLUMNS * ROWS
        for page in range(0, len(kept), size):
            paths = [
                (page + k, args.dados / "fotos" / f"{photos[i]['id']}.jpg")
                for k, i in enumerate(kept[page : page + size])
            ]
            sheet(paths, args.saida / f"{theme}-{page // size}.jpg")
        print(theme, len(kept), flush=True)
    (args.saida / "numeros.json").write_text(json.dumps(numbered))


if __name__ == "__main__":
    main()
