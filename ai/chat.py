"""Not üzerine sohbet: öğrenci özet, ders notu ya da açıklama isteyebilir."""

from .llm import konus

MAX_NOT = 12000      # modele verilen en fazla not karakteri
MAX_GECMIS = 6       # son kaç mesaj hatırlansın
MAX_MESAJ = 2000     # geçmişteki her mesajın en fazla uzunluğu

SISTEM = (
    "Sen bir üniversite öğrencisinin ders çalışma yardımcısısın. Aşağıdaki ders notuna dayan, "
    "notta olmayan bir şeyi uydurma; notta yoksa bunu söyle. Öğrenci özet isterse kısa maddelerle "
    "özetle. Ders notu isterse başlıklar, tanımlar ve örneklerle çalışma notu çıkar. Ne istediği "
    "belli değilse özet mi, çalışma notu mu istediğini sor. Türkçe yaz."
)


def sohbet(metin: str, mesajlar: list[dict]) -> dict:
    gecmis = [
        {"role": "assistant" if m.get("rol") == "model" else "user",
         "content": str(m.get("icerik", ""))[:MAX_MESAJ]}
        for m in mesajlar[-MAX_GECMIS:]
    ]
    sistem = f"{SISTEM}\n\nDERS NOTU:\n{metin[:MAX_NOT]}"
    cevap = konus([{"role": "system", "content": sistem}, *gecmis])
    return {"cevap": cevap, "kesildi": len(metin) > MAX_NOT}
