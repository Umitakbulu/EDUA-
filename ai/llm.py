"""Ollama ile konuşan tek yer. Model değişirse sadece burası/config etkilenir."""

import json
import urllib.error
import urllib.request

from .config import MODEL, OLLAMA_URL, ZAMAN_AŞIMI


class ModelHatası(Exception):
    """Model sunucusuna ulaşılamadı ya da model hata verdi."""


def sor(istek: str, sistem: str = "") -> str:
    mesajlar = []
    if sistem:
        mesajlar.append({"role": "system", "content": sistem})
    mesajlar.append({"role": "user", "content": istek})

    return konus(mesajlar)


def konus(mesajlar: list[dict]) -> str:
    """Tüm sohbet geçmişini modele gönderir."""
    veri = json.dumps({
        "model": MODEL,
        "messages": mesajlar,
        "stream": False,
        "options": {"temperature": 0.2, "num_ctx": 8192},
    }).encode("utf-8")
    req = urllib.request.Request(
        f"{OLLAMA_URL}/api/chat", data=veri, headers={"Content-Type": "application/json"}
    )
    try:
        with urllib.request.urlopen(req, timeout=ZAMAN_AŞIMI) as r:
            cevap = json.load(r)
    except urllib.error.HTTPError as e:
        detay = e.read().decode("utf-8", "ignore")[:200]
        raise ModelHatası(f"Model hatası ({e.code}): {detay}") from e
    except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
        raise ModelHatası(
            f"Model sunucusuna ulaşılamadı ({OLLAMA_URL}). Ollama açık mı? `ollama serve`"
        ) from e
    return cevap.get("message", {}).get("content", "").strip()
