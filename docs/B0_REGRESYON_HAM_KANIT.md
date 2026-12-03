# Korant Online V51 — B0 Başlangıç Regresyonu Ham Kayıt Doğrulaması (`3a070cd`)

**Tarih:** 2026-12-03 (UTC)  
**Doğrulanan Kaynak:** Motor 91 / `3a070cd4a05a554b57648dc18035d46169951b74` (`v51-kapanis-2026-12-02`, değiştirilmemiş oyun kaynağı)  
**Ortam:** Ubuntu 24.04 bulut VM (`Node v22.23.5`, `Python 3.12.16`, `ffmpeg 6.1.1-3ubuntu5`, `PostgreSQL 16`, Playwright Chromium)  
**Sonuç:** **45/47 GEÇTİ**, **2/47 KALDI** (`v51_ses_yaratik` `sancak` ve `ocak`)

---

## 1. Bölüm 1 — Tarayıcı Dışı Tam Paket (`bash test/calistir.sh`, 38/38 GEÇTİ)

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

## 4. Çelişki / Eksik Kanıt Notları
- `45/47 GEÇTİ` ve `2/47 KALDI` sonucu bu VM'de ham çıktılarla birebir yeniden üretilerek doğrulandı; önceki B0 raporuyla çelişki yok.
- `docs/B_TAKIP/32_KAPANIS_TAKIP.csv` dosyasında `kaynak_id` ve `baslik` sütunlarının boş olduğu tespit edildi (B1 öncesinde/sırasında kaynak JSON'dan doldurulacak eksik metadata notu).
