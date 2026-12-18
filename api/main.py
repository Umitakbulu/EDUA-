"""EduAI API: mobil uygulamanın konuşacağı sunucu.

Çalıştırma (eduai klasöründe):
    uvicorn api.main:app --host 0.0.0.0 --port 8000 --reload

Deneme sayfası (otomatik): http://localhost:8000/docs
"""

import shutil
import tempfile
from pathlib import Path

from fastapi import Body, FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from ai import ModelHatası, sohbet, özetle
from ingest import not_işle

İZİN_VERİLEN = {".pdf", ".pptx", ".jpg", ".jpeg", ".png", ".txt"}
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
def _dosyayı_işle(dosya: UploadFile):
    """Yüklenen dosyayı geçici klasöre yazar, metnini çıkarır. /yukle ve /ozetle ortak kullanır."""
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
            return not_işle(str(hedef))
        except ValueError as hata:
            raise HTTPException(422, str(hata))


@app.post("/yukle")
def yükle(dosya: UploadFile = File(...)):
    sonuç = _dosyayı_işle(dosya)
    return {
        "dosya_adı": dosya.filename,
        "tür": sonuç.tür,
        "sayfa_sayısı": len(sonuç.sayfalar),
        "sayfalar": [{"no": s.no, "metin": s.metin, "kaynak": s.kaynak} for s in sonuç.sayfalar],
    }


@app.post("/ozetle")
def özetle_dosya(dosya: UploadFile = File(...)):
    """Dosyadan metni çıkarır ve yapay zekaya özetletir."""
    sonuç = _dosyayı_işle(dosya)
    try:
        ö = özetle(sonuç.tam_metin)
    except ModelHatası as hata:
        raise HTTPException(503, str(hata))
    return {"dosya_adı": dosya.filename, "tür": sonuç.tür, **ö}


@app.post("/ozetle-metin")
def özetle_metin(metin: str = Body(..., embed=True)):
    """Uygulamada zaten kayıtlı bir notun metnini doğrudan özetletir (dosya göndermeden)."""
    if not metin.strip():
        raise HTTPException(422, "Metin boş.")
    try:
        return özetle(metin)
    except ModelHatası as hata:
        raise HTTPException(503, str(hata))


@app.post("/sohbet")
def sohbet_et(metin: str = Body(...), mesajlar: list[dict] = Body(...)):
    """Kayıtlı bir not hakkında öğrenciyle sohbet eder."""
    if not metin.strip() or not mesajlar:
        raise HTTPException(422, "Not metni ve mesaj gerekli.")
    try:
        return sohbet(metin, mesajlar)
    except ModelHatası as hata:
        raise HTTPException(503, str(hata))
