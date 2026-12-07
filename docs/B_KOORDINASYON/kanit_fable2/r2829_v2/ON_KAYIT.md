# R28/R29 yeni dönem (07.12.2026, Opus) — ÖN KAYIT (sonuç görülmeden yazıldı)

Yetki: kullanıcı mesajı 07.12.2026; bağlayıcı yönetim kaydı `team-b/integration @ 003f0b8` (`BATU_SON_DEVIR_HAZIRLIK.md` §11.2, §11.4, §14).
Başlangıç: bu dal `859ef66`. Ölçüm tanımı, dondurulmuş R29 koşucusu (`meydan_kalibre.mjs` `82376710…`), R28 koşucusu, alt/offense
tanımları, NT=10, NI-2(a), 54×200, 45 aktör hamlesi, cap 0,2, ww=0, güçlendirme yasağı, 1.024 replay DEĞİŞMEZ.

## 0. Statik teşhis (bu kayıttan önce yapıldı; savaş sonucu içermez)
`tools/denge/imza_tani.py` (dondurulmuş koşucunun `build`'i, kaynak değiştirilmeden): 54 sv × 8 uzm × {alt, offense} × 2 katman = 1.728
kurulum, OFF 640M, m=0. Ham: `imza_kitv1_54sv.json.gz`, `imza_kitv2_54sv.json.gz`, sayım `imza_sayim.txt`.
- **Kit v1 (ürün):** imzası olağanla aynı olan her kurulum olağanla **birebir aynı kurulum** (408); "imza eşit / kit farklı" = **0**.
- **Kit v2 (ürün, mevcut):** "imza eşit / kit farklı" = **138** (bozan:alt 60, otaci:alt 48, otaci:offense 16, bozan:offense 14; Sv12–46, 61–65).
  Bu kurulumlar `kurulumFreni` için tanım gereği görünmez (D-2 kök nedeninin kaynak düzeyinde doğrulanması): ürün botu (resmî `default`)
  v2 kiti alırken koşucunun `alt`/`offense`'i satır içi v1 kitinde kalıyor; `c` payı eşit olduğu için imza ayırt etmiyor.

## 1. Küçük önceden kayıtlı set
Seviyeler: risk Sv40, 46, 58, 63, 64 (§11.2) + temsilî olağan kontroller Sv12, 30, 50, 65 (R29 referans seviyeleri) = 9 seviye.
Tohumlar (yeni, açık geliştirici; daha önce kullanılmadı): **R29 680M ve 690M** (NT=10, N=200), **R28 680M** (N=200).
650M/670M (R29) ve 660M (R28) tam kabul koşusuna ayrılır; küçük sette ve ayarlamada KULLANILMAZ.

## 2. Varyantlar (nedensel ayrıştırma; hepsi motor v93)
- **A** kit v2 + T4_6 (`a43f8f3a…`; mevcut en iyi aday, referans)
- **B** kit v1 + T4_6 (yalnız kit sürümü farkı → Ö2 etkisi)
- **C** kit v1 + ürün tablosu cd7997 (B2 öncesi tablo; v93 Ö1/Boran etkisi ayrı görünür)

## 3. Başarı ölçütü (küçük set kapısı)
Bir varyant küçük seti GEÇER ⇔ 9 seviyenin hepsinde, iki R29 tohumunda ve R28 680M'de resmî özetleyiciyle (`test/denge/r28_ozet.py`,
`R28_HEDEFLERI.json`) sert 0, uzmanlık 0, ilk hamle [45,55], beraberlik ≤ 15.
- Hiçbir varyant geçmezse: en az ihlalli varyant kök alınır; yalnız küçük sette (yeni tohum 770M) mini kalibrasyon + gerekiyorsa
  mekanik düzeltme yapılır ve **yeni** tohumlarla (R29 700M/710M, R28 700M) aynı ölçütle yeniden sınanır. Aynı yöntemle üç karşılaştırılabilir
  turda ilerleme yoksa yöntem bırakılır (kör tekrar yok), FAIL/BLOCKED kaydı.
- Küçük set geçmeden tam kalibrasyon yok. Geçerse ek onay beklemeden: ürün kit sürümü/parmak izi dondurulur → tam KUR/z/spec
  kalibrasyonu (geliştirici tohumları ≥770M) → R28 660M + R29 650M + 670M (54×200) → Ö3 teşhisi → regresyon/1.024 replay.
- Kit v1'e dönüş seçilirse bu ürün semantiği değişimidir (etkin girdi); v2'nin ürün kusuru (ölü yuva) ayrıca ele alınır ve gizlenmez.
