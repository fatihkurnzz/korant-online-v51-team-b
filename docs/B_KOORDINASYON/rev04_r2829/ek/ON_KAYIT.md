# REV04 R28/R29 — ek yetki dönemi ön kaydı (08.12.2026, Opus; sonuç görülmeden yazıldı)

## Yetki (kullanıcı, 08.12.2026)
- En çok **2 ek hedefli geliştirme turu** (H3, H4). Kullanılmamış **T2 tam doğrulama hakkı** korunur; ek tam doğrulama yok.
- İzin: kanıtlanmış kit seçimi / denge tablosu etkileşimi kusurlarının giderilmesi ve **6 R29 mutlak ihlalini çözmek için gerekli sınırlı katsayı düzenlemesi**.
- Değişmez: kabul eşikleri (KS1), R28 dengesi, 8 uzmanlığın rolleri, yasal güçlü kurulumlar, eşit ekonomik bütçe, NT40 minimax seçici,
  REV04 kabul ölçütleri, cap 0,2, ww 0, güçlendirme yasağı, norm/z2 otomatik etkinleşmez, 45 aktör hamlesi, 1.024 eski kayıt.
  Tohum ya da profil sonuçlara göre seçilmez. Kit v3 yöntemi tekrarlanmaz.

## 1. Kök neden (yalnız mevcut ham kanıt; yeni savaş koşulmadan)
Kaynak: T1 ham (`../kanit/T1/ham/`, 108 dosya; R29 dosyalarında NT40 turnuva matrisleri `turnuvalar` alanında tam).

| R29 ihlali | Kurulum hücresi (T1, NT40 seçim) | R28 karşılığı (T1) | Kaldıraç |
|---|---|---|---|
| Sv17 otacı–alaz std 80,9 | otacı `alt` × alaz `alt` | 51,0 | eşleşme freni x (std) ↓ |
| Sv34 Boran 42,1 | Boran `default` her iki katmanda | 46,6 (çukur) | Boran y ↑ |
| Sv43 ağu–nişancı std 80,75 | ağu `alt` × nişancı `offense` | 52,1 | x (std) ↓ |
| Sv64 sur–boran std 81,75 | sur `default` × boran `offense` | 69,5 | x (std) ↓ |
| Sv65 nişancı 41,9 | std 37,9 / nadir 45,9 (yakın dövüş ve bozan karşısında) | 46,8 | nişancı y ↑ |
| Sv65 otacı–alaz std 0,5 | otacı `alt` × alaz `alt` (alt satır: 1,2 / 1,2 / 5,0 tüm alaz kurulumlarına) | 72,2 (otacı ürün `offense`) | otacı `alt` kurulum freni d |

**Kit × tablo etkileşimi (birlikte değerlendirme).** Sv65 ihlali R29 koşucusunun `alt` profilinin satır içi v1 kontrol kitinden gelir
(Sv54–65 otacı: 5 düz şifa, 0 saldırı). Bu kit dondurulmuş R29 tanımının yasal kurulum uzayıdır; ürün kit seçicisi (`kitsecici.js`)
yalnız `default` profili ve R28'i belirler. Dolayısıyla:
- Önceki H2'deki kit v3 değişikliği Sv65 hücresine **hiç ulaşmadı** (A/B'de Sv61–65 R29 birebir aynı: 1,25 / 1,25); yalnız ürün
  `default` otacısını Sv54–60'ta değiştirip tabloyla çakıştı (2 → 11). Kit seçici değişikliği 6 ihlalin hiçbirini doğrudan çözmez.
- Bu kurulum ölü değildir: Sv65 std'de yakın dövüşçülere 73–85 alır (Ö2 kaydı da Sv63/64'te ~25 puan güçlü bulmuştu); tek sert
  karşıtı alazdır. Kurulum yasal ve korunur; kit değiştirilmez (`KIT_URUN = 1` kalır).
- Kurulum freninin tanımlı anlamı: aynı uzmanlığın başka kurulumu olağan rakiplere olağan kurulumdan çok kazanıyorsa frenlenir.
  T1 Sv65 std: otacı `alt` olağan rakiplere ort. 50,2, olağan otacı 47,5 → fren tanım gereği eksik (mevcut d = −0,022).
  Freni −0,08'e çekmek (cap 0,2 içinde, yalnız aşağı) seçiciyi otacı `default`'a götürür; R28 otacısı (`offense` imzası = olağan)
  etkilenmez. Alaz `alt`'ın freni zaten cap'te (−0,2) olduğundan karşı taraftan çözüm yoktur; otacı–alaz x artışı R28'i (72,2) bozar.

## 2. Aday A2 (yama `A2_yama.json`, SHA-256 `4eea000e…`; araç `tools/denge/rev04_yerel_yama.py`)
Yalnız 15 seviyenin satırları değişir (14 `MEYDAN_UZMAN` + Sv65 için 1 `MEYDAN_UZMAN` ve 1 `MEYDAN_KURULUM` satırı); diğer 39 seviyenin satırları bayt düzeyinde aynıdır (o seviyelerde davranış T1 adayıyla birebir).
- Ana düzeltmeler (6 ihlal): x Sv17 otacı–alaz std −0,06 · x Sv43 ağu–nişancı std −0,06 · x Sv64 sur–boran std −0,065 ·
  y Sv34 boran +0,04 · y Sv65 nişancı +0,025 (+ alaz +0,012, R28 alaz 45,5 birincil kenarını korumak için) · d Sv65 otacı `alt` std −0,08.
- Kenar payı (aynı kural, mekanik): T1'de mutlak duvara yakın ve yeni tohumla duvarı aşma olasılığı > %3 olan hücre/uzmanlıklar
  (gürültü: T1↔H2-v1 farkından hücre σ≈2,7, uzmanlık σ≈1,0–1,35) — Sv32 ağu–nişancı std −0,04; Sv37 boran +0,03; Sv50 boran +0,03 (R28 44,3);
  Sv20 ağu −0,01; Sv61 boran +0,01; küçük x: Sv22, 28, 36 (2), 39, 43 (2), 63, 65 (3) ±0,005…0,03.
- Öngörücü (`araclar/predict.mjs`: motorun `duelMultSpec`'i ile kurulum çifti başına ln üstünlük farkı → T1 hücrelerinde probit
  kaydırma, SIG = 0,15 = kalibratör varsayımı; NT40 seçici öngörülen matriste yeniden koşulur): R28 0, R29 0 ihlal; yeni tohumda beklenen
  ihlal ≈ 0,45 (taban T1 adayı için aynı model ≈ 8,3).

## 3. H3 — hedefli tur 1 (bu kayıttan sonra koşulur)
- Aday A2, izole kopya (`oyun-son` yalnız `shared/meydan-denge.js` farklı). Seviyeler (A2'nin değiştirdiği 15 seviyenin tamamı): 17, 20, 22, 28, 32, 34, 36, 37, 39, 43, 50, 61, 63, 64, 65.
- Koşucular ve ortam kabul.py ile aynı (`env -i PATH LC_ALL=C.UTF-8 TZ=UTC DENGE_KABUL=1`; R29 `OLCUM=1 NT=40`), **N=200**.
- Tohumlar (yeni, açık geliştirici, 547,8–548,4M temiz penceresi içinde, tam1/tam2/H1/H2 aralıklarından ayrık): **R29 548004000, R28 301004000**.
- Değerlendirme: resmî `r28_ozet.evaluate_ks1` (seviye düzeyi) + öngörü–ölçüm karşılaştırması (SIG yeniden kestirimi).

## 4. Karar kuralları (sonuç görülmeden)
1. H3'te dokunulan seviyelerde mutlak ihlal 0 ve R28 0 ise ve öngörü–ölçüm tutarlıysa A2 T2 adayıdır; H4 yalnız H3'ün gösterdiği yeni
   risk için kullanılır (gerekmezse kullanılmaz).
2. H3'te ihlal varsa: düzeltme yalnız H3 ham hücrelerinden ve yeniden kestirilen duyarlılıktan, aynı yerel kaldıraçlarla hesaplanır (A3);
   H4 yeni tohumla (R29 548005000, R28 301005000, N=200) A3'ün değiştirdiği seviyelerde ölçülür.
3. T2 (R28 301001000, R29 548001000; ayrılmış, değişmez) yalnız son hedefli turda dokunulan seviyelerde mutlak ihlal 0 olan adayla
   koşulur. Aksi hâlde T2 koşulmaz ve sonuç FAIL olarak bildirilir.
4. Tohum, seviye ya da profil sonuca göre değiştirilmez; aynı adayın yeniden ölçümü yapılmaz.
