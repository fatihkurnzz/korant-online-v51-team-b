# B2-01 (Opus) · Kök neden bulguları

Taban: `team-b/integration` `22b8db8546becc6d4d3f4bd49bd1dcd4f718beba` (oyun kaynağı `6854423` ile aynı), motor v91.
Başlangıç kanıtı: `d2c80dd` (320 ihlal). B0 yeniden koşulmadı. Bütün ölçümler geliştirici kalibrasyon tohumlarıyla
(310000000–329999999); B0 ölçüm tabanları (982000000 / 987000000) ve GPT/Dot holdout'u kullanılmadı.
Araçlar: `arac/ayristir.mjs` (taraf başına plan/stat/kit), `arac/yama_olcum.mjs` (yalnız süreç içi karşı-olgusal yama),
`arac/turnuva_ozet.py`, `arac/ilk_hamle.py`, `arac/uzman_skor.py`, `arac/kur_ozet.py`; mevcut koşucu `test/denge/r28_actual.mjs`
ve `tools/denge/meydan_kalibre.mjs` (Codex sahipliğinde; yalnız çalıştırıldı, değiştirilmedi).

## K1 · R29 ihlallerinin ana kaynağı kurulum baskınlığı; kurulum freni Sv12–59'da boş
- `meydan-denge.js` `MEYDAN_KURULUM.K` yalnız Sv60–65 satırlarını içeriyor. Kaynak yorumu: "Tablo boş: ana oturum KUR=1 ile 54
  seviyede üretir" — üretim hiç tamamlanmamış.
- B0 R29 özetinde (d2c80dd `r29_ozet.txt`) seçili profil ile en zayıf profil arasındaki fark tipik olarak 20–45 puan.
- Turnuva yeniden üretimi (TURNUVA=1, N=10, OFF 312000000; Sv20/30/40/57): Sv57'de Nişancı-offense–Otacı %90, Sv40'ta
  Nişancı-offense–Büyübozan-alt %82,5 (B0 ile tutarlı).
- Ayrıştırma (Sv57, Nişancı → olağan Otacı, N=25×2 katman×4 taraf/halk = 200 savaş/hücre):
  olağan %60 · yalnız offense STAT (%90 DEX) %87 · yalnız offense EŞYA PLANI %81 · yalnız hasar KİTİ %40 · plan+stat %92.
  Sürücü stat dağılımı (v91'den beri yay vuruşu yalnız saldırıyla doğrusal); yetenek düzeni etkisiz/olumsuz.
- Fren etkisi (Sv60, aynı hücre): FREN=0 → Nişancı-offense %85; kaynaktaki fren → %51; olağan Nişancı %44 her iki durumda aynı.
  Sonuç: mevcut fren tasarımı Nişancı-offense baskınlığını doğrudan gideriyor, olağan kurulumu (R28) değiştirmiyor.

## K2 · İlk hamle: son karşılık kuralı ikinci oynayana fazla avantaj veriyor (sistematik, ~2–5 puan)
- B0: R28 ilk hamle ortalaması %48,6 (min 45,86), R29 %47,6 (min 44,09 = Sv26 ihlali). Seviye başına 44.800 savaş → SE ≈ 0,24.
- Sv26 (N=25, 5.600 savaş): kural açık %44,7; kural kapalı (yalnız ölçüm) %68,2.
- Sonuç yolları (Sv26): son karşılık 3.818 kez; karşılık ilk oynayanı 2.152 kez düşürdü, aşırı hasar kıyasını ikinci oynayan
  1.312'ye 836 kazandı; karşılık 1.666 kez öldüremedi. Neden: son karşılıktaki akıllı oto (v≥55 resolveLastStandEnd
  benzetimi) son hamle olduğunu bilerek kıyası kazanmaya oynuyor; ilk oynayanın öldürücü vuruşu sıradan seçim.
- Göreli aşırı hasar (aşırı hasar / azami can): %45,0 — etkisiz.
- "Son raunt öncesi can oranı" eşitlik bozucusu: Sv26 %49,0, Sv50 %47,9 (ilk hamle düzelir) AMA uzmanlık skorları kayar
  (Sv26: Sur −5,6, Alaz −5,2, Ağu +5,4, Nişancı +6,3; Sv50 sert ihlal 1 → 3). → **REDDEDİLDİ (B2-A1)**, bkz. BASARISIZ_ADAYLAR.md.

## K3 · Ağu "alt" kurulumu = jamadar (eşya istatistiği; Codex B2-02 alanı)
- Sv12–19 nadir katmanda Ağu-alt olağana göre +10…+17 puan; fren bunu YAKALAMIYOR (imza q/c olağanla aynı; silah imzası ww=0,
  Rehber'de "Silah türü bu hesaba girmez" diye oyuncuya yazılı).
- Ayrıştırma (Sv15 nadir, N=40): stat ve kit değişince skor değişmiyor; yalnız eşya planı (sağ el `w:jamadar:1` yerine
  `w:dagger:1`, eşit bütçe) Otacı'ya %62,5 → %78,8, Boran'a %50 → %61,3.
- Birim farkı (Sv15 nadir +7): jamadar can 1392 / hançer 1271 (+%9,5), savunma 256 / 247, saldırı 469 / 464, kritik hasarı
  1,68 / 1,73, zayıflatma isabeti 0,08 / 0,20.
- B0 R29 Sv12–19'daki 6 sert ihlalin tamamı `agu-otaci/rare7` (jamadar profili seçildiğinde).
- Eşya tablosu `items.js` Codex'e ait (DOSYA_SAHIPLIK B2-02). Opus yazmaz → **Codex'e çapraz bulgu** (CODEX_CAPRAZ.md).

## K4 · Kurulum freni Sv12–59 üretildi; kalan baskınlıklar eşya kaynaklı
- KUR=1 (N=40, ITER=4, NQ=24, OFF 321000000), 48 seviye × 53.760 savaş. Frenlenen ana hücre Nişancı-offense (Sv45 −0,08/−0,05,
  Sv57 −0,10; Sv57 %68,2 → %52,5 / %68,4 → %55,7). Yaran-offense nadir Sv23/26 tavana (−0,2) dayandı.
- Fren SIFIR kalan baskınlıklar imzası olağanla aynı kurulumlar (eşya planı farkı): Ağu-alt nadir (jamadar) Sv12–39, Nişancı-alt nadir
  (arbalet) Sv50–59 (%70–78), Sur-offense nadir Sv20–39 (+4…+11). İlk ikisi Codex'e CX-1/CX-2.

## K5 · KRİTİK: ölçüm düzeneği nadir yan statları ÖRNEKLEMİYOR (R28/R29/kalibrasyonun ortak kökü)
- `items.js subsOf`: nadir eşyada 2 yan stat, tohumu `it.x` ya da `hash(taban#kimlik)`. Oyunda düşen eşyanın tohumu rastgele (`newSeed`).
- Düzenek (`r28_actual.mjs`, `meydan_kalibre.mjs build`, `arac/ayristir.mjs`): `{ id: p.nextItem++, b, g, p }`, `x` yok → kimlik yol başına
  sabit (ör. Nişancı sağ el 26, Ağu 27, Sur 25; OFF 313000000…400000000 arasında değişmiyor). Her (uzmanlık, taban, yuva) TEK bir zar
  sonucuna kilitli; 200 "bağımsız tohum" yan statları hiç örneklemiyor.
- Sağ el zarları (kimlik 26, nadir+7): arbalet K5 güç+savunma / yay K5 direnç+isabet; jamadar K1 güç+can / hançer K1 can+kritik hasarı;
  çift el topuz K6 güç+direnç / kılıç K6 isabet+direnç. Alt/offense eşya planları olağandan YALNIZ sağ el silahında ayrılıyor
  (Sv30/40/50: Sur offense kılıç→çift el topuz, Ağu alt hançer→jamadar, Nişancı alt yay→arbalet, Yaran alt balta→çift el kılıç).
- Karşı-olgusal (yalnız ölçüm, `ayristir.mjs SUBRND=1`: `it.x` örnek×yuva başına; Sv55 nadir, N=30×4, OFF 315000000):
  | Nişancı → | sabit zar alt / olağan | örneklenen zar alt / olağan |
  |---|---|---|
  | Otacı | 90 / 55 | 93,3 / 90 |
  | Ağu | 88,3 / 55 | 43,3 / 45 |
  | Sur | 76,7 / 51,7 | 46,7 / 46,7 |
  | Bozan | 58,3 / 55 | 80 / 80 |
  Kurulum baskınlığı örneklemede KAYBOLUYOR (alt ≈ olağan); fakat uzmanlıklar arası eşleşmeler büyük ölçüde değişiyor
  (Nişancı–Otacı olağan 55 → 90). Sonuç: MEYDAN_UZMAN (v91) ve MEYDAN_KURULUM (Sv60–65 ve benim Sv12–59 adayım) sabit zar
  gerçekleşmesine kalibre; gerçek oyundaki rastgele yan stat dağılımını temsil etmiyor.
- Etki: B0 320 ihlalin önemli kısmı (R29 kurulum baskınlığı) düzenek yapıntısı; ölçüm tanımı netleşmeden katsayı kalibrasyonu
  yanlış hedefe oturur. → NEON_ISTEK NI-2, CODEX_CAPRAZ CX-3.

## K6 · Sv12–59 fren adayı geliştirici doğrulaması (sabit zar düzeneğinde)
- OLCUM=1, N=50, NT=10, OFF 331000000; Sv20/26/34/40/46/50/55/57; taban = FREN=0 (bu seviyelerde kaynak tablo boştu).
- Toplam: sert ihlal 28 → 23, uzmanlık ihlali 14 → 10; Sv20 3→0 sert, Sv40 tercih dışı 14→7; Sv50–57 değişmedi (Nişancı arbalet zarı).
- K5 nedeniyle ADAY ÜRETİME ÖNERİLMİYOR (sabit zara kalibre); ölçüm tanımı kararından sonra yeniden üretilecek.

## K7 · R28 olağan kurulumu da sabit zara bağlı (örneklemede çöker)
- `r28_actual.mjs` + `arac/subrnd_kanca.mjs` (süreç içi yükleme kancası; koşucu dosyası değişmez), N=50, OFF 316000000, Sv20/30/40/50/57/61.
- Negatif kontrol: standard4 satırları (yan statsız) SUBRND=0 ve 1'de BİREBİR aynı (6/6 seviye); rare7'de ~4.400–4.900/5.600 satır farklı.
- Sert ihlal (R28 olağan kurulum) sabit zar → örneklenen zar: Sv20 0→8, Sv30 1→4, Sv40 1→8, Sv50 0→13, Sv57 0→11, Sv61 0→9
  (hepsi rare7). Uzmanlık ihlali 3→26. Örnek: Sv20 Ağu nadir 72,0 (rakiplerine %88–94), Sv50/57 Otacı nadir ~31.
- Sonuç: MEYDAN_UZMAN nadir katsayıları (yR, gR, X rare) her uzmanlığın sabit zar şansını telafi edecek biçimde kalibre. Gerçek oyunda
  (rastgele yan stat) nadir katman dengesi B0'ın gösterdiğinden çok kötü. NI-2 (a) kabul edilirse nadir katsayılar 54 seviyede yeniden
  kalibre edilmeli (standart katman etkilenmez).

## K8 · Uçurum duyarlılığı: bazı eşleşmeler ~%2 çarpan değişimiyle 25 puan oynuyor
- Sv13 standart Sur–Otacı (`ayristir.mjs`, N=100, OFF 318000000): orijinal tablo %47,8; YALNIZ Sur yS +0,04 (çarpan 1,051 → 1,071) %72,3.
- Nadir katsayılar `duelMultSpec` içinde g (log can×saldırı) ile standart↔nadir arasında ara değerlenir; standart birimlerin t'si 0 değil
  (Sv13 Sur 0,08, Otacı 0,16) → yalnız nadir satırı değiştirmek standart katmana sızar ve uçurumdaki eşleşmeleri kırar.
- Sonuç: katmanlar ayrı ayarlanamaz; iki katman aynı ölçümde birlikte kalibre edilmeli. Eşleşmelerin uçurum davranışı (düşük varyans,
  eşik etkisi) tabloyu kırılgan yapıyor; holdout'ta da sapma riski. Mekanik kök (ör. şifa/hasar eşiği) ayrıca incelenmeli.

## K9 · Hazırlık adayı B2-A4 (NI-2 (a) tanımıyla): MEYDAN_UZMAN iki katman yeniden kalibre
- Kalibrasyon: `meydan_kalibre.mjs SPEC=1 START=1 N=100 OFF=322000000` + `arac/subrnd_kanca.mjs` (SUBRND=1); 54 seviye. Örneklem içi nadir
  rmse ~0,15 → ≤0,03, bant dışı eşleşme 0–16 → 0. Satırlar `aday/B2-A4_uzman_subrnd.json` (kaynağa commit EDİLMEDİ).
- Örneklem dışı R28 (OFF 318000000, zar tuzu `dogrula`, N=50, 54 seviye; `kanit/k9_adayB_r28_subrnd.tar.gz`): sert 7, uzmanlık 18
  (çoğu sınıra ≤1,5 puan; N=50'de uzmanlık skoru SE ≈1,3), ilk hamle 47,2–51,4 (hepsi 45–55), beraberlik ≤0,2.
  Karşılaştırma: orijinal tablo örneklenen zarla Sv20/30/40/50/57/61'de sert 53, uzmanlık 26 (K7).
- Sonraki: B2-A4'ten başlayıp N=200 inceltme (OFF 323000000), sonra örneklenen zarla KUR (fren) ve R29 OLCUM doğrulaması.

## K10 · K8 kök mekanizması: kritik vuruşa dayalı yarış varyansı + katmanlar arası ara değerleme sızıntısı (zar genişliği değil)
Ölçüm `arac/ayristir.mjs` (dondurulmuş `0c24d83` yan stat şeması `SUBRND=1` = `kabul_altyapi.fixtureItems`; `DY=yol:delta` yalnız ölçüm içi katsayı
kaydırması), standart katman, N=50 (200 savaş/nokta), OFF 304000000, tablo B2-A4. Ham: `kanit/k10_ucurum_ham.tar.gz`.
- Sv13 Sur–Otacı saf hasar yarışı: savaşların %81'i 18 hamlede (taraf başına 9 vuruş) KO ile biter, beraberlik/45 sınırı 0; Otacı şifayı
  neredeyse hiç seçmez (200 savaşta 6 `sifa1`). Sur yS taraması (±%5 zar): −0,06→31 · −0,03→38 · 0→42 · +0,03→69 · +0,06→89.
- Hipotez "dar hasar zarı (±%5) + tam sayı vuruş eşiği → kesintili uçurum" geçici kopyada (`oyun-son` değişmedi) solo PvP zarı ±%10/±%15 ile sınandı;
  eğim (skor(+0,02)−skor(−0,02)):

| Zar | Sv13 Sur–Otacı | Sv15 Sur–Otacı | Sv28 Sur–Ağu | Ortalama |
|---|---|---|---|---|
| ±%5 (üretim) | 18 | 24 | 18 | 20 |
| ±%10 | 17 | 19 | 25 | 20 |
| ±%15 | 17,5 | 14,5 | 20 | 17 |

  → **RED**: zar genişliği eğimi anlamlı azaltmıyor (N=50 fark gürültüsü ≈5 puan). B2-A6 (BASARISIZ_ADAYLAR) üretime alınmadı.
- Kök: 9 vuruşluk simetrik yarışta toplam hasar varyansını kritik vuruş belirler (Sur kritik %8 × 1,64: vuruş başına σ≈0,17, toplamda ≈%5,8;
  iki taraf farkı ≈%8) → kazanma olasılığı çarpanın her %1'i için ≈5 puan değişir (ölçülen 17–24 puan/%4 ile uyumlu). Bu düzgün ve doğal
  bir eğim; kesintili mekanik uçurum yok. Eğimi kökten düşürmenin tek kaldıracı kritik/şans payını büyütmek olur = genel oyun hissi değişikliği,
  neden kanıtı yok → yapılmadı.
- K8'deki "~%2'ye 25 puan" sıçramanın büyütücüsü `duelMultSpec` katman ara değerlemesiydi: standart birimin t'si 0 değil (0,08–0,16), yalnız nadir
  satırı oynatmak standart eşleşmeyi doğal eğimle kaydırır. Yapısal çözüm: iki katman AYNI ölçümde birlikte kalibre edilir (B2-A4 → B2-A5);
  tek katmanlı aday (B2-A3) yasak. Sağlamlık örneklem dışı tohumlarla (R28/R29) doğrulanır.

## K11 · Ölçüm tasarımı: ortak rastgele sayılar → seviye boyunca bağıntılı hata; sersemletme şansı; B2-A7 red
Ham: `kanit/k11_crn_ham.tar.gz`. Tablo B2-A5 (`aday/B2-A5_uzman_n200.json`), dondurulmuş `0c24d83` koşucusu (kanca yok).
- **Örneklem dışı R28, N=50, OFF 336000000, 54 seviye:** sert 5 (Sv28 Otacı–Alaz nadir 23, Sv37 Ağu–Boran std 77, Sv47 Ağu–Otacı std 78,
  Sv59 Nişancı–Otacı nadir 76; tek tek eşleşme), uzmanlık 41, ilk hamle 54/54 içinde (49,6–53,5), beraberlik ≤%0,3.
  Uzmanlık ihlali sistematik: standart Boran kalibrasyona göre ortalama −5,0, Ağu +3,6, Nişancı +2,6 puan.
- **Neden ekipman/zar değil:** standart katmanda yan stat yok (`subCount`=0); Boran botu 3 farklı tohum tabanında birebir aynı kurulum.
  Aynı tablo, aynı seviye (Sv55), yalnız yapı tohumu kalibratörünkiyle hizalanınca Boran standart 44,0→54,6, nadir 37,6→51,2.
- **Kök:** `r28_actual.mjs` savaş tohumu `0x7654321+(off+n)·9173` yalnız n'ye bağlı → aynı n, 28 eşleşme × 4 taraf/halk × 2 katman × 54 seviyede
  aynı zar akışını kullanır. Boran'ın örnek başına (7 rakip × 4 kombinasyon) sonuç σ'sı 0,221 (bağımsız olsaydı 0,094); aynı n'nin Sv55/Sv50
  bağıntısı 0,81 (Ağu 0,89). Etkin örneklem ≈ N → N=50'de rol skoru σ≈3 puan ve komşu seviyelerde aynı yönde. Bu kabul ölçüm tanımının bir
  özelliğidir (dondurulmuş; değiştirilmez); sonuç: tek N=50 tohum kümesi karar için yetersiz, karar N=200 ile verilir.
- **Mekanik kaynak:** Boran'ın sonucunu sersemletme belirler (deneme başına ≈%25, savaşta 4,5–5,5 deneme). Sv55 Boran–Otacı: 0/1/2 kilit →
  %14/%62/%77; Boran–Sur %11/%37/%81; Boran–Alaz %29/%80/%71. Ağu'da kilit yok; varyans kritik (nadir %66) kaynaklı.
- **B2-A7 (solo PvP v92 kilit birikimi: rastgele faz + her denemede c kadar dolar, 1'de tutar; beklenen tutma oranı korunur)**, geçici kopyada:
  kilit sayısı σ 1,23→0,83 / 0,99→0,61 / 0,72→0,58; örnek başı sonuç dağılımı değişmedi (0,27→0,27); ortalama Boran +7–9; **eğim artar**
  (Sv55 Boran–Sur ±0,02: 12 → 20,5). Varyansı azaltmak uçurumu dikleştirir → RED.
- **K8 nihai sonuç:** dik eğim, savaş içi varyansın (kritik + kilit) doğal sonucudur; kesintili mekanik uçurum yok. İki mekanik kaldıraç
  (B2-A6 zar genişliği, B2-A7 kilit birikimi) ölçüldü ve reddedildi. Kırılganlığın giderilebilir kökleri: (1) katman sızıntısı → iki katman birlikte
  kalibrasyon (B2-A4/A5); (2) kalibrasyon gürültüsü → bağımsız tohumlu iki N=200 inceltmenin ortalaması (B2-A8, sürüyor); (3) karar ölçümleri
  N≥200. Çarpan duyarlılığı ≈5 puan/%1 olduğundan N=200 kalibrasyon gürültüsü (rol σ≈1,6) tek başına ≈±%0,3 çarpan hatası verir.
- **Tohum aralığı notu (düzeltildi):** kalibratör yapı tohumunu `off+L·100000+500` kaydırır; OFF 336000000 ile iki teşhis ölçümü 340–342M'ye
  taştı. Benim önceki iç sınırım 300–339,9M idi; bağlayıcı kural `kabul.py`: kabul/holdout tabanı ≥ 900000000 (B0 982M/987M). Geliştirici
  koşuları 300M–899M aralığında tutulur; taşma holdout/B0 ile çakışmaz. Bu iki teşhis yine de kabul kanıtı olarak kullanılmadı.
## K12 · Gerçek mekanik uçurum: akıllı oto, denge çarpanıyla değerlendirdiği için karar değiştiriyor → v92 düzeltmesi (B2-A9)
- **B2-A8** (spec2+spec3 ortalaması, `aday/B2-A8_uzman_ort.json`) + **KUR3 freni** (Sv12–65, N=40, OFF 326000000, `aday/B2-A8_kurulum_12_65.json`)
  örneklem dışı R28 **N=200**, OFF 334000000 (dondurulmuş koşucu): **uzmanlık 0**, sert 2 (Sv44 nadir Otacı–Boran 24, Sv53 std Sur–Yaran 77),
  tercih dışı 129, ilk hamle 54/54 bant içinde. (Önceki N=50 sonucuna göre büyük düzelme: K11 gürültü teşhisi doğrulandı.)
- Hedefli X düzeltmesi (±0,02, ≈%1) Sv53 std Sur–Yaran'ı 81,8 → 23,2'ye savurdu (OFF 335000000, N=200). `ayristir.mjs EV=1` (Sv53, N=50,
  OFF 305000000): Sur yS −0,01'de oto seçimi `w_k3` → `w_k1`'e döner (586 kez) ve skor 80 → 26 düşer; 0 / +0,01'de `w_k3` (80 / 85).
- **Kök:** `smart()` her adayı savaşın kopyasında (`fork`) dener; kopyadaki `hurt` → `duelM` denge çarpanını da uygular. Çarpan,
  neredeyse eşit iki seçeneğin beklenen değerini kesip oto kararını tüm savaş boyunca çevirir (1 hamlelik bakışla zayıf olan seçenek).
  Denge tablosu böylece dengelemeye çalıştığı yapay zekânın davranışını kesintili değiştiriyor → kalibrasyon kararsız, holdout riski.
- **B2-A9 (üretime aday):** motor v92; `fork()` kopyası `aiFork` taşır ve `duelM` v≥92 kopyada 1 döner. Oto kararı çarpansız (gerçek stat)
  değerlendirilir; çarpan yalnız gerçek hasarı ölçekler. Etki yalnız soloPvp (PvE'de `duelM` zaten 1). Geçici kopyada Sv53 Sur–Yaran taraması
  −0,02…+0,02: 66/75/80/85/88 (düzgün, seçim hep `w_k3`). Sv13 Sur–Otacı değişmedi (44/51/73; oradaki diklik K10 yarış varyansı).
- v92 eski kayıtlar: `test/uyum/replay_kayit.mjs` 1024/1024 eşit, hata 0 (her kayıt kendi `setup.v`'siyle oynar).
- Sonuç: v92 altında MEYDAN_UZMAN + MEYDAN_KURULUM yeniden kalibre ediliyor (B2-A8+KUR3'ten başlayan iki bağımsız N=200 inceltme,
  OFF 341000000 / 351000000 → ortalama → KUR → R28 N=200 + R29). Not: `oyun-son/js/pk-*` paketleri battle.js'i içerir; paketler bu dalda
  yeniden üretilmez (kural: pk-*/index.html karmaları commit edilmez) — birleşimde Neon `tools/paket/paketle.mjs` ile tazeler.

## K13 · v92 aday B2-A10 doğrulaması; ilk hamle K2 kökü (oto aşırı hasarı görmüyor) → B2-A11
- **B2-A10** = v92 (K12) altında B2-A8+KUR3'ten iki bağımsız N=200 inceltmenin ortalaması (OFF 341000000 / 351000000; satır farkı ort. 0,0083)
  + **KUR92** freni (Sv12–65, N=40, OFF 361000000). Örneklem dışı R28 **N=200**, OFF 371000000: **sert 0, uzmanlık 0**, tercih dışı 100,
  beraberlik ≤%0,2, ilk hamle 45,4–49,5 (54/54 bant içinde) — ancak bütün seviyeler 50'nin altında; seviye başı SE ≈1,0 (örnek bloklarından)
  → Sv12 45,3 / Sv24 45,5 / Sv13 45,7 ile holdout'ta en az bir ilk hamle ihlali olasılığı yüksek. Kabul edilmedi, kök çözüldü.
- **Kök (K2'nin devamı):** `worth()` son karşılığa düşen rakibi sabit 1,95 ile değerler; ilk oynayanın öldürücü vuruşu aşırı hasardan
  bağımsız seçilir. Son karşılıktaki ikinci oynayan ise hamlesini sonucun (aşırı hasar kıyasının) benzetimiyle seçer → kıyas asimetrik.
- **B2-A11 (v92'ye eklendi):** soloPvp v≥92'de son karşılıktaki rakip için `1,95 + 0,2·min(1, lsOverkill/maxHp)`; iki taraf da kıyası
  gözetir. Geçici kopya, r28 N=50 OFF 380000000: ilk hamle Sv12 45,6→49,9 · Sv24 45,3→48,9 · Sv26 46,9→49,4 · Sv50 47,3→49,6.
  Uzmanlık skorları kayar → yeniden kalibrasyon (B2-A12). v92 replay (K12+K13) 1024/1024 eşit.
- B2-A1 (K2 için kıyas kuralı değişikliği) ile fark: kural (aşırı hasar kıyası) aynen korunur, yalnız oto değerlemesi simetrik yapılır.

## K14 · Aday B2-A12 (v92: K12 + K13) — geliştirici doğrulaması
- **Tablo:** v92 (K12 + K13) altında B2-A10+KUR92'den iki bağımsız N=200 inceltme (OFF 411000000 / 421000000; satır farkı ort. 0,0082,
  en çok 0,061) ortalaması (`aday/B2-A12_uzman_v92_ort.json`) + KURJ freni Sv12–65 (N=40, OFF 431000000, `aday/B2-A12_kurulum_v92_12_65.json`).
  Fren tavanı `cap 0,2`, `wq 0,35`, `wc 0,3`, `ww 0` korundu; Rehber metni değişmedi.
- **R28 örneklem dışı N=200, OFF 441000000 (dondurulmuş 0c24d83):** sert **0**, uzmanlık 1 (Sv51 Boran 57,1; sınır 57), tercih dışı 181,
  ilk hamle **48,6–54,1** (54/54), beraberlik ≤%0,3. Sv51 bağımsız tohumla (OFF 445000000, N=200): Boran std 53,9 / nadir 51,6, ihlal 0 →
  57,1 tohum kümesi gürültüsü (K11); hedefli düzeltme yapılmadı (aşırı uyum olurdu).
- **PvE değişmezliği** (`test/pve/dogrula.sh`, taban = 0dd53d9 shared [v91, özgün tablo], aday = çalışma ağacı): stage, tier, depth, kule,
  seal, rift, well (Avcı Seferi), baskın (Dünya Baskını/boss), clanboss, merdiven kule, akın → kök yolu ve süre alanı dışında **birebir aynı**.
- **Grup** (`test/pve/grup_rol.mjs`, N=100, OFF 7300000): aday ile taban 56/56 satır bayt bayt aynı (rol 42/56, taraf 50/56 — B1 tabanının
  kendi durumu; B2-01 grup savaşlarına dokunmaz: `duelM` yalnız soloPvp).
- **Eski kayıtlar:** `test/uyum/replay_kayit.mjs` 1024/1024 eşit (v92).
- **Tam regresyon** `test/calistir.sh` (aday ağacı): 36 GEÇTİ, 1 KALDI = paket tazeliği (battle.js/meydan-denge.js değişti; `pk-*` bu dalda
  üretilmez). Commit edilmeyen kopyada `NODE_PATH=<esbuild 0.28.2, acorn, acorn-walk> node tools/paket/paketle.mjs` → `paket_taze` GEÇTİ;
  birleşimde Neon paketleri tazeler.
- **İşlem hatası (kayıt):** ilk `calistir.sh` ve ilk `grup_rol` koşusu arka plan kabuğunda yanlış dizinde (ana depo, v91) çalıştı; bu iki
  sonuç geçersiz sayıldı ve doğru ağaçta yeniden koşuldu (yukarıdaki değerler yeniden koşudan).
- **R29 geliştirici ölçümü** (`OLCUM=1 N=100 NT=10`, OFF 450000000; dondurulmuş koşucu): sert **55** (B0: 210), uzmanlık **16** (B0: 108),
  ilk hamle 1 dışı (Sv36 55,2), beraberlik ≤%0,4. Sert hücreler Sv34–40 ve Sv55–61'de, standart katman, seçili meta kurulumlar arasında:
  Nişancı:offense > Alaz/Otacı/Bozan/Yaran, Sur:offense > Otacı:alt, Otacı:alt < Boran/Bozan:alt.
- **Kök (K15):** KUR freni bir kurulumu OLAĞAN rakiplere karşı ORTALAMADA eşitler (ör. Sv60 Nişancı:offense 82,5 → 51,1; Sv36 Otacı:alt
  71,8 → 42,1) — ama R29 kapısı seçili kurulumların İKİLİ eşleşmesidir; kurulum başına tek fren + uzmanlık çifti X'i ikisini birden
  karşılayamaz. Gerekli: kurulum×rakip uzmanlığı düzeyinde (aşağı yönlü, tavanlı) fren; olağan×olağan eşleşmede sıfır (R28 değişmez).

## K15 · Kurulum × rakip uzmanlığı freni (MEYDAN_KURULUM.K[L].z) — kod ve kalibrasyon
- **Kod** (`meydan-denge.js kurulumFreni(lv,k,t,sig,o)`): `R.z[p-1][katman][k*8+o]`; üyelik payı imzanın 'alt'/'offense' profil
  imzalarına yakınlığından, OLAĞAN imzanınki çıkarılarak hesaplanır → olağan × olağan eşleşmede 0 (R28 değişmez). Toplam fren
  [−cap, 0] (Rehber: "en çok yaklaşık %10", "zayıf kurulumlar güçlendirilmez" korunur; z > 0 yalnız frenin o rakibe karşı geri alınması).
  `z` yokken davranış birebir eskisi. Rehber metni için Neon'a NI-3.
- **Sızıntı ölçümü (düzeltme):** olağan × olağan eşleşmede z payı TASARIMDA 0'dır, ancak örnek başına imza (özellikle nadir yan statlar) olağan ortalamasından saptığında olağan kurulum küçük bir üyelik payı alır. Aynı tohumla R28 Sv39 (OFF 441M, N=200): z'siz B2-A12 ile mdM9 arasında 44.800 savaşın **20'si (%0,045)** farklı; hepsi nadir katman, en büyük hücre etkisi 0,8 puan (Ağu–Otacı 63,2→64,0). "R28 değişmez" ifadesi bu ölçümle "R28 pratikte değişmez (≤%0,05 savaş, ≤1 puan)" olarak düzeltildi; R28 yine tam doğrulamayla sınanır.
- **Yöntem 1 (seçili meta kurulumlarla; `arac/cift_fren.py`) — B2-A13a RED:** R29 OLCUM N=100 NT=10 her tur yeni tohum
  (460/470/480M): sert 55 → 35 → 30 → **42**, uzmanlık 16 → 15 → 12 → 20. Tur 3 ihlallerinin 30/42'si önceki turlarda hiç görülmemiş
  hücreler: fren en iyi yanıtı değiştirir, ölçülmemiş kurulum çiftleri seçilir (meta kayması). Tavan sorunu değil (164 negatif z
  hücresinin 4'ü tavanda).
- **Yöntem 2 (tam turnuva matrisi; `arac/cift_fren2.py`):** `DENGE_KABUL=1 OLCUM=1 NT=25 N=1` ile katman başına 24×24 kurulum matrisi
  (hücre başına 100 savaş); her olağan dışı (uzmanlık, profil) × rakip uzmanlığı için rakibin ÜÇ profiline karşı en yüksek skor HI=0,70
  üstündeyse fren, en düşük skor LO=0,30 altındaysa (ve frenliyse) fren geri alma. 3 tur (OFF 610/620/630M) → R29 doğrulama (OFF 650M)
  → R28 N=200 (OFF 660M). Sürüyor.
- **Yöntem 2 ilk tur düzeltmesi:** tam matrisin TÜM hücrelerinde (hiç seçilmeyecek zayıf kurulumlar dahil) sert hücre 6.931; "rakibin
  bütün profillerine karşı en yüksek skor" kuralı zayıf kurulumlara karşı alınan skorlar yüzünden 4.689 gereksiz fren üretti → o güncelleme
  (mdM2) KULLANILMADI. Düzeltme: yalnız uygulanabilir kurulum kümesi V (ortalaması uzmanlığın en iyi profiline 6 puan yakın; turnuva en
  iyi yanıtının küme değerli hâli) × V. Aynı tur-1 matrisinde V×V sert hücre **447** → 442 fren + 4 geri alma (mdN2 = tur 2 tablosu).
  Ham: `kanit/k15_matris_tur1.tar.gz` (54 seviye `turnuvalar` maçları).
- **Artımlı kalibrasyon (kullanıcı onaylı, 04.12):** `arac/hucre_olc.mjs` = dondurulmuş `tools/denge/meydan_kalibre.mjs` + yalnız `HUCRE` bloğu
  (blok çıkarılınca SHA-256 `82376710…48bb` = d1a35e4 tablosu; aynı `duel()`, aynı tohum `off+L·100000`, aynı katman/m sırası;
  `/tmp` ayna dizininde `../../test/denge` göreli yoluyla koşar). **Ampirik eşdeğerlik:** tur-2 matrisinden (OFF 620M) rastgele 6 hücre,
  aynı tablo ve tohumla yeniden → 1.200/1.200 maç birebir (tohum, kazanan, tur). `arac/artimli.py`: hücre başına **etkin girdi parmak izi**
  (MEYDAN_UZMAN.S[L], lim/xlim, K[L].s/.d, z'nin a→b ve b→a vektörleri iki profil × iki katman, wq/wc/ww/cap); oto kararı v92'de
  çarpandan bağımsız (K12) → tablo yalnız bu çiftin hasarına girer. Parmak izi eşit hücre devralınır, değişen yeniden ölçülür; her turda
  devralınanların ~%2'si ayrıca yeniden ölçülür ve bayt eşitliği denetlenir. Meta kayması: uygulanabilir küme V ve en iyi yanıtlar her
  turda BİRLEŞİK (tam matrise eşdeğer) matristen yeniden hesaplanır.

| Tur | Ölçülen / devralınan hücre | Eşitlik denetimi | V×V sert hücre (güncelleme öncesi) | Fren / geri alma |
|---|---|---|---|---|
| 1 (tam) | 13.608 / 0 | — | 447 | 442 / 4 |
| 2 (tam) | 13.608 / 0 | — | 329 | 387 / 4 |
| 3 | 3.024 / 10.584 | 36.400 maç eşit, 0 fark | 255 | 296 / 2 |
| 4 | 2.367 / 11.241 | 39.200 eşit, 0 fark | 235 | 279 / 63 |
| 5 | 2.331 / 11.277 | 39.800 eşit, 0 fark | 227 | 268 / 35 |
| 6 | 2.115 / 11.493 | 41.000 eşit, 0 fark | 226 | 264 / 16 |
| 7 | 1.818 / 11.790 | 42.400 eşit, 0 fark | 224 | 262 / 8 |
| 8 | 1.539 / 12.069 | 43.200 eşit, 0 fark | 224 | 261 / 5 → 2 turdur ilerleme yok, durdu |

  Toplam eşitlik denetimi tur 3–8: **242.000 maç, 0 fark**. Tur 4'ten itibaren düzeltme: geri alma koşulu etkin freni (ortalama d + z) görür (tur 1–3'te yalnız z < 0; B sınıfı geri alınmıyordu);
  adım SIG 0,08 → 0,12. **Kalan V×V sert hücre sınıfları (tur 5):** A fren yapılabilir 81 · A tavanda (d+z ≤ −0,2) 37 · B olağan baskın /
  zayıf frenli (geri alınabilir) 36 · C olağan baskın / zayıf FRENSİZ (yalnız güçlendirmeyle düzelir; Rehber "zayıf kurulumlar
  güçlendirilmez") 51 · D olağan × olağan (R28 alanı; NT=25 hücre gürültüsü, R28 N=200'de 0) 22. Tavan (%10) ve güçlendirme yasağı
  ürün kuralıdır; değiştirilmedi. V, seçilebilir profilleri (en iyiye 6 puan) kapsar; R29 yalnız turnuvada SEÇİLEN kurulumu ölçer.

## K16 · İlk hamle payı (R28/R29) — risk notu
- Dağılım (54 seviye): B2-A12 R28 (441M) ort. 51,25, 48,6–54,1 · mdM9 R28 (660M) ort. 52,21, 49,7–**55,1** (Sv39) · B2-A12 R29 (450M)
  ort. 52,16, 46,5–55,2 · mdM9 R29 (650M) ort. 51,92, 48,8–**56,0** (Sv36). Seviye başı SE ≈1,0 (örnek blokları), seviyeler arası
  sapma ≈1,4 → holdout'ta tek tük >55 olasılığı yüksek.
- K13 ağırlığı taraması (geçici kopya, r28 N=50, OFF 690M): 0,10 → Sv12/36/39/50 = 48,1/53,1/53,7/51,6 · 0,15 → 50,4/53,9/54,1/52,1 ·
  0,20 → 50,9/54,3/54,2/52,7. Ağırlık ortalamayı ~1,4 puan kaydırır ama yüksek seviyeleri (Sv36/39 ≈53,5) merkeze çekmez, düşük
  seviyeleri (Sv12) 48'e iter: seviyeye özgü etki ağırlıkla çözülmez; ağırlık değişikliği tam yeniden kalibrasyon ister → 0,2 korundu.
  Açık risk olarak Neon'a raporlanır (Sv36/39 ilk hamle kökü ayrıca incelenmeli).

## K17 · Mühürlenen aday B2-A15 = mdM9 (v92 K12+K13 + B2-A12 uzmanlık/KURJ + K15 z, artımlı tur 8 sonrası) — son geliştirici doğrulaması
| Ölçüm (dondurulmuş 0c24d83, yeni tohumlar) | Sert | Uzmanlık | İlk hamle dışı | Beraberlik |
|---|---|---|---|---|
| R28 N=200, OFF 660M | **0** | 1 (Sv50 Sur 54,6 / üst 54) | 1 (Sv39 55,1) | ≤ %0,3 |
| R29 OLCUM N=200 NT=10, OFF 650M | **5** | 7 | 1 (Sv36 56,0) | ≤ %0,3 |
| R29 OLCUM N=200 NT=10, OFF 670M | **30** | 17 | 2 (Sv40 55,04 · Sv41 55,70; özet sayacı yuvarlanmış 55,0'ı kaçırmıştı — bağımsız denetimle düzeltildi) | ≤ %0,3 |
| (karşılaştırma) B0 d2c80dd | R28 1 · R29 210 | R29 108 | R29 1 | — |
- **Tohum duyarlılığı (K17):** aynı tabloda R29 sert 5 ↔ 30. Kök: turnuva seçimi (NT=10, hücre başına 40 savaş) yakın profilleri tohuma
  göre farklı seçer (650M ↔ 670M seçimleri 432'nin ~190'ında farklı) ve V dışında kalan / fren tavanındaki birkaç aşırı karşı-üstünlük
  (Sv59 Bozan kurulumu %94–100, Sv65 Otacı kurulumu %1–25, Sv36 Otacı:alt) seçilince çok sayıda sert hücre birden doğar. Bu hücrelerin
  kapanması ürün kararına bağlı: fren tavanı (%10) ya da "zayıf kurulumlar güçlendirilmez" kuralı (K15 sınıf A-tavan / C).
- **B2-A14 (`arac/son_duzelt.py`, y/X son düzeltmesi, mdS1→mdS2)** üretime alınmadı: aynı 670M tohumda R29 24/12/**3** (mdM9: 30/17/1);
  sert/uzmanlıkta küçük, tohum gürültüsü içinde kazanç; ilk hamlede kötüleşme; R28 doğrulanmadı (koşu durduruldu). Kör tekrar yapılmadı.
- Regresyon (aday ağacı = `oyFIN` kökü, bayt aynı): PvE/Avcı/boss/grup/akın değişmezliği ve 1024 replay K14'te (battle.js K13'ten beri,
  meydan-denge yalnız soloPvp); son `calistir.sh` + replay → DURUM.md.
