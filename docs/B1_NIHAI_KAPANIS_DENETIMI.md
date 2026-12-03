# B1 Nihai Bağımsız Kapanış Denetimi (Sonnet)

- Denetlenen: `team-b/integration` @ `41cf9205c53e5b773ab7a36d63181a1ee50ee496` (ret tabanı `810998b`, önceki Sonnet kanıtı `1cd7c11`).
- Yöntem: ayrı worktree (`/tmp/claude-0/wt41`, detached, kaynağa yazılmadı), Playwright Chromium, gerçek `tap`, `?dev=1` yerel kip, iki halk, 880×406 / 667×375 / 412×915, TR+EN. Yapay CPU/toplam süre sınırı konmadı.
- Ham kanıt: `docs/B1_NIHAI_KAPANIS_KANIT/` (arac, veri, ekran). Bu rapor ve kanıt bu denetim dalındadır (commit SHA aşağıda sonda).
- Önemli: 412×915'te oyun 90° döner; ölçümler sayfa koordinatındadır. Dikey-eksen (alt kenar) ölçümü 412'de **yapılmadı** (aşağıda belirtildi).

## Karar özeti

| Madde | Karar |
|---|---|
| Y1 Örs metin/eylem kesişimi | **RET** (667×375 TR+EN: eylem düğmeleri panel altında kırpılı; 880 EN 2 px) |
| Y2 Önizleme kırpılması | **KABUL** (yatay; görsel kırpılma yok — içerik kutusu taşması, kenarlık içinde) |
| Y3 `.x` ve `kxEquip` ≥44×44 | **KABUL** (24/24 koşu) |
| Y4 Çanta bilgi alanı + bildirim şeridi | **KABUL** (24/24: bilgi %100 görünür, şerit kesişimi 0) |
| Y5 H5 gerçek zafer şeridi, tüm kareler | **KABUL** (6/6 TR; EN H5 koşulmadı) |
| O1 EN Pazar/Örs metni, pozitif/negatif kontrol | **KABUL** (kaynak 116=116 temiz; bozulmuşta 117; EN canlı etiketler doğru) — Örs EN **başarısızlık sonucu** canlı ölçülmedi |
| O2 yetki çelişkisi / yapay tavan | **RET** (CLAUDE.md başlık notu eski faz atamaları, duman/sunucu_kip sabit `tavanSn`) — bekçi **KABUL** |
| O3 rapor + blob SHA, K1/K2 | **RET** (blob SHA eşleşir; matris K-1/K-2 eşlemesi yanlış) |
| D1 46 kapı | **KABUL (bu denetimde, tek koşu)**; Neon'un kendi koşuları **KANIT EKSİK** |
| Codex B0 `d2c80dd` | **KABUL** (sayılar ve karmalar doğrulandı; entegrasyon dalında yok; DEVAM_DURUMU güncellenmeli) |
| **B1 kapanışı** | **KAPANMAZ** — açık: Y1 (Örs eylem kırpma), O2, O3 |

## Y1 — Örs (RET)
Ham: `veri/ui_olcut/sancak_667_en.json`, `sancak_880_en.json`, `sancak_880_tr.json`; ekran `ekran/sancak_667_{tr,en}_04ors.png`, `sancak_880_en_04ors.png`.
`.ors-l` (overflow-y:auto) içindeki eylem düğmeleri (44 px yüksek):

| Koşu | düğme alt | panel alt | sonuç |
|---|---:|---:|---|
| 880 TR | 349 | 365 | tam görünür |
| 880 EN | 367 | 365 | 2 px taşma (kenarlık kesik) |
| 667 EN | 367 | 334 | **33 px** taşma; düğmenin çoğu görünmez |
| 667 TR | ekranda üst kenar görünür, gövde kesik (`ekran/sancak_667_tr_04ors.png`) | | düğmeler kaydırma olmadan kullanılamaz |

Sonuç: 667×375'te (iki dilde) esas eylem (Onayla) ilk bakışta tıklanamaz/görünmez. Metin–eylem kesişimi 0 olsa da eylem kırpılıyor. 412×915 alt kenar ölçülmedi (döndürülmüş eksen aracı); düzeltme sonrası 412 de ölçülmeli. Kalan engel: Neon `.ors-l` içeriğini 667×375'e sığdırmalı (veya düğmeleri kaydırma alanı dışına almalı) ve dikey sınır denetimi eklemeli (Neon betiği yalnız yatay denetliyor: `sancak_880_tr.json` `kirpilma` alanları `disarda/cerceveDisi` yatay).

## Y2 — Önizleme (KABUL)
TR 880/667'de `Önizleme` içerik kutusu 47 px, metin 51 px (`sw=51,cw=47`, `overflow:visible`, `nowrap`), düğme kenarlık kutusu 66 px; yani metin düğme sınırı içinde, görsel kırpılma yok (`veri/ui_olcut/sancak_880_tr.json`, `ekran/sancak_880_tr_04ors.png`). Neon/benim yatay "metinKesik" ölçütü içerik kutusuna baktığı için 6 TR koşuda FAIL satırı verir (`veri/b1.log`); bu ölçüt yanlış-pozitiftir, ürün kusuru değildir. 412 koşularındaki 44 px genişlik döndürülmüş eksen artefaktıdır.

## Y3 — `.x` ve `kxEquip` (KABUL)
24/24 koşuda `.x` 44×44; `kxEquip` yükseklik 44, genişlik 76,3 (TR) / 72,3 (EN) (`veri/ui/u2_*.json`).

## Y4 — Çanta (KABUL)
24/24: bilgi alanı %100 görünür; 5 eylem düğmesi (Kuşan/Örs'te bas/Pazara koy/Parçala/Sat; EN: Equip/Forge at the Anvil/List on Market/Salvage/Sell); gerçek seviye atlamada rAF kare başı (143–144 kare) şerit–esas öğe kesişimi `maks = {}` (hiç yok), sınıf `p33-serit seviye`. Not: `ui.js` EN koşularındaki 12 "FAIL" (Eşya seçimi/Çanta eylem) betiğin TR regex'inden (`/^Kuşan$/`, `Toplu`) kaynaklanan **araç sınırıdır**; EN seçimi `ui2.js` ile doğrulandı. (`b1.log`)

## Y5 — H5 gerçek zafer şeridi (KABUL, TR)
Gerçek galibiyet, `p25bres p25r zafer`, şerit `p33-serit basarim savas-altta` (top 4 px, sol 10 px). rAF + MutationObserver örneklemesi, sonuç açıkken 25–50 örnek/koşu, **maks kesişim 0** — 2 halk × 880/667/412 (`veri/h5/sv_*.json`, `veri/h5.log`). Sınır: yalnız TR; EN H5 koşulmadı; 6 TR senaryonun neon kapsamı yeniden üretilmedi, bu denetim kendi 6 koşusunu kanıt sayar.

## O1 (KABUL, kısmi)
- `docs/B1_FINAL_KANIT/en_kaynak_pos.json`: `turkceKalan 116 = kapsamDisi 116`; `en_kaynak_neg.json` (bilerek bozulmuş): `turkceKalan 117 ≠ 116` → yakalandı.
- Canlı EN: Çanta `List on Market`, Örs `Anvil/Confirm/Cancel/Preview`, "If it fails, only the stones and akçe are lost." (`ekran/sancak_880_en_04ors.png`).
- Kalan: Örs EN gerçek **başarısızlık** sonuç metni canlı koşulmadı (rastgele sonuç); kaynak sözlükte (`en-ui.js:3767`) var.

## O2 (RET / bekçi KABUL)
- KABUL: `test/bekci.mjs` gerçek durgunluk bekçisi çalışır (önceki tur: ASKI rc=124, ilerleyen komut rc=0); bu turda tam koşu `--cpu 0 --tavan 0` ile yapay sınırsız bitti (`veri/d1/d1_tam.log`).
- RET: `CLAUDE.md` başlık notu hâlâ eski faz atamalarını (B5-01 Opus, B4-01a Codex) taşıyor; `test/tarayici/duman.js`, `sunucu_kip*.js` içinde sabit `tavanSn` (600/300/900) duruyor — yapay toplam süre tavanı niteliğinde. Neon bunları kaldırmalı veya "yalnız askı bekçisi yedeği, kullanıcı kararıyla kısıt değil" diye gerekçelendirmeli.

## O3 (RET)
İki rapor + kanıt ağacı blob SHA'ları `git ls-tree -r` ile birebir eşleşti (KABUL kısmı). Ancak görev matrisindeki K-1/K-2 eşlemesi ham raporlarla uyuşmuyor; Neon matrisi düzeltmeli.

## D1 (bu denetimde KABUL; Neon kanıtı EKSİK)
- Komut: `bash test/calistir.sh tarayici` @ `41cf920`, tek koşu, **çıkış kodu RC=0**, "TÜMÜ GEÇTİ"; 46 `GECTI` satırı, `KALDI`/`SKIP` yok (`veri/d1/d1_tam.log`, `veri/d1/ozet.txt`). Bilgi satırı (en_anahtar raporu) ayrı. **PostgreSQL 7/7 GECTI** (`Sunucu + PostgreSQL (7 test)`), SKIP **yok** (bu ortamda PG vardı); PG SKIP ayrıca raporlanmaz çünkü oluşmadı.
- Build kimliği: `pk-oyun-3153fde6e4`, `pk-stil-7658a26181`, commit `41cf920`; paket tazeliği GECTI.
- KANIT EKSİK (Neon): `tam_regresyon.log`, `tarayici_kalan.log`, ilk `sunucu_kip KALDI` özgün logu, çıkış kodları, build/commit kimliği, tekrar kanıtı hâlâ depoda yok; sed ile GECTI yapılmış özet kabul edilmez. Bu denetimin koşusu aynı build'de tam yeşil olduğundan kapı bağımlılığı açısından tekrar gerekmez; yine de Neon özgün kayıtları ekleyip elle düzenlenmiş özeti kaldırmalı.

## Codex B0 `d2c80dd` (KABUL)
`docs/B0_R28_R29_KANIT`: `SHA256SUMS` 119/119 OK; 108 ham `.json.gz` açıldığında `SHA256SUMS.ham` ile 108/108 birebir (`veri/b0/ham_acik_sha256_yeniden_hesap.txt`); `ihlaller.csv` 320 satır (R28 1 + R29 319); RAPOR: 4.838.400 ölçüm savaşı, 1.088.640 turnuva sayacı; turnuva tekil satırlarının saklanmadığı açıkça yazılı. Koşu tekrar **başlatılmadı**. Not: R29 318 (özgün özet) vs 319 (ilk hamle dahil) farkı raporda açıklanmış. Kalan: kanıt yalnız `origin/team-b/b0-r28-r29-evidence` dalında (integration'da yok); `DEVAM_DURUMU.md` hâlâ "devam ediyor" yazıyor — Neon güncellemeli.

## Kalan engeller (Neon'a)
1. Örs eylem düğmeleri 667×375 (ve EN 880) kırpılması; dikey denetim ölçütü; 412 alt kenar.
2. CLAUDE.md faz atamaları; sabit `tavanSn` gerekçesi/kaldırma.
3. Matris K-1/K-2 düzeltmesi.
4. D1 özgün loglar; DEVAM_DURUMU Codex ifadesi; B0 kanıtının entegrasyona alınması.

Değişmeyenler: ses fade-out, EN kalıcılık, N500, B1-03 tekrar edilmedi; D2/B3 ve gerçek cihaz B6 ertelemesi korunur; B2 başlamadı (bağımsız kabul + kullanıcının açık onayı gerekir).
