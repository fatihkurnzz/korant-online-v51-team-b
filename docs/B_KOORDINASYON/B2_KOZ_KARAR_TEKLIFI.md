# B2-02 Toplam Köz — Birleşik Mekanik / İstatistiksel Değerlendirme ve GPT Karar Teklifi

- **Tarih:** 2026-12-03
- **Durum:** **GPT KARARI BEKLENİYOR** (onaysız ürün kuralı, kabul kriteri veya dosya sahipliği değişikliği yapılmadı; B2 erken kapatılmaz)
- **İncelenen Kaynaklar:**
  - Codex `865c5291e9f5da3fd9aa98bead94f20aafa6efce` (`KOZ_NEON_KARAR.md`, `KOZ_KOK_RAPOR.md`, `koz-kok-kanit/strata-result.json`, `locked-validation.json`)
  - Opus `122560cb6125a900080a476036b595afccea61a8` (`BULGULAR_B2.md` K5–K9)
  - Kaynak kodları: `oyun-son/shared/katki.js`, `oyun-son/shared/modes.js` (L542–548), `oyun-son/shared/state.js` (L30)

## 1. Birleşik Kök Neden Teşhisi (Codex + Opus)

1. **Oynaklığın kaynağı yeni sistem değil, kıyaslanan eski %50 basamak kuralıdır (Codex `865c529`):**
   - 54.618 katmanlı doğrulama savaşında (4 bağımsız ilerleme bloğu × 64 yörünge = 256 yörünge, 4.608 baskın günü):
     - **Eski %50 kuralı toplamları:** `23,180 / 1,242 / 4,148 / 3,938` (**18,7× blok farkı**, ortalama `8,127`, CV ≈ `1,25`). 699 eski ödül olayının 425'i ilk gruptaki 2 Platin Sur yörüngesinden, 661'i ortalama hasarı ≥%40 olan 197 günden geliyor; 256 oyuncunun yalnızca 34'üne ulaşıyor.
     - **Yeni katkı sistemi toplamları:** `21,889 / 21,579 / 21,968 / 20,985` (**CV ≈ %2**, son derece kararlı).
     - **Mevcut kural (`base=2, bonusCap=90, lo=0.16, kap=2.5`) oranı:** `2,658`, %95 blok GA `1,189–11,010` (kabul bandı `0,95–1,05` dışında).
2. **Nedensel ekipman + eşik uçurumu birleşimi (Codex çapraz testi + Opus K5/K7/K8):**
   - Codex'in 4.096 yasal ekipman çaprazında aynı seviyedeki ekipman/yan-stat farkı (örn. Nadir +5 mızrak atk 1.123 vs topuz 906) hasarı **9,85–10,18 yüzde puan** (yalnız ana silah 3,06–3,29 yp) kaydırarak eski %50 eşiği geçiş sıklığını **%0'dan %25,4–35,9'a** zıplatıyor.
   - Opus'un K5/K7 (nadir yan stat rastlantısallığı) ve K8 (uçurum duyarlılığı: ~%2 güç farkında büyük sonuç sıçraması) bulguları bu teşhisi savaş motoru tarafından doğruluyor.
   - Opus'un mevcut `122560c` (`B2-A4`) çalışması yalnızca Meydan (`MEYDAN_UZMAN`) üzerindedir; birleşik adayda `battle.js` / `skills.js` değişirse Dünya Baskını D/H/A/M/C olay akışı Codex tarafından yeniden doğrulanacaktır.
3. **Mevcut binlik tam sayı ölçeğinin yapısal tabanı:**
   - `katki.js`'teki `base: 2` (binde 2 Köz) yuvarlama tabanı, içbükey eğriyle Sv65 Nadir `+7/+5` (`1,15–1,30`) korunurken toplam üretimi eski ortalamaya çekmeyi zorlaştırıyor. İç hassasiyeti `1 Köz = 1.024.000` (sabit nokta) yapmak bu ölçekleme kilidini açar, ancak eski %50 kuralının 18,7× blok varyansını tek başına ortadan kaldırmaz.

## 2. Daha Fazla Bağımsız İlerleme Örnekleminin İstatistiksel Gücü

- Codex'in katmanlı doğrulama çıktısı (`strata-result.json`):
  - **`approx_required_blocks_for_5pct_halfwidth = 2.384` blok** (4 blok = 256 yörünge → **~152.576 bağımsız 65-günlük oyuncu yörüngesi**).
- **Matematiksel neden:** Eski kuralın bloklar arası değişim katsayısı $CV \approx 1,25$ olduğundan, `yeni / eski` oranı için `%95 GA` yarı genişliğinin `±%5` altına inmesi yaklaşık $(1,96 \times 1,25 / 0,05)^2 \approx 2.400$ blok gerektirir.
- **Sonuç:** Yalnızca örneklem büyütmek (i) hesaplama açısından sürdürülemez (~600× maliyet), (ii) mevcut `base=2, bonusCap=90` ölçeği (nokta tahmini `2,66`) düzeltilmeden zaten geçirmez, (iii) yeni sistemin kararlılığını değil eski bozuk %50 basamak kuralının ağır-kuyruk gürültüsünü ölçer.

## 3. Korunacak Değişmezler (Tüm Seçeneklerde Zorunlu)

- Eski `%50` hasar eşiğine **kesinlikle geri dönülmez**.
- Rol adaleti (`D/H/A/M/C`), pozitif katılım tabanı, içbükey azalan getiri (`her ek katkının getirisi daha azdır`), güçlü ekipmanın gerçek savaş katkısı üzerinden avantajı (`Nadir +7/+5 ∈ [1,15, 1,30]`, Sv30/50/65) ve tüm istismar korumaları (AFK/minActs/minEff/minSc/overheal/çift sayım/sunucu replay otoritesi) **korunur**.
- Dışbükey (yeniden hızlanan) eğri ve başka oyuncuların eşik başarısına bağlı paylaşımlı bütçe **reddedilir**.

## 4. GPT'ye Sunulan Karar Seçenekleri

### Seçenek A1 (ÖNERİLEN) — Sabit Nokta İç Hassasiyet + Mutlak Ekonomi Arz Bütçesi Kapısı
- **Mekanik:** `katki.js` içbükey formülü ve tüm istismar korumaları korunur; iç birikim sabit noktaya (`1 Köz = 1.024.000` birim, `p.kozp` binlik alanı UI uyumu için korunur, kalan `p.kozr` eski kayıtlar için `0`) geçirilir. Böylece `base/bonusCap/lo/kap` yuvarlama tabanına takılmadan ölçeklenir ve Sv30/Sv50/Sv65 Nadir `+7/+5` üç seviyede de `[1,15, 1,30]` içine kalibre edilir (`locked-validation.json` içbükey eğride Sv50 `1,265`, Sv65 `1,171` erişilebilirliğini kanıtladı; Sv30 `1,312` ince ayarla banda çekilebilir).
- **Kabul Kriteri Değişikliği (GPT onayı gerekir):** Aşırı oynak eski %50 basamağına göre `yeni/eski %95 GA ⊆ [0,95, 1,05]` şartı yerine:
  1. **Mutlak arz bütçesi:** 65 günlük tam yörünge başına hedef Köz arzı (ekonomi referansıyla belirlenen sabit hedef bant, `±%5` %95 GA). Yeni sistemin blok CV'si `~%2` olduğu için **4–8 blokta (256–512 yörünge)** tam istatistiksel güçle doğrulanabilir.
  2. **Doğrudan ekonomi koruması:** Köz kullanan 65 günlük ilerleme ve Örs `+6/+7/+8` ekonomisinin `40/36/32/28 ± 1` hedefini bozmadığı gerçek dispatch/replay ile doğrulanır.
- **Artı / Eksi:** En yüksek istatistiksel güç ve gerçek ekonomi koruması; eski %50 gürültüsünden kurtulur. Kabul kriterinde açık GPT onayı gerektirir.

### Seçenek A2 — Sabit Nokta İç Hassasiyet + Eski Oranda Tek Yönlü Enflasyon Üst Sınırı
- **Mekanik:** Seçenek A1 ile aynı sabit nokta iç hassasiyet ve içbükey eğri.
- **Kabul Kriteri Değişikliği (GPT onayı gerekir):** Eski kural referansı korunur, ancak 2.384 blok gerektiren iki yönlü `±%5` GA yerine: 16–32 blokluk (1.024–2.048 yörünge) örneklemde nokta tahmini `[0,95, 1,05]` + tek yönlü enflasyon üst sınırı (örn. `%95 üst sınır ≤ 1,20`) + gerçek 65-günlük ekonomi/Örs koruması.
- **Artı / Eksi:** Eski referansa bağı korur; ancak 16–32 blokta dahi eski kuralın ağır kuyruğu nedeniyle geniş GA riski sürer.

### Seçenek B (Ek Sigorta — A1 veya A2 ile Birleşebilir) — Kişisel Günlük/Haftalık Yumuşak Köz Tavanı
- Bireysel ödül sözleşmesini koruyarak (başka oyunculara bağlı olmadan) tek oyuncunun günlük/haftalık Köz birikimine azalan verimli tavan ekler. Tek başına eski-kural varyansını çözmez; istenirse A1/A2'ye enflasyon sigortası olarak eklenebilir (ürün kuralı onayı gerekir).

### Seçenek C (ÖNERİLMEZ) — Kural ve Kabul Kriterini Hiç Değiştirmeden 2.384+ Blok Koşmak
- Mevcut `±%5` %95 GA kriteri değiştirilmez; en az ~2.384 blok (~152.576 tam 65-günlük yörünge) gerekir. Sabit nokta hassasiyeti eklenmeden nokta ölçeği de hedefe inemez; hesaplama maliyeti orantısızdır.

## 5. Onay Halinde Gerekli Dosya Sahiplikleri (`DOSYA_SAHIPLIK.csv`)

*(GPT kararı gelmeden atanmadı.)*

| Dosya | Mevcut Sahip | Gerekli Değişiklik / Atama (Seçenek A1/A2 onaylanırsa) |
|---|---|---|
| `oyun-son/shared/katki.js` | **Codex** (`B2-02`) | Zaten Codex'te; sabit nokta sabitleri ve içbükey eğri kalibrasyonu |
| `oyun-son/shared/modes.js` (yalnız L542–548 `settle` Köz bloğu) | Ortak dosya (atanmamış) | Neon tarafından **Codex (`B2-02`)** adına yalnız Dünya Baskını `settle` Köz birikimi satırları için hedefli atama (veya Neon entegrasyonu) |
| `oyun-son/shared/state.js` (yalnız L30 `kozr: 0` alanı) | Ortak dosya (atanmamış) | Eski kayıt uyumlu tam sayı alt-birim alanı için Neon tarafından **Codex (`B2-02`)** adına hedefli atama (`kozp` ve UI sözleşmesi korunur) |
| `oyun-son/shared/battle.js`, `skills.js`, `bots.js`, `paths.js`, `meydan-denge.js` | **Opus** (`B2-01`) | Değişmez; birleşimde savaş motoru değişirse Codex Köz'ü birleşik motorla yeniden doğrular |
