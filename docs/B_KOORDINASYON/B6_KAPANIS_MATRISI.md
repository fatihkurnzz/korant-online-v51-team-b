# B6 — Kapanış matrisi (Fable, V5-FABLE)

Tarih: 05.12.2026 · Dal: `claude/korant-online-v51-delivery-ix3sco` · Aday SHA: `oyun kodu `75d5f7c` (kaynak özeti `52c2a884af4d…`); araç/kanıt/belge commit'leri sonrasında, bkz. `kanit_fable/b6/TESLIM.json``

**Hüküm: anahtar teslim iddiası YOK.** Aşağıda zorunlu kapılardan B2 (R28/R29, Köz Sv65, bağımsız holdout) ve B3 (108 ekran ≥85 puanlaması)
kapanmamıştır. Bu belge, oynanabilir özel ara sürümü ve her kapının kanıtlı gerçek durumunu kaydeder; kanıtlanmamış hiçbir sonuç başarılı gösterilmez.

| Faz | Kapı | Durum | Kanıt / not |
|---|---|---|---|
| B0–B1 | — | KAPALI | Yeniden açılmadı, yeniden koşulmadı |
| B2 | Opus + Codex birleşimi, NI-3, paket tazeliği, H1 birim uyarlaması | TAMAM (geliştirici doğrulaması) | `FABLE_DURUM.md` |
| B2 | R28 `0/1/1`, R29 `650M 5/7/1` · `670M 30/17/2` | **AÇIK** | Özgün `0/0` kapısı karşılanmıyor; ürün kuralı değiştirilmedi |
| B2 | Köz Sv65 Nadir +7/+5 `[1,15; 1,30]` | **AÇIK — ölçüm tanımı kararı** | `kanit_fable/b2_koz_sv65/`; dondurulmuş fikstürle üst sınır 1,145 |
| B2 | Bağımsız holdout (R28/R29, 16×64) | **BLOCKED** | Gizli tohumlar geliştirme oturumunda yok (kural gereği); Fable testi holdout sayılmaz |
| B3 | V13 kit + V14 efekt altyapısı, pencere ailesi, Savaş Sonucu, diyalog, Örs, Premium, girdi | UYGULANDI (iki halk) | `css/p35-v13.css`, `js/p35-v13.js`, `js/p35-fx.js`, `js/fx.js` |
| B3 | 108/108 ekran `≥85/100` (RUBRIK) puanlaması | **AÇIK — yapılmadı** | 70 ekran × 2 halk gözle tarandı; rubrik puanı üretilmedi. Destan, Kader Çarkı, yetenek ağacı düzeni P35 referansından ayrışıyor |
| B3 | 511 yayın dosya sınırı | TAMAM | yayın 491; Yapıt 506 |
| B3 | `orient.js` ilk dokunma | ÇÖZÜLDÜ | `tools/p35/dokunma_test.js` 4/4 |
| B3 | `bt.victory` kuyruğu | İNCELENDİ — kusur sayılmadı | 0,35 sn bilinçli fade-out (B1-02) |
| B3 | Dar Elentha Örs (667×375) | KONTROL EDİLDİ — kusur yeniden üretilemedi | V13 düğme/ok sonrası çekim; rubrik puanı yok |
| B3 | Gravity bulguları (fxOynat yönelim, V13 başlatma, dört kapatma bayrağı) | ÇÖZÜLDÜ | `tools/p35/fx_yon_test.js`, `tools/p35/bayrak_test.js` (paketlenmiş oyun) |
| B3 | Savaş Sonucu 3+ ganimet kırpılması | ÇÖZÜLDÜ | `css/p35-v13.css` §13; 880×406 ve 667×375 |
| B3 | Eksik mikrovarlıklar, tooltip | AÇIK | — |
| B4 | 667×375, 4× CPU, 1,6 Mbit/750 kbit/150 ms, 3 soğuk/3 sıcak medyan | **GEÇTİ (ilk etkileşimli ekran)** | brotli: soğuk 4,82 sn / sıcak 3,59 sn; sıkıştırmasız: soğuk 9,59 sn / sıcak 3,66 sn (`kanit_fable/b4/`, SHA `98bb2df`). Tarayıcı emülasyonudur |
| B4 | Başkente kadar soğuk süre | ŞERH | brotli 23,3 sn, sıkıştırmasız 40,5 sn (en hızlı kullanıcı; 3,25 MB / 200 kB/sn bant sınırı). Sıcak 5,9 sn |
| B4 | İşlev regresyonu | **RC=0** (`75d5f7c`, gerçek PG, 0 atlama) | `bash test/calistir.sh` |
| B5 | Yapıt derlemesi + statik doğrulama (manifest, parti, CSP, yeniden üretim) | **GEÇTİ** (manifest `eaa7b163…`, 506/511 dosya, yeniden üretim aynı) | `docs/fable/kanit/yapit/dogrulama_statik.json` |
| B5 | `sandbox_test.js` iki halk × üç boyut + depo kapalı | **GEÇTİ 7/7** (konsol/JS/CSP/ağ hatası 0) | `docs/fable/kanit/yapit/dogrulama_tarayici.json` |
| B5 | `b0_rota_guncel.js` iki halk rota (kayıt/yeniden yükleme) | **GEÇTİ 2/2** (açılış→oluşturma→başkent→çanta→Örs→savaş→kayıt→yeniden yükleme) | `kanit_fable/b5/` |
| B5 | H-4 uzantı uyarlaması (.m4a→.mp4, .bin→.wasm) | ÇÖZÜLDÜ | `tools/yapit/uret.mjs` 5b; ilk yayın 439/505 ile eksik kalmıştı, düzeltildi. Kimlik dosyasında commit `75d5f7c+değişik` yazar (derleme anında araç değişikliği commit'sizdi; oyun kaynağı özeti aynı) |
| B5 | Özel Yapıt (yalnız sahibine görünür) | **YAYINDA (özel, yalnız sahibi)** — 505 dosya, sunucu SHA-256'ları yerel derlemeyle aynı; güncel sürüm `1796469843-de94` (temiz `cb5b8f1`). Canlı Yapıt claude.ai üzerinde elle OYNANMADI; doğrulama sandbox benzetimiyledir | Kamuya açılmadı |
| B6 | Final SHA, kaynak, Git bundle, SHA manifesti | ÜRETİLDİ (ara sürüm; anahtar teslim değil) | `kanit_fable/b6/` |
| B6 | H-7 fiziksel Android / iOS-Safari | KAPSAM DIŞI | Kullanıcı kararı |

## Performans şerhi
Ölçümler Chromium CDP emülasyonudur; gerçek telefon ölçümü değildir (H-7 kapsam dışı). Kapı ölçütü olarak `docs/fable/PERFORMANS.md`'deki
"ilk etkileşimli ekran" kullanıldı. Yapıt barındırmasının sıkıştırma davranışı bu oturumda ölçülemedi; sıkıştırmasız en kötü durumda da soğuk medyan 10 sn altındadır (pay 0,4 sn).

## Lisans şerhi
V13/V14 görsel ve efekt varlıkları proje için üretilmiş teslimlerdir (kaynak: kullanıcının sağladığı P35/V13/V14 paketleri); üçüncü taraf lisanslı yeni varlık
eklenmedi. Mevcut CC BY 3.0 simge yazarları oyundaki "Emeği Geçenler" ekranında korunur. three.js MIT. Yeni bağımlılık yok.

## Değişmeyenler
Fren tavanı `cap 0,2`, `ww=0`, 45 aktör hamlesi, NI-2(a) `0c24d83`, `H1=0,30`, fiyat/Örs/kaynak kuralları, 42 sahne, karakterler, eşya ikonları, sesler,
açılış müziği, armalar ve yeşil Kragmir değiştirilmedi. Kamuya yayın, harcama, A/B birleşimi yapılmadı. `team-b/integration` dalına birleştirme yapılmadı.

## Bilinen kusurlar (açık)
- Destan, Kader Çarkı, yetenek ağacı yerleşimi P35 referansındaki ana-ayrıntı düzenine taşınmadı.
- N1: `tools/yapit/dogrula.mjs` tavanı kaldırıldı (çözüldü); `tools/kabul/uret.mjs:34-35` tavanları duruyor.
- Yapıt bağlantısı: https://claude.ai/artifact/U4A3LiBZJ67aEJzw9UHTf5 (yalnız sahibine açık).

## 05.12 güncellemesi (nihai teknik öneriler sonrası)
- Güncel aday: oyun kodu `cb5b8f1` (kaynak özeti `c21e2dc809c9…`), tam regresyon RC=0, Yapıt manifesti `2ef749f5…`, tarayıcı 7/7, rota 2/2.
- B2 kapıları için tek karar kaydı: `B2_KARAR_KAYDI.md` (Sv65 ölçüm tanımı, R28/R29, holdout). R29 NT=10/25 kararlılık çalışması bu oturumda YAPILMADI.
- B4 başkente kadar soğuk süre: incelendi; `three` 14 modülden durağan içe aktarılıyor (tembel yükleme paket yeniden bölmesi ister), açılış müziği ilk
  dokunuşta akışla başlar (korunan davranış), açılış görseli kullanıcı kararıyla değişmez. Bant sınırı (3,25 MB / 200 kB/sn ≈ 16 sn) alt sınırdır; iyileştirme yapılmadı.
- Teslim arşivi: Drive bağlayıcısının 10 MB yükleme sınırı nedeniyle ZIP/bundle aktarılamadı (engel `B2_KARAR_KAYDI.md` sonunda).
- Canlı Yapıt bağlantısı bu oturumdan açılamaz (kimlik doğrulamalı claude.ai); canlı doğrulama YAPILMADI, sandbox benzetimi canlı doğrulama yerine geçmez.
