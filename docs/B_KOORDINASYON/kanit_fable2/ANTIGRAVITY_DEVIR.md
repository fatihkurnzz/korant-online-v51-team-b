# B2 iş bölümü (07.12.2026) — Opus: R29/R28 kalibrasyonu + mekanik · Antigravity: H1 açık prova + geliştirici regresyonu

Kullanıcı talimatı (07.12): Opus R29 dördüncü kalibrasyonuna, R28/R29 dengesine ve kalan mekanik geliştirmelerine odaklanır;
**H1 1.024 açık prova ve geliştirici regresyon yükü Antigravity'ye** geçer. Başlamış koşular kesilmez; aynı test iki ekipte tekrarlanmaz.
Bu kayıt geliştirici kaydıdır; bağımsız kabul değildir. Gizli holdout kullanılmadı/başlatılmadı.

## 1. Geçerli aday durumu — YOK (R29 Tur 4 BAŞARISIZ, 07.12 ~12:00 UTC)
- Opus'tan yeni B2 birleşik adayı ÇIKMADI: T4_6 R29 650M'de düştü (`kalibrasyon/tur4/OKU.md`); ürün tablosu `cd799760…` değişmedi.
- Dal ürün `shared/` = v93 + kit v2 + `cd799760…` → R28 660M sert 107 → bu ağaç B2 birleşik adayı DEĞİL. T2 (R28 0/0) R29'u kapatmıyor.
- Bu nedenle **kesin aday SHA bildirilemiyor**. R28/R29 kapısı D-2'de AÇIK, Batu'ya devredildi (kök neden + önerilen mekanik çözüm).
- H1 ölçümünün ekonomisi Meydan tablolarından bağımsızdır (yalnız soloPvp), ama etkin girdi kümesi `oyun-son/shared/**` olduğundan
  kabul adayı değişirse manifest değişir. Antigravity H1 açık provayı şimdi koşarsa bu yalnız altyapı provası niteliğindedir; aday
  oluştuğunda (D-2 kapanınca) yenilenmesi gerekir. Karar Antigravity/Batu'da.

## 2. Opus'ta SÜREN koşular (kesilmeyecek)
| Koşu | Durum (07.12 ~10:00 UTC) | Checkpoint | Komut (kaldığı yerden; tamamlanmış seviye atlanır) |
|---|---|---|---|
| (BİTTİ) Tur 4 tam matris, T2 kökü, `OLCUM=1 NT=25 N=1`, OFF 760M, 54 seviye | 54/54 TAMAM (10:27); T2 V×V sert hücre 446 | `kalibrasyon/tur4/checkpoint/m760/` (L*.json.gz, `HAM_SHA256SUMS`, açık hâl `JSON_SHA256SUMS`) | `python3 tools/denge/b2_tarama.py <P>/m760 --tur r29 --seviye 12-65 --off 760000000 --n 1 --nt 25 --jobs 4 --varyant t2=TABLO=<T2.js>` (önce checkpoint'i `<P>/m760/r29_t2/` altına gunzip) |
| Tur 4 artımlı z turları (matris bitince kendiliğinden) | BİTTİ: 7 tur, V×V sert 446→317 (`kalibrasyon/tur4/z/`) | `<P>/z/tur<k>/bitti.json`, `turlar.json` | `python3 tools/denge/b2_z_turlari.py <P>/z --t0 <T2.js> --m0 <P>/m760/r29_t2 --off 760000000 --tur 8 --jobs 4` |
| R29 650M T4_6 (riskli seviyeler önce) | DURDURULDU: ilk dalgada kesin ihlal (4 seviye ham `kalibrasyon/tur4/ham_r29_650M/`); 670M, R28 KOŞULMADI | `<P>/r29_650`, `<P>/r29_670`, `<P>/r28_660` | `python3 tools/denge/b2_tarama.py <dizin> --tur r29 --seviye 12-65 --off 650000000 --nt 10 --jobs 4 --varyant "t4=TABLO=<T4.js>"` (670M aynı; R28: `--tur r28 --off 660000000`) |

Geliştirici tohumları: 760M (Tur 4 inceltme, yeni) · 650M/670M (R29 doğrulama) · 660M (R28). Tümü açık geliştirici tohumu (300M–899M);
`TOHUM_KAYDI.json`'a Tur 4 bitince işlenecek.

## 3. Etkin girdi karmaları (SHA-256)
| Girdi | SHA-256 |
|---|---|
| T2 tablosu (Tur 4 girdisi; `kalibrasyon/tur4/T2_girdi_meydan-denge.js` = `tur2/T2_meydan-denge.js`) | `132f3b748763efa8f5976e6bc65abe5dc53aead11a70c937abe84049cf978634` |
| Ürün tablosu (dal başı, değişmedi) `oyun-son/shared/meydan-denge.js` | `cd799760d36d942e6036e9ca7b9afa7717662b8e9d86d05b5eb8a78c36f7e2f0` |
| R29 dondurulmuş koşucu `tools/denge/meydan_kalibre.mjs` | `82376710304b41f850f753e051790976afcbaf40e01656cba8a57349fcb648bb` |
| R28 dondurulmuş koşucu `test/denge/r28_actual.mjs` | `56b1a7375da24f0d8bd3917068d9eea8ba4e8c33c2ede9551f0bb82bde8cfa16` |
| `tools/denge/hucre_olc.mjs` (= meydan_kalibre + yalnız HUCRE bloğu; blok çıkarılınca `82376710…` doğrulandı) | `433eceb7cd9e29b34325614a1984063c4f9c7db05c759ed9dde0a002f767e2bb` |
| `docs/B_KOORDINASYON_ROL/opus/arac/cift_fren2.py` (değiştirilmedi; cap 0,2, HI 0,70, LO 0,30, DELTA 0,06) | `f804cbca2f14b6eecedffdc26fe4f3ef826d57417bf8c3f42e4ea47ffea6c000` |
| `docs/B_KOORDINASYON_ROL/opus/arac/artimli.py` (değiştirilmedi) | `50a5de6449b42f7e590d1665135d548a54fa1111a722606f1f84047bd08690d3` |
| H1 `tools/kabul/h1/tanim.json` | `b3f512c423456dd250759f56233606efd15ab7d22b2df89d419e70d1906e4fa3` |
| H1 `h1_kos.py` / `h1_dogrula.py` / `ortak.py` | `fb2d93ce…ab4dc` / `540e1ce2…bebf` / `6771ca3e…f969` |

## 4. Antigravity'ye devredilen (TEKRARLANMAMASI gerekenler dahil)
**Zaten yapılmış — aday değişmeden yeniden koşulmasın:**
- H1 negatif paket **72/72** ve sentetik pozitif kabul **10/10** (döngüsel bağımlılık yok, kesinti+devam, F1–F5) @ `4224458`:
  `h1/negatif_sonuc_4224458.json` (`22522047…9381`), `h1/sentetik_sonuc_4224458.json` (`c61c93aa…1cbd`), `h1/sentetik_bilimsel_sha256_4224458.json`.
  `4224458` → aday arasında H1 araçları (`tools/kabul/h1/**`) değişmezse bu sonuçlar geçerli kalır; yalnız aday üzerinde açık prova + doğrulayıcı gerekir.
- Taban regresyonu @ `57b04f1` RC=0 (`taban_regresyon/`); O-x regresyonu @ `28a2692` (calistir.sh 43 GEÇTİ; paket tazeliği bayat beklenen; replay 1024/1024).

**Antigravity yapacak (aday SHA bildirildikten sonra):**
1. H1 1.024 açık prova (yeni mimari), temiz ayrı çalışma ağacında, aday = HEAD:
   ```
   python3 tools/kabul/h1/manifest_yap.py --kip acik_prova --snapshot-savas 64 > <ağaç dışı>/aday_manifest.json
   python3 tools/kabul/h1/girdi_yap.py --manifest <…>/aday_manifest.json --tohumlar <açık tohum dosyası: TOHUM_KAYDI.json h1 açık prova> > <…>/paket.json
   python3 tools/kabul/h1/h1_kos.py <çıktı> --kip acik_prova --manifest <…>/aday_manifest.json --girdi <…>/paket.json --jobs 4   # kesintide aynı komut
   python3 tools/kabul/h1/h1_dogrula.py <çıktı> --kaynak <aday ağacı> --iddia acik_prova --cikti <çıktı>/analiz.json
   ```
   `snapshot_savas` resmî değeri seçilmez (64 yalnız prova değeri). Gizli holdout başlatılmaz.
2. Aday üzerinde `NODE_PATH=<esbuild 0.28.2, acorn 8.18.0, acorn-walk 8.3.5> node tools/paket/paketle.mjs` (Opus aday commit'inde yapacak; Antigravity yalnız `paket_taze` doğrular),
   `bash test/calistir.sh` gerçek PostgreSQL 16 ile (`atlanan.txt` boş, RC=0), 1.024 replay, B2 geliştirici kabul kontrolleri (`tools/kabul/b2_girdi_esitligi.py`).
3. Opus bunları **koşmayacak** (tekrar yok). Opus aday commit'inde yalnız R28/R29 kanıtını ve tablonun T2'den yalnız `z` ile ayrıştığı denetimini verir.

## 5. Opus'ta kalan
R29 Tur 4 (yukarıda), sonuç D-2'ye; başarılıysa aday commit + kesin SHA; başarısızsa ürün değişmez, D-2 AÇIK. Sv65 D-1: kural içi çözüm
yok (`sv65/D1_KURAL_ICI_ARAMA.md`), seçenekler uygulanmadı. O-7/O-8/O-9/O-11 korunur; O-5/O-6/O-10'a dokunulmaz.
