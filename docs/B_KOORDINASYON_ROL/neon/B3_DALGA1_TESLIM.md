# B3 Dalga 1 Çekirdek — Neon v2 Adayı, Kusur Giderimi ve Önizleme Kanıtı

- **Dal:** `team-b/b3-dalga1` (taban `eec4c93` / hazırlık `8cc953d` / v1 `3f943b7`; B2 bağımsız kabulü öncesi `team-b/integration`'a birleştirilmez)
- **Yetki:** `docs/B_KOORDINASYON_ROL/dot/B3_DALGA1_BASLANGIC.md` (`eec4c93`)
- **Dayanak Kanıtlar:** Codex `team-b/b3-test` (`bab80c7`, checkpoint `b9e9369`) ve GPT `team-b/gpt-b3-rapor` (`30241f1`)
- **Kapsam (Yalnız 6 Çekirdek Ekranı — Dalga 2'ye Geçilmedi):**
  1. Bağımsız Çanta (`P35-009` Elentha / `P35-010` Kragmir)
  2. Büyük Örs (`P35-019` Elentha / `P35-020` Kragmir)
  3. Gerçek Savaş Sonucu (`P35-089` Elentha / `P35-090` Kragmir + gerçek yenilgi + başarım şeridi)

## 1. v2 Kaynak Değişiklikleri (`3f943b7` Kusurlarının Tam Giderimi · Sıfır `pk-*` / `index.html` / `durum.json`)

1. **Ana Pencere Çerçevesi CSS Öncelik Düzeltmesi (`oyun-son/css/v32-p2340.css`, `oyun-son/css/p35-kit.css`):**
   - `v32-p2340.css:24` içindeki `!important` `#win .frame` kuralı Çanta/Örs dışına daraltıldı (`:not(.p35)` ve `#win:not(:has(.ivbag, .ors-wrap))`).
   - `p35-kit.css:98` içinde `#win:has(.ivbag, .ors-wrap) .frame` için `--k-frame: var(--b3-frame-v2); --k-frame-sl: 112; --neon-frame: var(--b3-frame-v2); --neon-frame-slice: 112;` bağlandı (`!important` kullanılmadan).
   - **Doğrulama:** `Elentha_ana_cerceve_9slice_v2.webp` ve `Kragmir_ana_cerceve_9slice_v2.webp` artık ağda HTTP 200 ile yükleniyor ve `border-image-slice: 112 fill` olarak canlı Çanta ve Örs çerçevesinde işleniyor.
2. **Bağımsız Çanta Örtülme, Düğme Taşması ve Kompakt Yerleşim (`oyun-son/js/ui-envanter.js`, `oyun-son/css/p35-kit.css`):**
   - `ui-envanter.js:62` `ACT.bag` çağrısına açık `scr: 'canta'` eklendi (EN kipinde de `#win[data-scr="canta"]` yerleşimi etkin).
   - `.ivinfo` esnek sütun (`.ivbody { flex: 1 1 0; overflow-y: auto; }` + `.ivacts { flex: 0 0 auto; position: static; }`) ile `667×375` TR/EN örtülmesi `2.418 px² → 0 px²` olarak giderildi.
   - `667×375` görünümünde `.ivacts` 2 sütunlu ve satır kırabilen düğmelere (`actOverflow=false`, `font-size: 11px`) alındı; `.sub.ivf` filtre sekmeleri tek satır şeride (`flex: 0 0 auto; min-height: 32–36px`) çekilerek `880×406` TR'de 3 satıra yakın, `667×375` EN'de 2+ tam satır eşya ızgarası açıldı.
3. **Büyük Örs Maliyet Satırı ve Yerleşim (`oyun-son/css/p35-kit.css`):**
   - `.ors-wrap .ors-cost` satırına `flex-wrap: wrap; justify-content: center; padding: 0 6px;` eklendi; `667×375` EN görünümünde sağ kenara yaklaşma giderildi.
4. **Savaş Sonucu `34×34` Düğme Düzeltmesi (`oyun-son/css/p35-kit.css`):**
   - `#modal .box.p25bres.p25r .p25b` için `min-height: 44px; height: max(44px, calc(var(--u) * 44)); min-width: 44px;` tanımlandı; `667×375` zafer ve yenilgi ekranlarında `Tekrar/Again`, `Devam/Continue`, `Savaş dökümü/Battle breakdown`, `Şehir/Hub` düğmelerinin tamamı `≥44×44` CSS px.
5. **İngilizce Zafer Seviye Atlama Karma Dil Düzeltmesi (`oyun-son/js/ui-pvp.js`):**
   - `ui-pvp.js:203` `levelUpNote` içinde `gain` ayrı `<span>${gain}</span>` düğümüne alındı; `en-ui.js:1322` (`'+{0} enerji, +{1} nitelik puanı'`) tam eşleşiyor (`"Level up! Level 2 · +30 energy, +3 stat points"`, `"nitelik puanı"` = `false`).
6. **Geri Alma ve Açılış Müziği Koruması (`oyun-son/js/v51-neon-ui-hooks.js`):**
   - `?p35=0` ve `localStorage.dd_p35='0'` her ikisi de `p35` sınıfını temiz biçimde kapatıyor; açılış müziği (`/audio/intro.*`) tüm bağlamlarda HTTP 200 ile yükleniyor ve mekanikler değişmeden korunuyor.

## 2. İzole Önizleme Paketi Üzerinde Gerçek Chromium Emülasyon Doğrulaması (v2)

*(Fiziksel cihaz testi yoktur; tüm testler izole `/tmp/b3_dalga1_v2` paketi üzerinde Chromium Playwright emülasyonuyla çalıştırılmıştır. Bu kayıt teknik geliştirici doğrulamasıdır; bağımsız görsel kabul veya Codex 96-akış tam otomasyon kabulü yerine geçmez.)*

| Doğrulama | Kapsam | Sonuç | Kanıt |
|---|---|---|---|
| **v2 4-Kusur + 6 Çekirdek Önizleme (`verify_v2.js`)** | `sancak/ocak` × `667×375 EN` & `880×406 TR`: `Elentha/Kragmir_ana_cerceve_9slice_v2.webp` HTTP 200 (`112 fill`), Çanta (`x=44×44`, `bodyActsOverlap=0`, `growActsOverlap=0`), Savaş Sonucu (`minBtnH=44`, `isWin=true`) | **RC=0**, `errs=[]` | `b3_dalga1_kanit/v2_onizleme/` (`12 PNG + v2_ozet.json`) |
| **Çanta Sekme + EN Seviye + Geri Alma (`verify_bag_and_rollback.js`)** | `sancak/ocak` × `667×375 EN` & `880×406 TR`: `ivfH=32/36`, `actOverflow=false`, `enLevelUp="Level up! Level 2 · +30 energy, +3 stat points"`, `introLoaded=true`, `rollback={query:true, storage:true}` | **RC=0**, `errs=[]` | `b3_dalga1_kanit/v2_onizleme/bag_rollback_ozet.json` |
| **Örs 12 Kombinasyon (`b1_ors_12.js`)** | `2 halk × 3 viewport (880×406, 667×375, 412×915) × TR/EN` | **`12/12 allOk=true`** (`kaydirma=false`, `maxDikey=0`, `maxYatay=0`, `tap=true`) | `b3_dalga1_kanit/ors_12/` (`12 PNG + 13 JSON`) |
| **B1 Regresyon (`b1_dogrula.js`)** | Gerçek 1-1 zafer + başarım şeridi (`h5OverlapHead=0`, `h5OverlapBtns=0`), zafer/yenilgi ezgisi erken çıkış, Kragmir EN Çanta→Kuşan→Örs `+2` + kalıcılık | **`allOk=true`**, `errs=[]` | `b3_dalga1_kanit/b1_reg/` |
| **Kanıt Bütünlüğü** | Tüm kanıt dosyaları (`ors_12` + `v2_onizleme` + `b1_reg` + `onizleme`) | **`SHA256SUMS` 100% OK** | `b3_dalga1_kanit/SHA256SUMS` |

## 3. Gemini Neon Görev ZIP Teslimi (<30 MB)

- **Dosya:** `KORANT_B3_GEMINI_NEON_GOREV_PAKETI.zip` (`6,4 MB`, `44 dosya`)
- **Google Drive (`KORANT_V51_TEAM_B`):** `https://drive.google.com/file/d/1f7dpyTEYlTXEoGskGyE84ngXVpBM-Ab-/view`
- **SHA-256:** `29c5a34aca4aced54f022543c54680c5f00d5ecb3f8b84434bd6d480eb29f428`
- **İçerik:** 4 orijinal 1536×864 P35 referansı (`Bagimsiz_Canta_{Elentha,Kragmir}.jpg`, `Buyuk_Ors_{Elentha,Kragmir}.jpg`), 8 güncel canlı ekran görüntüsü, 10 şeffaf RGBA PNG kaynak, 11 WebP varlık, ilgili CSS/JS kaynakları ve `GOREV_GEMINI_NEON.md`.

## 4. Sonraki Adım ve Sınırlar (v2 Kaydı)

- `e24f778` v2 adayı GPT teknik ön kabulünü aldı; bağımsız çekirdek kabulü henüz verilmedi.

---

## 5. B3 Dalga 1 Çekirdek `v3` Adayı (Gemini İki Teslim Entegrasyonu + EN Karma Dil Temizliği)

### 5.1. Girdi Paketleri (Google Drive `KORANT_V51_TEAM_B` · SHA-256 Doğrulandı)
- **`KORANT_B3_GEMINI_TESLIM_4EKRAN.zip`** (`9,8 MB`, SHA-256: `c47812d6c69a41f235faead91d950f9ad403c03650badaf83099369968312435`): `16` şeffaf RGBA PNG, `10` hedef yerleşim/karşılaştırma önizlemesi, `CSS_VE_ENTEGRASYON_NOTU.md`, `p35_b3_dalga1_patch.css` (`SHA256SUMS.txt` 100% OK).
- **`KORANT_B3_GEMINI_BILESEN_VE_PAFTALAR...zip`** (`1,5 MB`, SHA-256: `18aea82840c22de496069d804762816bfabe42c67c5c54d2f807458d28d077f4`): `8` bileşen RGBA PNG, `4` uygulama paftası (PAFTA 01–04), `TASARIM_TOKENLARI.css`, `DIGER_EKRANLAR_UYGULAMA_KILAVUZU.md` (`SHA256SUMS.txt` 100% OK).

### 5.2. `v3` Kaynak Değişiklikleri (Sıfır `pk-*` / `index.html` / `durum.json` · Eski Kanıtlar Korundu)
1. **15 Seçili Gemini RGBA → WebP (`oyun-son/img/p35/b3/*.webp`, toplam `+98,4 KB`):**
   - `Elentha/Kragmir_ic_kart_cerceve_9slice.webp`, `Elentha/Kragmir_baslik_ayirici.webp`, `Elentha/Kragmir_sekme_aktif_9slice.webp`, `Ortak_sekme_pasif_9slice.webp`, `Elentha/Kragmir_buton_birincil_9slice.webp`, `Ortak_buton_altin_cta_9slice.webp`, `Ortak_buton_zumrut_onay_9slice.webp`, `Ortak_buton_ikincil_9slice.webp`, `Elentha/Kragmir_ors_dovu_platformu.webp`, `Ortak_yuva_secili_halka.webp`.
2. **Seçilmiş Yerleşim ve Görsel İyileştirmeler (`oyun-son/css/p35-kit.css`):**
   - Çanta (`P35-009/010`): `880×406`'da `37% / 1fr` + iç kart 9-slice çerçevesi + başlık ayırıcısı + 2 sütunlu CTA hiyerarşisi (son tek düğme tam genişlik) + seçili yuva halkası + tek satır 9-slice sekmeler; `667×375`'te `42% / 1fr` + 3 sütun 2 satır `44×44` dokunma güvenli düğmeler + `overflow-wrap: normal` (kelime içi bölünme yok, `growActsOverlap=0`, `bodyActsOverlap=0`).
   - Büyük Örs (`P35-019/020`): Halk bazlı dövme platformu aurası + Onayla CTA çerçevesi bağlandı; `b1_ors_12.js` `12/12` sıfır kaydırma ve `44×44` düğme hedefi bozulmadan korundu (`p35_b3_dalga1_patch.css` içindeki `36px` `.ors-btns` önerisi `44×44` kuralı gereği bilinçli olarak reddedildi).
3. **EN Savaş Sonucu Karma Dil Giderimi (`oyun-son/js/i18n/en-ui.js` — `EN_CTX`):**
   - `.p25r-card.ak small`: `Akçe` → **`Gold`** (TR'de `AKÇE`, EN'de `GOLD`).
   - `.p25bres .mbtns button`: `Elentha Ak Kuleleri` → **`White Towers of Elentha`**, `Kragmir Dağ Salonları` → **`Mountain Halls of Kragmir`**.

### 5.3. `v3` İzole Chromium Emülasyon Doğrulaması (Eski `onizleme/`, `v2_onizleme/`, `ors_12/`, `b1_reg/` Korundu)

| Doğrulama | Kapsam | Sonuç | Kanıt |
|---|---|---|---|
| **`verify_v3.js`** | `sancak/ocak` × `667×375 EN` & `880×406 TR`: `112 fill` + yeni v3 WebP varlıkları HTTP 200, `bodyActsOverlap=0`, `growActsOverlap=0`, `actOverflow=false`, `ivfH=32/34`, EN `akCardTitle="GOLD"`, EN başkent düğmeleri İngilizce, `minBtnH=44`, `introLoaded=true`, `rollback={query:true, storage:true}` | **RC=0**, `errs=[]` | `b3_dalga1_kanit/v3_onizleme/` (`12 PNG + v3_ozet.json`) |
| **Örs 12 Kombinasyon (`b1_ors_12.js`)** | `2 halk × 3 viewport × TR/EN` | **`12/12 allOk=true`** (`kaydirma=false`, `maxDikey=0`, `maxYatay=0`, `tap=true`) | `b3_dalga1_kanit/v3_ors_12/` (`12 PNG + 13 JSON`) |
| **B1 Regresyon (`b1_dogrula.js`)** | Gerçek 1-1 zafer + başarım şeridi (`0` çakışma), ezgi erken çıkış durdurma, Kragmir EN Çanta→Kuşan→Örs `+2` + kalıcılık | **`allOk=true`**, `errs=[]` | `b3_dalga1_kanit/v3_b1_reg/` |
| **Kanıt Bütünlüğü** | Tüm eski + v3 kanıt dosyaları | **`SHA256SUMS` 100% OK** | `b3_dalga1_kanit/SHA256SUMS` |

- **Dalga 2 kabul kapısı değiştirilmemiştir; çekirdek bağımsız kabulü olmadan Dalga 2'ye geçilmez.**
- **B3, B2 bağımsız kabulünden önce `team-b/integration` dalına birleştirilmez.**

---

## 6. B3 Dalga 1 Nihai Çekirdek Adayı (V1–V5 Seçici Birleşim · 12 Bağlam + Gerçek Zafer/Yenilgi)

### 6.1. Gemini V5 Girdi Doğrulaması ve Seçici Entegrasyon Kararları
- **Google Drive Dosya ID:** `1MtCPNS8diqSArW5_hcgfunpybvPqxGp8` (`18,2 MB`)
- **ZIP SHA-256:** `038b7ef1fd4cd37e834fd22be8766b783540a9b10cb8bb5b6c1c4175dfdee2c1` (**OK** · iç `SHA256SUMS.txt` `33/33 OK`)
- **Alınan 10 Seçili V5 Varlık → WebP (`oyun-son/img/p35/b3/*.webp`, `+222,4 KB`):**
  - `Elentha/Kragmir_ic_kart_cerceve_v5_9slice.webp`
  - `Elentha/Kragmir_zafer_cerceve_v5_9slice.webp`, `Elentha/Kragmir_yenilgi_cerceve_v5_9slice.webp`
  - `Elentha/Kragmir_odul_karti_v5_9slice.webp`, `Ortak_yenilgi_karti_v5_9slice.webp`, `Ortak_buton_hero_v5_9slice.webp`
- **Bilinçli Olarak Reddedilen / Korunan Öğeler:**
  - Prosedürel `Elentha/Kragmir_ors_sahne_v5.png` ve `ors_donusum_yuvasi_v5.png` **alınmadı**; yerine mevcut gerçekçi boyalı `Ortak_ors_ocak_sahne_zemin.webp` + `Ortak_ors_malzeme/koruma_yuvasi.webp` korundu ve V5'in görünürlük avantajı (`--b3-ors-tint: 0.18 / 0.16`, alt perde `0.28`) ile birleştirildi.
  - Mevcut yüksek kaliteli zafer arması (`var(--p25d-zafer)`), `Elentha/Kragmir_ana_cerceve_9slice_v2.webp` (`112 fill`), `kose_susu_v3` ve başlık arma şeritleri **korundu**.
  - V5 CSS yamasındaki `667×375` 2-sütun `.ivacts` (3 satır taşma riski) ve `@media (orientation: portrait)` 1-sütun `.ors-wrap` (oyunun `orient.js` 90° döndürmesiyle çelişir) kuralları **doğrudan uygulanmadı**.
- **Eklenen İyileştirmeler (`oyun-son/css/p35-kit.css`, `oyun-son/css/v32-p2340.css`):**
  - Çanta penceresi kompakt boyut sınırına (`max-width: min(820px, ...)`, `max-height: min(440px, ...)`) alındı.
  - Tüm düğmeler, filtre sekmeleri, üst toplu işlem düğmesi, Örs düğmeleri, savaş sonucu düğmeleri ve kapatma `.x` hedefleri **3 çözünürlüğün tamamında `≥44×44` CSS px** olarak doğrulandı; kelime içi bölünme (`word-break: keep-all; overflow-wrap: normal; hyphens: none`) engellendi.
  - `v32-p2340.css:24` `#modal .box` kuralı `.p35` altında `.p25bres` hariç tutulacak biçimde daraltılarak V5 Zafer (`zafer_cerceve_v5`) ve Yenilgi (`yenilgi_cerceve_v5` + mat gümüş arma + sönük demir kartlar) ayrımı canlıya alındı (`?p35=0` tam geri alma korundu).

### 6.2. 12 Bağlam (`3 Çözünürlük × 2 Halk × 2 Dil`) + Gerçek Zafer/Yenilgi Doğrulaması (Eski Kanıtlar Korundu)

| Doğrulama | Kapsam | Sonuç | Kanıt |
|---|---|---|---|
| **Sancak + Ocak 12 Bağlam (`verify_v5_faction.js`)** | `880×406`, `667×375`, `412×915` × `sancak/ocak` × `TR/EN` + 4 gerçek Yenilgi (`1-25`) + 12 gerçek Zafer (`1-1`) (`2d74f60` tarihsel kanıt — ham JSON'da `667×375` için `3` `actOverflow=true` [Sancak TR/EN, Ocak TR] ve eşzamanlı `.p33-serit` çakışması GPT incelemesinde tespit edildi; bkz. §6.3) | Tarihsel kanıt korundu (`42` PNG + `2` JSON) | `b3_dalga1_kanit/v5_nihai_kanit/` |
| **Örs 12 Kombinasyon (`b1_ors_12.js`)** | `2 halk × 3 çözünürlük × TR/EN` | **`12/12 allOk=true`** (`kaydirma=false`, `maxDikey=0`, `maxYatay=0`, `tap=true`) | `b3_dalga1_kanit/v5_ors_12/` (`12 PNG + 13 JSON`) |
| **B1 Regresyon (`b1_dogrula.js`)** | Gerçek 1-1 zafer + başarım şeridi (`0` çakışma), zafer/yenilgi ezgi erken çıkış durdurma, Kragmir EN Çanta→Kuşan→Örs `+2` + kalıcılık | **`allOk=true`**, `errs=[]` | `b3_dalga1_kanit/v5_b1_reg/` |
| **108 Ekran Kategorizasyon ve Sanat Planı** | 108 P35 referansı, `ic-mekan.js` 8 iç mekân, 6 kategori, 3 pilot adayı, Gemini kalan 102 ekran üretim organizasyonu (`PREMIUM` kademeleri §6.3'te onaylı kaynakla eşleştirildi) | Hazır (bağımsız hazırlık; Dalga 2/Pilot canlı uygulama çekirdek kabulü bekler) | `docs/B_KOORDINASYON_ROL/neon/B3_108_EKRAN_KATEGORI_VE_SANAT_PLANI.md` |
| **Kanıt Bütünlüğü** | Tüm v1 + v2 + v3 + v5 + v5_fix kanıt dosyaları | **`SHA256SUMS` 100% OK** | `b3_dalga1_kanit/SHA256SUMS` |

### 6.3. GPT İnceleme Düzeltmeleri (`v5_fix_kanit/` · Kök Neden Giderimi ve Birebir Ham Kanıt Uyumu)

`2d74f60` adayının GPT incelemesinde tespit edilen üç bulgu, Gemini'ye tekrar çekirdek revizyonu verilmeden doğrudan kaynak kodda giderildi ve eski `v5_nihai_kanit/` kanıtları bozulmadan yeni `v5_fix_kanit/` dizininde yeniden doğrulandı:

1. **`667×375` Çanta `actOverflow=true` Kök Neden Giderimi (`oyun-son/css/p35-kit.css`):**
   - `@media (max-width: 740px), (max-height: 400px)` kuralında `#win .ivbag` sol panel genişliği `43% → 46%`, `.ivbag` aralığı `5px → 4px`, `.ivinfo` yatay iç boşluğu `4px → 3px`, `.ivacts` aralığı `3px → 2px` ve `.ivacts .btn` iç boşluğu `padding: 1px 1px; letter-spacing: -0.03em` yapıldı (`font-size: 11px`, `44×44` dokunma hedefleri ve `word-break: keep-all; overflow-wrap: normal` korundu).
   - **Sonuç (`v5_fix_kanit/v5_fix_ozet.json`):** Etkilenen **4/4** `667×375` bağlamında (`sancak TR`, `sancak EN`, `ocak TR`, `ocak EN`) **`actOverflow: false`**, tüm 5 eylem düğmesinde **`sw === cw === 54`** (`over: false`), `bodyActsOverlap: 0`, `growActsOverlap: 0`, `xMin: 44`, `minTabDim: 44`, `minActDim: 44`, `topBtnMin: 44`, `frameSlice: "112 fill"`, `errs: []`.
2. **Savaş Sonucu Üst Bildirim Örtülmesi Kök Neden Giderimi (`oyun-son/js/p33-canli.js`):**
   - `serit()` fonksiyonuna sıralı kuyruk (`seritKuyruk`, `seritAktif`, `seritSiradaki`) eklendi; aynı anda tetiklenen `.p33-serit` bildirimleri (ör. zaferde `600ms` Başarım + `1300ms` Seviye) üst üste binmek yerine sırayla `2400ms` gösterilir.
   - **Sonuç (`v5_fix_kanit/v5_fix_ozet.json`):** `3/3` gerçek Zafer bağlamında (`sancak 667×375 EN`, `sancak 880×406 TR`, `ocak 880×406 TR`) **`maxConcurrentSerit: 1`**, **`maxSeritPairOverlap: 0`**, **`maxSeritHeadOverlap: 0`**, `errs: []`.
   - **B1 Regresyon (`v5_fix_kanit/b1_reg/b1_dogrula_sonuc.json`):** **`allOk: true`**, `errs: []` (`sancak/ocak` gerçek 1-1 zafer `h5OverlapHead: 0`, `h5OverlapBtns: 0`, zafer/yenilgi ezgisi erken çıkışta durur, Kragmir EN Çanta→Kuşan→Örs `+2` + kalıcılık OK).
3. **108 Ekran Planı `PREMIUM` Kademe İsimleri (`docs/B_KOORDINASYON_ROL/neon/B3_108_EKRAN_KATEGORI_VE_SANAT_PLANI.md`):**
   - Onaylı oyun kaynağı `oyun-son/shared/content.js` `PREMIUM` tanımıyla birebir eşleştirildi: **`Üyelik yok` / `Bronz` / `Gümüş` / `Platin`** (`Altın` / `Kraliyet` kaldırıldı). Mevcut `ic-mekan.js` 8 iç mekân / şehir üstü kompakt menü ayrımı korundu.

- **Bağımsız Kabul Kapıları Korundu:** Çekirdek bağımsız kabulü verilmeden Dalga 2/Pilot canlı üretime geçilmez; düzeltilmiş Codex Köz adayı (#2) ve mühürlü Opus B2-01 adayı olmadan B2 birleştirilmez; B2 kabulünden önce B3 `team-b/integration` dalına birleştirilmez; B4/B5 kullanıcı izin kapısı (`WAIT_USER_B5`) korunur.

### 6.4. Neon Medium Yeniden Denetimi (`v5_medium_denetim/` · Kalan Kenar Durumu + Tam 12 Bağlam Doğrulaması)

`8efdbe1` düzeltmeleri Neon Medium tarafından bağımsız olarak yeniden denetlendi:

1. **Korunan Başarılı Düzeltmeler:**
   - `oyun-son/css/p35-kit.css` (`667×375` Çanta `@media (max-width: 740px), (max-height: 400px)` kuralı): `4/4` `667×375` bağlamında `actOverflow: false`, tüm hedefler `≥44×44`.
   - `oyun-son/js/p33-canli.js` `.p33-serit` sıralı kuyruk mekanizması: savaş sonucunda eşzamanlı şerit çakışmasını kökünden giderdi (`maxConcurrentSerit: 1`, `maxSeritPairOverlap: 0`).
   - `docs/B_KOORDINASYON_ROL/neon/B3_108_EKRAN_KATEGORI_VE_SANAT_PLANI.md` (`L65`): `oyun-son/shared/content.js:218-223` `PREMIUM` kademeleriyle (`Üyelik yok` / `Bronz` / `Gümüş` / `Platin`) ve `oyun-son/js/ic-mekan.js:22-47` 8 iç mekân ayrımıyla (`ors`, `han`, `ahir`, `taht`, `karaborsa`, `maden`, `klan`, `zafer`) %100 uyumlu olduğu doğrulandı.
2. **Denetimde Bulunan ve Giderilen Kenar Durumu (`oyun-son/js/p33-canli.js:167-170`):**
   - `onState` içinde oturum kapanışı (`!s`) veya karakter değişimi (`ad && ad !== s.name`) sırasında `seritKuyruk.length = 0` temizliği eklendi; önceki oturumdan kuyrukta bekleyen şeritlerin yeni karaktere sızması engellendi.
3. **Güncel Kaynak Üzerinden İzole Paketleme (`paketle.mjs`, `uyari: []`) + Tam Kapsamlı Yeniden Doğrulama (`v5_medium_denetim/`):**
   - **`medium_denetim_ozet.json` (`12/12` Çanta bağlamı + `4/4` gerçek Zafer):**
     - `3 çözünürlük` (`880×406`, `667×375`, `412×915` mobil `hasTouch+isMobile`) × `2 halk` (`sancak`, `ocak`) × `2 dil` (`tr`, `en`) = **`12/12`** Çanta bağlamında **`bagActOverflowTrueCount: 0`** (`actOverflow: false`), `bodyActsOverlap: 0`, `growActsOverlap: 0`, `xMin/minTabDim/minActDim/topBtnMin = 44`, `frameSlice: "112 fill"`, `errs: []`. *(Ham JSON notu: `ocak 880×406 en` satırında `setLang('en')` yenilemesi sonrası başlangıç eşyası `nt: true` kaldığı için `actCount: 4` nedeniyle betiğin `actCount === 5` savı `ok: false` üretmiştir; 4/4 düğmede `actOverflow: false`, `bodyActsOverlap: 0`, `growActsOverlap: 0`, `44×44` tamdır.)*
     - `4/4` gerçek 1-1 Zafer bağlamında (`sancak/ocak` × `667×375` & `880×406`): **`maxConcurrentSerit: 1`**, **`maxSeritPairOverlap: 0`**, **`maxSeritHeadOverlap: 0`**.
   - **`b1_reg/b1_dogrula_sonuc.json` (`b1_dogrula.js`):** **`allOk: true`**, `errs: []` (`sancak/ocak` `btnsRect` `44px`, `h5OverlapHead: 0`, `h5OverlapBtns: 0`, zafer/yenilgi ezgi erken çıkış durdurma OK, Kragmir EN Çanta→Kuşan→Örs `+2` + kalıcılık OK).
   - **Ham Kanıt / Rapor Tutarlılığı:** `v5_nihai_kanit/` (tarihsel `2d74f60` kanıtı: `v5_ozet_sancak.json`'da `2` [`667×375 TR/EN`], `v5_ozet_ocak.json`'da `1` [`667×375 TR`] = toplam `3` `actOverflow: true`), `v5_fix_kanit/` (`4/4` `667×375` `actOverflow: false`) ve `v5_medium_denetim/` (`12/12` Çanta `actOverflow: false` + `4/4` Zafer `0` çakışma + `b1_dogrula.js allOk: true`) bozulmadan korunmuş ve `SHA256SUMS` ile doğrulanmıştır.

### 6.5. 6 Maddelik Hedefli Kapanış Doğrulaması (`v5_hedefli_kapanis/` · Kaynak, Koşucu ve Ham Kanıt Kimlikleri)

`36333a7` sonrası açık kalan 6 madde hedefli olarak giderildi ve yalnızca etkilenen akışlar izole paketlenmiş kaynak üzerinden yeniden doğrulandı:

- **Değiştirilen Kaynak Dosyaları:**
  - `oyun-son/js/p33-canli.js`: `seritTemizle()` ve `seritPlanla()` eklendi; oturum çıkışı (`!s`) ve karakter değişiminde (`ad && ad !== s.name`) aktif `.p33-serit` DOM öğesi, aktif `seritTimer`, bekleyen tüm zamanlanmış çağrılar (`seritBekleyenler`) ve `seritKuyruk` eksiksiz temizlenir.
  - `oyun-son/js/i18n/en-ui.js` (`EN_CTX`): Örs maliyet satırı (`'akçe': [['.ors-cost', 'Gold']]`) ve savaş sonucu bölge hâkimiyeti (`'akçe +%15': [['.p25r-ek', 'Gold +15%']]`) İngilizce `Gold` olarak eşleştirildi.
  - `oyun-son/css/p35-kit.css`: `.ors-cost` üzerinde `p33-kabul.css` `nowrap !important` ezmesi kaldırılarak satır sarmalı ve kesilmesiz görünüm sağlandı; `.p25bres.p25r .p25r-ek` üzerinde kısıtlayıcı `max-height` kaldırılarak Zafer ve Yenilgi açıklama metinlerinin kesilmesi giderildi.
- **Koşucu ve Ham Kanıt Kimlikleri (`b3_dalga1_kanit/v5_hedefli_kapanis/`):**
  - **Koşucu:** `v5_hedefli_kapanis/hedefli_kapanis_dogrula.js` (`SHA-256: c81a41f03c94858e71531bd7ce7d3ae82e8b2a0bf660a9580969bed34b12fdd1`)
  - **Ham Kanıt:** `v5_hedefli_kapanis/hedefli_kapanis_sonuc.json` (**`allOk: true`** — `6/6` madde geçti; `7` doğrulama ekran görüntüsü ekli):
    1. **Gerçek `.ivhead .grow` seçicisi:** `domFound: { grow: true, body: true, acts: true }` (eksik elemanda `null` / başarısız), `growActsOverlap: 0`, `bodyActsOverlap: 0`.
    2. **Bağlı (4) / Bağlanmamış (5) düğme + gerçek dokunma + `.ivbody` kaydırılabilirliği:** `bound4` (`4/4` düğme, `actOverflow: false`, `bodyScroll: { overflowY: "auto", scrollHeight: 406, clientHeight: 108, scrolled: true, maxScrollTop: 298 }`), `unbound5` (`5/5` düğme, `actOverflow: false`, `bodyScroll: { scrollHeight: 415, clientHeight: 108, scrolled: true, maxScrollTop: 307 }`), gerçek `tap()` ile sekme geçişi (`tabActivated: true`) ve Örs'e geçiş (`tappedToAnvil: true`).
    3. **Canlı başarım bildirimi görünürken Çanta açılışı + tam temizlik:** Gerçek `1-1` zaferde canlı `.p33-serit.basarim` (`"Başarım1"`) görünürken Çanta açıldı (`seritVisibleInBag: true`, `bagOpen: true`, `seritCloseOverlap: 0`, `seritGrowOverlap: 0`); aktif şerit + zamanlanmış çağrı varken gerçek `char.create` (`IkinciH`) karakter değişiminde `activeBeforeSwitch: 1 → immediateAfterSwitch: 0 → afterScheduledWindow: 0` (1500 ms sonra sıfır sızıntı).
    4. **İngilizce Örs maliyet satırı (`667×375 EN`, Sancak & Ocak):** `hasGold: true`, `hasAkce: false`, `costOverflow: false` (`277/277`, `281/281`), `rightClip: false`, `wrapOverflowY: false`, `wrapOverflowX: false`.
    5. **İngilizce Yenilgi (`667×375 EN`, gerçek `1-25`):** `isDefeat: true`, `Zone control: Gold +15%` (`hasGoldZone: true`, `hasAkce: false`), `ekClipped: false` (`58/58`), `ekBtnsOverlap: 0`, `2/2` paragraf `clipped: false`.
    6. **`Savaş dökümü` ve `Devam` gerçek etkileşimleri:** `Savaş dökümü` (`repLog`) gerçek `tap()` ile açıldı (`title: "Savaş Dökümü"`); `Devam` (`next`) gerçek `tap()` ile `Vahran Ovası 2` (`1-2`) savaşına temiz geçiş yaptı (`openedNextStage: true`, `hasStage2Text: true`).

### 6.6. Codex Devir Delta Kapanışı (`3092e1c` · `29` Yeni Neon Ölçümü + `7` Devredilen Codex PASS = `36/36 PASS`)

GPT `b25d3e1a5bd98b65c6fc15ca3182c3e0eff4ef2c` devir raporu ve `KORANT_B3_NEON_TEK_BIRLESIK_DEVIR.zip` (`SHA-256: 6a449e7daf6a7e47898f6f986dff7637b4d96650228b4b67bb0eba861faa1e4b`) doğrultusunda:

- **Kaynak Güncellemesi (`3092e1cbd12829c1bcfb8f3c4077fbc9c635b2ea`):**
  1. **EN Çanta Kıyaslama Stat Sızıntısı (`oyun-son/js/i18n.js:218`):** `RE_AFFIX` lider simge kümesine `▲▼` eklendi; `Versus equipped` altındaki `Saldırı`, `Hız`, `Savunma +%3,8` sızıntısı (`Attack`, `Speed`, `Defense +3.8%`) giderildi ve `bag-sancak-667x375-en` canlı DOM'unda `Saldırı|Savunma|Hız = false` olarak doğrulandı.
  2. **6 Onaylı Kayıpsız WebP (`oyun-son/img/p35/b3/*.webp`):** GPT girdi ön kabulü (`d6f8d834`) alan 6 kayıpsız WebP yeniden dönüştürülmeden birebir SHA-256 eşleşmesiyle çalışma zamanı yoluna alındı (`docs/B_KOORDINASYON_ROL/neon/b3_6parca_webp_manifest.json`).
- **36/36 Hedefli Bağlam Kapanışı (`b3_dalga1_kanit/v5_devir_delta/`):**
  - Codex'in `7a9b13a` üzerindeki değişmeyen **`7` PASS** bağlamı (`notice/sancak/667x375/tr`, `bag/sancak/667x375/tr`, `anvil/sancak,ocak/667x375/en`, `win/sancak/667x375/tr`, `query/sancak,ocak/667x375/tr`) devredildi (eski 96 akış tekrar edilmedi, Codex dalına/kanıtına dokunulmadı).
  - Kalan ve etkilenen **`29/29`** hedefli bağlam (EN Çanta delta `bag/sancak/667x375/en` + `bag/ocak/667x375/tr,en`, eksik `4` Örs, `6` Yenilgi, `3` Zafer, `2` Storage ve `11` Notice) izole `3092e1c` paketinde (`PUBLICATION.sha256`: `2a2dc4c4b54a304d325c39d4000fa3d5686d037d7d8d2e12ca0217c84d236f88`) **`29/29 PASS`** olarak tamamlandı.
  - **Koşucu Teknik Düzeltmeleri (Ölçüt Gevşetmeden):** `son-hedefli.mjs` (`SHA-256: 7f81e625cd7fd321bba59e6a68aacccbc7d89be373e8790965609e340db198de`) içinde yalnız (a) statik `#btitle` yerine dinamik savaş tur/HP/kare sinyali, (b) `412×915` 90° dönmüş `#game` kabında `r.left/r.right/r.top/r.bottom` gerçek bounding rect sınırları, (c) `after.battle == null` terminal `localStorage` yazımı için `waitForFunction` beklemesi uygulandı.
  - **Ham Kanıt Kimlikleri:**
    - `v5_devir_delta/neon_devir_29_ham_kanit.tar.gz` (`16 MB`, `SHA-256: 4e1627f71fdc0ddbac234f065effd87a466ecf3dc92a8a029aef92ab4385d573`)
    - `v5_devir_delta/neon_devir_36_ozet.json` (`allOk: true`, `SHA-256: 5d1656032a5c2addda3577cf826ed70bee038915f507bf94f408eaee2f1d08f5`)
  - **Bağımsız Kabul Kapısı Korundu:** Neon bu testlerde geliştirici/yürütücüdür; bağımsız çekirdek ACCEPT kararı Sonnet/GPT/Dot'a aittir. Dalga 2 canlı yayılımı bağımsız ACCEPT sonrası başlayacaktır.






