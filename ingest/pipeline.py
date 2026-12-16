"""Ana akış: tür tespit -> çıkarma -> temizleme."""

from pathlib import Path

from .cleaning import temizle
from .detect import tür_belirle
from .extractors import ÇIKARICILAR
from .models import İşlenmişNot


def not_işle(dosya_yolu: str) -> İşlenmişNot:
    yol = Path(dosya_yolu)
    tür = tür_belirle(yol)
    sayfalar = temizle(ÇIKARICILAR[tür](yol))
    if not any(s.metin for s in sayfalar):
        raise ValueError("Dosyadan metin çıkarılamadı.")
    return İşlenmişNot(yol.name, tür, sayfalar)
