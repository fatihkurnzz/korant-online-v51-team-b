# B2 — çözülemeyen kalemlerin devri (Opus → Batu/B2 sonraki sorumlu)

Kural (görev): üç karşılaştırılabilir turda geçerli ilerleme yoksa kör tekrar yapılmaz; kalem AÇIK bırakılır ve burada devredilir.
Bu belge geliştirici kaydıdır; bağımsız kabul DEĞİLDİR. REV02 eşikleri değişmedi; gizli holdout kullanılmadı.

---

## D-1 · Sv65 eşya avantajı oranı (Nadir +7 / +5 ∈ [1,15; 1,30]) — AÇIK

**Problem.** Eşit bütçeli resmî fikstürde Sv65 baskın kişisel katkı ödemesi oranı Nadir +7 / Nadir +5 = **1,106** (resmî ölçüm
1,10616; bağımsız eşlenmiş tekrar 1,106). Bant [1,15; 1,30].

**Kök neden (ölçülmüş, `sv65/NEDENSEL_TESHIS.md`).**
1. Savunma yükseltmeleri katkısız: Sv65 baskınında oyuncu fiilen ölmüyor (15.000 savaşın 18'inde ölüm, %0,12); katkı tanımında
   M yalnız etkin savunma etkilerinin kestiği hasar (pasif DEF/CAN sayılmaz). Eşit bütçe planı yükseltme bütçesinin %15–71'ini bu
   yuvalara koyuyor; uzmanlık oranları bu payla sıralanıyor (agu %71 → 1,043; alaz %15 → 1,189).
2. Sabit taban sıkıştırması: taban 1,914, Nadir +5 ödemesinin %24–29'u (değişmez).
3. Tavanlar BAĞLAMIYOR (tavan öncesi destek en çok 0,051 / 0,15); içbükeylik kaybı ≈ %0,6 → kök neden değil.

**Denemeler.**
| # | Deneme | Sonuç |
|---|---|---|
| 1 | Tek yuva eşlenmiş nedensel ayrıştırma (8 uzmanlık × 200 eş × her yuva, aynı tohum) | Kök neden bulundu; izinli düzeltme yok |
| 2 | Tavan/içbükeylik etkisi (tavan öncesi/sonrası bileşenler) | Bağlamıyor; kapatmaz |
| 3 | Pasif savunmanın M'ye katılması (kaba üst sınır, ölçülmedi) | < 0,005 oran etkisi; kapatmaz |
| 4 | Artı tavanı kusuru (ayrı) | Düzeltildi (kuşanım reddi); orana etkisi yok (yasal yollar aşamaz) |

**Dosyalar / SHA'lar.** Teşhis commit `6d75a2f`; araç `tools/denge/sv65_tek_yuva.mjs`, `sv65_tek_yuva_ozet.py`; ham
`kanit_fable2/sv65/tek_yuva_ham_850000001.jsonl.gz` (+ `MANIFEST.sha256`), özet `tek_yuva_ozet.json`. Kaynak ağaç `000c82b`
(shared = `57b04f1`).

**Ham sonuç komutu.**
`K=200 OFF=850000001 node --experimental-default-type=module tools/denge/sv65_tek_yuva.mjs oyun-son ham.jsonl && python3 tools/denge/sv65_tek_yuva_ozet.py ham.jsonl`

**Yamalar.** Kapıyı kapatan yama YOK. Artı tavanı düzeltmesi (`shared/items.js equipPlusCap`, `shared/game.js item.equip`) ayrı ve
orana etkisiz.

**Kabul ölçütü.** Resmî fikstür ve H1 (0,30) korunarak Nadir +7 / +5 ∈ [1,15; 1,30]; yasa dışı eşya, Sv65'e özel katsayı, eşik
gevşetmesi yok.

**Sonraki yöntem (ürün/ölçüm kararı gerekir; hiçbiri uygulanmadı).**
(i) Sv65 baskınına gerçek hayatta kalma baskısı (boss içeriği) → H1 ve ekonomi yeniden ölçülür; (ii) eşya avantajı kapısının eşit
bütçe savaş paketinde ölçülmesi (ölçüm tanımı değişikliği; sonuç görüldükten sonra önerildiği kaydedilmeli); (iii) bant/H1 değişimi
(önerilmez). Karar verilmeden yeni kalibrasyon turu açılmamalı.

---

## D-2 · R28/R29 birleşik yeniden kalibrasyon (v93 + kit v2) — DURUM: SÜRÜYOR
(kalibrasyon turları bitince doldurulacak; 3 tur sınırı)
