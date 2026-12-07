# Opus B2 Hesaplama Devri ve Ortam Hazırlık Raporu (07.12.2026)

> **Kapsam ve İlkeler:** Bu dal (`team-b/neon-test-destek`) yalnız geliştirici test/hesaplama ortamı hazırlığı ve paket import haritası teşhisi içindir. Denge tablolarına (`oyun-son/shared/**`) ve Opus dosyalarına (`docs/B_KOORDINASYON/kanit_fable2/**`, `tools/denge/**`, `tools/kabul/**`, `test/denge/**`, `test/pve/**`) **yazılmadı**; gizli holdout **kullanılmadı/başlatılmadı**; Opus'un tamamladığı koşular (**H1 72/72 negatif**, **10/10 sentetik pozitif @ `4224458`**, **taban @ `57b04f1`**, **O-x @ `28a2692`**) **tekrarlanmadı**.
>
> **Geçerli aday durumu kontrolü:** `git fetch origin` sonrası `origin/claude/opus-55-developer-prep-5qkdws` en son **`61a62b70022f5642effb034f87d5c79bbf59513e`** (`B2/R29 Tur 4: ... tur 1: V×V sert 446`) olarak doğrulandı. Opus'un `ANTIGRAVITY_DEVIR.md` kaydına göre kesin geçerli aday SHA'sı henüz yayımlanmadığından, **H1 1.024 açık prova ve aday regresyonu henüz başlatılmamıştır**.

## 1. Temiz Ayrı Çalışma Ortamı ve Donanım

- **Ayrı çalışma ağacı:** `/home/antigravity/korant-b2-temiz` (`git worktree add --detach`, `HEAD = 61a62b70022f5642effb034f87d5c79bbf59513e`, `git status -s` temiz; `oyun-son/**`, `tools/kabul/**`, `test/**` içerikleri `b9c79a7` ile birebir aynıdır).
- **VM Donanım / OS:** `Ubuntu 24.04.5 LTS`, `2 vCPU`, `7.8 GiB RAM`, `81 GiB` boş disk (`/home/antigravity`).

## 2. Kurulan ve Doğrulanan Yazılım Zinciri

Ham makine çıktıları [`ortam_kanit.json`](ortam_kanit.json) dosyasında kayıtlıdır:

| Bileşen | Sürüm / Çıktı | Doğrulama |
|---|---|---|
| **PostgreSQL 16** | `16.15` (`initdb` + `psql`) | `bash test/sunucu/pg-hazirla.sh` ile `/tmp/korant-pg` kümesi port `55432`'de kuruldu; `korant_test` ve `korant_test_b` bağlantı ve `SELECT` geçti; ardından küme temiz durduruldu |
| **Sunucu `pg` sürücüsü** | `/home/antigravity/korant-b2-temiz/sunucu/node_modules` (`npm ci`) | `postgres://korant:korant@127.0.0.1:55432/korant_test` üzerinden Node `pg` ile `{"ok": 1, "db": "korant_test"}` sorgusu doğrulandı |
| **Python + `scipy`** | `Python 3.12.16`, `scipy 1.18.1` | `scipy.stats.t.ppf(0.975, 15) = 2.131449545559776` (`T975_15 = 2.131449545559323` ile fark `4.53e-13`) |
| **`ffmpeg`** | `6.1.1-3ubuntu5` | `ffmpeg -version` doğrulandı (`test/birim/ses_denetim.mjs` hazır) |
| **Node.js ve araçlar** | `Node v22.23.5`, `esbuild 0.28.2`, `acorn 8.18.0`, `acorn-walk 8.3.5`, `playwright 1.51.1` (`/tmp/npm-tools/node_modules`) | Sürümler birebir doğrulandı |
| **H1 CLI arayüzleri** | `manifest_yap.py`, `girdi_yap.py`, `h1_kos.py`, `h1_dogrula.py` | Tümü `--help` hatasız döndü |
| **Tarihsel replay (v93)** | `node test/uyum/replay_kayit.mjs` (`61a62b7` / motor `93`) | **`1024/1024` eşit**, `gecti: true`, `hata_sayisi: 0` |

## 3. Aday SHA Kesinleştikten Sonra Tek Komutluk Çalıştırma Reçetesi

Opus geçerli aday SHA'sını (`<ADAY_SHA>`) bildirince `/home/antigravity/korant-b2-temiz` içinde sırayla çalıştırılacak hazır komutlar (VM 2 vCPU olduğu için `--jobs 2` kullanılmalıdır):

```bash
# 0) Temiz çalışma ağacını kesin aday SHA'ya al
git -C /home/antigravity/korant-b2-temiz fetch origin
git -C /home/antigravity/korant-b2-temiz checkout --detach <ADAY_SHA>
npm --prefix /home/antigravity/korant-b2-temiz/sunucu ci --no-audit --no-fund
git -C /home/antigravity/korant-b2-temiz status -s   # boş olmalı

# 1) H1 1.024 açık yörünge provası (ağaç dışı çıktı; gizli holdout kullanılmaz)
mkdir -p /tmp/h1_acik_prova
cd /home/antigravity/korant-b2-temiz
python3 tools/kabul/h1/manifest_yap.py --kip acik_prova --snapshot-savas 64 > /tmp/h1_acik_prova/aday_manifest.json
# Açık geliştirici tohumları TOHUM_KAYDI.json'daki h1 açık prova kayıtlarından üretilir (ekonomi 810000001+2M*16, koz_kafes 845000001)
python3 tools/kabul/h1/girdi_yap.py --manifest /tmp/h1_acik_prova/aday_manifest.json --tohumlar <acik_tohum_dosyasi.json> > /tmp/h1_acik_prova/paket.json
python3 tools/kabul/h1/h1_kos.py /tmp/h1_acik_prova/kosu --kip acik_prova --manifest /tmp/h1_acik_prova/aday_manifest.json --girdi /tmp/h1_acik_prova/paket.json --jobs 2
python3 tools/kabul/h1/h1_dogrula.py /tmp/h1_acik_prova/kosu --kaynak /home/antigravity/korant-b2-temiz --iddia acik_prova --cikti /tmp/h1_acik_prova/analiz.json

# 2) Gerçek PostgreSQL 16 dahil geliştirici regresyonu + tarihsel replay + B2 girdi eşitliği
bash test/sunucu/pg-hazirla.sh
bash test/calistir.sh
node test/uyum/replay_kayit.mjs
python3 tools/kabul/b2_girdi_esitligi.py
/usr/lib/postgresql/16/bin/pg_ctl -D /tmp/korant-pg stop -m fast
```
