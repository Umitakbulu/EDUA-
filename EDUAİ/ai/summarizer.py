"""Özetleme: uzun metin parçalanır, her parça özetlenir, sonra özetler birleştirilir."""

from .config import MAX_PARÇA, PARÇA_KARAKTER
from .llm import sor

SİSTEM = (
    "Sen bir üniversite öğrencisine ders notu özetleyen yardımcısın. "
    "Yalnızca verilen metne dayan, bilgi uydurma. Türkçe yaz."
)


def parçala(metin: str, boyut: int = PARÇA_KARAKTER) -> list[str]:
    """Metni paragraf sınırlarından keserek yaklaşık `boyut` karakterlik parçalara böler."""
    parçalar, şimdiki = [], ""
    for paragraf in metin.split("\n\n"):
        while len(paragraf) > boyut:                 # tek başına çok uzun paragraf
            if şimdiki:
                parçalar.append(şimdiki)
                şimdiki = ""
            parçalar.append(paragraf[:boyut])
            paragraf = paragraf[boyut:]
        if len(şimdiki) + len(paragraf) + 2 > boyut and şimdiki:
            parçalar.append(şimdiki)
            şimdiki = ""
        şimdiki = f"{şimdiki}\n\n{paragraf}" if şimdiki else paragraf
    if şimdiki.strip():
        parçalar.append(şimdiki)
    return parçalar


def özetle(metin: str) -> dict:
    metin = metin.strip()
    parçalar = parçala(metin)
    kesildi = len(parçalar) > MAX_PARÇA
    parçalar = parçalar[:MAX_PARÇA]

    if len(parçalar) == 1:
        özet = sor(f"Aşağıdaki ders notunu madde madde özetle:\n\n{parçalar[0]}", SİSTEM)
    else:
        kısa = [sor(f"Bu notun bölümünü 3-5 maddeyle özetle:\n\n{p}", SİSTEM) for p in parçalar]
        birleşik = "\n\n".join(kısa)
        özet = sor(
            "Aşağıda bir ders notunun bölüm özetleri var. Bunları tek bir tutarlı, "
            f"madde madde özete dönüştür:\n\n{birleşik}",
            SİSTEM,
        )
    return {"özet": özet, "parça_sayısı": len(parçalar), "kesildi": kesildi}
