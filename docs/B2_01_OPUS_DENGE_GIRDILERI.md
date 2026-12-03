# Korant Online V51 — B2-01 (Opus Savaş Dengesi) R28/R29 Girdi Paketi

**Hazırlanma Tarihi:** 2026-12-03 (UTC)  
**Hazırlayan:** Neon (Tek Entegratör)  
**Hedef Görev:** `B2-01` (Tek Yazar: Opus — Claude Code, dal: `team-b/opus-balance`)  
**Durum:** **Girdiler hazır — B2 HENÜZ BAŞLAMADI** (Sonnet'in `B1-01`/`B1-02` bağımsız doğrulaması ve B2 başlangıç onayı bekleniyor).

---

## 1. Dondurulmuş B1-03 Deterministik Koşucu (`team-b/integration` üzerine birleştirildi)
- **Kaynak Dal / Commit:** `team-b/codex-tests` (`47c30aeb0dcde54ae9b98e787447cd8c1f10a4f3`)
- **Ana Koşucu:** `test/denge/kabul.py` (bkz. `test/denge/B1-03.md`)
- **Kapsam (Değişmeyen Kriterler):**
  - Seviye aralığı: **Sv12–65** (54 seviye, koşu sıra numarası 1–54)
  - Tohum sayısı: **200 bağımsız tohum / seviye** (`reuseAcrossSeeds === 0`)
  - Protokol başına savaş: **2.419.200** (2 eşya katmanı × 28 uzmanlık eşleşmesi × 4 taraf/halk değişimi)
  - R29 ek kapsamı: her seviyede ayrı tohumlarla 10 tohumlu temsilî kurulum turnuvası
  - 45 aktör hamlesi sınırı ve mevcut R28 (`test/denge/R28_HEDEFLERI.json`) / R29 (`test/denge/R29_META_OLCUTU.json`) eşikleri aynen korunur.
  - Yapay süre veya CPU tavanı yoktur (`--stall` yalnızca gerçek ilerleme durgunluğunu tespit eder).
- **Varsayılan B Ölçüm Tohum Tabanları:**
  - R28: `982000000`
  - R29: `987000000`
  - Bağımsız doğrulayıcı ayrı dondurulmuş tohum setini `--r28-seed` / `--r29-seed` ile geçer.

## 2. Doğrulanmış B1-03 Altyapı ve Başlangıç Referans Kanıtları
- **Kanıt Dizini:** `test/denge/evidence/b1-03/`
  - `proof.json` — pilot (`r28: 7`, `r29: 18`), kesinti/devam (`interrupted_exit: 130`), Canlı Meydan eşitliği (`arena: 448`, `live: 448`, `settled: 896`), fikstür doğrulaması (`engine: 91`, `checks: 112.023`, `plans: 2.592`, `fixtures: 5.184`), tam boyutlu Sv12 `N=200` manifesti.
  - `r28-L12-n200.json.gz` ve `r29-L12-n200.json.gz` — Motor 91 Sv12 tam 200 tohumlu ham başlangıç örnekleri.
  - `r28-L50-live-parity.json.gz` — Sv50 Canlı Meydan / Arena eşitlik kanıtı.
- **Neon Bağımsız Altyapı Doğrulaması (GEÇTİ):**
  - `kabul_test.py`: GEÇTİ (`rc=0`)
  - `DENGE_FIKSTUR=1 OFF=982000000 node tools/denge/meydan_kalibre.mjs oyun-son`: GEÇTİ (`5.184` kurulum, `112.023` kontrol)
  - `SETTLE=1 LEVEL=50 N=2 OFF=982000000 node r28_actual.mjs ../../oyun-son`: GEÇTİ (`rc=0`)
  - `kabul.py --pilot 12 --jobs 2`: GEÇTİ (`r28: 7`, `r29: 18`) + ikinci çalıştırmada `kayıt noktasından` atlama doğrulandı.

## 3. Codex'in Devam Eden Tam Başlangıç Ölçümü (54×200)
- Codex tarafından yürütülen tam başlangıç R28/R29 (Sv12–65 × 200 tohum) ölçümü **kesilmemiştir** ve tamamlandığında sonuçları (`sonuc.json` + seviye kanıtları) bu girdi paketine bağlanacaktır.
- Opus, B2 başlangıç onayı verildiğinde `oyun-son/shared/battle.js`, `skills.js`, `bots.js`, `paths.js` sınırında bu taban ölçümüne karşı çalışacaktır.
