# Sv65 Köz — tek yuva nedensel teşhis ve artı tavanı (B2 görev 2–3, Opus)

Durum: **TEŞHİS** (resmî ölçüm değil). Resmî fikstür, H1, kabul bandı, ödeme eğrisi, taban ve tavanlar **değişmedi**. Kapı **AÇIK**.
Ham: `tek_yuva_ham_850000001.jsonl.gz` (15.000 savaş; SHA-256 `MANIFEST.sha256`), özet `tek_yuva_ozet.json`.
Araç: `tools/denge/sv65_tek_yuva.mjs` + `sv65_tek_yuva_ozet.py`. Kaynak ağaç `000c82b` (shared = 57b04f1).
Komut: `K=200 OFF=850000001 node --experimental-default-type=module tools/denge/sv65_tek_yuva.mjs oyun-son ham.jsonl`
(geliştirici tohumu; baskın savaşı tohumu `(OFF + (uzmanlık*4096 + k) * 0x9e3779b1) mod 2^32`, aynı (uzmanlık, k) için bütün varyantlarda AYNI).

## Yöntem (REV02 §4 zinciri)
Her uzmanlık × 200 eş (halk sırayla): resmî fikstürün **Nadir +5** oyuncusu (PLANS_R33 `rare7`, artı `min(5,p)`) taban; rare7 planında +5'ten
yüksek olan **her yuva tek başına** resmî +7 değerine çıkarılır (diğer yuvalar sabit), ayrıca tam rare7. Hepsi aynı tohumla gerçek
dispatch (`battle.start → autoPlay → battle.finish`); katkı sunucu tekrarından. Kaydedilen: kahraman statları (`heroStats`), olaylar
(D/H/A/M/C, hamle, ölüm), tavan öncesi/sonrası bileşenler, destek tavanı, `payUnits`.

## Bulgular (eşlenmiş, aynı tohum)

| Uzmanlık | ödeme +5 → +7 | oran | skor oranı | tabansız oran | taban payı | etkisiz yuva | etkisiz yükseltme bütçesi |
|---|---|---|---|---|---|---|---|
| alaz | 8,02 → 9,54 | 1,189 | 1,234 | 1,248 | %23,9 | 1/7 | %15 |
| sur | 7,73 → 8,78 | 1,135 | 1,168 | 1,179 | %24,7 | 2/7 | %29 |
| boran | 7,37 → 8,30 | 1,125 | 1,158 | 1,169 | %26,0 | 2/10 | %20 |
| nisanci | 6,79 → 7,51 | 1,106 | 1,137 | 1,148 | %28,2 | 2/7 | %29 |
| otaci | 7,54 → 8,21 | 1,089 | 1,112 | 1,120 | %25,4 | 4/7 | %57 |
| yaran | 6,53 → 7,08 | 1,085 | 1,110 | 1,120 | %29,3 | 4/7 | %57 |
| bozan | 7,31 → 7,75 | 1,060 | 1,076 | 1,081 | %26,2 | 4/7 | %57 |
| agu | 7,23 → 7,54 | 1,043 | 1,055 | 1,059 | %26,5 | 5/7 | %71 |
| **tümü** | 7,32 → 8,09 | **1,106** | | | | | |

"Etkisiz yuva": eşlenmiş Δödeme %95 GA üst sınırı < 0,03. Bütçe payı MALIYET_KARSILASTIRMA §4 yükseltme maliyetleriyle (+5→+7 166.281,
+6→+7 125.215 akçe). Eşlenmiş toplam oran 1,106 = resmî ölçüm 1,10616 ile aynı (tohumlar farklı; bağımsız tekrar).

1. **Bileşen ve destek tavanları bağlamıyor.** H/A/M/C hiçbir savaşta kendi tavanına, destek toplamı `sup=0,15`'e hiçbir savaşta
   ulaşmıyor (tavan öncesi destek ortalama ≤0,038, 15.000 savaşın en yükseği 0,051 = tavanın %34'ü; H en çok 0,051, A 0,004,
   M 0,007, C 0,007). Tavan öncesi = tavan sonrası. → Tavanlar kök neden DEĞİL.
2. **İçbükeylik kaybı ≈ %0,6** (ödeme ≈ doğrusal: skor 0,37–0,47'de `1−e^{−x/30}` neredeyse doğrusal). → Kök neden değil.
3. **Sabit taban sıkıştırması ölçüldü:** taban (1,914) Nadir +5 ödemesinin %24–29'u; skor oranı 1,055–1,234 iken ödeme oranı
   1,043–1,189. Taban "geçerli katkıya pozitif taban" değişmezidir; ödeme eğrisi taranmaz (REV02) → yasal düzeltme değil, ölçülen etki.
4. **Asıl nedensel etken: savunma yükseltmelerinin gerçekleşen katkısı sıfır.** Sv65 baskınında oyuncu fiilen ölmüyor (60 tur; 15.000 savaşın
   18'inde ölüm, %0,12); `def`/`maxHp` artışı hiçbir olayı değiştirmiyor. Katkı tanımında M yalnız **etkin** savunma
   etkilerinin (Sağlamlık, Zırh, Zayıflık, Atak Kırığı) kestiği hasardır; pasif DEF/CAN önlemesi tanım gereği sayılmaz ("alınan hasar
   ödüllendirilmez"). Resmî eşit bütçe planı yükseltme bütçesinin %15–71'ini bu yuvalara koyuyor (rahip/okçu/suikastçı en çok). Oran
   uzmanlığa göre bu payla sıralanıyor (agu %71 → 1,043; alaz %15 → 1,189).
5. **Küçük tekdüzelik bozulması (muhasebe):** daha iyi savunma, alınan hasarı azalttığı için **sayılan etkin şifayı (H) azaltıyor**
   (ör. sur kalkan +5→+7: Δdestek −0,0017, ödeme +0,023; boran botlar −0,015). Etki küçük (ödemenin <%0,3'ü); kural kusuru adayı
   olarak kaydedildi, oranı kapatmaz.
6. Silah/takı (saldırı statı veren) yuvalarda Δhasar statla orantılı (ör. sur sağ el +70 atk ≈ +%6 → Δd +0,028 ≈ +%6,7); stat
   aktarımı ve D muhasebesi tutarlı. Toplanabilirlik tek yuva toplamı/tam = 0,78–1,05 (büyücülerde kritik×kritik hasarı etkileşimi).

## Hüküm
- İzinli düzeltmeler içinde (ödeme eğrisi/taban/tavan değişmeden, fikstür ve H1 korunarak) **1,15'e ulaştıran bir mekanik ya da
  muhasebe kusuru bulunmadı**: tavanlar bağlamıyor, içbükeylik ihmal edilebilir; farkın kaynağı (a) taban sıkıştırması (değişmez) ve
  (b) savaşın ölüm riski taşımaması nedeniyle savunma yükseltmelerinin katkısız kalmasıdır (katkı tanımı gereği).
- Pasif savunmayı M'ye katmak bile kapatmaz (kaba üst sınır kestirimi, ölçülmedi): rakip toplam hasarı boss canının ≈%3'ü; savunma yuvalarının +5→+7 DEF farkı (%1–4)
  ile önlenen ek hasar ≤ 0,001 skor → ödeme oranına etkisi < 0,005.
- **Kapı AÇIK.** Kapanması ürün/ölçüm kararı gerektirir (yalnız seçenek; uygulanmadı): (i) Sv65 baskınına gerçek hayatta kalma
  baskısı (boss içeriği — H1 ve ekonomi yeniden ölçülür); (ii) eşya avantajı kapısının baskın yerine eşit bütçe savaş paketinde ölçülmesi
  (ölçüm tanımı değişikliği, sonuç görüldükten sonra önerildiği kaydedilir); (iii) bandın ya da H1'in değişmesi (önerilmez).
  Yasa dışı eşya, Sv65'e özel katsayı veya eşik gevşetmesi kullanılmadı.

## Artı tavanı kusuru (ayrı değerlendirme)
- Kusur: `item.equip` artıyı denetlemiyordu; `itemStats` tavan üstünde KO takılarında tabloyu doğrusal sürdürüyor, normal eşyada
  +10 ötesinde `PLUS_MULT` tanımsız (NaN stat). Yasal yollar aşamaz: Örs `p ≥ maxPlusOf` iken durur, düşüm `minPlus` verir,
  pazar/posta mevcut eşyanın artısını taşır. Aşım yalnız `dev.gear` (geliştirici kipi), yerel kipte elle düzenlenmiş kayıt ve ölçüm
  araçlarında doğrudan `p` yazımıyla oluşur (ör. K1'deki tekdüze +7 teşhisi bu kusuru kullanıyordu).
- Düzeltme (B2 adayı, `shared/items.js equipPlusCap`, `shared/game.js item.equip`): yeni kuşanımda `p` tam sayı, `0 ≤ p ≤ equipPlusCap`
  değilse `over-plus` reddi (mevcut çevrili ileti). **Eski kayıt koruması:** KO takılarının tavanı +3'ten +2'ye indirildiği için
  (items.js notu) eski +3 KO takısı kuşanılabilir. **`itemStats` değişmedi**: kuşanılı eşyanın statı sessizce değişmez, eşya silinmez
  ya da düşürülmez; savaş tekrarları aynı (1.024 replay GEÇTİ). Testler `test/birim/arti_tavani.mjs` (5/5).
- Açık karar (kullanıcı): başka bir tarihsel tavan indirimi biliniyorsa aynı koruma listeye eklenmeli; depoda başka kayıt yok.
