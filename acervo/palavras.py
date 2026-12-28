"""Monta o índice palavra → fotos em cinco idiomas.

Pega as palavras mais usadas de cada idioma, passa uma vez pelo texto do
SigLIP 2 e mede duas coisas:

1. se dá para ver a palavra numa foto. "Padeiro" separa um grupo pequeno de
   fotos do resto; "estratégia" se espalha por todas. O modelo já sabe a
   diferença, então o corte sai da medida e não de uma lista escrita à mão;
2. quais fotos do acervo mostram a palavra, e com que força.

A força compara a foto com as melhores entre as 17 mil candidatas, e não só com
o acervo. Por isso o site sabe dizer "não tenho foto boa disso".

    python acervo/palavras.py --dados <pasta> --modelo <pasta>
"""

from __future__ import annotations

import argparse
import csv
import json
import re
import unicodedata
from pathlib import Path

import numpy as np
from wordfreq import top_n_list

from siglip2 import SigLIP2

LANGS = ("pt", "en", "es", "it", "fr")
HERE = Path(__file__).parent
PHRASE = {
    "pt": "uma foto de {}",
    "en": "a photo of {}",
    "es": "una foto de {}",
    "it": "una foto di {}",
    "fr": "une photo de {}",
}
COMMON = 9000
BATCH = 128


def fold(text: str) -> str:
    """Igual à função `fold` do motor: minúscula, sem acento, hífen e apóstrofo viram espaço."""
    text = text.lower().replace("œ", "oe").replace("æ", "ae")
    text = "".join(c for c in unicodedata.normalize("NFD", text) if not unicodedata.combining(c))
    return re.sub(r"[^\w]+", " ", text).strip()


def left_out(folder: Path) -> set[str]:
    lines = (HERE / "fora_do_indice.txt").read_text().splitlines()
    words = {word for line in lines if not line.startswith("#") for word in line.split()}
    for lang in LANGS:
        words |= {fold(line) for line in (folder / "ofensas" / lang).read_text().splitlines()}
    return words


def vocabulary(lang: str, blocked: set[str]) -> dict[str, str]:
    """Forma sem acento → forma escrita. A mais usada vence quando duas coincidem."""
    words: dict[str, str] = {}
    with (HERE / "expressoes.tsv").open() as file:
        for row in csv.DictReader(file, delimiter="\t"):
            words.setdefault(fold(row[lang]), row[lang])
    for word in top_n_list(lang, COMMON):
        key = fold(word)
        if len(key) >= 3 and key.isalpha() and key not in blocked:
            words.setdefault(key, word)
    return words


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dados", type=Path, required=True)
    parser.add_argument("--modelo", type=Path, required=True)
    args = parser.parse_args()

    blocked = left_out(args.dados)
    model = SigLIP2(args.modelo)
    out = args.dados / "palavras"
    out.mkdir(exist_ok=True)
    for lang in LANGS:
        words = vocabulary(lang, blocked)
        target, names = out / f"{lang}.npy", out / f"{lang}.json"
        ready: dict[tuple[str, str], np.ndarray] = {}
        if target.exists():
            ready = dict(zip(json.loads(names.read_text()).items(), np.load(target), strict=True))
        missing = [item for item in words.items() if item not in ready]
        # A palavra solta erra em idioma pouco visto ("sable" vira outra coisa) e a frase
        # apaga o que é específico. A média das duas concorda mais entre idiomas.
        for start in range(0, len(missing), BATCH):
            group = missing[start : start + BATCH]
            written = [word for _, word in group]
            vectors = model.texts(written) + model.texts([PHRASE[lang].format(word) for word in written])
            vectors /= np.linalg.norm(vectors, axis=1, keepdims=True)
            ready.update(zip(group, vectors.astype(np.float16), strict=True))
        np.save(target, np.stack([ready[item] for item in words.items()]))
        names.write_text(json.dumps(words, ensure_ascii=False))
        print(f"{lang}: {len(words)} palavras, {len(missing)} novas", flush=True)


if __name__ == "__main__":
    main()
