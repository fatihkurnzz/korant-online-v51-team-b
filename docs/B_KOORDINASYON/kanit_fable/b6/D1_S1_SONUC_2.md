# D-1 / S1 — İKİNCİ DENEME: SONUÇ (07.12.2026, geliştirici ölçümü)

**Hüküm: FAIL — D-1 AÇIK kalır.** Ön kayıttaki (`D1_S1_ON_KAYIT_2.md`) iki aday (C1 Kül Yarası, C2 Aşınan Can) tarama ölçütlerini
geçmedi; ikisinde de K1 Sv65 GA alt sınırı ≤ 1,099. Seçim kuralı gereği K3 ve N=256 doğrulama koşulmadı, ürün kaynağına S1 değişikliği
uygulanmadı (`oyun-son/shared/**` değişmedi; `battle.js` SHA-256 `fd4b680d…` = OA-2 tabanı). OA-2 "UYGULA"ya çevrilmedi. Sonuç görüldükten
sonra parametre değiştirilip yeni deneme yapılmadı. Bağımsız kabul değildir; gizli tohum kullanılmadı.

## 1. Koşu kaydı
| Alan | Değer |
|---|---|
| Amaç | D-1/S1 ikinci deneme tarama (ön kayıt §3.1) |
| Ürün kaynağı | `team-b/batu-devam @ b5c45d71bebe4aeaff382ff91bee2755c787d060`, motor v93; `battle.js` `fd4b680d8d159e4f96b6f23c650fe2009565b1244e72c6527ebca65bbc4b43e9`, `skills.js` `1781c612…caec2`, `modes.js` `b39a0999…c95c8` |
| Aday kök | scratch kopya (`/tmp/.../b2t2/kok/oyun-son`, ürün `shared/` + `b2_tur2/s1/scratch_fark_tur2.diff`); bayraklar `b2_tur2/s1/arac/s1m_onyukle.mjs` |
| Bütünlük | scratch kök aday kapalı (S1M=taban) ↔ ürün: N=8 alt küme 576/576 satır **bayt eşit** (`b2_tur2/s1/btn/`); mekanizma denetimi (`teshis/mekanizma_denetimi.txt`): C1 boss yetenekleri `x_*_ky`, 29 Çürüme uygulaması; C2 azami can 4.672 → 3.861; taban değişmez |
| Tohumlar (açık, yanmış) | gear `OFF=567000001` N=64/hücre (4.608 savaş/aday), bootstrap `567000002` ×4000; zayıf `OFF=568000001` q0,3 N=32 (1.024/aday); eşit bütçe aracın sabit tohumları (3.072/aday) |
| Komut | `bash b2_tur2/s1/kos_tarama.sh` (3 paralel süreç: taban, C1, C2); özet `python3 b2_tur2/s1/arac/s1b_ozet.py --dizin <tarama> --etiket taban,C1,C2 --bootstrap 567000002 --cikti ozet_tarama.json` |
| RC | 9/9 koşu rc=0 (`tarama/*.log`), toplam 26.112 savaş; özet rc=0 |
| Ham | `b2_tur2/s1/tarama/{taban,C1,C2}_{gear,zayif,esit}.jsonl.gz`, `ozet_tarama.json`, `SHA256SUMS` |

## 2. Sonuçlar (tarama; taban = mevcut ürün, aynı tohum)
| Ölçüt | Eşik | taban | C1 Kül Yarası | C2 Aşınan Can |
|---|---|---|---|---|
| K1 Sv30 +7/+5 [%95 GA] | ⊂[1,15;1,30] | 1,1616 [1,1529; 1,1705] ✓ | 1,1743 [1,1658; 1,1833] ✓ | 1,1620 [1,1534; 1,1710] ✓ |
| K1 Sv50 | ⊂[1,15;1,30] | 1,1687 [1,1594; 1,1787] ✓ | 1,1784 [1,1691; 1,1880] ✓ | 1,1770 [1,1670; 1,1872] ✓ |
| K1 Sv65 | ⊂[1,15;1,30] | **1,1007 [1,0921; 1,1089] ✗** | **1,1077 [1,0982; 1,1168] ✗** | **1,0996 [1,0910; 1,1078] ✗** |
| K2 eşit bütçe genel / en kötü seviye-katman / gear rol | ≤1,50 | 1,176 / 1,496 / 1,094 ✓ | 1,270 / **1,611** / 1,217 ✗ | 1,166 / **1,524** / 1,090 ✗ |
| K3 H1 Kapı 1 | ⊂[0,285;0,315] | (önceki taban 0,3004 [0,2976; 0,3032]) | koşulmadı (kural) | koşulmadı (kural) |
| K4a Sv65 Nadir+5 ölüm ≥ taban+5 puan | | %0,0 | %23,2 ✓ | **%0,4 ✗** |
| K4b Nadir+7 ölüm ≤ %50 (Sv30/50/65) | | %12,5 / %23,0 / %0 | %25,6 / %24,6 / %13,5 ✓ | %12,5 / %24,0 / %0 ✓ |
| K4c tam candan tek vuruş / en büyük vuruş ÷ can | 0 / <1 | 0 / 0,32 | 0 / 0,32 ✓ | 0 / 0,41 ✓ |
| K4d zayıf: geçerli ≥ taban−2 puan ve pay ≥ 0,90×taban (Sv15/30/50/65) | | — | geçerli %100 ✓; pay 0,910/0,915/**0,889**/0,917 ✗ | %100 ✓; 0,966/0,973/0,975/0,969 ✓ |
| **Tarama** | hepsi | — | **KALDI** (K1, K2, K4d) | **KALDI** (K1, K2, K4a) |

Bilgi: Sv65 uzmanlık başına +7/+5 (taban → C1 → C2): agu 1,044 → 1,054 → 1,044; bozan 1,056 → 1,053 → 1,041; otaci 1,069 → 1,065 →
1,081; yaran 1,079 → 1,079 → 1,079; nisanci 1,114 → 1,125 → 1,115; boran 1,104 → 1,112 → 1,102; sur 1,157 → 1,146 → 1,158; alaz
1,171 → 1,232 → 1,166. Zayıf oyuncu ölümü (Sv15/30/50/65) taban %86/%74/%62/%60 → C1 %98/%87/%85/%73, C2 %92/%79/%64/%64.

## 3. Yorum (ön kayıt §1 teşhisiyle tutarlı)
- C1 gerçek bir hayatta kalma baskısı yarattı (Sv65 Nadir+5 ölümü %0 → %23, Nadir+7 %13,5; +7 dayanıklılığı ölüm oranını gerçekten
  düşürdü) ama ödeme oranı yalnız 1,101 → 1,108 oldu: ölümler savaşın sonuna yakın (taban ve C1'de ortalama tur ≈ 57–60) ve Sv65'te
  +7'nin hasar/tur avantajı savunma yüklü uzmanlıklarda (agu/bozan/otaci/yaran) zaten ≈1,03–1,10. Şifa kısıtı aynı zamanda şifacı/iksir
  bağımlı uzmanlıkları düşürdü → eşit bütçe uzmanlık oranı 1,61 (K2) ve zayıf oyuncu payı Sv50'de %11 düştü (K4d).
- C2 Sv65'te neredeyse etkisiz kaldı (Nadir+5 ölümü %0,4): Sv65 Nadir oyuncular savaş boyunca azami canlarının ≈%50'sinden azını
  hasar olarak alıyor; %25 aşınma ölüm eşiğine yaklaştırmıyor. Buna karşın Sv30/50'de uzmanlık dağılımını bozdu (K2 1,524).
- Bu turla birlikte incelenen aileler: kademeli öfke (E 50/44/38), parametreli öfke eğimi/tavanı (keşif), dönemsel ağır vuruş
  (keşif), statik saldırı çarpanı (Neon, 5 faktör), şifa kısıtı (C1), azami can aşınması (C2). Hiçbiri Sv65 GA alt sınırını 1,15'e
  taşımadı (en çok 1,139 keşif, o noktada K4b/zayıf oyuncu kabul dışı). Teşhis §1.5'teki üst sınır gerekçesi (uzmanlıklar arası
  dayanıklılık farkı, otaci/bozan'da hasar ve dayanıklılık oranının ≈1,07–1,10'da kalması, doğrusal ödemenin sabit tabanı) ölçümle
  uyumlu: **S1 (yalnız hayatta kalma baskısı) bu ölçüt setinde Sv65 kapısını kapatmak için yeterli görünmüyor.**

## 4. Durum ve devam
- D-1/S1: **AÇIK (FAIL)**. B2/B6-Ara bu kalem yüzünden PASS ilan edilemez.
- Ürün değişikliği yok; Opus'a yeni UYGULA isteği yok (OA-2 kayıtlı kalır, C2 sonucu eklendi). Opus R28/R29 teslimi `battle.js`/kit
  yolunu değiştirirse taban ölçümü birleşik adayda yenilenir (OA-1).
- Kapının kapanması S1 dışında bir karar gerektirebilir (ör. Sv65 eşit bütçe planında +5→+7 farkının dağılımı ya da ölçütün kendisi);
  bunlar S2–S5 RED ve "yasal bütçe/ödül kuralı değişmez" sınırına takılır → **Batu → kullanıcı karar kaydı gerekir**; Batu kendi
  başına uygulamaz. Bu belge yeni ürün/ölçüt önerisi yapmaz.
