# Kontrol durumu — Opus ağır teknik ön denetim (12–13.12.2026)

Ürün `bd6491aca9c1eabffa1282868ceeeb4df7bd1720` (team-b/batu-devam). Geçerlilik koşulu ve SHA ilişkisi: `FABLE_TEKNIK_IS_LISTESI.md` başı. **P8 kabulü değildir.** Durumlar yalnız gerçek koşu ya da açıkça belirtilen okuma ile verildi; koşulmayan hiçbir şey PASS sayılmadı.

## A. Tamamlanan — PASS (gerçek koşu)
| Alan | Kontrol | Kanıt |
|---|---|---|
| Determinizm | 1.320 kurulum, 11 kip, 28.401 hamle; V8 5 süreç/bayrak; **13.12: JavaScriptCore (JIT açık/kapalı, farklı TZ/LANG) ve SpiderMonkey 115 ile birebir** | `savas/`, `ek_kapsam/kanit/det_*.txt` |
| Unity Jint köprüsü | MotorTest bit bit aynı, ArayuzTest 133/133 (Unity kapsam dışı, tarihsel) | `opus_cekirdek/` |
| Sunucu otoritesi | tohum sızıntısı yok, paralel start/finish/abandon tek sonuç, ortak oda çift ilerleme 0 | `savas/` |
| Ekonomi yarışları | pazar, posta, Örs, klan bağışı, günlük ödüller — mem/file/pg, 2 sunucu | `ekonomi/` |
| Ödül yarışları | 22 senaryo × mem+PG, çift ödül 0 | `odul/` |
| Seri/otomatik savaş | sweep/depth.sweep/quick.run sunucuda, paralel ×30 temiz | `seri/` |
| Klan yetki matrisi | 38 işlem × 9 aktör (bellek), **13.12: Hisar/vergi yetkisi Y1–Y7 mem+PG** | `klan_fren/`, `hisar/` |
| Klan yarışları | **13.12: S1–S14 FileStore ve 2 sunuculu PG'de** (yeni FAIL yok) | `hisar/kanit/yaris_*.json` |
| Hisar penceresi | **13.12: P1–P6, P8, P8b, P8+, P9, P11 korunum (mem/file/pg)** | `hisar/` |
| Kristal Nöbeti ortak oda | **13.12: kurulum, kopma K1–K4, çekilme C1–C3, ödül O1–O3 (`nobet.claim` + `coop.done` 8–20 paralel), tekrarlanan/yanlış talepler; gerçek Chromium kopma B1** | `nobet/` |
| Meydan | eşleşme/sınır/savunma/sıra ödülü/dönüm (PG 2 sunucu) | `meydan/` |
| Uzun istemci | **13.12: 33 dk sunucu kipi PG (27 savaş, 816 API, 0 hata, bellek plato) + 16 dk yerel** | `uzun/kanit/uzun/` |
| Ağ kopması | **13.12: 5 sn / 60 sn / 5 dk çevrimdışı, sunucu SIGKILL, savaş ortası 3 sn kesinti — durum tutarlı, çift uygulama yok** | `uzun/kanit/ag/` |
| 429 sonrası açık savaş | **13.12: 1.260 istek / 686 × 429 seli sırasında savaş sürdü, zaferle bitti** | `uzun/kanit/ag/ag.json` s7 |
| kaynak.html | **13.12: index.html ile aynı akış/API sonuçları, JS hatası 0** | `uzun/kanit/kaynak/` |
| Depolanmış XSS | 35 yazım × 20+ ekran; **13.12: Başbuğ fermanı ve ulus postası canlı (gerçek seçim akışı) 16 ekran `__xss=0`** | `istemci/`, `uzun/kanit/ferman/` |
| PG güvenlik alt testi | **13.12: `guvenlik.test.mjs` PG ile 30/30, skip 0** | `ek_kapsam/kanit/guvenlik_pg.tap` |
| Bulanık sağlamlık | 3 × 104.607 dispatch, 0 çökme | `opus_cekirdek/` |
| Bellek | sunucu ~190 bin istek; PG 40 oyuncu × 25 dk 215.081 istek (PGB); istemci döngüleri | `ses_bellek/`, `pg_bellek/` |
| Güvenlik yükü | `guvenlik-yuk.mjs` 50×40, 200×40 | `opus_cekirdek/kanit/` |
| Ses dosyaları | 90/90 ölçüm manifestle eşit; **13.12: ölçüm aşaması yeniden üretildi, fark 0** | `ses_bellek/`, `ek_kapsam/` |
| Regresyon | calistir.sh 58/61, tarayıcı 66/70 (kalanlar FAIL listesinde), PG sunucu testleri skip 0, mutasyon 5/5 | `regresyon/` |

## B. Başarısız — FAIL (bulgu; ayrıntı ve iş eşlemesi `FABLE_TEKNIK_IS_LISTESI.md`)
| Önem | Bulgular | İş |
|---|---|---|
| YUKSEK | OPUS-01/EKO-02/ODL-01/KAY-14/HSR-03 | T01 |
| YUKSEK | KAY-02 | T02 |
| YUKSEK | SAV-01 | T03 |
| YUKSEK | KAY-01 | T04 |
| YUKSEK* | KAY-03, KAY-04 | T05 |
| YUKSEK | MYD-02, MYD-04 | T06 |
| ORTA | HSR-01 | T07 |
| ORTA | OPUS-02/IST-01/IST-03, OPUS-08/ODL-02, **UZN-03** | T09 |
| ORTA | EKO-01 | T10 |
| ORTA | SAV-02, SAV-04, SAV-05 | T03 |
| ORTA | SRI-01, MYD-03, MYD-01, **NBT-02** | T11, T06 |
| ORTA | YTK-01..03 | T12 |
| ORTA | KAY-05 | T14 |
| ORTA | KAY-06..08, **UZN-01** (KAY-07/12 canlı teyit) | T02, T13 |
| ORTA | SAV-03/REG-03, REG-02 | T15 |
| ORTA | REG-01 (REV04 ara durumu) | T19 |
| DUSUK | HSR-02 | T08 |
| DUSUK | **FRN-01**, YTK-04, OPUS-05/BEL-02/YTK-09 | T12 |
| DUSUK | **UZN-02, UZN-04, UZN-05**, KAY-09..13 | T13, T09 |
| DUSUK | SRI-02 | T16 |
| DUSUK | YTK-05..07 | T17 |
| DUSUK | OPUS-03/04, EKO-03, OPUS-09/SAV-06, IST-02 | T18 |
| DUSUK | SES-03..07, SES-09 | T20 |
| DUSUK/BILGI | **NBT-01, NBT-03, SES-11**, HSR-04..06, MYD-05..08, SRI-03, REG-05, IST-05/06, OPUS-06/07, SAV-07 | T20, T21, bilgi |

KRITIK bulgu yok. Ölçülen kapsamda para/eşya çoğaltma, çift ödül, çift harcama yok.

## C. Engellenen — BLOCKED (gerçek engel)
| Kontrol | Engel | İkame / kalan |
|---|---|---|
| `test/ses/yeniden_uret.sh` tam üretim | Girdi zip'leri ve `/home/claude/korant_work/ses` çalışma kopyaları depoda/ortamda yok → RC=1 (`ses_manifest.py:331`) | Ölçüm aşaması yeniden üretildi (PASS); lisans/zip karşılaştırması BLOCKED |
| Resmî JSC/SpiderMonkey indirme (jsvu) | `webkitgtk.org` ve Mozilla sunucusu ağ izninde değil | Ubuntu deposundan JSC 2.52.6 ve SpiderMonkey 115 ile koşuldu (PASS) |
| Apple (iOS/macOS Safari) ve ARM libm determinizmi | Cihaz/motor yok | SAV-06 ACIK_RISK (daraldı) |
| Gerçek mobil cihaz, Safari, Android WebView | Fiziksel cihaz yok (H-7) | — |
| Ses dinleme | İnsan kulağı/kapsam dışı | nihai adayda |

## D. Kısmen yapılan / ölçülmeyen
- NBT-02 yalnız 1 çekilen oyuncuyla ve sahte saatle ölçüldü; tarayıcı kopması yalnız mem deposunda (sunucu tarafı PG'de koşuldu); `bots:true` ile Nöbet/Hisar koşulmadı.
- Hisar: yüzlerce eşzamanlı istekle PG settle/finish (en büyük ölçek 90); gerçek tarayıcıda conflict → terk zinciri (istemci yolu okuma + HTTP benzetimi).
- UZN: 60+ dk ve çoklu sekme; paket kaybı/düşük bant benzetimi; kişisel `mail.send` susturma davranışı; UZN-05 kök satırı.
- Canlı Meydan iki Chromium istemcisi (mimaride oyuncu-oyuncu mesajı yok).

## E. Nihai ürün adayına bırakılan (bu ön denetimde bilerek yapılmadı)
- Grafik, SSIM, görsel puan, grafik katkı oranı (kullanıcı kararı: Astra teslimi olduğu gibi kalır).
- Nihai ses dinleme, oynanış hissi, gerçek Yapıt (iframe) ortamı ve B4 performansı.
- REV04'ten etkilenebilecek yeniden doğrulamalar: REG-01 (paket/stil/ses_denetim), KAY-05 (eşya kimlikleri), SAV-04 istemci yolu (`combat.js`), BEL-03 istemci belleği ve XSS istemci şablonları (`esc()` statik taraması), SW/paketleyici çıktısı (IST-02/06), ses dosyaları değişirse SES-01.
- Nihai SHA'da §4.1 koşulu: `git diff --name-only bd6491ac <nihai> -- oyun-son/shared sunucu test/sunucu test/uyum` boşsa sunucu kanıtları aynen geçerli; değilse değişen dosyaların bulgu/PASS'leri yeniden koşulur.

## F. OPUS2 (13.12) — hedefli ek sınır denetimi (`opus2/RAPOR.md`)
| Kontrol | Durum |
|---|---|
| DS-12 savaş/ödül RNG bağımlılığı | **PASS / öncül çürütüldü** (35 savaş, 854 hamle) |
| Nöbet ücreti paralel tahsil (12×, 2 sunucu) | **PASS** (mem+PG) |
| Nöbet: alınmamış sandık + yeni katılım | **FAIL — NBT-04 ORTA** (mem+PG) |
| Nöbet yeniden katılım sınırları | **FAIL — NBT-05 DUSUK** |
| DS-21 oy/yasak/nüfus bütünlüğü | **PASS** (mem+PG); oy `conflict` %57–60 → T01 senaryosu |
| DS-22 FileStore + ikinci sekme birleşimi | **Öncül çürütüldü** (farklı kipler; T04/T05 korunur) |
| DS-23 çift klan + sezon | Sezon öncülü çürütüldü; klan gücü çift sayımı → T10 senaryosu |
| UZN-05 asılı çağrı | Kök bulundu → **BILGI (tasarım)** |
| Kişisel posta susturma/engel/spam | **FAIL — PST-01 ORTA** (mem+PG) |
| İşlem kurtarma (yeniden gönderim) | **FAIL — KRT-01** (8/14 çift; T02 genişlemesi); `market.buy` ölçülmedi |

## G. OPUS3 (13.12) — kanıt koşucusu güvenilirliği (`opus3/RAPOR.md`)
| Kontrol | Durum |
|---|---|
| Duman bayat JSON + RC (temel sözleşme) | **PASS** (34/34 geliştirici + bağımsız); geç yazan eski süreç **FAIL KSU-04 DUSUK** |
| `bekci.mjs` RC aktarımı | **PASS** (KSU-09 bilgi) |
| Sessiz SKIP (`calistir.sh` 50/51/54/78) | **FAIL KSU-01 ORTA** |
| P8U-001 index-only kapı (yanlış port/eski süreç) | **FAIL KSU-02 ORTA**, RC yutulması **KSU-03 DUSUK** |
| Paket tazeliği: bayat/yanlış SHA/eksik/bozuk manifest | **PASS**; eksik ama tutarlı manifest **FAIL KSU-05 (gizli)**; gerçek kapsam 241/241 PASS |
| P9-D holdout ön kontrolü kapalı hüküm (sentetik) | 12/14 **PASS**; `--taahhut` geçersiz kılma **FAIL KSU-06 ORTA**; git yokken rapor yok **KSU-07 DUSUK** |
| Çağrı dizini bağımlılığı | **FAIL KSU-08 DUSUK** (kapalı yönde) |
| Resmi holdout koşucusu / gizli girdiler | **BLOCKED (görev sınırı)** |

## H. OPUS4 (13.12) — çapraz denetim
| Kontrol | Durum |
|---|---|
| Opus ham log erişimi (GPT 404 bulgusu) | **DÜZELTİLDİ** 2f844583 (243 dosya, manifest 34/34) |
| Çapraz çelişki sicili (Opus/Neon1/Neon2/GPT/Grok/DS2) | **TAMAM** 33 kayıt |
| 106 takip 71–105 bireysel tanım | **BLOCKED** (Git dışı devir ZIP'i); 39–40 faz boşluğu BILGI |
| P7–P10 / F01–F07 kabul matrisi deltası | **TAMAM** 20 kapı (5 uyumlu, 11 delta, 4 karar/blocked/düzeltildi) |
| Köz Sv65 eşik izi | **ÇÖZÜLDÜ (öneri)**: REV04 [1,08;1,30]+1,10 üstün |
| POLICY_CAP 70/100 tanımı | **BLOCKED_KARAR** (Opus katkılı iz; birincil kaynak Git dışı) |
| N2-TEST-01 bağımsız teyit | **FAIL teyit** (RC=0, EKSIK var) |
| Katkı matrisi (Opus) | **TAMAM** 26 dosya; 12 dosyada Opus PASS'i bağımsız değil |
| Yüksek ayarlı Neon, ağır denge, canlı ürün, grafik | **Kapsam dışı / bekleniyor** |
