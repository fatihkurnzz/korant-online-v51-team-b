# H1 16×64 — güncel aday `4d94a0c`, açık geliştirici ölçümü (10.12.2026) — kabul kanıtı DEĞİL

Kip: `h1_kos.py --kip gelistirici`; `kabul_kaniti:false`. Bağımsız kabul değildir; gizli holdout kullanılmadı; eşik, örneklem, tohum ve tanım değişmedi
(`tanim.json` ve yedi koşucu dosyasının SHA-256'sı önceki koşuyla aynı). R28/R29 ölçülmedi.

- Aday: `4d94a0cafb70d473b3888b4290fd0c8e44d27c28` (`team-b/batu-devam`), temiz yerel klon (`git clone` + `checkout --detach`; `git status` boş).
  Paketleme anında dal ucu `ca04312` idi; `4d94a0c..ca04312` arasında `oyun-son/shared`, `tools/kabul/h1`, `test/pve`, `test/denge` değişmedi.
- Önceki koşu (karşılaştırma tabanı): `../xp_bronz/tam/` — taban `26ebce8` + Bronz XP 0,13. Arada `oyun-son/shared` içinde değişenler: Keşif `xpShare` 0,03 ve süre
  ağırlıkları, Hızlı Av tokeni kaynağı (`p.avTok`), Dünya Baskını "Kül Öfkesi" (D-1/S1; Sv50 üstü), metin düzeltmeleri.
- Girdi: `manifest_yap.py --kip gelistirici --snapshot-savas 64` → `aday_manifest.json`; `girdi_yap.py` → `girdi.json`. Tohumlar önceki koşularla aynı açık
  geliştirici tohumları (`tohum.json`: ekonomi `610000001 + 2000000·i`, i = 0..15; baskın `645000001`). Yalnız `aday` ve `etkin_girdi_ozeti` yeni.
- Komut: `nice -n 10 python3 tools/kabul/h1/h1_kos.py <çıktı> --kip gelistirici --manifest aday_manifest.json --girdi girdi.json --jobs 3 --ilerleme`
- Koşu: 1.024 yörünge koşuldu, 0 yeniden kullanıldı, 0 geçersiz; hata 0; altyapı geçerli; rc = 0. Tek seferde, kesintisiz: 05:50:48 → 08:40:57 UTC (2 sa 50 dk).
  Koşu kimliği `fbb9a606…`.

## Sonuç

| Ölçü | Eşik | Önceki (Bronz 0,13) | Bu koşu (`4d94a0c`) | Durum |
|---|---|---:|---:|---|
| Kapı 1 ortalama (kişisel Köz payı) | — | 0,300208 | **0,297828** | — |
| Kapı 1 blok sd (16 blok) | — | 0,003295 | 0,003233 | — |
| Kapı 1 %95 GA | ⊂ [0,285; 0,315] | [0,298452; 0,301963] | **[0,296105; 0,299551]** | GEÇTİ |
| Sv65 gün, kademe 0 | 40 ±1 | 39,7109 | **39,7109** | GEÇTİ (256/256 ulaştı) |
| Sv65 gün, kademe 1 | 36 ±1 | 36,5859 | **36,5859** | GEÇTİ (256/256 ulaştı) |
| Sv65 gün, kademe 2 | 32 ±1 | 32,1094 | **32,1094** | GEÇTİ (256/256 ulaştı) |
| Sv65 gün, kademe 3 | 28 ±1 | 28,4453 | **28,4453** | GEÇTİ (256/256 ulaştı) |
| Yörünge koşulan / yeniden kullanılan / geçersiz | — | 38 / 986 / 0 | 1.024 / 0 / 0 | — |

Koşucunun geliştirici hükmü: Kapı 1 **GEÇTİ**, XP **GEÇTİ** (`durum.json`, `analiz.json`). Bu bir geliştirici ölçümüdür; resmî/bağımsız hüküm değildir.

## Önceki koşuyla yörünge bazında fark (`karsilastirma.json`, `karsilastir.py`; eşli, aynı tohum)

- **Ekonomi/XP:** 1.024 yörüngenin tamamında `ekonomi.json` bayt eş; `first65` hiçbir yörüngede değişmedi (fark dağılımı: 0 gün × 1.024). Keşif `xpShare`
  ve süre ağırlıkları bu ölçümü etkilemiyor (onaylı ölçüm politikası keşifsizdir). Anlık görüntüler 988 yörüngede bayt farklı; örnek yörüngede (b00-sur-0-0, 65 gün)
  tek fark `p.avTok` alanıdır (Hızlı Av tokeni birikiyor; ölçüm politikası harcamıyor). Tüm yörüngelerde alan bazında fark ayrıca taranmadı.
- **Kapı 1:** ortalama −0,00238 Köz (0,300208 → 0,297828); 971 yörüngede kişisel birikim değişti (en çok −0,01296, en çok +0,00228). 16 bloğun tamamında blok
  ortalaması 0,0020–0,0029 düştü. Fark yalnız Sv50 üstü baskın günlerinde: Sv15–50 dilimindeki 3.712 baskın gününün hiçbirinde ödeme değişmedi; Sv51–57'de
  ortalama ödeme 5,119 → 5,108, Sv58–64'te 5,341 → 5,297, Sv65'te 5,963 → 5,892 milli-Köz/savaş; ortalama aktör hamlesi Sv65'te 28,49 → 27,87.
  Bu, "Kül Öfkesi"nin etkinlik aralığıyla (Sv50 üstü, seviyeyle artan) örtüşür; olası neden odur (ayrı nedensel kapatma koşusu yapılmadı).
- **Uzmanlık:** en çok düşen Nişancı (0,2937 → 0,2858), Boran (0,2644 → 0,2581), Ağu (0,3054 → 0,3006), Alaz (0,2512 → 0,2486); Sur/Otacı/Bozan/Yaran ≈ aynı
  (Bozan +0,0017). Baskın kohortu en yüksek/en düşük oranı 1,4156 (bilgi amaçlı; Kapı 2 ayrı ölçümdür). GA alt ucu bant alt sınırına 0,0111 uzaklıkta.

## Dosyalar
`aday_manifest.json`, `girdi.json`, `tohum.json`, `kosu.json`, `analiz.json`, `durum.json`, `ozet_disari.json`, `isletim.jsonl`, `kosucu_stdout.log`,
`kosucu_stderr_son.log` (son 40 satır), `kosucu_zaman.log`, `karsilastirma.json`, `karsilastir.py`, `SHA256SUMS`.
Ham: `ham.tar.gz.part00..03` (her parça ≤ 24 MB; `cat ham.tar.gz.part* | tar -xzf -` → `yorunge/` altında 1.024 dizin). Birleşik `ham.tar.gz` SHA-256'sı `SHA256SUMS` sonundadır.

## Yapılmayanlar
- Bağımsız kabul / holdout koşusu (kapsam dışı; `independent_acceptance`/`p8_ready` değişmedi). R28/R29 ölçümü (kapalı).
- Küçük ön küme ayrıca koşulmadı (doğrudan tam koşu); Kül Öfkesi kapalı/açık nedensel karşılaştırma koşusu yapılmadı.
