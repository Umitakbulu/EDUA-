"""Format bazlı çıkarıcılar. Yeni format eklemek için buraya bir satır eklemek yeterli."""

from .image_extractor import resim_çıkar
from .pdf_extractor import pdf_çıkar
from .pptx_extractor import pptx_çıkar
from .txt_extractor import txt_çıkar

ÇIKARICILAR = {
    "pdf": pdf_çıkar,
    "pptx": pptx_çıkar,
    "resim": resim_çıkar,
    "txt": txt_çıkar,
}
