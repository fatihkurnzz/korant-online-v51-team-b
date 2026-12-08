# Kaldığım Yer — Korant Online V51 (Neon → Claude Fable GitHub Devir Takibi)

- **Etkin Dal:** `team-b/batu-devam` (`fatihkurnzz/korant-online-v51-team-b`)
- **Son Tamamlanan Aşama:** Faz 0 (Taban `40a059d4`) + **Faz 1 (B3 Madde 1–20 Geliştirici Doğrulaması TAMAM — `independent_acceptance: false`)**
- **Bağlayıcı Kurallar:** `K1–K4` etkin; `K-1..K-12` ürün kuralları korunur; Opus dosyalarına (`shared/battle.js`, `shared/meydan-denge.js`, `shared/kitsecici.js`, `shared/bots.js`, `tools/denge/**`, `test/denge/**`) Faz 3 öncesi dokunulmaz.
- **Devir Talimatı (Kullanıcı):** 5 saatlik limitin %20 kaldığında veya devir anında yalnızca **GitHub (`team-b/batu-devam`)** üzerinden **Claude Fable**'a devredilecek (Google Drive kullanılmaz). Kopyala-yapıştır hazır devir istemi: [`CLAUDE_FABLE_DEVIR_PROMPTU.md`](./CLAUDE_FABLE_DEVIR_PROMPTU.md).

## Bağlayıcı Orchestrator Kuralları
1. Aynı anda en fazla **2 paralel alt ajan**, yalnızca **salt okunur araştırma/kaynak taraması/log analizi** yapabilir.
2. Kod yazma, dosya düzenleme, `paketle.mjs`, `git commit`/`push`, PostgreSQL ve Chromium/Playwright koşuları **kesinlikle seri, aynı anda tek işlem** yürütülür.
3. B4 performans ölçümleri **boş VM'de, sıfır arka plan işçisi ve sıfır paralel alt ajanla** alınır.
4. K3 gereği tüm çalışmalar ve alt ajan çıktıları `KATKI_MATRISI.json` / `.md` dosyasına yazılır (`independent_acceptance: false`).

## Faz 1 Tamamlanan İşler ve Kanıtlar (Madde 1–20)
- **Tur 17 & 44px düzeltmeleri + paketleme:**
  - `oyun-son/sahneler/diyar_haritasi.webp` (SHA256 `f215dfe22cd2f104635e043b18654deb23564d9472277879c641ad54b0c9759b`) entegre edildi.
  - `oyun-son/css/b3-g2.css` (4 düğmeli `.mbtns` + Profil), `oyun-son/kaynak.html` (`#fragman .fskip` `44px`) düzeltildi ve `oyun-son/index.html` / `pk-*` yeniden üretildi (`dosya_siniri.mjs`: `501 <= 511`, `paket_taze.mjs`: `gecti: true`, `importlar.mjs`: `276 modul, 0 hata`).
  - `verify_tur17.mjs` (`12` canlı koşu, `totalErrs=0`) + 8 görsel çift (`tur17_cift`).
- **Üretilen Repo Raporları (`docs/B_KOORDINASYON/kanit_neon/b3/`):**
  - `115_SES_ANIM_RAPOR.csv` (`ses_baglanti=0 eksik`, `ses_denetim=1057/1057`, `v51_ses=301/301`, `verify_ses_anim115 errs=0, sprites=16/16`)
  - `P35_17_DOGRU_DURUM_RAPOR.csv` (`26` kontrol, `issues=0`)
  - `OPUS_21_YENIDEN_CEKIM_RAPOR.csv` (`21/21` ekran, `errs=0, badOlce=0`)
  - `SAVAS_O_KURTADAM_KADRAJ_RAPOR.md` (paketli Kurtadam `880x406`/`667x375`/`412x915 rot`: `b2d-y1.js` HTTP 200 hepsi ok, `>=44px` hepsi ok, `0` hata; `verify_savas_o.mjs` `s1_25_*`, `s1_5_880`, `o7o8_*` `btgtGizliSayisi=0`, `bopen_1x/2x/3x` `bothVisibleCount=0, rectOverlapCount=0`, `p33_880` `.p33-serit` çakışma `0`)
  - `VARLIK_IZLENEBILIRLIK_86_48_23_67_10_8_10.{csv,json}` (`42` özgün sahne, `86/48`, `108/108` referans eşleme)
  - `KRAGMIR_PORTRE_ESLEME.{csv,md}` (`8/8 portre-sancak`, `6/8 portre-ocak` + 2 bilinçli hariç tutma; `yashka_kimlik.mjs`: `337` denetim, `0` hata)
  - `32_KAPANIS_RAPOR.csv` (`KAPANIS-22 = KAPSAM_DISI`)
  - `108_EKRAN_GELISTIRICI_MATRIS.csv` (`108` ekran: `21` canlı + `87` varlık/referans doğrulandı)
  - `tur17_gelistirici_ozet.json` (`independent_acceptance: false`)
- **Ek çekirdek regresyon:** `b2_ekonomi_koruma.mjs` (`4` PASS), `replay_kayit.mjs` (`1024/1024`, `0` hata).

## Sıradaki Adım — Faz 2 (Madde 21–40)
1. **2.1 `P7A-AL`:** `oyun-son/shared/metaops.js:66` (`o.at = env.now;`) + `oyun-son/js/ui-cevrimici.js` (`isServerReady`, `'Kontrol…'`, `O.cid` karakter değişimi, `visibilitychange`, çift-tıklama kilidi) + `test/birim/cevrimici_odul.mjs`.
2. **2.2 `P7A-LOCAL`:** `oyun-son/js/api.js:204` (`if (!LOCAL)` ile `/api/auth/logout` koruması).
3. **2.3 `E-ENERJI`:** `oyun-son/shared/content.js:120` (`levelUpBonus: 120`, kırpmasız +120 eklemeli `80 -> 200`) + `en-ui.js:337`.
4. **2.4 `K-12`, `KADER`, `K-1/U-1`:** `oyun-son/shared/world.js` (özel/genel/ırk sohbetinden sahte bot yayını/yanıtı kaldır; gerçek sohbeti ve arkadaş listesini koru; Opus `bots.js` dosyasına dokunma).
5. **2.5 `EN`:** `'Kontrol…': 'Checking…'` ekle; 4 EN testini geçir.
6. **2.6 `O-12`:** `oyun-son/js/ui-ses.js` + `oyun-son/js/ui-battle.js` (yalnız otoriter sonuç sonrası tek ezgi, `e.info?.done` koruması, sonuçtan çıkışta/sonraki savaşta temiz fade-out).
7. **2.7 `§14 & §15`:** Yalnız `oyun-son/audio/{arka-plan,boss}.{mp3,ogg}` kaldır; `sfx.js` (`mus.tema`, `mus.boss` → `seq(...)`), temiz `oyun-son/audio/v51/LICENSE-ACE-STEP-MIT.txt`, 4 ses testi + `olcum_ham.json`/`ses_ozet.py` güncelle; `intro.*`, `kizil-goz.*`, `fonts/OFL-SourceSerif4.txt` kesinlikle korunur.
8. **2.8 Paket + Yapıt Doğrulama (K1 şerhli) & Push:** `paketle.mjs`, `verify_faz2_urun.mjs`, `verify_tur17.mjs`, `tools/yapit/{uret,partiler,dogrula --tarayici}`, erken yapıt şerh raporu (24–25 `BLOCKED`), `team-b/batu-devam` push -> Faz 3 (GPT REV04 + Opus koşullu bütünleştirme + B2).
