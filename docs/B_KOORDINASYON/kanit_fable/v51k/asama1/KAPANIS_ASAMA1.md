# V51 — Aşama I (birinci iç aşama) madde bazlı kapanış kaydı — 10.12.2026 — TASLAK (ölçümler sürüyor; @@ işaretli bölümler doldurulacak)

**Bu kayıt nihai kabul değildir.** Dal `team-b/batu-devam`. Ölçülen ürün adayı: `c05e7b4` (R22 XP eğrisi dahil); kayıt anındaki dal ucu §6'da.
`independent_acceptance: false`, `p8_ready: false`. Gizli holdout açılmadı/kullanılmadı. R28 kullanıcı istisnası korunur (ham FAIL aynen; yeni R28 kalibrasyonu yok).
Bütün ölçümler **açık geliştirici ölçümü**dür; bağımsız kabul sayılmaz.

Durum sözlüğü (görev belgesi): **çözüldü** · **zaten çözüldü** · **korunan karar** · **ikinci aşama sanat/UI** · **engelli** · **açık**.
"Kaynakta düzeltildi" canlı görsel doğrulama anlamına gelmez; görsel doğrulaması yapılmayan maddeler ayrıca belirtilir.
Kullanıcının 10.12 tarihli son yönlendirmesiyle bu turda grafik ve UI yerleşim işleri (G01–G49'un görsel kısmı, 108 P35, V16 REV02, HUD SSIM,
arma/kanatlı amblem) yapılmadı; bunlar **açık** kalır ve aşağıda ayrı listelenir.

## 1. A — yeni işlevler ve temizlik

| ID | Durum | Ne yapıldı | Kanıt |
|---|---|---|---|
| A1 | çözüldü | Günlük görev 6 → 10 (çark, çevrimiçi sandık, balık, Keşif ödülü eklendi); günlük bonus eşiği 7 (`QUEST_BONUS_NEED`), erişilemeyen görevler eşikten düşülür (`dailyBonusNeed = min(7, erişilebilir)`, `QUEST_ACCESS`); Kristal Nöbeti zorunlu günlük DEĞİL; haftalık/aylık sayaçlar, dailyAll ve Hızlı Av jetonu bütünlüğü korunur. Günlük toplam: akçe 400→900, Kaba taş 2→3, toz 0→60, XP yok. | `shared/content.js`, `shared/meta.js`, `js/ui-gorev.js`; `test/birim/v51_gunluk_cark_koleksiyon.mjs` (186/0), P35 görev kabulü 274/274, R5 dönem politikası 40/40 |
| A2 | çözüldü | Günde bir birikmeyen ücretsiz çark, reklamdan bağımsız, ayrı havuz (300 akçe / 2 Kaba / 40 toz / İnce taş / 3 Yakut / Standart eşya / Uğur Muskası / Usta taşı; ağırlık 30/22/18/12/8/6/3/1), takas edilemez ödül (`nt:1`), çanta dolu ve tekrar kullanım reddi; normal 10 parçalı çark aynen. | `shared/game.js WHEEL_FREE`; aynı birim testi |
| A3 | çözüldü | Tek seferlik koleksiyon ödülleri (çeşit 10/30/75/150/250/400; eşsiz 1/5/15) — yalnız akçe/taş/Yakut, kalıcı PvP gücü yok; `collection.claim` tek talep; geçmiş kayıtlar kendi koleksiyonuyla hak eder. Yaratık ansiklopedisi ayrı: codex 144 giriş, Nöbet türleri ve `rabbit` kaydı (B07). | `shared/collection.js`, `js/ui-kalicilik.js`; aynı birim testi; `test/birim/b10_gorev_icerik.mjs` |
| A4 | çözüldü (kaynak) | Mevcut cihaz bildirimine Keşif ve etkinlik (yarık) kategorileri; opt-in; sessiz saat 23–08; günde en çok 4. Fiziksel Android/iOS doğrulaması kapsam dışı (H-7); Yapıt gömülü çerçevede Notification API yok. | `js/ui-kalicilik.js`, `js/ui-duyuru.js`; birim testi |
| A5 | çözüldü | İlk Alım Paketi (katalog, popup, HUD düğmesi, mağaza, CSS, silah görseli), Çevrimdışı Sandık (`shared/sandik.js` silindi; `ofc.claim` → `removed`), Çırak (`idle.collect`), eski Nöbet farm, Ustalık (`shared/mastery.js` silindi; nötr çarpanlar kaldırıldı), bot sohbet üreticisi, reklam ödül yolları (`ad.claim`, `wheel.spin{k:'ad'}` → `ads-off`), Mini Dizi kırık vitrini (videolar yok → giriş/rozet gizli, `series.watch` kurallarda `series-off`). Geçmiş satın alma/iade/göç kayıtları korunur; eski kayıt alanları uyumluluk için okunur. | `test/birim/kaldirilmis_sistemler.mjs` (57 denetim; negatif eylem testleri), `test/birim/f002_dev_kapisi.mjs` |

### CLEAN-01 … CLEAN-12
| ID | Durum | Not |
|---|---|---|
| CLEAN-01 Çevrimdışı sandık | çözüldü | Eylem kaldırıldı; XP/ekonomi koşucularından hayalet çağrı çıkarıldı (`test/pve/XP_POLICY*.mjs`, `EKONOMI_65.mjs`, `tools/kabul/kesif/kesif_pay_olc.mjs`); XP açığı R22 eğrisiyle kapatıldı (§3). |
| CLEAN-02 Çırak | çözüldü | `idleStage/idleStock` ölü kodu silindi; eylem `removed`. Eski kayıt alanı (`p.idle`) göç uyumluluğu için duruyor (okunmaz). |
| CLEAN-03 Eski Nöbet farm | çözüldü | `farm.*` → `removed`; ölü hesap/bildirim çıkarıldı. |
| CLEAN-04 Ustalık | çözüldü | Modül ve nötr çarpanlar kaldırıldı (savaş sonucu değişmez: çarpanlar zaten 1/0 idi). |
| CLEAN-05 Kadro/kopya/Berat | korunan karar | Oyuncuya dönük teklif yok; göç/iade kayıtları korunur (silinmedi). |
| CLEAN-06 Reklam | çözüldü | Ödül yolları `ads-off`; günlük ücretsiz çark ayrı kural (A2). |
| CLEAN-07 İlk Alım Paketi | çözüldü | Tamamen kaldırıldı (A5); geçmiş muhasebe ve başlangıç ekipmanı korunur. |
| CLEAN-08 Bot sohbet | çözüldü | `botChatter`/`BOT_LINES` silindi; gerçek sohbet ve PvE/PvP botları korunur. |
| CLEAN-09 Karakter silme | korunan karar | Zaten reddediliyor; geri getirilmedi. |
| CLEAN-10 Bildirim altyapısı | korunan karar | Mevcut sistem genişletildi (A4), kopyalanmadı. |
| CLEAN-11 Koleksiyon ödülü | çözüldü | A3 (kalıcı güç yok). |
| CLEAN-12 Test araçları | çözüldü | Silinmedi; yalnız `?dev=1` / `dd_dev='1'` ile görünür; sunucuda `dev:false` (B14). |

## 2. B — gerçek kusur aileleri

| ID | Durum | Ne yapıldı / korunan karar | Kanıt |
|---|---|---|---|
| B01 | çözüldü | Paketler birleşik kaynaktan yeniden kuruldu; tazelik ve dosya sınırı geçti (506/511 yayın). Tam regresyon §5. | `test/statik/dosya_siniri.mjs`, paket tazeliği adımı |
| B02 | çözüldü | PG: `ver:null` yeni kayıt `INSERT … ON CONFLICT DO NOTHING` + geri alma; aynı adla kayıt yarışında tek başarı; `char.create`/`charSelect` atomik + çatışma kodu; yetim kayıt onarımı (`acctHeal`); promosyon hesap düzeyinde tek kullanım (`acct_promo`), metin "hesap başına" ile uyumlu; MemoryStore/PG eşdeğer. Gerçek PG16: aynı ad 20 yarış 6→0 çift başarı; ver:null 2/9→0/9; char.create 20 HTTP500→0; create+select 10 bozuk→0; promosyon 3/3→1/3. | `test/sunucu/yaris.test.mjs` (14/14 PG), `sunucu.test` 8/8, `guvenlik.test` 30/30, `savas_otorite` 4/4 |
| B03 | çözüldü (geliştirici ölçümü) | Sandık eylemi kapatıldı, koşuculardan hayalet çağrı çıkarıldı; dört kademe yeni XP eğrisi R22 ile yeniden kalibre edildi (önceden kayıtlı merdiven, f = 0,95). Etkilenen ölçüler yenilendi (§3). | `kanit_fable/v51k/b2/xp_r22/` |
| B04 | çözüldü | Kristal Nöbeti mavi sandık haftalık tavanı (`NOBET.weeklyChests = 1`, `p.nobetW`); arayüzde dolu tavan gösterimi; etkinlik kaldırılmadı, zorunlu günlük değil. Botlu Sv50/65 senaryosunda Köz 72–75 → 3/gün düzeyi. | `test/birim/b04_nobet_haftalik.mjs` 7/7 |
| B05 | çözüldü | NPC→bot satış arbitrajı: bot alış tavanı NPC raf fiyatına bağlandı (`botBuyCeil = npcShelfPrice`); bot nüfusu iki halkta simetrik (600/600, etkinlik aynı formül) → Bereket asimetrisi giderildi. Yerel denemedeki botlar gerçek oyuncu gibi sunulmaz (Yapıt pencere notları). | `test/birim/b05_arbitraj_nufus.mjs` 5/5 |
| B06 | çözüldü | Örs sekmeleri gerçek işlemlere bağlandı (artı basma, Su Verme, taş üretme, bakım) → Örs Tozu harcama yolu erişilebilir; `pickGrade` işlenmemiş eşya seçimi; büyücü SPECIAL Su Verme statları ölçekli (int/fire/bolt/elx), önizleme gerçek statla eşleşir (`reforgePreview`); g:1 taşın etiketi her yerde "İnce Bileği Taşı" (tutarlılık). Kullanıcının kaldırdığı işlev açılmadı. | `test/birim/b06_ors.mjs` 9/9, `KORANT_V22_ORS_TEST` |
| B07 | çözüldü / korunan karar | SPEED_OFF korunur (hız açılmadı); hız ve grup notları rehber/tooltip'te doğru; uzmanlık açıklamaları düzeltildi; Kül Öfkesi mekaniği ve R29/H1/K1/K2 korunur. Rahip AI eşit bekleme süresinde zayıf şifa önceliği: dondurulmuş kit nedeniyle değiştirilmedi (korunan karar). Onaylı eşya adları değişmedi. | `test/birim/b07_hiz_yol_metin.mjs` 8/8 |
| B08 | kısmen çözüldü / açık (UI) | İlk Alım popup'ı kaldırıldı; test araçları/deneme şeridi dev kapısında (B14); açılışta eski sunucu seçimi öğesi kaldırıldı; VS 3 yıldız metni ve OTO konumu önceki turda kaynakta düzeltildi. Menü/Başarımlar katmanı, boş ikonlar, alt kesikler, 32 px zar, güvercin/güneş temizliği ve kanatlı amblem değerlendirmesi **açık (Aşama II)**; canlı görsel doğrulama yapılmadı. | `js/ui-acilis.js`, `js/ui-hub.js`; `kaldirilmis_sistemler` |
| B09 | açık (UI) | Okunabilirlik/44 px/EN uzun ad/HUD paneli vb. bu turda yapılmadı. | — |
| B10 | çözüldü | FTUE: tam canda iksir talimatı yok (can < %60 / mana < %30 koşulu), tekrarlanan balon satırı kaldırıldı; ana görev erişimi: m15 klan görevi isteğe bağlı (42 görev kilidi çözüldü), m24 önkoşulu m12, m03 stat dağıtımını sayar; 20 Paper + 3 ejder eşsizine `itemSources`; `rabbit` dekor/erişim; Nöbet türleri codex'e yazılır. Sinematik/Destan/Yashka kesilmedi. | `test/birim/b10_gorev_icerik.mjs` 10/10, A01 testleri (FIXED=1), PvE 20/20 |
| B11 | çözüldü (kaynak) | Yer tutucu duyurular, TR/EN yanlışları, EN anahtarları, Europe/Istanbul saat tutarlılığı; Yapıt metni "Artifact" → "Yapıt"; EN kaynak taraması 0 çevrilmemiş. Bayat EN anahtarları (890) budanmadı (tek başına çeviri kusuru değil). Sahnede EN turu iki halkta 70/83 ekran açıldı (Meydan, Salon, Canlı Meydan/Salon, Hisar PvP kapısı, Han, Ahır açılmadı → **açık**). | `test/dil/en_kaynak.mjs`, `js/i18n/en-ui.js` |
| B12 | çözüldü (ölçüm) | `kizil-goz.ogg` tepe +1,0 → −1,2 dBTP, `m09_pvp_arena.ogg` −0,7 → −1,2 (yalnız Opus başlık kazancı; özgün mp3/intro dokunulmadı); kilit/fade, Baskın sonucu ezgisi, Dene düğmeleri, sessiz eylemler, m4a MIME, buildId, SW Range. Kulakla dinleme, Safari, CDN yapılmadı (şerh). İki m4a −0,2/−0,1 dBTP istisna olarak bırakıldı. | `ses_denetim` 1140/0, `ses_on_denetim` 168/0, `v51_ses` 301/0, `docs/fable/SES_DENETIMI.md` |
| B13 | çözüldü (yük) / açık (gerçek B4) | HUD V2.1 (~750 KB) yalnız gerektiğinde; ilk savaş ön yükleme bekleyicisi 23,9 → 4,4 sn; `p23-acilis-png.js` 494 → 165 KB; giriş paketi 330 → 287 KB; ölü CSS çıkarıldı; three.js gerekli olduğu için korundu. **Gerçek Yapıt dağıtımında 3+3 B4 ölçümü bu ortamda yapılamaz → açık**; yerel prova nihai sayılmaz. | `docs/fable/PERFORMANS.md` §2.10 |
| B14 | çözüldü | Dev araçları yalnız `?dev=1`/`dd_dev='1'`; sunucuda `dev:false`; test araçları silinmedi. | `test/birim/f002_dev_kapisi.mjs` (25) |
| B15 | çözüldü | Duman testi taze kanıt denetimi (eski JSON reddi), RC/NODE_PATH, `git status` RC, holdout ön kontrolü `BILINMIYOR` → kapalı hüküm, etkin girdi SHA pinleme, `fren_norm` test tabanı; gizli holdout açılmadı. | `test/birim/duman_taze_kanit.mjs`, `tools/kabul/holdout_on_kontrol_test.py` (25/25), `test/birim/fren_norm.mjs` |
| B16 | çözüldü | Güncel tek referans ve öncelik: `docs/B_KOORDINASYON/GUNCEL_REFERANS.md` (P8 dört denetçi Astra/Opus/Neon/GPT; Grok/DeepSeek danışmanlık; eski belgeler tarihsel, silinmedi); `CLAUDE.md` üstünde gösterge. | `360a666` |

## 3. Etkilenen denge ölçüleri
@@OLCUM@@

## 4. G01–G49 (441 ekran raporu) — durum
Bu turda yalnız işlevsel karşılığı olan maddelerin kaynak tarafı ele alındı. Görmediğim/doğrulamadığım ekranı doğrulanmış saymıyorum.

| ID | Durum | Not |
|---|---|---|
| G03 İlk Alım Paketi | çözüldü | Tamamen kaldırıldı (A5). |
| G14 günlük/haftalık ödül ve 10 görev | çözüldü (işlev) / açık (düzen) | 10 görev ve eşik (A1); güvenli düzen canlı doğrulanmadı. |
| G15 ana görev/defter | çözüldü (erişim) | m15/m24/m03 (B10). |
| G19 öğretici iksir/balon | çözüldü (kaynak) | B10. |
| G24 Çanta/Örs erişim | çözüldü (erişim) / açık (metin düzeni) | Örs sekmeleri (B06). |
| G27 Kristal Nöbeti ödül | çözüldü (ekonomi) | Haftalık tavan (B04). |
| G35 Bildirim/Duyuru metni | kısmen | "Artifact" → "Yapıt"; diğer örnek metinler B11. |
| G36 Ayarlar ses | kısmen | Dene düğmeleri (B12); diğer düzen açık. |
| G38 promosyon tek kullanım | çözüldü | B02. |
| G39 Hız rehberi | çözüldü | B07. |
| G48 Nöbet ödül ekonomisi | çözüldü | B04. |
| G01 açılış sunucu seçimi | çözüldü (kaynak) | Eski görünümde de sunucu seçimi öğesi çizilmiyor; açılış görsel paketi yalnız logo+düğme. Canlı görsel doğrulama yok. |
| G02, G04–G13, G16–G18, G20–G23, G25, G26, G28–G34, G37, G40–G47, G49 | **açık (Aşama II / UI-grafik)** | Bu turda kullanıcı yönlendirmesiyle yapılmadı. G40 (güvercin/güneş temizliği), Zafer/Yenilgi kanatlı amblem değerlendirmesi, V16 REV02 entegrasyonu, 108 P35 ≥ 90, HUD SSIM ≥ %90 dahil. |

## 5. Regresyon
@@REG@@

## 6. Gerçek açık engeller ve kalan işler
@@ACIK@@
