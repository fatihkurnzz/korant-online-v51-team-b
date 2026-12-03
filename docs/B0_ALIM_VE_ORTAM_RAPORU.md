# Korant Online V51 — B0 Alım ve Ortam Raporu

**Tarih:** 2026-12-03 (UTC)  
**Yürütücü:** Neon Medium (kullanıcı onaylı)  
**Yetkili Temel:** Motor 91 / `3a070cd` (`v51-kapanis-2026-12-02`)  
**Durum:** B0 alım, temiz geri kurulum, başlangıç regresyonu, iki halk rota pilotu, Yapıt yerel derleme ölçümü ve 32/108(17)/115 takip envanteri tamamlandı. **B1 geliştirme başlatılmadı; kullanıcı B1 izni bekleniyor.**

---

## 1. 22/22 Zorunlu Girdi ve Manifest Doğrulaması

- **22/22 Zorunlu Dosya:** Tamamı `fatihkurnzz/korant-v51-transfer` (`v51-transfer` Release) üzerinden indirildi; boyut, SHA-256 ve 21/21 ZIP CRC bütünlüğü **GEÇTİ** (`0` eksik, `0` bozuk).
  - `KORANT_V51_B_EKIBI_DENETIM_PLANI_B03.4.md` → SHA-256 doğrulandı (`d40a80c914c0c806a5a4959f4faf88a18e4623a4f2dc9f4ecae592c9905148fd`), özgün adı `KORANT_V51_B_EKIBI_DENETIM_PLANI_B03.md` geri yüklendi.
  - 20 temel ZIP alt toplamı: `574.427.927` bayt (eşleşti).
  - Nihai ek ZIP: `26.156.777` bayt (eşleşti).
  - 21 ZIP toplamı: `600.584.704` bayt (eşleşti).
- **Güvenli Açılım ve Manifestler:**
  - Yol kaçışı: `0`, dosya çakışması: `0`.
  - `EK_MANIFEST.json`: **212/212** doğrulandı (`0` hata).
  - `geri_kur.py` / `TESLIM_MANIFEST.json`: 4 özgün arşiv SHA-256 ve açılım **OK**.
  - `korant_v51/MANIFEST_SHA256.txt`: tüm dosyalar **OK**.
  - `korant_v51.bundle`: `git bundle verify` **okay** (71 ref), `git fsck --full` hatasız, `v51-kapanis-2026-12-02` = **`3a070cd`**.

---

## 2. Başlangıç Regresyonu Sonuçları (`3a070cd`, Değiştirilmemiş Kaynak)

Tam regresyon paketi (`test/calistir.sh tarayici`) iki parça halinde (VM'nin ~600 sn tek komut tavanı nedeniyle) yürütüldü.

| Grup | Sonuç | Not |
|---|---:|---|
| Statik (Sözdizimi 240 dosya, Göreli import, Dosya sınırı `445/511`, Paket tazeliği) | **4/4 GEÇTİ** | Eksik başvuru 0 |
| A01 Kabul Testleri (`V22_ORS` … `V36_EKONOMI`, `V11_PVP_DISPATCH`) | **9/9 GEÇTİ** | `FIXED=1` |
| P35 Görev (274) ve R5 Dönem Politikası (40) | **2/2 GEÇTİ** | — |
| Birim Testleri (`arena_liste_esit` … `xp_goc`, `ses_denetim` dahil) | **9/9 GEÇTİ** | `ffmpeg 6.1.1` ile |
| İçerik Testleri (`butunluk`, `ilerleme`, `metin`, `adlar`, `efekt_animasyon`, `yashka_kimlik`) | **6/6 GEÇTİ** | `en_anahtar` rapor: 827 bayat (0 yeni) |
| EN Kaynak Dizgi Taraması | **1/1 GEÇTİ** | — |
| Replay Uyumu (`V11/V19/V82/V90` kayıt + canlı `v11` ve `v19`) | **3/3 GEÇTİ** | 1024/1024 |
| Sunucu Otoriteli Savaş (4), Güvenlik (`guvenlik.test`), **Sunucu + PostgreSQL (7)** | **3/3 GEÇTİ** | Gerçek PostgreSQL üzerinde |
| Tarayıcı Stil Eşdeğerliği (CSSOM) | **1/1 GEÇTİ** | — |
| Tarayıcı Duman (`sancak` ve `ocak`, açılış+savaş) | **2/2 GEÇTİ** | — |
| Tarayıcı Kayıt Kurtarma/Göç/Sekme, Sunucu Kipi, Ses Grafiği (9), Ses Döngüsü | **4/4 GEÇTİ** | — |
| **Tarayıcı Ses+Yaratık (`sancak` ve `ocak`)** | **0/2 KALDI** | Bkz. aşağıda |
| **TOPLAM** | **45/47 GEÇTİ** | **2 başarısızlık B1 listesine alındı** |

### Başlangıç Regresyonunda Yakalanan Gerçek Kusurlar (B1 İş Listesine Aktarıldı)
1. **`v51_ses_yaratik` (`sancak` ve `ocak`):** Testin tüm diğer adımları (başkent müziği, NPC karşılama/veda, yaratık sprite'ları, savaş 1-1 zafer, 0 JS hatası) geçti; ancak EN diline geçildiğinde NPC sesinin kapanması beklenirken `npcEn: { dil: "en", acik: true, degisti: true }` dönerek her iki halkta da **KALDI**.

---

## 3. İki Halk Erken Oynanış Rota Pilotu (`3a070cd`, `880×406 @ DPR 2,66`)

Değiştirilmemiş `3a070cd` üzerinde Elentha (`sancak`) ve Kragmir (`ocak`) için `Başkent → Çanta → Büyük Örs → İlk Savaş (1-1) → Zafer → Yeniden Açılış ve Kayıt Kalıcılığı` rotası gerçek Playwright Chromium ile çalıştırıldı:

- **Elentha (`sancak`):** Başkent OK, Çanta açıldı, Büyük Örs açıldı, Savaş 1-1 Zafer (`45,8 sn`), Yeniden açılışta kayıt kalıcı (`10/10` localStorage anahtarı, `0` JS hatası).
- **Kragmir (`ocak`):** Başkent OK, Çanta açıldı, Büyük Örs açıldı, Savaş 1-1 Zafer (`50,6 sn`), Yeniden açılışta kayıt kalıcı (`11/11` localStorage anahtarı, `0` JS hatası).
- **Yeniden Üretilen Opus Kabul 01 Kusurları (her iki halkta, B1 listesine aktarıldı):**
  - `880×406` ekran boyutunda Çanta içindeki **`Kuşan`**, **`Örs'te bas`**, **`Parçala`**, **`Sat`** düğmeleri viewport dışına taşıyor (`outOfView`).
  - Çanta içinde **5 görünür düğme** `44×44 CSS px` dokunma hedefi sınırının altında.

---

## 4. Eksik İş Envanteri ve Sürümlü Takip Kopyaları (`docs/B_TAKIP/`)

Özgün girdiler değiştirilmeden sürümlü takip kopyaları oluşturuldu:
- `docs/B_TAKIP/32_KAPANIS_TAKIP.csv` — **32/32** kapanış kalemi (tamamı `acik`, kaynak ID korunmuş)
- `docs/B_TAKIP/108_EKRAN_TAKIP.csv` — **108/108** P35 hedefi (53 Elentha + 53 Kragmir + 2 Ortak; **17** açık doğru durum çekimi işaretli)
- `docs/B_TAKIP/115_SES_ANIM_TAKIP.csv` — **115/115** Gemini ses/animasyon bulgusu (özgün CSV ID korunmuş)

---

## 5. Kapatılan B0 Aktarım, Bağlantı ve Süre Kısıtı Maddeleri

1. **GitHub Kaynak Aktarımı ve Etiket (KAPATILDI):** `fatihkurnzz/korant-online-v51-team-b` (herkese açık) aktarım tamamlandı (`36` aktarım dalı + test dalı, `205+` commit). Eksik `v51-kapanis-2026-12-02` etiketi `3a070cd4a05a554b57648dc18035d46169951b74` (Motor 91) üzerine oluşturularak `origin`'e gönderildi.
2. **Neon ve Codex Yazma Erişimi (FİİLEN DOĞRULANDI — KAPATILDI):**
   - **Neon:** `v51-kapanis-2026-12-02` etiketi ve `team-b/integration` B0 kapanış güncellemeleri `origin`'e başarıyla gönderildi (önceki `HTTP 403` engeli kapandı).
   - **Codex:** `team-b/codex-connection-test` dalında `4e419be3cd5e3f49f8ab28472963936d85e3cd82` (`chore: test Codex GitHub connection`) commit'i ile yazma erişimi fiilen doğrulandı.
3. **Ekip ve Ajan Hazırlığı (KAPATILDI):**
   - **Opus:** Claude Code üzerinden hazır.
   - **Sonnet:** Opus'un alt ajanı olarak yapılandırıldı.
   - **Gemini:** Bağımsız varlık üreticisi.
   - **Dot ve GPT-6.2:** Koordinasyon ve denetim görevinde.
4. **3 Dakika Test Süresi Kısıtı (KULLANICI ONAYIYLA KALDIRILDI — KAPATILDI):**
   - Kullanıcı **3 dakika test süresi kısıtının kaldırılmasını** onayladı. Bu karar **Neon, Codex, Opus ve Sonnet** için geçerlidir.
   - **Oyun kabul kriterleri aynen korunur:** R28/R29 kriterleri, **54 seviye**, **200 bağımsız tohum**, **45 aktör hamlesi sınırı** ve diğer tüm oyun kabul kriterleri değiştirilmeden uygulanır.
   - Uzun koşular **kayıt noktalı (checkpoint'li) ve devam ettirilebilir** test altyapısıyla yürütülür.
5. **B0 Başlangıç Regresyonu Ham Kayıt Doğrulaması (KAPATILDI):**
   - Değiştirilmemiş `3a070cd` üzerinde **45/47 GEÇTİ**, **2/47 KALDI** (`v51_ses_yaratik` `sancak` ve `ocak` — `npcEn: {"dil":"en","acik":true,"degisti":true}`) ham kayıtlarla yeniden üretilip doğrulandı (bkz. `docs/B0_REGRESYON_HAM_KANIT.md`).

## 6. Geçmişte Süre Sınırı Nedeniyle Eksik Kalan Kapsam İçi Testler ve Kalan Açık B0 Maddeleri

### Süre Sınırı Nedeniyle Geçmişte Eksik Kalan Kapsam İçi Testler / Görevler (Kayıt Noktalı Altyapıyla Tamamlanacak)
- **R28/R29 Tam Denge Koşuları (B1-03 / B2-01):** 54 seviye × 200 bağımsız tohum + 45 aktör hamlesi sınırı (B0'da yalnızca `LEVEL=12, N=10` alt kümesi `34,49 sn` ölçüldü; tam koşu henüz yapılmadı).
- **Tam Tarayıcı Regresyon Paketi (`test/calistir.sh tarayici`):** Tek seferde ~600 sn VM komut tavanına takıldığı için bölüm 1 (38 test) + bölüm 2 (9 tarayıcı testi) şeklinde kayıt noktalı/parçalı koşulmalıdır.
- **Yavaş 4G / 4× CPU Performans Ölçüm Turu (B4-01a/b):** 3 tekrar medyanı (soğuk/sıcak önbellek, `667×375`) henüz tam koşulmadı.
- **108/108 P35 Ekran ve 17 Doğru Durum Çekimi (B3-01):** İki halkta tam ekran doğrulama turu kayıt noktalı yürütülecektir.

### Kalan Açık B0 Maddeleri ve Kullanıcı Kararı Gerektiren Konular
1. **Canlı Yapıt (Claude Artifact) Pilotu ve Telefondan İndirme Kalıcılık Testi (AÇIK):** Yerel `tools/yapit/uret.mjs` derlemesi ölçüldü (`458` dosya, `128,74 MiB`, `manifest_sha256: c51920c4...`), ancak canlı Claude Artifact yükleme/yayın sınırları (`511/255` dosya, `256 MB/16 MB`) ve telefondan/Android indirme-kalıcılık testi henüz fiilen yürütülmedi.
2. **B1 Başlangıç İzni (AÇIK):** Oyun kaynak kodunda hiçbir değişiklik yapılmadı ve `main` dalına dokunulmadı; B1 geliştirme izni ayrıca verilecektir. A ekibinden tamamen bağımsız kalınmaktadır.


