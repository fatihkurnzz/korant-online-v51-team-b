# Korant Online V51 — B1 Bağımsız SON KABUL Denetimi (Sonnet)

**Tarih:** 2026-12-03 · **Denetlenen:** `team-b/integration` @ `810998bf3a613b9d12bc396a34b7332938003d42`
**Karşılaştırma tabanları:** `26b7619` (önceki denetim), `e342406` (B1 öncesi).
**Yöntem:** ayrı `git worktree` (oyun kaynağı DEĞİŞTİRİLMEDİ), `?dev=1` yerel kip, gerçek Chromium, gerçek dokunma (`tap`), iki halk (Sancak/Elentha, Ocak/Kragmir), 880×406 · 667×375 · 412×915 (oyun 90° dönüyor; ölçüler döndürülmüş eksende okundu).
**Süre/CPU:** yapay CPU veya toplam süre sınırı konmadı. Betiklerdeki `timeout` yalnız askıya karşı tek tarayıcı oturumu yedeğidir; hiçbir koşu bu yedeğe takılmadı.
**Kapsam dışı bırakılanlar (talimat gereği):** Codex tam simülasyonu, A takımı, B2, gerçek Android.
**Kanıt:** `docs/B1_SON_KABUL_KANIT/` (arac/ · veri/ · ekran/). Önceki denetim: `docs/B1_SONNET_BAGIMSIZ_DENETIM.md` + `docs/B1_DENETIM_KANIT/`.

## 0. Karar özeti

| # | Madde | Karar |
|---|---|---|
| 1 | Örs başarı oranı / maliyet / risk metni çakışması | **RET** |
| 2 | Gerçek `.x` kapat düğmesi, 44×44 CSS px | **RET** (667×375'te 34×34) |
| 3 | Çanta bilgi alanı ve bildirim çakışmaları | **RET** |
| 4 | Karakter «Kuşan» düğmesi 44×44 | **RET** (76×38) |
| 5 | İki halkta gerçek savaş sonucu H-5 | **RET** (880×406 ve 412×915'te çakışma var; yalnız 667×375 temiz) |
| 6 | Gerçek zafer/yenilgi erken çıkış + ses fade-out | **KABUL** (davranış; Neon'un kanıt yöntemi geçersiz — aşağıda) |
| 7 | Kragmir EN gerçek dokunma kuşanma/yükseltme + yenileme birebir kalıcılık | **KABUL** (davranış, bağımsız kanıtla) · 2 yeni EN kusuru bulundu |
| 8 | `arena_liste_esit` N=500 ve referans doğruluğu | **KABUL** |
| 9a | `CLAUDE.md` yetki/süre protokolü | **RET** (kalan çelişkiler) |
| 9b | B1-03 seviye aralığı (Sv12–65 = 54) | **KABUL** |
| 10 | Önceki denetim raporu/ham kanıtı entegrasyon dalında | **RET** (yok) |
| 11 | Birleşik regresyon gerçek sayı ve ham sonuç | **KABUL** — gerçek sayı **46/46** (Neon'un «47/47» beyanı 1 bilgi satırını sayıyor → düzeltilmeli) |
| — | Neon `b1_dogrula` `allOk:true` | **YANLIŞ POZİTİF** (çoğu madde için) |

**B1 KAPATILAMAZ.** Gerekçe: Madde 1–5 ve 10 açık; kullanıcıya dönük 5 düzeltmenin hiçbiri CSS/JS'te yapılmamış — `26b7619..810998b` arasında `oyun-son/css/` altında **0 değişiklik** (`git diff --stat`), `ui-envanter.js`/`ui-core.js`/`ui-esya.js` da değişmemiş. Commit yalnızca `audio.js` (`audioState().active` alanı), `p33-canli.js` (`.p25bres` algısı), test aracı, belge ve paketi değiştirmiş.

## 1. Örs başarı / maliyet / risk çakışması — RET

Ölçüm (`ui.js`, gerçek dokunma; `.ors-line/.ors-cost/.arisk` ↔ `.ors-btns`):

| Ölçü | `.ors-line` | `.ors-cost` | `.arisk` (risk uyarısı) | düğme üstü | Sonuç |
|---|---|---|---|---|---|
| 880×406 TR (iki halk) | 271–286 | 288–309 | 315–328 | 299 | maliyet + risk **düğmelerin altında** |
| 667×375 TR (iki halk) | 271–286 | 288–309 | 315–328 | 268 | **üçü de** düğmelerin altında |
| 412×915 TR (iki halk) | — | kesişir | kesişir | — | maliyet + risk kesişir |
| 880×406 EN (Ocak) | 271–286 | 288–**328** (2 satıra taşar) | 334–347 | 299 | daha kötü |
| 667×375 EN (Ocak) | 271–286 (kesişir) | 288–328 | 334–347 | 268 | üçü de kesişir |

Önceki denetimdeki değerlerle **birebir aynı** (271/288/315 ↔ 299/268). Ekran: `ekran/ors_880x406_ocak_TR.jpg`, `ors_667x375_sancak_TR.jpg`, `ors_880x406_ocak_EN.jpg`, `ors_412x915_sancak_TR.jpg` — 667'de «%100 Başarı / maliyet / risk» satırları düğmelerin arkasında silik; «Önizleme» düğmesi sağ kenarda kesik.
Neon'un `b1_dogrula.js`'i Örs yerleşimini hiç ölçmüyor.

## 2. `.x` kapat düğmesi — RET

- 667×375, **iki halk**, Çanta ve Örs: `#win header .x` (`data-a="closeWin"`) = **34×34**. 880×406 ve 412×915: 44×44 (geçti).
- `css/p33-kabul.css:342` hâlâ ölü `.wclose` seçicisini içeriyor (`ui-core.js:289` düğmesi `class="x"`; `.wclose` ne JS'te ne HTML'de var → sayım 0). Düzeltme yapılmamış.
- Neon'un testi bu düğmeyi ölçmüyor.

## 3. Çanta bilgi alanı ve bildirim çakışmaları — RET

- **Bilgi alanı:** `.ivinfo` içinde yapışkan `.ivacts` (151 px) eşya bilgisini örtüyor. 880×406: bilgi bölgesi 90–350, düğmeler 198–349 → düğmelerin üstünde yalnız **108 px** görünür (içeriğin %53'ü; kaydırma yüksekliği 491). 667×375: yalnız **77 px** (%42; 538). Ekranda stat satırları (örn. «Gerekli STR 167, HP 90 · Savunma 104») düğmelerin arkasında kesiliyor, bir «1.440» silik metni düğmelerin altından görünüyor — `ekran/canta_667x375_sancak_TR.jpg`. İki halk aynı.
- **Bildirim:** Çanta açıkken başarım şeridi (`.p33-serit`, `top:56px`) pencere başlığı bölgesine biniyor (aynı görüntüde «BAŞARIM 3»). `pointer-events:none` olduğu için dokunmayı engellemiyor; görsel çakışma duruyor.
- Bildirim temizleme (`clearToast`) önceki denetimde doğrulanmıştı ve değişmedi.

## 4. Karakter «Kuşan» düğmesi 44×44 — RET

Gerçek dokunmayla Çanta→Kuşan→Karakter→kart: `[data-a="kxEquip"]` = **76,3×38** (TR) / **72,3×38** (EN); 880×406, 667×375 ve 412×915'te aynı, iki halk. 44 px yok. (Çanta'daki eylem düğmeleri — Kuşan/Örs'te bas/Sat/Parçala — 44×44 ve görünür: bu parça geçti.) Karakter penceresinde ayrıca `kxSlot` 30–34, `sp «+»` 22×22, `kxF` filtreleri 28 px yüksek (B1 kapsamı dışı, bilgi).

## 5. Gerçek savaş sonucu H-5 — RET

Yöntem: taze karakter (dev yardımcısı YOK, `H5=1`), gerçek 1-1 savaşı, sonuç ekranı açıkken `.p33-serit` ↔ `.p25bres` içindeki tüm görünür metin/düğmeler için kesişim gözlemcisi + ekran.

| Ekran | Halk | Şerit | Kesişen sonuç öğeleri |
|---|---|---|---|
| 880×406 | Sancak, Ocak | `savas-altta`, 341–386 | **«Devam» (1,4–2,0 bin px²) ve «Savaş dökümü» (2,8–4,0 bin px²)** — şerit görünür kaldığı sürece |
| 412×915 (döndürülmüş) | Sancak, Ocak | 385–530 | aynı iki düğme |
| 667×375 | Ocak | 310–355 | yok |
| 667×375 | Sancak | 310–355 | ilk karelerde Devam 141 / Savaş dökümü 206 px², sonra 0 |

Ekran: `ekran/h5_zafer_880x406_ocak.jpg` — «Başarım 1» bandı «Devam» ve «Savaş dökümü» üzerinde. Neon yalnız 667×375'te test etti; orada şerit (318–363) düğme sırasının (284–318) hemen altına denk geliyor, bu yüzden `0` çıktı. Kod değişikliği (`.p25bres` algısı) şerite `savas-altta` sınıfını veriyor; ancak o sınıfın konumu 880 ve 412'de düğmeleri örtüyor. Yenilgi sonucunda şerit çıkmadı (örnek yok).

## 6. Erken çıkış + ses fade-out — KABUL (kanıt yöntemi Neon'dan farklı)

Neon'un `A.play('bt.defeat')` doğrudan çağrısı ve `audioState().active` sorgusu kabul edilmedi. Bağımsız yöntem: **gerçek savaş** (zafer: 1-1; yenilgi: seviye-1 karakter, 3-20; OTO ×3 hız) → sonuç ekranı → gerçek dokunmayla «✕ hub» → **tarayıcının ses çıkışına takılan AnalyserNode** (yalnız Savaş kanalı açık, diğer kanallar kısık) ile 25 ms RMS. 2 halk × 3 ekran × {zafer, yenilgi} = 12 koşu + `e342406` taban koşuları.

| Durum | Çıkıştan sonra sessizlik (RMS < 0,003) |
|---|---|
| Taban `e342406`, zafer (667) | 1,3 sn |
| Taban `e342406`, yenilgi (667) | 2,1 sn |
| 810998b, zafer, 6 koşu | 0,6 – 1,0 sn |
| 810998b, yenilgi, 6 koşu | 0,5 – 1,2 sn |

Ezgi artık çıkışta kısılıyor (taban: doğal sonuna dek çalıyor). Gözlemler (kusur değil): fade çıkış dokunuşundan ≈0,3–0,5 sn sonra başlıyor; 880×406 ve 412×915 yenilgide çıkıştan sonra 0,3–0,8 sn aralığında ezginin zirvesi (RMS 0,11–0,14) duyuluyor, sonra ≈1,1 sn'de sessizlik. `ses_denetim` ve `v51_ses_yaratik` geçiyor. Ham: `veri/savas_ses/`, `veri/ses_baz/`.

## 7. Kragmir EN gerçek dokunma + kalıcılık — KABUL (iki yeni EN kusuruyla)

`kalici2.js`: Ocak, EN; Çanta → «Equip» (gerçek tap) → Karakter → kart → «Equip» (gerçek tap) → kuşanım 0→1 → Örs'te 3 gerçek «Confirm» (880×406 ve 667×375). Sayfa YENİLENDİ, oyuna yeniden girildi. Karşılaştırılan (JSON birebir): `lvl, akce, stones, charms, embers, items[120 eşya: id/b/p/g…], heroes, stats, faction, eqIds` + seçili eşyanın EN bilgi metni → **hepsi aynı (`tumuAyni:true`), iki ölçüde**. `dd_*` anahtar sayısı 9=9. Neon'un testi yalnız dil + anahtar sayısına bakıyordu, kuşanmayı doğrudan `ACT.kxEquip()` ile yapıyordu; bu denetimin kanıtı onunkinden bağımsız ve daha güçlü. Not: bir eşsiz miğfer «Gerekli STR 167» nedeniyle kuşanılmadı (oyun kuralı); script kuşanılabilen ilk eşyaya geçti.
**Yeni bulgular (EN):**
1. Örs başarısızlık metni EN'de Türkçe ek taşıyor: **«Failed: the item dropped from +7 to +6'ya.»** (`ui-esya.js:26` `DAT` Türkçe «6'ya/7'ye» ekleri `en-ui.js:1487` EN şablonuna giriyor).
2. Çanta eylem düğmesi **«Pazara koy» EN'de çevrilmemiş** (`ui-envanter.js:54`, i18n'de karşılığı yok). `en_kaynak` taraması bunu yakalamıyor → **yanlış negatif**.

## 8. `arena_liste_esit` N=500 — KABUL

810998b üzerinde: **500/500 eşit, `farkli: []`**, referans = `1051e43~` `pvpops.js` + güncel `shared/` (git'ten). Bağımsız negatif kontrol: ayrı worktree kopyasında `pvpops.js` satır 38 `!== foe` → `=== foe` bozuldu → test **0/100 eşit, çıkış kodu 1** (hassas). Referans meşru: yalnız `pvpops.js` farkı ölçülüyor (önceki denetimin önerisi); bu, `shared/` genelindeki eşya dengesi kaymalarından bağımsızdır. (Kapsam daralması: `pvpops.js` dışındaki `shared/` değişiklikleri bu testle yakalanmaz — başka kapılar kapsar.)

## 9. `CLAUDE.md` ve B1-03 — 9a RET · 9b KABUL

**9b KABUL:** `docs/B1_03_CODEX_GOREV.md`: «54 seviye (Sv12–65, koşu sıra numarası 1–54)»; `test/denge/kabul.py: LEVELS = range(12, 66)` = 54 seviye; B2_01 girdisi, `B1-03.md`, CLAUDE.md tutarlı.
**9a RET — kalan çelişkiler:**
1. Başlık notu B Ekibi yetkisini `docs/B_GOREV_MATRISI.md`'ye bağlıyor (Neon tek entegratör) ama «Çalışma kuralları» altında hâlâ: *«Sonnet ana oyun deposunu doğrudan değiştiremez. Nihai değişiklik, entegrasyon, düzeltme, geri alma, kabul ve ret yetkisi yalnız Opus'tadır.»*, *«Opus süreci yönetir, doğrular, entegre eder.»* ve *«Eski kurallarla çelişkide BU BÖLÜM geçerlidir»* — başlığı «TARİHSEL A/OPUS KAYDI» olan bölüm kendini geçerli ilan ediyor.
2. Madde 3: «yapay duvar saati tavanı … yoktur» deniyor; ancak test yardımcılarında sabit tavanlar var: `test/tarayici/ilerleme.js` `savasSonu` `tavanSn=900`, `secici` `tavanSn=300` (kaynak etiket «yedek» ama 15 dk «çok geniş» değil); `test/bekci.mjs` başlık kullanımı `--tavan <sn>=3600` ve `test/calistir.sh` yorumu «Duvar saati tavanı (3600 sn) … CPU sınırları … → 400 / → 60» bayat (kodda `--cpu 0 --tavan 0`).
Doğrulanan: `calistir.sh` `--cpu 0 --durgun $BD --tavan 0`, `bekci.mjs` varsayılan `TAVAN=0`, `CPU=0`.

## 10. Önceki denetim raporu entegrasyon dalında yok — RET

`git ls-tree -r 810998b` içinde `docs/B1_SONNET_BAGIMSIZ_DENETIM.md` ve `docs/B1_DENETIM_KANIT/` **yok** (yalnız `origin/claude/opus-55-developer-prep-5qkdws`'te, `5e56a06`). `DEVAM_DURUMU.md`/`B_GOREV_MATRISI.md` K-1/K-2'ye hiç değinmiyor; B1 «Sonnet tekrar denetimine hazır» diye işaretli. (Entegrasyon yazarı Neon'dur; bu denetim o dala yazmaz.)

## 11. Birleşik regresyon — KABUL (gerçek sayı 46/46)

Bağımsız tam koşu: `bash test/calistir.sh tarayici` (810998b worktree, tek koşu, bu makinede): **46 kapı GEÇTİ · 0 KALDI · 0 ATLANDI**; çıktı 47 satır = 46 kapı + 1 **«icerik/en_anahtar (rapor)»** bilgi satırı (kapı değil; 827 bayat EN anahtarı raporluyor). Neon'un «47/47 GEÇTİ» beyanı bu bilgi satırını (ya da toplam satırı) sayıyor → doğru ifade **46/46 kapı**. Ayrıca: Neon'un `regresyon/ozet_bolum1.txt` (37 kapı) ve `ozet_bolum2.txt` (9 kapı) **iki ayrı koşunun** birleşimi; tek koşu kaydı değil. Alt sayılar (ham): sunucu+PostgreSQL 7/7, sunucu otoriteli savaş 4/4, `guvenlik.test` 29/30 + **1 SKIP** (PG varyantı, `DATABASE_URL yok`; PG ayrıca `sunucu.test` 7/7 ile koşuldu), duman ×2 JS hatası 0, `v51_ses_yaratik` ×2, kayıt, sunucu kipi, ses grafiği, ses döngüsü geçti. Ham: `veri/regresyon_tam/`. Not: `b1_dogrula.js` `calistir.sh`'in parçası değil.

## 12. Neon `allOk:true` — yanlış pozitif/negatif analizi

| Neon iddiası | Neden bağımsız kanıt değil |
|---|---|
| H-5 `h5OverlapHead/Btns = 0` | Yalnız 667×375; 880×406 ve 412×915'te şerit düğmeleri örtüyor (madde 5). Şerit konumu 667'de düğme sırasının tam sınırına denk geliyor. |
| Yenilgi erken çıkış `true→false` | `A.play('bt.defeat')` doğrudan çağrı; gerçek yenilgi değil. `active` sorgusu çıkıştan 600 ms sonra: doğal biti­şle fade ayırt edilemiyor; tabanla karşılaştırma yok. (Davranış doğru çıktı — madde 6 — ama kanıt yöntemi geçersiz.) |
| Kragmir EN kuşan | `ACT.kxEquip({id})` doğrudan çağrı, gerçek dokunma değil; Örs `.click()`; kalıcılık = `dd_lang` + `ddKeys>0`; eşya değerleri yenileme sonrası hiç karşılaştırılmıyor. |
| (hiç ölçülmeyen) | Örs yerleşimi, `.x` 44×44, `kxEquip` 44×44, Çanta bilgi alanı. |
| `en_kaynak` GEÇTİ | «Pazara koy» ve «+6'ya» EN kusurlarını görmüyor (yanlış negatif). |
| 47/47 | Bilgi satırı dahil (madde 11). |

## 13. Önem sırasıyla açık / eksik

1. **Y1 — Örs metin çakışması** (madde 1): 880/667/412, iki halk, TR+EN; düğme satırını akışa al ya da metin bloğunu kaydırılabilir yap; kabul testi: `.ors-line/.ors-cost/.arisk` ile `.ors-btns` kesişmez (`ui.js` içinde hazır), EN dahil.
2. **Y2 — H-5 şerit çakışması 880 ve 412** (madde 5): `.savas-altta` konumunu düğme sırasının altına/üstüne yeniden hesapla; kabul: iki halk × 3 ölçü `savas.js` (`H5=1`).
3. **Y3 — Çanta bilgi alanı** (madde 3): stat satırlarının düğmelerin arkasında kalması; 667'de 77 px.
4. **Y4 — `.x` 34×34 @667×375** (madde 2): seçiciyi `#win header .x` yap; ölü `.wclose`'u sil.
5. **Y5 — `kxEquip` 76×38** (madde 4): 44 px yükseklik.
6. **O1 — EN kusurları:** «Pazara koy»; Örs «+6'ya» eki; `en_kaynak` taramasına bu iki durumu ekle.
7. **O2 — `CLAUDE.md` kalan çelişkiler + test tavanları** (madde 9a).
8. **O3 — Önceki denetim kaydı entegrasyonda yok; K-1/K-2 izleme matrisinde yok** (madde 10).
9. **D1 — «47/47» beyanını 46/46 olarak düzelt;** tek koşu kaydı sakla (madde 11).
10. **D2 — Çanta/Karakter başka <44 hedefler** (`kxSlot` 30–34, `sp` 22, `kxF` 28) B1 kapsamı dışı; ayrı karar.
11. **Bilgi — fade başlangıç gecikmesi** ≈0,3–0,5 sn (madde 6).
12. **YAPILMADI (kapsam gereği):** gerçek Android/iOS (H-7), Codex tam 54×200 sonucu, gerçek kulak ses denetimi.

## 14. B1 kapatılabilir mi?

**Hayır.** Kullanıcıya dönük 5 madde (Örs metni, `.x` 44, Çanta bilgi alanı, Kuşan 44, H-5 çakışması) önceki denetimdeki hâliyle duruyor ve Neon'un doğrulaması bunları ölçmediği için «düzeltildi» görünümü yanlış pozitif. B1 ancak Y1–Y5 düzeltilip bu denetimin `ui.js`/`ui2.js`/`savas.js` betikleriyle iki halk × üç ölçüde yeniden ölçüldüğünde, ve O2–O3 belge işleri kapandığında kapatılabilir. Kabul edilen kısımlar (Ses fade-out, Kragmir EN kalıcılık, `arena_liste_esit`, regresyon, B1-03 aralığı) tekrar edilmek zorunda değil.

## 15. Yeniden üretme

`docs/B1_SON_KABUL_KANIT/arac/OKU.md`. Hızlı: `git worktree add /tmp/wt 810998b; python3 -m http.server 8801 -d /tmp/wt/oyun-son; NODE_PATH=/opt/node-tools/node_modules OUT=/tmp/o node ui.js sancak 667 375 tr 8801`.
