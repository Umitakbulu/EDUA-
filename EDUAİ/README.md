# EDUA (EduAI / UBİS Not Asistanı)

Ders notlarını (PDF, PPTX, fotoğraf, TXT) okuyup yapay zekayla özetleyen mobil uygulama ve sunucusu.

## 1. Sunucu (bilgisayarda)

```bash
# Tesseract ve Türkçe dil paketi (OCR için)
sudo apt install tesseract-ocr tesseract-ocr-tur     # Windows/Mac: Tesseract'ı kur, "Turkish" seç

pip install -r requirements.txt
ollama serve                                          # ayrı bir terminalde; model: ollama list
uvicorn api.main:app --host 0.0.0.0 --port 8000 --reload
```

Model adı `ai/config.py` içinde (`EDUAI_MODEL` ortam değişkeniyle de değişir).
Sunucu kontrolü: http://localhost:8000/saglik, deneme sayfası: http://localhost:8000/docs

## 2. Mobil uygulama

```bash
cd "mobıle computıng eduaı mobıle"
npm install
npx expo install expo-document-picker expo-constants   # SDK'ya uygun sürümleri kurar
npx expo start
```

- Telefon ve bilgisayar **aynı Wi-Fi** ağında olmalı. Sunucu adresi Expo'nun bilgisayar IP'sinden otomatik bulunur.
- Emülatör ya da tunnel modu kullanıyorsan `api.js` içindeki `MANUAL_URL` değerine adresi yaz (örn. `http://192.168.1.20:8000`).
- Windows güvenlik duvarı 8000 portunu engelliyorsa izin ver.
- **Durum** sekmesi sunucuya ulaşılıp ulaşılamadığını gösterir.

## Akış

1. **Yükle** sekmesi: "Dosyadan Oku" dosyayı `/yukle` ile sunucuya gönderir, çıkan metin forma gelir. Düzenleyip kaydedersin.
2. **Notlarım** → bir nota dokun → **Özetle** metni `/ozetle-metin` ile özetletir. Özet notla birlikte telefonda saklanır.
3. Notlar ve özetler telefonda tutulduğu için internet olmadan da açılır.

## Bilinen sınırlar

- iPhone'un HEIC fotoğrafları desteklenmiyor (JPG/PNG kullan).
- Özetleme küçük modelde uzun notlar için dakikalar sürebilir.
