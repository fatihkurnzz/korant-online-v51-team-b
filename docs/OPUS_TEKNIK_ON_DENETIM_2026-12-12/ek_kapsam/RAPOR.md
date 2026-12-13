# EK — Diğer açık teknik kapsam (13.12, koordinatör)

- Kaynak SHA: ürün `bd6491aca9c1eabffa1282868ceeeb4df7bd1720`. Koşular `scratchpad/son` (bd6491ac salt okunur çalışma kopyası) ve `scratchpad/k2-nobet` (bd6491ac ile `diff -r` boş izole kopya) üzerinde. Ürün kodu değiştirilmedi; ses yeniden üretimi ayrı bir kopyada koşuldu (ürün kopyasındaki manifest sha256 değişmedi).
- Yürütücü: koordinatör (Opus), alt ajan yok. Bağımsızlık: bu oturum fren, kimlik doğrulama, savaş motoru ve ses araçlarını yazmadı.

## Özet
| Madde | Durum | Sonuç |
|---|---|---|
| PG nedeniyle atlanmış güvenlik alt testi (`guvenlik.test.mjs` "i) PostgreSQL deposu") | **PASS** (koşu) | Gerçek PG 16 ile 30/30, skip 0, RC=0 |
| Çok sunucu örneğinde istek sınırlaması | **FAIL (ölçüldü) → FRN-01 DUSUK** | İki ayrı süreçte bütün frenler örnek başına: sınırlar örnek sayısıyla çarpılıyor |
| JSC / SpiderMonkey determinizmi | **PASS** (koşu) | V8, JavaScriptCore (JIT açık/kapalı), SpiderMonkey 115: 1.320 savaş, 28.401 hamle, olay akışı birebir aynı |
| Ses manifesti eksik kaynak girdileri ve yeniden üretilebilirlik | Ölçüm kısmı **PASS**, tam üretim **BLOCKED** | 90 dosyanın LUFS/TP'si manifestle aynı; lisans/zip girdileri yok → RC=1 |

## 1. PG atlanan güvenlik alt testi — PASS
- Komut (cwd `scratchpad/k2-nobet`): `PGDIR=/tmp/pgk/guv PGPORT=55450 bash test/sunucu/pg-hazirla.sh` (RC 0) → `DATABASE_URL=postgres://korant@127.0.0.1:55450/korant_test node --test --test-reporter=tap test/sunucu/guvenlik.test.mjs` → **RC 0**, `tests 30 pass 30 fail 0 skipped 0`; `ok 22 - i) PostgreSQL deposu: aynı eşzamanlı yazım senaryosu`.
- Kanıt: `kanit/guvenlik_pg.tap`. Önceki eşleme: `regresyon/RAPOR.md` (d80a31e1'de calistir.sh içinde 30/30, skip 0) — bd6491ac'de doğrudan yeniden koşuldu.
- Diğer PG'li sunucu testleri (sunucu.test 6 skip'li test, yaris `[PostgreSQL]` testleri) d80a31e1'de PG ile skip 0 geçmişti; ağaçlar özdeş olduğu için yeniden koşulmadı.

## 2. FRN-01 (DUSUK) — Frenler sunucu örneği başına; çoklu örnekte çarpılıyor
- Yer: `sunucu/auth.mjs:17-31` (giriş/kayıt sayaçları süreç belleğinde `Map`), `sunucu/sunucu.mjs:84-86` (API jeton kovası süreç belleğinde). Belgelenmiş: `sunucu/OKU.md:29,32` ("Frenler sunucu örneği başınadır; çoklu sunucuda vekil katmanında da sınır önerilir").
- Tekrar: `node betik/coklu_fren.mjs <bd6491ac_kopya> <DATABASE_URL> kanit/coklu_fren.json` → iki AYRI `node sunucu/sunucu.mjs` süreci (8871/8872), aynı PG, `DD_BOTS=0`. RC 0.
- Beklenen (tek sunucu tasarımı): adres başına saatte 6 kayıt; kullanıcı+adres başına 15 dk'da 8 hatalı giriş; API 25 rps / 80 patlama.
- Gerçek (iki örnek, aynı adres, istekler sırayla iki örneğe):
  - Kayıt: **12** başarılı (6+6), 13.'den itibaren 429.
  - Aynı kullanıcıya hatalı şifre: A'da 8 deneme sonra 429, **B'de yeniden 8 deneme** → 16 tahmin/15 dk (N örnekte N×8; kullanıcı sayacı 30 → N×30; adres sayacı 60 → N×60).
  - API: tek örnekte eşzamanlı 200 istekten 82 kabul; iki örnekte toplam **163** kabul.
- Kök neden: sayaçlar paylaşılan depoda değil. Etki: kaba kuvvet ve hız sınırları yatay ölçeklemeyle zayıflıyor; YTK-01/02 (adres başına fren CGNAT'ta masum oyuncuları kilitliyor) ile ters yönde bir gerilim yaratıyor.
- Öneri: üretimde ya tek örnek, ya giriş/kayıt sayaçlarını PG'de (ör. `dd_meta` ya da ayrı tablo, TTL'li) tut ve API frenini vekilde (nginx `limit_req`, bulut WAF) uygula; YTK-01 düzeltmesiyle (hesap anahtarlı fren) birlikte tasarla.
- Bağımsız (yeni ölçüm; 12.12'de "ACIK_RISK, ölçülmedi" idi). REV04 etkisi: HAYIR.

## 3. JSC / SpiderMonkey determinizmi — PASS
- Motorlar (Ubuntu 24.04 deposundan, `kanit/motor_surumleri.txt`): V8 = Node 22.23.5; **JavaScriptCore** = WebKitGTK 2.52.6 `jsc` (`libjavascriptcoregtk-bin`); **SpiderMonkey 115.10** = `gjs 1.80.2` (libmozjs-115). jsvu ile resmi motor indirme denemesi ağ izninde değil (`kanit/jsvu.log`: `ENOTFOUND webkitgtk.org`, SpiderMonkey sunucusu yanıtsız) → depo paketleri kullanıldı.
- Betik `betik/det_motor.mjs`: saf ES modülü (Node API'si, `structuredClone`, `crypto` yok), ürünün `oyun-son/shared/battle.js`'ini doğrudan içe aktarır. Girdi: `savas/kanit/kurulumlar.json.gz` (SAV koşusunun 1.320 gerçek `battle.start` kurulumu, 11 kip, sha256 `47c1e1c7…dd72`, aynı dosya). Politika SAV `determinizm.mjs` ile aynı (oto/rastgele yasal/iksir + hamle başına nonce). (A) canlı `Battle`, (B) JSON gidiş-dönüşünden sonra `replay()`; olay akışları kanonik JSON + FNV-1a 64 ile özetlenir.
- Komutlar (cwd `scratchpad/diger/det`, `shared` → bd6491ac `oyun-son/shared`):
  | Komut | RC | Toplam özet | Süre |
  |---|---|---|---|
  | `node det_motor.mjs` | 0 | `d03d75dd00b65e3b` | 7,2 sn |
  | `jsc -m det_motor.mjs` | 0 | `d03d75dd00b65e3b` | 7,6 sn |
  | `TZ=Pacific/Kiritimati LANG=tr_TR.UTF-8 jsc --useJIT=false -m det_motor.mjs` | 0 | `d03d75dd00b65e3b` | 38,8 sn |
  | `gjs -m det_motor.mjs` | 0 | `d03d75dd00b65e3b` | 24,6 sn |
- Her motorda: n=1320, hamle 28.401 (SAV koşusuyla aynı), olay 197.182, A↔B uyuşmazlık 0; 1.320 satırlık kurulum başına özet listeleri bayt bayt aynı (`kanit/det_*.txt`). Arena kurulumları `Math.exp` (meydan-denge), v91 kurulumları `Math.log` yolunu kullanıyor → SAV-06'nın motorlar arası riski bu üç motorda **gerçekleşmedi**.
- Sınır: x86-64 Linux libm. iOS/macOS Safari (Apple libm, ARM), Android WebView ARM ölçülmedi (gerçek cihaz yok). SAV-06 DUSUK/ACIK_RISK olarak kalır ama kapsamı daraldı.

## 4. Ses manifesti — yeniden üretilebilirlik
- Komut (ayrı kopya `scratchpad/diger/sesk` = bd6491ac `oyun-son`, `test`, `masters`, `docs/fable/ses`): `LOG=… bash test/ses/yeniden_uret.sh oyun-son <boş_kaynak> <boş_girdi>` → **RC 1** (`kanit/ses_yeniden_uret.log.gz`).
- Ölçüm aşaması (ffmpeg `ebur128`/true peak, `ses_baglanti.mjs`) tamamlandı: **90 dosyanın LUFS ve TP değerleri depodaki `SES_MANIFEST.json` ile ±0,05 içinde birebir (fark 0)** → ölçüm kısmı yeniden üretilebilir (PASS).
- Kırılma noktası: `ses_manifest.py:331` `kayit_al('muzik_ogg_LICENSE_MANIFEST.json', …)` → `FileNotFoundError …/mogg/LICENSE_MANIFEST.json`. Manifestin `SES_MANIFEST.json` çıktısı yazılmadan durdu (kopyadaki dosyanın sha256'sı değişmedi).
- **Eksik kaynak girdileri** (manifestin `calisma_kopyasi`/`zip_konumlari`/`girdi_ozgun_yol` alanlarından; hepsi `/home/claude/...` yollarına bağlı, depoda ve bu ortamda yok):
  - Çalışma kopyaları `/home/claude/korant_work/ses/{mogg,mm4a,as,npc,npc_neon}/` (`LICENSE_MANIFEST.json`, `MUSIC_QA_REPORT.json`, `NPC_SESLENDIRME_SENARYO_VE_KAYIT_PLANI.json`, `audio/**` — mogg 18, mm4a 18 parça).
  - Teslim zip'leri `/home/claude/korant_src/TUM/GIRDILER/`: `KORANT_V51_TUM_MUZIKLER_OGG_OPUS_18PARCA_V2.zip`, `KORANT_V51_TUM_MUZIKLER_M4A_IOS_18PARCA_V2.zip`, `KORANT_V51_ORTAM_VE_SFX_70PARCA_V2_2.zip`, `KORANT_V51_TURKCE_NPC_36REPLIK_TEMIZ_V2 (1).zip`, `KORANT_V51_NEON_BIRLESIK_TESLIM.zip`, `KORANT_V51_TESLIM_01of04.zip`, `FABLE_ORIJINAL_ACILIS.mp3`.
  - Depoda yalnız lisans kayıtlarının **kopyaları** var (`docs/fable/ses/lisans_kayitlari/`, 7 dosya); zip içi karma karşılaştırması (`teslim_butunlugu`, `zip_ile_ayni`) bunlarla yeniden üretilemez.
- Manifestte kayıtlı ama açık bir tutarsızlık (okuma): `teslim_butunlugu.npc_neon` 4 uyumsuz karma (`npc_elentha_tuccar_veda` ogg, `npc_kragmir_tuccar_karsilama` ogg+m4a, `npc_kragmir_demirci_onay` ogg). Neon birleşik teslimindeki dört NPC dosyası oyundakiyle aynı değil; hangisinin onaylı olduğu belgelenmeli (SES-? ailesi, DUSUK, BILGI).
- Öneri (Fable/Neon): teslim zip'lerini sha256 listesiyle bir arşiv konumuna (depo dışı ama erişilebilir) koy, `yeniden_uret.sh` varsayılan yollarını ortam değişkenine çevir ve girdiler yokken "lisans aşaması atlandı" diye açık ATLANDI çıktısıyla ölçüm kısmını tamamlasın.
- Durum: **BLOCKED** (gerçek engel: girdi arşivleri bu ortamda ve depoda yok).
