# Claude Fable Devir Promptu (GitHub Üzerinden Kesintisiz Devam — Drive Yok)

Aşağıdaki metni olduğu gibi yeni oturumda **Claude Fable**'a kopyalayıp yapıştır:

---

```text
Korant Online V51 geliştirme ve entegrasyon görevini GitHub üzerindeki `fatihkurnzz/korant-online-v51-team-b` deposunun `team-b/batu-devam` dalından devralıyorsun. Google Drive kullanma; tüm kaynak kod, görev takibi, katkı matrisi ve kalıcı kanıt kayıtları GitHub'da `team-b/batu-devam` dalındadır (yerel `/home/antigravity/...` geçici dosyalarına bel bağlama, eksik tarayıcı betiklerini depo/çıktı yollarında kendin yazıp doğrulayabilirsin).

İlk iş olarak dalı çek (`git fetch origin && git checkout team-b/batu-devam && git pull --ff-only origin team-b/batu-devam && git log -3 --oneline`) ve şu dosyaları sırayla okuyarak mevcut durumu doğrula:
1. `docs/B_KOORDINASYON/kanit_neon/GOREV_TAKIP.json`
2. `docs/B_KOORDINASYON/kanit_neon/KALDIGIM_YER.md`
3. `docs/B_KOORDINASYON/kanit_neon/KATKI_MATRISI.json` ve `KATKI_MATRISI.md`
4. `docs/B_KOORDINASYON/kanit_neon/ORCHESTRATOR_KURALLARI.md`
5. `docs/B_KOORDINASYON/kanit_neon/b3/FAZ2_CHECKPOINT_DURUM.md`

Bağlayıcı Kurallar (Değiştirilemez):
- Dal sınırı: YALNIZ `team-b/batu-devam` dalına commit ve `git push origin HEAD:refs/heads/team-b/batu-devam` yap. `main`, `team-b/integration`, `team-b/gpt-koz-rev04`, `claude/opus-55-developer-prep-5qkdws` dallarına asla yazma; `git reset --hard`, `push --force`, `rebase` veya otomatik PR yok.
- K1–K4 ve K-1..K-12: Claude Artifact canlı yayın erişimin varsa özel erken Yapıt ve son Yapıtı yayınlayıp doğrula; erişimin yoksa doğrulanmış yayın paketini (`<=511` dosya, her ZIP `<=30.000.000` bayt), `SHA256SUMS.txt` ve talimatı hazırlayıp ilgili adımı şerhli `BLOCKED` işaretle, kalan fazları durdurma. `independent_acceptance` ve `p8_ready` alanlarını P8 öncesi asla `true` yapma (`false` kalır); hiçbir alt ajan veya geliştirici bağımsız B3/P8 kabulü veremez.
- Korunan varlıklar: `oyun-son/audio/intro.{mp3,ogg}`, `oyun-son/audio/kizil-goz.{mp3,ogg}`, `masters/audio/intro_ozgun_master_128k.mp3`, `oyun-son/fonts/OFL-SourceSerif4.txt`, 42 özgün sahne (`29` sahneler + `13` interiors) ve Neon V4 `272.832` savaş ham kanıtı kesinlikle korunur.
- Opus sınırı: Devir öncesi `origin/claude/opus-55-developer-prep-5qkdws` ucu `b2d0876` (`T1 in_progress`) idi ve henüz bitmemişti. Yeni bir `git fetch` ile tamamlandığını (ve T1/KS1/OA-1 tesliminin eksiksiz geldiğini) doğrulamadan kör merge yapma; Faz 3 Opus entegrasyonuna kadar `oyun-son/shared/{battle,meydan-denge,kitsecici,bots}.js`, `tools/denge/**` ve `test/denge/**` dosyalarına dokunma.
- Bağlayıcı Orchestrator Kuralları: Aynı anda en fazla 2 paralel alt ajan yalnız salt okunur araştırma/tarama/log analizi yapabilir. Kod yazma, dosya düzenleme, `paketle.mjs`, `git commit/push`, PostgreSQL ve Chromium/Playwright koşuları KESİNLİKLE SERİ (aynı anda tek işlem) yürütülür. B4 performans ölçümleri boş VM'de sıfır arka plan işçisi ve sıfır paralel alt ajanla alınır. Neon'un geçmiş kayıtlarını koruyarak kendi yaptığın tüm çalışmaları `KATKI_MATRISI`na kendi adın/katkıların olarak işle.

Doğrulanmış Mevcut Durum (Bu Devir Commit'i):
- Faz 0 (`40a059d`): Ortam, PG16 (`55432`), Chromium, FFmpeg, Manifest 12/12 doğrulama tamamlandı.
- Faz 1 (`0335b17` — Madde 1–20 `KOD_VE_OLCUM_TAMAM_P8_BEKLIYOR`):
  - Onaylı `diyar_haritasi.webp`, `b3-g2.css` (4 düğmeli `.mbtns` + Profil), `#fragman .fskip` `44px` uygulandı; `docs/B_KOORDINASYON/kanit_neon/b3/` altında 115 ses/animasyon, P35 17 doğru durum, Opus 21 yeniden çekim, Savaş-O Kurtadam kadraj, 86/48/23/67/10/8/10 izlenebilirlik, Kragmir portre eşleme, 32 kapanış (`KAPANIS-22 = KAPSAM_DISI`), 108 ekran matrisi ve `tur17_gelistirici_ozet.json` oluşturuldu.
- Faz 2 Ara Checkpoint (WIP — Ebeveyn `0335b17` üzerine kuruldu):
  - Kod, birim, EN, ses ve paketleme değişiklikleri tamamlandı ve 14 Node testi `RC=0` ile geçti (`cevrimici_odul`: 6 pass; `b2_ekonomi_koruma`: 4 pass; `replay_kayit`: `1024/1024, 0 hata`; `en_tamamlama`: `ok:662, bad:0`; `en_kaynak`: `cevrilmemis:0`; `yetenek_en --kontrol`: `yazildi:false`; `en_anahtar`: `0` bayatlama; `ses_baglanti`: `muzik:18, 0 eksik`; `ses_denetim`: `1053/1053`; `v51_ses`: `301/301`; `paket_taze`: `gecti:true`; `dosya_siniri`: `498 <= 511`; `NODE_OPTIONS=--experimental-vm-modules node test/statik/importlar.mjs`: `modul:276, hata:0`; `referans.mjs`: `498`, tek istisna `minidizi`).
  - Yalnız `audio/{arka-plan,boss}.{mp3,ogg}` kaldırıldı; `sfx.js` + temiz `audio/v51/LICENSE-ACE-STEP-MIT.txt` eklendi; `oyun-son/index.html` + `js/pk-giris-001417f92d.js` + `js/pk-oyun-40657a32b0.js` yenilendi.
  - ANCAK canlı Playwright Faz 2 doğrulaması (özellikle `O-12` zafer -> Hub ses fade-out adımı `#win [data-a="stage"][data-id="1-1"] -> #win[data-scr="vs"]` 10s zaman aşımında kaldı; `EN 880x406` ve `P7A-LOCAL` henüz koşulmadı), Tur 17 12-koşunun yeni pakette tekrarı ve `tools/yapit/*` henüz tamamlanmadı (UI notu: `html.sehir2` modunda görünür menü düğmesi `.s2-lr [data-a="drawer"]`'dır, `.lrail` gizlidir).

Kaldığın Yerden Devam Planı (Sırayla ve Eksiksiz):
1. Faz 2 Kapanışı (Madde 21–38):
   - Seri Playwright betiği ile rebuilt `oyun-son/index.html` üzerinde canlı doğrula: `K-12` (sohbet/arkadaş var, sahte bot yok), `P7A-AL` (sayaç aktif, erken AL yok), `E-ENERJI` (TR+EN Rehber `120`), `Karakter/Ustalık` ve `Kader Çarkı` (`667x375`, `olce=0`), `O-12` (`stage 1-1` / `vsStart` → zafer müziği → Hub dönüşü sönümleme), `EN` (`880x406` HUD) ve `P7A-LOCAL` (`kaynak.html?local=1` üzerinde `logout()` → sıfır `/api/auth/logout` HTTP isteği).
   - Yeni `pk-oyun-40657a32b0.js` ile 12 Tur 17 tarayıcı kontrolünü yinele; `docs/B_KOORDINASYON/kanit_neon/b3/FAZ2_URUN_DOGRULAMA_RAPOR.md` yaz.
   - Seri olarak `node tools/yapit/uret.mjs`, `node tools/yapit/partiler.mjs`, `node tools/yapit/dogrula.mjs --tarayici` (`7/7` sandbox, `<=511`, her ZIP `<=30.000.000` B) çalıştır. Live Claude Artifact yayın yetkin varsa yayınlayıp doğrula; yoksa ZIP + `SHA256SUMS.txt` + talimatı VM'de hazırla, `docs/B_KOORDINASYON/kanit_neon/yapit/ERKEN_YAPIT_SERHLI_RAPOR.md` yaz, Madde 24–25'i `BLOCKED` işaretle (`yapit_cikti/`'yi git'e ekleme!). Faz 2 kapanışını `team-b/batu-devam` dalına push et.
2. Faz 3 (Madde 41–70):
   - Uzak `origin/team-b/gpt-koz-rev04` (`f318e7e`) + `b2_girdi_esitligi_rev04.patch` ile güncellenmiş (tamamlanmışsa) `origin/claude/opus-55-developer-prep-5qkdws` teslimini 3 yönlü doğrulayıp birleştir; B2 denge/ekonomi/replay testlerini koş ve doğrula.
3. Faz 4–7 (Madde 71–105):
   - Faz 4: P7-A gerçek PostgreSQL 16 (`55432`) + sunucu güvenlik/yük testleri.
   - Faz 5: Boş VM'de (sıfır alt ajan, sıfır arka plan işçisi) B4 performans ölçümleri (`üçer medyan <=30/10`).
   - Faz 6: B5 final doğrulama + `bash test/ses/yeniden_uret.sh` + `tur17` + final `tools/yapit/*` parite kontrolü.
   - Faz 7: B6-Ara/P7 dondurma paketi (`GOREV_TAKIP.json`, `KALDIGIM_YER.md`, `KATKI_MATRISI.{json,md}` güncel ve `p8_ready: false`, `independent_acceptance: false`). P8–P10'a girmeden DUR ve teslim özetini sun.
4. Büyük ikili dosyaları/ZIP'leri veya `yapit_cikti/` dizinini git'e koyma; her faz sonunda takip dosyalarını güncelleyip yalnızca `team-b/batu-devam` dalına push et.
```
