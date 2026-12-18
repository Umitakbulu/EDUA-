"""PDF'ten metin çıkarma. Metin yoksa (taranmış sayfa) OCR'a düşer."""

from pathlib import Path

import fitz  # PyMuPDF
from PIL import Image

from ..config import PDF_MIN_KARAKTER, PDF_OCR_DPI
from ..models import Sayfa
from ..ocr import ocr_resim


def pdf_çıkar(yol: Path) -> list[Sayfa]:
    sayfalar = []
    with fitz.open(yol) as doc:
        for i, sayfa in enumerate(doc, start=1):
            metin = sayfa.get_text().strip()
            kaynak = "metin"
            if len(metin) < PDF_MIN_KARAKTER:        # taranmış / görsel ağırlıklı sayfa
                pix = sayfa.get_pixmap(dpi=PDF_OCR_DPI)
                img = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
                metin = ocr_resim(img).strip()
                kaynak = "ocr"
            sayfalar.append(Sayfa(i, metin, kaynak))
    return sayfalar
