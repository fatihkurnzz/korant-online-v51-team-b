# Korant Online V51 — B1 Bağımsız Kabul Denetimi (Sonnet)

**Tarih:** 2026-12-03 · **Denetlenen:** `origin/team-b/integration` @ `26b7619` (B1-01 `2e68625`, B1-02 `04e3c94`, B1-03 `47c30ae`)
**Yöntem:** ayrı çalışma ağacı (ana ağaca dokunulmadı), `?dev=1` yerel kip, gerçek Chromium + gerçek dokunma (`tap`), her iki halk. Oyun kodu **değiştirilmedi**.
**Karşılaştırma tabanı:** `e342406` (B1 öncesi). Araçlar ve ham veri: `docs/B1_DENETIM_KANIT/`.

## Karar özeti

| Görev | Karar |
|---|---|
| B1-01 Çanta/Örs | **KOŞULLU — KABUL EDİLMEZ.** 2 gerçek kusur (aşağıda K-1, K-2); biri B1-01'in kendi yamasının getirdiği gerileme. |
| B1-02 Ses | **KABUL** (Örs senkronu ölçülerek doğrulandı); zafer/yenilgi fade-out iyileşmesi ölçülemedi (ŞERH-1). |
| B1-03 Codex altyapı | **KABUL** (bağımsız yeniden üretimle doğrulandı). |
| Birleşik regresyon | 45/46 kapı geçti; **1 başarısız** (`arena_liste_esit`) = bayat referans yanlış-negatifi (Y-1), oyun hatası değil. |

## K — Kabulü engelleyen kusurlar (B1-01)

**K-1 · Örs: başarı %, maliyet ve RİSK uyarısı düğmelerin altında kalıyor (gerileme).**
H-2 yaması Örs düğmelerini 44 px yaptı (`css/p33-kabul.css` satır ~346); sol panel yüksekliği artmadı, düğme satırı `sticky` + yarı saydam zeminle metnin üstüne bindi.
- 880×406: maliyet satırı 288–309, düğmeler 299'dan başlıyor → maliyet kısmen, **risk uyarısı (315–328) tamamen** örtülü. Risk uyarısı «+6 ve üstünde başarısız deneme bir artı düşürür» içeriği taşıyan güvenlik metnidir.
- 667×375: `%başarı`, maliyet ve risk satırlarının **üçü de** düğmelerin altında (ölçüm: satır 271–328, düğme üstü 268).
- EN (`ocak` 880): maliyet satırı «1× Coarse Stone (you have 238) ·» diye kesiliyor, akçe kısmı görünmüyor.
- **Taban karşılaştırması:** `e342406`'da aynı ekranda risk satırı (279–292) düğmelerin (294) üstünde görünüyordu → bu, B1-01'in getirdiği gerileme. (Ekran: `ekran/B1_oncesi_880x406_ors.png` ↔ `B1_sonrasi_880x406_ors.png`.)
- İki halk, üç ölçü. 412×915'te (oyun 90° dönüyor) risk satırı yine görünmüyor; yalnız başarı + maliyet okunuyor.
- Önerilen düzeltme: düğme satırını `sticky` yerine akışa al ya da `.ors-l` içinde metin bloğunu kaydırılabilir yap; ölçüt olarak «`.ors-line/.ors-cost/.arisk` ile `.ors-btns` kesişmez» testi eklensin (`arac/ui.js` içinde hazır).

**K-2 · 667×375'te kapat (✕) düğmesi 34×34 px — H-2 «44×44» ölçütü sağlanmıyor.**
B1-01 CSS'inde `#win .wclose` / `#win > .frame > header .wclose` kuralları var; **`.wclose` sınıfı hiçbir JS/HTML'de yok** (`ui-core.js:289` düğmesi `class="x" data-a="closeWin"`). Kural ölü; 44 px'e ulaşılan yerlerde (880) başka kural sağlıyor.
- 667×375'te her iki halkta Çanta ve Örs ✕ = 34×34 (tüm `#win button, [data-a]` taraması: 667'de başka <44 hedef yok; 880 ve 412'de sıfır).
- Aynı ölü seçici Neon'un olası «kapat ≥44» testlerini boş küme üzerinden **sahte geçirir** (bkz. Y-2).
- Düzeltme: seçiciyi `#win header .x` yap.

## Doğrulananlar (B1-01)

- **Gerçek dokunma:** 2 halk × (880×406, 667×375, 412×915), TR; ek olarak 880×406 EN. Eşya seçimi → eylem düğmeleri (Kuşan, Örs'te bas, Pazara koy/Parçala, Sat) görünür ve hepsi ≥44×44, ekran içinde (Çanta H-1 düzeltmesi **geçti**; «Toplu sat/parçala» düğmesi `.ivmain` kaydırma alanında seçim sonrası yukarı kayıp ekran dışında kalabiliyor — kaydırılarak ulaşılır, bilgi).
- **Kuşanma:** «Kuşan» düğmesi doğrudan kuşanmaz, Karakter penceresine yönlendirir; orada eşya seçilip kartın «Kuşan»ına dokununca `eq.wr = 2` olarak kayda geçti (gerçek tap). Not: kart düğmesi (`kxEquip`) 38 px yüksekliğinde (<44, B1 kapsamı dışı modal; ayrıca not edildi).
- **Yükseltme:** 6 ardışık gerçek «Onayla» dokunuşu × 6 kombinasyon (2 halk × 3 ölçü): her seferinde taş ve akçe düştü, sonuç satırı çıktı, JS hatası yok. Ocak EN'de test aracı kuşan adımında bayat el tutacağı hatası verdi (araç kusuru; yükseltme etkilenmedi).
- **Yeni metin:** «Bu kademe için gereken taş elinde yok…» (`ui-esya.js`) EN karşılığı `en-ui.js`'te var; `anvilUp` artık taşı yeten ilk eşyayı seçiyor. Kod incelendi; EN dizgisi tam eşleşiyor.
- **+5 koruması / yükseltme kuralları:** gerçek `shared/game.js` işleyicisi, 2 halk × 2 taban × 3 derece × +1…+9 × muska aç/kapa × 40 zar = **8.640 çağrı → 0 ihlal** (`arac/artibul.mjs`). Başarısız deneme +5'in altına hiç inmedi; +5 ve altında `drop` hiç yok; `drop` sonucu daima `max(5, p−1)`; muska varken `drop` yok; muska +5 ve altında `charm-useless` ile reddedildi (2.400 ret); eşya hiç yok olmadı. Ayrıca `KORANT_V22_ORS_TEST` (tüm olasılık tablosu + gerçek işleyici) geçti.
- **Kayıt kalıcılığı:** 4 Örs yükseltmesi + eşya/kaynak verme sonrası sayfa yenilendi; eşya listesi (kimlik, taban, artı, derece), taş, akçe, muska, `upOk/upFail`, kuşanım **birebir aynı** (iki halk). `localStorage dd_local_world_v2` boyu değişmedi. Test: `arac/kalici.js`.
- **Bildirim çakışması:** (a) `clearToast` + `openWin` başlığı değişince temizleme çalışıyor (Örs'te önceki toast kalmadı; yalnız Örs'ün kendi «İşlenecek eşyayı göster» ipucu görünüyor). (b) Başarım şeridi (`.p33-serit`, `top:56px`) Çanta açıkken pencere üstüne biniyor (880 ve 667'de «BAŞARIM 3» Çanta başlık/filtre bandında); `pointer-events:none` olduğundan dokunmayı engellemiyor ama görsel çakışma var (düşük). (c) H-5 (savaş sonucu altında şerit) **uçtan uca yeniden üretilemedi**: ilk zaferde seviye/başarım şeridi çıkmadı; CSS kuralı (`.savas-altta`) yalnız kod okumasıyla doğrulandı → **YAPILMADI sayılmalı**.
- Çanta 880×406: seçili eşyada bilgi bloğu (`.ivinfo`) ~30 px'e sıkışıp yapışkan düğme şeridinin arkasında kalıyor (kuşanılıyla kıyas satırı görünmüyor). H-1'in yan etkisi; orta önem.

## B1-02 Ses

- **Örs senkronu:** 4 deneme × iki halk, `AudioBufferSourceNode.start` ve DOM sonuç satırı (`.ares`) zaman damgalı. B1 sonrası sonuç sesi **t≈2475–2537 ms**, görsel sonuç **2565–2638 ms** → ses görselden ~90–120 ms önce, **tek olay**. B1 öncesi (taban) sonuç sesi tık anında 2000 ms gecikmeyle programlanıyordu (≈2080 ms; görselden ~500 ms önce). `ANVIL_TENSION_MS` 2000→2400, `ui-esya.js` `TENSION_MS` ile eşit. 3. denemede 300 ms sonra ikinci tıklama **ek ses üretmedi** (tek olay koruması çalışıyor).
- **NPC ses + EN altyazı:** `v51_ses_yaratik` iki halk GEÇTİ (altyazı «The hearth is burning. Catch your breath.» / «Sit. Rest by the fire.», Türkçe karakter yok). B0'daki 2 «başarısızlık» oyun hatası değil, **bayat test beklentisiydi** (kod 2 Ara kullanıcı kararını izliyor: `test/birim/ses_denetim.mjs` 119–121). B1-02 testi koda uydurdu; bu meşru ve `ses_denetim` ile tutarlı. `ses_denetim` 1.057/1.057.
- **Zafer/yenilgi fade-out (ŞERH-1):** 1-1 zaferinden «✕ hub» ile 300 ms ve 2,5 sn sonra çıkış: B1 öncesi ve sonrası **aynı** gain-ramp/stop dizisi (≈85 ms sonra 3 stop + setTarget 0). Yani düzeltmenin gözlemlenebilir fark yarattığı **gösterilemedi**; gerileme de yok. Yenilgi ezgisi tarayıcıda **denenmedi** (YAPILMADI); yalnız kod (`stop('bt.defeat', .35)`) ve `ses_denetim` kapsıyor.

## B1-03 Codex deterministik altyapı — KABUL

- `kabul_test.py` 7/7 OK. Pilot Sv12 (`--jobs 2`) ve (`--jobs 3`): `r28-L12.json`, `r29-L12.json`, `sonuc.json` **bayt bayt aynı** (SHA-256) → iş parçacığı sayısından bağımsız.
- Aynı dizinde yeniden koşu: «kayıt noktasından» atladı.
- **Bağımsız kesinti/devam:** Sv13 pilotu ~6 sn sonra SIGINT → r29 `Proses çıkışı 130`, r28 kaydedilmiş; yeniden çalıştırma yalnız r29'u tamamladı; sonuç temiz koşu ile **bayt bayt eşit**.
- Farklı tohum tabanları (`--r28-seed 911000000 --r29-seed 922000000`) farklı çıktı verdi; 900.000.000 altı tabanı koşucu reddediyor.
- Sv40 pilot koştu (r28: 18, r29: 13 ihlalli satır — pilot kabul sonucu vermez). Tam 54×200 ölçümü Codex'te sürüyor; **bu denetimde yeniden üretilmedi**.

## Birleşik regresyon (`bash test/calistir.sh tarayici`)

46 kapı: **45 GEÇTİ, 1 KALDI**. Statik/paket (sözdizimi 240, importlar, dosya sınırı 445/511, paket tazeliği), 9 kabul + P35/R5, 9 birim, 6 içerik + EN kaynak, replay 1024 + git canlı, sunucu otorite, güvenlik, **PostgreSQL 7/7**, stil eşdeğerliği, duman ×2, ses+yaratık ×2, kayıt, sunucu kipi, ses grafiği, ses döngüsü — geçti.

## Y — Yanlış pozitif/negatif araştırması

**Y-1 · `birim/arena_liste_esit` (KALDI, 495/500) — bayat referans.** Aynı sonuç B1 öncesi `e342406`'da da var (kaldı 495/500) → B1 gerilemesi değil; B0'da «GEÇTİ» denmesi varsayılan `N=60` yüzündeydi, B0-04 `N=500` yapınca ortaya çıktı. Farklı 5 oyuncunun hepsi `mirage_dagger` kullanan hırsız; neden: test referansı (`1051e43~`) `shared/`'ın tamamını alıyor, sonrasındaki meşru eşya dengesi (`f0ae26c`, `1e2995c`: Mirage zehri kısıldı) `power` değerini değiştiriyor. Kanıt: referansta yalnız `pvpops.js` eski, `items.js` vb. güncel tutulunca **500/500 eşit** (`veri/arena_liste_esit_duzeltilmis_referans.log`). Öneri: testin referansını yalnız `pvpops.js`'i geri alacak biçimde değiştir (ONCE_KOK ile).

**Y-2 · Ölü `.wclose` seçicisi** (K-2): boş küme üzerinden «tüm düğmeler ≥44» tipi testler sahte geçer. Bizim ilk sürücümüz de aynı tuzağa düştü; `length > 0` koşulu ekledik.

**Y-3 · Bayat NPC-EN beklentisi:** B0'daki `v51_ses_yaratik` 2 başarısızlığı yanlış-negatifti (test, kullanıcı kararından önceki davranışı bekliyordu).

**Y-4 · Doğrulanamayanlar:** Neon'un B1-01/B1-02 kendi tarayıcı testleri depoda yok (`test/tarayici/` altında yalnız `v51_ses_yaratik.js` değişti); «2 halk × 2 ekran GEÇTİ» iddiası **yalnız commit mesajına** dayanıyor ve 667×375'teki K-2'yi yakalamadığı için kapsamı sorgulanmalı (667 yalnızca Çanta/Örs için istendi, ✕ ölçülmemiş görünüyor).

## Açık / YAPILMADI

- Gerçek Android/iOS cihaz (H-7, nihai kabule ertelendi).
- Yenilgi ezgisinin tarayıcı doğrulaması; H-5 uçtan uca.
- Ocak EN kuşanma/yükseltme tam akışı (araç kusuru; yükseltme çalıştı).
- Codex tam 54×200 koşusunun sonucu.
- Gerçek ses kulak denetimi (yalnız zamanlama ölçüldü).

## Yeniden üretme

`docs/B1_DENETIM_KANIT/arac/`: `ui.js <halk> <W> <H> <tr|en> <port>`, `ses.js`, `zafer.js`, `kalici.js`, `artibul.mjs <oyun-son>`, `codex.sh`. Oyun `python3 -m http.server <port> -d oyun-son` ile sunulur; `NODE_PATH=/opt/node-tools/node_modules`.
