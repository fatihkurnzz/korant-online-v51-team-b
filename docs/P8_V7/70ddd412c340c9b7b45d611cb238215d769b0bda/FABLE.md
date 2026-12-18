# P8 V7 · Fable geliştirici kanıt dizini — inceleme adayı `70ddd412c340c9b7b45d611cb238215d769b0bda`

- Ürün dalı `team-b/batu-devam`, aday SHA **`70ddd412c340c9b7b45d611cb238215d769b0bda`** (18.12.2026); düzeltme commit'i `83c66c0ca094c038d53b41d754ee299ab99a58e8`, ardından yalnız Unity efekt eşlemesi özeti `70ddd412`. Önceki aday `e9ad90a250dcac41e0ac26bc390669865b82cd97`; ilk aday `fa0c9c2003acf70952ef6fe85de6e5fad7b6f9f9`.
- Bu belge **geliştirici kaydıdır**. Fable kendi değişikliğini bağımsız kabul saymaz. Çapraz denetim, ortak katkı, geliştirici testi ve gerçek cihaz kanıtı aşağıda ayrı sütun/bölümlerdedir.
- Gizli tohum istenmedi, açılmadı, kullanılmadı; yeni tohum ya da taahhüt oluşturulmadı; gizli koşu başlatılmadı. Özel bağlantı, erişim anahtarı, oyuncu kaydı bu dizinde ve depoda yoktur.
- Eski adayların sonuçları bu adaya taşınmadı: aşağıdaki "Test SHA" sütunu ölçümün gerçekten koştuğu commit'tir. `e9ad90a2` ve `fa0c9c20` dizinleri ve denetim dönemi tarihçede korunur.

## 0. Aday tarihçesi (düzeltilmiş beyan)

| Zaman (UTC, 18.12.2026) | Olay |
|---|---|
| 00:41:04 | `fa0c9c20` commit'i (ürün dalı) |
| 01:00:46 | Rapor dalında `ADAY.md` ilk kez `fa0c9c20` ile "HAZIR" kaydedildi (`be6d836d`) |
| 01:04:32 | `e9ad90a2` (tek satır `kayitSekli` düzeltmesi) ürün dalına geldi |
| 01:43:56 | `ADAY.md` `e9ad90a2`'ye güncellendi (`39730d69`) |
| sonra | Astra 2 ve Neon raporlarını **`fa0c9c20`** üzerinde verdi (`team-b/p8-v7-astra2`, `team-b/p8-v7-neon`, dizin `docs/P8_V7/fa0c9c20…/`); Astra 2 ayrıca `fa0c9c20..e9ad90a2` farkını hedefli denetledi (`v7_kayit_sekli` geçti, ortak kurallar/denge/Unity değişmedi) |

Önceki kayıtta "ilk aday denetçi dalları açılmadan önce geri çekildi" denmişti. Bu, aday kaydı yapıldıktan **sonra** ürünün değiştiğini doğru yansıtmıyordu (A2-01). Düzeltilmiş beyan: denetim `fa0c9c20` üzerinde başladı; `fa0c9c20..e9ad90a2` farkı yalnız `oyun-son/js/api.js` `kayitSekli` satırı ve testidir; `e9ad90a2..83c66c0c` farkı §2'deki düzeltmelerdir; `83c66c0c..70ddd412` yalnız efekt eşlemesi özeti. Denetçi sonuçları bu nedenle yalnız `fa0c9c20` için geçerlidir; P9-R hedefli yeniden doğrulaması `83c66c0c` üzerinde yapılmalıdır.

## 1. P8-T bulgu eşlemesi (Astra 2 + Neon, özgün kimlikler)

Kaynaklar: `team-b/p8-v7-neon` → `docs/P8_V7/fa0c9c2003acf70952ef6fe85de6e5fad7b6f9f9/NEON.md`; `team-b/p8-v7-astra2` → aynı dizinde `ASTRA2.md` (iki rapor da `fa0c9c20` için).

| Bulgu | Önem | Karar | Düzeltme SHA | Test SHA | Komut → çıkış kodu | Sonuç | Kanıt yolu |
|---|---|---|---|---|---|---|---|
| NEON-V3-01 · 1-2 Otomatik dalga 2'de `reading 'position'` | Yüksek | Hata yeri pakette `js/fx.js` şimşek levhası yönlendirmesi (`orientAlong`) olarak daraltıldı; bütün çağrılar korumalı göründü, kök neden kanıtlanamadı. Savunmacı koruma eklendi | `83c66c0c` | `e9ad90a2` paketi + çalışma ağacı (yeniden üretme), `83c66c0c` (regresyon) | 1-1/1-2/1-2/1-3 Otomatik, 667×375: (a) dd_oto=1 öğretici atlanmış ve açık; (b) savaş içinde #bauto rastgele aç/kapa 400–700 ms, hız 1 ve 3; (c) dd_gfx=low/high; (d) öğretici açık + aç/kapa → hepsi zafer, JS hatası 0 | **Yeniden üretilemedi**; koruma var; **AÇIK** (P9-R'de Astra adımla yeniden dener) | `kanit/neon_v3_01_yeniden_uretim.txt` |
| NEON-V3-02 · 667×375 öğretici spot ışığı Sefer'de Kapat ✕'yi örtüyor | Orta | Öğretici dokunma engeli (`#tut .tblk`) altındaki pencere ×/kapat düğmesine dokunuşu iletir | `83c66c0c` | `83c66c0c` | `node test/tarayici/p8_v3.js <halk> <çıktı>` (667×375) → 0; negatif kontrol `e9ad90a2` → 1 | Geçti (iki halk); eski adayda KALDI | `kanit/p8_v3_*.json` |
| NEON-V3-03 · Çanta ayrıntı etiketi kırpılıyor/yatay kaydırma; "Otomati"; baloncuk "Oto ✓" üstünde; dalga 3 isimlikler | Orta/Düşük | Çanta `.ivmeta .chip` satır kırar; `#bauto` dar ekranda 9,5 px | `83c66c0c` | `83c66c0c` | `p8_v3.js` (Çanta scrollWidth ≤ clientWidth) → 0; negatif kontrol `e9ad90a2` → 1 | Çanta geçti; Otomatik yazısı CSS ile küçültüldü (ölçümle kanıtlanmadı); baloncuk ve isimlik çakışması **AÇIK** | `kanit/p8_v3_*.json` |
| A2-01 · Aday incelemeden sonra değişti | Yüksek | Beyan §0'da düzeltildi; ret/onarım, kota, göç ve paket bu adayda yeniden koşuldu | belge | `83c66c0c` | `bash test/calistir.sh tarayici` → özet; `v7_kayit_sekli.mjs` → 0; Yapıt temiz klon zinciri | §3 | `kanit/regresyon_ozet.txt` |
| A2-02 · m06/m35 "Göreve git" Örs'ü açıyor; m06 metni kaldırılmış tozu vaat ediyor | Orta | `GO.anvil` m06/m35 için `ACT.breakWin` (Örs kilidi aynı); m06 metni TR/EN | `83c66c0c` | `83c66c0c` | `p8_v3.js` → 0 (iki halk: m06, m35 → "Parçala ya da Sat"); negatif kontrol `e9ad90a2` → 1 ("Örs") | Geçti | `kanit/p8_v3_*.json` |
| A2-03 · PATH_KIT anahtarları SKILLS'te yok | Düşük | Anahtarlar (`a1…a4`, `p1…p3`) beceri kimliği değil, yolun yuva etiketleri; yol becerileri P35 kararıyla (`pm`/`master` etkin değil) açılmıyor, `bestLoadout` ağaç yedeğini kullanıyor. Silme/yeniden yazma tasarım kararıdır | — | `83c66c0c` | `test/birim/kitsecici.mjs` → 0 | Kusur yok; etkin ağaç önceliğine ayrı test **AÇIK** (öneri) | `DEVIR.md` |
| A2-04 · B4 soğuk başkent | Yüksek | Bilinen D6; bu adayda yeniden ölçülmedi | — | son ölçüm `19c2c17f` paketi | `tools/perf/acilis_olc.js` | İlk ekran < 10 sn; soğuk başkent **AÇIK** | `docs/fable/kanit/v7/b4/` (ürün dalı) |
| A2-05 · Türkçe yerel ayarda `localeCompare` | Yüksek | `shared/rng.js kimlikSira` (yazdırılabilir ASCII'de ICU kök harmanlama; Unity `YerelAyarEsdegeri.AsciiSirasi` ile aynı tablo); bots, kitsecici, coop, nobet ona bağlandı | `83c66c0c` | `83c66c0c` | `node --experimental-default-type=module test/birim/p8_kimlik_sira.mjs oyun-son` → 0 (1.059.090 ASCII çifti + 360 gerçek kimlik en-US ile birebir; `LC_ALL=tr_TR.UTF-8` altında aynı) | Web geçti; Unity'de Türkçe Windows MotorTest **AÇIK** (Astra) | `kanit/p8_kimlik_sira.txt` |
| A2-06 · R29 kanıt açığı (tarihsel N200/NT40; girdiler farklı) | Yüksek | Resmî ölçüm P9-D kapsamında; gizli girdiye erişilmedi | — | — | — | **AÇIK / BLOCKED** (muhafız) | `DEVIR.md` |
| A2-07 · Han/Keşif erken Sv65; arşivde 58 satırda `kesif` alanı yok | Orta | Sapma ürün kararı gerektirir; arşiv alanı eksikliği kaydedildi | — | — | — | **AÇIK** | `DEVIR.md` |
| A2-08 · Defter düşük profil baraj ön koşulu | Orta | Bilinen; resmî araç geçmiyor | — | — | — | **AÇIK** | `docs/fable/kanit/v7/f04/defter/` |
| A2-09 · Gümüş/Platin erişimi, Parçala defteri | Orta | Tasarım kararı; değiştirilmedi | — | — | — | **AÇIK** (karar) | `DEVIR.md` |
| A2-10 · `s1_ozet_kul.py` Sv65'e 1,15 uyguluyor | Orta | Arşivdeki betik SHA256SUMS ile mühürlü, değiştirilmedi; resmî bantla (`test/denge/KS1_KABUL_TANIMI.json`: Sv30/50 [1,15; 1,30], Sv65 [1,08; 1,30], Sv65 nominal ≥ 1,10) yeniden değerlendirme betiği ve çıktısı eklendi (yeni koşu yok) | rapor dalı | arşiv satırları (`486167e0`) | `python3 -I kanit/a2_10/s1_ozet_bant.py <ozet.json> ozet_bant.json` → 0 | K1_gecti eski false → **true** (Sv65 GA [1,0921; 1,1093], nominal 1,1009) | `kanit/a2_10/` |

## 2. Değişen paylaşılan dosyalar, göç ve geri alma

- `e9ad90a2..83c66c0c` ürün farkı: `oyun-son/js/{fx,ui-anagorev,ui-kalicilik}.js`, `oyun-son/js/i18n/en-ui.js`, `oyun-son/css/{b3-g1,b3-g2}.css`, `oyun-son/shared/{anagorev,bots,coop,kitsecici,nobet,rng}.js`, paket (`index.html`, `js/pk-oyun-4b52893e04.js`, `css/pk-stil-f23700fb75.css`, `tools/paket/durum.json`), Unity JS kopyası (`unity/KorantKesit/Assets/StreamingAssets/js/shared/` aynı altı dosya), testler (`test/tarayici/p8_v3.js`, `test/birim/p8_kimlik_sira.mjs`, `test/calistir.sh`).
- Kayıt biçimi değişmedi (SAVE_V 2); göç yok. Görev ilerleme anahtarı (`break`) ve ödüller aynı; yalnız metin ve yönlendirme.
- Savaş/ekonomi kuralı değişmedi: `kimlikSira` en-US sonucunun birebiridir (birim test); replay ve motor sürümü değişmez.
- Geri alma: `git revert 83c66c0c` ardından `node tools/paket/paketle.mjs` ve `node unity/tools/js_esitle.mjs`. Kayıt etkilenmez.
- Paket özetleri (SHA-256): `index.html` `6c503a6f3d6862ecee0c5dd3cc30972d87c3c110d469525d7df2dacc19dba10e`, `js/pk-oyun-4b52893e04.js` `4b52893e04d492cf5a28bb1e3e33ee0a10e1b1e9b1a61b81253058f137f54a32`, `css/pk-stil-f23700fb75.css` `f23700fb754f96bf86605260f71ede3ac9fd19856c0501cff8664071aea91928`.

## 3. Bu adayda koşulan doğrulamalar (Test SHA gerçekten koşulan commit)

`70ddd412` = `83c66c0c` + yalnız `unity/KorantKesit/Assets/_Korant/Savas/Efekt/efekt_eslemesi.json` kaynak özeti (`git diff --stat 83c66c0c 70ddd412 -- oyun-son tools test` boş). Web paketi ve Yapıt girdileri iki SHA'da birebir aynıdır.

| Kapsam | Test SHA | Komut | Çıkış | Sonuç | Kanıt |
|---|---|---|---|---|---|
| Tam regresyon | `83c66c0c` | `bash test/calistir.sh tarayici` | özet | 89 adım GECTI (P8 V3 iki halk, `p8_kimlik_sira`, `v7_kayit_sekli`, kayıt kurtarma/göç/sekme, duman, ses, V7 F06 dahil); bilinen: EN kaynak taraması KALDI, sunucu kipi ÇALIŞTIRILAMADI | `kanit/regresyon_ozet.txt` |
| Birim testleri (41) | çalışma ağacı = `83c66c0c` içeriği | `node --experimental-default-type=module test/birim/<t>.mjs oyun-son` | 41 × 0 | Geçti | regresyon özeti `birim/*` |
| İçerik testleri | `83c66c0c` öncesi ağaç (rng değişikliği içerikte etkisiz) | `node test/icerik/*.mjs oyun-son` | 0 | adlar, bütünlük, efekt/animasyon, metin geçti; `en_anahtar` bu değişiklikle bayatlayan 0 | regresyon özeti |
| Paket | `83c66c0c` | `node tools/paket/paketle.mjs`; `test/statik/paket_taze.mjs`; `referans.mjs` | 0 | taze; referans 661 dosya, eksik 0 | `tools/paket/durum.json` |
| Ek A | `83c66c0c` | `node tools/v7/ek_a_denetim.mjs` | 0 | 50/50 bayt eş, bozuk [] | araç çıktısı |
| **JS güncelliği** (Unity kopyası) | `70ddd412` (temiz klon) | `node unity/tools/js_esitle.mjs` + `--denetle` | 0 | 80 dosya güncel; eşitleme sonrası fark 0 | `kanit/unity_uc_kontrol.txt` |
| **Efekt eşlemesi** | `70ddd412` (temiz klon) | `node unity/tools/EfektTest/efekt_eslemesi.mjs --denetle` | 0 | güncel (476/65/22). `83c66c0c`'de bayattı (fx.js özeti) → `70ddd412` ile yenilendi | aynı dosya (önceki koşu da kayıtlı) |
| **Node–Jint eşliği** | `70ddd412` (temiz klon) | `dotnet run -c Release` MotorTest / SavasTest / EfektTest; `dotnet test` ArayuzTest / SavasArayuzTest | 0 | MotorTest bit bit aynı; SavasTest 143.530; EfektTest 2.738 / 0 hata; 189/189; 56/56 | aynı dosya |
| Özel Yapıt üretimi | `83c66c0c` (temiz klon) | `tools/yapit/uret.mjs`, `partiler.mjs`, `dogrula.mjs --tarayici` | 0 / 0 / 0 | 7/7 tarayıcı koşusu (iki halk; 1280×800, 667×375, 390×844, katı kip), hata 0; yeniden üretim aynı; manifest `783a515d0476f6a6830776f1062db014c02a7cebea41462bba9a4c7f4ba4001e`; kaynak özeti `9e32aa98cde5…` (661 dosya) | `kanit/yapit_uretim.txt`, `kanit/yapit_dogrulama.txt` |
| Yapıt bulut testi | `83c66c0c` derlemesi | `node tools/yapit/bulut_test.mjs <derleme> <çıktı>` | 0 | geçti | `kanit/yapit_bulut_test.json` |

## 4. Kaynak – paket – özel Yapıt ilişkisi, kayıt aktarımı, oyuncu hakları

- Kaynak → paket: `paketle.mjs` `index.html`, `js/pk-oyun-4b52893e04.js`, `css/pk-stil-f23700fb75.css` (özetler §2). Paket → Yapıt: `uret.mjs` derlemesi `kimlik.json` içinde `commit_tam = 83c66c0c…` ve kaynak özeti `9e32aa98cde5…` taşır (`70ddd412` aynı girdi).
- **Özel Yapıt bu adaya güncellenmedi.** Güvenli kimlik: sahibin hesabındaki "Korant Online" Yapıtı, sürüm `1797558204-d582`, `e9ad90a2` derlemesi (448 dosya). Bu oturumda sunucu Yapıtın paylaşım durumunu **herkese açık** bildirdi; talimat kamuya açık yayını yasakladığı için yeni sürüm gönderilmedi. Erişim sahibi tarafından yeniden özele alınırsa aynı derleme (`tools/yapit/` zinciri, yukarıdaki komutlar) yüklenebilir. Bağlantı ve kimlik (slug) depoya yazılmaz.
- Kayıt aktarımı: kayıt biçimi değişmedi (SAVE_V 2), göç yok; `e9ad90a2` Yapıtındaki kayıt bu adayda aynen açılır (regresyondaki kayıt kurtarma/göç/sekme turu ve `v7_kayit_sekli` geçti). Gerçek oyuncu kaydı kullanılmadı.
- Oyuncu hakları: ödül, görev ilerleme anahtarı (`break`), fiyat ve ekonomi kuralları değişmedi; kazanılmış eşya/akçe/taş etkilenmez.

## 5. Ayrım: kim neyi doğruladı

| Tür | Bu aday için durum |
|---|---|
| Geliştirici testi (Fable) | §3 — bağımsız kabul değildir |
| Ortak katkı | Yok (Astra'nın web dalına yazma yetkisi yok; Unity dalına Fable yazmadı) |
| Çapraz denetim | Unity: Fable → `UNITY_CAPRAZ.md` (`6456a881`). Web: Astra 2 / Neon yalnız `fa0c9c20` için; bu aday için P9-R **bekliyor** |
| Gerçek cihaz | Yok (yalnız Chromium mobil emülasyonu) |
| P9-D | **BLOCKED**: bağımsız muhafız, dış ön kayıt ve tek gerçek koşu kanıtı yok. Fable gizli girdiye erişmedi, tohum/taahhüt üretmedi, gizli koşu başlatmadı |

Nihai kabul ilan edilmez.


> **Tarihsel (18.12.2026):** Bu dizin yerini `e28ff7a3` adayına bıraktı (NEON-V3-01 kök neden düzeltmesi). Güncel kayıt `docs/P8_V7/e28ff7a34637dd27bcb8da4672e15560d99c424b/`. Buradaki "orientAlong tek korumasız erişim" tespiti yanlıştır.
