# B2 Opus · RESUME (03.12.2026)

**Durum: WAIT_NEON_B2_PROTOKOL** — üretim koduna yazılmadı.

## Kapı denetimi (git fetch origin, 03.12)
- `origin/team-b/integration` = `6854423463f18d4d544b8460b22f137935c41d5f` (B1 kabul edilen SHA).
- `docs/B_KOORDINASYON/PROTOKOL.md` ve rol/sahiplik kayıtları **YOK**; `04_SONNET_ALT_AJAN_GOREVI.txt` ve Neon'un `00_ORTAK_PROTOKOL.txt` eki bu oturumda/depoda **YOK**.
- `team-b/opus-balance` dalı uzakta yok; taban SHA Neon kaydıyla belirlenecek (açılmadı).
- Model doğrulandı: `get_session` → `claude-opus-5-5` (yapılandırılan ve son sunulan).

## İzinli hazırlık (salt okunur)
- Girdiler okundu: `docs/B2_01_OPUS_DENGE_GIRDILERI.md`, `docs/B_GOREV_MATRISI.md`, `docs/B0_R28_R29_KANIT/RAPOR.md`.
- Koşucu: `test/denge/kabul.py` (+ `kabul_altyapi.mjs`, `r28_actual.mjs`, `tools/denge/meydan_kalibre.mjs`); tohum tabanları R28 `982000000`, R29 `987000000` (geliştirici kalibrasyonu; holdout değil).
- Dosya sınırı: `oyun-son/shared/battle.js` (1379), `skills.js` (425), `bots.js` (168), `paths.js` (45) — hepsi mevcut.
- `d2c80dd` ihlal dökümü (320): R28 1 (Sv61 Boran %46,55) · R29 sert 210, uzmanlık 108, ilk hamle 1 (Sv26 %44,09).
  - Uzmanlık ihlali: Nişancı 27 (Sv20–59, %40–70,5), Ağu 16, Büyübozan 14, Boran 13, Alaz 12, Otacı 11, Sur 9, Yaran 7.
  - Sert eşleşme kazananları: Nişancı>Otacı 33, >Büyübozan 30, >Alaz 22, >Sur 14 (Nişancı toplam 126/210); Yaran>Nişancı 11; Büyübozan>Otacı 10.
  - İlk hipotez listesi (KANITSIZ, ölçülecek): Nişancı ilk hamle/menzil avantajı ile Otacı şifa döngüsünün etkileşimi; Sv34–46 yön değiştiren eşleşmelerde ekipman katmanı (standard4/rare7) etkisi. Genel nerf yok; profil/AI/ekipman/stat/yetenek/ilk hamle/halk etkisi ayrı ölçülecek.

## Devam noktası
1. `git fetch origin` → `docs/B_KOORDINASYON/PROTOKOL.md` + B2 taban SHA + sahiplik READY mi?
2. READY ise: taban SHA'dan ayrı worktree `team-b/opus-balance`; `04_SONNET_ALT_AJAN_GOREVI.txt` alt ajana görev olarak verilir.
3. Hedefli ayrıştırma ölçümleri (yukarıdaki etkenler ayrı ayrı) → aday → başarısızlar kaydedilir → dondurulmuş aday sonrası nihai 54×200 Sonnet denetim alt ajanında tek sefer (holdout GPT/Dot'tan).
