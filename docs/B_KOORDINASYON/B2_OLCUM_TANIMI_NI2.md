# B2 Ölçüm Tanımı ve Görev Atama Kararı (NI-1, NI-2 / CX-3)

- **Karar Tarihi:** 2026-12-03
- **Yayımlayan:** Neon (V4.2 tek entegratör / ortak koordinasyon yazarı)
- **Dayanak:** GPT teknik tercihi + kullanıcı onayı; Opus kayıtları `3227a668ee69e79094e95a84ee3910adf2ccc95b` / `0d026c0e787403c55781ebfefefed7a78b9857b5` (`team-b/opus-balance`) ve Codex kaydı `fa943c685b2824c7ab3a53645a625452c2f7ea7b` (`team-b/codex-economy`).
- **Durum:** B2 **ERKEN KABUL EDİLMEDİ** — geliştirme ve kalibrasyon devam ediyor; V4.2 hükümleri aynen geçerlidir.

## 1. NI-1 Dosya Sahipliği Atamaları (`DOSYA_SAHIPLIK.csv`)

| Dosya | Atanan Tek Sahip | Dal | Kapsam ve Sınır |
|---|---|---|---|
| `oyun-son/shared/meydan-denge.js` | **Opus** (`B2-01`) | `team-b/opus-balance` | Meydan düello/kurulum freni tabloları (`MEYDAN_DENGE`, `MEYDAN_UZMAN`, `MEYDAN_KURULUM`). Rehber metni, fren tavanı (`cap 0.2`), `ww=0` korunur. |
| `test/sunucu/savas_otorite.test.mjs` | **Codex** (`B2-TEST`) | `team-b/codex-economy` | Savaş otoritesi testindeki etkisiz assertion düzeltmesi ve sözleşme güçlendirmesi. |

## 2. NI-2 / CX-3 Ölçüm Tanımı Kararı: Seçenek (a)

- **Seçilen Tanım:** **GPT teknik tercihi `(a)` seçeneği** — R28/R29 test ve kalibrasyon koşucularında nadir/eşsiz eşya yan statları gerçek oyun dağılımına uygun biçimde, **deterministik `örnek × yuva` tohumlarıyla** örneklenecektir.
- **Dondurma Akışı:**
  1. **Codex (`team-b/codex-economy`)** koşucuları (`test/denge/r28_actual.mjs`, `tools/denge/meydan_kalibre.mjs` ve ilgili doğrulama betikleri) `(a)` tanımına göre deterministik `örnek × yuva` tohumlamasıyla düzeltir ve ham doğrulama kanıtıyla paylaşır.
  2. **Dot doğrulamasıyla** ölçüm tanımı ve koşucu karması dondurulur (`KOSU_KAYDI.csv` üzerinde güncellenir).
  3. **Opus (`team-b/opus-balance`)** yeni `(a)` düzeneğiyle kalibrasyonunu (`MEYDAN_UZMAN`, `MEYDAN_KURULUM` vb.) tamamlar.
- **Değişmeyecek Kabul Değişmezleri:**
  - Eşit bütçe fikstürleri (`5.184`),
  - R28 ve R29 ayrı `54×200` tam kapsam,
  - Seçim tohumları (R29 ≥ 10 ayrı seçim tohumu, tekil turnuva satırları ve ara matris doğrulaması),
  - Özgün eşikler (`test/denge/R28_HEDEFLERI.json`, `test/denge/R29_META_OLCUTU.json`),
  - `45` solo aktör hamlesi.
- **Kesin Yasaklar:**
  - **B0 tarihsel kanıtına (`docs/B0_R28_R29_KANIT/`, `d2c80dd`) dokunulmaz** ve B0 yeniden koşulmaz.
  - **B2-A2 (`aday/B2-A2_kurulum_12_59.json`) doğrudan üretime alınmaz** (sabit yan-stat zarı yapıntısına kalibre edildiği için askıda/reddedilmiştir).
  - **Jamadar / arbalet (CX-1 / CX-2) için çift taraflı telafi yapılmaz** (ne `items.js` tarafında ne savaş tablolarında çift düzeltme yapılmaz).

## 3. Codex Açık Zorunlu Görevleri (Kapanmadan B2 Kabul Edilmez)

1. **Köz toplam katkısı:** Geliştirici ölçümü (`977600001`, 73.728 baskın) `2,5031` (%95 GA `1,3216–9,9810`), kabul bandı `0,95–1,05` dışında. Açık görev olarak kalır; güvenilir ve kanıtlı çözüm geliştirilir.
2. **Sv65 Nadir +7/+5 eşya katkısı:** Geliştirici ölçümü (`975600001`/`975600002`) %95 GA `1,141–1,159`, alt sınırı kesiyor. Açık görev olarak kalır; güvenilir çözüm geliştirilir.
3. **Savaş otoritesi testi (`test/sunucu/savas_otorite.test.mjs`):** Etkisiz assertion düzeltmesi (NI-1).
4. **NI-2/CX-3 (a) koşucu düzeltmesi:** `test/denge/r28_actual.mjs` ve `tools/denge/meydan_kalibre.mjs` deterministik `örnek × yuva` yan stat örneklemesi.

## 4. Bağımsız Holdout Taahhüdü ve Etkin Girdi Kimlikleri

- **Eski Holdout Taahhüdü (`B2_BIRLESIK_HOLDOUT_NI2A` — GEÇERSİZ, silinmedi):**
  `83c6ca1bf0302362ebfd142b9dbfd9b9c0dc4f179cafae2ba9294ced48e2e0ef`
  *(Dot'un tespitine göre `kabul.py` tohum aralığıyla uyumsuz olduğu için `KOSU_KAYDI.csv` içinde silinmeden `GEÇERSİZ` olarak işaretlendi.)*
- **Etkin İkame Bağımsız Holdout Taahhüdü (`B2_BIRLESIK_HOLDOUT_NI2A_V2` — SHA-256, `KOSU_KAYDI.csv`):**
  `ba30599b305a12cf0ae3d0684b7b380aab5a43b8f57ecfb99b758b735ce71f75`
  *(Tohumların kendisi istenmez ve repoya yazılmaz; yalnızca taahhüt karması kaydedilir.)*

### Etkin Girdi Kimlikleri (Taban `6854423463f18d4d544b8460b22f137935c41d5f` / Belge HEAD `22b8db8546becc6d4d3f4bd49bd1dcd4f718beba`)

| Girdi | SHA-256 / Commit Kimliği | Not |
|---|---|---|
| Dondurulmuş B1 kaynak tabanı | `6854423463f18d4d544b8460b22f137935c41d5f` | `team-b/integration` oyun ağacı değişmedi |
| V4.2 Protokol (`docs/B_KOORDINASYON/PROTOKOL.md`) | `f870f13b5e5493dc1602b229bb5fd2a946a5f93ad6bae4e0d27a0966eace7268` | Aynen geçerli |
| Opus referans kayıtları (`team-b/opus-balance`) | `3227a668ee69e79094e95a84ee3910adf2ccc95b` / `0d026c0e787403c55781ebfefefed7a78b9857b5` | K5/K7 bulguları, NI-1/NI-2/CX-3 |
| Codex referans kaydı (`team-b/codex-economy`) | `fa943c685b2824c7ab3a53645a625452c2f7ea7b` (checkpoint `c7b3f0189adc15d375b812a80a4e340cdd9b6317`) | Geliştirici ekonomi/Köz/PG/R29 kanıtı |
| `oyun-son/shared/meydan-denge.js` (taban) | `dff74cd5d86c4ffcd5edb1d074f866fa1f4c0f8c2ad3c516392331a2576b2ee1` | NI-1 → Opus |
| `oyun-son/shared/items.js` (taban) | `2590d745f8df622f869e4769c526ff73d19d80be5e1213b2eb0c1f1ceab5d74f` | Codex; jamadar/arbalet çift telafi yok |
| `oyun-son/shared/katki.js` (taban) | `cea969282a10753161748fd2e16262df2fe8d144dd0bc8aac56a70bee8df1df7` | Codex; Köz açık görev |
| `test/sunucu/savas_otorite.test.mjs` (taban) | `3386d8b53985906dd440e105e73beeb39354a7f6cf61836a32eff0146961649b` | NI-1 → Codex |
| `test/denge/r28_actual.mjs` (taban, eski sabit zar) | `cd08310eff6edb2ccf985b603ec0d382b8d39036217e7e93f73f6a6c34ed6aff` | NI-2(a) ile Codex güncelleyecek + Dot donduracak |
| `tools/denge/meydan_kalibre.mjs` (taban, eski sabit zar) | `a5c1c498faf806d870c732d7468915dacb2ace44d69f00875c0603cca59e824b` | NI-2(a) ile Codex güncelleyecek + Dot donduracak |
| `test/denge/R28_HEDEFLERI.json` (özgün eşik) | `3cbfc2f1c30dec8bb3f8ba864f8f215d796dd2cf8593ff7206122dc69844743e` | Korunur |
| `test/denge/R29_META_OLCUTU.json` (özgün eşik) | `30c2cc8f0489fe696d51ad2b3d268aaf87ec348805697bf067d92cc8329b4424` | Korunur |
| `test/denge/evidence/fixtures_default.json` | `077686d41cb224c2ac1b74cae47f1677d2aca9525792cdc75cbf8e33a505f874` | Eşit bütçe korunur |
| `test/denge/evidence/fixtures_alt.json` | `aed0774f6dbfa77666c4404bc4ae1d7ec729e1b5b8c9a660f1dbd9ffc37fdcfe` | Eşit bütçe korunur |
| `test/denge/evidence/fixtures_offense.json` | `e520ae80dc896f89d9f7dc2c03aede70d3a5f51f5232ed31d6cfa11c9f8981ae` | Eşit bütçe korunur |
