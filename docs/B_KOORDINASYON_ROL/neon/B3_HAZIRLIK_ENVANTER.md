# Neon B3 Paralel Hazırlık Envanteri (`team-b/b3-hazirlik`)

- **Taban Commit:** `22b8db8546becc6d4d3f4bd49bd1dcd4f718beba` (kaynak tabanı `6854423463f18d4d544b8460b22f137935c41d5f`)
- **Durum:** `BLOCKED (B3 Girdi ZIP Eksik)` — yerel disk (`/home/antigravity`) ve Google Drive (`17LHSD4I12NiGar6LpX1q0A1c86LxbIgT`) tarandı; iki B3 girdi ZIP'i mevcut değil.
- **Mevcut Depo Envanteri (Doğrulandı):**
  - `oyun-son/img/`: **223 dosya** SHA-256 envanteri çıkarıldı (`oyun_son_img_sha256.txt`)
  - `oyun-son/img/p35/`: **26 WebP** panel/düğme/yuva varlığı mevcut
  - `docs/B_TAKIP/108_EKRAN_TAKIP.csv`: **108 ekran ID** (`P35-001`..`P35-108`) mevcut
  - `docs/B_TAKIP/115_SES_ANIM_TAKIP.csv`: **115 bulgu** mevcut
  - `docs/B_TAKIP/32_KAPANIS_TAKIP.csv`: **32 kapanış kaydı** mevcut

## Eksik B3 Girdi Paketleri (Bir Defa Yüklenmeli — `B3_GIRDI_KAYDI.txt`)
1. `KORANT_B3_VARLIK_GIRDISI_TEK_PAKET.zip` — `22.335.325` bayt, SHA-256: `8709119db6b70907e42489c186446cdc46f3178e8a16380d8d956417f1283464` (86 manifest varlığı / 48 V51 yerel bayt doğrulaması için gerekli)
2. `KORANT_P35_108_ORIJINAL_1536x864_GEMINI_GORSEL.zip` — `28.147.352` bayt, SHA-256: `f14c9326b03c50e990853d1af9452ad2d114b7a6c833d355a2e17e1c8876c157` (108 özgün 1536×864 referans görseli ve Dalga 1 Çekirdek prototipi karşılaştırması için gerekli)

## RESUME Komutu (Girdi ZIP'leri Yüklendiğinde)
1. `sha256sum` ile iki ZIP'in karmasını doğrula.
2. 86 manifest varlığı + 48 V51 yerel bayt doğrulamasını `oyun_son_img_sha256.txt` ile çapraz karşılaştır.
3. Dalga 1 Çekirdek (Çanta, Örs, Savaş Sonucu — iki halk) ortak panel prototipini `team-b/b3-hazirlik` dalında uygula (B2 kabulü olmadan `team-b/integration`'a birleştirilmez).
