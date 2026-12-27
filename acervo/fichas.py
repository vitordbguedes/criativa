"""Leitura das fichas do acervo, na mesma ordem usada por `exportar.ts`."""

from __future__ import annotations

import json
from pathlib import Path

FOLDER = Path(__file__).parent / "fichas"


def chosen() -> list[str]:
    """Ids das fotos escolhidas. A posição na lista é o endereço da foto no índice."""
    return [card["id"] for file in sorted(FOLDER.glob("*.json")) for card in json.loads(file.read_text())]
