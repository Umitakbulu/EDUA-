"""Komut satırından deneme: python main.py notum.pdf"""

import sys

from ingest import not_işle

if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("Kullanım: python main.py <dosya>")
    sonuç = not_işle(sys.argv[1])
    print(f"{sonuç.dosya_adı} ({sonuç.tür}) - {len(sonuç.sayfalar)} sayfa/slayt")
    for s in sonuç.sayfalar[:3]:
        print(f"\n--- {s.no} [{s.kaynak}] ---\n{s.metin[:300]}")
