# KORANT ONLINE V51 — B3 DALGA 2–3 HAZIRLIK, 3 PİLOT PROTOTİP VE VARLIK DENETİM RAPORU (NEON)

- **Tarih:** 4 Aralık 2026
- **Hazırlık Dalı:** `team-b/b3-dalga2-hazirlik` (bağımsız çekirdek kabulü süren `team-b/b3-dalga1` @ `bc7ed84` dalından izole)
- **Dayanak Plan:** [`B3_TEK_SEFER_ANA_UYGULAMA_PLANI.md`](./B3_TEK_SEFER_ANA_UYGULAMA_PLANI.md) · GPT `6d7dc51` (`B3_108_TEK_SEFER_UYGULAMA_PLANI.md`) · GPT `b25d3e1` (`B3_CODEX_HAM_KANIT_DELTA_VE_NEON_DEVIR.md`)
- **Kapsam:** Kalan **102 ekran** (`Dalga 2: 46` + `Dalga 3: 56`) için ortak 9-slice bileşen katmanı, 24 onaylı Dalga 2–3 WebP varlık dönüşümü, **3 Pilot prototip** (`Han`, `Oyuncu Pazarı`, `Karakter` + `Yetenekler`), `P35-085/086` Savaş HUD açılış çakışma giderimi (`combat.js`) ve toplu eksik varlık denetimi.

---

## 1. Toplu Varlık Envanteri ve Eksik Varlık Kararı

- **Mevcut görsel varlık havuzu (doğrulandı):**
  - `oyun-son/img/p35/*.webp`: `26` temel P35 çerçeve/bileşen WebP
  - `oyun-son/img/p35/b3/*.webp`: `42` Çekirdek + GPT onaylı `6` kayıpsız WebP (`liste_satir`, `ilerleme_ray`, `ilerleme_dolgu_altin`, `kompakt_baslik` × 2 halk)
  - `oyun-son/img/p35/b3/d2/*.webp`: `24` yeni dönüştürülmüş Dalga 2–3 WebP varlığı (`3.513.351 B → 488.554 B`, `%86,1` boyut tasarrufu; tam SHA-256 dökümü: [`b3_dalga23_varlik_manifest.json`](./b3_dalga23_varlik_manifest.json))
  - Oyun içi mevcut sahne/ikon setleri: `oyun-son/img/p27/`, `oyun-son/img/p28/`, `oyun-son/img/v51_armalar/`, `oyun-son/img/items3d/`, `oyun-son/img/kd/`, `oyun-son/img/ik/`
- **24 Dalga 2–3 WebP kapsamı (`oyun-son/img/p35/b3/d2/`):**
  - *Kader Çarkı:* `Ortak_kader_carki_disk.webp`, `Ortak_kader_carki_ibresi.webp`
  - *Yetenek Ağacı & PvE:* `Ortak_yetenek_dugum_aktif_v2.webp`, `Ortak_yetenek_dugum_kilitli_v2.webp`, `Ortak_pve_boss_dugum_cerceve.webp`
  - *Diyalog & Parşömen:* `Ortak_diyalog_kutusu_9slice.webp`, `Ortak_posta_parsomen_v2.webp`, `Ortak_posta_muhur_ikon.webp`, `Ortak_rehber_parsomen_9slice.webp`
  - *Diyar Haritası:* `Ortak_diyar_haritasi_cerceve_seffaf.webp`, `Ortak_harita_isaret_elentha.webp`, `Ortak_harita_isaret_kragmir.webp`, `Ortak_harita_isaret_catisma.webp`
  - *Savaş HUD & VS:* `Elentha/Kragmir_savas_portre_cerceve.webp`, `Ortak_savas_yetenek_seridi_9slice.webp`, `Ortak_savas_dalga_rozet_9slice.webp`, `Ortak_vs_yazisiz_arma.webp`, `Elentha/Kragmir_vs_oyuncu_plaka_9slice.webp`
  - *Sunucu Seçimi & Dil:* `Ortak_sunucu_panel_9slice.webp`, `Ortak_sunucu_satir_aktif_9slice.webp`, `Ortak_sunucu_satir_pasif_9slice.webp`, `Ortak_dil_secici_rozet.webp`
- **Toplu Eksik Varlık Kararı:** **0 kanıtlanmış yeni grafik eksiği.** 108 özgün ekranın tamamı mevcut onaylı varlıklar + `b3/` + `b3/d2/` WebP katmanıyla kapsanmıştır. Gereksiz yeni Gemini görsel üretimi açılmamıştır.

---

## 2. Ortak Bileşen ve Halk Kimliği Katmanı (`oyun-son/css/p35-kit.css`)

- Tüm Dalga 2–3 ve 3 Pilot kuralları doğrudan `oyun-son/css/p35-kit.css` (L535–780) içine birleştirilmiştir:
  - `esbuild` uyarı sayısı: **`0`** (`paketle.mjs` doğrulandı)
  - `index.html` değişikliği: **`0`**
  - `?p35=0` tam geri dönüş (rollback) uyumu: **`%100`** (`body.p35-on` kapsamı)
- **Ortak 9-slice token'ları:** `--b3-row-9s`, `--b3-prog-track`, `--b3-prog-fill` (`%0` doluluk gizli), `--b3-head-compact`, `--b3-skill-on`, `--b3-skill-off`, `--b3-pve-boss`, `--b3-dialog-9s`, `--b3-guide-parch`.
- **İki Halk Kimliği (Ortak İşlevsel Geometri):**
  - **Elentha (`f-sancak`):** Altın / lacivert / taş 9-slice çerçeve ve kompakt başlıklar.
  - **Kragmir (`f-ocak`):** Koyu demir / bordo / kontrollü kor 9-slice çerçeve ve kompakt başlıklar.
- **102 Ekran Grup Hazırlığı:**
  - *İç mekân binaları:* `Han`, `Ahır`, `Zafer Anıtı` (`.korant-modal` `.kb-bg` tam sahne + `.icm-goz` "Mekânı gör" + `44×44` üst düğmeler + yarı-saydam 9-slice `.kb-pan`).
  - *Şehir üstü kompakt pencereler:* `Oyuncu Pazarı`, `Dükkan`, `Tüccar`, `İksirci`, `Zindan/Sefer` (şehir arka planı korunur, `#win` kompakt 9-slice).
  - *Bağımsız oyun menüleri:* `Karakter`, `Yetenekler` (`v2` `44×44` düğümler), `Görevler`, `Klan`, `Kervan`, `Posta/Rehber` (parşömen 9-slice + mühür).
  - *Diyalog ve özel durumlar:* `Öğretici`/`Yashka` NPC diyalogları (`Ortak_diyalog_kutusu_9slice.webp`), PvE Boss düğümleri (`Ortak_pve_boss_dugum_cerceve.webp`), genel `44×44` dokunma ve `word-break: keep-all` kelime kırılma koruması.

---

## 3. Üç Pilot Prototip ve Savaş HUD Açılış Düzeltmesi

1. **Pilot 1 — Han (`P35-029/030`, İç Mekân):**
   - Gerçek iç mekân sahnesi (`.kb-bg`) ve "Mekânı gör" göz düğmesi (`.icm-goz`) korundu; `.kb-pan` `42 fill` 9-slice çerçeve, `.kh-hanci` ve `.kh-card` satırları, `.kb-top button` `44×44` doğrulandı (`cards: 4`, `minBtn: 44`, `hasInterior: true`, `hasEye: true`).
2. **Pilot 2 — Oyuncu Pazarı (`P35-067/068`, Şehir Üstü Kompakt Pencere):**
   - Şehir arka planı korundu (`noInterior: true`), `.pz-sub button` `44×44` (`tabs: 7`, `minTab: 44`), kapatma düğmesi `44×44` (`xMin: 44`), nadirlik renk ayrımı (`g0/g1/g2`) ve `.pz-sellbox` uygulandı.
3. **Pilot 3 — Karakter (`P35-041/042`) + Yetenekler (`P35-107/108`, Bağımsız Menü):**
   - Karakter kuşanma/stat/çanta düzeni (`slots: 13`, `xMin: 44`) ve Yetenek Ağacı `v2` aktif/kilitli düğüm varlıkları (`nodes: 28`, `minNode: 44`, `hasV2Asset: true`) doğrulandı.
4. **Savaş HUD Açılış Çakışma Giderimi (`P35-085/086`, `oyun-son/js/combat.js:189-204`):**
   - Bölge açılış kartı (`.bopen`) süresi `1150ms` olarak dengelendi; `.bopen` görünürken gelen tur/durum şeridi (`.banner`, örn. `AÇILIŞ TURU`) `world.token` korumasıyla `1200ms` ertelenerek sıraya alındı.
   - `667×375` her iki halkta canlı ölçüm: `sawBopen: true`, `sawBanner: true`, **`maxOverlap: 0`**.

---

## 4. Pilot Doğrulama Kanıtları (`b3_pilot_kanit/`)

- **Özet JSON:** [`b3_pilot_kanit/pilot_ozet.json`](./b3_pilot_kanit/pilot_ozet.json) — **`allOk: true`**, `errs: []`
- **Doğrulanan matris (`4` bağlam):** `Elentha (sancak)` ve `Kragmir (ocak)` × `880×406` ve `667×375`
- **Bütünlük:** [`b3_pilot_kanit/SHA256SUMS`](./b3_pilot_kanit/SHA256SUMS) (`sha256sum -c` %100 OK)

---

## 5. V4.2 Kapı Uyumu ve Canlı Uygulamaya Hazırlık

- **İzolasyon:** `team-b/b3-dalga1` (`bc7ed84`) dalına dokunulmadı; tamamlanan çekirdek testleri tekrarlanmadı.
- **Sınırlar:** B2, A ekibi, Opus ses/animasyon dosyaları, `index.html`, `pk-*` paket çıktıları ve B4/B5 (`WAIT_USER_B5`) alanlarına müdahale edilmedi.
- **Bağımsız Çekirdek ACCEPT geldiğinde:** `team-b/b3-dalga2-hazirlik` doğrudan Dalga 2–3 canlı uygulama ve tam matris doğrulama (`880×406`, `667×375`, `412×915`, TR/EN) aşamasına geçmeye hazırdır.
