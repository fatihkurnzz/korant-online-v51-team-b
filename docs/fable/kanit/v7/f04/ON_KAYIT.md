# V7 F04 — ön kayıt (17.12.2026; ölçümlerden ÖNCE yazıldı)

Kip: açık geliştirici ölçümü. Gizli holdout yok; bağımsız kabul değildir. Eşik, örneklem, tohum ve tanım değişmez.
Bu belge yazılırken görülen tek sayı: `tools/kabul/han/han_hak_olc.mjs` araç denemesi (sur, kademe 0, tohum 610000001: hak 0 → 40, hak 2 → 39, hak 4 → 38 gün).

## 1. Dondurulan mekanik
Bu belgeyle aynı commit: V7 F01–F06 değişiklikleri, Avcı Seferi derin rota tam bitiriş ödülü (+1 Usta taşı), Han Baharatlı Dem günlük hak
mekanizması (`DRINKS.exp.perDay`, geçici değer 2), v91/v92 Meydan tablosu kapısı. H1 politikası Han ve Keşif kullanmaz; `perDay` değeri H1'i etkilemez.

## 2. Ölçümler ve ölçütler
| No | Ölçüm | Yöntem | Ölçüt |
|---|---|---|---|
| Ö1 | Tam H1 16×64 (1.024 yörünge), `snapshot_savas` 64, günlük 3 hak | `tools/kabul/h1/` geliştirici kipi; açık tohumlar `xp_r23/tam/tohum.json` ile aynı | Kapı 1 %95 GA ⊂ [0,285; 0,315]; kademe ortalamaları 40/36/32/28 ±1; 256/256 Sv65 |
| Ö2 | Han günlük hak | `han_isler.txt` (1.024 koşu: hak 0/2/3/4 × Keşif aktif/k4x4 × 128 eş) | aşağıdaki kural |
| Ö3 | Köz K1 | `tools/kabul/d1/` `xp_r23/k1k2` ile aynı komut ve tohumlar | Sv30, Sv50 GA ⊂ [1,15; 1,30]; Sv65 GA ⊂ [1,08; 1,30] ve nokta ≥ 1,10 |
| Ö4 | K2, K4b/K4c | aynı | K2 ≤ 1,50; tek vuruşla ölüm 0 |
| Ö5 | 65/180/365 gün defteri | `b2_h1_ledger_run.py` + `b2_h1_ledger_ozet.py` (`xp_r23/defter` ile aynı) | `complete`, `gate3`, `normal_route.gate` doğru; sıfır Köz alan hücre yok |

Geçerlilik (Ö2): hak 0 + aktif koşusunun `first65` değeri Ö1 ham yörüngesiyle 128/128 aynı; reddedilen Han/Keşif işlemi yok.

## 3. Han günlük hak seçimi (K-03)
Tanım: `E(N, r, k) = H1_k + ort(first65(N, r) − first65(0, aktif))`, eşli fark, kademe k, 128 eşin o kademedeki 32'si.
`r` ∈ {aktif (Keşifsiz), k4x4 (günde dört 4 saatlik Keşif; önceki ölçümde bağlayıcı rota)}.
1. **Seçim:** N ∈ {2, 3, 4} içinden, dört kademenin hepsinde `E(N, aktif, k)` ve `E(N, k4x4, k)` hedef ±1 içinde kalan **en büyük** N seçilir.
2. Hiçbiri sağlamıyorsa tek eğri adımı denenir: `R24[L] = round(R23[L] × f)`, Sv 21–64, f ∈ {1,01 … 1,06}. Tahmin:
   `H1_k(f) = H1_k + e_k·(f − 1)`, `e_k` = 29,9 / 25,6 / 29,6 / 18,6 gün (xp_r22 merdiven eğimleri × 0,93); `E` aynı miktarda kayar.
   Tahminde hem `H1_k(f)` hem `E(N, ·, k)` ±1 içinde kalan çiftlerden önce en büyük N, sonra en küçük f seçilir. Uygulanırsa etiket `p35-r24`,
   mevcut göç kuralıyla (seviye düşmez, çubuk oranı korunur); Ö1 ve Ö2 yeni adayda yeniden koşulur ve hüküm gerçek ölçümden verilir.
3. Hiçbir (N, f) çifti tahminde sağlamıyorsa: N = 2 (izinli en küçük değer), eğri değişmez; sapan hücreler sayılarıyla **açık** kaydedilir.
4. En çok bir eğri turu. Keşif `xpShare` 0,02 (önceki ön kayıtlı alt sınır) ve Akçe payı değişmez; Bronz XP katsayısı 0,13 değişmez.
5. Hedefi tutturmak için eşik, tohum, örneklem ya da politika değiştirilmez. Tamamlanamayan koşu örneklem küçültülmeden **açık** kaydedilir.

## 4. Avcı derin rota ödülü (GK3-05) — ölçülmüş girdi
`avci_tani` (N=32, tohum tabanı 8800000; bu belgeden önce, ödül eklenmeden ölçüldü): standart rota Nadir +5/+7'de %97–100; derin rota
Nadir +5'te %0–100 (çoğu %44–97), Nadir +7'de %22–100, Standart +4'te %0–25. Ödül farkı yoktu (derin rota baskın biçimde kötü seçenekti).
Karar: yalnız tam bitirişte +1 Usta taşı (günde en çok +2). Ö5 defteri bu ödülle koşulur; defter kapıları bozulursa ödül geri alınır.

## EK-1 (17.12.2026, H1 ve Han sonuçları okunmadan önce)
- **Keşif Premium çarpanı (`KESIF.premMult = 2`) bu adayda değiştirilmez.** V7 K-03 "kademeyle orantılı Keşif" ister; ancak her kademe için
  2× mevcut üyelerin kazanılmış hakkı, "Premium 2×" etiketi ve simgesi onaylı ekran, `tools/kabul/ni3_denetim.mjs` V3 maddesi de bu değere
  bağlıdır. Kademeye göre ayrı çarpan (ör. 1,33/1,67/2) Bronz ve Gümüş'ün mevcut hakkını düşürür: ürün kararı gerektirir, açık madde olarak
  bildirilir. Ö2 ölçümü `k4x4` rotasında dört kademeyi ayrı gösterir; karar bu sayılarla verilebilir.
- Tam H1 politikası Keşif ve Han kullanmaz (`KESIF_ROTA=aktif`, Han hakkı 0 ile bayt eşit). Han günlük hakkı N ≠ 2 seçilirse `han.js` içindeki
  tek sayı değişir; H1 yeniden tam koşulmaz, 16 yörüngelik örneklemin ham kaydı aynı çıkarsa H1 sonucu son aday için geçerli sayılır.
- K1/K2 ölçümü `xp_r23/k1k2` ile aynı komut ve açık tohumlarla (gear/zayıf N=64 varsayılan OFF, eşit bütçe `H1_EQUAL_N=8`, bootstrap 667000003) yenilenir.
