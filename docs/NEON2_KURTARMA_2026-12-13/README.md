# NEON2 — özgün çalışmaların kurtarılması
13.12.2026. İki ZIP özgün baytlarıyla saklanmıştır. Ürün kaynakları değiştirilmedi. Bu dal arşiv taşıyıcısıdır; özgün Neon commit'leri ZIP içindeki bundle'lardadır.
| ZIP | Boyut | SHA256 |
|---|---:|---|
| [Ana teslim](korant-v51-neon2-on-denetim-tam-paket.zip) | 496983 | 2d0f677d2cce7a73afb66922536d04902b9af893d71636a4d6cfd54ba7863579 |
| [Kapanış deltası](korant-v51-neon2-kapanis-deltasi.zip) | 39038 | da882998fd0c8a283fb065d104c790f1cce00e2e642898cbe97fa78ca3e2a5b1 |
## Kurtarma
Mevcut depoda ürün commit'i bd6491aca9c1eabffa1282868ceeeb4df7bd1720 bulunmalı. İki ZIP'i yerel geçici dizine aynı sırayla aç (ana, sonra delta; kapanış dosyaları öncelikli). Arşivdeki on_denetim_2026-12-13_neon2 dizininde ana rapor, eski 27/yeni 19 bulgu, Fable listesi, koşucular, ham veriler ve manifestler bulunur. Tam paket eski özetini delta ile değiştir. Manifestleri birleşik görünümde doğrula.
Git bundle zinciri: ana prerequisite bd6491ac → 710db9f9005ee1c124915c3ee31605bf1e19a8e7 → delta 0006e3abc998a98e11b8d6fc0c42640bc21cf7eb. Bundle'lar HEAD referansını taşır. Depo içinden, gerçek açılmış dosya yollarıyla:
```sh
git fetch origin team-b/batu-devam
git bundle verify /path/to/team-b_neon-mekanik-on-denetim-2.bundle
git fetch /path/to/team-b_neon-mekanik-on-denetim-2.bundle HEAD
git bundle verify /path/to/team-b_neon-mekanik-on-denetim-2_kapanis_deltasi.bundle
git fetch /path/to/team-b_neon-mekanik-on-denetim-2_kapanis_deltasi.bundle HEAD
git switch -c team-b/neon3-high 0006e3abc998a98e11b8d6fc0c42640bc21cf7eb
```
Mevcut aynı isimli dal varsa silme/resetleme; ayrı dal adı kullan. Uzak HEAD doğrula; yeni denetim sonuçlarını kendi dalında kaydet. Ana ürün ve integration dallarına yazma. Önce güncel integration talimatı ve ana iş defterini oku; yüksek düşünme ayarında kapsamlı yeniden denetim görevine devam et. Eski kanıtları yok sayma, gizli holdout yok.
