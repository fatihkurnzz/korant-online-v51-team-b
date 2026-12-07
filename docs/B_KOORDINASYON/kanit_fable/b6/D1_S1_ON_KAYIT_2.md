# D-1 / S1 — İKİNCİ DENEME: ÖN KAYIT (sonuç görülmeden, 07.12.2026)

Yetki ve sınırlar `D1_S1_ON_KAYIT.md` ile aynı: §11.1 S1 yetkili, S2–S5 RED; H1=0,30 blok GA [0,285; 0,315]; Sv30/50/65 Nadir +7/+5
her %95 GA tamamı [1,15; 1,30]; uzmanlık oranı ≤ 1,50; oyuncuyu yapay öldürme, Sv65'e özel ödül katsayısı, ödeme eğrisini yeniden
tarama, yasal bütçe/tavan/ödül kuralını değiştirme YOK. Statik saldırı çarpanı (Neon 5 faktörü) ve öfke E taraması TEKRARLANMAZ.
Bu belge aday ölçümlerinden ÖNCE yazıldı. Bu belgeden önce yapılan tek ölçümler: (a) taban (mevcut ürün) davranışının teşhisi
(aşağıda §1; aday çalıştırılmadı), (b) scratch kökün aday kapalıyken ürünle bayt eşitliği (N=8, 576/576 satır), (c) iki adayın
6'şar savaşlık çalışma dumanı (yalnız RC; satırlar okunmadı/özetlenmedi). Gizli tohum yok; kabul kipi BLOCKED.

## 1. Teşhis — Sv65'te +7'nin +5'e üstünlüğü neden ≈1,11'de kalıyor (yalnız taban verisi)

Kaynaklar: önceki tarama `d1_s1/tarama/E0_gear.jsonl.gz` (OFF 561000001, N=64/hücre), Neon S1 2.400 savaş ham verisi (REV03 iç arşivi
`KORANT_V51_H1_EKONOMI_S1_TESLIM.zip/kanit/s1_probe_d91d79e/`), GPT `MATEMATIK_EK.json`, bu turun teşhis betikleri
`b2_tur2/s1/teshis/` (stat ve can seyri; taban ürün; OFF 566000001, N=16).

1. **Ödeme ≈ doğrusal, sabit taban oranı sulandırır.** `kozPay`: pay = 1,914 + 431,6·(1−e^{−(sc−0,03)/30}); sc ≤ ~0,6 aralığında
   pay ≈ 1,482 + 14,39·sc. Sv65 taban: sc₅ ≈ 0,40, sc₇ ≈ 0,46 → sc oranı 1,14 → ödeme oranı 1,109. Ödeme oranı GA alt sınırını 1,15'e
   çekmek için (nokta ≈1,16) sc oranı ≈ 1,21 gerekir. Sv30/50'de sc oranı zaten ≈ 1,21 (ödeme 1,166/1,161). Ödeme kuralı değişmez.
2. **Sv65'te hiçbir Nadir oyuncu ölmüyor; savaş süresi tavanı (60 tur) hayatta kalmayı sansürlüyor.** E0: Sv65 rare5/rare7 ölüm
   %0/%0, ortalama tur 60,0/60,0 (Sv30 rare5 %12,5, Sv50 %25). Teşhis (N=16): Sv65 rare5 ortalama can oranı 0,759, en düşük 0,53;
   otaci/bozan/sur/boran canın %70–99'unda dolaşıyor (otaci 0,995). Bu yüzden +7'nin dayanıklılık farkı ödemeye hiç dönüşmüyor.
3. **Sv65 eşit bütçe planında +5→+7 farkı savunmaya yığılıyor.** Kahraman birimi (baskın kurulumu) +5→+7: agu atk ×1,039, kritik
   aynı, can ×1,119, def ×1,125; yaran atk ×1,029; otaci/bozan atk ×1,068, def ×1,08–1,09, can ≈ aynı; alaz/boran can aynı, atk/büyü
   ×1,09–1,10. Sv30/50'de büyü/kritik artışı ×1,2–1,5. Sonuç: Sv65 hasar oranı uzmanlık başına agu 1,056, bozan 1,084, otaci 1,102,
   yaran 1,138 … alaz 1,233 (ortalama 1,142). Etkin dayanıklılık (can × (K+def)/K, K=312) oranı +7/+5 ≈ 1,05 (alaz) … 1,22 (agu),
   ortalama ≈ 1,12.
4. **Neden önceki kontroller yetmedi.** Hasar tavanı yok (solo.js'de kahraman tavanı yok; `kozPay` destek tavanı sup=0,15 Sv65'te
   doymuyor: H ≤ 0,04). Öfke rampası (0,5/tur) birikimli hasarı karesel büyüttüğü için ölüm zamanını etkin dayanıklılığa yalnız
   kök/log duyarlılıkla bağlıyor ve ölümler son turlara düşüyor (E=38: ortalama ölüm turu 57,6–58,2 → oran en çok 1,117). Statik
   çarpan (Neon f=1–2) kısmi ölüm üretiyor; ölmeyenler 60. turda sansürlü kaldığı için hayatta kalan eşli oran düşüyor
   (1,109 → 1,099), genel oran en çok 1,140.
5. **Üst sınır.** Saf hayatta kalma mekaniği en iyi durumda hasar oranını ≈ (hasar/tur oranı 1,142) × (dayanıklılık oranı ≈1,12)
   ≈ 1,28'e, ödeme oranını ≈ 1,21'e taşıyabilir; bu ancak +5'in +7'den dayanıklılık oranı kadar erken düştüğü ve +7'nin çoğunun
   tavana ulaştığı dar bir bölgede olur. Uzmanlıklar arası dayanıklılık 2 kattan fazla değiştiği için (alaz can 3.635 / def 622 …
   sur 8.775 / 1.278) tek kural bu bölgeyi her uzmanlıkta aynı anda yakalayamaz; otaci/bozan'da dayanıklılık oranı ≈1,07–1,09 ve
   hasar oranı ≈1,08–1,10 olduğundan bu ikisinde hayatta kalma ile 1,15'e ulaşmak aritmetik olarak zor. **Ön beklenti: iki aday da
   büyük olasılıkla K1 Sv65'i geçemez**; deneme mekanizma ailesini kapatmak için yapılır, sonuç ne olursa yazılır.

## 2. Adaylar (en çok iki; parametreler sonuçtan önce sabit, tarama YOK)

Ortak: statik saldırı çarpanı değil, öfke değil, tur tavanı/ödül/ödeme/bütçe değişmez, bütün seviyelerde aynı kural (baskın tek
içerik), tek vuruş yok (vuruş büyüklüğü değişmez), ölüm ek ceza vermez (mevcut kural). Yalnız ölçüm sürecinde scratch kökte
etkinleşir (`b2_tur2/s1/arac/s1m_onyukle.mjs`; scratch farkı `b2_tur2/s1/scratch_fark_tur2.diff`); ürün kaynağı değişmez.

- **C1 · Kül Yarası (iyileşmez yara, şifa kısıtı)** — veri düzeyi (Opus dosyası gerekmez). Baskın boss'unun beş yeteneği
  (`x_hit, x_fire, x_firestorm, x_smash, x_roar`) aynı etkilerle ve ek olarak isabet ettiği hedefe **2 tur Çürüme** (`rot`, motorda
  mevcut: alınan beceri şifası, yenilenme, iksir ve can çalma ×0,5; Arınma ile temizlenebilir) bırakan `x_*_ky` eşleriyle değiştirilir
  (`modes.js baskin.build` kurulumunda). Gerekçe: Sv65'te ölümsüzlüğü iksir/şifa sürdürüyor; şifa kısılınca hayatta kalma etkin
  dayanıklılığa (can/def = +7'nin Sv65 farkı) bağlanır; zarar artmaz. Ürüne alınırsa: `skills.js` (5 yeni yetenek) + `modes.js`.
- **C2 · Aşınan Can (kalıcı yıpranma)** — motor (`battle.js hurt`, Opus alanı; yalnız scratch'te). Boss'un kahramana verdiği her net
  can hasarının **%25'i** kadar kahramanın azami canı savaş boyunca kalıcı düşer; azami can başlangıcın **%50'sinin** altına inmez;
  mevcut can yeni azami canı aşarsa kırpılır (aşınma tek başına öldürmez). Yanık/zehir tikleri aşındırmaz. Gerekçe: aşınma alınan
  hasarla orantılı → daha az hasar alan (+7 def) daha geç yıpranır; şifa/iksir yıpranmış tavanı geri getiremez → hayatta kalma süresi
  dayanıklılıkla doğrusala yakın bağlanır. Ürüne alınırsa: `battle.js` → OA-2'ye "UYGULA" isteği (Batu yazmaz).

## 3. Ölçüm planı ve açık geliştirici tohumları (bu belgeyle açık/yanmış; holdout değil)

Komutlar `b2_tur2/s1/kos_tarama.sh` (aynı süreç kuralı: en çok 3 paralel süreç).
1. **Tarama** (taban, C1, C2 aynı tohumlarla): gear `KIP=gear N=64 OFF=567000001` (Sv30/50/65 × standard4/rare5/rare7 × 8 uzmanlık
   = 4.608 savaş/aday), bootstrap `567000002` ×4000; zayıf `KIP=zayif N=32 Q=0.3 OFF=568000001` (Sv15/30/50/65 × 8 × 32 = 1.024);
   eşit bütçe `test/pve/b2_h1_equal.mjs` `H1_EQUAL_N=8` (aracın sabit tohumları; 3.072 savaş). Ölçüm aracı `tools/kabul/d1/s1_olc.mjs`
   (değişmeden), kök = scratch.
2. **K3** (H1 Kapı 1, N=8 ön ek; `h1_n64/` geliştirme provasının ekonomi anlık görüntüleri; `s1b_h1.py`): yalnız K1, K2, K4a–d
   taramasını geçen aday(lar) ve taban için. Geçmeyen aday için K3 koşulmaz (sonuç "koşulmadı" yazılır).
3. **Seçim:** tarama ölçütlerinin tamamını geçen aday doğrulamaya gider; ikisi de geçerse Sv65 K1 GA alt sınırı yüksek olan
   (eşitse C1, motor gerektirmediği için). Hiçbiri geçmezse **FAIL**: ürün değişmez, D-1 AÇIK kalır; sonuç gördükten sonra
   parametre değiştirilip yeniden denenmez (yeni aday yeni ön kayıt ister).
4. **Doğrulama** (yalnız seçilen aday + taban, yeni tohum): gear `N=256 OFF=574000001` (18.432 savaş), bootstrap `574000002`;
   zayıf `N=32 OFF=576000001`; K2 eşit bütçe aynı araç; K3 N=16. Doğrulama kalırsa FAIL.

## 4. Ölçütler (eşikler değişmez; `b2_tur2/s1/arac/s1b_ozet.py`)

| # | Ölçüt | Eşik |
|---|---|---|
| K1 | Sv30, Sv50, Sv65 Nadir +7 / Nadir +5 Köz payı oranı, eşlenmiş bootstrap %95 GA (`b2_koz_ozet.gear`) | her seviyede GA tamamı [1,15; 1,30] |
| K2 | Eşit bütçe uzmanlık oranı (`b2_h1_gates.exact_role_budget`, genel + seviye/katman) ve gear dosyası rol oranı | ≤ 1,50 |
| K3 | H1 Kapı 1 (16 blok × 64 yörünge, t15) | GA tamamı [0,285; 0,315] |
| K4a | Baskı gerçek: Sv65 Nadir+5 ölüm oranı | ≥ taban + 5 puan |
| K4b | Karşılanabilir: Nadir+7 ölüm oranı Sv30/50/65 | her seviyede ≤ %50 |
| K4c | Tek vuruş yasağı: tam candan tek boss vuruşuyla ölüm; en büyük tek boss vuruşu / azami can | 0; < 1 |
| K4d | Zayıf/yeni oyuncu (botPlayer q0,3; Sv15/30/50/65) ek kayıp yok — adaylar savaş başından etkin olduğu için önceki "öfke öncesi ölüm" tanımı yerine: geçerli katılım oranı ve ortalama Köz payı | her seviyede geçerli ≥ taban − 2 puan **ve** ortalama pay ≥ 0,90 × taban |
| K5 | Regresyon (yalnız ürün değişikliği yapılırsa) | `replay_kayit` 1024/1024, ilgili birim/pve testleri, baskın dışı modların kurulumu değişmez |

Bilgi (kapı değil): uzmanlık başına Sv65 +7/+5, ölüm turu, zayıf oyuncu ölüm oranı, H/A/M payları.

## 5. Uygulanabilirlik ve bağımlılık
Ölçümler `team-b/batu-devam @ b5c45d71bebe4aeaff382ff91bee2755c787d060` ürün kaynağı (motor v93, mevcut kit sürümü) ile yapılır. Opus
R28/R29/Ö1/Ö2/D-2 teslimi `battle.js`/`bots.js`/`kitsecici.js` üzerinden baskın sonucunu değiştirirse sonuç birleşik adayda yenilenir
(OA-1). C1 geçerse Batu tarafında (`skills.js`, `modes.js`; kayıt uyumu: kurulum yetenek kimliklerini sakladığı için eski kayıtlar
değişmez — K5 ile doğrulanır) uygulanır; C2 geçerse OA-2 kesin parametreli "UYGULA" isteğine çevrilir.
