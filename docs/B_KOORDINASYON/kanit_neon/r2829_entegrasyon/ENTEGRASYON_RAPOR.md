# R28/R29 REV04 — T2 tamamlama ve birleşik aday entegrasyonu (09.12.2026)

- **Yürüten:** Claude Opus 5.5 (Antigravity/Neon devri sonrası entegratör; kullanıcının 08.12 açık talimatıyla Opus devir paketi ve T2 devralındı). Geliştirici ölçümüdür; `independent_acceptance:false`, holdout BLOCKED.

## 1. Devir paketi
`KORANT_R2829_REV04_EK_DEVIR.zip` (Opus `9206c28`): `MANIFEST_SHA256.txt` 52/52 OK. ZIP ağaca alınmadı (Opus dalında duruyor; içeriği depoda).

## 2. T2 — FAIL (R28 PASS, R29 3 ihlal)
Ayrıntı: `docs/B_KOORDINASYON/rev04_r2829/00_SONUC.md` §9 ve `kanit/T2/`.

## 3. KIT_URUN=1 / KIT_URUN=2
- `team-b/batu-devam` `kitsecici.js`'e hiç dokunmamıştı (ortak taban `859ef66`, `KIT_URUN=2`). `KIT_URUN=1`, Opus `8c0c8c4`'teki 07.12 Ö2 kararıdır (v2→v1 kontrollü dönüş; v2 kodu replay izi için korunur).
- T1, H3/H4 ve T2 kanıtlarının tamamı `KIT_URUN=1` içindir; `KIT_URUN=2` için REV04 tam ölçümü yok ve yeni tam hak kalmadı. **Birleşik ürün `KIT_URUN=1`** (Opus `kitsecici.js` blob `e17f84d7`).
- Eski kayıtlar etkilenmez (kayıtlı kurulum tam yetenek listesini taşır): `replay_kayit` 1024/1024.

## 4. Birleşim
1. `origin/claude/opus-55-developer-prep-5qkdws` (`9206c28`) → tek çakışma `tools/kabul/b2_girdi_esitligi.py` (iki tarafın girdi listeleri birleştirildi).
2. `origin/team-b/gpt-koz-rev04` (`f318e7e`) → çakışmasız; KS1 Opus'takiyle aynı. `b2_girdi_esitligi_rev04.patch` içeriği Opus birleşimiyle geldi; eksik `test/pve/b2_h1_dogrulayici_test.py` girdisi eklendi.
3. Paket yenilendi → `pk-oyun-ff7f108248.js` (paket tazeliği GEÇTİ, yayın 498/511).

## 5. T2 kanıtının birleşik adaya devri — bayt eşdeğerliği
- Etkin girdi farkı (147 girdi): 20 fark; R28/R29 ölçüm girdilerinde yalnız `shared/{content,metaops,world}.js` (Faz 2: +120 enerji, çevrimiçi ödül sayacı, bot DM). Koşucular `world.js`'i yüklemez. Diğer 17 fark H1/Köz/ekonomi zinciri (bu dal + GPT; kendi testleriyle doğrulandı). [`girdi_fark_T2aday_birlesik.txt`](./girdi_fark_T2aday_birlesik.txt)
- Ön kayıt ([`ESDEGERLIK_ON_KAYIT.md`](./ESDEGERLIK_ON_KAYIT.md), `8fa4874`, T2 sürerken itildi): 12 kayıt noktası aynı komut/ortam/tohumla birleşik ağaçta yeniden koşuldu → **12/12 `raw_sha256` eşit** ([`esdegerlik.json`](./esdegerlik.json)). T2 sonucu (R28 PASS / R29 FAIL) birleşik aday için geçerlidir.
- Not: `kabul.py` girdi özeti (`inputs_hash`) bu üç dosya nedeniyle farklıdır; defter kimliği T2 adayına aittir. Bu, yeni ölçüm değildir.

## 6. Açık (Fable / kullanıcı kararı)
- **B2 R29 kapısı FAIL**, REV04 hakları tükendi. REV03 §3 gereği zorunlu kapı çözülemediğinde kullanıcı karar noktası. Yeni denge geliştirmesi/kalibrasyon bu oturumda yapılmadı.
- A3 ürün değişikliği (`meydan-denge.js`, 16 satır) birleşik adayda duruyor; geri almak gerekirse `rev04_r2829/ek/A3_oyun-son.patch` ters uygulanır (T1 ürün durumu; 6 ihlal).
