"""OCR: resimden metin okuma. PDF ve fotoğraf çıkarıcıları bunu ortak kullanır."""

import pytesseract
from PIL import Image, ImageOps

from .config import OCR_DİL


def ocr_resim(img: Image.Image) -> str:
    img = ImageOps.exif_transpose(img)   # telefon fotoğraflarının yönünü düzelt
    img = img.convert("L")               # gri tonlama
    img = ImageOps.autocontrast(img)     # kontrastı aç
    return pytesseract.image_to_string(img, lang=OCR_DİL)
