"""Passa as fotos candidatas pelo SigLIP 2 e guarda um vetor por foto.

É o passo mais demorado do acervo (cerca de 13 fotos por segundo em 4 núcleos)
e só precisa rodar de novo quando a lista de candidatas muda. Se cair no meio,
volta de onde parou.

    python acervo/vetores.py --dados <pasta> --modelo <pasta>
"""

from __future__ import annotations

import argparse
import json
from concurrent.futures import ThreadPoolExecutor
from itertools import batched
from pathlib import Path

import numpy as np
from PIL import Image

from siglip2 import SigLIP2

BATCH = 32


def load(path: Path) -> np.ndarray:
    with Image.open(path) as image:
        image.draft("RGB", (448, 448))
        return SigLIP2.prepare(image)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--dados", type=Path, required=True)
    parser.add_argument("--modelo", type=Path, required=True)
    args = parser.parse_args()

    ids = [photo["id"] for photo in json.loads((args.dados / "candidatas.json").read_text())]
    model = SigLIP2(args.modelo)

    target = args.dados / "vetores.npy"
    vectors = np.zeros((len(ids), 768), np.float16)
    done = 0
    if target.exists():
        saved = np.load(target)
        done = len(saved)
        vectors[:done] = saved

    with ThreadPoolExecutor(3) as pool:
        for group in batched(ids[done:], BATCH):
            images = pool.map(load, (args.dados / "fotos" / f"{photo_id}.jpg" for photo_id in group))
            vectors[done : done + len(group)] = model.images(np.stack(list(images)))
            done += len(group)
            if done % (BATCH * 20) == 0 or done == len(ids):
                np.save(target, vectors[:done])
                print(f"{done} de {len(ids)}", flush=True)


if __name__ == "__main__":
    main()
