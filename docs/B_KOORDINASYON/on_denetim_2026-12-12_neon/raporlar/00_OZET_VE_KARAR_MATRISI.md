# KORANT ONLINE V51 — YÖNETİCİ ÖZETİ, KAPSAM VE KARAR MATRİSİ (`00`)

> [!IMPORTANT]
> **ÖN DENETİM ŞERHİ (`independent_acceptance: false`, `p8_ready: false`):** Bu çalışma Korant Online V51'in kapsamlı bağımsız mekanik/ekonomi **ön denetimidir**; nihai P8 kabulü değildir. `arena_liste_esit` (`RC=1`) vb. kırık testler, PostgreSQL (`SKIP DATABASE_URL yok`), açılmamış P9-D gizli holdout girdileri, `Fable REV04` süren görselleri ve Neon'un `36` geçmiş katkı dosyasındaki `KATKI_CATISMASI` sınırı nedeniyle nihai kabul verilmez.

* **Sabitlenen Ürün SHA'sı (`team-b/batu-devam`):** `838032c7fb0c1309d8942c4b77d17b9a8b303c00` (`origin/team-b/batu-devam`: `c10df3363b086b0b4bcaf952c3b28a3847bdef2f` — `unity/` dışı tam parite)
* **Koordinasyon SHA'sı (`team-b/integration`):** `94d3f0b0f85f52ce0e389636d7583805973d94e`
* **Rapor Dalı:** `team-b/neon-mekanik-on-denetim` (oyun/test/araç koduna **0 satır** müdahale edildi)
* **R28 İstisnası:** `Sv36 ilk_hamle_skor = 55,008929 > 55` ham ölçümü ve kullanıcının `0,009` istisnası korunmuştur; yeni R28 kalibrasyonu başlatılmamıştır.
* **Alt Raporlar:** [01_SAVAS_VE_SINIF_DENGESI_RAPORU.md](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/raporlar/01_SAVAS_VE_SINIF_DENGESI_RAPORU.md) · [02_EKONOMI_VE_ILERLEME_RAPORU.md](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/raporlar/02_EKONOMI_VE_ILERLEME_RAPORU.md) · [03_ETKINLIKLER_VE_DIGER_SISTEMLER_RAPORU.md](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/raporlar/03_ETKINLIKLER_VE_DIGER_SISTEMLER_RAPORU.md) · [04_BULGU_KAYIT_DEFTERI.md](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/raporlar/04_BULGU_KAYIT_DEFTERI.md) · [05_KANIT_GECERLILIK_VE_KATKI_MATRISI.md](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/raporlar/05_KANIT_GECERLILIK_VE_KATKI_MATRISI.md) · [bulgular.json](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/raporlar/bulgular.json)

---

## 1. Yönetici Özeti ve Ön Çıkarım (`27` Bulgu: `9` Yüksek, `2` Orta-Yüksek, `11` Orta, `3` Düşük, `2` Bilgilendirme)

1. **Savaş / Sınıf / Ekipman (`SAV-01`..`SAV-11`):**
   * **Yüksek Etki Kusurlar:** Gerçek `battle.start` Meydan kurulumuna `pve: true` yetenekler (`otaci` 2/5, `bozan` 1/5) sızıp PvP'de kilitleniyor (`SAV-01`); `r=1` su verme (`SP_REFORGE`) R29 kapsamı dışında kaldığı için `Rare+7 r=1`'de `sur` `%25–30,4`'e çökerken `alaz` (`%58,9–76,8`) ve `bozan` (`%62,5–66,1`) eziyor, 60 KO/Paper zırhı + `u:ayazsiperi` ana statlarda donuyor (`SAV-02`); 8/8 uzmanlıkta `PATH_KIT` referansları ölü ve 24/203 yetenek erişilemez (`SAV-03`).
   * **Diğer Temel Bulgular:** `SPEED_OFF=true` ile `16` yetenek/`111` eşya/`4` set (dahil `priest:t7`) ölü ve `+96..+110` hayalet `power()` üretiyor (`SAV-04`); `grup.js` Sancak/Anıt'ta `otaci`/`bozan` çarpanları tanımsız (`%51,8` grup hücresi hedef dışı, `SAV-05`); silah baskınlıkları (`SAV-06`), `MAGE_AC_IGNORE=0.8` 3,27x zırh delme makası (`SAV-07`), `rSpear` zırh yokluğu (`SAV-08`), `4` EN eşya ad çakışması (`SAV-09`), kırık `arena_liste_esit RC=1` (`SAV-10`), `devsolucan 0/1` evre kaçırma + Kül Kulesi Kat 100–120 sınıf duvarı (`SAV-11`).

2. **Ekonomi & İlerleme (`EKO-01`..`EKO-09`):**
   * **4 XP Kademesi & Enerji:** Gerçek günlük tavan (`POLICY_CAP=100`) ile tüm sınıflar `Lv65`'e `29-30/26-27/23-24/20-21` günde (**10–12 gün erken**) ulaşıyor; sentetik `POLICY_CAP=70` altında bile `otaci (42/33)` ve `alaz/yaran (30)` `±1` dışında (`EKO-01`). `+120` seviye atlama enerjisi (`120->240->360`, `KATKI_CATISMASI`) erken günde `~2.977` birikim yapıyor (`EKO-02`).
   * **Örs, Pazar Tavanı & Keşif:** T7 Unique `+10` `dry` `30,12M` (MC p99 `133,22M`, `113,56` düşme) iken `guard.js` Pazar tavanları (`20M` unique / `3M` rare) kendi `fairValue` (`30,14M` / `4,71M`) değerinin altında kalıp `+10` satışını kilitliyor (`EKO-04`). Keşif `k15` saati `k4`'ten `1,59x–1,60x` yüksek (`k15x16` F2P Lv65'e geçerken `k15x4`/`aktif` Lv64'te kalıyor, `EKO-03`).
   * **H1/H2, K1–K4 & 12p/16r Defteri:** `b6/h1_n64` `23/23` SHA doğrulamalı (`kapi1=0,300359`), canlı `b2_h1_equal` `1536` satırda `K1=1,0000` ama `K2 Lv50=1,3494` (`EKO-08`). `28/28` işlik birleşik defter (`KATKI_CATISMASI`, açık `developer_fixture_only` tohumları) `gate3: true` ve `zero_received: 0` veriyor; ancak `monthly=0` ve `low-*` profillerde `%88-94` Akın bağımlılığı ile yoğun RNG (`+10` `d65..d352`) görülüyor (`EKO-09`).

3. **Etkinlikler, Döngüler & TR/EN (`ETK-01`..`ETK-07`):**
   * `kesif.claim` gönderilen `action.id`'yi kontrol etmediği için eski/sahte kimlikle sıradaki aktif keşfi tahsil edip kapatıyor (`ETK-01`).
   * `nobet.leave` iadesiz (`0`) çıktıktan sonra `nobet.key`'i tutarak `'joined'` vs `'not-joined'` çelişkisi yaratıyor (`ETK-02`).
   * `duyuru.js` akşam `21:00 TRT` Canlı Meydan turnuvasını pencere içinde kaçırıp ertesi gün `03:00 TRT`'de listeliyor (`ETK-03`); `rankper.perKey` UTC+3 yerine ham UTC kullandığı için gece `00:00–03:00 TRT`'de 3 saat geri kalıyor (`ETK-04`).
   * `en-ui.js`'de `21` bozuk TR+EN karma anahtar, `3` adet `200`-kr kesik anahtar, güncel rehber satırında eşleşmeme ve `5` vs `11 Yakut` / `kulce` / `(Faz 2)` kalıntıları saptandı (`ETK-05`).
   * `Hisar` vergisinin `1/3` sahip / `1/3` müttefik / `1/3` havuz paylaşımı `hisar.js:16-23` tasarımıyla uyumludur (`ETK-07`); HTTP `guvenlik.test.mjs` `29/30 PASS` + `1 SKIP (PostgreSQL DATABASE_URL yok)` verdi.

---

## 2. Zorunlu Kapsam Kontrol Matrisi

| Denetim Başlığı / Sözleşme Maddesi | Durum | Kanıt & Rapor Bağlantısı | Açıklama |
| :--- | :---: | :--- | :--- |
| Sv 12–65, 4 sınıf, 8 uzmanlık, yetenek/element/direnç | KISMI BULGU | `01`, `02a_yetenek_ve_formul.json` | `SAV-01`, `SAV-03`, `SAV-04`, `SAV-07`, `SAV-08` |
| Yasal ekipman & uzmanlık kombinasyonları + `r=1` | KUSUR | `01`, `02b_ekipman_ve_kurulum.json`, `02c` | `SAV-02` (`Rare+7 r=1` & 60 KO/Paper zırh donması), `SAV-06` |
| R28 (`55,008929`), R29, Köz, KS1 (7/7), NT40 (`500/0`) | ŞERHLİ / KISMI | `01`, `ozet_devam_838032c7.tsv`, `02c_t3_ozet.json` | R28 istisnası korundu; KS1/R29 araçları `KATKI_CATISMASI`; T3 sonrası `38/94` değişim |
| Boss evreleri (`23`), Kül Kulesi, Zindan, Avcı, Grup | KISMI BULGU | `01`, `02d_pve_boss_grup.json`, `grup_rol_838032c7.json` | `devsolucan 0/1`, Kat 100+ duvarı (`SAV-11`), `banner/anit` `%51,8` sapma (`SAV-05`) |
| 4 XP kademesi (`40/36/32/28 ±1`), Bronz `%13`, `+120` enerji | SAPMA | `02`, `03c_xp_enerji_kesif.json`, `xp_policy_*` | `CAP=100` ~10–12g erken; `CAP=70` `otaci/alaz/yaran` dışı (`EKO-01`); `+120` `KATKI_CATISMASI` (`EKO-02`) |
| Keşif `4` rota, `k15` avantajı, Hızlı Av | DOĞRULANDI (NOTLU) | `02`, `03c_kesif_pay_ozet_838032c7.json` | `k15` `1,59x/1,60x` vs `k4` (`EKO-03`); `kesif.claim` eski-ID hatası (`ETK-01`) |
| Gelir/gider, Örs Markov/25k MC, Pazar, Karaborsa, Maden | YÜKSEK BULGU | `02`, `03a`, `03b_ors_markov.json`, `03b_guard_pazar_tavan` | T7+10 `fair > 20M max` (`EKO-04`); Kağıt `refPrice` (`EKO-05`); Karaborsa `-%30` (`EKO-06`) |
| 10 görev (`7/10` vs `10/10`), birikmeyen Çark, Koleksiyon, Çevrimiçi | DOĞRULANDI | `02`, `03c_xp_enerji_kesif.json`, `cevrimici_odul` | Tüm eşikler/kapananlar tutarlı (`EKO-07`) |
| `H1 16x64`/`N64`, Köz `+7/+5`, `H2/K1-K4`, `12` profil×`65/180/365` & `16` rota | ŞERHLİ (`KATKI_CATISMASI`) | `02`, `03d_h1_n64_ve_k1k4`, `03d_b2_h1_equal`, `03d_defter_12p_16r` | `b6/h1_n64` `23/23` SHA; `K1=1,0`, `K2 L50=1,3494` (`EKO-08`); defter `28/28 RC=0` açık tohum (`EKO-09`) |
| Etkinlikler, eski-ID tekrarı, `21:00 TRT` / `rankper`, TR/EN paritesi | KUSUR | `03`, `04a`, `04b` | `ETK-01..ETK-06`, Hisar `1/3` tasarım teyidi (`ETK-07`) |
| Sunucu HTTP güvenlik + PostgreSQL deposu | KISMI (`engelli_test`) | `03`, `guvenlik_test_838032c7.txt` | `29` PASS, `0` FAIL, `1 SKIP (DATABASE_URL yok)` |
| Fable `REV04` görsel/animasyon/VFX, Astra 6.3, Opus DB | KAPSAM DIŞI | `05`, `bulgular.json` | Görev ayrımı gereği denetlenmedi / devredildi |

---

## 3. Gerçek Komut ve Dönüş Kodu (`RC`) Özeti

> **Dürüstlük İlkesi:** Tüm testler geçmemiştir; kırılan, atlanan veya parametresiz çağrıda hata veren komutlar aşağıda açıkça ayrılmıştır.

| Komut / Grup | Dönüş Kodu (`RC`) | Sonuç / Gözlem |
| :--- | :---: | :--- |
| Hızlı birim/içerik/uyum/dil (`ozet.tsv`, 43 koşum) | `0` (41), `1` (2) | `41` komut `RC=0` (dahil `b2_ekonomi_koruma`, `cevrimici_odul`, `katki`, `replay_kayit`, `savas_otorite`, `en_kaynak`); **`arena_liste_esit` (`RC=1`)**, **`A02_TEST` (`RC=1`)** BAŞARISIZ |
| Statik & doğrulama araçları (`ozet_devam_838032c7.tsv`) | `0` (`importlar_vm`, `dosya_siniri`, `referans`, `meydan_degismez`, `erken_seviye`, `ors_maliyet`, `kule_kontrol`, `ni3_denetim`, `kesif_statik_out`) / `1` (`paket_taze`, çıplak `importlar`/`kesif_statik`/`erken_seviye`) / `2` (`sentetik_kabul_test`/`meydan_degismez` argümansız) | `importlar` `--experimental-vm-modules` ile `RC=0` (`284/0`), argümanlı `kesif_statik_out`, `erken_seviye_t3_vs_head`, `meydan_degismez_t3_vs_8380` (`500/0`) `RC=0`; **`statik/paket_taze` `RC=1`** |
| R28/R29 & KS1 (`test/denge/`) | `0` (`fast 17/17`, `ks1_a 4`, `ks1_b3 1`, `r29_secici_test 7/7`, `rev04_guard_test`), `143` (`ks1_b` zaman aşımı -> bölündü) | Toplam `7/7` KS1 alt testi ayrı `ks1_a` (`4`) + `ks1_b3` (`1`) + önceki `2` (`ks1_b` logunda `ok`) ile tamamlandı (`KATKI_CATISMASI` ayrımı geçerli) |
| Özgün Savaş Denetim Betikleri (`02a`..`02d`) | `0` | `02a`, `02b`, `02c_t3_bagimsiz_ozet.py`, `02c_r28_r29_parite_ve_stres.mjs`, `02d_pve_boss_grup_denetimi.mjs`, `02d_mevcut_pve_teshis.sh` tümü `RC=0` |
| Özgün Ekonomi Denetim Betikleri (`03a`..`03d`, `xp_policy`, `kesif_pay`, `b2_h1_ledger`) | `0` (ara duraklamada `RC=4` sonrası `0`) | `03a`, `03b`, `03b_guard_pazar_tavan`, `03c`, `03d`, `xp_policy_hizli`, `xp_policy_cap70`, `kesif_pay` (4 rota), `b2_h1_equal` (`1536`), `b2_h1_ledger_run` (`28/28` iş) + `ozet` tümü `RC=0` (`b2_h1_ledger*` **`KATKI_CATISMASI`**) |
| Özgün Etkinlik/Döngü/TR-EN Betikleri (`04a`, `04b`) | `0` | Her ikisi de `RC=0` |
| Sunucu Güvenlik & Eşzamanlılık (`test/sunucu/guvenlik.test.mjs`) | `0` (`1` SKIP) | `30` alt test: **`29` PASS, `0` FAIL, `1` SKIP (`# SKIP DATABASE_URL yok`)** (`engelli_test`) |
