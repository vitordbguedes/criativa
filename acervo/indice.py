"""Grava o que o site consulta: palavra → fotos, e a semelhança entre fotos.

Para cada palavra, a nota de uma foto é quantos desvios ela fica acima da média
das 17 mil candidatas, dividida pela média das 20 melhores. Assim "1" quer dizer
"tão boa quanto as melhores que existem", e não "a melhor que sobrou no acervo".

O corte veio de rótulos humanos do Open Images (`avaliacao/busca`): com 0,7 da
nota das melhores, cerca de metade das fotos já está confirmada por alguém. Esse
ponto virou a força 0,5, que é também o limite do veto no motor.

Se dá para ver a palavra numa foto quem diz é um classificador pequeno, treinado
em `visivel.json` e nas expressões. A distribuição das notas sozinha não separa
bem: "confiança" tem um pico tão alto quanto "casa".

    python acervo/indice.py --dados <pasta>
"""

from __future__ import annotations

import argparse
import csv
import json
from pathlib import Path

import numpy as np
from sklearn.decomposition import PCA
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score

from fichas import chosen
from palavras import LANGS, fold

HERE = Path(__file__).parent
DIGITS = "0123456789abcdefghijklmnopqrstuvwxyz"
BEST = 20
FLOOR = 0.4
WEAKEST = 0.5
PHOTOS = 40
DIMS = 32
DOUBT = 0.12


def base36(value: int, size: int) -> str:
    text = ""
    for _ in range(size):
        value, digit = divmod(value, 36)
        text = DIGITS[digit] + text
    return text


def load(path: Path) -> np.ndarray:
    vectors = np.load(path).astype(np.float32)
    return vectors / np.linalg.norm(vectors, axis=1, keepdims=True)


def visible(words: dict[str, list[str]], vectors: dict[str, np.ndarray]) -> dict[str, np.ndarray]:
    """Chance de a palavra aparecer numa foto, de 0 a 1, em cada idioma."""
    lists = json.loads((HERE / "visivel.json").read_text())
    with (HERE / "expressoes.tsv").open() as file:
        phrases = list(csv.DictReader(file, delimiter="\t"))
    x, y = [], []
    for lang in words:
        at = {word: i for i, word in enumerate(words[lang])}
        seen = {*lists["visiveis"][lang].split(), *(fold(row[lang]) for row in phrases)}
        unseen = set(lists["abstratas"][lang].split()) - seen
        for group, label in ((seen, 1), (unseen, 0)):
            rows = [at[word] for word in sorted(group) if word in at]
            x.append(vectors[lang][rows])
            y += [label] * len(rows)
    data, labels = np.concatenate(x), np.array(y)
    model = LogisticRegression(alpha=1 / 30, class_weight="balanced", max_iter=2000)
    score = cross_val_score(model, data, labels, cv=5, scoring="balanced_accuracy").mean()
    print(f"visível: {len(labels)} palavras de treino, acerto cruzado {score:.2f}")
    model.fit(data, labels)
    return {lang: model.predict_proba(vectors[lang])[:, 1] for lang in words}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dados", type=Path, required=True)
    folder = parser.parse_args().dados

    everything = [row["id"] for row in json.loads((folder / "candidatas.json").read_text())]
    where = {photo: i for i, photo in enumerate(everything)}
    ours = np.array([where[photo] for photo in chosen()])
    photos = load(folder / "vetores.npy")

    centred = photos - photos.mean(0)
    space = PCA(DIMS, random_state=0).fit(centred).transform(centred[ours])
    space /= np.linalg.norm(space, axis=1, keepdims=True)
    near = {photo: [round(float(v), 3) for v in row] for photo, row in zip(chosen(), space, strict=True)}
    (folder / "semelhanca.json").write_text(json.dumps(near))

    written = {lang: json.loads((folder / "palavras" / f"{lang}.json").read_text()) for lang in LANGS}
    words = {lang: list(written[lang]) for lang in LANGS}
    vectors = {lang: load(folder / "palavras" / f"{lang}.npy") for lang in LANGS}
    sight = visible(words, vectors)

    site = HERE.parent / "site/public/dados"
    site.mkdir(parents=True, exist_ok=True)
    for lang in LANGS:
        packed: dict[str, str] = {}
        for start in range(0, len(words[lang]), 1000):
            scores = vectors[lang][start : start + 1000] @ photos.T
            mean = scores.mean(1, keepdims=True)
            best = np.partition(scores, -BEST, axis=1)[:, -BEST:].mean(1, keepdims=True)
            ratio = (scores[:, ours] - mean) / (best - mean)
            for i, row in enumerate(ratio, start):
                if sight[lang][i] < DOUBT:
                    continue
                order = [p for p in np.argsort(-row)[:PHOTOS] if row[p] >= WEAKEST]
                strength = np.clip((row[order] - FLOOR) / (1 - FLOOR), 0, 1)
                pairs = [base36(int(p), 2) + base36(round(float(s) * 35), 1) for p, s in zip(order, strength, strict=True)]
                packed[words[lang][i]] = base36(round(float(sight[lang][i]) * 35), 1) + "".join(pairs)
        spelling = {word: written[lang][word] for word in packed if written[lang][word] != word}
        file = {"lang": lang, "photos": len(ours), "words": packed, "spelling": spelling}
        target = site / f"palavras.{lang}.json"
        target.write_text(json.dumps(file, ensure_ascii=False, separators=(",", ":")))
        subjects = sum(DIGITS.index(value[0]) >= 12 for value in packed.values())
        print(f"{lang}: {len(packed)} palavras, {subjects} como assunto, {target.stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    main()
