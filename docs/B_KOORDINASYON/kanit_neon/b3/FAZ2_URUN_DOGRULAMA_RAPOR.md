# Faz 2 Ürün Doğrulama Raporu (Madde 21–38 kapanışı)

- **Tarih:** 08.12.2026 · **Dal:** `team-b/batu-devam` · **Taban:** `a00c7c4`
- **Yürüten:** Claude Opus 5.5 (Antigravity/Neon devri sonrası entegratör). Geliştirici doğrulamasıdır; **bağımsız kabul değildir** (`independent_acceptance:false`, `p8_ready:false`).
- Ham kanıtlar: [`faz2/`](./faz2/) (`faz2_dogrulama.json`, `tur17_sonuc.json`, `node_kapilari.txt`, `yapit_dogrula_tarayici.txt`, `ekran/*.jpg`).

## 1. Bu adımda yapılan kod/paket değişiklikleri
| Dosya | Değişiklik | Oyun davranışı |
|---|---|---|
| `oyun-son/js/ui-ses.js` | `window.DD_AUDIO.state = audioState` (salt okunur gözlem kancası; O-12 ses durumunu paketli sayfada ölçmek için) | Değişmez |
| `oyun-son/index.html`, `tools/paket/durum.json`, `js/pk-oyun-20ecb1d468.js` (eski `pk-oyun-40657a32b0.js` silindi) | `node tools/paket/paketle.mjs` ile yeniden paket | Değişmez |
| `tools/yapit/{uret,partiler,dogrula}.mjs` | Yapıt 513 → **511** dosya: ortam betiği `index.html` içine gömüldü (`<script data-yapit="ortam">`), `kimlik.json` yerel işaret olarak kaldı (yayın/manifest dışı); servis çalışanı denetimi gömülü veri metnini yanlış pozitif saymaz, kayıt çağrısını arar | Yapıt aracı |
| `tools/p35/{faz2_dogrula,tur17_kos,olce_44}.js` | Canlı Playwright doğrulama ve Tur 17 koşucuları (yeni) | Test aracı |

## 2. Canlı Playwright doğrulaması (paketli `index.html`, iki halk) — **21/21 GEÇTİ**
| Madde | Kontrol | Sonuç |
|---|---|---|
| K-12 | Sohbet ve arkadaş ekranı açılır; bot iletisi 0, bot DM 0 (iki halk) | GEÇTİ |
| P7A-AL | Çevrimiçi sayaç akıyor (3:13→3:11), süre dolmadan AL düğmesi yok | GEÇTİ |
| E-ENERJI | Rehber TR ve EN metninde 120 enerji (iki halk) | GEÇTİ |
| O-12 | Zafer: `bt.victory` etkin; üsse dönüşte etkin değil, başkent ezgisi (`m01_elentha_baskent` / `m02_kragmir_baskent`) başlar | GEÇTİ |
| 667×375 | Karakter/Ustalık ve Kader Çarkı 44 px ihlali 0 (`olce=0`) | GEÇTİ |
| EN 880×406 | HUD'da Türkçe harfli dizge 0 | GEÇTİ |
| P7A-LOCAL | `kaynak.html?local=1`: çıkış isteği 0, API isteği 0, menüde çıkış gizli | GEÇTİ |
| JS | Sayfa hatası 0 (TR, EN, iki halk) | GEÇTİ |

## 3. Tur 17 tekrarı (yeni paket) — 12/12 koşu, giriş 12/12, JS hatası 0
2 halk × 2 dil × {880×406, 667×375, 1280×720}, koşu başına 45 ekran.
- **Açılmayan:** Meydan D/M/S her koşuda — test karakterinde Meydan seviye kilidi (`locked('arena')` → uyarı); beklenen ürün davranışı.
- **880×406:** 44 px ihlali 0.
- **667×375 (4/koşu):** Harita SVG kapı etiketi 39×39, Yetenek kilitli düğümler "10"/"15" 45×39, VS "Oto" 44×40.
- **1280×720 (3/koşu):** Meydan ekranları kilit nedeniyle üsse düşüyor; ölçülen `s2-m-karakter` 41×81 (üs ölçümü).
- Bu dokunma alanı farkları UI kalitesi kapsamındadır; kullanıcı kararı gereği genel kalite düzeltmeleri **Fable'a** devredilir (burada değiştirilmedi).

## 4. Node kapıları (yeniden paket sonrası) — 14/14 RC=0
cevrimici_odul, b2_ekonomi_koruma, replay_kayit (1024/1024), en_tamamlama, en_kaynak, yetenek_en --kontrol, en_anahtar, ses_baglanti, ses_denetim (1053/0), v51_ses (301/0), paket_taze, dosya_siniri (≤511), importlar (276/0), referans (yalnız bilinen `minidizi.js` eksik).

## 5. Erken Yapıt (Madde 24–26)
Statik GEÇTİ (511 dosya, 138,76 MiB, gizli 0, yeniden üretim aynı, `manifest_sha256 da3040928480e16610c3c8532bccdf62f437899ee9943af226ccc15afa37789a`); tarayıcı sandbox 7/7 GEÇTİ. Canlı Artifact yayını **BLOCKED** — ayrıntı: [`../yapit/ERKEN_YAPIT_SERHLI_RAPOR.md`](../yapit/ERKEN_YAPIT_SERHLI_RAPOR.md).

## 6. Korunan varlıklar
`audio/intro.*`, `audio/kizil-goz.*`, `masters/audio/intro_ozgun_master_128k.mp3`, `fonts/OFL-SourceSerif4.txt`, 42 sahne ve Neon V4 savaş ham kanıtına dokunulmadı. Opus yasak yolları (`shared/{battle,meydan-denge,kitsecici,bots}.js`, `tools/denge/**`, `test/denge/**`) değişmedi.
