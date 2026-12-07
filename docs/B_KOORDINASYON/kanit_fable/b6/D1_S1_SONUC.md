# D-1 / S1 — Sv65 baskını kontrollü hayatta kalma baskısı: SONUÇ (07.12.2026, geliştirici ölçümü)

**Hüküm: FAIL (kapı AÇIK).** Ön kayıttaki (`D1_S1_ON_KAYIT.md`) S1 aday merdiveninin (kademeli öfke, E ∈ {50, 44, 38}) hiçbiri
tarama ölçütlerini geçmedi: K1 (Sv65 +7/+5 GA ⊂ [1,15; 1,30]) her adayda KALDI. Seçim kuralı gereği doğrulama koşusu yapılmadı ve
**ürün kaynağına S1 değişikliği uygulanmadı** (`oyun-son/shared/**` bu iş için değişmedi). Bu sonuç bağımsız kabul değildir;
gizli holdout kullanılmadı.

## 1. Ne yapıldı
1. Ön kayıt sonuçtan önce yazıldı (mevcut davranış koddan, ölçütler, tohumlar, aday merdiveni, seçim kuralı).
2. Ölçüm aracı: `tools/kabul/d1/s1_olc.mjs` (koz_olc ile aynı tohum karması ve satırlar + olay akışından ölüm turu, en büyük tek boss
   vuruşu/azami can, tam candan tek vuruş, öfke), `tools/kabul/d1/ofke_onyukle.mjs` (öfkeyi YALNIZ ölçüm sürecinde
   `MODES.baskin.build` sarmalayarak ekler; ürün kaynağına yazmaz), `tools/kabul/d1/s1_ozet.py` (K1/K2/K4; K1 yöntemi
   `test/pve/b2_koz_ozet.gear`, K2 `b2_h1_gates.exact_role_budget`), `tools/kabul/d1/h1_s1.py` (K3: H1 açık provasının ekonomi
   anlık görüntülerinde baskının yeniden koşulması).
3. Bütünlük:
   - (a) N=8 alt kümede (576 satır) sarmalayıcının E=0 çıktısı, değişmemiş `d91d79e` ağacındaki `koz_olc.mjs` ile ortak bütün
     alanlarda eşit.
   - (b) Tarama başlangıçta ürün kaynağına geçici `BASKIN.enrageTurn` tesisatıyla koşuldu. Tesisat `git checkout --` ile geri
     alındıktan sonra sarmalayıcıyla yeniden üretildi:
     - E=0 ve E=44 N=8 alt kümesi 576/576 satır tarama satırlarıyla aynı;
     - E=44 eşit bütçe dosyası (3.072 satır) **bayt eşit**.
     Tarama sonuçları bu nedenle kaynak değişikliği olmadan geçerli.
   - (c) `test/birim/d1_s1_olcum.mjs` 4/4.
4. Tohumlar (ön kayıt §4): gear `OFF=561000001` N=64/hücre (4.608 savaş/aday), bootstrap `561000002` (4.000); zayıf kip
   `OFF=563000001` (q0,3; Sv15/30/50/65 × 8 uzmanlık × 32 = 1.024 savaş/aday); eşit bütçe aracın sabit tohumları (3.072 savaş/aday).
   Ham: `d1_s1/tarama/` (E{0,50,44,38}_{gear,zayif,esit}.jsonl.gz), özet `d1_s1/tarama/ozet_k124.json`.

## 2. Önce / sonra (tarama seti; E=0 = mevcut ürün davranışı)
| Ölçüt | Eşik | E=0 (taban) | E=50 | E=44 | E=38 |
|---|---|---|---|---|---|
| K1 Sv30 +7/+5 [%95 GA] | ⊂[1,15;1,30] | 1,1663 [1,1574; 1,1752] ✓ | 1,1693 [1,1604; 1,1782] ✓ | 1,1710 [1,1620; 1,1799] ✓ | 1,1701 [1,1616; 1,1787] ✓ |
| K1 Sv50 | ⊂[1,15;1,30] | 1,1609 [1,1504; 1,1716] ✓ | 1,1594 [1,1490; 1,1697] ✗ | 1,1616 [1,1516; 1,1718] ✓ | 1,1683 [1,1587; 1,1780] ✓ |
| K1 Sv65 | ⊂[1,15;1,30] | **1,1088 [1,1000; 1,1175] ✗** | **1,1094 [1,1007; 1,1181] ✗** | **1,1145 [1,1059; 1,1233] ✗** | **1,1169 [1,1082; 1,1255] ✗** |
| K2 eşit bütçe uzmanlık oranı (genel / en kötü seviye-katman) | ≤1,50 | 1,176 / 1,496 ✓ | 1,178 / 1,497 ✓ | 1,191 / 1,490 ✓ | 1,194 / 1,407 ✓ |
| K2 gear dosyası rol oranı | ≤1,50 | 1,093 ✓ | 1,095 ✓ | 1,098 ✓ | 1,140 ✓ |
| K3 H1 Kapı 1 (N=8 ön ek) | GA ⊂[0,285;0,315] | 0,3004 [0,2976; 0,3032] ✓ | 0,2990 [0,2963; 0,3017] ✓ | 0,2955 [0,2930; 0,2981] ✓ | 0,2894 [0,2870; 0,2919] ✓ |
| K4a Sv65 Nadir+5 ölüm oranı | ≥ taban + 5 puan | %0,0 | %7,4 ✓ | %36,7 ✓ | %42,4 ✓ |
| K4b Nadir+7 ölüm oranı ≤ %50 (Sv30/50/65) | her seviye | %12,5 / %23,6 / %0 ✓ | %17,4 / %24,6 / %2,7 ✓ | %48,0 / %25,6 / %22,9 ✓ | **%59,4** / **%55,7** / %40,6 ✗ |
| K4c tam candan tek vuruş / en büyük tek vuruş ÷ azami can | 0 / <1 | 0 / 0,286 ✓ | 0 / 0,741 ✓ | 0 / 0,877 ✓ | 0 / **1,106** ✗ |
| K4d zayıf oyuncu: öfke öncesi ölüm ve geçerli katılım | ≤ taban+1 puan / ≥ taban−2 puan | — | ✓ (aynı) / %100 ✓ | ✓ / %100 ✓ | ✓ / %100 ✓ |
| **Tarama** | hepsi | — | **KALDI** (K1) | **KALDI** (K1) | **KALDI** (K1, K4b, K4c) |

Ek gözlemler (bilgi):
- Ortalama Köz payı (mKöz/savaş) Sv65: Std+4 / Nadir+5 / Nadir+7 = 4,81 / 7,28 / 8,07 (taban) → 4,64 / 7,06 / 7,89 (E=38).
  Öfke ölümleri savaşın son turlarına düştüğü için (Sv65 Nadir+5/+7 ortalama tur 60 → 57,6–58,2) kaybedilen hasar küçük;
  yorum (ayrıca ölçülmedi): +5 ile +7 arasındaki dayanıklılık farkı ölüm zamanını yalnız birkaç boss turu kaydırıyor → oran 1,109 →
  en çok 1,117.
- Sv65 uzmanlık başına +7/+5 (taban → E=44 → E=38): agu 1,043 → 1,072 → 1,090; otaci 1,078 → 1,082 → 1,091; bozan 1,059 → 1,059 →
  1,059; yaran 1,106 → 1,106 → 1,106; alaz 1,186 → 1,210 → 1,208. Baskı yönü doğru (savunma ağırlıklı agu'da artış) ama büyüklüğü
  kapıyı kapatmaya yetmiyor.
- Zayıf oyuncular (q0,3) öfke olmadan da baskında ölüyor: ölüm oranı Sv15/30/50/65 %86 / %73 / %63 / %60 (taban; ortalama ölüm turu
  35–39). Bu mevcut davranıştır; Köz geçerli katılımı %100 korunur. E=38'de Sv15–50 zayıf oyuncu ölümü %100.

## 3. K3 — H1 Kapı 1 etkisi
Yöntem: İŞ 1 geliştirme provasının (`h1_n64/`, 1.024 yörünge, açık tohum) ekonomi anlık görüntülerinde baskın aynı tohum
şemasıyla, ilk N=8 savaş/gün (N=64 dizisinin ön eki) ile yeniden koşuldu. Komut:
`python3 tools/kabul/d1/h1_s1.py <kosu> <cikti> --n 8 [--enrage E] --jobs 2`. Ekonomi baskına girmez, bu yüzden anlık görüntüler
S1'den bağımsızdır (H1 koşucusunda da aynı ayrım geçerli). Kanıt `d1_s1/h1/E{E}_ozet.json`, `E{E}_baskin.tar.gz`, `E{E}.log`; birleşik özet `d1_s1/tarama/ozet_tum.json`
(K1/K2/K4 alanları `ozet_k124.json` ile aynı).

| E | Kapı 1 ortalama | %95 GA (16 blok, t15) | Bant [0,285; 0,315] | Not |
|---|---|---|---|---|
| 0 (taban) | 0,30039 | [0,29761; 0,30317] | ✓ | ön ek denetimi: 0/18.432 gün uyuşmaz; N=64 prova 0,30036 [0,29761; 0,30311] |
| 50 | 0,29901 | [0,29630; 0,30171] | ✓ | |
| 44 | 0,29554 | [0,29298; 0,29810] | ✓ | |
| 38 | 0,28944 | [0,28701; 0,29187] | ✓ (alt sınır banda 0,002 yakın) | |

K3 tarama düzeyinde (N=8) tüm adaylarda geçti. Öfke arttıkça ödeme düşüyor (E=38'de −0,011). N=64 doğrulaması seçim kuralı
gereği yapılmadı. Sonuç: K3 S1'i engellemiyor; FAIL sebebi K1 (ve E=38'de K4b/K4c).

## 4. Ön kayıt dışı KEŞİF (seçim/kabul kanıtı DEĞİL; yalnız Opus isteğinin kapsamını belirlemek için)
Tarama FAIL olduktan sonra, "başka bir kontrollü baskı türü kapıyı kapatabilir mi?" sorusu scratch kopyada (ürün ve Opus dosyaları
DEĞİŞMEDİ) yeni keşif tohumuyla (`OFF=565000001`, N=32/hücre, bootstrap `565000002` ×2000) incelendi. Bu tohumlar da açık/yanmış.
| Varyant | Sv30 | Sv50 | Sv65 [%95 GA] | Sv65 ölüm Std+4 / N+5 / N+7 | Sv65 N+7 pay (mKöz) |
|---|---|---|---|---|---|
| taban | 1,1685 | 1,1597 | 1,1116 [1,101; 1,122] | %45 / 0 / 0 | 8,07 |
| öfke E=10, eğim 0,03 (motor değişikliği) | 1,1729 | 1,1516 | 1,1153 [1,104; 1,126] | %51 / %11 / %4 | 8,09 |
| öfke E=2, eğim 0,05 (motor) | 1,1823 | 1,1458 | 1,1288 [1,117; 1,141] | %62 / %36 / %23 | 8,01 |
| öfke E=20, eğim 0,1 (motor) | 1,1743 | 1,1524 | 1,1288 [1,117; 1,140] | %61 / %36 / %24 | 8,03 |
| öfke E=30, eğim 0,25 (motor) | 1,1719 | 1,1561 | 1,1219 [1,110; 1,134] | %63 / %38 / %36 | 7,91 |
| öfke E=2, eğim 0,1 (motor) | 1,1885 | 1,1634 | 1,1260 [1,114; 1,138] | %65 / %45 / %38 | 7,69 |
| öfke E=2, eğim 0,2, tavan 10 (motor) | 1,2127 | 1,1696 | 1,1391 [1,126; 1,152] | %72 / %51 / %41 | 7,50 |
| dönemsel ağır vuruş 2,5× / 6 tur (veri: yetenek + kurulum) | 1,1726 | 1,1752 | 1,1108 [1,100; 1,123] | %50 / %9 / %2 | 8,38 |
| dönemsel ağır vuruş 4× / 6 tur | 1,1792 | 1,1664 | 1,1274 [1,115; 1,140] | %56 / %28 / %13 | 8,34 |
| dönemsel ağır vuruş 3× / 8 tur | 1,1571 | 1,1633 | 1,1102 [1,098; 1,123] | %50 / %8 / %2 | 8,22 |
| dönemsel ağır vuruş 6× / 10 tur | 1,1633 | 1,1573 | 1,1251 [1,112; 1,138] | %56 / %26 / %15 | 8,11 |
Ham satırlar, sürücüler ve scratch fark: `d1_s1/kesif/` (`scratch_fark.diff`: yalnız scratch kopyadaki `battle.js` öfke
eğimi/tavanı küresel parametre ve `skills.js` keşif yeteneği; depo dosyalarına uygulanmadı). Pay = Sv65 Nadir+7 ortalama
mKöz/savaş; aynı keşif setinde Sv30 Std+4 ölüm/pay tabanda %60 / 4,51, en sert varyantta %100 / 3,38.
Sonuç: incelenen hiçbir kontrollü baskı Sv65 GA alt sınırını 1,15'e taşımadı (en çok 1,126; o noktada Nadir+7 oyuncuların %41'i,
Sv30 Std+4 oyuncuların %100'ü ölüyor — "karşılanabilir" değil). Ön kayıttaki "önlenebilir dönemsel ağır vuruşun motor değişikliği
gerektirdiği" varsayımı yanlıştı: mob YZ uzun bekleme süreli saldırıyı önceliklendirdiği için veri düzeyinde (yeni yetenek +
`baskin.build`) kurulabiliyor; keşifte de kapıyı kapatmadı. Herhangi bir varyantın ürüne alınması YENİ ön kayıt + yeni tohumla
doğrulama gerektirir; bu oturumda yapılmadı.

## 5. Ölçütlerin durumu
- GEÇMEDİ: K1 Sv65 (tüm adaylar); K4b/K4c (E=38).
- Taramada geçen ama kabul sayılmayan: K1 Sv30/50 (E=44, 38; E=50'de Sv50 alt sınır 1,149 ✗), K2, K4a, K4d.
- ÖLÇÜLMEDİ / AÇIK: doğrulama seti (kural gereği koşulmadı), XP/65/180/365 defter ve baraj, gerçek PostgreSQL tam regresyon, PvE/boss/
  grup tam regresyonu (ürün değişmediği için S1 kaynaklı regresyon yok), bağımsız kabul.
- Regresyon (ürün değişmedi; araç/test eklemeleri için): `test/uyum/replay_kayit` 1024/1024 (motor 93); birim `d1_s1_olcum` 4/4,
  `katki` 36/0, `ls93_olay` 11, `cekilme_yenilgi` 7/0, `arti_tavani` 5, `kitsecici` 6; `node --test test/pve/*.test.mjs` 13/13;
  `statik/importlar` 276 modül 0 hata; `test/denge/kabul_test.py` 8 OK.

## 6. R28/R29 (Opus) açık bağımlılığı
Ölçümler `d91d79e` ürün motoru v93 ve mevcut ürün kit sürümüyle yapıldı. Opus'un R28/R29/Ö1/Ö2/D-2 teslimi `battle.js` hasar/öfke/YZ
yolunu ya da `bots.js`/`kitsecici.js` üzerinden fikstür oyuncusunun kurulumunu değiştirirse K1–K4 birleşik adayda yeniden ölçülmelidir
(`OPUS_ARAYUZ_ISTEKLERI.md` OA-1). Ön kayıtlı öfke merdiveni ve keşifteki tek mekanizmalar Sv65 kapısını kapatmadı. Kapının
kapanması S2–S5 (RED) olmadan yeni, birleşik bir mekanik tasarım ve yeni ön kayıt gerektirir. B2/B6-Ara bu kalem yüzünden PASS
ilan edilemez.

## 7. Yönetim notu sonrası durum (07.12.2026, ölçümler bittikten sonra alındı)
Yönetim notu: GPT+Neon teslimine göre 2.400 savaşlık statik saldırı çarpanı teşhisi BAŞARISIZ; statik çarpan taraması kör
tekrarlanmayacak; S1 kontrollü mekanik çözüm olarak AÇIK; ortak motor gerekiyorsa SHA'lı Opus isteği.
- Bu nottan sonra hiçbir yeni S1 taraması koşulmadı. Bitmiş ölçümler tekrar edilmedi. Yalnız önceden planlı K3 (§3) tamamlandı.
- §4'teki "dönemsel ağır vuruş" keşfi bir saldırı çarpanı içeriyor (statik değil, dönemsel). Not ile uyum için bu aile de
  körlemesine genişletilmeyecek.
- Motor gerektiren tek incelenmiş mekanizma, parametreli öfke kancası, `OPUS_ARAYUZ_ISTEKLERI.md` **OA-2** olarak kaydedildi:
  dosya/satır, SHA, gerekçe, beklenen davranış, hedefli test. Durum: kayıtlı, uygulama onayı YOK. Tek başına yeterli değil;
  ancak yeni ön kayıtlı birleşik bir tasarım seçilirse "UYGULA"ya çekilir.
- GPT+Neon REV02 içeriği (`GPT_NEON_TEKNIK_ALIM_MAKBUZU.md`: BLOCKED) bu oturumda görülmedi. Oradaki teşhis ayrıntıları
  doğrulanmadı.
- D-1/S1: AÇIK (FAIL; mekanik çözüm aranacak). R28/R29 teslimi sonrası K1–K4 birleşik adayda yenilenir.
