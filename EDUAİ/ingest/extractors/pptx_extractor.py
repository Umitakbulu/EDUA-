"""PPTX'ten metin çıkarma: başlık, metin kutuları, tablolar, konuşmacı notları."""

from pathlib import Path

from pptx import Presentation

from ..models import Sayfa


def pptx_çıkar(yol: Path) -> list[Sayfa]:
    sayfalar = []
    prs = Presentation(yol)
    for i, slayt in enumerate(prs.slides, start=1):
        parçalar = []
        başlık = slayt.shapes.title
        # başlık en başa gelsin (chunking için yapı bilgisi olur)
        if başlık is not None and başlık.has_text_frame:
            parçalar.append("# " + başlık.text_frame.text.strip())
        for şekil in slayt.shapes:
            if başlık is not None and şekil.shape_id == başlık.shape_id:
                continue
            if şekil.has_text_frame:
                parçalar.append(şekil.text_frame.text.strip())
            if getattr(şekil, "has_table", False) and şekil.has_table:
                for satır in şekil.table.rows:
                    parçalar.append(" | ".join(h.text.strip() for h in satır.cells))
        if slayt.has_notes_slide:                    # konuşmacı notları değerli bilgi içerir
            parçalar.append(slayt.notes_slide.notes_text_frame.text.strip())
        sayfalar.append(Sayfa(i, "\n".join(p for p in parçalar if p), "metin"))
    return sayfalar
