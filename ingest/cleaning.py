"""Metin temizleme: üst/alt bilgi, tire, boşluk, Unicode."""

import re
import unicodedata
from collections import Counter

from .config import TEKRAR_MAX_UZUNLUK, TEKRAR_MIN_SAYFA, TEKRAR_ORAN
from .models import Sayfa


def _tekrar_eden_satırlar(sayfalar: list[Sayfa]) -> set[str]:
    """Sayfaların çoğunda geçen kısa satırlar (üst/alt bilgi) bulunur."""
    if len(sayfalar) < TEKRAR_MIN_SAYFA:
        return set()
    sayaç = Counter()
    for s in sayfalar:
        for satır in set(l.strip() for l in s.metin.splitlines() if l.strip()):
            sayaç[satır] += 1
    eşik = max(3, int(len(sayfalar) * TEKRAR_ORAN))
    return {satır for satır, n in sayaç.items()
            if n >= eşik and len(satır) < TEKRAR_MAX_UZUNLUK}


def _metni_temizle(metin: str, tekrar: set[str]) -> str:
    metin = unicodedata.normalize("NFC", metin)          # Türkçe karakterler için önemli
    satırlar = [l for l in metin.splitlines() if l.strip() not in tekrar]
    metin = "\n".join(satırlar)
    metin = re.sub(r"(\w)-\n(\w)", r"\1\2", metin)       # satır sonu tire birleştir
    metin = re.sub(r"[ \t]+", " ", metin)                 # fazla boşluk
    metin = re.sub(r"\n{3,}", "\n\n", metin)              # fazla boş satır
    return metin.strip()


def temizle(sayfalar: list[Sayfa]) -> list[Sayfa]:
    tekrar = _tekrar_eden_satırlar(sayfalar)
    return [Sayfa(s.no, _metni_temizle(s.metin, tekrar), s.kaynak) for s in sayfalar]
