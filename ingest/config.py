"""Ayarlar: sabit değerler tek yerde dursun, kodun içinde dağılmasın."""

OCR_DİL = "tur+eng"      # Türkçe + İngilizce (ders notlarında terimler çoğu zaman İngilizce)
PDF_MIN_KARAKTER = 50    # sayfada bundan az karakter varsa taranmış sayfa say, OCR yap
PDF_OCR_DPI = 200        # OCR için sayfanın çözünürlüğü

# Temizleme ayarları
TEKRAR_MIN_SAYFA = 4         # bu kadar sayfadan azsa üst/alt bilgi aranmaz
TEKRAR_ORAN = 0.6            # satır sayfaların %60'ında varsa üst/alt bilgi say
TEKRAR_MAX_UZUNLUK = 80      # uzun satırlar üst/alt bilgi sayılmaz
