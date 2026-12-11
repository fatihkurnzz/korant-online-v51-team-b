# B03 ikinci adım — R23 (R21 × 0,93) tam H1 16×64 + K1/K2 (10.12.2026; açık geliştirici ölçümü, kabul kanıtı DEĞİL)

Ön kayıt: `../xp_r22/ON_KAYIT_2.md` (R22 tam sonucu okunduktan sonra, R23 hesaplanmadan ve ölçülmeden yazıldı; commit `f2c99f5`).
Gizli holdout yok; `independent_acceptance`/`p8_ready` false; eşik/örneklem/tohum/tanım değişmedi.

## Seçim (yeni ölçüm koşmadan)
Kural: `tahmin_k(f) = tam_R22_k + e_k·(f − 0,95)`, `e_k` küçük küme merdiveninin (f 0,90…0,95) en küçük kareler eğimi (32,1 / 27,5 / 31,8 / 20,0).
En büyük tahmini sapma: 0,94 → 0,82; **0,93 → 0,54**; 0,92 → 0,59; 0,91 → 0,91; 0,90 → 1,23 ⇒ **f = 0,93**. Tahmin 39,83 / 36,54 / 31,72 / 27,94.
Ürün: `c85e364` (`XP_CURVE_R23`, etiket `p35-r23`, göç `p35-r22`/`p35-r21`/… → `p35-r23`, XP kural/göç testleri PASS).

## Tam H1 (`tam/`; aday `c85e364091d7…`, temiz klon, `--jobs 4`, 18:58:07 → 20:29:31 UTC; 1.024 yörünge, hata 0, altyapı geçerli)
| Ölçü | Eşik | R22 (`c05e7b4`) | **R23 (`c85e364`)** | Durum |
|---|---|---:|---:|---|
| Kapı 1 ortalama | — | 0,299122 | 0,298747 | — |
| Kapı 1 %95 GA | ⊂ [0,285; 0,315] | [0,296043; 0,302201] | **[0,296117; 0,301377]** | GEÇTİ |
| Kademe 0 (Normal) | 40 ±1 | 40,4766 | **39,6250** | GEÇTİ (256/256) |
| Kademe 1 (Bronz) | 36 ±1 | 37,0938 (KALDI) | **36,4219** | GEÇTİ (256/256) |
| Kademe 2 (Gümüş) | 32 ±1 | 32,3594 | **31,6406** | GEÇTİ (256/256) |
| Kademe 3 (Platin) | 28 ±1 | 28,3359 | **27,7656** | GEÇTİ (256/256) |
Koşucu hükmü (`tam/durum.json`): Kapı 1 GEÇTİ, XP GEÇTİ. Gerçekleşen değerler tahmine 0,08–0,21 gün yakın.
Eşli fark R22 → R23 (`tam/karsilastirma.json`): first65 −4…+2 gün (350 aynı); kişisel Köz birikimi ortalama −0,00038.
En dar pay: kademe 1 üst sınıra 0,58 gün; kademe 0 alt sınıra 0,63 gün.

## K1/K2 (`k1k2/`)
Savaş ölçüleri sabit seviyede kurulur, XP eğrisinden bağımsızdır; `c05e7b4` klonunda koşuldu. `c05e7b4..c85e364` arasında `oyun-son/shared`
farkı yalnız `content.js` XP dizileri/etiketi ve `state.js` göç tablosu (kaynak karşılaştırmasıyla doğrulandı) → R23 adayında da geçerlidir.
| Ölçü | Eşik | Sonuç | Durum |
|---|---|---|---|
| K1 Sv30 (+7/+5) | GA ⊂ [1,15; 1,30] | 1,1622 [1,1526; 1,1715] | GEÇTİ |
| K1 Sv50 | GA ⊂ [1,15; 1,30] | 1,1735 [1,1639; 1,1833] | GEÇTİ |
| K1 Sv65 | GA ⊂ [1,08; 1,30] | 1,1009 [1,0921; 1,1093] | GEÇTİ |
| K2 eşit bütçe oranı | ≤ 1,50 (genel + seviye/katman) | genel 1,184; en yüksek 1,496 (Sv50 standart); gear rol 1,103 | GEÇTİ |
| K4b/K4c | tek vuruşla ölüm 0 | 0; en büyük tek vuruş 0,278 × azami can | GEÇTİ |
Notlar: Sv65 satırları `enrageTurn = 36` taşır (Dünya Baskını Kül Öfkesi, `4d94a0c` ile eklendi). Depodaki `s1_ozet.py` tüm satırlarda
`enrageTurn == E` bekler; bu yüzden özet, yalnız bu kontrolü Sv65 için 36 kabul eden kopyayla çıkarıldı (`k1k2/s1_ozet_kul.py`, fark `s1_ozet_kul.diff`).
Hesap yöntemi değişmedi. Bootstrap tohumu 667000003 (bu belgeyle yandı). Sv30/50 sonuçları önceki ölçümle aynı; Sv65 Kül Öfkesi ile 1,1000 → 1,1009.

## Ekonomi defteri (`defter/`; aday `c85e364`, 22:57 → 23:23 UTC, konteyner yeniden başladıktan sonra kaldığı yerden)
`b2_h1_ledger_run.py --prepare-humans` + `--jobs 4` + `b2_h1_ledger_ozet.py`: tüm rotalar rc=0; `complete = true`, **`gate3 = true`**,
`normal_route.gate = true` (16/16 normal oyuncu Köz'ü Akın'dan, Köz harcamadan önce aldı; 65. günde 8/16 elinde tutuyor);
`zero_received`: 18 senaryo/ufuk hücresinin hiçbirinde sıfır Köz alan oyuncu yok. Ham `defter/ham.tar.gz`, SHA `defter/SHA256SUMS`.

## Keşif XP payı (`kesif/`; aday `c85e364`, `KESIF.xpShare = 0,03`, 640/640 koşu, hata 0)
Ölçüt `../../kalan/kesif_pay/ON_KAYIT_2.md` Ö3' (k15x16, k1x4, k4x4 × dört kademe; H1 + Δ ∈ hedef ±1), H1 tabanı = R23 tam H1 (`tam/analiz.json`).
Geçerlilik: G2 `aktif` first65 = H1 ham kaydı 128/128 aynı; G3 hata yok → **geçerli**.
| Rota | Kademe 0 | Kademe 1 | Kademe 2 | Kademe 3 |
|---|---:|---:|---:|---:|
| k15x16 | 39,31 | 35,86 | 31,08 | 27,58 |
| k1x4 | 39,56 | 36,11 | 31,20 | 27,64 |
| k4x4 | 39,19 | 35,48 | **30,64** (Δ −1,00; alt sınır 31) | 27,20 |
| k15s (bilgi) | 37,88 | 33,80 | 29,64 | 26,39 |
**Ö3': KALDI — 11/12** (yalnız k4x4 kademe 2, 0,36 gün). Neden: R23 kademe 2 tabanını 32,11 → 31,64'e indirdi; aynı xpShare ile izin verilen kısalma
1,11 → 0,64 güne düştü. Hüküm ön kayıt adım 5–6'ya göre `ON_KAYIT_3.md` ile sürüyor (ölçümden önce yazıldı).

## Keşif ayar turu 1 (`kesif002/`; ürün `4d78a06`, `xpShare = 0,02`, 640/640 koşu, hata 0, 23:29 → 00:11 UTC)
Ön kayıt `ON_KAYIT_3.md` (ölçümden önce). Geçerlilik: G2 128/128 aynı, G3 hata yok → geçerli. Ö1 statik (`kesif002/statik.json`) geçti.
| Rota | Kademe 0 | Kademe 1 | Kademe 2 | Kademe 3 |
|---|---:|---:|---:|---:|
| k15x16 | 39,44 | 35,98 | 31,20 | 27,70 |
| k1x4 | 39,50 | 36,11 | 31,27 | 27,70 |
| k4x4 | 39,31 | 35,55 | **30,95** (Δ −0,69; tahmin 30,97) | 27,52 |
| k15s (bilgi) | 38,62 | 34,73 | 30,33 | 26,77 |
**Ö3': KALDI — 11/12** (k4x4 kademe 2, sınırın 0,05 gün altında; 0,03'teki 0,36 günlük açık daraldı). Ön kayıt adım 6 gereği 0,02'nin altına
inilmez, ikinci tur kullanılmaz; ürün 0,02'de kalır. Ölçü yorumu: kademe 2'nin keşifsiz tabanı 31,64 gün olduğundan alt sınıra 0,64 günlük pay
kalıyor; günde dört 4 saatlik keşfi düzenli yapan Gümüş oyuncu bu payı ortalamada 0,69 gün aşıyor.
**Öneri (uygulanmadı, kullanıcı/entegratör kararı):** (a) "keşif XP vermez, yalnız akçe" (`xpShare = 0`): Δ = 0 → 12/12 bant içinde
(aktif rota = H1); ya da (b) 0,02'de kalıp k4x4 kademe 2'deki 0,05 günlük aşımı kabul etmek. Akçe payı (k15x16 en çok %11,0) %25 uyarı eşiğinin altında.

## Karar
Kullanıcı kararı 11.12.2026: "Kesif xp versin ama az versin" → `KESIF.xpShare = 0,02` korunur (ön kayıt alt sınırı; en yüksek oran 15 dk Premium = aynı sürede etkin oyun XP'sinin %6,4'ü, 4 sa Normal %2'si); k4x4 kademe 2'deki 0,05 günlük aşım kabul edildi. Keşif yalnız akçe seçeneği uygulanmadı.

## Açık
Bağımsız kabul / holdout kapsam dışı.
