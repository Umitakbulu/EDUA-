"""Düz metin (.txt) dosyalarını okur."""

from pathlib import Path

from ..models import Sayfa


def txt_çıkar(yol: Path) -> list[Sayfa]:
    ham = yol.read_bytes()
    for kodlama in ("utf-8-sig", "cp1254"):      # cp1254 = eski Windows Türkçe
        try:
            return [Sayfa(1, ham.decode(kodlama).strip(), "metin")]
        except UnicodeDecodeError:
            continue
    return [Sayfa(1, ham.decode("utf-8", "replace").strip(), "metin")]
