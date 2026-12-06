# B2 (Opus) — DEVAM

Güncel dal: `claude/opus-55-developer-prep-5qkdws` (ağaç tabanı `57b04f1`). Yetki: `YETKI_KAYDI.md`.
Dal geçmişi notu: dal önceden B1 denetim commit'lerini taşıyordu; zorla push kullanılmadan, eski uzak baş (`5594076`) `-s ours`
birleştirmesiyle geçmişe bağlandı. Ağaç içeriği 57b04f1 + B2 commit'leridir (`git diff 57b04f1 HEAD` yalnız B2 değişikliklerini gösterir).

## Durum (06.12.2026)
1. H1 altyapısı — `tools/kabul/h1/` yazıldı (tanım, koşucu, bağımsız doğrulayıcı, negatif testler). Tam 16×64 açık prova SÜRÜYOR.
2–8. Başlamadı.

## Doğrudan devam
```
python3 tools/kabul/h1/negatif_test.py --calisma <dizin> [--prova <prova dizini>]
python3 tools/kabul/h1/h1_kos.py <çıktı> --kip acik_prova --girdi <girdi.json> --jobs 4   # kesintide aynı komut kaldığı yerden sürer
```
