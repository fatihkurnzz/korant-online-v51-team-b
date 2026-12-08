# Ö2 — ölçüm kaydı (07.12.2026, Opus; geliştirici ölçümü, bağımsız kabul DEĞİL)

Ön kayıt: `../r2829_v2/ON_KAYIT.md` (sonuç görülmeden, commit `a44873b`). Ham: `../r2829_v2/kucuk_set/` (`HAM_SHA256SUMS`, resmî özet
`OZET_resmi.txt` = `test/denge/r28_ozet.py` + `R28_HEDEFLERI.json`). Resmî R29 koşucusu `82376710…` değişmeden; motor v93; N=200, NT=10.
Küçük set Sv12/30/40/46/50/58/63/64/65; tohumlar 680M/690M (R29), 680M (R28).

## 1. Statik: kurulum imzası erişimi (`../r2829_v2/imza_sayim.txt`)
| Ürün kiti | alt/offense kurulumu (1.728) olağanla birebir aynı | imza eşit, kit FARKLI (frene görünmez) |
|---|---|---|
| v1 | 408 | **0** |
| v2 | 218 | **138** (bozan:alt 60, otaci:alt 48, otaci:off 16, bozan:off 14) |
İmzaya salt şifa payı boyutu eklemek (v94 adayı) 138'in 128'ini ayırır; 10'u yine görünmez → genellenebilir tam çözüm değil.

## 2. Nedensel (aynı tohum, sert / uzmanlık; ilk hamle 9/9 [45,55], beraberlik ≤ %0,25)
| Varyant | R29 680M | R29 690M | R28 680M |
|---|---|---|---|
| A kit v2 + T4_6 (mevcut en iyi) | 14 / 13 | 12 / 9 | 0 / 0 |
| B kit v1 + T4_6 (yalnız kit farkı) | 37 / 17 | 37 / 13 | 33 / 14 |
| C kit v1 + cd7997 (B2 öncesi tablo) | **3 / 7** | **1 / 3** | 0 / 4 |
- A → C: Sv58–64 rahip ihlallerinin (Agu–Otacı 0, Otacı–Bozan 90, Yaran–Otacı 95…) **tamamı** kalkar. C'de kalanlar Sur/Ağu/Boran/
  Nişancı/Alaz (Sv50, 58, 63–65) — v93 (Ö1) motor etkisi, cd7997 v92'ye kalibre (R28 ayrıştırmasıyla tutarlı).
- B: T4_6/T2 tablosu kit v2 olağanına kalibre edildi; aynı tabloyla kit v1 kötüleşir → tablo kitle birlikte değişen etkin girdidir.

## 3. Gerçek savaş değeri (A, R29 baskınlık; Otacı'da `default`=v2 kiti, `alt`=v1 kontrol kiti, statlar AYNI)
| Sv | 12 | 30 | 40 | 46 | 50 | 58 | 63 | 64 | 65 |
|---|---|---|---|---|---|---|---|---|---|
| Otacı v2 / v1 (680M) | 49/40 | 41/40 | 44/38 | 44/46 | 39/39 | 41/29 | **48/73** | **42/68** | 36/33 |
| Otacı v2 / v1 (690M) | 50/37 | 41/39 | 42/42 | 42/47 | 42/41 | 46/26 | **49/65** | **44/71** | 41/33 |
v2 "ölü yuva" sezgisi savaş değerini öngörmüyor: Sv63/64'te v1 kontrol kiti ~25 puan güçlü ve v2 altında bu kurulum yasal, seçilebilir,
frene görünmez (oyuncu bu kiti kurabilir). Sv58'de tersi (v2 güçlü). v2 ürün botunu düzensiz biçimde zayıflatıp güçlendiriyor.

## 4. Karar (§11.2 yetkisiyle)
Ürün kiti **v1'e kontrollü dönüş** (`KIT_URUN = 1`); v2 kodu ve sürüm kaydı korunur (replay/kayıt izi; kayıtlı savaş tam yetenek
listesini taşır). Gerekçe: (i) v1'de olağan ↔ alt/offense ayrımı ya gerçek kurulum farkıdır ya da birebir aynılıktır — fren hiçbir
kuruluma körleşmez; (ii) R29 küçük sette ihlaller 26/22 → 4/10 (iki tohum toplamı); (iii) v2'nin savaş değeri iddiası ölçümle
desteklenmiyor. Bu ürün semantiği değişimidir (etkin girdi: Meydan bot kiti); gizlenmez. v2'nin amaçladığı "işlevsiz şifa"
sorunu kapatılmadı: v1 rahip kitlerinde etkin solo şifası küçük yetenek kalabilir (O2_KIT_RAPOR §3) — açık ürün kusuru olarak
kaydedilir; ileride düzeltme ancak frenin görebileceği (imzayı değiştiren) biçimde ve yeniden kalibrasyonla yapılabilir.
Küçük set kapısı hiçbir varyantta GEÇMEDİ → ön kayda göre C kökünde mini kalibrasyon (770M) + yeni tohum (700M/710M) sınaması.
