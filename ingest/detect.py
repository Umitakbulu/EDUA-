"""Dosya türü tespiti."""

from pathlib import Path


def tür_belirle(yol: Path) -> str:
    """Uzantıya güvenmek yerine dosyanın ilk baytlarına (magic bytes) bakar."""
    with open(yol, "rb") as f:
        baş = f.read(8)
    if baş.startswith(b"%PDF"):
        return "pdf"
    if baş.startswith(b"PK") and yol.suffix.lower() == ".pptx":   # PPTX bir zip dosyasıdır
        return "pptx"
    if baş.startswith(b"\xff\xd8") or baş.startswith(b"\x89PNG"):
        return "resim"
    raise ValueError(f"Desteklenmeyen format: {yol.name}")
