# B3 Dalga 1 Çekirdek Tasarım ve CSS/DOM Uygulama Spesifikasyonu

- **Kapsam:** Bağımsız Çanta (`P35-009/010`), Büyük Örs (`P35-019/020`), Savaş Sonucu (`P35-089/090` + gerçek yenilgi + başarım şeridi akışı) — Elentha (`data-faction="sancak"`) ve Kragmir (`data-faction="ocak"`).
- **Görsel Referanslar:** `Bagimsiz_Canta_Elentha/Kragmir.jpg`, `Buyuk_Ors_Elentha/Kragmir.jpg`, `Savas_Sonucu_Zafer_Elentha/Kragmir.jpg` (1536×864, `KORU` kararı).
- **Ön Koşul:** B2 teknik kabulü tamamlanmadan `team-b/integration`'a birleştirilmez; oyun kaynaklarına (`oyun-son/css/`, `oyun-son/js/`) uygulama yalnızca B3 başladığında yapılır.

## 1. B1 Korunacak Değişmezler (Sıfır Regresyon Kuralı)

Dalga 1 Çekirdek görsel giydirmesi sırasında B1'de kabul edilen aşağıdaki ölçülebilir güvenceler kesinlikle bozulmayacaktır:

1. **Dokunma hedefleri:** `#win header .x` kapatma düğmesi ve `[data-a="kxEquip"]` kuşanma düğmesi tüm hedef ekran ölçülerinde (`880×406`, `667×375`, `412×915`) en az `44×44` CSS px kalır.
2. **Örs düzeni (Y1):** Örs başarı oranı, maliyet, risk metni ve eylem düğmeleri (`Yükselt`, `Önizleme` vb.) kaydırma gerektirmeden 12 kombinasyonda (`2 halk × 3 ölçü × TR/EN`) sıfır kırpılma ve sıfır örtülme ile çalışır.
3. **Savaş sonucu ve başarım şeridi (Y2):** Başarım şeridi animasyon süresince dâhil `Devam` ve `Savaş dökümü` düğmelerini örtmez (`çakışma = 0`).
4. **Çanta bilgi alanı (Y3):** Eşya statları, gereksinimler ve karşılaştırmalar düğmelerin arkasında kalmaz; başarım bildirimi Çanta başlığına binmez.
5. **Yerelleştirme (O1):** TR/EN metinlerinde karma dil kalıntısı bırakılmaz.
6. **Geri alınabilirlik:** `html.p35` bayrağı (`?p35=0` / `localStorage.dd_p35='0'`) ve `!important` yasağı (`oyun-son/css/p35-kit.css` kuralı) korunur.

## 2. Varlık → Ekran Eşlemesi

### A. Ortak Çerçeve ve Köşe Süsleri (Tüm Çekirdek Pencereler)

| Varlık (`oyun-son/img/p35/b3/`) | Halk | Hedef Katman | Uygulama Notu |
|---|---|---|---|
| `Elentha_ana_cerceve_9slice_v2.webp` | `sancak` | `html.p35[data-faction="sancak"]` (`--u-pb`, `--k-frame`) | Mevcut 9-slice çerçeve değişkenini yüksek sadakatli v2 ile yükselt; iç dolgu (`padding`) korunarak metin/düğme alanı daraltılmaz. |
| `Kragmir_ana_cerceve_9slice_v2.webp` | `ocak` | `html.p35[data-faction="ocak"]` (`--u-pb`, `--k-frame`) | Aynı 9-slice yükseltmesi, Kragmir sıcak metal/kor paleti. |
| `Elentha_kose_susu_v3.webp` | `sancak` | `#win .frame::after` veya dekoratif köşe katmanı | `pointer-events: none`; `#win header .x` (`44×44`) tıklama alanını örtmez (`z-index` düğme altında). |
| `Kragmir_kose_susu_v3.webp` | `ocak` | `#win .frame::after` veya dekoratif köşe katmanı | `pointer-events: none`; kapatma düğmesi ve başlık metninden uzak konumlanır. |

### B. Bağımsız Çanta (`P35-009` Elentha, `P35-010` Kragmir)

| Bileşen | Varlık | Uygulama Notu |
|---|---|---|
| Boş / Nadirlik Yuvaları | Mevcut `oyun-son/img/p35/slot_base_empty.webp`, `slot_rarity_{standart,nadir,essiz}.webp` | V51'de zaten 48/48 doğrulandı; ızgara okunabilirliği ve seçili yuva parlaklığı korunur. |
| Pazar / Çanta Rozeti | `oyun-son/img/p35/b3/Ortak_canta_pazar_rozet_ikon.webp` | Çanta başlık/pazar kısayolu rozet ikonu; stat/karşılaştırma bloğunun yüksekliğini azaltmaz. |
| Bilgi & Eylem Ayrımı | CSS düzeni (mevcut B1 Y3 düzeltmesi) | Sağ/alt detay panelinde statlar üstte kaydırılabilir, eylem düğmeleri altta sabit; `0` örtülme. |

### C. Büyük Örs (`P35-019` Elentha, `P35-020` Kragmir)

| Bileşen | Varlık | Uygulama Notu |
|---|---|---|
| Ocak Sahne Zemini | `oyun-son/img/p35/b3/Ortak_ors_ocak_sahne_zemin.webp` | Örs ana sahne arka planı (`object-fit: cover` / `background-size: cover`, okunabilirlik için hafif koyu vignette ile); metin kontrastı WCAG okunaklı kalır. |
| Malzeme Yuvası | `oyun-son/img/p35/b3/Ortak_ors_malzeme_yuvasi.webp` | Örs malzeme/eşya yuvası çerçevesi; iç etiket taşmayacak şekilde `aspect-ratio: 1`. |
| Koruma Yuvası | `oyun-son/img/p35/b3/Ortak_ors_koruma_yuvasi.webp` | Koruma taşı yuvası çerçevesi; `880×406` ve `667×375` yatayda düğmeleri dışarı itmeyecek kompakt boyutlandırma (`clamp(...)`). |
| Başarı / Maliyet / Risk & Düğmeler | Mevcut B1 Y1 yerleşimi | Kaydırma gerektirmeden 12/12 kombinasyonda tam görünürlük ve gerçek dokunma doğrulanır. |

### D. Savaş Sonucu (`P35-089` Elentha, `P35-090` Kragmir + Gerçek Yenilgi)

| Bileşen | Varlık | Uygulama Notu |
|---|---|---|
| Arka Plan | Mevcut doğrulanmış `oyun-son/img/ui/savas_sonuc_arkaplan.webp` (veya ilgili V51 zemin) + halk çerçevesi | Zafer ve yenilgi durumlarında ton ayrımı korunur. |
| Ödül Kartı Çerçevesi | `oyun-son/img/p35/b3/Ortak_odul_karti_cerceve.webp` | XP / Altın / Ganimet ödül kartlarının 9-slice/çerçeve katmanı; kart metinleri ortalanır, taşma olmaz. |
| Zafer Yıldızları | `Ortak_zafer_yildiz_dolu.webp`, `Ortak_zafer_yildiz_bos.webp` | Zafer derecesi yıldız göstergesi (`1–3` yıldız); yenilgide gizlenir veya uygun boş durum gösterilir. |
| Başarım Şeridi Güvenliği | Mevcut B1 Y2 yerleşimi | Şerit üst güvenli bölgede kalır; `Devam` ve `Savaş dökümü` düğmeleriyle animasyon boyunca `0` kesişim. |

## 3. B3 Dalga 1 Kabul Kontrol Listesi (B2 Sonrası Çalıştırılacak)

- 2 halk (`sancak`, `ocak`) × 3 ekran ölçüsü (`880×406`, `667×375`, `412×915`) × 2 dil (`TR`, `EN`) = **12 kombinasyon** gerçek Playwright tarayıcı + dokunma doğrulaması.
- Sıfır kırpılma, sıfır metin-düğme örtülmesi, sıfır bozuk görsel (`naturalWidth > 0`), `#win header .x >= 44×44`, `[data-a="kxEquip"] >= 44×44`.
- Ekran görüntüleri referans 1536×864 görsellerle yan yana kontrol edilip `docs/B_KOORDINASYON/RUBRIK.md` rubriğine göre kanıtlanacaktır.
