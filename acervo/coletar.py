"""Escolhe candidatas no Open Images e baixa cada uma com autor, licença e origem.

O Open Images registra, para cada foto, o autor, a página de origem e a licença
no momento da coleta. É o que permite dar crédito a todas. Aqui entram só fotos
sem rosto marcado, sem criança e sem texto ou ilustração, porque o site é
público e ninguém autorizou o uso da própria imagem.

    python acervo/coletar.py --dados <pasta> --por-tema 1500
"""

from __future__ import annotations

import argparse
import json
import random
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import pandas as pd

META = "https://storage.googleapis.com/openimages"
FILES = {
    "val-images.csv": f"{META}/2018_04/validation/validation-images-with-rotation.csv",
    "test-images.csv": f"{META}/2018_04/test/test-images-with-rotation.csv",
    "val-labels.csv": f"{META}/v7/oidv7-val-annotations-human-imagelabels.csv",
    "test-labels.csv": f"{META}/v7/oidv7-test-annotations-human-imagelabels.csv",
    "classes.csv": f"{META}/v7/oidv7-class-descriptions.csv",
}
PHOTO = "https://open-images-dataset.s3.amazonaws.com/{subset}/{id}.jpg"
CC_BY = "https://creativecommons.org/licenses/by/2.0/"

# Rótulos que tiram a foto da lista antes de qualquer outra conta.
BLOCKED = {
    "Human face", "Human mouth", "Human nose", "Selfie", "Portrait", "Smile", "Facial expression",
    "Child", "Baby", "Toddler", "Infant",
    "Text", "Font", "Poster", "Illustration", "Cartoon", "Drawing", "Sketch", "Screenshot", "Logo", "Map",
    "Document", "Advertising", "Graphics", "Painting", "Album cover", "Comics", "Anime", "Diagram",
    "Weapon", "Gun", "Military", "Soldier", "Army", "Military vehicle", "Military aircraft",
    "Luxury vehicle", "Sports car", "Performance car", "Antique car", "Vintage car", "Vehicle registration plate",
    "Insect", "Spider", "Meat", "Alcohol", "Beer", "Wine", "Cigarette",
}  # fmt: skip


def metadata(folder: Path) -> tuple[pd.DataFrame, pd.DataFrame]:
    for name, url in FILES.items():
        if not (folder / name).exists():
            urllib.request.urlretrieve(url, folder / name)
    images = pd.concat([pd.read_csv(folder / f"{s}-images.csv") for s in ("val", "test")])
    labels = pd.concat([pd.read_csv(folder / f"{s}-labels.csv") for s in ("val", "test")])
    names = pd.read_csv(folder / "classes.csv").set_index("LabelName").DisplayName
    labels = labels[labels.Confidence > 0.5].assign(label=lambda d: d.LabelName.map(names))
    return images, labels[["ImageID", "label"]].drop_duplicates()


def shortlist(images: pd.DataFrame, labels: pd.DataFrame, themes: dict, per_theme: int) -> pd.DataFrame:
    blocked = set(labels[labels.label.isin(BLOCKED)].ImageID)
    usable = images[
        ~images.ImageID.isin(blocked)
        & (images.License == CC_BY)
        & images.Author.notna()
        & (images.OriginalSize > 250_000)
        & images.Rotation.fillna(0).eq(0)
    ].set_index("ImageID")
    rows, draw = [], random.Random(7)
    for theme, spec in themes.items():
        hits = labels[labels.label.isin(spec["rotulos"]) & labels.ImageID.isin(usable.index)]
        # Mais rótulos do tema na mesma foto, mais chance de ela ser mesmo do tema.
        ranked = hits.groupby("ImageID").size().sort_index()
        order = sorted(ranked.index, key=lambda i: (-min(ranked[i], 3), draw.random()))
        rows += [{"tema": theme, "id": i} for i in order[:per_theme]]
    picked = pd.DataFrame(rows).groupby("id").tema.apply(list).reset_index()
    columns = {"Subset": "subset", "Author": "autor", "AuthorProfileURL": "autor_url", "Title": "titulo",
               "OriginalLandingURL": "origem", "License": "licenca"}  # fmt: skip
    return picked.join(usable[list(columns)].rename(columns=columns), on="id")


def download(row, folder: Path) -> bool:
    target = folder / f"{row.id}.jpg"
    if not target.exists():
        try:
            with urllib.request.urlopen(PHOTO.format(subset=row.subset, id=row.id), timeout=30) as response:
                target.write_bytes(response.read())
        except OSError:
            return False
    return True


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dados", type=Path, required=True)
    parser.add_argument("--por-tema", type=int, default=1500)
    args = parser.parse_args()
    photos = args.dados / "fotos"
    photos.mkdir(parents=True, exist_ok=True)

    themes = json.loads((Path(__file__).parent / "temas.json").read_text())
    picked = shortlist(*metadata(args.dados), themes, args.por_tema)
    with ThreadPoolExecutor(48) as pool:
        picked["ok"] = list(pool.map(lambda r: download(r, photos), picked.itertuples()))
    picked[picked.ok].drop(columns="ok").to_json(args.dados / "candidatas.json", orient="records", force_ascii=False)
    print(f"{picked.ok.sum()} fotos de {len(picked)} candidatas")


if __name__ == "__main__":
    main()
