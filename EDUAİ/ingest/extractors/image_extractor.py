"""Fotoğraftan metin çıkarma (OCR)."""

from pathlib import Path

from PIL import Image

from ..models import Sayfa
from ..ocr import ocr_resim


def resim_çıkar(yol: Path) -> list[Sayfa]:
    with Image.open(yol) as img:
        return [Sayfa(1, ocr_resim(img).strip(), "ocr")]
