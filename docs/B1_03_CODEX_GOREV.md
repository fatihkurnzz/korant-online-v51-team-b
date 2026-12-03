# Korant Online V51 — B1-03 Görev Tanımı (Codex: Deterministik Test Altyapısı)

**Görev ID:** `B1-03`  
**Tek Yazar:** Codex  
**Çalışma Dalı:** `team-b/codex-tests` (taban: `team-b/integration`)  
**Dosya Sınırı:** Yalnızca `test/denge/*` ve `tools/denge/*` (oyun kaynaklarına `oyun-son/` ve `main` dalına dokunulmaz).  
**Bağımsız Doğrulayıcı:** Neon + Katkısız oturum  
**Tek Entegratör:** Neon (`team-b/integration`)

---

## 1. Amaç
B2 (Opus savaş/denge ve Codex ekonomi) öncesinde R28/R29 denge simülasyonlarını **tamamen deterministik**, **eşit bütçe fikstürlü**, **kayıt noktalı (checkpoint'li) ve kaldığı yerden devam ettirilebilir** hale getirmek ve dondurmak.

## 2. Zorunlu Kriterler (DEĞİŞTİRİLEMEZ)
- **3 dakika (180 sn) kısıtı kaldırılmıştır** (`docs/B_SURE_KISITI_KALICI_KARAR.md`). Yapay süre sınırı veya küçültülmüş test kabul edilmez.
- **54 seviye** tam kapsam (**Sv12–65**, koşu sıra numarası 1–54).
- **200 bağımsız tohum** (`N=200`, `reuseAcrossSeeds === 0`).
- **45 aktör hamlesi sınırı** ve mevcut R28 (`test/denge/R28_HEDEFLERI.json`) / R29 (`test/denge/R29_META_OLCUTU.json`) kabul kriterleri aynen korunur.
- A ekibinden bağımsız kalın; oyun isimlerini ve mekaniklerini değiştirmeyin.

## 3. Teslimatlar
1. **Kayıt Noktalı & Devam Ettirilebilir R28/R29 Koşucusu (`tools/denge/` veya `test/denge/`):**
   - Her seviye tamamlandığında atomik JSON/JSONL kayıt noktası (`checkpoint`) yazar.
   - Yarım kalan koşu `--resume` (veya mevcut checkpoint dizini) ile kaldığı seviyeden birebir aynı tohum/sonuçla devam eder.
   - `test/bekci.mjs` (`--cpu 0 --tavan 0 --durgun <sn>`) ile uyumlu gerçek kilitlenme koruması sağlar.
2. **Eşit Bütçe Fikstür Doğrulaması:**
   - Her seviye/sınıf/halk çiftinde eşit ekipman/bütçe bütünü ve bağımsız tohum ayrımı (`reuseAcrossSeeds === 0`) otomatik doğrulanır.
3. **Determinizm ve Kaldığı Yerden Devam Kanıtı:**
   - Aynı seviye/tohum alt kümesinde iki bağımsız koşunun (kesintisiz vs. durdur-devam-et) birebir aynı SHA-256 / özet ürettiğini gösteren ham test çıktısı.
4. **Rapor ve PR / Dal Hazırlığı:**
   - `team-b/codex-tests` dalına commit + push; `team-b/integration` birleştirmesi Neon tarafından yapılacaktır.
