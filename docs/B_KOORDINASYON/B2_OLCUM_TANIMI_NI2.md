# B2 Ölçüm Tanımı ve Görev Atama Kararı (NI-1, NI-2 / CX-3)

> **08.12.2026 — REV04 YÜRÜRLÜKTE (kullanıcı onayı).** [Bağlayıcı REV04 kararı](B2_KARAR_REV04_KABUL.md), bu dosyadaki çelişen R28/R29/NT/0-ihlal/S1/Köz/yetki hükümlerine üstün gelir. Eski kayıtlar tarihsel korunur. KS1 ve R29 v2 teknik uygulaması henüz tamamlanmadı; yeni ölçüm sonucu veya PASS iddiası yok. Batu yalnız grafik + açık iş kaydı + özel şerhli B6-Ara Yapıt; Opus kapalı, Batu tek entegratör, izole teknik destek. B3/B4/B5/B6 ve bağımsızlık, güvenlik, yayın sınırları korunur.


- **Karar Tarihi:** 2026-12-03
- **Yayımlayan:** Neon (V4.2 tek entegratör / ortak koordinasyon yazarı)
- **Dayanak:** GPT teknik tercihi + kullanıcı onayı; Opus kayıtları `3227a668ee69e79094e95a84ee3910adf2ccc95b` / `0d026c0e787403c55781ebfefefed7a78b9857b5` (`team-b/opus-balance`) ve Codex kaydı `fa943c685b2824c7ab3a53645a625452c2f7ea7b` (`team-b/codex-economy`).
- **Durum:** B2 **ERKEN KABUL EDİLMEDİ** — geliştirme ve kalibrasyon devam ediyor; V4.2 hükümleri aynen geçerlidir.

## 1. NI-1 Dosya Sahipliği Atamaları (`DOSYA_SAHIPLIK.csv`)

| Dosya | Atanan Tek Sahip | Dal | Kapsam ve Sınır |
|---|---|---|---|
| `oyun-son/shared/meydan-denge.js` | **Opus** (`B2-01`) | `team-b/opus-balance` | Meydan düello/kurulum freni tabloları (`MEYDAN_DENGE`, `MEYDAN_UZMAN`, `MEYDAN_KURULUM`). Rehber metni, fren tavanı (`cap 0.2`), `ww=0` korunur. |
| `test/sunucu/savas_otorite.test.mjs` | **Codex** (`B2-TEST`) | `team-b/codex-economy` | Savaş otoritesi testindeki etkisiz assertion düzeltmesi ve sözleşme güçlendirmesi. |

## 2. NI-2 / CX-3 Ölçüm Tanımı Kararı: Seçenek (a) — **DONDURULDU (Dot KESİN KABUL)**

- **Seçilen Tanım:** **GPT teknik tercihi `(a)` seçeneği** — R28/R29 test ve kalibrasyon koşucularında nadir/eşsiz eşya yan statları gerçek oyun dağılımına uygun biçimde, **deterministik `örnek × yuva` tohumlarıyla** örneklenecektir.
- **Dot Kesin Kabul ve Dondurma Kaydı:**
  - **Kabul Kararı:** **Dot KESİN KABUL** — `0c24d834a5ee2cdff6852e124929404498426bf9` koşucusu ve `6f23ca0855a5766485a0682bdd0a2b240f949dcf` ham kanıtı (`docs/B_KOORDINASYON_ROL/codex/kanit/ni2a-*`) bağımsız olarak doğrulandı.
  - **Ölçüm Tanımı Durumu:** **DONDURULDU.** Bundan sonraki tüm B2 kalibrasyon, birleşik kabul (Sonnet alt ajanı) ve bağımsız holdout (GPT/Dot) koşuları aşağıda SHA-256'ları dondurulan `0c24d83` koşucularıyla yürütülür.
  - **Birleşik Kabul Kilidi:** Opus (`team-b/opus-balance`) ve Codex (`team-b/codex-economy`) adayları tamamlanmadan birleşik kabul başlatılmaz.
- **Dondurulmuş Koşucu SHA-256 Tablosu (`0c24d834a5ee2cdff6852e124929404498426bf9`):**

| Dosya | Dondurulmuş SHA-256 (`0c24d83`) | Doğrulama |
|---|---|---|
| `test/denge/r28_actual.mjs` | `56b1a7375da24f0d8bd3917068d9eea8ba4e8c33c2ede9551f0bb82bde8cfa16` | Dot KESİN KABUL |
| `tools/denge/meydan_kalibre.mjs` | `82376710304b41f850f753e051790976afcbaf40e01656cba8a57349fcb648bb` | Dot KESİN KABUL |
| `test/denge/kabul.py` | `c23fa2cf52984ff00e1beabd04b9f5d249f20e1bf95436d62af95d3327279944` | Dot KESİN KABUL |
| `test/denge/kabul_altyapi.mjs` | `ab14bd930021cac2501fb0d64a6aace908fb60d166ed625ffa03b3fb049cc9b2` | Dot KESİN KABUL |
| `test/denge/kabul_test.py` | `f8b8c3d4818d1e6efebe0c3f0fac7e5ff7bd0f4d0967fc175ee930ea771da356` | Dot KESİN KABUL |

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

1. **Köz toplam katkısı:** Geliştirici ölçümü (`977600001`, 73.728 baskın) `2,5031` (%95 GA `1,3216–9,9810`), kabul bandı `0,95–1,05` dışında. Açık görev olarak kalır; 256 yörüngelik yeni kalibrasyon (`8d87e84` shard 2/4) sürüyor.
2. **Sv65 Nadir +7/+5 eşya katkısı:** Eşya ve toplam Köz birleşik çözümünde özgün bant içinde kanıtlanacak.
3. **Savaş otoritesi testi (`test/sunucu/savas_otorite.test.mjs`):** `b6bd019` / kanıt `354326f` (`777217e734743fb6cb27e686cb297e46c645806b5177fe025b7984297fd1ebdc`) dalda hazır; birleşimde doğrulanacak.
4. **NI-2/CX-3 (a) koşucu düzeltmesi:** **TAMAMLANDI VE DONDURULDU** (`0c24d83` + `6f23ca0`, Dot KESİN KABUL).

## 4. Bağımsız Holdout Taahhüdü ve Etkin Girdi Kimlikleri

- **Eski Holdout Taahhüdü (`B2_BIRLESIK_HOLDOUT_NI2A` — GEÇERSİZ, silinmedi):**
  `83c6ca1bf0302362ebfd142b9dbfd9b9c0dc4f179cafae2ba9294ced48e2e0ef`
  *(Dot'un tespitine göre `kabul.py` tohum aralığıyla uyumsuz olduğu için `KOSU_KAYDI.csv` içinde silinmeden `GEÇERSİZ` olarak işaretlendi.)*
- **Etkin İkame Bağımsız Holdout Taahhüdü (`B2_BIRLESIK_HOLDOUT_NI2A_V2`, `02835df` — GEÇERLİ):**
  `ba30599b305a12cf0ae3d0684b7b380aab5a43b8f57ecfb99b758b735ce71f75`
  *(Tohumlar kapalı kalacak; istenmez ve repoya yazılmaz.)*

### Etkin Girdi Kimlikleri (Taban `6854423463f18d4d544b8460b22f137935c41d5f` / İkame Holdout `02835df42dbe357a1c39883e8cbd7d7f88e5dbc0`)

| Girdi | SHA-256 / Commit Kimliği | Not |
|---|---|---|
| Dondurulmuş B1 kaynak tabanı | `6854423463f18d4d544b8460b22f137935c41d5f` | `team-b/integration` oyun ağacı değişmedi |
| V4.2 Protokol (`docs/B_KOORDINASYON/PROTOKOL.md`) | `f870f13b5e5493dc1602b229bb5fd2a946a5f93ad6bae4e0d27a0966eace7268` | Aynen geçerli |
| NI-2(a) dondurulmuş koşucu commit'i | `0c24d834a5ee2cdff6852e124929404498426bf9` | Dot KESİN KABUL |
| NI-2(a) doğrulanmış ham kanıt commit'i | `6f23ca0855a5766485a0682bdd0a2b240f949dcf` | Dot KESİN KABUL (`kanit/ni2a-*`) |
| Opus güncel referansı (`team-b/opus-balance`) | `3227a668ee69e79094e95a84ee3910adf2ccc95b` / `0d026c0e787403c55781ebfefefed7a78b9857b5` | `0c24d83` ile kalibrasyon bekleniyor |
| Codex güncel referansı (`team-b/codex-economy`) | `8d87e84` (`b6bd019` NI-1, `0c24d83`/`6f23ca0` NI-2a) | Toplam Köz shard 2/4 sürüyor |
| `oyun-son/shared/meydan-denge.js` (taban) | `dff74cd5d86c4ffcd5edb1d074f866fa1f4c0f8c2ad3c516392331a2576b2ee1` | NI-1 → Opus |
| `oyun-son/shared/items.js` (taban) | `2590d745f8df622f869e4769c526ff73d19d80be5e1213b2eb0c1f1ceab5d74f` | Codex; jamadar/arbalet çift telafi yok |
| `oyun-son/shared/katki.js` (taban) | `cea969282a10753161748fd2e16262df2fe8d144dd0bc8aac56a70bee8df1df7` | Codex; Köz açık görev |
| `test/sunucu/savas_otorite.test.mjs` (`b6bd019`) | `777217e734743fb6cb27e686cb297e46c645806b5177fe025b7984297fd1ebdc` | NI-1 → Codex (taban `3386d8b5`) |
| `test/denge/R28_HEDEFLERI.json` (özgün eşik) | `3cbfc2f1c30dec8bb3f8ba864f8f215d796dd2cf8593ff7206122dc69844743e` | Korunur |
| `test/denge/R29_META_OLCUTU.json` (özgün eşik) | `30c2cc8f0489fe696d51ad2b3d268aaf87ec348805697bf067d92cc8329b4424` | Korunur |
| `test/denge/evidence/fixtures_default.json` | `077686d41cb224c2ac1b74cae47f1677d2aca9525792cdc75cbf8e33a505f874` | Eşit bütçe korunur |
| `test/denge/evidence/fixtures_alt.json` | `aed0774f6dbfa77666c4404bc4ae1d7ec729e1b5b8c9a660f1dbd9ffc37fdcfe` | Eşit bütçe korunur |
| `test/denge/evidence/fixtures_offense.json` | `e520ae80dc896f89d9f7dc2c03aede70d3a5f51f5232ed31d6cfa11c9f8981ae` | Eşit bütçe korunur |
