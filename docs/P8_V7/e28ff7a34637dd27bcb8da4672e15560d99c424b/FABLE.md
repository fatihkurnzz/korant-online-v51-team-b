# P8 V7 · Fable geliştirici kanıt dizini — inceleme adayı `e28ff7a34637dd27bcb8da4672e15560d99c424b`

- Ürün dalı `team-b/batu-devam`, aday SHA **`e28ff7a34637dd27bcb8da4672e15560d99c424b`** (18.12.2026). Zincir: `83c66c0c` (P8 düzeltmeleri) → `70ddd412` (efekt eşlemesi özeti) → `e28ff7a3` (NEON-V3-01 kök neden düzeltmesi + `p8_isik.js`). Önceki aday `e9ad90a250dcac41e0ac26bc390669865b82cd97`; ilk aday `fa0c9c2003acf70952ef6fe85de6e5fad7b6f9f9`.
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

Önceki kayıtta "ilk aday denetçi dalları açılmadan önce geri çekildi" denmişti. Bu, aday kaydı yapıldıktan **sonra** ürünün değiştiğini doğru yansıtmıyordu (A2-01). Düzeltilmiş beyan: denetim `fa0c9c20` üzerinde başladı; `fa0c9c20..e9ad90a2` farkı yalnız `oyun-son/js/api.js` `kayitSekli` satırı ve testidir; `e9ad90a2..83c66c0c` farkı §2'deki düzeltmelerdir; `83c66c0c..70ddd412` yalnız efekt eşlemesi özeti; `70ddd412..e28ff7a3` `js/fx.js` ışık imleci, paket, eşleme özeti, `p8_isik.js`. Denetçi sonuçları bu nedenle yalnız `fa0c9c20` için geçerlidir; P9-R hedefli yeniden doğrulaması `83c66c0c` üzerinde yapılmalıdır.

## 1. P8-T bulgu eşlemesi (Astra 2 + Neon, özgün kimlikler)

Kaynaklar: `team-b/p8-v7-neon` → `docs/P8_V7/fa0c9c2003acf70952ef6fe85de6e5fad7b6f9f9/NEON.md`; `team-b/p8-v7-astra2` → aynı dizinde `ASTRA2.md` (iki rapor da `fa0c9c20` için).

| Bulgu | Önem | Karar | Düzeltme SHA | Test SHA | Komut → çıkış kodu | Sonuç | Kanıt yolu |
|---|---|---|---|---|---|---|---|
| NEON-V3-01 · 1-2 Otomatik dalga 2'de `reading 'position'` | Yüksek | **Yeniden üretilen neden (Neon akışında doğrulama P9-R'de):** `js/fx.js` `rebuildLights` grafik kademesi düşünce efekt ışığı dizisini kısaltıyor (yüksek 2 → orta 1) ama imleci (`lcur`) sıfırlamıyordu; sonraki `flashLight` tanımsız ışığa `position` yazıyor, beklenen efekt sözü çözülmüyor, savaş düğmeleri kilitleniyor. Kademe Otomatik grafikte yavaş görüntüde savaş içinde düşebilir; ışık imleci modül düzeyinde olduğundan savaşlar arasında (başkentte Ayarlar → Grafik yüksek → orta) yapılan değişiklik de sonraki savaşın ilk parlamasında aynı hatayı verir. Düzeltme: imleç yeniden kurulumda sıfırlanır ve dizinin boyuna kısılır. (`83c66c0c`'deki `orientAlong` koruması zararsız ek önlemdir; önceki "tek korumasız erişim orientAlong" tespiti yanlıştı: `flashLight` satırı gözden kaçmıştı.) | `e28ff7a3` | `e28ff7a3` | `node test/tarayici/p8_isik.js <çıktı>` → 0 (yüksek→orta→düşük→yüksek, parlama hatasız); negatif kontrol düzeltmesiz kopya (`70ddd412`) → 1, hata metni birebir `Cannot read properties of undefined (reading 'position')`. Sabit kademeli akış denemeleri (low/high, Otomatik aç/kapa, öğretici) hatasızdı; Neon'un tam akışı uçtan uca yeniden üretilmedi, hata metni ve yığın konumu birebir eşleşti | Geçti | `kanit/p8_isik_*.json`, `kanit/neon_v3_01_yeniden_uretim.txt` |
| NEON-V3-02 · 667×375 öğretici spot ışığı Sefer'de Kapat ✕'yi örtüyor | Orta | Öğretici dokunma engeli (`#tut .tblk`) altındaki pencere ×/kapat düğmesine dokunuşu iletir. Gerçek ekranda ölçüldü: 667×375, iki halk, öğretici Adım 4/13 "İlk av" (kayıt kopyasında `tut.s=3`, başkentten SAVAŞ → Sefer): ✕ merkezinde (643,22) üst katman `div.tblk` (baloncuk değil), altında `button.x`; gerçek dokunuşla (`touchscreen.tap`) pencere kapandı, öğretici "SAVAŞ → Sefer" adımına döndü, JS hatası 0. `p8_v3.js` ayrıca Görevler penceresinde aynı yolu sınar. Anlatıcı baloncuğu (`.tbub`) ✕'yi örtseydi düzeltme kapsamazdı; bu ekranda örtmüyor | `83c66c0c` | `83c66c0c` | `node test/tarayici/p8_v3.js <halk> <çıktı>` (667×375) → 0; negatif kontrol `e9ad90a2` → 1 | Geçti (iki halk, gerçek Sefer 4/13 dahil); eski adayda KALDI | `kanit/p8_v3_*.json`, `kanit/neon_v3_02_sefer_{sancak,ocak}.json` (betik `kanit/neon_v3_02_sefer.js`) |
| NEON-V3-03 · Çanta ayrıntı etiketi kırpılıyor/yatay kaydırma; "Otomati"; baloncuk "Oto ✓" üstünde; dalga 3 isimlikler | Orta/Düşük | Çanta `.ivmeta .chip` satır kırar; `#bauto` dar ekranda 9,5 px | `83c66c0c` | `83c66c0c` | `p8_v3.js` (Çanta scrollWidth ≤ clientWidth) → 0; negatif kontrol `e9ad90a2` → 1 | Çanta geçti; Otomatik yazısı CSS ile küçültüldü (ölçümle kanıtlanmadı); baloncuk ve isimlik çakışması **AÇIK** | `kanit/p8_v3_*.json` |
| A2-01 · Aday incelemeden sonra değişti | Yüksek | Beyan §0'da düzeltildi; ret/onarım, kota, göç ve paket bu adayda yeniden koşuldu | belge | `83c66c0c` | `bash test/calistir.sh tarayici` → özet; `v7_kayit_sekli.mjs` → 0; Yapıt temiz klon zinciri | §3 | `kanit/regresyon_ozet.txt` |
| A2-02 · m06/m35 "Göreve git" Örs'ü açıyor; m06 metni kaldırılmış tozu vaat ediyor | Orta | `GO.anvil` m06/m35 için `ACT.breakWin` (Örs kilidi aynı); m06 metni TR/EN (metin tarayıcı testinde doğrulanmıyor: `gorevMetin` alanı boş döner; kaynakta `shared/anagorev.js:56` ve `js/i18n/en-ui.js`, içerik testleri `metin`/`en_anahtar` geçti) | `83c66c0c` | `83c66c0c` | `p8_v3.js` → 0 (iki halk: m06, m35 → "Parçala ya da Sat"); negatif kontrol `e9ad90a2` → 1 ("Örs") | Geçti | `kanit/p8_v3_*.json` |
| A2-03 · PATH_KIT anahtarları SKILLS'te yok | Düşük | Anahtarlar (`a1…a4`, `p1…p3`) beceri kimliği değil, yolun yuva etiketleri; yol becerileri P35 kararıyla (`pm`/`master` etkin değil) açılmıyor, `bestLoadout` ağaç yedeğini kullanıyor. Silme/yeniden yazma tasarım kararıdır | — | `83c66c0c` | `test/birim/kitsecici.mjs` → 0 | Kusur yok; etkin ağaç önceliğine ayrı test **AÇIK** (öneri) | `DEVIR.md` |
| A2-04 · B4 soğuk başkent | Yüksek | Bilinen D6; bu adayda yeniden ölçülmedi | — | son ölçüm `19c2c17f` paketi | `tools/perf/acilis_olc.js` | İlk ekran < 10 sn; soğuk başkent **AÇIK** | `docs/fable/kanit/v7/b4/` |
| A2-05 · Türkçe yerel ayarda `localeCompare` | Yüksek | `shared/rng.js kimlikSira` (yazdırılabilir ASCII'de ICU kök harmanlama; Unity `YerelAyarEsdegeri.AsciiSirasi` ile aynı tablo); bots, kitsecici, coop, nobet ona bağlandı | `83c66c0c` | `83c66c0c` | `node --experimental-default-type=module test/birim/p8_kimlik_sira.mjs oyun-son` → 0 (1.059.090 ASCII çifti + 360 gerçek kimlik en-US ile birebir; `LC_ALL=tr_TR.UTF-8` altında aynı) | Web geçti; Unity'de Türkçe Windows MotorTest **AÇIK** (Astra) | `kanit/p8_kimlik_sira.txt` |
| A2-06 · R29 kanıt açığı (tarihsel N200/NT40; girdiler farklı) | Yüksek | Resmî ölçüm P9-D kapsamında; gizli girdiye erişilmedi | — | — | — | **AÇIK / BLOCKED** (muhafız) | `DEVIR.md` |
| A2-07 · Han/Keşif erken Sv65; arşivde 58 satırda `kesif` alanı yok | Orta | Sapma ürün kararı gerektirir; arşiv alanı eksikliği kaydedildi | — | — | — | **AÇIK** | `DEVIR.md` |
| A2-08 · Defter düşük profil baraj ön koşulu | Orta | Bilinen; resmî araç geçmiyor | — | — | — | **AÇIK** | `docs/fable/kanit/v7/f04/defter/` |
| A2-09 · Gümüş/Platin erişimi, Parçala defteri | Orta | Tasarım kararı; değiştirilmedi | — | — | — | **AÇIK** (karar) | `DEVIR.md` |
| A2-10 · `s1_ozet_kul.py` Sv65'e 1,15 uyguluyor | Orta | Arşivdeki betik SHA256SUMS ile mühürlü, değiştirilmedi; resmî bantla (`test/denge/KS1_KABUL_TANIMI.json`: Sv30/50 [1,15; 1,30], Sv65 [1,08; 1,30], Sv65 nominal ≥ 1,10) yeniden değerlendirme betiği ve çıktısı eklendi (yeni koşu yok) | rapor dalı | arşiv satırları (`486167e0`) | `python3 -I kanit/a2_10/s1_ozet_bant.py <ozet.json> ozet_bant.json` → 0 | K1_gecti eski false → **true** (Sv65 GA [1,0921; 1,1093], nominal 1,1009) | `kanit/a2_10/` |

| Öncelik: ilk ilerleme (yeni karakter → öğretici → 1-1…1-3 → başkent) | — | Ayrı bulgu yok | — | `e28ff7a3` | regresyon duman iki halk, `p8_v3.js`, Otomatik denemeleri (`kanit/neon_v3_01_yeniden_uretim.txt`) | Geçti (emülasyon); gerçek cihaz yok | `kanit/regresyon_ozet.txt` |
## 2. Değişen paylaşılan dosyalar, göç ve geri alma

- `e9ad90a2..83c66c0c` ürün farkı: `oyun-son/js/{fx,ui-anagorev,ui-kalicilik}.js`, `oyun-son/js/i18n/en-ui.js`, `oyun-son/css/{b3-g1,b3-g2}.css`, `oyun-son/shared/{anagorev,bots,coop,kitsecici,nobet,rng}.js`, paket, Unity JS kopyası (`unity/KorantKesit/Assets/StreamingAssets/js/shared/` aynı altı dosya), testler (`test/tarayici/p8_v3.js`, `test/birim/p8_kimlik_sira.mjs`, `test/calistir.sh`).
- `83c66c0c..70ddd412`: yalnız `unity/KorantKesit/Assets/_Korant/Savas/Efekt/efekt_eslemesi.json` kaynak özeti.
- `70ddd412..e28ff7a3`: `oyun-son/js/fx.js` (ışık imleci, 3 satır), paket (`index.html`, `js/pk-oyun-4344b97211.js`, `tools/paket/durum.json`), efekt eşlemesi özeti, `test/tarayici/p8_isik.js`, `test/calistir.sh`.
- Kayıt biçimi değişmedi (SAVE_V 2); göç yok. Görev ilerleme anahtarı (`break`) ve ödüller aynı; yalnız metin ve yönlendirme.
- Savaş/ekonomi kuralı değişmedi: `kimlikSira` en-US sonucunun birebiridir (birim test); replay ve motor sürümü değişmez. `fx.js` yalnız görsel efekt ışığıdır, sonuca etkisi yok (Node–Jint eşliği bit bit aynı).
- Geri alma: `git revert e28ff7a3 70ddd412 83c66c0c` ardından `node tools/paket/paketle.mjs`, `node unity/tools/js_esitle.mjs`, `node unity/tools/EfektTest/efekt_eslemesi.mjs`. Kayıt etkilenmez.
- Paket özetleri (SHA-256, `e28ff7a3`): `index.html` `1c4ec4c226daca2d69e9126b29f6bd35495967fd4d574516649d32d6247f72a2`, `js/pk-oyun-4344b97211.js` `4344b972113d5dd1be24f8bd4becdefc78e6eba1691a6ce518df9eee4a79564a`, `css/pk-stil-f23700fb75.css` `f23700fb754f96bf86605260f71ede3ac9fd19856c0501cff8664071aea91928`.

## 3. Bu adayda koşulan doğrulamalar (Test SHA gerçekten koşulan commit)

Tümü aday `e28ff7a3` üzerinde koşuldu (temiz klon olanlar belirtildi). Önceki `83c66c0c`/`70ddd412` koşuları (89 adım, Yapıt manifest `783a515d…`) tarihsel kayıttır, bu adaya taşınmaz.

| Kapsam | Test SHA | Komut | Çıkış | Sonuç | Kanıt |
|---|---|---|---|---|---|
| Tam regresyon | `e28ff7a3` | `bash test/calistir.sh tarayici` | özet | 90 adım GECTI (P8 V3 iki halk, P8 efekt ışığı kademe geçişi, `p8_kimlik_sira`, `v7_kayit_sekli`, kayıt kurtarma/göç/sekme, duman, ses, V7 F06, birim ve içerik testleri dahil); bilinen: EN kaynak taraması KALDI, sunucu kipi ÇALIŞTIRILAMADI | `kanit/regresyon_ozet.txt` |
| NEON-V3-01 kök neden | `e28ff7a3` / negatif `70ddd412` | `node test/tarayici/p8_isik.js <çıktı>` | 0 / 1 | düzeltmeli hatasız; düzeltmesiz `reading 'position'` | `kanit/p8_isik.json`, `kanit/p8_isik_negatif_70ddd412.json` |
| P8 V3 (A2-02, NEON-V3-02/03) | `e28ff7a3` / negatif `e9ad90a2` | `node test/tarayici/p8_v3.js <halk> <çıktı>` | 0 / 1 | geçti; eski adayda üçü de başarısız | `kanit/p8_v3_*.json` |
| Paket | `e28ff7a3` | `paketle.mjs`; `test/statik/paket_taze.mjs`; `referans.mjs` | 0 | taze; referans 661 dosya, eksik 0 | `tools/paket/durum.json` |
| Ek A | `e28ff7a3` | `node tools/v7/ek_a_denetim.mjs` | 0 | 50/50 bayt eş, bozuk [] | araç çıktısı |
| **JS güncelliği** (Unity kopyası) | `e28ff7a3` (temiz klon) | `node unity/tools/js_esitle.mjs` + `--denetle` | 0 | 80 dosya güncel; fark 0 | `kanit/unity_uc_kontrol.txt` |
| **Efekt eşlemesi** | `e28ff7a3` (temiz klon) | `node unity/tools/EfektTest/efekt_eslemesi.mjs --denetle` | 0 | güncel (476/65/22) | aynı dosya |
| **Node–Jint eşliği** | `e28ff7a3` (temiz klon) | `dotnet run -c Release` MotorTest / SavasTest / EfektTest; `dotnet test` ArayuzTest / SavasArayuzTest | 0 | MotorTest bit bit aynı; SavasTest 143.530 denetim; EfektTest 2.738 / 0 hata; 189/189; 56/56 | aynı dosya |
| Özel Yapıt üretimi | `e28ff7a3` (temiz klon) | `tools/yapit/uret.mjs`, `partiler.mjs`, `dogrula.mjs --tarayici` | 0 / 0 / 0 | 7/7 tarayıcı koşusu (iki halk; 1280×800, 667×375, 390×844, katı kip), hata 0; yeniden üretim aynı; manifest `4b264312769148b57516ada723b00707fbca51cced4d7652e693c03edad760cd`; kaynak özeti `0070b1d20596b994a8a091d881e33247bb53eb36168ca43b9f6632bad5548e15` | `kanit/yapit_uretim.txt`, `kanit/yapit_dogrulama.txt` |
| Yapıt bulut testi | `e28ff7a3` derlemesi | `node tools/yapit/bulut_test.mjs <derleme>` | 0 | geçti | `kanit/yapit_bulut_test.json` |

## 4. Kaynak – paket – özel Yapıt ilişkisi, kayıt aktarımı, oyuncu hakları

- Kaynak → paket: `paketle.mjs` (özetler §2). Paket → Yapıt: `uret.mjs` derlemesi `kimlik.json` içinde `commit_tam = e28ff7a3…` ve kaynak özeti `0070b1d2…` taşır.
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

