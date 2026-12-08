# B2 — çözülemeyen kalemlerin devri (Opus → Batu/B2 sonraki sorumlu)

Kural (görev): üç karşılaştırılabilir turda geçerli ilerleme yoksa kör tekrar yapılmaz; kalem AÇIK bırakılır ve burada devredilir.
Bu belge geliştirici kaydıdır; bağımsız kabul DEĞİLDİR. REV02 eşikleri değişmedi; gizli holdout kullanılmadı.

---

## D-1 · Sv65 eşya avantajı oranı (Nadir +7 / +5 ∈ [1,15; 1,30]) — AÇIK

**Problem.** Eşit bütçeli resmî fikstürde Sv65 baskın kişisel katkı ödemesi oranı Nadir +7 / Nadir +5 = **1,106** (resmî ölçüm
1,10616; bağımsız eşlenmiş tekrar 1,106). Bant [1,15; 1,30].

**Kök neden (ölçülmüş, `sv65/NEDENSEL_TESHIS.md`).**
1. Savunma yükseltmeleri katkısız: Sv65 baskınında oyuncu fiilen ölmüyor (15.000 savaşın 18'inde ölüm, %0,12); katkı tanımında
   M yalnız etkin savunma etkilerinin kestiği hasar (pasif DEF/CAN sayılmaz). Eşit bütçe planı yükseltme bütçesinin %15–71'ini bu
   yuvalara koyuyor; uzmanlık oranları bu payla sıralanıyor (agu %71 → 1,043; alaz %15 → 1,189).
2. Sabit taban sıkıştırması: taban 1,914, Nadir +5 ödemesinin %24–29'u (değişmez).
3. Tavanlar BAĞLAMIYOR (tavan öncesi destek en çok 0,051 / 0,15); içbükeylik kaybı ≈ %0,6 → kök neden değil.

**Denemeler.**
| # | Deneme | Sonuç |
|---|---|---|
| 1 | Tek yuva eşlenmiş nedensel ayrıştırma (8 uzmanlık × 200 eş × her yuva, aynı tohum) | Kök neden bulundu; izinli düzeltme yok |
| 2 | Tavan/içbükeylik etkisi (tavan öncesi/sonrası bileşenler) | Bağlamıyor; kapatmaz |
| 3 | Pasif savunmanın M'ye katılması (kaba üst sınır, ölçülmedi) | < 0,005 oran etkisi; kapatmaz |
| 4 | Artı tavanı kusuru (ayrı) | Düzeltildi (kuşanım reddi); orana etkisi yok (yasal yollar aşamaz) |

**Dosyalar / SHA'lar.** Teşhis commit `6d75a2f`; araç `tools/denge/sv65_tek_yuva.mjs`, `sv65_tek_yuva_ozet.py`; ham
`kanit_fable2/sv65/tek_yuva_ham_850000001.jsonl.gz` (+ `MANIFEST.sha256`), özet `tek_yuva_ozet.json`. Kaynak ağaç `000c82b`
(shared = `57b04f1`).

**Ham sonuç komutu.**
`K=200 OFF=850000001 node --experimental-default-type=module tools/denge/sv65_tek_yuva.mjs oyun-son ham.jsonl && python3 tools/denge/sv65_tek_yuva_ozet.py ham.jsonl`

**Yamalar.** Kapıyı kapatan yama YOK. Artı tavanı düzeltmesi (`shared/items.js equipPlusCap`, `shared/game.js item.equip`) ayrı ve
orana etkisiz.

**Kabul ölçütü.** Resmî fikstür ve H1 (0,30) korunarak Nadir +7 / +5 ∈ [1,15; 1,30]; yasa dışı eşya, Sv65'e özel katsayı, eşik
gevşetmesi yok.

**Sonraki yöntem (ürün/ölçüm kararı gerekir; hiçbiri uygulanmadı).**
(i) Sv65 baskınına gerçek hayatta kalma baskısı (boss içeriği) → H1 ve ekonomi yeniden ölçülür; (ii) eşya avantajı kapısının eşit
bütçe savaş paketinde ölçülmesi (ölçüm tanımı değişikliği; sonuç görüldükten sonra önerildiği kaydedilmeli); (iii) bant/H1 değişimi
(önerilmez). Karar verilmeden yeni kalibrasyon turu açılmamalı.

---

> **08.12.2026 güncel durum: `R2829_DEVIR.md`** (Ö2 kit v1 kararı, üyelik/z kusurları düzeltildi, küçük set 4 turda geçmedi → FAIL/BLOCKED).

## D-2 · R28/R29 birleşik yeniden kalibrasyon (v93 + kit v2) — DURUM: AÇIK — 3 tur + izinli 4. tur (K15 z, 07.12) BAŞARISIZ; R28 geliştirici 0/0 (T2), R29 kapanmadı. Kök neden ölçüldü: kurulum imzası 204/864 kurulumu olağandan ayırt etmiyor → fren bu kurulumlara ulaşamıyor. Ürün tablosu DEĞİŞTİRİLMEDİ

**Problem.** Aday (motor v93 + ürün kiti v2) tablo yeniden kalibre edilmeden R28 660M (54 sv × N=200): sert 107, tercih 264,
uzmanlık 57 (temel vFIN: 0 / 95 / 1). İlk hamle ölçütü düzeldi (ort. 52,21 → 50,86; >55: 1 → 0). İhlaller Sv14–17 (alaz/bozan
uzmanlığı), Sv34–53 Boran uzmanlığı (v93-A) ve Sv40–65 otacı/bozan eşleşmeleri (kit v2) üzerinde yoğun. Ham:
`kalibrasyon/r28_660M_aday/`.

**Yöntem (REV02 eşikleri değişmez).** Ölçüm tanımı ve dondurulmuş koşucular aynı; yalnız MEYDAN_UZMAN tablo satırları (uzmanlık
katsayıları + 28 eşleşme düzeltmesi, iki ekipman katmanı) aday üzerinde `SPEC=1 START=1` ile inceltilir (geliştirici tohumu 730M,
N=200; kabul/holdout tohumu kullanılmaz). Sonra aday tablo ile R28 660M tam koşu → aynı özetleyiciyle karşılaştırma = bir tur.

**Tur kaydı.**
| Tur | Tablo kaynağı | Seviyeler | R28 660M sert / tercih / uzmanlık | Durum |
|---|---|---|---|---|
| 0 | cd7997 (v92 kalibrasyonu) | 54 | 107 / 264 / 57 | ölçüldü |
| 1 | T1 = cd7997 + SPEC730 (730M, N=200; Sv14–17, 34–65) | 36 | **0 / 114 / 1** (Sv48 Boran 46,42) | ölçüldü (`kalibrasyon/tur1/`) |
| 2 | T2 = T1 + SPEC740 (740M, N=400; Sv13,14,18–21,23,42,44,45,48,57) | 12 | **0 / 112 / 0** (en dar marj +1,17) | ölçüldü (`kalibrasyon/tur2/`); **R29 650M (NT=10): sert 41 / uzmanlık 24** (eski taban 5/7) |
| 3 | T3 = T2 + MEYDAN_KURULUM s/d yeniden ölçümü (KUR=1, 750M, N=40, Sv12–65; K15 `z` satırları düşer) | 54 | R28 değişmez (uzmanlık satırları T2 ile birebir) | ölçüldü (`kalibrasyon/tur3/`); **R29 650M: sert 84 / uzmanlık 28 — T2'den KÖTÜ**; 670M koşulmadı |

**R29 650M · T2 (`kalibrasyon/tur2/ham_r29_650M/`, özet `r29_650M_ozet.txt`, `r29_ozet_650M.json.gz`).** Sert ihlal 16 seviyede
(Sv27, 40, 41, 43, 46, 50–53, 58, 60–65), uzmanlık 24 (en ağır Sv63/64 Otacı 67,0 alt profil; Bozan 36,8–41,5; Agu 57–58).
Seçilen profil ile en zayıf profil arasındaki fark 44 puana çıkıyor (Sur:offense Sv60/63). Kök: kurulum freni (MEYDAN_KURULUM s/d +
K15 z) v92 motoru + kit v1 ile ölçülmüştü; v93 + kit v2 alt/offense kurulumlarının olağana göre gücünü değiştirdi → Tur 3 yalnız
freni yeniden ölçer (uzmanlık satırları T2'de sabit, olağan kurulum frenlenmediği için R28 0/0 korunur).
Not: T2 ile 670M R29 koşulmadı (650M açıkça kaldığından; Tur 3 adayında iki taban koşulacak).

**Tur 3 sonucu ve kapanış (üç karşılaştırılabilir tur sınırı).** T3 = T2 + yeni KUR `{s,d}`; K15 `z` (kurulum × rakip freni)
satırları KUR=1 çıktısında bulunmadığı için düştü. R29 650M: 84 / 28 (T2: 41 / 24); ihlal kümeleri: ortak 38, yalnız T2 27, yalnız T3 74.
Yeni sert ihlaller ağırlıkla standard4 katmanında Nişancı/Yaran/Agu ↔ Otacı/Bozan çiftleri (Sv36–41, 56–58: ör. yaran-bozan 98–99,
nisanci-otaci 92). Yorum: KUR yalnız kurulumu OLAĞAN rakiplere karşı ortalamada eşitler (K15 kökü); çift bazlı aşırılıkları `z` taşıyordu.
`z` olmadan freni yeniden ölçmek ilerleme sağlamadı. **Üç turda R29 ilerlemedi → bu kalem burada AÇIK bırakılır** (geliştirici ölçümü;
holdout BLOCKED). `oyun-son/shared/meydan-denge.js` cd7997 olarak KALDI; Ö1/Ö2 adayı için T2 üretime ALINMADI; geliştirici kabul
testleri ve tam regresyon bu yüzden koşulmadı (başarılı aday yok).

**Tur 4 (07.12.2026, kullanıcı izinli; ayrıntı ve ham: `kalibrasyon/tur4/OKU.md`).** T2 uzmanlık + `{s,d}` korunarak yalnız K15 `z`
v93 + kit v2 kökünde Opus hattıyla (tam matris 760M + 7 artımlı tur; eşitlik denetimi 290.800 maç, 0 fark) yeniden ölçüldü: V×V sert
hücre 446 → 316–317 (tur 3'ten sonra oturdu). Doğrulanan T4_6 (`a43f8f3a…`) R29 650M'de ilk dalgada kesin ihlal verdi (Sv40 1/0, Sv46 1/1,
Sv58 3/2, Sv64 4/3; T2 aynı tohum 1/0, 1/1, 3/2, 6/3) → kapı düştü; kalan R29/670M/R28 koşuları sonucu değiştiremeyeceği için koşulmadı.
**Kök neden:** sert eşleşmelerin savaşları T2 ile 800/800 bayt aynı; `kurulumFreni` üyeliği `max(0, m[p] − m0[p])` imza çapalarına
dayanır ve tablo imzalarında 864 olağan dışı kurulumun 204'ü (Otacı:alt 47/54, Bozan:alt 48/54) olağanla birebir aynı → fren tanım
gereği 0. Tablo kalibrasyonuyla (s/d/z, hangi tur olursa olsun) kapanmaz.
**Önerilen sonraki adım (Batu kararı; uygulanmadı):** ayırt edici kurulum imzası (yetenek kümesi/stat dağılımı boyutu) — yeni motor
sürümü (v94, v93 tekrarları korunur), ardından KUR `{s,d}` + `z` + R28 + R29 tam yeniden kalibrasyon (≈10–14 sa / 4 çekirdek). cap 0,2 ve
güçlendirme yasağı korunur. Alternatifler ve gerekçeleri `kalibrasyon/tur4/OKU.md` sonunda.

**Çözülemeyenler ve önerilen sonraki adımlar (Batu kararı).**
1. **K15 `z` yeniden kalibrasyonu (4. tur önerisi):** T2'nin KUR `{s,d}` satırları korunarak (T3 değil) yalnız `z` Opus hattıyla
   (`docs/B_KOORDINASYON_ROL/opus/arac/hucre_olc.mjs` + `artimli.py`, artımlı turlar) v93 + kit v2 kökünde yeniden ölçülmeli. T2'nin
   `z`'si v92/kit v1'e ölçüldü; R29 T2 ihlallerinin çoğu (Sv50–65 Otacı/Bozan) çift bazlı. Tahmini maliyet: Opus'ta 8 artımlı tur.
2. **Ürün kararı (K15/K17'den sürüyor):** fren tavanı (cap şimdi 0,2) ya da "zayıf kurulum güçlendirilmez" kuralı; Sv63/64 Otacı:alt
   67 puan cap ile sınırlanıyor olabilir — `cap` değişikliği ürün kararıdır, bu oturumda yapılmadı.
3. **Ö3 (yalnız teşhis):** NT=10 turnuva seçimi kararsız (K17: aynı tabloda 650M 5 ↔ 670M 30); R29 0/0 kapısının ölçüm tanımı
   dondurulmuş olduğundan değiştirilmedi. Ö2 resmî R29 koşucusu kararı AÇIK.
4. Ö1/Ö2 adayı R28'i T2 ile 0/0'a getirdi; Ö1'in ilk hamle düzeltmesi (ort. 50,86, >55 yok) korunmak isteniyorsa yukarıdaki 1–2
   kapanmadan aday üretime alınamaz.

**Ayrıştırma (TAMAM, `kalibrasyon/r28_660M_ayrisim/`).** v92k2 (yalnız Ö2): 103 / 241 / 40 → sert ihlallerin 103/107'si kit v2'den; v93 Boran/Alaz uzmanlığı ve ilk hamle düzeltmesi.

**Devam komutları (kaldığı yerden; yarım seviye yeniden koşulur).**
```
P=<koşu kökü>   # checkpoint: kalibrasyon/checkpoint/ altındaki .gz'leri P'ye açın (gunzip), kok/ dizinleri aynı komutla yeniden kurulur
python3 tools/denge/b2_spec.py $P/spec730 --kaynak oyun-son --seviye 64,63,…,34,17,16,15,14 --off 730000000 --n 200 --jobs 3
python3 tools/denge/b2_tarama.py $P/r28_660 --tur r28 --seviye 12-65 --off 660000000 --jobs 1 --varyant "v92k2=ENGINE_V=92"
# tablo: cp oyun-son/shared/meydan-denge.js T1.js && python3 -I tools/denge/uzman_satir_yaz.py $P/spec730/L65.json T1.js $P/spec730/L*.json
python3 tools/denge/b2_tarama.py $P/t1 --tur r28 --seviye 12-65 --off 660000000 --jobs 4 --varyant "t1=TABLO=$PWD/T1.js"
python3 tools/denge/r28_karsilastir.py $P/t1
```
# Tur 3: kurulum freni (kaynak = T2 kökü; b2_tarama ile kurulur: kok_t2/oyun-son)
python3 tools/denge/b2_spec.py $P/tur3/kur750 --kip kur --kaynak $P/r29t2/kok_t2/oyun-son --seviye 12-65 --off 750000000 --n 40 --jobs 4
# T3: cp T2.js T3.js && python3 -I tools/denge/kurulum_satir_yaz.py T3.js $P/tur3/kur750/L*.json
python3 tools/denge/b2_tarama.py $P/r29t3 --tur r29 --seviye 12-65 --off 650000000 --nt 10 --jobs 4 --varyant "t3=TABLO=$PWD/T3.js"   # sonra 670M (ayrı dizin)
Not: spec730 kökü (`kok/oyun-son/shared`) `tamam.json kok_shared` SHA'larıyla denetlenir; başka ağaçla RET verir.
