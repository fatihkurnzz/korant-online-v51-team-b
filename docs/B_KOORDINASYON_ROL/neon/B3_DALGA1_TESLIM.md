# B3 Dalga 1 Çekirdek — Neon İlk Uygulama Adayı ve Önizleme Kanıtı

- **Dal:** `team-b/b3-dalga1` (taban `eec4c93` / hazırlık `8cc953d`; B2 bağımsız kabulü öncesi `team-b/integration`'a birleştirilmez)
- **Yetki:** `docs/B_KOORDINASYON_ROL/dot/B3_DALGA1_BASLANGIC.md` (`eec4c93`)
- **Kapsam (Yalnız 6 Çekirdek Ekranı — Dalga 2'ye Geçilmedi):**
  1. Bağımsız Çanta (`P35-009` Elentha / `P35-010` Kragmir)
  2. Büyük Örs (`P35-019` Elentha / `P35-020` Kragmir)
  3. Gerçek Savaş Sonucu (`P35-089` Elentha / `P35-090` Kragmir + gerçek yenilgi + başarım şeridi)

## 1. Kaynak Değişiklikleri (Sıfır `pk-*` / `index.html` / `durum.json` Değişikliği)

1. **`oyun-son/css/p35-kit.css`:**
   - 11 onaylı Gemini RGBA → WebP varlığı (`oyun-son/img/p35/b3/*.webp`, toplam ~200 KB) yalnızca 6 Dalga 1 Çekirdek ekranına (`#win:has(.ivbag, .ors-wrap)` ve `#modal .box.p25bres.p25r`) bağlandı.
   - `!important` kullanılmadı; tüm kurallar `html.p35[data-faction]` altında (geri alma anahtarıyla kapatılabilir).
   - B1 güvenceleri korundu: `#win header .x >= 44×44`, `[data-a="kxEquip"] >= 44×44`, 0 kırpılma, 0 düğme-metin örtülmesi.
2. **`oyun-son/js/v51-neon-ui-hooks.js`:**
   - Geri alma anahtarı düzeltmesi: `initNeonUi()` içinde koşulsuz `classList.add('p35')` yerine `sahne.js:69` ile uyumlu `?p35=0` / `localStorage.dd_p35 === '0'` kontrolü eklendi.

## 2. İzole Önizleme Paketi Üzerinde Gerçek Chromium Emülasyon Doğrulaması

*(Fiziksel cihaz testi yoktur; tüm testler izole `/tmp/b3_dalga1_preview` paketi üzerinde Chromium Playwright emülasyonuyla çalıştırılmıştır. Bu kayıt teknik geliştirici önizlemesidir; bağımsız görsel kabul veya Codex 12-bağlam tam otomasyon kabulü yerine geçmez.)*

| Doğrulama | Kapsam | Sonuç | Kanıt |
|---|---|---|---|
| **Örs 12 Kombinasyon (`b1_ors_12.js`)** | `2 halk × 3 viewport (880×406, 667×375, 412×915) × TR/EN` | **`12/12 allOk=true`** (`kaydirma=false`, `maxDikey=0`, `maxYatay=0`, `tap=true`) | `b3_dalga1_kanit/ors_12/` (`12 PNG + 13 JSON`) |
| **B1 Regresyon (`b1_dogrula.js`)** | Gerçek 1-1 zafer + başarım şeridi (`h5OverlapHead=0`, `h5OverlapBtns=0`), zafer/yenilgi ezgisi erken çıkış, Kragmir EN Çanta→Kuşan→Örs `+2` + kalıcılık | **`allOk=true`**, `errs=[]` | `b3_dalga1_kanit/b1_reg/` |
| **Çekirdek Önizleme (`b3_core_verify.js`)** | `sancak` + `ocak` (`880×406` TR): 11/11 WebP `naturalWidth > 0`, Çanta (`x=44×44`, `infoActsOverlap=0`, `bagBtnOverlapPx2=0`), Gerçek Savaş Sonucu (`isWin=true`, `hasB3Card=true`, `hasB3Star=true`), `?p35=0` geri alma (`p35DisabledOnQuery=true`) | **Geçti**, `errs=[]` | `b3_dalga1_kanit/onizleme/` (`4 PNG + 1 JSON`) |
| **Kanıt Bütünlüğü** | Tüm 30 kanıt dosyası (`ors_12` + `onizleme`) | **`30/30 OK`** | `b3_dalga1_kanit/SHA256SUMS` |

## 3. Codex (`team-b/codex-b3-test`) ve Bağımsız Görsel Kontrol İçin Hazırlık

- Codex bu aday SHA üzerinde 12 bağlam (`2 halk × 3 viewport × TR/EN`) × 3 ekran zinciri (`36` temel ekran/bağlam + gerçek zafer/yenilgi/başarım animasyonu) bağımsız teknik otomasyonunu çalıştırabilir.
- Bağımsız görsel rubrik puanlaması (`≥90`, hedef `95`) ayrı görsel inceleme adımıdır; teknik geçiş görsel puan olarak raporlanmamıştır.
- **Dalga 2'ye Çekirdek kabulü olmadan geçilmeyecektir.**
