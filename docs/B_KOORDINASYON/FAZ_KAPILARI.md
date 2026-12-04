# Korant Online V51 — B Ekibi Faz Kapıları ve Kapanış Notları (V4.2)

- **Etkin Protokol:** `docs/B_KOORDINASYON/PROTOKOL.md` (SHA-256: `8253d3349c5b8b5f58ff6016a1a9825c2ae5d880bf087cc582358a3fb116f768`)
- **B1 Kabul Edilen Kaynak Tabanı (Dondurulmuş):** `6854423463f18d4d544b8460b22f137935c41d5f`
- **B1 Kapanış Denetim Raporu:** `c92b0b4b72c651fae004bff822f56007be89c23f` (`docs/B1_KAPANIS_6854423_DENETIMI.md`, `SHA256_KANIT.txt` 12/12 OK) — GPT onayı ile **B1 KAPANDI**.

## Faz Kapı Tablosu

| Faz | Durum | Giriş Kapısı | Çıkış / Teknik Kabul Kapısı | Ara Kullanıcı Onayı |
|---|---|---|---|---|
| **B0** | **KAPANDI** | 22/22 alım, geri kurulum | `d2c80dd` (5.927.040 savaş, 320 ihlal, 108/108 ham SHA) + B0 pilotu (`docs/B0_R28_R29_KANIT/`). Yeniden koşulmaz. | Yok |
| **B1** | **KAPANDI** | B0 kapanışı | `6854423` + Sonnet `c92b0b4` + GPT onayı (Y1 12/12, Y2–Y5, O1–O3, D1 46/46 RC=0 PG 7/7). Yeniden açılmaz. | Yok |
| **B2** | **RUNNING (NI-2a DONDURULDU; KÖZ H1 KESİN KARAR; B2-02 VE B2 AÇIK)** | B1 kapanışı + V4.2 + Dot NI-2(a) (`0c24d83`+`6f23ca0`) + H1 kesin ürün kararı (`B2_KOZ_URUN_KARARI_H1.md`) | Birleşik aday SHA üzerinde dondurulmuş `0c24d83` ile R28/R29 ayrı `54×200` (ikame holdout `ba30599b...71f75`), 45 solo aktör hamlesi, PvE/Avcı/boss/grup, Premium `40/36/32/28 ± 1`, **Köz H1 (`[0,285; 0,315]` blok `%95 GA`, uzmanlık `≤1,50`, Sv30/50/65 Nadir `+7/+5` `[1,15; 1,30]`, `65/180/365` defter + baraj=0 Normal 65g `≥1` Köz rotası, Sonnet `16×64=1.024` yörünge; eski `%50` eşlenmiş raporda kalır)**, +5 Örs/Muska, 1024 replay, PG+`savas_otorite.test.mjs`, tam regresyon. | Yok |
| **B3** | **HAZIRLIK TAMAM (`team-b/b3-hazirlik` `8cc953d`)** | B2 teknik kabulü (üretim entegrasyonu için) | 3 iç dalga (Dalga 1 Çekirdek → Dalga 2 → Dalga 3); 108/108 (üç dalgada ekran başına `≥85/100`, hedef `90/100`, `RUBRIK.md`), 17 doğru durum, 21 tarihsel çekim, 115 ses/animasyon, 32 kapanış, 86/48 bayt doğrulaması (tamamlandı). | Yok |
| **B4** | **BEKLİYOR (H-4 hazırlığı B2 sonrası ayrı dalda serbest)** | B3 teknik kabulü | Özel Yapıt (H-4 dahil), `sandbox_test.js` + `b0_rota_guncel.js` gerçek uçtan uca koşuları, ekip oynanabilirlik teknik kabulü → **`WAIT_USER_B5` DURMA KAPISI**. | **ZORUNLU: Kullanıcı oyunu oynar ve açıkça "B5'e geç" der.** |
| **B5** | **KİLİTLİ (`b5_permission: false`)** | Güncel B4 teknik kabulü + kullanıcının açık **"B5'e geç"** komutu | 667×375, CDP 4× CPU, 1.6Mbit/750kbit/150ms, 3 soğuk / 3 sıcak medyan `<10 sn` (ideal `<6 sn`), gerçek sağlayıcı paket bütçesi + işlev regresyonu. | Yok (B5 içi) |
| **B6** | **KİLİTLİ** | B5 teknik kabulü | Dondurulmuş final SHA, değişmeyen kanıtların etkin girdi SHA eşitliğiyle devri + etkilenenlerin tekrarı, final özel Yapıt, kaynak, Git bundle, SHA manifesti, lisans şerhleri, H-7 kapsam dışı notu. | Yok (kamuya yayın yetkisi yok) |

## Sonnet `c92b0b4` Engellemeyen Notlarının (N1–N5) Etkin Kaydı
B1 yeniden açılmaz; aşağıdaki notlar V4.2 ile ilgili fazlara ve araç sahiplerine bağlanmıştır:

- **N1 (Dış süreç yedek tavanları):**
  - `tools/yapit/dogrula.mjs:151` (`spawnSync timeout: 1500000`, 25 dk) → **Sahip: Opus (`B4-01`, `team-b/artifact`)**, kalıcı süre kararıyla uyumlu hâle getirilecek (iç bekçiler zaten ilerleme tabanlıdır).
  - `tools/kabul/uret.mjs:34-35` (`1800000` / `1500000` ms) → **Sahip: Codex (`B3-01-TEST`, `team-b/b3-test`)**, B3 araç hazırlığında hizalanacak.
- **N2 (Tarihsel B0 raporlarındaki eski Android/telefon ifadeleri):** `docs/B0_ALIM_VE_ORTAM_RAPORU.md`, `docs/B_ORTAM_KANITI.md`, `docs/B0_YAPIT_PILOTU.md` ve değişmeden alınmış `docs/B1_SONNET_BAGIMSIZ_DENETIM.md` tarihsel belgeleri **değiştirilmeden korunur**. V4.2 ile fiziksel Android ve iOS/Safari testleri (H-7) tamamen **KAPSAM_DISI**dır; bu hüküm eski tarihsel "açık/ertelendi" notlarının yerine geçer.
- **N3 (B0 kapanış biçimsel tutarsızlığı):** `docs/DEVAM_DURUMU.md` içindeki "B0 Koşullu Kapandı" ifadesi, `docs/B_GOREV_MATRISI.md` ve V4.2 kapsam dışı hükmüyle eşitlenerek **"B0 Kapandı"** yapılmıştır.
- **N4 (CLAUDE.md 28.11 tarihsel SHA'ları):** `CLAUDE.md`'nin 28.11 tarihli bölümü eski depo tarihsel kaydıdır; değiştirilmeden korunur, B ekibinde geçerli değildir.
- **N5 (Yeni kabul koşusu kanıt standardı ve B4 gerçek koşuları):**
  - `docs/B1_FINAL_KANIT/kapanis_o2/sunucu_kip_uisavas.json` dosyasının koşulan commit/komut bilgisini içermediği not edilmiştir (tarihsel ham dosya değiştirilmez).
  - B4'te `tools/yapit/sandbox_test.js` ve `tools/yapit/b0_rota_guncel.js` gerçek uçtan uca tarayıcı koşuları çalıştırılacaktır.
  - B2–B6'daki **tüm yeni kabul koşularında** etkin girdi SHA-256, komut, ortam, tohum kimliği/commitment ve ham çıktı manifesti zorunludur.
  - `1057/1057` ses denetimi sayısı doğrulanmamış olarak korunur.
