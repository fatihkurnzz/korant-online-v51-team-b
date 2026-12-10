# B03 / R22 — küçük hedefli küme sonucu (aday seçimi; hüküm DEĞİL) — 10.12.2026

Ön kayıt: `../ON_KAYIT.md` (ölçümden önce yazıldı; ölçüm sürerken `d969cfa` ile değiştirilmeden commit edildi).
Kaynak: `0c3a16e` ağacının `oyun-son/shared` kopyaları (`kur.py`), yalnız `XP_CURVE_R21` değerleri × f (Sv 21–64). Koşucu `test/pve/EKONOMI_65.mjs`
(sandıksız), `POLICY_CAP=70 DAYS=70 STOP_AT_65=1 TZ=UTC SEED_OFFSET=610000001`; 8 uzmanlık × 2 halk takası × 4 kademe = 64 yörünge/kol; 7 kol = 448 yörünge.
Ham: `kucuk_ham.jsonl`; özet aracı `ozet.py`; çalıştırıcı `kos.py`; SHA'lar `SHA256SUMS`. Hata 0; 448/448 yörünge 65'e ulaştı.

| f | Normal (40) | Bronz (36) | Gümüş (32) | Platin (28) | en büyük |Δ| |
|---|---:|---:|---:|---:|---:|
| 1,00 (taban, sandıksız) | 42,375 | 38,375 | 33,500 | 29,000 | 2,38 |
| **0,95** | **39,625** | **36,500** | **31,750** | **27,750** | **0,50** |
| 0,94 | 39,625 | 36,000 | 31,500 | 27,500 | 0,50 |
| 0,93 | 38,875 | 36,125 | 31,250 | 27,250 | 1,12 |
| 0,92 | 38,750 | 35,625 | 30,625 | 27,125 | 1,38 |
| 0,91 | 38,625 | 35,250 | 30,500 | 26,875 | 1,50 |
| 0,90 | 38,000 | 35,125 | 30,250 | 26,750 | 2,00 |

- Taban kontrolü geçti: f = 1 kolunun dört kademesi de hedefin üstünde (A/B "sandık yok" kolu 42,55/38,88/33,62/29,43 ile aynı yönde) → yöntem geçerli.
- Seçim kuralı 1: dört kademesi [hedef − 0,6; hedef + 0,6] içinde olan adaylar 0,95 ve 0,94; en büyük f → **0,95 seçildi**.
- Küme küçük (kademe başına 16 yörünge) ve gürültülü (ör. Bronz 0,93 > 0,94); seçim yalnız aday belirler.
- Ürüne yazılan eğri (`4400bdf`, `content.js XP_CURVE_R22`) JS `Math.round` ile hesaplandı; bu kümedeki kopyalar Python `round` (yarıda çifte) ile
  üretildi. Fark: Sv 36, 46, 53'te ürün +1 XP (67.707 / 168.673 / 258.429). Tam koşu ürünün kendisini ölçer (`../tam/`).
