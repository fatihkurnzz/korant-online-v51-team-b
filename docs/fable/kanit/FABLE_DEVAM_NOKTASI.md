# FABLE DEVAM NOKTASI — 2026-11-30

## Durum: ENGELLİ (P0 — zorunlu girdi eksik)
18 parçadan yalnız `KORANT_V51_FABLE_NIHAI_01of18.zip` teslim edildi. 02–18 yok.
48 girdiden 7'si mevcut, 41'i eksik: ANA_TABAN 4/4 eksik, Opus TEKNIK_KATMAN 4/4 eksik, KATMAN_VEYA_VARLIK 16 eksik, TARIHSEL_KANIT 17 eksik.
İstemci (`oyun-son/`), sunucu (`sunucu/`), `test/`, `docs/` kaynağı elde yok. Git deposu başlatılmadı: ilk commit değiştirilmemiş ANA_TABAN olmalı, sahte taban üretilmedi. Eski kaynak kullanılmadı.

## GEÇTİ (bu oturumda fiilen çalıştırıldı)
- Parça 1 dış ZIP: 29.810.313 bayt, CRC OK, sha256 b65e69c0…020b06; 35/35 iç kayıt bayt+SHA eşleşti (P01_BUTUNLUK.json).
- 4 iç ZIP (TUR46, A113, 4EJDER, A01): SHA, CRC, üye sayısı, güvenli yol, tekrar ve harf çakışması temiz.
- TUR46 manifest 5031/5031, A113 manifest 1285/1285 (MEKANIK_MANIFEST_VE_FARK.json).
- TUR38/ADAY/shared ↔ A113 V82/shared: 76 ortak dosya, 11 farklı (avci, battle, coop, grup, hero, kule, modes, nobet, promo, util, world) — teslimdeki fark kaydıyla aynı.
- Motor sürümleri: TUR38 ENGINE_V=19, V82 ENGINE_V=82, V87_GROWTH_U ENGINE_V=87 (deneysel, etkin değil).
- Sözdizimi: iki tabanda 75'er JS, 0 hata (Node v22.23.5).
- TUR38 duman (kopya üzerinde, 32 sn): pve/solo/coop/group exit 0. Yalnız assertion tamamlanması; denge kabulü DEĞİL (solo 7/48 hücre >10 puan, grup anit L65 sur/yaran MISS).
- A113 izolasyon kimlik testi V82↔V87: exit 0.

## BAŞARISIZ / ENGELLİ
- `fable_preflight.py`: `Missing GIRDILER/KORANT_V51_TESLIM_01of04.zip` ile durdu (PREFLIGHT_GERCEK_KOSU.log).
- Taban doğrulaması yapılamadığı için uzun simülasyon, R28 matrisi, V19/V82 birleşimi başlatılmadı (görev §1).
- ANA_TABAN parçaları: 13, 15, 17, 11. Opus katmanı: 6, 11, 18, 2. Neon: 12. Orijinal açılış: 7.

## Sonraki adım (parçalar gelince)
1. 02–18'i ayrı dizinlere aç, `araclar/dogrula_p01.py` mantığını 18 parçaya genişlet, preflight'ı --stage ile çalıştır.
2. ANA_TABAN → `git init` + ilk commit; Opus katmanı, Neon yamaları ayrı commit.
3. shared: V11(ana) / V19(TUR38) / V82 üç yönlü işlev düzeyi birleşim, yeni benzersiz ENGINE_V + replay uyumu.
4. Kısa regresyon → hedefli pilotlar → bağımsız R28.

Dizinler: ham `/home/claude/korant_src/p01`, katmanlar `korant_work/katman`, test kopyası `korant_work/kosu`, araçlar `korant_work/araclar`.

## Güncelleme 01:46 — 7/18 parça
Gelen ve doğrulanan (CRC + iç kayıt bayt/SHA, PARCA_BUTUNLUK.json): 01, 02, 03, 04, 06, 07, 15. Açıldıkları yer: /home/claude/korant_src/pNN.
Eksik: 05, 08, 09, 10, 11, 12, 13, 14, 16, 17, 18.
ANA_TABAN: 02of04 var (p15); 01of04 (p13), 03of04 (p17), 04of04 (p11) eksik. Opus katmanı: 01of03 var (p06); 02of03 (p11), 03of03 (p18) eksik. Taban hâlâ kurulamaz.

## Güncelleme 01:49 — 14/18 parça
Doğrulanan: 01–13, 15. Eksik: 14, 16, 17, 18. ANA_TABAN 03of04 (p17) ve Opus 03of03 (p18) hâlâ yok; taban kurulamaz.
