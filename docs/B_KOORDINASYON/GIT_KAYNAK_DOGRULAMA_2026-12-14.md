# Kaynak erişimi, bütünlük ve hedefli çalışma testi kapanışı — 14.12.2026

## Sabit kapsam
Denetim pini a1720197fef000e95b669d8bc8811f725b2968c0, 17:52:40 TRT; 27 Astra commit, 9853 ağaç girdisi, 9157 blob. Denetim kapsamı oyun-son / sunucu / test / tools altındaki 1736 blob. Daha önce 76 uzak dalın kök yapısı incelendi. Bu rapor 76 dalın tüm geçmişinin veya 9157 blobun tamamının manuel semantik satır denetimi değildir. Son uzak ürün kontrolünde HEAD 31f0f59975fb59d7c893308705a9a0ac691f47a9 olmuştu; bu rapor yeni HEAD için otomatik kabul değildir.

## Erişim engelinin aşılması
Yerel Git klonunda DNS engeli devam etti. Drive [kaynak arşivi](https://drive.google.com/drive/folders/18j8pEbPq_F6tzZ-Zw8fb0vehvjhVx7ng) (4d2cce98204c25ded3fdcb5cdccc9e112e58604f) 11/11 ZIP SHA256 ve CRC; kayıtlı 1704/1704 dosyada boyut, SHA256 ve Git blob SHA eşliği. Bir envanter dışı tarihsel referans PNG kapsam dışında bırakıldı. Güncel tree ile karşılaştırma: 1651 tam eş (1242 oyun, 7 sunucu, 229 test, 173 araç), 85 delta. 85 deltadan 73 metin gerçek GitHub içeriği/UTF8 boyut/blob metadata ile alındı, 10 ikili dosyanın gerçek baytlarına erişildi. İki holdout ön kontrol betiği önceki korumalı ayrım gereği açılmadı. 1734/1736 erişim. Üç güncel JS (ui-rehber, combat, ui-town) eski arşiv + Git farkından yerel yeniden kuruldu; özgün Git blob SHA'ları doğrulandı. Böylece 1654 yerel tam eş, 80 yalnız uzak içerik erişimi, 2 ayrı. 79 shared JS ve 4 sunucu mjs güncel eş. Kaynak erişimi ile manuel kod incelemesi ve runtime kabul ayrı.

## Otomatik kaynak kontrolü
- 523 JS sözdizimi (520 + yeniden kurulan 3), 142 Python AST, 82 yerel JSON, 16 shell sözdizimi: hata 0. 63 CSS dosyası sayıldı, tam CSS parser/ekran testi değil. İlk 520 JS 60606 satır. İlave 73 uzak metin dosyasının Git metadata ve bayt uzunlukları eş; seçili literal import kontrolü ve 7 delta JSON parse geçti.
- İlk yerel literal import taramasındaki 40 farklı eksik yolun 28'i sabit güncel ağacında mevcut (arşiv delta); 12'si tarihsel oyun-son/_tasarim yardımcıları (7) ve test/kabul/a01/A01_ONCESI kısmi tarihsel fixture (5). Bunlar yayın modülü eksikliği değildir. Dinamik import ve tarihsel yardımcıların çalıştırılabilirliği bu regex kontrolüyle tam kanıtlanmaz. TypeScript checkJs çıkarımları PASS sayılmadı; pg bağımlılığı yerelde yok.
- 499/511 gerçek yayın; 12 yer. [durum.json](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/a1720197fef000e95b669d8bc8811f725b2968c0/tools/paket/durum.json) 313 girdi yolu mevcut, 158/158 çıktı SHA256 eş (154 doğrulanmış değişmez arşiv + 4 uzak ham çıktı yeniden SHA256). Ekstra eski pk çıktısı ve eksik yol yok. KaynakKarmasi toplamı ve tam paket_taze koşusu yapılmadı; çıktı hash eşliği kaynak tazeliği kabulü değildir.
- Altı delta bin tam SHA256/uzunluk eş: astra 9663276/267 parça; kit 3656136/62; form 1161754/6; poz_sancak 1664070/24; poz_ocak 1762498/24; simge 241212/13. 396 WebP başlık ve aralık kontrolü geçti; 383 ayrı parça manifest SHA256 eş. Diğer dört delta WebP gerçek bayt ve uzunluk erişimi sağlandı, tam decode/estetik değerlendirme yapılmadı.

## 24 ayrı seçili test
22 atlamasız RC0, 1 kısmi RC0 (7 MemoryStore PASS, 7 PostgreSQL SKIP), 1 eski arayüz beklentisi RC1. İlk b06 ve b07 çalıştırmaları yerel eksik güncel dosya nedeniyle tamamlanmadı; üç dosyanın özgün hash ile geri kurulmasından sonra yeniden koşuldu.
Atlamasız PASS: arti_tavani, b04_nobet_haftalik, b05_arbitraj_nufus, b07_hiz_yol_metin, b2_ekonomi_koruma, cekilme_yenilgi, cevrimici_odul, ganimet_onizleme, h1_contract, h1_sources, hizliav_jeton, katki, kesif_hizliav, kitsecici, koz_sabit, ls93_olay, posta_sil, replay_kayit, savas_otorite, v51_gunluk_cark_koleksiyon, xp_goc, zindan_onizleme.
Seçili kanıt: XP göçü 1541 kontrol/201 kayıt; eski replay 1024 kayıt (v11/v19/v82/v90); H1 contract 6, sources 3, sabit Köz 4; HTTP savaş otoritesi 4; b07 8. Bunlar bağımsız nihai R28/R29/H1/Köz, Chromium, performans veya PostgreSQL kabulü değildir.

## F02/F01/F07 mevcut kümeye bağlanan bulgular
| Kimlik | Kaynak ve kanıt | İşlem |
|---|---|---|
| KD-01 | [sunucu/auth.mjs:40–72](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/a1720197fef000e95b669d8bc8811f725b2968c0/sunucu/auth.mjs#L40-L72): gerçek auth fonksiyonları, sentetik yerel hesap ve kontrollü eşzamanlılık deneyinde 10 oturum sınırı 13'e çıktı. | F02 oturum oluşturma/temizleme atomikliği. Mevcut sınırı değiştirme, MemoryStore/PG ve çok süreçli yarış testi. |
| KD-02 | [sunucu/auth.mjs:64–90](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/a1720197fef000e95b669d8bc8811f725b2968c0/sunucu/auth.mjs#L64-L90): kontrollü yerel deneyde şifre değişiminden önce doğrulanmış ancak tamamlanmamış giriş, değişim sonrasında geçerli oturum oluşturdu; eski mevcut oturum geçersiz, yeni şifre oturumu geçerli. Bu, şifre değişiminden sonra başlatılan eski şifreli giriş deneyi değildir. | F02 kimlik bilgisi sürümü ve oturum iptal/oluşturma tutarlılığı. Yetkili şifre değişiminden sonra gecikmiş eski doğrulama yeni oturum vermemeli. PG ve bellek eşliği. |
| KD-03 | [test/birim/b06_ors.mjs:34–48](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/a1720197fef000e95b669d8bc8811f725b2968c0/test/birim/b06_ors.mjs#L34-L48): güncel kaynakla 3 kontrol geçti, satır36 Su Ver önizleme başlığını bekleyerek RC1. | F01/F07 onaylı kaldırma kararına uyumsuz eski assertion; eski kayıt/eşya gücü/uygun davranış testlerini koru; kaldırılan normal UI ve sunucu eylemlerini geri açma. |
| KD-04 | 12 literal eksik hedef, yalnız tarihsel tasarım araçları ve kısmi tarihsel A01 fixture. | F07 kaynak/test araçları kapsamı; gerçekten kullanılan koşucuların bağımlılıklarını doğrula; tarihsel artefaktları sebepsiz üretim koduna taşıma. |

KD-01/02 gerçek işlevler üzerinde yerel kontrollü reproduksiyon, canlı saldırı veya gerçek kullanıcı hesabı değil. Bunlar mevcut F02 yarış/güvenlik kümesine ek kanıt; ayrı yeni ağır denetim yok. KD-03 eski test sözleşmesi değişikliği, ürün regresyonu olarak işaretlenmez. Önceki SD/GD ve mevcut tüm kullanıcı kararları korunur.

## Sonuç ve sınır
Kaynak edinimi ve bu sabit sürümdeki hedefli statik/işlev kontrolü kapatıldı. Bütün Git tarihinin ve her dosyanın insan düzeyinde satır satır mantık incelemesi tamamlanmış değildir. İki holdout aracı korumalı ayrıdır, yerel PG altyapısı ve tam güncel çalışma ağacı/gerçek ekran kabulü bu koşuda yoktur. B1 özgün ZIP hâlâ tarihsel arşiv açığı. Ürün kodu değiştirilmedi, Fable erken başlatılmadı, hiçbir nihai kabul ilan edilmedi. Astra nihai grafik teslimi → Fable F01–F07 → P7–P10. Yeni commitler bu pinin dışındadır.


## 14.12.2026 — Devralan koordinatör: PostgreSQL eksik koşusunun tamamlanması

- Ürün gözlemi: `da259f7b9f4be40aabdf09cba94143016fb46262`. Önceki `a1720197` sabit kanıtının sunucu ve ortak motor girdileri güncel ürünle aynı ağaçlarda: sunucu `1cebf27794f9dd5abf52b0336d3c2e84ee955213`, test `6b9c9eff03751bb0d21c2554e841f22f58526e3a`, oyun-son/shared `b29772774652e6a8d554b285d139725afb0c2e19`. Önceki yerel doğrulama manifestiyle 79/79 ortak kaynak, 7/7 sunucu ve 7/7 test/sunucu dosyasının SHA256 ve Git blob SHA eşliği yeniden doğrulandı. Bu, güncel grafik/arayüz kaynaklarının tam denetimi değildir.
- Drive'dan 11 kaynak ZIP, 7 PostgreSQL parça ZIP ve metadata ZIP geri alındı. 11/11 ve 8/8 ZIP hash, 7/7 PostgreSQL parça hash ve birleştirilen imaj hash geçti. Mevcut Node 22.16.0 ve çevrimdışı npm ci (pg 8.13.1, 13 paket) kullanıldı; PostgreSQL 16.16 yerel, izole, yalnız 127.0.0.1 üzerinde gerçek geçici test veritabanında çalıştı. Kamu sistemi/verisi kullanılmadı; ürün kodu değişmedi.
- Önceden kısmi `test/sunucu/yaris.test.mjs` gerçek PG ile tekrarlandı: **14/14 PASS, FAIL=0, SKIP=0**, 15.247 saniye. 7 MemoryStore ve 7 PostgreSQL senaryosu. Önceki raporun 24 seçili koşusundaki PG kısmi kaydını bu hedefli yeni kanıt kapatır; bütün sunucu paketi veya P7/P8 nihai kabul değildir. Önceki 22 atlamasız test ve eski Su Ver assertion kaydı korunur.
- KD-01-PG: iki gerçek PgStore bağlantı havuzu, kontrollü eşzamanlılık; beklenen üst sınır 10, gözlenen 13; dört giriş başarılı. Önceki KD-01 gerçek PostgreSQL üzerinde de doğrulandı.
- KD-02-PG: iki gerçek PgStore havuzu; eski mevcut oturum geçersiz, parola değişiminden önce doğrulanmış gecikmiş girişin oturumu geçerli, yeni oturum geçerli. Önceki KD-02 gerçek PostgreSQL üzerinde doğrulandı.
- KD-02-PG-LOGOUT (yeni hedefli kabul senaryosu, ayrı kök veya görev değil): gerçek PgStore ve eşzamanlı meşru çıkış sırasında parola değişiminden sonra başka eski oturum geçerli kaldı; çıkılan oturum geçersiz ve yeni oturum geçerli. `sunucu/auth.mjs:81–90` ve toplu silme işleminin başarısızlığının ele alınması F02 kapsamındadır. Kabul: başarılı parola değişimi sonrasında önceki oturumlar kalmamalı; iptal/oluşturma tutarlılığı ve eşzamanlı çıkış senaryosu hem MemoryStore hem gerçek PG ve gerekli HTTP/çok süreçli koşulda doğrulanmalı. Yeni oturum/kimlik bilgisi politikası icat edilmez.
- TypeScript 5.8.3, checkJs/noEmit, ESNext/NodeNext, yerel Node tipleri: 173 tanı, RC2; seçili eksik ad/import/bildirim öncesi kullanım tanı kodları (TS2304/2552/2305/2454/2448/2307) 0. Dinamik JS şekil çıkarımlarına ilişkin tanılar ürün kusuru sayılmaz. Örn. aiFork ve p35PeriodPolicy gerçek kaynakta atanıyor. Temiz TypeScript PASS veya bütün kodun manuel denetimi iddia edilmez.
- Durum: KD-01/KD-02 halen açık, F02'ye bağlı; KD-03/04 önceki durumunda. Güncel tam Chromium, paket tazeliği ve bağımsız P7–P10 açık. Astra'nın grafik teslimi bitmeden Fable başlatılmaz. İki korumalı holdout aracı açılmadı. Ürün dalı ve test kaynakları değiştirilmedi.



## 14.12.2026 — Hedefli 4. denetim grubu: çalışma zamanı tip tanıları ve HTTP aktarımı

Sabit gözlem `da259f7b9f4be40aabdf09cba94143016fb46262`. Sunucu ağaç SHA `1cebf27794f9dd5abf52b0336d3c2e84ee955213`, ortak motor `b29772774652e6a8d554b285d139725afb0c2e19`, test `6b9c9eff03751bb0d21c2554e841f22f58526e3a` değişmedi; önceki 93/93 doğrulama geçerli. Yerel Node 22.16.0. Önceki 173 TypeScript tanısından özellikle tablo, sayısal hesap ve eski çağrı biçimi riskleri gerçek işlevlerle ölçüldü.

| Alan | Kapsam | Alt kontrol | Başarısız |
|---|---:|---:|---:|
| Eşya kataloğu, sonlu stat/fiyat/puan/gereksinim | 698 taban, 12.357 konfigürasyon | 50.825 | 0 |
| Düşüş kimliği/oranı ve sekiz kademe havuzu | 337 nadir düşüş kaydı | 382 | 0 |
| Yaratık ve kademe hesapları | 5.220 örnek | 10.440 | 0 |
| Kat ödülü ve değiştirici metni | 126 alt kontrol | 126 | 0 |
| Eski fonksiyon çağrısı eşliği | 35 alt kontrol | 35 | 0 |
| Toplam | | 61.808 | 0 |

Eşya r=0, tek sabit yan stat tohumu; eski tavan üstü artılar ve tüm tohumlar ölçülmedi. Yaratık örnekleri Sv12/30/50/65, üç kademe ve üç ilerleme noktasıdır, bütün yasal savaş senaryoları değildir. 173 TS tanısının tümü kapatılmadı; denge/ekonomi/bağımsız kabul değil.

Gerçek yerel HTTP sunucusu, MemoryStore, geçici 127.0.0.1 portu: 13 senaryo, 9 PASS / 4 FAIL. Identity/Brotli/Gzip bayt eşliği, 304/HEAD, tam ses, normal/suffix/taşan Range geçti. Tarihsel index.html ve ses dosyası aktarım fikstürleri, güncel grafik kabulü değil. Değişmemiş sunucu ve ortak motor kaynakları kullanıldı.

- **KD-05 (DÜŞÜK, F06):** [sunucu.mjs:135–138,153–154](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/da259f7b9f4be40aabdf09cba94143016fb46262/sunucu/sunucu.mjs#L135-L154). Kaynak ve giriş sayfasında `Accept-Encoding: br;q=0, gzip;q=0, identity;q=1` için 200 Brotli döndü. RFC 9110 §12.5.3. Kabul: reddedilen kodlama seçilmez, identity ve desteklenen sıkıştırma/bayt eşliği korunur.
- **KD-06 (DÜŞÜK, F06):** [sunucu.mjs:155–162](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/da259f7b9f4be40aabdf09cba94143016fb46262/sunucu/sunucu.mjs#L155-L162). If-Range eşleşmediğinde beklenen tam 270.270 bayt/200 yerine 100 bayt/206; zayıf doğrulayıcıyla ek negatif senaryoda da 206. Zayıf doğrulayıcı istemci açısından geçerli normal kullanım değildir. RFC 9110 §13.1.5. Kabul: eşleşmeyen doğrulayıcıda Range yok sayılır; normal 206/416, Content-Range ve bayt eşliği korunur.
- Dört FAIL iki köktür; fiili oyuncu ses kaybı/veri bozulması gösterilmedi. F06 mevcut aktarım/teknik kabulüne ekle, yeni ağır iş açma. Kaynak standardı https://www.rfc-editor.org/rfc/rfc9110.html .
- Ham kanıt ve koşucular: `KORANT_V51_DENETIM_GRUP4_DELTA_2026-12-14.zip`, 6799 bayt, SHA256 `498a84a591e288e79b75b46548f3af8dcd3de5baabb865fafa7b13491e7bc19d`, CRC ve 5/5 içerik manifesti OK. Dosyalar RAPOR.md, type_runtime.mjs/json, http_transport.mjs/json, SHA256SUMS.txt. Bu arşiv sohbet teslimidir; Git'te ZIP baytları bulunduğu iddia edilmez.
- Önceki PostgreSQL 14/14 ve KD-01/02 korunur; Astra ürün koduna müdahale edilmedi, Fable başlatılmadı. Tam güncel Chromium, tam TypeScript/semantik inceleme, P7–P10 açık.


## 14.12.2026 — 5. hedefli denetim grubu: kazanılmış ödül ve savunma puanı sürekliliği

Ürün sabit gözlemi `da259f7b9f4be40aabdf09cba94143016fb46262`. Sunucu `1cebf27794f9dd5abf52b0336d3c2e84ee955213`, ortak motor `b29772774652e6a8d554b285d139725afb0c2e19`, test `6b9c9eff03751bb0d21c2554e841f22f58526e3a` ağaçları önceki gruplarla aynı. Sekiz doğrudan ilgili kaynak arşiv SHA256/Git blob manifestiyle eşlendi (8/8). Node 22.16.0 ve izole gerçek PostgreSQL 16.16; sentetik oyuncular ve yerel geçici DB. Ürün veya üretim verisi kullanılmadı. PG koşu sonunda durduruldu.

18 senaryo: 10 PASS, 8 FAIL, SKIP=0. MemoryStore ve PgStore aynı. Baskın'da newRaid/addHit ile oluşturulmuş kapanmış hafta fikstürleri ve gerçek ping/baskin.view dispatch. Meydan'da savaş sonucu fikstürleri gerçek afterBattle kancası ile (dokuz farklı saldıran) yazıldı, gerçek arena.list dispatch ile işlendi. Tam savaş replay/HTTP yok; aynı zaman damgası kontrollü sıralama senaryosu, canlı sıklığı ölçülmedi.

| ID | İki depoda gözlem | Kabul |
|---|---|---|
| KD-07 (ORTA, F05/F02) | [baskin.js:127–132,135–147](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/da259f7b9f4be40aabdf09cba94143016fb46262/oyun-son/shared/baskin.js#L127-L147): yalnız weekKey(now)-1 ödeniyor. Bir hafta atlanan kapanmış havuz paid=false, 0/1 posta; iki birikmiş haftanın yalnız yenisi ödeniyor, 1/2 posta. Olağan kapanış ve tek seferlik ödeme kontrolleri geçti. | Sunucu genelinde ödeme tetikleyicisi bir hafta çalışmazsa hak kaybolmaz. Tek kişinin oyuna girmemesi kendi başına bu hata değildir. Gecikmiş kapalı haftaları güvenli, atomik ve bir kez işle. Mevcut ödül miktarı ve kuralları korunur. |
| KD-08a (ORTA, F03/F02) | [report.js:10](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/da259f7b9f4be40aabdf09cba94143016fb46262/oyun-son/shared/report.js#L10), [reportops.js:26–28](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/da259f7b9f4be40aabdf09cba94143016fb46262/oyun-son/shared/reportops.js#L26-L28), [pvpops.js:128–136](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/da259f7b9f4be40aabdf09cba94143016fb46262/oyun-son/shared/pvpops.js#L128-L136): dokuz farklı saldıranın başarısız saldırısında +27 yerine +24, sekiz rapor kalıyor. | Mevcut her kazanılmış savunma +3 kuralını rapor saklama sınırından bağımsız koru. |
| KD-08b (aynı görev, ayrı kabul) | pvpops.js:131–134: zaman damgası tek başına imleç. İlk rapor +3, aynı milisaniyeli sonradan yazılan farklı rapor +0. Tek savunma +3, tekrar +0, saldıran zaferi/beraberlik +0 kontrolleri geçti. | Benzersiz gerçek savaş sonucu başına tam bir kredi; eşit damgalarda hak kaybı yok, çift kredi yok. Sezon kuralı değişmez. |

8 FAIL dört olumsuz senaryo × iki depo; sekiz kusur değil. KD-07 ve KD-08 mevcut F05/F02 ve F03/F02 işlerine bağlanır; KD-08a/b ayrı kabul mekanizmalarıdır. Tarihsel kayıp hak/puan miktarı bu deneyden çıkarılamaz. Önceki devir arşivlerinde aynı mekanizmaların özgün kanıtı bulunamadı; bütün eski raporların her satırı denetlenmiş değildir. Fable kök/alias eşlemesini korur. Güncel Chromium, gerçek çok süreçli HTTP, tam savaş ve kalan TS tanıları açıktır.

Kanıt: [ham koşu](kanit_gpt_2026-12-14/grup5/reward_lifecycle.jsonl), [koşucu](kanit_gpt_2026-12-14/grup5/reward_lifecycle.mjs), [kaynak hash eşliği](kanit_gpt_2026-12-14/grup5/source_match.json). Koşucu yalnız özel izole test DB'sinde çalıştırılır; test tablolarını sıfırlar. Git'teki koşucu orijinal arşiv çalışma dizinine göre bağıl yollar kullanır. Sohbetteki `KORANT_V51_DENETIM_GRUP5_DELTA_2026-12-14.zip` 5971 bayt, SHA256 `b246d768f5c132907f298282befec455fc5e4f5124a5bfacaf7839256f1b55b0`, CRC ve 4/4 iç manifest OK. Ürün dalına/test kaynaklarına müdahale edilmedi, Astra görevi değişmedi, Fable başlatılmadı.


## 14.12.2026 — 6. hedefli denetim grubu: envanter, posta ve kayıt göçü

Ürün gözlem SHA `4f9b34d4278843e350b1d67e92cbe63bcc4b7e42`. Sunucu `1cebf27794f9dd5abf52b0336d3c2e84ee955213`, ortak motor `b29772774652e6a8d554b285d139725afb0c2e19`, test `6b9c9eff03751bb0d21c2554e841f22f58526e3a` önceki kaynaklarla aynı. İlgili 12 kaynak özgün arşiv SHA256 ve Git blob manifestine 12/12 eş. Node 22.16.0, izole yerel gerçek PostgreSQL 16.16 ve MemoryStore. Sentetik hesaplar; üretim verisi yok, PG kapatıldı.

**28 senaryo sonucu: 24 PASS / 4 FAIL, SKIP=0**, iki depo eş. Posta geçmişi sentetik depo belgeleriyle oluşturuldu; alım-satım, ilan yenileme, posta alma, iptal, süre dolumu ve göç gerçek dispatch ile çalıştı. Tam HTTP, tarayıcı veya tüm tarihsel göçler değil.

**KD-09 (DÜŞÜK; F02/F04):** [world.js:214–233](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/4f9b34d4278843e350b1d67e92cbe63bcc4b7e42/oyun-son/shared/world.js#L214-L233). Satış bedeli alınana dek ilan yuvasının korunması mevcut sözleşmedir. market.mine ilk-N posta sorgusu nedeniyle satış kimliğini zamanından önce siliyor; 0 ve 59 eski posta kontrolü PASS, 60 ve 61 eski postada used=0, listingHeld=false, ödeme postası hâlâ mevcut. İki depoda tekrarlandı. 1596 akçe bedel eksiksiz ve yalnız bir defa alınabiliyor; para kaybı, mükerrer ödeme veya ölçülmemiş ekonomik zarar iddia edilmez. Kabul: ödeme bekleyen satış kimliğini posta görünüm sınırından bağımsız koru, mevcut yuva kuralı değişmez. Ödeme bir defa alınır ve yuva ancak o zaman boşalır. İki depo, sınır ve eşzamanlı alım regresyonu. İlk-N desen ailesiyle ilişkili, farklı ürün işlevi; yeni ağır görev değil. Önceki ana iş defteri ve erişilen eski kaynak belgelerinde aynı mekanizma kanıtı bulunmadı; bütün eski arşivlerin eksiksiz tarandığı iddiası yok.

Seçili +5 kılıcın b/g/p/x/r/nt özellikleri iptal/süre dolumunda korundu. Dolu çanta reddinde kayıt ve ilan değişmedi. Satış postası silinemedi. V5 iki kahraman fikstürü V6 tek Büyücüye göçtü; eşya kayıtları eş, eski satın alınan kopya yeri 600 Yakut iadesi bir kez alındı, silinmesi reddedildi. B0/B1 tekrar açılmaz; bütün kayıt türlerinin kabulü değildir.

Kanıt: [ham koşu](kanit_gpt_2026-12-14/grup6/inventory_mail.jsonl), [kaynak eşliği](kanit_gpt_2026-12-14/grup6/source_match.json). Sohbet teslimi `KORANT_V51_DENETIM_GRUP6_DELTA_2026-12-14.zip`, 6310 bayt, SHA256 `d96854470f8c990f9de604268df5ea04b3512f1ffe9e6b6ccc1865e2c4a50f05`, CRC ve 4/4 iç manifest OK; koşucu `inventory_mail.mjs` ZIP içinde (SHA256 `edcf93dae452adab184a0a7e6476ac8ce8cb71296a40942618c942076e2abccb`). Yalnız izole test DB'sinde, tabloları sıfırlayan koşucu; üretimde kullanılmaz. Ürün/test koduna müdahale yok, Astra görevi ve Fable başlatma sınırı aynı; tam güncel Chromium ve nihai kabul açık.
