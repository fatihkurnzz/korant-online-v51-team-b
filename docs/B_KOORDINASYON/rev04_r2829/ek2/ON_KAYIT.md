# REV04 R28/R29 — ikinci ek yetki dönemi ön kaydı (09.12.2026, Fable; yeni savaş koşulmadan yazıldı)

## Yetki (kullanıcı, 09.12.2026)
T2 FAIL sonrası entegratörün sorusu: "R28/R29 dengesi için yeni geliştirme ve ölçüm hakkı açılsın mı? … önce küçük doğrulama, sonra tam ölçüm. Tam ölçüm saatler sürer ve geçme garantisi yok." Kullanıcı yanıtı: **"Devam"**.
Bu kayıt o yanıtı şu sınırlı kapsamla uygular (kapsamı entegratör dar tutmuştur):
- En çok **2 hedefli tur** (H5, H6) ve **1 tam doğrulama** (T3). Başka tam ölçüm yok; aynı aday yeniden ölçülmez; şartlı kabul yok.
- İzinli değişiklik: yalnız `oyun-son/shared/meydan-denge.js` tablolarında yerel katsayılar — uzmanlık y, çift freni x, kurulum freni d, kurulum×rakip freni z.
- Değişmez: KS1 eşikleri, NT40 minimax seçici, eşit bütçe, `KIT_URUN=1`, kit seçici, motor, cap 0,2, ww 0, lim/xlim, güçlendirme yasağı (d, z ≤ 0 etkili),
  norm/z2 etkinleşmez, 45 aktör hamlesi, 1.024 eski kayıt, N=200, 54 seviye. Tohum/seviye/profil sonuca göre seçilmez.
- Geliştirici ölçümüdür; bağımsız holdout değildir. `independent_acceptance:false`, `p8_ready:false`.

## 1. Kök neden (yalnız T1+T2 ham kanıtı)
- T2'nin 3 ihlali (Sv35, Sv60) seçim kararsızlığıdır: ihlal hücreleri (ör. Sv60 std yaran.default × nişancı.offense %95–97,5; × bozan.offense %91) **iki ölçümde de turnuva matrisinde vardır**; görünüp görünmemesi NT40 seçicinin 0,1 puanlık farkla hangi kurulumu seçtiğine bağlıdır.
- `araclar/gizli.py`: T1/T2 seçimleri ve yarı-bölme seçimleriyle "seçilebilir" kurulumlar arasında iki ölçüm ortalaması [20,80] dışında **18 hücre, 8 seviye** (28, 34, 35, 36, 45, 60, 62, 65).
- `araclar/mc.mjs` (Monte Carlo; T1+T2 matrisleri, hücre gürültüsü altında seçici yeniden koşulur): mevcut tabloyla yeni tohumda beklenen ihlalli seviye ≈ **5,3** (T1 6, T2 3 gözlemiyle uyumlu). Yani yalnız Sv35/Sv60 düzeltmesi yetmez.
- Kaldıraç kuralı (mekanik, `araclar/coz2.py`): riskli hücrede kazanan olağan dışı kurulumsa rakibe özgü karşı-fren (z, d+z ≥ −cap); kaybeden olağan dışı kurulumsa o kurulumun genel freni (d, yalnız aşağı); ikisi de olağansa ya da frenler tavandaysa çift freni (x); uzmanlık skoru duvara yakınsa y.

## 2. Model sınırları (açık)
- İmzalar tablo çapalarından türetilir (`araclar/sig.mjs`), SIG = 0,15 kalibratör varsayımıdır; öngörü ölçüm değildir.
- Model yalnız R29'u benzetir; R28 etkisi `ek/araclar/predict.mjs` ile ayrıca denetlenir.
- En iyi adayda bile seviye başına %1–5 artık risk kalır; 54 seviyede toplam geçme olasılığı modelde %30–60 bandındadır. PASS garanti değildir.

## 3. Plan ve karar kuralları (sonuç görülmeden)
1. Aday A4 = çözücü çıktısı (yama dosyası ve SHA-256 koşudan önce commit edilir).
2. H5: A4'ün değiştirdiği seviyelerin tamamı, R28+R29, N=200, yeni açık geliştirici tohumları **R29 548006000, R28 301006000**.
3. H5'te dokunulan seviyelerde mutlak ihlal varsa: düzeltme yalnız H5 ham hücrelerinden aynı kaldıraç kuralıyla (A5); H6 tohumları **R29 548007000, R28 301007000**, yalnız A5'in değiştirdiği seviyeler.
4. T3 tohumları **R29 548008000, R28 301008000** (şimdi sabitlendi). T3 yalnız son hedefli turda dokunulan seviyelerde mutlak ihlal 0 olan adayla koşulur; aksi hâlde koşulmaz ve sonuç FAIL bildirilir.
5. T3 FAIL ise durulur; yeni hak yalnız yeni kullanıcı kararıyla.

## 4. Aday A4 (H5 koşulmadan önce donduruldu)
- Yama: `A4_yama.json`, SHA-256 `089feda5fc28bba4b17f83974a7213552255863218633d3cad173ec13fecc213`; uygulayıcı `tools/denge/rev04_yerel_yama.py` (z desteği eklendi; d, z ∈ [−0,2; 0]).
- Kapsam: 37 seviye (12–15, 17, 20, 21, 24, 25, 27, 28, 30, 32, 34–37, 39, 40, 43–50, 52, 54, 55, 59–65), 59 tablo satırı; 45 d, 48 z, 36 x, 8 y girdisi. Diğer 17 seviyenin satırları bayt düzeyinde aynı. cap 0,2 / ww 0 / lim 0,6 / xlim 0,8 değişmedi.
- Çözücü çıktısına elle eklenen R28 kenar payları (öngörücünün R28 riski gösterdiği hücreler): x Sv15 yaran–alaz std −0,023; x Sv64 alaz–boran std +0,018; x Sv55 nişancı–bozan std çözücü değeri −0,075 → −0,035 (R28 hücresini 26'ya itiyordu); y Sv35 boran +0,012; y Sv36 boran +0,010.
- Öngörü (ölçüm değil): `predict.mjs` T2 hücrelerinde R28 0 / R29 0 mutlak ihlal; `mc.mjs` (bağımsız rastgele tohum, 400 örnek) beklenen ihlalli seviye 0,62 (taban 5,3) → R29 için P(PASS) ≈ %54; R28 için risk toplamı ≈ 0,36.
- **H5 seviyeleri:** A4'ün değiştirdiği 37 seviyenin tamamı, R28 + R29 (74 koşu), yalıtılmış kopya (yalnız `shared/meydan-denge.js` farklı).

## 5. H5 sonucu ve T3 kararı (09.12.2026; T3 koşulmadan önce yazıldı)
- H5: 74/74 koşu RC=0 (37 seviye × R28+R29, N=200, tohum 548006000 / 301006000). Ham: `H5/*.json.gz`, `H5/HAM_SHA256SUMS`, `H5/degerlendirme.txt`.
- Dokunulan 37 seviyede **R28 mutlak ihlal 0, R29 mutlak ihlal 0**. T2'nin dokunulmayan 17 seviyesiyle birleşik tanı görünümü R28 PASS / R29 PASS (tanı; kabul değildir).
- §3.3 gereği A5/H6 açılmadı (H6 hakkı kullanılmadı). §3.4 gereği T3 adayı **A4**'tür; değer değişmedi.
- A4 ürüne uygulandı: yalnız `oyun-son/shared/meydan-denge.js` (59 satır); sonuç dosyası H5'te ölçülen yalıtılmış kopyayla bayt düzeyinde aynıdır (`cmp`).
  H5 kopyası Keşif/Hızlı Av birleşmesinden önce alınmıştı (shared/game, modes, state, world, coop, kesif* farklı); T3 birleşik ürün ağacında koşulur, belirleyici olan odur.
- T3 defteri: `OLCUM_DEFTERI_EK2.json` (bu yetki dönemine ait ayrı defter; ilk defterdeki T1/T2 kayıtları değişmez, KS1 tanımı ve `kabul.py` değişmez).
  Aday kimliği `rev04-T3-A4-<commit>`, tohumlar R29 548008000 / R28 301008000, `--protocol both`, 54 seviye, N=200, NT=40.
- T3 FAIL ise durulur (§3.5); A4 ürün tablosunda kalır mı kararı ham sonuca göre ayrıca kaydedilir, şartlı kabul yoktur.

## 6. T3 sonucu (09.12.2026) — **FAIL** (R29 PASS, R28 FAIL)
- Aday `rev04-T3-A4-0705a07`, manifest `4977f4c5…`, 108/108 kayıt noktası; koşu 72. noktada konteyner yeniden başlatması yüzünden kesildi ve aynı commit/tohum/defterle kayıt noktasından sürdürüldü (`kosu1.log`, `kosu.log`). Aynı aday yeniden ölçülmedi.
- **R29: PASS, mutlak ihlal 0** (T1'de 6, T2'de 3 idi).
- **R28: FAIL, 1 ihlal:** Sv36 `ilk_hamle_skor` **55,009** (bant [45; 55]; se 1,00; %95 GA [53,04; 56,98]). Aynı seviye T2'de 52,10 idi. Eşleme/uzmanlık mutlak ihlali yok.
- §3.5 gereği **duruldu**. Yeni tur açılmadı, aday değiştirilmedi, şartlı kabul yok. Yeni hak yalnız yeni kullanıcı kararıyla.
- Ürün tablosu A4 olarak kalır (gerekçe: A3 ile R29'da 3 mutlak eşleme ihlali vardı; A4 ile R29 temiz, tek artık R28 makro ölçütünde bandın 0,009 puan dışında). Bu bir kabul değildir; R28/R29 kapısı **açık** raporlanır.
- Kanıt: `T3/` (ham `*.json.gz` + `*.proof.json`, `HAM_SHA256SUMS`, `manifest.json`, `sonuc.json`, `analiz.json`, `stderr_loglari.tar.xz`), defter `OLCUM_DEFTERI_EK2.json`.

## 7. Kullanıcı kararı (09.12.2026, T3 FAIL sonrası)
Entegratörün sorusu: "R28'deki tek ihlal için yeni hedefli tur ve yeni tam doğrulama hakkı açılsın mı?" Entegratör önerisi: hayır (ihlal 0,009 puan / se 1,00;
Sv34, 35, 40 da 54,7–54,9 ile sınıra yakın; tek seviye yaması yeni tam ölçümde komşu seviyede aynı riski taşır). Kullanıcı yanıtı: **"Böyle devam et"**.
Sonuç: yeni tur açılmadı. R28/R29 kapısı **AÇIK** raporlanır (R29 PASS, R28 FAIL — Sv36 ilk hamle 55,009). Şartlı kabul yok. Sv34–40 ilk hamle avantajı
P8 bulgularıyla birlikte P9'da ele alınacak aday iştir. Ürün tablosu A4.

## Son kullanıcı kararı — 09.12.2026 (ölçüm sonrası ayrı karar kaydı)
**09.12.2026 — BAĞLAYICI SON KULLANICI KARARI:** R28 geliştirme kapısı **KAPALI — KULLANICI_KABUL_ISTISNASI**. T3 Sv36 ilk hamle skoru 55,009; üst sınır 55; sapma 0,009 puan. Ham ölçüm FAIL ve 1 ihlal olarak aynen korunur; PASS'a çevrilmez. Bu tekil istisna için yeni kalibrasyon/tur yok. R29 T3 PASS (0 ihlal) korunur. Bu karar önceki 'kapı açık' ifadelerine üstün gelir; bağımsız kabul ve gizli holdout ayrı kalır. Dördüncü P8 denetçisi Grok 4.7 Uzman'dır (Grok Build değil); geçmiş katkılar beyan edilir. Fable mevcut dalından diğer gerçek açıkları tamamlar; Bronz XP hedefi 36±1 gün, mevcut 37,31; Hızlı Av/Keşif onaylı kurallarına göre, ses manifesti, canlı Yapıt ve dağıtım performansı, NI-3/K3/K4a/K4d ve mevcut HUD/başkent teslimi dahil. Muhafız işi Fable'a verilmez; yeni kapsam/harcama/kamusal yayın yok. Ara onay yok; nihai aday, geçerli kanıtlar ve özel Yapıt teslimi gerekir.
