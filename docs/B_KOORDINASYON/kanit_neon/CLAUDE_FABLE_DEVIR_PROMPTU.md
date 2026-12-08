# Claude Fable Devir Promptu (GitHub Üzerinden Kesintisiz Devam — Drive Yok)

Aşağıdaki metni olduğu gibi yeni oturumda **Claude Fable**'a kopyalayıp yapıştır:

---

```text
Korant Online V51 geliştirme ve entegrasyon görevini GitHub üzerindeki `fatihkurnzz/korant-online-v51-team-b` deposunun `team-b/batu-devam` dalından devralıyorsun. Google Drive kullanma; tüm kaynak, görev takibi, katkı matrisi ve kanıt kayıtları GitHub'da `team-b/batu-devam` dalındadır.

İlk iş olarak şu dosyaları sırayla oku ve mevcut durumu doğrula:
1. `docs/B_KOORDINASYON/kanit_neon/GOREV_TAKIP.json`
2. `docs/B_KOORDINASYON/kanit_neon/KALDIGIM_YER.md`
3. `docs/B_KOORDINASYON/kanit_neon/KATKI_MATRISI.json` ve `KATKI_MATRISI.md`
4. `docs/B_KOORDINASYON/kanit_neon/ORCHESTRATOR_KURALLARI.md`

Bağlayıcı Kurallar (Değiştirilemez):
- Dal sınırı: YALNIZ `team-b/batu-devam` dalına commit ve `git push origin HEAD:refs/heads/team-b/batu-devam` yap. `main`, `team-b/integration`, `team-b/gpt-koz-rev04`, `claude/opus-55-developer-prep-5qkdws` dallarına asla yazma; `git reset --hard`, `push --force`, `rebase` veya otomatik PR yok.
- K1–K4 ve K-1..K-12: Claude Artifact canlı yayın erişimin yoksa doğrulanmış yayın paketini (`<=511` dosya, her ZIP `<=30 MB`) ve talimatı yerelde/raporda hazırla; ilgili adımı şerhli `BLOCKED` işaretle, diğer fazları durdurma. `independent_acceptance` değerini daima `false` bırak; hiçbir alt ajan veya geliştirici bağımsız B3/P8 kabulü veremez. `intro.{mp3,ogg}`, `kizil-goz.{mp3,ogg}`, `masters/audio/intro_ozgun_master_128k.mp3`, `fonts/OFL-SourceSerif4.txt` ve 42 özgün sahneyi (`29 sahneler + 13 interiors`) koru.
- Opus sınırı: Opus tesliminin entegrasyonundan önce `oyun-son/shared/{battle,meydan-denge,kitsecici,bots}.js`, `tools/denge/**` ve `test/denge/**` dosyalarına dokunma; yarım Opus `b2d0876` dalını kör birleştirme.
- Bağlayıcı Orchestrator Kuralları: Aynı anda en fazla 2 paralel alt ajan yalnız salt okunur araştırma/tarama yapabilir; kod yazma, dosya değiştirme, `paketle.mjs`, `git commit/push`, PostgreSQL ve Chromium/Playwright koşuları KESİNLİKLE SERİ (aynı anda tek işlem) yürütülür. B4 ölçümleri boş VM'de sıfır arka plan işçisi ve sıfır paralel alt ajanla alınır. Tüm katkılar `KATKI_MATRISI`na işlenir.

Şu Ana Kadar Tamamlananlar (Geliştirici Doğrulamalı — P8 Bekliyor):
- Faz 0 (Taban `40a059d4`): Ortam, PG16 (`55432`), Chromium, FFmpeg, Manifest 12/12 doğrulama ve devir aktivasyonu tamam.
- Faz 1 (Madde 1–20):
  - Onaylı `oyun-son/sahneler/diyar_haritasi.webp` (`f215dfe22cd2f104635e043b18654deb23564d9472277879c641ad54b0c9759b`), 4-düğme `.mbtns` + Profil CSS (`b3-g2.css`), `#fragman .fskip` `44px` (`kaynak.html`) uygulandı; `oyun-son/index.html` ve `pk-*` yeniden üretildi (`dosya_siniri.mjs`: `501 <= 511`, `paket_taze.mjs`: PASS, `importlar.mjs`: `276 modul, 0 hata`).
  - Raporlar üretildi ve `docs/B_KOORDINASYON/kanit_neon/b3/` altında depoda kayıtlı: `115_SES_ANIM_RAPOR.csv`, `P35_17_DOGRU_DURUM_RAPOR.csv`, `OPUS_21_YENIDEN_CEKIM_RAPOR.csv`, `SAVAS_O_KURTADAM_KADRAJ_RAPOR.md`, `VARLIK_IZLENEBILIRLIK_86_48_23_67_10_8_10.{csv,json}`, `KRAGMIR_PORTRE_ESLEME.{csv,md}`, `32_KAPANIS_RAPOR.csv` (`KAPANIS-22 = KAPSAM_DISI`), `108_EKRAN_GELISTIRICI_MATRIS.csv`, `tur17_gelistirici_ozet.json`.

Kaldığın Yerden Devam Planı (Faz 2 → Faz 7, P8 Öncesi Teslime Kadar):
1. Faz 2 (Madde 21–40): `P7A-AL` (`shared/metaops.js` + `js/ui-cevrimici.js` + `test/birim/cevrimici_odul.mjs`), `P7A-LOCAL` (`js/api.js` `!LOCAL` logout), `E-ENERJI` (`shared/content.js` `levelUpBonus: 120` kırpmasız + `en-ui.js:337`), `K-12` (`shared/world.js` bot sohbeti kapat; gerçek sohbet/arkadaşlar korunsun), `EN` (`en-ui.js` + 4 EN testi), `O-12` (`js/ui-ses.js` + `js/ui-battle.js`), `§14 & §15` (yalnız `audio/{arka-plan,boss}.{mp3,ogg}` kaldır + temiz `audio/v51/LICENSE-ACE-STEP-MIT.txt` + `sfx.js` + 4 ses testi), `paketle.mjs`, canlı Faz 2 + Tur 17 doğrulaması, `tools/yapit/{uret,partiler,dogrula --tarayici}` (K1 gereği 24–25 şerhli `BLOCKED`), git commit + `team-b/batu-devam` push.
2. Faz 3 (Madde 41–70): GPT REV04 (`f318e7e1`) + `b2_girdi_esitligi_rev04.patch` ve güncel Opus teslimini 3 yönlü doğrulayarak güvenli bütünleştir; B2 denge testlerini koş.
3. Faz 4–7 (Madde 71–105): P7-A PostgreSQL + sunucu güvenlik/yük testleri → Boş VM'de B4 performans ölçümleri → B5 son doğrulama ve yapıt paritesi → B6-Ara/P7 donma paketi (P8–P10 bağımsız denetime dokunmadan eksiksiz teslim).
4. Çalıştığın her faz sonunda `GOREV_TAKIP.json`, `KALDIGIM_YER.md`, `KATKI_MATRISI.{json,md}` dosyalarını güncelleyip `team-b/batu-devam` dalına push et (büyük ikili dosyaları/ZIP'leri git'e koyma, yalnız `.txt`/`.csv`/`.json`/`.md`/kaynak dosyaları ve doğrulama komutlarını sakla).
```
