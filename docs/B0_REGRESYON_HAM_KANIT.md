# Korant Online V51 — B0 Başlangıç Regresyonu Ham Kayıt Doğrulaması (`3a070cd`)

**Tarih:** 2026-12-03 (UTC)  
**Doğrulanan Kaynak:** Motor 91 / `3a070cd4a05a554b57648dc18035d46169951b74` (`v51-kapanis-2026-12-02`, değiştirilmemiş oyun kaynağı)  
**Ortam:** Ubuntu 24.04 bulut VM (`Node v22.23.5`, `Python 3.12.16`, `ffmpeg 6.1.1-3ubuntu5`, `PostgreSQL 16`, Playwright Chromium)  
**Sonuç:** **44/46 gerçek kabul kapısı GEÇTİ**, **2/46 KALDI** (`v51_ses_yaratik` `sancak` ve `ocak`); ek olarak **1 bilgilendirme raporu** (`icerik/en_anahtar (rapor)` — başarısızlık kapısı değildir, önceki "45/47" sayımında satır olarak dahil edilmişti). Not: `guvenlik.test` içinde `DATABASE_URL` tanımlı olmadığında 1 PostgreSQL alt testi `SKIP` olur; PostgreSQL katmanı `Sunucu + PostgreSQL (7 test)` ile ayrı doğrulanmıştır.

---

## 1. Bölüm 1 — Tarayıcı Dışı Tam Paket (`bash test/calistir.sh`, 37/37 gerçek kabul kapısı GEÇTİ + 1 bilgilendirme raporu)

```text
Sözdizimi (240 dosya)                       GECTI
Göreli importlar                            GECTI
Dosya sınırı (445/511 yayın) + başvurular GECTI
Paket tazeliği (kaynak ↔ paket karması)  GECTI
KORANT_V22_ORS_TEST                          GECTI
KORANT_V23_XP_RULE_TEST                      GECTI
KORANT_V23_XP_BATTLE_TEST                    GECTI
KORANT_V32_HISAR_SINIR_TEST                  GECTI
KORANT_V33_KRISTAL_TEST                      GECTI
KORANT_V34_KRISTAL_TEKNIK_TEST               GECTI
KORANT_V35_KRISTAL_MULTI_ROOM_TEST           GECTI
KORANT_V36_EKONOMI_TEST                      GECTI
KORANT_V11_PVP_DISPATCH                      GECTI
P35 görev kabulü (274)                     GECTI
R5 dönem politikası (40)                   GECTI
birim/arena_liste_esit                       GECTI
birim/cekilme_yenilgi                        GECTI
birim/en_tamamlama                           GECTI
birim/f002_dev_kapisi                        GECTI
birim/katki                                  GECTI
birim/ses_denetim                            GECTI
birim/v51_ses                                GECTI
birim/v51_yaratik                            GECTI
birim/xp_goc                                 GECTI
icerik/butunluk                              GECTI
icerik/ilerleme                              GECTI
icerik/metin                                 GECTI
icerik/adlar                                 GECTI
icerik/efekt_animasyon                       GECTI
icerik/yashka_kimlik                         GECTI
icerik/en_anahtar (rapor)                    {"betik":"en_anahtar","rapor":{"en-content":{"anahtar":2479,"bayat":827,"buDegisiklikleBayatlayan":0},...}}
EN kaynak dizgi taraması                    GECTI
Replay kayıtları V11/V19/V82/V90 → güncel motor GECTI
Replay uyumu (git, canlı) v11 → güncel motor GECTI
Replay uyumu (git, canlı) v19 → güncel motor GECTI
Sunucu otoriteli savaş güvenliği (4 test) GECTI
Güvenlik denetimi (guvenlik.test)           GECTI
Sunucu + PostgreSQL (7 test)                 GECTI

TÜMÜ GEÇTİ
```

---

## 2. Bölüm 2 — Tarayıcı Testleri (`test/tarayici/*`, 7/9 GEÇTİ, 2/9 KALDI)

```text
Tarayıcı stil eşdeğerliği (kaynak ↔ paket CSSOM) GECTI
Tarayıcı duman sancak (açılış+savaş)  GECTI
Tarayıcı duman ocak (açılış+savaş)    GECTI
Tarayıcı ses+yaratık sancak               KALDI
Tarayıcı ses+yaratık ocak                 KALDI
Tarayıcı kayıt kurtarma/göç/sekme (F-001, F-021) GECTI
Tarayıcı sunucu kipi (kayıt→PvE→Meydan, battle.act) GECTI
Tarayıcı ses grafiği (kısma+süzgeç, 9) GECTI
Tarayıcı ses döngüsü (çözme, dikiş) GECTI
```

---

## 3. İki Başarısızlığın Ham JSON Kanıtı (B1 Listesinde)

### `v51_sancak.txt`
- `ok`: `false`, `err`: `[]`
- Başkent müziği (`m01_elentha_baskent.ogg`), NPC karşılama/veda (`demirci`), yaratık sprite'ları ve savaş 1-1 zafer (`22.5 sn`, `zafer: true`) geçti.
- **Başarısızlık nedeni:** `"npcEn":{"dil":"en","acik":true,"degisti":true}` (EN dilinde NPC sesi kapanmadı).

### `v51_ocak.txt`
- `ok`: `false`, `err`: `[]`
- Başkent müziği (`m02_kragmir_baskent.ogg`), NPC karşılama/veda (`demirci`), yaratık sprite'ları ve savaş 1-1 zafer (`25.3 sn`, `zafer: true`) geçti.
- **Başarısızlık nedeni:** `"npcEn":{"dil":"en","acik":true,"degisti":true}` (EN dilinde NPC sesi kapanmadı).

---

## 4. Ham Dosya Eşleştirmesi, Yeniden Deneme Kaydı ve Altyapı Doğrulaması

- **Ham Kayıt Dizini:** `docs/B0_REGRESYON_HAM_KAYITLAR/` (`ozet_bolum1.txt`, `ozet_bolum2.txt`, `duman_sancak.json`, `duman_ocak.json`, `v51_sancak.json`, `v51_ocak.json`, `kayit.json`, `sunucu_kip.json`, `ses_grafik.json`, `ses_dongu.json`, `stil_esdeger.json`, `yayin_kopya.json`).
- **`ses_dongu.js` Yeniden Deneme İlişkilendirmesi:** Bölüm 2 ilk koşusu 8/9 test tamamlandıktan sonra VM tek komut tavanı (~600 sn) nedeniyle `ses_dongu.js` sırasında kesildi; ilk yeniden denemede önceki süreç port `8775`'i tuttuğu için `EADDRINUSE` alındı. Temiz port `8776` üzerinde yapılan yeniden denemede `ses_dongu.js` `rc=0` ile **GEÇTİ** (`docs/B0_REGRESYON_HAM_KAYITLAR/ses_dongu.json`); `ozet_bolum2.txt` bu temiz koşunun sonucunu yansıtır.
- **Yeni Test Altyapısı Gerçek Çalışma Doğrulaması (`test/bekci.mjs` `--cpu 0 --tavan 0 --durgun`):**
  - *Sağlıklı ilerleyen test:* `FIXED=1 node test/bekci.mjs --cpu 0 --tavan 0 --durgun 3 --ad ors_real -- node --experimental-default-type=module test/kabul/a01/TESTLER/KORANT_V22_ORS_TEST.mjs oyun-son` → `rc=0`, `555.626` kontrol, `duvar=1.3s`, `cpu=1.3s (sınır 0)`.
  - *Gerçek kilitlenme/durgunluk tespiti:* `node test/bekci.mjs --cpu 0 --tavan 0 --durgun 2 --ad stall_test -- node -e "setInterval(()=>{}, 60000)"` → `ASKI` yakalandı (`wchan=do_epoll_wait` + Node.js JS yığını raporu yazıldı), `rc=124` ile sonlandırıldı.
- **`32_KAPANIS_TAKIP.csv` Eksik Alanları Tamamlandı:** `korant_v51/03_GOREV_TAKIP.json` özgün kaynağından `KAPANIS-01`..`KAPANIS-32` kimlikleri, görev başlıkları ve kanıt yolları dolduruldu (`32/32`).

