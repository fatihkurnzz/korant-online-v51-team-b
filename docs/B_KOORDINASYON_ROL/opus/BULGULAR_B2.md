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
