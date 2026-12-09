# Korant V51 — R28/R29 REV04 teknik destek: Opus devir sonucu (08.12.2026)

**Genel durum: `FAIL` (geliştirici doğrulaması). R28 PASS, R29 FAIL.**
Bu bir geliştirici ölçümüdür. B2 kabulü, bağımsız holdout ya da ürün kararı değildir. Sonuç Neon+GPT REV04 teslimi (ZIP SHA-256 `72d2172c…` yükleme; iç manifest 24/24 OK) üzerine kuruludur ve o teslimde tamamlanan işler tekrarlanmamıştır.

Çalışma izole dalda, `claude/opus-55-developer-prep-5qkdws` üzerinde yapıldı (taban `8587ca9b8fdca18cd4c2532e3b0ee041406cebf0`). Batu'nun `team-b/batu-devam` dalına, integration'a ve main'e yazılmadı. `oyun-son/` dal başında `8587ca9b` ile birebirdir.

## 1. Yetki bütçesi (REV04 §2)

| Hak | Kullanılan | Ne için |
|---|---|---|
| Hedefli geliştirme turu (en fazla 2) | **2/2** | H1: NT40 yeni seçici tanısı. H2: kit v3 düzeltme sınaması (A/B). |
| Tam geliştirici doğrulaması (en fazla 2) | **1/2** | T1 = FAIL. İkinci hak bilinçli olarak kullanılmadı (§5). |

- Gizli holdout kullanılmadı.
- Tohumların tamamı `<900M` açık geliştirici tohumudur.
- Ön kayıt koşudan önce yapıldı (`TOHUM_ON_KAYIT.json`; 379 bilinen aralıkla 0 çakışma).
- Ölçüm defteri: `OLCUM_DEFTERI.json`.

## 2. REV04 teslimi doğrulaması

- ZIP manifesti 24/24 OK. 162 tarihsel ham gzip, `HAM_SHA256SUMS` ile doğrulandı. Tek "FAILED" satırı manifestin kendi boş kaydıdır ve zararsızdır.
- `rev04_araclar.patch` tam `8587ca9b` checkout'unda 12/12 dosya için `git apply --check` ve `git apply` geçti. REV04'ün açık bıraktığı "tam git apply onayı" böylece verildi.
- `oyun-son/` değişikliği 0'dır.
- KS1 ve R29 v2 JSON tanımları integration blob'larıyla birebir aynı (`9a3398ee…`, `8dfa1582…`).
- Ön kontroller tam depoda 10/10 RC=0 (`kanit/onkontrol/`):
  - seçici 7/7
  - guard 5/5 (düzeltme sonrası 6/6)
  - holdout 19/19
  - fren 3/3
  - kit 6/6
  - ls93 11/11
  - **kabul_test 24/24, tam N200 sınır testleri dahil (382 sn)**
  - replay 1024 kayıt, 0 hata
  - girdi üretimi 133 dosya
  - girdi v2 15/15
- Dal başında son tekrar: `kanit/son_kontrol/`.

## 3. Bulunan ve düzeltilen araç hatası

`test/denge/kabul.py summarize()` R29 seviyelerine `pismanlik` ve `kararlilik` alanlarını `**(… generator …)` ile ekliyordu. Bu yüzden her R29 özeti `TypeError` ile çöküyordu ve tam koşu da sonunda çökecekti. Hata pilot L59'da yakalandı, düzeltildi (`f7f25ea`) ve gerileme testi eklendi (`rev04_guard_test.py`: eski kodda hata, yeni kodda geçer). Pilotlar yeni dizinde yeniden koşuldu (L59/L37 RC=0). Hız: R28 ≈165, R29 ≈184 savaş/sn/çekirdek.

## 4. Ölçümler

### 4.1 Tarihsel tanı (yeni KS1 özetleyici, eski ham veri; REV04 PASS değildir)

| Veri | KS1 sonucu |
|---|---|
| R28 660M | 0 ihlal |
| R29 650M (eski NT10 seçim) | 3 ihlal |
| R29 670M (eski NT10 seçim) | 20 ihlal; çoğu `standard4` [20,80] duvarı, Sv57/59 yaran–bozan ≈%99 |

Ayrıntı: `kanit/tarihsel/`.

### 4.2 H1 — NT40 yeni seçici tanısı (R29 548002000, NT40, N40)

- Seviyeler: tarihsel olarak sorunlu Sv36/39/45/52/57/59.
- Sonuç: **seviye düzeyinde KS1 ihlali 0**. Eski seçimdeki uç eşleşmeler kalktı. Kod değişikliği yapılmadı.

### 4.3 T1 — tam geliştirici doğrulaması 1/2

- Aday: `8587ca9b` oyun-son (`KIT_URUN=1`) + REV04 araçları.
- Commit `a871dd0`, girdi hash'i `8bf55329…`, manifest `ca734609…`.
- Kapsam: 54 seviye, N200, NT40.
- Tohumlar: R28 301000000, R29 548000000.
- Süre: 10:23–14:15 UTC; protokol başına 2.419.200 savaş; RC ve ham doğrulama 108/108.

| | R28 | R29 |
|---|---|---|
| Durum | **PASS** | **FAIL** |
| Eşleşme birincil dışı (≤30) | 1/3024 | 6/3024 |
| Eşleşme [20,80] mutlak dışı (0) | 0 | **4** |
| Uzmanlık tekil birincil dışı (≤8) | 1/432 | 3/432 |
| Uzmanlık mutlak dışı (0) | 0 | **2** |
| Ardışık ihlal / makro | 0 / 0 (8/8 makro bantta) | 0 / 0 (8/8) |
| Beraberlik azami (≤15) | %0,27 | %0,67 |
| İlk hamle (her seviye [45,55]) | 47,86–51,62 | 47,02–53,15 |

R29'un 6 ihlali (tümü mutlak duvar):

| Seviye | İhlal | Değer |
|---|---|---|
| Sv17 | otaci–alaz `standard4` | 80,9 |
| Sv34 | boran | 42,1 (alt sınır 43, SE 1,47) |
| Sv43 | agu–nisanci | 80,75 |
| Sv64 | sur–boran | 81,75 |
| Sv65 | nisanci | 41,9 |
| Sv65 | otaci–alaz `standard4` | **0,5** |

### 4.4 Kök neden ve H2

- **Kanıtlı kusur (rahip ölü yuva, REV04 §3).** `KIT_URUN=1` (v1) puanlayıcısı şifaya büyüklüğünden bağımsız sabit puan veriyor. Bu yüzden otaci kontrol (`alt`) kiti **Sv54–65'te 5 düz şifa ve 0 saldırı** içeriyor; şifaların 2'si azami canın %2'si altında. Statik tarama 5184 kurulumdan yalnız bunları buldu (`rahip_kit_tarama.jsonl`). Kurulum hasar veremiyor, bu da sert karşı-üstünlük üretiyor (Sv65 alaz'a karşı %0,5).
- **H2.** En dar düzeltme olan kit v3 izole kopyada sınandı. v3, v1 ile birebir aynıdır; tek fark, saldırısız rahip kontrol kitinde en düşük etkin şifanın yerine en iyi açık saldırının girmesidir. Yalnız 72/5184 kurulumu değiştirir.
  - A/B aynı tohumlarla yapıldı: R29 548003000, R28 301003000, Sv54–65, NT40, N40.
  - Seviye ihlali: **v1 2, v3 11**.
  - v3 otaci'yi Sv54–60'ta hem R28'de hem R29'da **+8 ile +21 puan** güçlendirip mutlak üst duvarın (51) üstüne çıkarıyor.
  - Bu, Ö2 kaydıyla (`kanit_fable2/o2/O2_OLCUM.md`) tutarlı: fren/uzmanlık tablosu v1 kitine kalibre edilmiş durumda, kit tek başına değiştirilemez.
  - **v3 reddedildi.** Ürün kaynağı T1 adayına geri alındı (`1ce3359`; girdi hash'i T1 ile aynı). Yama `kit_v3_REDDEDILDI.patch` olarak arşivlendi.
- **Diğer ihlaller.**
  - Boran Sv34–39 çukuru R28'de de görülüyor (46,6/45,8/47,2/46,8). `MEYDAN_UZMAN.S` boran katsayısı bu bantta −0,33…−0,58 ile en sert değerinde. Bu kod kusuru değil, kalibrasyon sonucudur.
  - Sv17/43/64 eşleşmeleri ve Sv65 nisanci duvarın 0,75–1,9 puan ötesinde, yaklaşık 1 SE düzeyinde.

## 5. İkinci tam doğrulamanın kullanılmama gerekçesi

REV04 ikinci tam doğrulamayı yalnız "kabulü etkileyen belgeli gerçek kaynak/girdi düzeltmesiyle yeni aday" için tanır.

- Kanıtlı tek kusurun dar düzeltmesi ölçümde kabulü kötüleştirdi (2 → 11).
- Kalan ihlaller ancak tablo yeniden kalibrasyonuyla giderilebilir. REV04 bunu kusur kanıtı olmadan yasaklıyor ve "eski KUR/z turu tekrarlanmaz" hükmü de geçerli.
- Bu koşullarda T2, bilinerek başarısız olacak bir adaya harcanmış olurdu ve tek-aday/tek-ölçüm disiplinini zayıflatırdı.

Hak (1/2) entegratörün birleşik adayı için açık bırakıldı. PASS sağlanamadı; şartlı kabul yok.

## 6. Entegrasyon notları (Batu tek ürün entegratörü — yalnız bilgi)

- Batu `30b462a`/`0dd79b1` ile bu aday arasındaki tek etkin ürün farkı `KIT_URUN` değeridir: Batu'da 2, burada 1 (07.12 Ö2 kararı). `meydan-denge.js` içindeki norm/z2 kodu tabloda `norm` alanı olmadığından etkisizdir; davranış birebir aynıdır. **T1 sonuçları yalnız `KIT_URUN=1` için geçerlidir.**
- Araç değişiklikleri: REV04 yaması + `kabul.py` düzeltmesi + guard testi + `TOHUM_KAYDI.json` iki kayıt. Ürün kaynağı değişikliği yok.
- Etkin girdi listesi (`b2_girdi_esitligi.py`) REV04 yamasındaki hâliyle bırakıldı. GPT Köz yardımcıları ve koordinatörün v2 yaması birleşimde eklenir.
- Holdout için gerçek koşucu pinleri, muhafız kapsamı ve NT40 taahhüt sürümü hâlâ açık (`BLOCKED`). Muhafız işidir.
- Ortak tohum alanı dar: tam R29 koşusuna uygun tek temiz pencere 547,8–548,4M idi (diğer kayıtlar muhafazakâr 7M genişlikle hesaplandı). Kalan ayrık alt aralıklar ön kayıtta duruyor (548001000 tam #2 için ayrıldı, koşulmadı).

## 7. Dosyalar

Hepsi `docs/B_KOORDINASYON/rev04_r2829/` altında:

- `DEFTER_GECMIS.md`, `OLCUM_DEFTERI.json`, `TOHUM_ON_KAYIT.json`
- `kanit/`: `onkontrol`, `pilot`, `tarihsel`, `hedefli1`, `T1` (108 ham gz + proof + `HAM_SHA256SUMS` + log), `hedefli2/{v1,v3}` + `AB_karsilastirma.txt`, `son_kontrol`
- Araçlar: `tohum_cakisma.py`, `analiz.py`, `kit_probe.mjs`, `v3_kapsam.mjs` (yalnız v3 kopyasında çalışır), `karsilastir.py`, `s_satir.mjs`
- `kit_v3_REDDEDILDI.patch`

## 8. Ek yetki dönemi (08.12.2026 akşam) — bkz. `ek/00_DEVIR.md`
Aday A3 (yerel katsayı yaması, `KIT_URUN=1` korunur): H3/H4 hedefli turlarında R28 0 ve R29 0 ihlal (dokunulan seviyeler). T2 başlatıldı,
59/108 kayıt noktasında devir için durduruldu; **sonuç yok**, aynı tohumlarla devam edilecek. Bu bölüm §1–7'deki T1 kaydını değiştirmez.

## 9. T2 sonucu (09.12.2026, devralan entegratör Claude Opus 5.5 — `team-b/batu-devam`)
- **Durum: FAIL.** R28 **PASS** (0 ihlal; eşleşme 3024/3024 birincil içi, uzmanlık 431/432, mutlak 0). R29 **FAIL** — 3 mutlak duvar ihlali: Sv35 `yaran-nisanci/standard4` 80,125; Sv60 `yaran-bozan/standard4` 92,75; Sv60 `yaran-nisanci/standard4` 95,25 (eşleşme birincil dışı 4/3024, mutlak 3; uzmanlık mutlak 0, makro 0).
- Devam yöntemi `ek/00_DEVIR.md` §2 ile birebir: `78323f9` ağacı, `geri_yukle.sh` (59 kayıt noktası doğrulandı), aynı tohumlar (301001000 / 548001000), aynı aday kimliği. Konteyner yeniden başlaması nedeniyle bir kez daha kayıt noktasından sürdürüldü (92 nokta doğrulandı; yarım kalan nokta belirlenimci olarak yeniden koşuldu). Kısmi sonuçlara bakılmadı; durdurma/devam kararları sonuca göre verilmedi.
- Defter: `rev04-T2-A3-78323f9` → `FAIL`, `resumable:false`. Hak kullanımı: hedefli 2/2, tam **2/2**. Aynı aday yeniden ölçülmez; şartlı kabul yok.
- **Teşhis (yalnız bilgi, düzeltme değil):** Sv35 ve Sv60, A3 yamasının dokunmadığı seviyelerdir. Sv60'ta T1→T2 NT40 minimax profil seçimi değişti (standard4: yaran alt→default, nişancı alt→offense, bozan default→offense); ihlal bu seçim kararsızlığıyla birlikte ortaya çıktı. T1'in 6 ihlalinin seviyeleri (17/34/43/64/65) T2'de temiz.
- Kanıt: `kanit/T2/` (108 ham gz + 108 proof, `HAM_SHA256SUMS`, `stderr_loglari.tar.xz`, `manifest.json`, `sonuc.json`, `analiz.json`, `kosu.log`).

## 10. Ek2 dönemi ve T3 (09.12.2026, Fable)
- Aday A4 (37 seviye; d/z/x/y yerel katsayılar). H5: 74/74 RC=0, dokunulan seviyelerde R28 0 / R29 0 mutlak ihlal.
- **T3 (tam, 54 seviye, N=200, tohum R29 548008000 / R28 301008000): FAIL — R29 PASS (ihlal 0), R28 FAIL (1 ihlal: Sv36 `ilk_hamle_skor` 55,009, bant [45; 55]).**
- Tarihsel karar: yeni tur yok; kapı açık raporlanmıştı. Güncel kullanıcı kararı §11'de. Ayrıntı ve kanıt: `ek2/ON_KAYIT.md` §5–7, `ek2/H5/`, `ek2/T3/`, `ek2/OLCUM_DEFTERI_EK2.json`.

## 11. Son kullanıcı kararı (09.12.2026)
**09.12.2026 — BAĞLAYICI SON KULLANICI KARARI:** R28 geliştirme kapısı **KAPALI — KULLANICI_KABUL_ISTISNASI**. T3 Sv36 ilk hamle skoru 55,009; üst sınır 55; sapma 0,009 puan. Ham ölçüm FAIL ve 1 ihlal olarak aynen korunur; PASS'a çevrilmez. Bu tekil istisna için yeni kalibrasyon/tur yok. R29 T3 PASS (0 ihlal) korunur. Bu karar önceki 'kapı açık' ifadelerine üstün gelir; bağımsız kabul ve gizli holdout ayrı kalır. Dördüncü P8 denetçisi Grok 4.7 Uzman'dır (Grok Build değil); geçmiş katkılar beyan edilir. Fable mevcut dalından diğer gerçek açıkları tamamlar; Bronz XP hedefi 36±1 gün, mevcut 37,31; Hızlı Av/Keşif onaylı kurallarına göre, ses manifesti, canlı Yapıt ve dağıtım performansı, NI-3/K3/K4a/K4d ve mevcut HUD/başkent teslimi dahil. Muhafız işi Fable'a verilmez; yeni kapsam/harcama/kamusal yayın yok. Ara onay yok; nihai aday, geçerli kanıtlar ve özel Yapıt teslimi gerekir.
