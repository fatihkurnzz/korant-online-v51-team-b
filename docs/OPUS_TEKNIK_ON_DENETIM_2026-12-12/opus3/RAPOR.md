# OPUS3 — Kanıt koşucusu güvenilirlik denetimi (GK2-02 / DS-20 / P8U-001 / P9-D)

- Görev: `team-b/integration` `docs/B_KOORDINASYON/DS2_GK2_KOORDINASYON_VE_OPUS3_2026-12-13.md` §OPUS3. Başlangıç pinleri doğrulandı: ürün `team-b/batu-devam` = **`bd6491aca9c1eabffa1282868ceeeb4df7bd1720`**, koordinasyon `team-b/integration` = `2cd91ee20a23deb9c8b4acfd77599a2a03455e41`, önceki Opus teslimi `49bba90b`.
- Yöntem: `git archive bd6491ac oyun-son test tools sunucu` (+ holdout aracının okuduğu tek belge `docs/B_KOORDINASYON/B2_OLCUM_TANIMI_NI2.md`) → izole geçici git deposu `scratchpad/opus3/kopya`. Sentetik hata/atlama **yalnız bu kopyada**, her senaryodan sonra git ile geri alındı (son durum: izlenen dosya değişikliği 0). **Koşucu satırları kopyadaki gerçek `test/calistir.sh`'tan `sed` ile alınıp aynı `sonuc()` tanımıyla çalıştırıldı**, kendi yeniden yazımım değil. Ürün/test üretim dosyaları ve koordinasyon dalı değişmedi.
- Kapsam dışı (görev gereği): gizli holdout dosyası, tohum, taahhüt ön-imgesi/içeriği, özel log, resmi holdout koşucusu; GPT'nin canlı P8U kapsamı; tam regresyon, tarayıcı turu, B4, grafik, önceki Opus testleri, DS-12/14/21/22/23, PGB.
- Bağımsızlık: bu oturum `calistir.sh`, `duman_kos.sh`, `bekci.mjs`, `paket_taze.mjs`, `yayin.mjs`, `holdout_on_kontrol*.py` dosyalarını yazmadı; bunlara bağımsız kabul/ret verilir. Opus'un kendi önceki bulguları (REG-02/03, SAV-03) burada yeniden açılmadı, yalnız alias olarak anılır.

## Gerçek kaynak pinleri (bd6491ac blob)
| Dosya | Blob |
|---|---|
| `test/calistir.sh` | `7445fd40a69cd6e27cdf359cdaeadea5494f7d40` |
| `test/tarayici/duman_kos.sh` | `b18db82029dae60feb005498fab0de983d38607d` |
| `test/bekci.mjs` | `bd64e12fffb0955c8bbd2e61c7116ab66261fa4c` |
| `test/statik/paket_taze.mjs` | `658636c51c75e2dbb3c2965c3db9327332e116d2` |
| `tools/paket/yayin.mjs` · `tools/paket/durum.json` | `d17e945b…` · `a11577d5…` |
| `tools/kabul/holdout_on_kontrol.py` · `_test.py` | `a5be8e68…` · `406a0482…` |
| `test/sunucu/savas_otorite.test.mjs` · `test/denge/kabul_test.py` · `test/pve/ortak.mjs` | `3f382853…` · `67826d9d…` · `3a6eac5c…` |

## Özet — yeni gerçek bulgular
| ID | Önem | Durum | Kısa tanım | Kaynak | Alias |
|---|---|---|---|---|---|
| KSU-01 | ORTA | FAIL (sentetik koşu) | **Sessiz SKIP:** koşucunun 4 adımı atlanan testi GECTI sayıyor: satır 50 (`node --test test/pve`), 51 (`kabul_test.py` unittest), 54 (`holdout_on_kontrol_test.py` unittest), 78 (`savas_otorite.test.mjs`); satır 50'de gövdesi hata veren `todo` test de GECTI. Aynı betikteki 84/88/92 adımları `^# skipped 0` denetliyor, bunlar denetlemiyor | `calistir.sh:50,51,54,78` | GK2-02 "SKIP" (öncül doğrulandı); REG `calistir.sh` 5c (REG-03) ayrı, yeniden açılmadı |
| KSU-02 | ORTA | FAIL (sentetik koşu) | **P8U-001 doğrulandı:** tarayıcı adımında kapıda önceden açık süreç varsa yalnız `index.html` bayt paritesi denetleniyor. Eski `sw.js` sunan süreç ve **yayın kümesi yerine ham `oyun-son`'u** sunan süreç kabul edildi (HATA=0); yayın kümesinde olmayan `kaynak.html` ve paketlenmiş `js/a11y.js` 200 döndü → "paket eksik bir şeye başvurursa 404 olur" güvencesi (satır 98) maskeleniyor; sonraki duman JSON'u ölçtüğü ağacı/sunucuyu kaydetmediği için yanlış PASS zinciri oluşur | `calistir.sh:99-101`, `duman_hukum.js` | P8U-001 = DS-20 = GK2-02 "index-only parite"; tek iş |
| KSU-03 | DUSUK | FAIL (sentetik koşu) | **RC yutulması (kapı):** kapıda `index.html`'e 404 veren bir süreç varken koşucu aynı kapıda yeni sunucu açmaya çalışıyor; bağlanamama `>/dev/null 2>&1 &` ile yutuluyor, kapı uyarısı yok, testler o sürece gidiyor (sonraki testler kırmızıya düşer: yanlış PASS değil, yanlış neden). Ayrıca `yayin.mjs kopya` dönüş kodu denetlenmiyor | `calistir.sh:100` | KSU-02 ile aynı düzeltme |
| KSU-04 | DUSUK | FAIL (sentetik yarış) | **Duman taze kanıtı koşuya bağlı değil:** önceki koşudan kalan bir duman süreci yeşil JSON'u geç yazarsa, yeni süreç hiçbir şey yazmadan RC 0 ile bitse bile hüküm GECTI | `duman_kos.sh:11-14`, `duman_hukum.js` | GK2-02 "bayat JSON/RC" — temel sözleşme PASS (aşağıda), bu yalnız kenar durumu |
| KSU-05 | DUSUK (gizli) | FAIL (sentetik) | **Kendini onaylayan manifest:** `durum.json` girdi listesi eksik ama karması tutarlıysa, listede olmayan kaynak değişip paket bayatlasa da paket tazeliği GECTI. Gerçek ağaçta kapsam tam (aşağıda) → bugün tetiklenmiyor | `paket_taze.mjs:15-24`, `tools/paket/ortak.mjs:26-31` | GK2-02 "eksik manifest" |
| KSU-06 | ORTA | FAIL (sentetik koşu, açık araç) | **P9-D fail-open parametresi:** `holdout_on_kontrol.py --taahhut <SHA>` beklenen taahhüdü komut satırından geçersiz kılıyor. Sentetik dosya + onun kendi SHA'sı + doğru manifest ile **holdout kipinde `kosuya_hazir: true`, `holdout_sayilir: true`, RC 0**; rapor beklenenin yerleşik `TAAHHUT` sabitinden farklı olduğunu işaretlemiyor | `holdout_on_kontrol.py:73,520`, `:469-470` | GK2-02 "fail-closed"; gerçek gizli koşu PASS sayılmadı |
| KSU-07 | DUSUK | FAIL (sentetik koşu) | **Rapor yazılmadan çöküş:** git ikili dosyası yokken holdout ön kontrolü Python hatasıyla çıkıyor (RC 1, kapalı yönde) ama sözleşmedeki BILINMIYOR raporu/JSON üretilmiyor; geliştirici testi bunu mock ile (git hata döndürür) sınıyor, ikili yokluğunu değil | `holdout_on_kontrol.py:105-106` | — |
| KSU-08 | DUSUK | FAIL (koşu) | **Çağrı dizinine bağlı sonuç:** `test/pve/*.test.mjs` `yukle('oyun-son')` ile çalışma dizinine göre çözüyor; `calistir.sh` depo kökü dışından çağrılırsa satır 50'de 3 test yanlış KALDI (kapalı yönde) | `test/pve/ortak.mjs:12-14`, `b2_h1_contract.test.mjs:7`, `b2_h1_sources.test.mjs:7`, `b2_koz_sabit.test.mjs:7` | — |
| KSU-09 | BILGI | Ölçüldü | `bekci.mjs` `--cpu 0` iken dışarıdan SIGKILL alan süreci "CPU SINIRI AŞILDI" diye etiketliyor (rc 152; beklenen tanı 128/sinyal). Hüküm yine KALDI | `bekci.mjs:48` (`cpu >= CPU - 1` CPU=0'da hep doğru) | — |

Yeni KRITIK/YUKSEK yok. Koşucuların temel kapalı hüküm davranışı büyük ölçüde doğru (aşağıdaki PASS'ler).

## PASS (gerçek koşu, pozitif kontrol dahil)
| # | Kontrol | Sonuç | Kanıt |
|---|---|---|---|
| S1 | `duman_kos.sh` taze kanıt: eski yeşil JSON + süreç RC7 → KALDI ve eski JSON silindi; çıktı yolu dizin → KALDI; RC0 yazmadan → KALDI; taze geçerli → GECTI. Geliştirici testi `duman_taze_kanit.mjs` bağımsız koşuldu: 34 denetim GECTI, RC 0 | PASS | `kanit/s1/` |
| S2 | Pozitif kontroller: satır 50/54/78'de gerçek başarısız test → KALDI (HATA=1); taban (sentetik yok) 20/20 GECTI | PASS | `kanit/s2/s2_rc_skip.tsv` |
| S2b | `bekci.mjs` RC aktarımı: 0→0, 3→3, askı (durgunluk) → 124 | PASS (KSU-09 bilgi) | `kanit/s2/s2b_bekci.tsv` |
| S3 | `paket_taze.mjs`: taban GECTI; paketlenen kaynak değişti → KALDI; paket elle değişti → KALDI; `durum.json` yok / bozuk / yanlış SHA → KALDI; artık `pk-*` → KALDI | 8/9 PASS (M6b → KSU-05) | `kanit/s3/s3_paket.json` |
| S3b | Gerçek ağaç kapsamı: `kaynak.html` giriş modüllerinin statik+dinamik göreli import kapanışı 241 modül (238 dinamik), **hepsi** `durum.json` girdilerinde (eksik 0) | PASS | `kanit/s3/s3b_kapsam.json` |
| S4 | Kapı pozitif yolları: kapı boşken koşucu kendi yayın sunucusunu açıyor (doğru `sw.js`); kapıda başka uygulama (index farklı) → "Kapı … bu ağacı sunmuyor" KALDI | PASS | `kanit/s4/s4.tsv` |
| S5 | Holdout ön kontrolü kapalı hüküm (sentetik, açık araç): deneme pozitif kontrol RC0 (g,h BILINMIYOR sözleşme gereği); holdout'ta taahhüt/manifest yok → RC1; manifest var taahhüt yok → RC1; taahhüt uyuşmaz → RC1 g=KALDI; manifestte yanlış SHA / eksik girdi / yanlış şema → RC1 h=KALDI; yanlış aday SHA → a=KALDI; kirli ağaç (izlenmeyen dosya, ayrıca 137 `node_modules` dosyası) → a=KALDI; aralık dışı ya da eksik tohum → d=KALDI; deneme kipinde yanlış SHA'lı manifest → h=KALDI RC1; kayıtlı yanmış tohum aralığı → f=KALDI. Her durumda `kosuya_hazir` ↔ RC tutarlı | 12/14 PASS (H4/H14 → KSU-06, H10 → KSU-07) | `kanit/s5/` |

## Senaryo ayrıntıları ve tekrar
### S2 — KSU-01 sessiz SKIP (ve KSU-08)
- Tekrar: `bash betik/s2_rc_skip.sh <kopya_kök> <kanıt_dizini>` → RC 0 (`kanit/s2/s2_stdout.txt`). Betik her senaryoda kopyaya tek sentetik test ekler (`{ skip }`, `{ todo }` + hata, `@unittest.skip`, gerçek hata), gerçek satırı çalıştırır, dosyayı geri yükler.
- Sonuç (`kanit/s2/s2_rc_skip.tsv`):
  | Senaryo | Satır | Beklenen | Gerçek | Ham |
  |---|---|---|---|---|
  | A0 taban | 50 | GECTI | GECTI | tests 20 pass 20 skipped 0 |
  | A1 +1 atlanan | 50 | KALDI | **GECTI** | skipped 1 |
  | A2 +1 başarısız | 50 | KALDI | KALDI | fail 1 |
  | A3 +1 `todo` (gövde hata) | 50 | KALDI | **GECTI** | fail 0 (todo sayılmaz) |
  | B1 +1 atlanan | 78 | KALDI | **GECTI** | tests 5 pass 4 skipped 1 |
  | B2 +1 başarısız | 78 | KALDI | KALDI | fail 1 |
  | C1 +1 atlanan | 54 | KALDI | **GECTI** | OK (skipped=1) |
  | C2 +1 başarısız | 54 | KALDI | KALDI | FAILED (failures=1) |
  | D1 +1 atlanan | 51 | KALDI | **GECTI** | OK (skipped=1) |
- Bugünkü ağaçta bu dosyalarda atlanan test yok (kaynak taraması) → açık gizli; ama koşucu bir atlamayı "GECTI" olarak taşır.
- Öneri: satır 50 ve 78'e `grep -q '^# skipped 0'` ve `^# todo 0`; Python adımlarında `unittest` çıktısında `skipped=` görülürse KALDI (ya da `python3 -m unittest` yerine özel koşucu ile `skipped` sayısı denetimi).
- KSU-08 kanıtı: `cd /tmp && node --test <kopya>/test/pve/*.test.mjs` → RC 1, `Cannot find module '/tmp/oyun-son/shared/bots.js'` (`kanit/pve_baska_cwd.txt`). Öneri: `yukle(resolve(HERE, '../../oyun-son'))`.

### S4 — KSU-02 / KSU-03 (P8U-001)
- Tekrar: `bash betik/s4_p8u001.sh <kopya_kök> <kanıt_dizini>` → RC 0 (`kanit/s4/s4_stdout.txt`). Kapı 18765; eski süreç `python3 -m http.server` ile; satır 100-101 `eval`; tarayıcı testleri koşulmadı. Eski ağaçtaki dosya sabit bağ koparılarak değiştirildi (kopya etkilenmedi).
  | Senaryo | Beklenen | Gerçek |
  |---|---|---|
  | K0 kapı boş | kendi sunucusu, doğru `sw.js` | PASS (sha `09eefabede0e` = kaynak) |
  | K1 index aynı, `sw.js` eski | KALDI | **kabul (HATA=0)**, sunulan `sw.js` sha `c1542a69290f` ≠ `09eefabede0e` |
  | K2 ham `oyun-son` sunuluyor | KALDI | **kabul (HATA=0)**; `kaynak.html` 200, `js/a11y.js` 200 (yayın kümesinde 0/2) |
  | K3 başka uygulama | KALDI | KALDI |
  | K4 index 404 veren süreç | açık KALDI | **kabul**; yeni sunucu bağlanamadı (sessiz), kapıdan sonra index 404 |
- Öneri (tek iş): kapıda süreç varsa reddet ya da her zaman kendi geçici kapısını aç; kabul edilecekse yayın listesinin (`yayin.mjs liste`) tamamının bayt paritesini denetle (en az bir yayın dışı dosyanın 404 olduğunu da); `yayin.mjs` ve sunucu başlatma RC'sini denetle; duman JSON'una ölçülen kapı + `index.html`/paket karması yazıp hükümde karşılaştır.

### S1 — KSU-04
- Tekrar: `bash betik/s1_duman.sh <kopya_kök> <kanıt_dizini>` (RC 0; `kanit/s1/s1_duman.tsv`). N4: arka planda 1 sn sonra yeşil JSON yazan "eski süreç", yeni sahte süreç 2 sn bekleyip RC0 ile yazmadan çıkıyor → **GECTI**. N3 (günlük yazılamaz) root kullanıcıda `chmod` etkisiz olduğundan **geçersiz** sayıldı.
- Öneri: koşu başına rastgele kimlik (`DUMAN_NONCE`) duman sürecine verilsin, JSON'a yazılsın, `duman_hukum.js` eşleşmesini istesin; ya da çıktı geçici adla yazılıp yalnız RC0'dan sonra yerine taşınsın.

### S3 — KSU-05
- Tekrar: `node betik/s3_paket.mjs <kopya_kök> kanit/s3/s3_paket.json` (RC 0) ve `node betik/s3b_kapsam.mjs <kopya_kök> kanit/s3/s3b_kapsam.json` (RC 0).
- M6a/M6b: `js/a11y.js` girdi listesinden çıkarılıp `kaynakKarmasi` tutarlı yeniden hesaplandı → GECTI (beklenen); ardından `a11y.js` değiştirildi → **GECTI** (beklenen KALDI).
- Öneri: `paket_taze.mjs` kaynak giriş modüllerinin import kapanışını (S3b yöntemi ya da esbuild metafile) yeniden hesaplayıp `durum.json` girdilerinin bunu kapsadığını denetlesin.

### S5 — KSU-06 / KSU-07 (P9-D, yalnız açık sözleşme + sentetik model)
- Tekrar: `bash betik/s5_holdout.sh <kopya_kök> <kanıt_dizini>` → RC 0 (`kanit/s5/s5.tsv`, senaryo başına `H*.json`). Tohumlar sentetik (r28 2900000001, r29 3000000001, H1 3201000001+2e6·i, Köz 3601000001; kayıtla çakışmayan); manifest `b2_girdi_esitligi.py uret` ile kopyadan üretildi (depo dışında); taahhüt dosyası 64 rastgele bayt.
- KSU-06 (H4/H14): `--taahhut $(sha256 sentetik)` → g=GECTI, `kosuya_hazir=true`, `holdout_sayilir=true`, RC 0; `g_taahhut.ayrinti.beklenen` = sentetik SHA, yerleşik `TAAHHUT` (`ba30599b…`) ile farkı raporda işaretlenmiyor. Resmi koşucunun `--taahhut` geçirip geçirmediği gizli/özel kapsamda olduğundan **ölçülmedi**; risk açık araç düzeyinde kanıtlandı.
  - Öneri: holdout kipinde `--taahhut` varsayılandan farklıysa `holdout_sayilir=false` ve g=BILINMIYOR (ya da parametreyi yalnız `--deneme` ile kabul et); raporda `taahhut_kaynagi: yerlesik|cli` alanı.
- KSU-07 (H10): `PATH` yalnız `python3`/`env` içerirken araç `FileNotFoundError` izleme yığınıyla RC 1 verdi, `--rapor` JSON'u yazılmadı. Öneri: `git()` `FileNotFoundError`/`OSError`'ı yakalayıp a=BILINMIYOR raporlasın.
- Sınır: gerçek holdout ortamı, gerçek taahhüt dosyası ve resmi koşucu **BLOCKED (görev gereği erişilmedi)**; açık araçla sentetik model arasında fark yok (aynı kod koşuldu), ancak resmi koşucunun parametreleri bilinmiyor.

## F07 kabul senaryoları (Fable düzeltmesinden sonra koşulacak; ürün düzeltme emri değildir)
| Risk | Kabul senaryosu |
|---|---|
| KSU-01 | `s2_rc_skip.sh`: A1, A3, B1, C1, D1 → KALDI; pozitif kontroller değişmeden KALDI; taban GECTI |
| KSU-02/03 | `s4_p8u001.sh`: K1, K2, K4 → KALDI (ya da koşucu kapıdaki süreci reddedip kendi kapısını açar ve doğru `sw.js`'i sunar); K0/K3 değişmez |
| KSU-04 | `s1_duman.sh` N4 → KALDI; P0 GECTI |
| KSU-05 | `s3_paket.mjs` M6b → KALDI; M0–M7 değişmez; S3b eksik 0 |
| KSU-06 | `s5_holdout.sh` H4/H14 → RC1, `holdout_sayilir=false`; H0 deneme RC0 değişmez |
| KSU-07 | `s5_holdout.sh` H10 → RC1 **ve** rapor JSON'u a=BILINMIYOR ile yazılmış |
| KSU-08 | `cd /tmp && bash <kök>/test/calistir.sh` satır 50 taban GECTI |

## Komut + RC
| Komut (cwd `scratchpad/opus3`) | RC | Kanıt |
|---|---|---|
| `git archive bd6491ac oyun-son test tools sunucu \| tar -x -C kopya` + belge alt kümesi; `git init/commit` | 0 | – |
| `bash betik/s1_duman.sh kopya kanit/s1` | 0 | `kanit/s1/s1_duman.tsv` |
| `(cd kopya && node … test/birim/duman_taze_kanit.mjs oyun-son)` | 0 | `kanit/s1/gelistirici_duman_taze_kanit.log` |
| `bash betik/s2_rc_skip.sh kopya kanit/s2` (ilk koşu cwd hatası ve eksik belge yüzünden taban kırmızıydı; düzeltilip yeniden koşuldu, ilk koşu sonuçları kullanılmadı) | 0 | `kanit/s2/` |
| `bash betik/s2b_bekci.sh kopya kanit/s2/s2b_bekci.tsv` | 0 | `kanit/s2/s2b_bekci.tsv` |
| `cd /tmp && node --test kopya/test/pve/*.test.mjs` | 1 | `kanit/pve_baska_cwd.txt` |
| `node betik/s3_paket.mjs kopya kanit/s3/s3_paket.json` (ilk deneme betik yol hatasıyla RC1, düzeltildi) | 0 | `kanit/s3/` |
| `node betik/s3b_kapsam.mjs kopya kanit/s3/s3b_kapsam.json` | 0 | `kanit/s3/s3b_kapsam.json` |
| `bash betik/s4_p8u001.sh kopya kanit/s4` | 0 | `kanit/s4/` |
| `bash betik/s5_holdout.sh kopya kanit/s5` | 0 | `kanit/s5/` |

## Bilerek yapılmayan / BLOCKED
- Resmi holdout koşucusu, gerçek taahhüt, gizli tohumlar: **BLOCKED (görev sınırı)**.
- `calistir.sh tarayici` tam koşusu ve gerçek Playwright duman turu yanlış kapıda: koşulmadı (tarayıcı adımı kapsam dışı; kapı kabulü sentetik kanıtlandı).
- 5c canlı replay sessiz atlaması: REG-03/SAV-03 (T15) olarak kayıtlı; yeniden açılmadı.
- Katkı matrisi: bu oturum koşucuları yazmadı; KSU bulguları bağımsız. Opus'un önceki denge katkıları (team-b/opus-balance) bu kapsamla kesişmiyor.
