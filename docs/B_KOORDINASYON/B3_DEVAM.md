# B3 devam kaydı (Fable 1) — 06.12.2026

Dal: `claude/korant-online-v51-delivery-ix3sco`. Bu dosya her anlamlı aşamada güncellenir; yeni oturum buradan sürer.

## Durum
- **Tur 1 (taban):** 108 ekran ortalama 66,7; ≥85: 2; zorunlu ret: 88 ekran (`kanit_fable/b3/tur1_puan_taban.json`).
- **Tur 2 (beş grup düzeltmesi sonrası, bağımsız yeniden puanlama):** ortalama 78,7; ≥85: 21; ≥90: 2; zorunlu ret: 28 ekran (`kanit_fable/b3/tur2_puan.json`).
- **Tur 3 (sürüyor):** beş grup ajanı kalan zorunlu retleri ve yerleşim kusurlarını kapatıyor; bitince paket yeniden üretilir, 108 ekran yeniden çekilir ve bağımsız puanlanır.
- B3 kabulü VERİLMEDİ (108 ekranın tamamı ≥85 değil). Grafik bağımlı ekranlar AÇIK kalır; V15 listesi tur 3 puanlamasından sonra dondurulur.
- Regresyon (`bash test/calistir.sh`): son tam koşuda yalnız "EN kaynak dizgi taraması" kalmıştı; 21 dizgi sözlüğe eklendi, tarama tek başına GEÇTİ (`57ed2e0`). Tam koşu tur 3 birleşiminden sonra yinelenecek.
- Yayın paketi 492/511 dosya: V15 grafikleri yeni dosya olarak değil, mevcut gömülü paketlere eklenmeli (19 boş yuva).

## Açık kusurlar (özet)
- 28 ekranda zorunlu ret (kesilen metin/düğme, 667×375 taşmaları, <44 px dokunma alanı); ayrıntı `tur2_puan.json` → `zorunlu_ret`.
- Ortak: pencere arkası sahne gece tonunda çok koyu; başlık plakası/halk arması eksikliği (grafik); gri ikincil düğmeler halk kitinden kopuk.
- B2 sahipliğinde bekleyenler: `ORTAK_DOSYA_ISTEKLERI.md` O-1…O-4.

## Araçlar
- Geliştirme çekimi: `PORT=8765 node tools/p35/cek.js cek <durum.json> <çıktı> <act,act|@liste.js> W H dpr` (`python3 -m http.server 8765 -d oyun-son` açık olmalı).
- Kabul çekimi: `node tools/paket/paketle.mjs` → `python3 -m http.server 8781 -d oyun-son` → `PORT=8781 node tools/p35/b3_cek.js <sancak|ocak> <çıktı> 880x406,667x375`.
- Çift üretimi: `python3 tools/p35/b3_cift.py <referans kökü> <çekim> <çıktı>`; puanlama talimatı `kanit_fable/b3/PUANLAMA_TALIMATI.md`, rubrik `RUBRIK.md`.

## Doğrudan devam komutu
"`docs/B_KOORDINASYON/B3_DEVAM.md` ve `PROTOKOL.md` §5'i oku. B3'ü sürdür: tur 3 düzeltmelerini birleştir (`oyun-son/css/b3-g1..g5.css`, `ui-*.js`), `bash test/calistir.sh` koş, paketle, `b3_cek.js` ile iki halkı iki ölçüde çek, 108 ekranı rubriğe göre bağımsız puanlat, sonucu `kanit_fable/b3/tur3_puan.json` olarak kaydet; ardından tekilleştirilmiş V15 listesini (`kanit_fable/b3/V15_IHTIYAC_LISTESI.md`) yaz ve B3 ara teslim SHA'sını dondur. B2 dosyalarına (`shared/**`, `combat.js`, `world.js`) dokunma; istekleri `ORTAK_DOSYA_ISTEKLERI.md`'ye yaz."
