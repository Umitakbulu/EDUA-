"""EduAI API: mobil uygulamanın konuşacağı sunucu.

Çalıştırma (eduai klasöründe):
    uvicorn api.main:app --host 0.0.0.0 --port 8000 --reload

Deneme sayfası (otomatik): http://localhost:8000/docs
"""

import shutil
import tempfile
from pathlib import Path

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from ingest import not_işle

İZİN_VERİLEN = {".pdf", ".pptx", ".jpg", ".jpeg", ".png"}
MAX_BOYUT = 25 * 1024 * 1024   # 25 MB

app = FastAPI(title="EduAI API")

# Geliştirme için açık bırakıldı. Yayına çıkarken kendi adresinle sınırla.
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


@app.get("/saglik")
def sağlık():
    """Uygulama sunucuya ulaşabiliyor mu diye kontrol etmek için."""
    return {"durum": "ok"}


# Not: "def" (async değil) kullanıyoruz; OCR ağır bir iş, FastAPI bunu ayrı iş parçacığında
# çalıştırır ve diğer istekleri bloklamaz.
@app.post("/yukle")
def yükle(dosya: UploadFile = File(...)):
    uzantı = Path(dosya.filename or "").suffix.lower()
    if uzantı not in İZİN_VERİLEN:
        raise HTTPException(400, f"Desteklenmeyen dosya türü. İzin verilenler: {sorted(İZİN_VERİLEN)}")

    with tempfile.TemporaryDirectory() as klasör:
        hedef = Path(klasör) / f"not{uzantı}"     # uzantı korunur, tür tespiti buna da bakar
        with open(hedef, "wb") as f:
            shutil.copyfileobj(dosya.file, f)
        if hedef.stat().st_size > MAX_BOYUT:
            raise HTTPException(413, "Dosya çok büyük (en fazla 25 MB).")
        try:
            sonuç = not_işle(str(hedef))
        except ValueError as hata:
            raise HTTPException(422, str(hata))

    return {
        "dosya_adı": dosya.filename,
        "tür": sonuç.tür,
        "sayfa_sayısı": len(sonuç.sayfalar),
        "sayfalar": [{"no": s.no, "metin": s.metin, "kaynak": s.kaynak} for s in sonuç.sayfalar],
    }
