"""Veri modelleri: diğer modüllerin paylaştığı yapılar."""

from dataclasses import dataclass, field


@dataclass
class Sayfa:
    no: int          # PDF'te sayfa, PPTX'te slayt numarası, fotoğrafta 1
    metin: str
    kaynak: str      # "metin" veya "ocr" (hata ayıklarken işe yarar)


@dataclass
class İşlenmişNot:
    dosya_adı: str
    tür: str
    sayfalar: list[Sayfa] = field(default_factory=list)

    @property
    def tam_metin(self) -> str:
        return "\n\n".join(s.metin for s in self.sayfalar if s.metin)
