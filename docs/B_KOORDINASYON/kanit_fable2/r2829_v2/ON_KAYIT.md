# R28/R29 yeni dönem (07.12.2026, Opus) — ÖN KAYIT (sonuç görülmeden yazıldı)

Yetki: kullanıcı mesajı 07.12.2026; bağlayıcı yönetim kaydı `team-b/integration @ 003f0b8` (`BATU_SON_DEVIR_HAZIRLIK.md` §11.2, §11.4, §14).
Başlangıç: bu dal `859ef66`. Ölçüm tanımı, dondurulmuş R29 koşucusu (`meydan_kalibre.mjs` `82376710…`), R28 koşucusu, alt/offense
tanımları, NT=10, NI-2(a), 54×200, 45 aktör hamlesi, cap 0,2, ww=0, güçlendirme yasağı, 1.024 replay DEĞİŞMEZ.

## 0. Statik teşhis (bu kayıttan önce yapıldı; savaş sonucu içermez)
`tools/denge/imza_tani.py` (dondurulmuş koşucunun `build`'i, kaynak değiştirilmeden): 54 sv × 8 uzm × {alt, offense} × 2 katman = 1.728
kurulum, OFF 640M, m=0. Ham: `imza_kitv1_54sv.json.gz`, `imza_kitv2_54sv.json.gz`, sayım `imza_sayim.txt`.
- **Kit v1 (ürün):** imzası olağanla aynı olan her kurulum olağanla **birebir aynı kurulum** (408); "imza eşit / kit farklı" = **0**.
- **Kit v2 (ürün, mevcut):** "imza eşit / kit farklı" = **138** (bozan:alt 60, otaci:alt 48, otaci:offense 16, bozan:offense 14; Sv12–46, 61–65).
  Bu kurulumlar `kurulumFreni` için tanım gereği görünmez (D-2 kök nedeninin kaynak düzeyinde doğrulanması): ürün botu (resmî `default`)
  v2 kiti alırken koşucunun `alt`/`offense`'i satır içi v1 kitinde kalıyor; `c` payı eşit olduğu için imza ayırt etmiyor.

## 1. Küçük önceden kayıtlı set
Seviyeler: risk Sv40, 46, 58, 63, 64 (§11.2) + temsilî olağan kontroller Sv12, 30, 50, 65 (R29 referans seviyeleri) = 9 seviye.
Tohumlar (yeni, açık geliştirici; daha önce kullanılmadı): **R29 680M ve 690M** (NT=10, N=200), **R28 680M** (N=200).
650M/670M (R29) ve 660M (R28) tam kabul koşusuna ayrılır; küçük sette ve ayarlamada KULLANILMAZ.

## 2. Varyantlar (nedensel ayrıştırma; hepsi motor v93)
- **A** kit v2 + T4_6 (`a43f8f3a…`; mevcut en iyi aday, referans)
- **B** kit v1 + T4_6 (yalnız kit sürümü farkı → Ö2 etkisi)
- **C** kit v1 + ürün tablosu cd7997 (B2 öncesi tablo; v93 Ö1/Boran etkisi ayrı görünür)

## 3. Başarı ölçütü (küçük set kapısı)
Bir varyant küçük seti GEÇER ⇔ 9 seviyenin hepsinde, iki R29 tohumunda ve R28 680M'de resmî özetleyiciyle (`test/denge/r28_ozet.py`,
`R28_HEDEFLERI.json`) sert 0, uzmanlık 0, ilk hamle [45,55], beraberlik ≤ 15.
- Hiçbir varyant geçmezse: en az ihlalli varyant kök alınır; yalnız küçük sette (yeni tohum 770M) mini kalibrasyon + gerekiyorsa
  mekanik düzeltme yapılır ve **yeni** tohumlarla (R29 700M/710M, R28 700M) aynı ölçütle yeniden sınanır. Aynı yöntemle üç karşılaştırılabilir
  turda ilerleme yoksa yöntem bırakılır (kör tekrar yok), FAIL/BLOCKED kaydı.
- Küçük set geçmeden tam kalibrasyon yok. Geçerse ek onay beklemeden: ürün kit sürümü/parmak izi dondurulur → tam KUR/z/spec
  kalibrasyonu (geliştirici tohumları ≥770M) → R28 660M + R29 650M + 670M (54×200) → Ö3 teşhisi → regresyon/1.024 replay.
- Kit v1'e dönüş seçilirse bu ürün semantiği değişimidir (etkin girdi); v2'nin ürün kusuru (ölü yuva) ayrıca ele alınır ve gizlenmez.

## 4. Sonuç kaydı — küçük set tur 0 ve mini tur 1 (sonuçlar, ölçütü değiştirmez)
- Tur 0 (680M/690M): A 14/13·12/9·0/0, B 37/17·37/13·33/14, C 3/7·1/3·0/4 (R29 680·R29 690·R28 680; sert/uzmanlık) → GEÇEN YOK.
  Kararı: `o2/O2_OLCUM.md` (ürün kiti v1, `KIT_URUN=1` uygulandı).
- Mini tur 1: C kökünde yalnız uzmanlık satırları SPEC=1 START=1, 770M, N=200, 9 seviye → TC1 (`mini1/TC1_meydan-denge.js`).
  Sınama 700M/710M (R29), 700M (R28): **R29 3/5 · 2/1, R28 0/0** → GEÇMEDİ. Kalan: Alaz:alt Sv63–65 (seçili; olağandan ~+10),
  Bozan–Alaz 20–23, Ağu–Alaz 12,5; Ağu Sv40 57,1; Yaran Sv65 46,67. Ham `mini1/`.

## 5. Mini tur 2 — ön kayıt (tur 1 sonucundan sonra, tur 2 sonucu görülmeden)
TC1 kökünde (kit v1) kurulum freninin v93 + kit v1 için yeniden ölçümü: (a) KUR=1 `{s,d}` 9 seviye, 780M, N=40 → (b) tam matris
(R29 koşucusu OLCUM=1 NT=25 N=1) 790M → (c) Opus K15 yöntem 2 `z` artımlı turları (`b2_z_turlari.py`, araçlar değişmeden, 790M, en çok 6 tur,
iki tur ilerleme yoksa dur). Uzmanlık satırları TC1 ile aynı. cap 0,2, ww 0, güçlendirme yasağı değişmez.
Sınama tohumları (yeni): **R29 715M ve 725M, R28 715M**; ölçüt §3 ile aynı.

## 6. Sonuç kaydı — mini tur 2
KUR 780M → TC2a; tam matris 790M (NT=25 N=1); z turları 1–6 (V×V sert 66→39→23→19→19→18; son 17; eşitlik denetimi tüm turlarda 0 fark);
TC2 = tur 6 tablosu. Sınama: **R29 715M 3/3, 725M 1/1, R28 715M 0/0** → GEÇMEDİ (ilerleme var: tur 1 3/5·2/1).
Kalıcı ihlal Sv63 Bozan–Alaz 20,2 (iki tohum) → teşhis `D2_UYELIK.md` (üyelik seyreltmesi; tavan bağlamıyor). 715M Sv46 Ağu/Nişancı
yalnız tek tohumda. Ham `mini2/`.

## 7. Mini tur 3 — ön kayıt (tur 3 sonucu görülmeden)
Kod: `kurulumFreniNorm` (`norm: 1`). Kök: TC1 verisi + yeni kod + norm:1 (`tablo_aktar.py`). (a) KUR 800M N=40 → (b) tam matris 805M →
(c) z turları 805M (en çok 6) → TC3. Sınama tohumları (yeni): **R29 735M ve 745M, R28 735M**; ölçüt §3. Başarı → tam kalibrasyon.

## 8. Sonuç kaydı — mini tur 3 (ara kod e47e625: z terimi min(0,d)+min(0,z) ayrı kırpılıyordu)
KUR 800M; matris 805M; z turları V×V sert 85→25→22→20→21→20 (son 22). Sınama: **R29 735M 3/2, 745M 5/3, R28 735M 0/0** → GEÇMEDİ,
mini tur 2'ye göre ilerleme YOK. Sv63 Alaz kapandı; yeni: Sv58 Yaran:alt–Bozan 2,0 (745M). Kök neden (ölçüldü, `mini3/`):
(1) z rakip UZMANLIĞINA göre: Yaran:alt Bozan:offense'e karşı yüksek olduğundan tüm Bozan'a karşı −0,118 frenlendi; normalize üyelikle tam
uygulandı ve bıçak sırtı çift Yaran:alt–Bozan:default 54 → 0 (matris turları 1–6). Aynı z ile iki koşul sağlanamaz (yapısal çakışma).
(2) Motor `Math.min(0, z)` ile pozitif z'yi (cift_fren2 geri alması) baştan beri yok sayıyordu (eski formülde de) → geri alma hiç işlememiş.
(3) V×V sert 35 hücre sınıfı (`mini3/sert_hucre_sinif.txt`, N=1 matris, gürültülü): 15 z2 ile frenlenebilir, 8 zayıf taraf bizim frenimizle
ezilmiş (geri alınabilir), 12 kural gereği yapısal (güçlü taraf olağan, zayıf taraf frensiz olağan dışı; birkaçı R28'de geçen olağan×olağan =
matris gürültüsü). Ayrıca birkaç hücrede net fren tavanda (−0,2) iken skor hâlâ 78–82 (cap yeterliliği teşhisi: yetmeyen hücreler var).

## 9. Mini tur 4 — ön kayıt (tur 4 sonucu görülmeden)
Kod: `kurulumFreniNorm` son anlam — profil başına net min(0, d + z|z2) (pozitif düzeltme yalnız d'yi geri alır), z2 = rakip KURULUM
sınıfına (en yakın çapa) göre düzeltme; birim testleri `test/birim/fren_norm.mjs`. Kök: TC1 verisi + yeni kod + norm:1, küçük sette eski z
satırları silinir (`z_sil.py`; seyreltilmiş dönemde ölçülmüştü). (a) KUR 810M N=40 → (b) matris 815M → (c) `cift_fren3.py` (z2, hücre başına,
araç kuralları aynı) turları 815M (en çok 6) → TC4. Sınama tohumları (yeni): **R29 755M ve 765M, R28 755M**; ölçüt §3.
Bu, z yönteminin son biçimidir: TC4 küçük seti geçmezse ve kalan ihlaller yapısal sınıftaysa yöntem bırakılır, kapı BLOCKED (ürün kararı) kaydı.

## 10. Sonuç kaydı — mini tur 4 ve KAPANIŞ (ön kayıt kuralıyla)
KUR 810M; matris 815M; z2 turları V×V sert 87→32→29→23→28→28. Sınama: **R29 755M 3/4, 765M 0/1, R28 755M 0/0** → GEÇMEDİ.
Sv46–65 iki tohumda temiz; kalanlar Sv12 Alaz 44,9 (iki tohum), Sv30/40 Ağu 57,9/59,8 + Ağu–Nişancı 87, Nişancı–Bozan 78,8, Nişancı–Otacı 78,2, Boran 44,7.
Tur toplamları (iki R29 tohumu, sert+uzmanlık): mini 1 = 11, mini 2 = 8, mini 3 = 13, mini 4 = 8 → **üç karşılaştırılabilir turda ilerleme yok**
(§3 kuralı) → tablo/fren kalibrasyon yöntemi BIRAKILDI; küçük set geçmediği için **tam kalibrasyon yapılmadı** (§11.4). Kapı: **FAIL (geliştirici)**,
nihai R28/R29 kabulü BLOCKED. Kalan ihlal sınıfları ve gereken ürün kararları: `../R2829_DEVIR.md`.
