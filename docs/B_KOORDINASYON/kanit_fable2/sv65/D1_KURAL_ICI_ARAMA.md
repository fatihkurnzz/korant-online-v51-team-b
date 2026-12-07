# D-1 · Sv65 eşya avantajı oranı — mevcut kurallar içinde çözüm araması (07.12.2026, geliştirici kaydı)

Kullanıcı talimatı: H1 = 0,30 ve [1,15; 1,30] bandı korunur; önceki başarısız deneyler tekrarlanmaz; ürün/ölçüm değişikliği gerekiyorsa
gerekçeli seçenekler kaydedilir, **kendiliğinden uygulanmaz**. Bu belge bağımsız kabul değildir. Holdout kullanılmadı.

## 1. Tekrarlanmayan (önceden ölçülmüş) deneyler
| Deneme | Kaynak | Sonuç |
|---|---|---|
| Ödeme eğrisi / içbükeylik taraması | Codex `e874e58`, `1a17983` | REV02 gereği yeniden taranmaz; içbükeylik kaybı ≈ %0,6 |
| Tek yuva eşlenmiş nedensel ayrıştırma | `NEDENSEL_TESHIS.md` (`6d75a2f`) | savunma yuvaları katkısız (Sv65 baskınında ölüm %0,12) |
| Bileşen/destek tavanları | aynı | bağlamıyor (destek en çok 0,051 / 0,15) |
| Pasif savunmanın M'ye katılması | aynı (kaba sınır) | < 0,005 oran etkisi |
| Artı tavanı | `test/birim/arti_tavani.mjs` | düzeltildi, orana etkisiz |
| Fikstür eşdeğerliği (tekdüze +7/+5) | `kanit_fable/b2_koz_sv65/` | 1,216 (bantta) — ölçüm tanımı farklı olduğundan kapı kanıtı değil |

## 2. Kurallar içinde üst sınır (yeni deneme gerekmez)
Kişisel ödeme `pay = taban + f(skor)`; `taban = 1,914 > 0` (değişmez: "geçerli katkıya pozitif taban"), `f` artan ve içbükey,
`f(0) = 0` (ödeme eğrisi değişmez). Bu yapıda her `s7 ≥ s5 > 0` için

  `pay(s7)/pay(s5) ≤ f(s7)/f(s5) ≤ s7/s5`   (içbükey, f(0)=0 → f(x)/x azalan; pozitif taban oranı 1'e çeker).

Resmî eşit bütçe fikstüründe skor (ham katkı) oranı Sv65'te **1,140** (`FABLE_DURUM.md` Sv65 bölümü) ve Codex'in sabit puan üst sınırı
**1,14505** (`docs/B_KOORDINASYON_ROL/codex/koz-h1-duzeltme/fixed-score-bound.json`, 73.728 baskın savaşı) < 1,15. Skor oranı
yalnız fikstür (eşya), savaş motoru ve boss içeriği tarafından belirlenir; bunların hepsi ya dondurulmuş ölçüm tanımı ya da ürün
içeriğidir. Dolayısıyla **resmî fikstür + H1 + pozitif taban + içbükey ödeme korunurken Sv65 oranı 1,15'e ulaşamaz**; muhasebe
düzeltmeleri (ör. teşhis §5 "iyi savunma sayılan şifayı azaltır", etki < %0,3) bu sınırı aşamaz. Kurallar içinde çözüm YOK; kapı AÇIK.

## 3. Gerekçeli seçenekler (karar gerektirir; HİÇBİRİ UYGULANMADI)
| # | Seçenek | Tür | Beklenen etki | Bedel / risk |
|---|---|---|---|---|
| S1 | Sv65 baskınına gerçek hayatta kalma baskısı (boss hasarı/mekaniği) | ürün içeriği | savunma yuvaları katkıya girer; uzmanlık sıralaması (agu 1,043 … alaz 1,189) daralır | H1 Kapı 1, Sv30/50 bantları, ekonomi, PvE/boss regresyonu yeniden ölçülür; oyuncu deneyimi değişir |
| S2 | Kapı 3 Sv65 ölçümünün tekdüze +7/+5 (her parça) fikstürüyle yapılması | ölçüm tanımı | ölçülmüş 1,216 [1,210; 1,223] (bantta) | sonuç görüldükten sonra önerildiği kaydedilmeli (REV02 şeffaflık); eşit bütçe ilkesinden sapma |
| S3 | Sv65 eşit bütçe planının yeniden üretilmesi (yükseltme bütçesi yalnız katkı veren yuvalara) | ölçüm fikstürü | skor oranını yükseltir (alaz tipi dağılım ≈1,19) | `PLANS_R33.json` dondurulmuş; sonuç güdümlü fikstür riski |
| S4 | Katkı tanımına pasif savunma (DEF/CAN ile önlenen hasar) | ürün kuralı | < 0,005 (kaba sınır) | kapatmaz; önerilmez |
| S5 | Bant ya da H1 değişikliği | ürün kararı | — | önerilmez (kullanıcı korunmasını istedi) |

Öneri sırası (geliştirici görüşü, karar değil): S1 ürün açısından en tutarlı (savunma eşyasının değeri baskında görünür) ama en pahalısı;
S2 en ucuzu ancak ölçüm tanımı değişikliğidir. Karar verilene kadar Sv65 kapısı **AÇIK**, B2 birleşik kabulü bu kalem yüzünden kapanamaz.
