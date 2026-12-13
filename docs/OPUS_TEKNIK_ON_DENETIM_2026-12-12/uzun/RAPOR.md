# UZN — Uzun istemci oturumu, gerçek ağ kopması, 429 sonrası savaş, kaynak.html, ferman/ulus postası canlı XSS

- Kaynak SHA: ürün `bd6491aca9c1eabffa1282868ceeeb4df7bd1720`. Koşular 838032c7 izole kopyasında (`scratchpad/k2-uzun`; betiklerdeki `aday_sha` alanı 838032c7). `oyun-son/`, `sunucu/`, `test/`, `tools/` iki SHA'da özdeş, izole kopya bd6491ac ile `diff -r` boş → **sonuçlar bd6491ac için geçerli.**
- Yürütücü: Opus alt ajanı koşuları yaptı (12.12 22:37–23:16 UTC); kota kesintisinde rapor yazılamadı. Koordinatör 13.12'de ham kanıtları kurtardı, yorumladı, iki bulguyu kaynakta doğruladı ve bu raporu yazdı. Yeni koşu yapılmadı (bütün koşular RC=0 ile tamamlanmıştı).
- Ortam: gerçek sunucu süreci (`sunucu-saat.mjs` = değişmemiş `createServer`, saat dosyadan kaydırılabilir), PostgreSQL 16, Chromium (880×406, paketli istemci). Ağ kesintisi `context.setOffline`, sunucu çöküşü `SIGKILL` + yeniden başlatma. Oyun kodu değiştirilmedi.
- Bağımsızlık: bu oturum istemci ağ/savaş kodunu, ferman/posta kodunu yazmadı.

## Özet
| ID | Önem | Durum | Kısa tanım | Yer |
|---|---|---|---|---|
| UZN-01 | ORTA | FAIL (canlı, gerçek Chromium + PG) | Savaş ortasında 60 sn çevrimdışı ya da 20 sn sunucu kesintisi: bağlantı dönmesine ve sunucuda savaş açık olmasına karşın istemci "Savaş sunucuya ulaştırılamadı" deyip savaş ekranını kapatıyor; ana ekrana dönünce açık savaşı **otomatik terk ediyor** → enerji (6) yanıyor, kazanılabilir savaş kayboluyor. **Yeni kök değil**: KAY-07 + KAY-12 ailesi; gerçek ağ kesintisiyle canlı teyit | `js/ui-battle.js:300-306`, `js/ui-hub.js:283` |
| UZN-02 | DUSUK | FAIL (canlı) | Çevrimdışıyken istemci yoklamayı beklemesiz sürdürüyor ve her hatada aynı bildirimi basıyor: 60 sn'de 23 "Sunucuya ulaşılamadı", 5 dk'da 77 başarısız istek; çevrimdışı algısı/geri çekilme yok | `js/api.js` yoklama döngüleri |
| UZN-03 | ORTA | FAIL (canlı HTTP) + kaynak doğrulandı | **Susturulmuş Başbuğ ulus postası gönderebiliyor** (`mail.nation` susturma denetlemiyor; aynı oyuncunun `realm.announce` ve sohbeti `muted` ile reddediliyor) → yaptırım altındaki oyuncu bütün ırkın posta kutusuna günde bir yayın yapabiliyor | `shared/world.js:130-136` |
| UZN-04 | DUSUK | Ölçüldü (canlı) | Yasaklanan Başbuğ görevde kalıyor (`realm.view` hâlâ sahip gösteriyor, son ferman sabit); hafta sonuna dek ırkın Başbuğ işlevleri (ferman, ulufe, ulus postası) işlemez | `shared/realmops.js` (rulersNow) |
| UZN-05 | ~~DUSUK~~ → BILGI (13.12 OPUS2: tasarım, `api.js:38-41,62`) | Ölçüldü (canlı) | Oturum devrinde (başka cihaz girişi) ilk sekmedeki bekleyen `run()` 25 sn içinde dönmedi; ekran uyarısı ("Hesabın başka bir cihazda açıldı") ve kilit doğru | `js/api.js` 409 `session` yolu |
| (KAY-10 teyidi) | DUSUK | Canlı teyit | Çıkış sonrası 401: giriş ekranı açılmıyor, jeton localStorage'da kalıyor | mevcut KAY-10 |
| (YTK-03 teyidi) | – | Canlı teyit | 429 alan istemci "Sunucuya ulaşılamadı" diyor (yanıltıcı metin) | mevcut YTK-03 |

## PASS (gerçek koşu)
| # | Senaryo | Sonuç | Kanıt |
|---|---|---|---|
| L1 | **33 dk sunucu kipi (PG)**: 27 döngü × (savaş + sohbet + pencereler), 4.890 istek / 816 API, 27/27 savaş zaferle bitti, 4xx/5xx/429 = 0, JS hatası 0. İlk savaştan sonra JS yığını (GC sonrası) 30,5 MB → 33. dk 32,4 MB; DOM düğümü ~1.030, dinleyici 185–191, WebGL geometri/doku/program sabit (25/38/21 ↔ 61/38/25 savaş içi) → **sızıntı yok** (31 dk'da +1,9 MB küçük kayma, BİLGİ) | PASS | `kanit/uzun/sunucu_pg_33dk.{log,csv,json}` |
| L2 | 16 dk yerel kip: yığın 32,5 → 34,2 MB, düğüm ve dinleyici sabit | PASS | `kanit/uzun/yerel_16dk.*` |
| A1 | 5 sn çevrimdışı → işlem sonrası istemci = sunucu (akçe/can/eşya/savaş) | PASS | `kanit/ag/ag.json` s1 |
| A2 | 60 sn çevrimdışı: kopukken işlem reddediliyor (çift uygulama yok), dönünce işlem 1 kez uygulanıyor | PASS | s2 |
| A3 | 5 dk çevrimdışı → dönüşte 30 sn içinde yoklama sürüyor, durum eşit, sonraki işlem doğru | PASS (→ UZN-02) | s3 |
| A4 | Sunucu SIGKILL + yeniden başlatma (PG): kapalıyken işlem ret, sonra 1 kez uygulanıyor, durum eşit | PASS | s4 |
| A5 | Savaş ortasında 3 sn sunucu kesintisi: hamle yeniden gönderiliyor, savaş zaferle bitiyor, ödül 1 kez | PASS | s6a |
| A6 | **429 sonrası açık savaş**: savaş sırasında aynı adresten komşu seli (1.260 istek, 686 × 429, 20 sn); sel bitince savaş sürüyor ve zaferle bitiyor, sonraki 60 sn sunucuda açık savaş yok, enerji/akçe tutarlı | PASS | s7 |
| A7 | Oturum devri: ilk sekme kilitleniyor, doğru uyarı | PASS (→ UZN-05) | s8a |
| X1 | **Başbuğ fermanı canlı XSS**: gerçek seçim akışı (aday seviye 40, 2 oy, hafta dönümü kural yoluyla), 3 XSS yüklü ferman + slogan; 16 ekran/durumda (ırk sohbeti, F şeridi, Otağ, Otağ seçim, posta liste/açık, bildirimler) `window.__xss=0`, ham etiket 0; yük metin olarak görünüyor | PASS | `kanit/ferman/ferman.{json,log}`, `*.jpg` |
| X2 | **Ulus postası canlı XSS**: 5 yük posta liste/açık ekranında metin, `__xss=0` | PASS | 〃 |
| X3 | Yetki: aynı ırktan başkası, öbür ırk, Başbuğ'un alt karakteri, yasaklı → `not-ruler`/`banned`; 121 karakter/dizi/boşluk `bad-text`; 401 karakter posta `bad-text`; 30 dk ferman aralığı, günde 6 ferman, günde 1 ulus postası; küfür süzgeci fermanda uygulanıyor, ham metin yanıta sızmıyor | PASS | 〃 |
| K1 | **kaynak.html** (paketsiz geliştirme kaynakları) sunucu kipinde index.html ile aynı akış: giriş, 4 pencere, 6 işlem; işlem sonuçları ve API türleri birebir aynı, JS hatası 0 (ikisinde de aynı tek 400 = `dev.give` `bad-action`). kaynak.html 422, index.html 188 istek | PASS (eşdeğerlik) | `kanit/kaynak/kaynak.{json,log}`, `*.jpg` |

## Bulgu ayrıntıları
### UZN-01 (ORTA) — Gerçek kesintide açık savaş istemci tarafından terk ediliyor
- Tekrar: `DATABASE_URL=… SPORT=8863 node _opus_denetim/betik/ag.js kanit/ag/ag.json s5,s6` (cwd izole kopya kökü).
- Beklenen: bağlantı döndüğünde istemci açık savaşı sürdürmeli ya da en azından sunucudaki savaşı kendiliğinden terk etmemeli.
- Gerçek: s5 (60 sn çevrimdışı) ve s6b (20 sn sunucu kapalı): bağlantı dönüşünden sonra 40 sn izlemede savaş ilerlemiyor (`battle.id` sabit, `sonuc=null`), istemci savaş ekranını kapatmış (`savasEkrani=false`), bildirim "Savaş sunucuya ulaştırılamadı". Ana ekrana dönüşte sunucudaki savaş terk ediliyor (`hub_sonrasi.sunucu.battle=null`), enerji 6 eksik, ödül yok. s6a (3 sn) kurtarıldı.
- Kök neden: istemci yalnız sınırlı sayıda yeniden deniyor, sonra vazgeçiyor (KAY-07); `ui-hub.js:283` ana ekranda `S.battle` varsa `battle.abandon` çağırıyor (KAY-12).
- Öneri: KAY-07/12 düzeltmesiyle birlikte — kesinti süresince savaş durumunu koru, bağlantı dönünce `battle.act` kuyruğunu sürdür; otomatik terk yerine "Savaşa dön / Terk et" seçimi.
- Bağımsızlık: KAY-07/12 bu oturumun önceki bulgusu; burada yalnız gerçek ağ kesintisiyle canlı teyit. Mükerrer iş açılmaz.

### UZN-02 (DUSUK) — Çevrimdışı yoklama ve bildirim seli
- Kanıt: s2 `toast` 23 tekrar/60 sn; s3 `kopukken_basarisiz_istek: 77` (5 dk). Öneri: `navigator.onLine`/ilk ağ hatasında artan bekleme (2→4→…→30 sn) ve tek kalıcı "Çevrimdışı" şeridi.

### UZN-03 (ORTA) — Susturma ulus postasını kapsamıyor
- Yer: `oyun-son/shared/world.js:130-136` `mail.nation` yalnız Başbuğluk, günlük sınır ve `mailText` (uzunluk + küfür süzgeci) denetliyor; `mute` belgesine bakmıyor. Karşılaştırma: `realmops.js:345+` `realm.announce` `ctx.store.get('mute', …)` ile reddediyor; sohbet `social.js:69`.
- Tekrar: `DATABASE_URL=… PORT=8862 node _opus_denetim/betik/ferman.mjs` → `yetki.susturulmus_mailnation: ok:true`, `susturulmus_announce: muted`, `susturulmus_chat_f: muted`.
- Beklenen: susturulan oyuncu hiçbir herkese açık kanaldan yazamamalı. Gerçek: bütün ırka posta gitti (`suzgec[2]`: "susturulmuşken ulus postası").
- Öneri: `mail.nation` başına aynı `mute` denetimini ekle (ve kişisel `mail.send` için de tutarlılık denetle; burada ölçülmedi).
- Bağımsız (yeni). REV04 etkisi: HAYIR.

### UZN-04 (DUSUK) — Yasaklı Başbuğ
- Kanıt: `yetki.yasakli_hala_basbug_mu: {ruler:"Basbug", pin:"sınır denemesi 5"}`. Yasaklı karakter işlem yapamıyor (409 `banned`), alt karakteri `not-ruler` → kötüye kullanım yok, ama ırk o hafta Başbuğ işlevlerinden yoksun kalıyor. Öneri: yasakta `rulersNow`'dan düşür ve ikinci adayı ata (ürün kararı). OPUS-02 (yasak karakter başına) ile birlikte ele alınmalı.

### UZN-05 (DUSUK) — Oturum devrinde asılı istek
- Kanıt: `s8a_409_oturum_devri.ilk_sekme_islem: "__ZAMAN_ASIMI_25s"`. Kilit ve ekran doğru; yalnız çağıranın sözü çözülmüyor (bekleyen düğme/akış takılabilir). Öneri: 409 `session` yolunda bekleyen `run()` sözlerini `null`/hata ile çöz. Okuma ile kök satır belirlenmedi.

## Komut + RC (cwd `scratchpad/k2-uzun`; `DATABASE_URL=postgres://korant@127.0.0.1:<port>/korant_test`)
| Komut | RC | Kanıt |
|---|---|---|
| `node _opus_denetim/betik/uzun.js sunucu 8861 33 kanit/uzun/sunucu_pg_33dk` | 0 | kanit/uzun/sunucu_pg_33dk.* |
| `node _opus_denetim/betik/uzun.js yerel 8864 16 kanit/uzun/yerel_16dk` | 0 | kanit/uzun/yerel_16dk.* |
| `node _opus_denetim/betik/ag.js kanit/ag/ag.json` (s1–s8, SPORT 8863) | 0 | kanit/ag/ag.{json,log} |
| `node _opus_denetim/betik/ferman.mjs` (PORT 8862) | 0 | kanit/ferman/* |
| `node _opus_denetim/betik/kaynak.js kanit/kaynak/kaynak.json` (SPORT 8865) | 0 | kanit/kaynak/* |
Not: argüman biçimi betik başlıklarından; RC'ler kanıt dosyalarındaki `RC=` satırlarından ve tam yazılmış JSON çıktılarından. Komut satırları alt ajan oturumundan birebir kaydedilmedi (kota kesintisi); betikler ve çıktılar eksiksiz.

## BLOCKED / yapılmayan
- Gerçek mobil cihaz, Safari, düşük bant genişliği/paket kaybı benzetimi (yalnız tam kesinti koşuldu).
- Uzun oturum tek tarayıcı örneğiyle; 60+ dk ve çoklu sekme koşulmadı.
- UZN-05 kök satırı okuma ile belirlenmedi.
- Kişisel `mail.send`'in susturma davranışı ölçülmedi.

## OPUS2 güncellemesi (13.12)
- UZN-05 kök satırı belirlendi: `js/api.js:38-41` (kilitte bekleyen çağrılar bilerek sonuçlanmaz), `:41` `never`, `:62` 409 `block` → `setLock` + `never()`, `:197,216`. Sunucu isteği uygulamadan reddettiği için veri etkisi yok → **BILGI (tasarım)**. Ayrıntı `opus2/RAPOR.md` §6.
- Kişisel `mail.send` susturma sözleşmesi ölçüldü → PST-01 ORTA (`opus2/RAPOR.md` §7).
