# IST — İstemci tarafı güvenlik denetimi (depolanmış XSS, oturum jetonu, hesap işlemleri)

- Aday kaynak SHA: **d80a31e10c5f59c5bef2eeb585ee77fcb7a31f3a** (team-b/batu-devam). İzole kopya: `/tmp/claude-0/s/123195740413/scratchpad/k-xss` (git archive).
- Oyun kodu (oyun-son/, sunucu/) DEĞİŞTİRİLMEDİ. Betikler `_opus_denetim/betik/`, ham kanıt `_opus_denetim/kanit/`.
- Çalışma kipi: gerçek sunucu süreci `node sunucu/sunucu.mjs` (dosya deposu, geçici `DD_FILE`, `DD_BOTS=0`, `DD_API_RPS=0`, port 8811/8812) + gerçek Chromium (Playwright), `index.html` = paketli yayın (`js/pk-*.js`), sunucu `DD_LOCAL=false` yapıyor (doğrulandı: `giris.local=false`).
- Ön koşullar (seviye 40, Şan 600, hesap yaşı −10 gün, akçe, öğretici sonu; yasak için `p.guard.until`) sunucu durdurulup depo dosyasına yazıldı; **saldırıların hepsi HTTP** (`/api/auth/*`, `/api/char`, `/api/act`).

## Özet

| ID | Önem | Başlık | Durum |
|---|---|---|---|
| IST-01 | **ORTA** | Yasak (ban) karakter başına; aynı hesapta başka karakter seçerek ya da yasaklıyken YENİ karakter açarak oynamaya devam ediliyor (ekran "Hesabın kapatıldı" diyor) | FAIL (canlı kanıt) |
| IST-02 | DUSUK | CSP yok + oturum jetonu `localStorage`'da (30 gün geçerli): herhangi bir gelecekteki XSS = hesap ele geçirme; derinlemesine savunma eksik | ACIK_RISK (başlıklar canlı ölçüldü) |
| IST-03 | DUSUK | Sohbet susturması (mute) da karakter başına (`mute` belgesi pid anahtarlı) — IST-01 ile aynı kök | ACIK_RISK (kaynak okuması) |
| IST-04 | BILGI | Tek oturum kilidi ve eski-sürüm kilidi `X-DD-Session`/`X-DD-Build` göndermeyen istemcide atlanıyor (tasarım; güvenlik sınırı değil) | Canlı doğrulandı, tasarım |
| IST-05 | BILGI | Sunucu oyuncu metinlerini HTML kaçışlamadan ham saklıyor (`<img onerror>`, `<script>` depoda); güvenlik tamamen istemci `esc()`'ine bağlı — gelecekteki yönetici paneli / e-posta / push için not | Canlı doğrulandı |
| IST-06 | BILGI | Servis çalışanı önbelleği sabit adlı (`dd-dev`, `DD_BUILD=null`): sürümlü `pk-*`/`?v=` dosyaları her yayında birikir, hiç silinmez (depolama şişmesi; güvenlik değil) | ACIK_RISK (kaynak okuması) |

**Depolanmış XSS: bulunmadı (PASS, gerçek koşu).** 14 yüzey × 5 yük, B hesabının tarayıcısında `window.__xss = 0`, DOM'da ham `on*`/`<script>`/`javascript:` öğesi 0, konsol/sayfa hatası 0.

## 1. Kullanıcı yazabilen ve başkasına gösterilen metin alanları (kaynak okuması)

Sunucu tarafında HİÇBİR alan HTML karakterlerini (`< > " ' & \``) süzmüyor; süzgeçler yalnız uzunluk, denetim karakteri, küfür maskesi, bağlantı/telefon ayıklama yapıyor (`chatfilter.js cleanChat/stripContacts`). Bağlantı süzgeci `https?://…` ve `alan.tld` biçimini `[bağlantı]` yapar; `javascript:` ve `<img …>` geçer.

| Alan | İşleyici (shared/) | İzinli karakter | Gösterildiği yer (istemci) | İstemci kaçışı |
|---|---|---|---|---|
| Sohbet g/f/c/p | `world.js:356 chat.send` → `social.js:67 chatGate` → `cleanChat` | her şey (≤140, denetim kar. boşluk) | `ui-social.js:35 line`, `:53 cl`, `:68`, `:150` konuşma listesi, `ui-odeme.js:275-288` menü/alıntı/şikâyet | `esc()` (canlı PASS) |
| Oyuncu postası | `world.js:118 mail.send` → `chatfilter.js:84 mailText` | her şey (≤400, boşluk tekleşir) | `ui-town.js:384-406` liste+parşömen; `metaops.js:232` bildirim akışı → `ui-duyuru.js:233` | `esc()` (canlı PASS) |
| Klan postası | `clanrules.js:349 clan.mail` → `mailText` | aynı | aynı | canlı PASS |
| Kral (ulus) postası | `world.js:130 mail.nation` → `mailText` | aynı | aynı (posta) | statik `esc` (kral olmak gerekiyor → canlı denenmedi) |
| Klan içi duyuru / tanıtım | `clanrules.js:518 clan.settings` → `:31 cleanNote` | her şey (≤400, 6 satır) | `ui-klan.js:139,152-153`, `ui-social.js:282` (klan sayfası) | `esc()` (canlı PASS) |
| Başbuğ adaylık sözü | `realmops.js:286 realm.run` → `cleanLine+cleanChat` | her şey (≤60) | `ui-dunya.js:198` aday listesi | `esc()` (canlı PASS) |
| Ferman | `realmops.js:345 realm.announce` → `cleanLine+cleanChat` | her şey (≤DECREE.max) | `ui-dunya.js:384 hooks.chatPin`, `realmops.js:232` akış | statik `esc` (Başbuğ olmak gerekiyor → canlı denenmedi) |
| Destek talebi başlık/mesaj | `destekops.js:72 ticket.open`, `:85 ticket.say` | her şey | yalnız sahibine (`ui-destek.js:72-81`); yönetici paneli depoda yok | `esc()` (canlı PASS, öz-yüzey) |
| Şikâyet açıklaması | `social.js:128-131 chat.report note` | her şey (≤REPORT_NOTE_MAX) | oyunculara gösterilmez (yönetici) | KAPSAM_DISI (panel yok) |
| Karakter adı | `account.js:38 checkCharName` / `roster.js:38` | `^\p{L}[\p{L}\p{N}]{2,11}$` | her yerde | güvenli (HTML karakteri yok) |
| Klan adı | `clanrules.js:281` / `state.js:20` | `^[\p{L}\p{N}][\p{L}\p{N} _-]{2,15}$` | her yerde | güvenli |
| Profil foto / unvan / sancak | `daily.js:128 profile.avatar`, `metaops.js:127 title.set`, `clan.banner` | tablo kimliği | `faceImg`, `titleIcon`, `bannerSvg` | güvenli (beyaz liste) |
| Ayarlar | `settings.js:21` | yalnız `lang ∈ {tr,en}` | — | güvenli |

İstemci statik taraması (`kanit/statik_tarama.txt`): kaynak `js/*.js` içinde 128 `innerHTML/insertAdjacentHTML/outerHTML` noktası; kullanıcı metni alanlarının (`text/notice/promo/slogan/subject/last/raw/note`) `esc()`'siz interpolasyonu yalnız statik oyun verisinde (NOTIF_CATS, ACH, UPKEEP, öğretici metinleri) — oyuncu verisinde yok. `toast()` `textContent` kullanıyor. `i18n.js`'te HTML yazımı yok. URL parametreleri (`?pay`, `?tod`, `?hd`, `?test`, `?gfx`, `?dev`) yalnız sabit karşılaştırma/beyaz listeyle kullanılıyor (yansıyan DOM XSS yok). `eval`/`new Function`: kaynakta ve paketlerde (`pk-oyun-7d6ee18958.js`, `pk-giris-9bd8eaa140.js`) 0.

## 2. Dinamik kanıt (gerçek sunucu + Chromium)

Komut: `cd k-xss && timeout 500 node _opus_denetim/betik/xss.mjs` → RC 0, ~2,5 dk. Ham: `kanit/xss.json`, `kanit/xss.log`, ekranlar `kanit/xss-*.jpg` (yalnız kanıt).

Yükler: `<img src=x onerror="window.__xss=(window.__xss||0)+1">` · `"><svg onload="…">` · `javascript:window.__xss=…` · `{{constructor.constructor('window.__xss=1')()}} ${window.__xss=1} \`x\`` · `'><script>window.__xss=…</script>&amp;&lt;`.

A hesabının 35 yazımı (HTTP): hepsi `200 ok` (sohbet g/f/c/p ×5, posta ×5, klan postası, klan duyuru+tanıtım, adaylık sözü, destek talebi; B de kendi talebini). İlk koşuda 10 mesaj/30 sn spam sınırı A'yı susturdu (beklenen); mesaj aralığı 3,2 sn yapılıp yeniden koşuldu. Depo dosyasında yükler HAM (`depo_ham: img/svg/script = true`).

B tarayıcısında açılan ekranlar ve sonuç (`xss` = `window.__xss`, `ham` = MutationObserver'ın yakaladığı `on*`/`SCRIPT`/`javascript:` öğesi):

| Ekran | xss | ham | yük metin olarak görünür |
|---|---|---|---|
| Sohbet şeridi g/f/c/p | 0 | 0 | evet |
| Sohbet penceresi Genel/Irk/Klan | 0 | 0 | 5/5 |
| Özel konuşma listesi + konuşma | 0 | 0 | 5/5 |
| Mesaj menüsü (⋯, `data-text` → yeniden çizim), şikâyet kutusu, alıntı (input değerine düz metin) | 0 | 0 | 5/5 |
| Posta listesi + 7 postanın parşömeni | 0 | 0 | 5/5 |
| Klan (duyuru/tanıtım), klan sayfası (herkese açık tanıtım) | 0 | 0 | 5/5 |
| Oyuncu kartı, Sıralama | 0 | 0 | — |
| Otağ (adaylık sözü) | 0 | 0 | evet |
| Bildirimler (posta akışı), Duyurular | 0 | 0 | 5/5 / — |
| Destek listesi + talep | 0 | 0 | 5/5 |
| **Son** | **0** | **[]** | konsol/sayfa hatası 0 |

Durum: **PASS** (gerçek koşu). Kapsanmayan: ferman ve ulus postası (Başbuğ olmak gerekir; seçim hafta dönümünde — statik `esc` doğrulandı, canlı BLOCKED), `kaynak.html` (geliştirme kaynakları, canlı açılmadı; aynı kaynak dosyaları statik tarandı).

## 3. Oturum jetonu, başlıklar, SW, global kancalar

- Jeton: `localStorage['dd_token_v1']` (43 kar. base64url, `crypto.randomBytes(32)`), çerez yok (`document.cookie=''`), sekme oturum kimliği `dd_session_v1`. Sunucuda yalnız SHA-256 özeti; 30 gün (`auth.mjs:7 sessDays`). → IST-02.
- Yanıt başlıkları (canlı, `kanit/hesap.json basliklar`): `/`, `/sw.js`, `/api/*` → `X-Content-Type-Options: nosniff`, `Referrer-Policy: same-origin`, `X-Frame-Options: DENY`, `COOP: same-origin`; API `Cache-Control: no-store`. **CSP yok, HSTS yok, Permissions-Policy yok.** CORS başlığı yok; `/api` OPTIONS/GET → 405 (çapraz köken `Authorization` isteği ön uçuşta düşer). Kimlik `Bearer` başlığında olduğu için CSRF yok (çerezsiz).
- Harici betik kaynağı: yok (index/kaynak.html'de `http(s)://` src/href yok; three.js gömülü). index.html satır içi betikler + `importmap` içinde `data:text/javascript` modülleri var → katı CSP için hash/`data:` izni gerekir.
- `postMessage`: yalnız `sw.js:49` (bildirim tıklaması) → `ui-kalicilik.js:421` `navigator.serviceWorker` 'message' dinleyicisi; bu kanala yalnız aynı kökenin SW'si yazabilir → köken denetimi gereksiz. Pencere düzeyinde `message` dinleyicisi YOK.
- Service worker: yalnız `GET` ve aynı köken; `/api/*` POST olduğu için hiç önbelleğe girmez. Canlı: SW etkin, `dd-dev` önbelleğinde 58 kayıt, `/api/` kaydı **0** (PASS). Range istekleri atlanıyor. Kayıt yalnız üst pencere + https/localhost (`index.html:82-84`). Önce ağ → eski sürüm kilitlenmesi yok; `controllerchange` → yenile düğmesi. → IST-06 (birikme).
- `window.__KORANT_YAPIT` (`tools/yapit/ortam.js:171`, `Object.freeze`): yalnız Yapıt derlemesinde aynı kökenin betiği tanımlar; `ui-ayarlar.js:207` `satir()` çıktısını HTML olarak basar, `ui-core.js:306` `pencere()` `textContent` kullanır. Çapraz kökenli üst çerçeve bu özelliği yazamaz; postMessage köprüsü yok → istismar yolu yok (BILGI, teknik risk yalnız aynı köken betiği için).

## 4. Hesap işlemleri (gerçek HTTP; `node _opus_denetim/betik/hesap.mjs`, RC 0, ham `kanit/hesap.json`)

| Deneme | Beklenen | Gerçek | Durum |
|---|---|---|---|
| Yanlış eski şifreyle `/api/auth/password` | 401 | 401 bad-login | PASS |
| Zayıf yeni şifre | 400 | 400 bad-pass | PASS |
| Şifre değişimi → eski jeton (aynı ve diğer cihaz) | 401 | 401 / 401; yeni jeton 200 | PASS |
| Eski şifreyle giriş | 401 | 401 | PASS |
| `logout` → aynı jetonla `/api/me` | 401 | 401 (istemci `api.js:209` jetonu da siler) | PASS |
| Oturum devri: B cihazı `/api/me` aldı, A cihazı `act` | 409 session-moved | 409 | PASS |
| Başlıksız (`X-DD-Session` yok / boş) `act` | (tasarım: denetlenmez) | 200 | IST-04 |
| `X-DD-Build` yok / yanlış | yok → 200, yanlış → 409 stale | aynı | IST-04 |
| Yasaklı karakter `/api/me` / `act` | block ban / 409 banned | aynı | PASS |
| **Yasaklıyken aynı hesapta diğer karaktere `char.select` + `daily.gift` + `chat.send`** | ret (hesap yasağı) | **200 ok, 200 ok, 200 ok** | **FAIL → IST-01** |
| **Yasaklıyken yeni `char.create` + `battle.start`** | ret | **200 ok, 200 ok** | **FAIL → IST-01** |
| Yasaklı karaktere geri dönüş | 409 banned | 409 | PASS (yasak kayıtta duruyor) |

## 5. Bulgular

### IST-01 — ORTA — Yasak hesap değil karakter kapsamlı; yasaklı oyuncu diğer/yeni karakterle oynamaya devam eder
- SHA d80a31e1. Dosyalar: `oyun-son/shared/guard.js:46` (`banOf(p)` → `p.guard`, karakter kaydı), `:74 gate`, `:186 adminBan(store, pid…)`; `oyun-son/shared/world.js:587` (`gate` yalnız seçili karakterde); `oyun-son/shared/account.js:90 charCreate`, `:120 charSelect` (yasak denetimi yok); metin `guard.js:51` ve `oyun-son/js/ui-guvenlik.js:56` "Hesabın … kapatıldı".
- Tekrar: `cd k-xss && timeout 300 node _opus_denetim/betik/hesap.mjs` (port 8812) → `kanit/hesap.json` `adim.ban_*`.
- Beklenen: hile koruması/yönetici yasağı hesabı kapatır (ekran ve ileti öyle söylüyor); aynı hesabın diğer karakterleri ve yeni karakter açma reddedilir.
- Gerçek: `ban_char_select_diger 200`, `ban_diger_karakter_act 200`, `ban_diger_karakter_chat 200`, `ban_char3_create_yasakliyken 200`, `ban_yeni_karakter_act (battle.start) 200`. Arayüz kilit ekranında kalsa da tek `fetch('/api/char',{type:'char.select'})` yeter.
- Kök neden: yasak durumu oyuncu (karakter) kaydında (`p.guard`); hesap belgesi (`acct`) yasak bilgisini taşımıyor; `charCreate/charSelect/claim` yasak denetlemiyor. Not: yeni hesap açmak da kolay (IP başına saatte 6), bu yüzden YUKSEK değil ORTA; ama birikmiş eşya/akçe taşıyan alt karakterler ve 3 yuva hileciye kesintisiz devam sağlar, ileti de yanıltıcı.
- Çözüm: yasağı hesap düzeyine taşı (`acct` belgesinde `ban {until, perm, why}` ya da `charCreate/charSelect/claim`'de hesabın bütün karakterlerinde `banOf` taraması; `gate`'e hesap yasağı); en azından yasaklı karakter varken `char.create` ve `char.select` reddi. Karakter kapsamı bilinçli tasarımsa ileti "Bu karakter…" olmalı.
- Fable REV04'ten etkilenir mi: **HAYIR** (sunucu/kural katmanı).

### IST-02 — DUSUK — CSP yok, jeton localStorage'da (derinlemesine savunma)
- `sunucu/sunucu.mjs:68 SEC` (CSP/HSTS/Permissions-Policy yok), `oyun-son/js/api-temel.js:5 K_TOKEN`, `oyun-son/js/api.js:58`, `sunucu/auth.mjs:7 sessDays: 30`.
- Tekrar: `kanit/hesap.json basliklar`; `kanit/xss.json tarayici.localStorage_jeton`.
- Beklenen: XSS durumunda zararı sınırlayan CSP (`script-src 'self' 'sha256-…'`, `object-src 'none'`, `base-uri 'none'`, `frame-ancestors 'none'`).
- Gerçek: CSP yok; jeton JS'ten okunabilir, 30 gün geçerli, yenilenmiyor. Şu an XSS bulunmadığı için (Bölüm 2) doğrudan istismar yok; tek bir `esc` unutulması = jeton sızması ve 30 günlük hesap kullanımı (şifre değişimi eski şifre istediği için kalıcı ele geçirme değil).
- Çözüm: hash tabanlı CSP (satır içi 4 betik + importmap; `data:` modül URL'leri için `script-src` `data:` gerekir ya da importmap `data:` girdileri gerçek dosyalara çevrilir); TLS vekilinde HSTS; isteğe bağlı oturum süresini kısaltma / kayan yenileme.
- REV04 etkisi: **BELKI** (index.html paketleyici çıktısı değişirse CSP hash'leri de değişir).

### IST-03 — DUSUK — Susturma da karakter başına
- `oyun-son/shared/social.js:68` (`ctx.store.get('mute', String(ctx.pid))`). Kaynak okuması; canlı denenmedi (IST-01 ile aynı mekanizma kanıtlandı). Susturulan oyuncu aynı hesabın diğer karakteriyle yazmayı sürdürür. Çözüm IST-01 ile birlikte. REV04: HAYIR. Durum: ACIK_RISK.

### IST-04 — BILGI — Tek oturum / sürüm kilidi başlıksız istekte atlanır
- `oyun-son/shared/guard.js:93-98` ("Oturum bildirmeyen istek denetlenmez"). Canlı: `ses_baslik_yok_act 200`, `ses_bos_baslik_act 200`, `ses_eski_derleme_basliksiz 200`.
- Etki: kilit bir kullanıcı deneyimi özelliği; jetonu olan herkes `/api/me` ile zaten devralabilir, güvenlik sınırı değil. Yan etki: çalınmış jetonu başlıksız kullanan saldırgan kurbanın sekmesini düşürmez → kurban fark etmez; eski sürüm istemci başlıksız kalırsa `stale` kilidi işlemez. Öneri: sunucu-kipli istemcide başlık zorunlu (`sid` yoksa 400) ya da belgede "güvenlik denetimi değildir" açıkça. REV04: HAYIR.

### IST-05 — BILGI — Ham HTML sunucuda saklanıyor
- `chatfilter.js:77-84`, `clanrules.js:31`, `destekops.js:19-22`, `realmops.js:249`. Canlı: `xss.json depo_ham = {img,svg,script: true}`. İstemcinin bütün gösterim yolları kaçışlıyor (PASS). Gelecekteki yönetici paneli, e-posta, cihaz bildirimi (Notification body düz metin — güvenli) ya da dışa aktarma bu alanları HTML'e koyarsa XSS olur; şikâyet notu ve destek talepleri doğrudan personel ekranına gidecek alanlar. Öneri: sunucuda `<`/`>` için girişte red ya da en azından personel aracında zorunlu kaçış testi. REV04: HAYIR.

### IST-06 — BILGI — SW önbelleği birikir
- `oyun-son/sw.js:6-8` (`DD_BUILD = null` → `CACHE='dd-dev'` sabit; `activate` yalnız farklı adlı önbellekleri siler), `:30` her 200 GET'i koyar. Sürümlü `pk-*-<karma>.js` ve `?v=` dosyaları her yayında yeni anahtar → eski sürümler hiç silinmez (tek oturumda 58 kayıt ölçüldü; birikme kaynak okumasıyla). Güvenlik etkisi yok (API önbelleğe girmiyor — PASS). Öneri: `CACHE` adına derleme kimliği ya da `activate`'te `pk-` dışı eski karmaları budama. REV04: BELKI (paketleyici).

## 6. Yürütülen komutlar ve RC

| Komut | RC | Süre | Not |
|---|---|---|---|
| `git archive d80a31e… … \| tar -x` + node_modules kopyası | 0 | — | izole kopya |
| `timeout 400 node _opus_denetim/betik/xss.mjs` (1. koşu) | 0 | ~2 dk | spam susturması c/p yazımlarını kesti (beklenen) → aralık 3,2 sn |
| `timeout 500 node _opus_denetim/betik/xss.mjs` (2. koşu) | 0 | ~2,5 dk | 35/35 yazım ok, xss 0 |
| `timeout 500 node _opus_denetim/betik/xss.mjs` (3. koşu, +bildirim/duyuru/SW/jeton) | 0 | ~2,5 dk | nihai kanıt `kanit/xss.json` |
| `timeout 300 node _opus_denetim/betik/hesap.mjs` | 0 | ~40 sn | `kanit/hesap.json` |
| statik grep taramaları → `kanit/statik_tarama.txt` | 0 | — | |

Sunucu süreçleri betik sonunda SIGTERM ile kapatıldı; PostgreSQL kullanılmadı (küme açılmadı).

## 7. Yapılamayanlar / kapsam dışı
- Ferman (`realm.announce`) ve ulus postası (`mail.nation`) canlı: **BLOCKED** — Başbuğ olmak hafta dönümü seçimi gerektiriyor; seçim belgesini yamalamak saldırı yüzeyini yapay kurmak olurdu. Gösterim kodu statik olarak `esc`'li.
- Şikâyet notu / destek talebinin personel görünümü: **KAPSAM_DISI** (depoda yönetici paneli yok).
- `kaynak.html` (geliştirme sayfası) canlı XSS turu yapılmadı; aynı kaynak dosyalar statik tarandı. Paket ↔ kaynak eşdeğerliği bu denetimde ölçülmedi.
- PostgreSQL deposuyla XSS turu yapılmadı (depo türü gösterimi etkilemez; JSON metin bayt bayt saklanıyor).
- Gerçek telefon / Android WebView / Yapıt iframe ortamı denenmedi.
