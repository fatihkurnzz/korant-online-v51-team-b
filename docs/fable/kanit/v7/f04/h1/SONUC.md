# V7 F04 · Tam H1 16×64 (Ö1) · aday `adfa1df1e70c2c4a0de338f672052a921a7a97f5`

Komut (temiz klon): `python3 tools/kabul/h1/h1_kos.py <çıktı> --kip gelistirici --manifest aday_manifest.json --girdi paket.json --jobs 4`
Açık geliştirici tohumları `tohum.json` (`xp_r23/tam` ile aynı). 1.024 yörünge, `snapshot_savas` 64, günlük 3 hak.
Koşu 2 saatlik arka plan sınırında 1.000. yörüngede durdu; aynı komutla sürdürüldü (1.000 yeniden kullanıldı, 24 koşuldu, geçersiz 0; `isletim.jsonl`).

| Ölçüt | Sonuç | Ön kayıt eşiği | R23 kaydı | Hüküm |
|---|---|---|---|---|
| Kapı 1 ortalama | 0.3068 | | 0.2987 | |
| Kapı 1 %95 GA | [0.3039; 0.3097] | ⊂ [0,285; 0,315] | [0.2961; 0.3014] | GEÇTİ |
| Sv65 gün, kademe 0 | 39.45 (256/256) | 40 ±1, 256/256 | 39.62 | GEÇTİ |
| Sv65 gün, kademe 1 | 36.26 (256/256) | 36 ±1, 256/256 | 36.42 | GEÇTİ |
| Sv65 gün, kademe 2 | 31.62 (256/256) | 32 ±1, 256/256 | 31.64 | GEÇTİ |
| Sv65 gün, kademe 3 | 27.66 (256/256) | 28 ±1, 256/256 | 27.77 | GEÇTİ |

Altyapı geçerli, hata 0. Uzmanlık yolu en yüksek/en düşük 1.421 (bilgi; Kapı 2 eşit bütçeyle `../k1k2`'de ölçülür).
`kabul_kaniti: false`: geliştirici kalibrasyonudur, bağımsız kabul değildir. Ham yörüngeler (271 MB) depoya konmadı; `yorunge_ozet.jsonl` her
yörüngenin `first65` değerini ve ham dosya SHA-256'larını taşır, komut ve tohumlarla yeniden üretilebilir.
H1 politikası Han ve Keşif kullanmaz; `adfa1df1` sonrasındaki ürün değişiklikleri (Karaborsa onayı, diyalog hedefi) H1 girdisi değildir (bkz. ON_KAYIT EK-1).
