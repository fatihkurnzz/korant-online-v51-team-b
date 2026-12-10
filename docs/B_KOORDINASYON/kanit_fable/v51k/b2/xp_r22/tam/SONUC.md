# H1 16×64 — R22 adayı `c05e7b4`, açık geliştirici ölçümü (10.12.2026) — kabul kanıtı DEĞİL

Kip `gelistirici`; `kabul_kaniti:false`; gizli holdout kullanılmadı; `independent_acceptance`/`p8_ready` false. Eşik, örneklem, tohum, tanım değişmedi.

- Aday: `c05e7b49ce099fd60ceebdc47b09c6595e9dfb01` (`team-b/batu-devam`), temiz yerel klon (`git status` boş). Ürün farkı önceki H1 (`4d94a0c`) ile:
  Çevrimdışı Sandık, ustalık, İlk Alım Paketi, bot sohbeti, reklam ödülleri kaldırıldı; B02/B15 sunucu atomikliği; XP eğrisi R21 → R22 (Sv21–64 × 0,95).
- Girdi: `manifest_yap.py --kip gelistirici --snapshot-savas 64` → `aday_manifest.json` (SHA-256 `4339a6d3…`); `girdi_yap.py` → `girdi.json`.
  Tohumlar önceki H1 ile aynı açık geliştirici tohumları (`tohum.json`; ekonomi `610000001 + 2000000·i`, baskın `645000001`).
- Komut: `nice -n 10 python3 tools/kabul/h1/h1_kos.py <çıktı> --kip gelistirici --manifest aday_manifest.json --girdi girdi.json --jobs 4 --ilerleme`
- Koşu: 1.024 yörünge koşuldu, 0 yeniden kullanıldı, 0 geçersiz; hata 0; altyapı geçerli; rc = 0. 17:14:25 → 18:53:52 UTC. Koşu kimliği `65a5e4ab…`.

## Sonuç

| Ölçü | Eşik | Önceki H1 (`4d94a0c`, sandıklı R21) | R22 (`c05e7b4`) | Durum |
|---|---|---:|---:|---|
| Kapı 1 ortalama | — | 0,297828 | **0,299122** | — |
| Kapı 1 blok sd (16) | — | 0,003233 | 0,005778 | — |
| Kapı 1 %95 GA | ⊂ [0,285; 0,315] | [0,296105; 0,299551] | **[0,296043; 0,302201]** | GEÇTİ |
| Sv65 gün, kademe 0 | 40 ±1 | 39,7109 | **40,4766** | GEÇTİ (256/256) |
| Sv65 gün, kademe 1 | 36 ±1 | 36,5859 | **37,0938** | **KALDI** (+1,094; 256/256 ulaştı) |
| Sv65 gün, kademe 2 | 32 ±1 | 32,1094 | **32,3594** | GEÇTİ (256/256) |
| Sv65 gün, kademe 3 | 28 ±1 | 28,4453 | **28,3359** | GEÇTİ (256/256) |

Koşucu hükmü (`durum.json`): Kapı 1 **GEÇTİ**, XP **KALDI**. R22 bu nedenle kabul edilmedi; ikinci adım `../ON_KAYIT_2.md` (R23) ölçümden önce yazıldı.

## Küçük kümeyle fark (seçim yanlılığı)
Küçük küme (yalnız blok 0, 64 yörünge) f = 0,95 için 39,625 / 36,500 / 31,750 / 27,750 vermişti; tam set dört kademede +0,85 / +0,59 / +0,61 / +0,59 gün
daha uzun. Küçük küme tek blok olduğundan blok değişkenliğini taşımıyordu; ilk ön kayıt tam koşunun başarısız olduğu durumu tanımlamıyordu.

## Önceki H1 ile eşli fark (`karsilastirma.json`, `karsilastir.py`; aynı tohum)
- `first65`: 568 yörüngede değişti (−3…+4 gün; 456 aynı). Sandık XP'sinin kalkması ile eğrinin %5 kısalması birbirini büyük ölçüde götürüyor; net etki
  kademe 0 +0,77, kademe 1 +0,51, kademe 2 +0,25, kademe 3 −0,11 gün. Kaldırılan sandık XP'si düşük kademelerde görece daha büyük paydı.
- Kapı 1: ortalama +0,00129 Köz; 1.020 yörüngede kişisel birikim değişti (en çok −0,071, en çok +0,103). Neden: seviye zaman çizelgesi değişince
  baskın günleri farklı seviyelere düşüyor (Sv15–50'de 1.672 günde seviye farklı). Baskın başarı oranı her dilimde 1,0.

## Dosyalar
`aday_manifest.json`, `girdi.json`, `tohum.json`, `kosu.json`, `analiz.json`, `durum.json`, `ozet_disari.json`, `isletim.jsonl`, `kosucu_stdout.log`,
`kosucu_stderr_son.log`, `kosucu_zaman.log`, `karsilastirma.json`, `karsilastir.py`, `SHA256SUMS`.
Ham: `ham.tar.gz.part00..03` (≤ 24 MB; `cat ham.tar.gz.part* | tar -xzf -` → `yorunge/`). Birleşik SHA-256 `SHA256SUMS` sonunda.
