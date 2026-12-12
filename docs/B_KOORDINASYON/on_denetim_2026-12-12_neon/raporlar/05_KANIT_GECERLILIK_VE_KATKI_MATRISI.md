# KORANT ONLINE V51 — KANIT GEÇERLİLİK VE KATKI ÇATIŞMASI MATRİSİ (`05`)

**Sabitlenen Ürün SHA (`team-b/batu-devam`):** `838032c7fb0c1309d8942c4b77d17b9a8b303c00` (`origin/team-b/batu-devam`: `c10df3363b086b0b4bcaf952c3b28a3847bdef2f`)  
**Koordinasyon SHA (`team-b/integration`):** `94d3f0b0f85f52ce0e389636d7583805973d94e`  
**Ön Denetim Statüsü:** `independent_acceptance: false` · `p8_ready: false` (Yalnız katkısız ayrı doğrulayıcı ve holdout kapanışı sonrası P8 kabulü verilebilir.)

---

## (a) Nihai P8 Adayında Geçerli Kalabilecek Kanıtlar

> **Geçerlilik Şartı:** Aşağıdaki ölçümler `oyun-son/` veya ilgili denge/ekonomi modüllerinin mekanik SHA'sı değişmediği sürece nihai adayda doğrudan taşınabilir (`YOK` katkı çatışması). Mekanik kod değişirse ilgili satır yeniden koşturulmalıdır.

| Kanıt / Paketi | Yürütülen Koşul / SHA | RC | Kapsam & Not |
| :--- | :--- | :---: | :--- |
| [02a_yetenek_ve_formul.json](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/savas/02a_yetenek_ve_formul.json) | `838032c7` (`330M` tohum) | `0` | 203 yetenek, `PATH_KIT` dead refs, `pve: true` sızıntısı, `SPEED_OFF=true`, `MAGE_AC_IGNORE=0.8` taraması |
| [02b_ekipman_ve_kurulum.json](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/savas/02b_ekipman_ve_kurulum.json) | `838032c7` (`330M` tohum) | `0` | 698 taban, 149 eşsiz, `SP_REFORGE` (`r=1`) dondurma, `rSpear` boşluğu, silah/kurulum düelloları, 4 EN ad çakışması |
| [02c_r28_r29_parite_ve_stres.json](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/savas/02c_r28_r29_parite_ve_stres.json) & [02c_t3_ozet.json](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/savas/02c_t3_ozet.json) | `838032c7` vs T3 (`0705a072`) | `0` | T3 -> `838032c7` `38/94` girdi değişimi ve `Rare+7 r=1` (`330M`) dengesizlik kanıtı |
| [02d_pve_boss_grup.json](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/savas/02d_pve_boss_grup.json) | `838032c7` (`330M` tohum) | `0` | 100×3 T0 aşama, Çetin/Yaman, 23 boss evresi, Kül Kulesi Kat 1–120 taraması |
| `meydan_degismez_t3_vs_8380.json` & `erken_seviye_t3_vs_head` | `T3` vs `838032c7` (`500` savaş) | `0` | `Arena 400 + Live 100` `diffs: 0`, erken seviye `144` eşleşme |
| [03a_kaynak_gider_arbitraj.json](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/03a_kaynak_gider_arbitraj.json) | `838032c7` | `0` | NPC loop `0`, `PAPER` `refPrice=9600` vs `botBuyCeil`, Maden Lv10, Yakut/Karaborsa/Mağaza fiyatları |
| [03b_ors_markov.json](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/03b_ors_markov.json) & [03b_guard_pazar_tavan_838032c7.json](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/03b_guard_pazar_tavan_838032c7.json) | `838032c7` (`25k` MC) | `0` | Tam Markov/MC kuyrukları ve `+10` `guard.js` `fairValue > max` (`20M`/`3M`) kanıtı |
| [xp_policy_hizli_838032c7.txt](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/log/xp_policy_hizli_838032c7.txt), [xp_policy_cap70_838032c7.txt](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/log/xp_policy_cap70_838032c7.txt) & [03c_kesif_pay_ozet_838032c7.json](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/03c_kesif_pay_ozet_838032c7.json) | `838032c7` | `0` | 4 XP kademesi (`CAP=100` vs `CAP=70`) ve `aktif`/`k4x4`/`k15x4`/`k15x16` Keşif kıyasları |
| [03d_h1_n64_ve_k1k4_dogrulama.json](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/03d_h1_n64_ve_k1k4_dogrulama.json) & [03d_b2_h1_equal_838032c7.json](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/03d_b2_h1_equal_838032c7.json) | `b6/h1_n64` (`23/23` SHA) + `838032c7` | `0` | Arşiv `b6/h1_n64` doğrulaması ve `1.536` satır canlı `K1=1,0` / `K2 L50=1,3494` (`b2_h1_population.mjs`) |
| [04a_etkinlikler_ve_eski_id.json](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/etkinlik/04a_etkinlikler_ve_eski_id.json) & [04b_donguler_kilitler_tr_en.json](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/etkinlik/04b_donguler_kilitler_tr_en.json) | `838032c7` (`[350M..391M]`) | `0` | Etkinlik yaşam döngüleri, `kesif.claim` & `nobet.leave` kusurları, `duyuru.js`, `rankper.js`, TR/EN bozulmaları |
| [guvenlik_test_838032c7.txt](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/etkinlik/log/guvenlik_test_838032c7.txt) (`29/30 PASS` kısmı) | `838032c7` | `0` | Bellek/dosya/HTTP güvenlik alt testleri (PostgreSQL `subtest 22` hariç) |
| Sağlam resmî hızlı birim/içerik/statik/uyum testleri | `838032c7` | `0` | `butunluk`, `ilerleme`, `metin`, `adlar`, `en_kaynak`, `replay_kayit`, `savas_otorite`, `dosya_siniri`, `importlar_vm`, `eksiksiz` hızlı birimler (Neon katkısızlar) |

---

## (b) Yeniden Doğrulanması Gerekenler ve Katkısız Doğrulama Ataması (`KATKI_CATISMASI`)

### 1. Kendi Geçmiş Katkısına Bağımsız Kabul Yasağı: Neon'un `36` Paylaşılan/Test/Araç Dosyası
P8 planı §3/§5 gereği Neon'un geçmiş geliştirme katkısı olan aşağıdaki **4 ana alan** ve **[katki_catisma_matrisi.json](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/katki_catisma_matrisi.json) içindeki 36 dosya** hakkında bu denetim **bağımsız kabul vermez**; tamamı ayrı katkısız doğrulayıcıya (**Opus / GPT 6.2 / bağımsız ekip**) atanmıştır:

* **Alan A — Seviye Atlama `+120` Enerji & P7A-AL Çevrimiçi Ödül (`a00c7c49`):** `oyun-son/shared/metaops.js`, `oyun-son/shared/world.js`, `oyun-son/shared/content.js`, `test/birim/cevrimici_odul.mjs` (`03c` ve `EKO-02`, `EKO-07` birim verileri ölçüm olarak sunulmuştur).
* **Alan B — REV04 KS1 & R29 v2 Araç Yaması (`20547cc6`):** `test/denge/KS1_KABUL_TANIMI.json`, `test/denge/R29_META_OLCUTU_v2.json`, `test/denge/kabul.py`, `test/denge/kabul_test.py`, `test/denge/r28_ozet.py`, `test/denge/r29_secici_test.mjs`, `test/denge/rev04_guard_test.py`, `tools/denge/meydan_kalibre.mjs`, `tools/denge/r29_secici.mjs`, `tools/kabul/b2_girdi_esitligi.py`, `tools/kabul/holdout_on_kontrol.py`, `tools/kabul/holdout_on_kontrol_test.py`.
* **Alan C — B2 Köz / H1 / 12-Profil & 16-Rota Ekonomi Defteri (`62e29ce4ff`):** `test/pve/b2_ekonomi.py`, `test/pve/b2_h1_defter_kaynak.test.mjs`, `test/pve/b2_h1_dogrulayici_test.py`, `test/pve/b2_h1_gates.py`, `test/pve/b2_h1_ledger.mjs`, `test/pve/b2_h1_ledger_ozet.py`, `test/pve/b2_h1_ledger_run.py`, `test/pve/b2_koz_kos.py`, `test/pve/koz_gercek.mjs`, `tools/kabul/h1/etkin_girdi_denetle.py`, `tools/kabul/h1/h1_dogrula.py`, `tools/kabul/h1/h1_kos.py`, `tools/kabul/h1/koz_geribesleme.py`, `tools/kabul/h1/negatif_test.py`, `tools/kabul/h1/sentetik_kabul_test.py`. *(Bundan dolayı `03d_defter_12p_16r_838032c7.json` ve `EKO-09` açık şerhli `KATKI_CATISMASI` taşır.)*
* **Alan D — Ses, Medya, Statik & HUD Katkıları (`a00c7c49` / B3 / Faz 0–7):** `tools/kabul/medya_uret.mjs`, `test/birim/ses_denetim.mjs`, `test/ses/ses_baglanti.mjs`, `test/ses/ses_manifest.py`, `test/statik/dosya_siniri.mjs`.
* **Ek Kısmi Çatışma / Teşhis Betikleri:** `02d_mevcut_pve_teshis.sh` içinde koşturulan `test/pve/grup_rol.mjs` (`SAV-05`), `test/birim/katki.mjs`, `test/birim/arti_tavani.mjs` (iç mekanik doğrulaması `01`/`02` raporlarında kendi özgün betiklerimizle ayrıca test edilmiştir).

### 2. Başarısız / Kaymış (Drift) / Güncelleme Gerektiren Kanıtlar

1. **`test/birim/arena_liste_esit.mjs` (`RC=1` — KIRIK):** Kaldırılmış `FARM` sembolünü `pvp.js`'den içe aktarmaya çalıştığı için çöküyor (`SAV-10`); güncellenip yeniden koşturulmalı.
2. **`test/kabul/a02/A02_TEST.mjs` (`RC=1`):** Mevcut çalışma düzeninde `RC=1` döndü; güncel modül sözleşmesiyle yeniden doğrulanmalı.
3. **`test/statik/paket_taze.mjs` (`RC=1`):** Paket tazelik kontrolü `RC=1` verdi; Fable/Yapıt paket kapanışıyla yeniden doğrulanmalı.
4. **Eski H1 Kapı Koşucuları & `T3 -> 838032c7` Değişen Dosyalar (`38/94`):** `h1_kos.py`, `h1_dogrula.py`, `holdout_on_kontrol.py`, `kabul.py` betikleri `b6/h1_n64` arşivinden bu yana kaymıştır (`EKO-08`). `d1_s1_3` -> `838032c7` arasında `36` girdi (`T3 -> 838032c7` arasında `38/94` girdi) değiştiği için eski T2/T3 R29 arşiv sonuçları tek başına P8 kabulünde kullanılamaz; `02c` ile yeni R28/R29 stres bulguları (`SAV-02`) üretilmiştir.
5. **12 Profil / 16 Rota Defterinin `developer_fixture_only` Koşulu:** `03d_defter_12p_16r_838032c7.json` açık sentetik tohumlarla (`991300001`, `1431000001..1461000001`) çalıştırılmıştır (`holdouts_accessed: false`); nihai adayda katkısız doğrulayıcı tarafından P9-D holdout havuzu ve 8-slot modeliyle tekrar koşturulmalıdır.

---

## (c) Tamamlanamayan ve Kapsam Dışı Alanlar

1. **PostgreSQL Depo Eşzamanlılık Testi (`engelli_test`):** [`guvenlik.test.mjs`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/test/sunucu/guvenlik.test.mjs) alt test 22 (`i) PostgreSQL deposu`), VM ortamında `DATABASE_URL` tanımlı olmadığı için `SKIP` edilmiştir (Opus ağır sunucu/veritabanı denetimi kapsamı).
2. **Gizli Holdout Havuzları (`holdouts_accessed: false`):** `test/denge/TOHUM_KAYDI.json` ve P9-D gizli holdout tohumları kural gereği okunmamış ve koşturulmamıştır (yalnız katkısız P8 kabulünde kullanılır).
3. **Fable `REV04` Aktif Görsel/Animasyon/Efekt & Nihai Yapıt Performansı:** Sürmekte olan görsel entegrasyon nedeniyle kapsam dışında bırakılmıştır (`fable_rev04_visual_audit_excluded: true`); Astra 6.3 nihai görsel denetimi beklemektedir.
4. **Canlı Çok-Kullanıcılı Üretim Trafiği & Cihaz Bildirimleri:** Tarayıcı zamanlayıcı bildirimleri, gerçek internet gecikmesi ve canlı sunucu yük stresi ayrı sunucu/operasyon denetimine tabidir (Opus).
