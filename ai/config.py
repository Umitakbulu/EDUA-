"""Yapay zeka ayarları: model adı ve sunucu adresi tek yerde dursun."""

import os

# Ollama sunucusu (varsayılan adres). Farklı bilgisayardaysa ortam değişkeniyle değiştir.
OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434")

# Terminalde `ollama list` yazıp çıkan model adını birebir buraya yaz.
MODEL = os.getenv("EDUAI_MODEL", "gemma4:e2b ")

ZAMAN_AŞIMI = 180        # saniye; küçük model bile uzun metinde yavaş olabilir
PARÇA_KARAKTER = 3000    # küçük modelin bağlamına sığması için metin bu boyda parçalanır
MAX_PARÇA = 20           # çok uzun dosyalarda en fazla bu kadar parça özetlenir
