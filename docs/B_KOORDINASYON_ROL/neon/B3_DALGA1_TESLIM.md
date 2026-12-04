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

## 4. Sonraki Adım ve Sınırlar

- Codex (`team-b/b3-test`) ve GPT (`team-b/gpt-b3-rapor`) bu v2 kaynak SHA'sı üzerinde tam matris ve bağımsız görsel inceleme yürütebilir.
- **Dalga 2'ye Çekirdek bağımsız kabulü verilmeden geçilmeyecektir.**
- **B3, B2 bağımsız kabulünden önce `team-b/integration` dalına birleştirilmeyecektir.**
