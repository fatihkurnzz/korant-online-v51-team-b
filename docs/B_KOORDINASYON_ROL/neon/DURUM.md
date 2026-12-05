# Neon Rol Durumu (`team-b/b3-dalga1`)

- **Aktif İş:** B3 Dalga 1 Çekirdek ilk uygulama adayı tamamlandı (B2'den bağımsız; B2 kabulü öncesi `team-b/integration`'a birleştirilmez)
- **Durum:** `READY_FOR_CODEX_B3_TEST_AND_VISUAL_REVIEW`
- **Biten İşler:**
  1. `oyun-son/css/p35-kit.css` içine 11 onaylı WebP (`oyun-son/img/p35/b3/*.webp`) ile yalnızca 6 Dalga 1 Çekirdek ekranı (Çanta `P35-009/010`, Örs `P35-019/020`, Gerçek Savaş Sonucu `P35-089/090`) giydirildi (`!important` yok, `html.p35` altında).
  2. `oyun-son/js/v51-neon-ui-hooks.js` içindeki `?p35=0` / `dd_p35='0'` geri alma anahtarı düzeltildi ve canlı tarayıcıda doğrulandı.
  3. İzole önizleme paketinde Chromium Playwright emülasyonuyla: `b1_ors_12.js` **`12/12 allOk=true`**, `b1_dogrula.js` **`allOk=true`**, 11/11 WebP `naturalWidth > 0`, Çanta `bagBtnOverlapPx2=0`, `x=44×44`, Gerçek Savaş Sonucu `hasB3Card=true`/`hasB3Star=true`, `?p35=0` geri alma `true`; 30 kanıt dosyası `b3_dalga1_kanit/SHA256SUMS` (`30/30 OK`).
  4. `pk-*`, `index.html` ve `tools/paket/durum.json` özellik dalında değiştirilmedi.
- **Kalan / Beklenen Olay:** Codex (`team-b/codex-b3-test`) 12-bağlam tam teknik testi + bağımsız görsel kontrol (`≥90`, hedef `95`); Çekirdek kabulünden önce Dalga 2'ye geçilmez.
