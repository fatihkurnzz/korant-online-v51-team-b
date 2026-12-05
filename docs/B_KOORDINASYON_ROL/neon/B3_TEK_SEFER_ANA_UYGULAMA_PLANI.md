# KORANT ONLINE V51 — B3 TEK SEFERDE NİHAİ ANA UYGULAMA PLANI (NEON)

- **Sahip:** Neon (B Ekibi Entegratör · Tek UI/CSS Sahibi)
- **Tarih:** 4 Aralık 2026
- **Dayanaklar:**
  - V4.2 Koordinasyon Tabanı (`team-b/integration`): `42547f4b4a53c59fa896ad1279d9b020995ad5a1`
  - GPT 108 Ekran Tek Sefer Planı (`team-b/gpt-b3-rapor`): `6d7dc517931c6686c3f9fbb8307120c7d6aa7275` (`B3_108_TEK_SEFER_UYGULAMA_PLANI.md`)
  - Neon Dalga 1 Çekirdek Adayı (`team-b/b3-dalga1`): `a739719a1415e52b65b4fc8a04cabbd32044dae1` (`6/6` hedefli kapanış `allOk: true`; Codex bağımsız denetimi sürüyor)
  - Yerel Girdi Arşivleri (`/home/antigravity/b3_girdi/`): `86/86` manifest + `48/48` V51 yerel bayt + `108/108` orijinal 1536×864 referans SHA-256 doğrulandı.

---

## 1. Tek Ana Görev Kapsamı ve Sayısal İzlenebilirlik

Bu belge B3 fazının tamamını tek birleşik görev altında toplar; parça parça yeni görev mesajı veya ara kullanıcı onayı istenmez:

| Kapsam Katmanı | Toplam | Otorite Kaynak Dosyası | Sahiplik |
|---|---:|---|---|
| **Özgün P35 Ekranlar** | **108** (`53` Elentha + `53` Kragmir + `2` Ortak) | `docs/B_TAKIP/108_EKRAN_TAKIP.csv` · `docs/B_KOORDINASYON_ROL/neon/B3_DALGA_PLANI.csv` | Neon (UI/CSS) · Codex (Hedefli Test) · GPT/Dot (Kabul) |
| **Özel Ekran Durumları** | **17** | `/home/antigravity/b3_girdi/acik/KORANT_V51_B3_EK_CEKIM_FISLERI_VE_SHA256/P35_17_DOGRU_DURUM_CEKIM_FISLERI_UTF8.csv` | Neon + Codex |
| **Tarihsel Ekran Karşılıkları** | **21** | `/home/antigravity/b3_girdi/acik/KORANT_V51_B3_EK_CEKIM_FISLERI_VE_SHA256/OPUS_21_HAM_EKRAN_YENIDEN_CEKIM_FISLERI_UTF8.csv` | Neon + Codex |
| **Ses ve Animasyon Maddeleri** | **115** | `docs/B_TAKIP/115_SES_ANIM_TAKIP.csv` | Opus (Ses/Animasyon) · Neon (UI Entegrasyon) |
| **Kapanış Kontrolleri** | **32** | `docs/B_TAKIP/32_KAPANIS_TAKIP.csv` | Neon + Codex + GPT/Dot |

### Dalga ve Kapı Dağılımı (`B3_DALGA_PLANI.csv` Korunur)
- **Dalga 1 — Çekirdek (`6` ekran):** `P35-009/010` Bağımsız Çanta, `P35-019/020` Büyük Örs, `P35-089/090` Savaş Sonucu (Zafer + gerçek Yenilgi + başarım şeridi). Durum: Aday `a739719` Codex bağımsız denetiminde.
- **Pilot 3'lüsü (Dalga 1 ACCEPT sonrası, toplu Dalga 2 öncesi izole delta denetimi):**
  1. **İç Mekânlı Bina Pilotu:** `Han` (`P35-029/030`, `ACT.han`, `ic-mekan.js` `pan: 46%` — CSV'de Dalga 3 kayıtlıdır; yalnız izole pilot olarak incelenir, Dalga 3 canlı yayılımı Dalga 2 ACCEPT bekler).
  2. **Şehir Üstü Bina Menüsü Pilotu:** `Oyuncu Pazarı` (`P35-067/068`, `ACT.pazar` → `ACT.market({ tab: 'pazar' })`).
  3. **Bağımsız Oyun Menüsü Pilotu:** `Karakter` (`P35-041/042`, `ACT.party`, `tab: 'eq'`).
- **Dalga 2 — Savaş, İlerleme, Ekonomi (`46` ekran):** Dalga 1 bağımsız ACCEPT sonrası başlar.
- **Dalga 3 — Sosyal, Klan, Etkinlik, Diğer (`56` ekran):** Dalga 2 bağımsız ACCEPT sonrası başlar.
- **Kesin Kapılar:** B2 bağımsız kabulü olmadan B3 `team-b/integration` dalına birleştirilmez; B2'ye, A ekibine ve B4/B5'e (`WAIT_USER_B5`) müdahale edilmez.

---

## 2. GPT Planı ile Gerçek Kaynak Kodu Çapraz Doğrulaması — Giderilen İşlevsel Eşleştirme Hataları

GPT'nin `6d7dc51` planındaki tüm `41` `ACT.*` rotası `oyun-son/js/` kaynak koduyla birebir tarandı; bütün rota adlarının tanımlı olduğu doğrulandı ve **4 kritik işlevsel eşleştirme çelişkisi** gerçek kaynak koda göre kesin olarak çözüldü:

| # | P35 ID / Ekran | Önceki / GPT Planındaki Çelişki | Gerçek Kaynak Kodu Gerçeği | Kesin Uygulama Kararı |
|---|---|---|---|---|
| **1** | `P35-097/098` **Taş Yemini** vs **Zafer Anıtı** | GPT planı `ACT.monument` için *"Zafer Anıtı özel mekânı"* yazmış. | `ui-social.js:275` `ACT.monument` başlığı **`Taş Yemini`** (`champ`, `clan`, `ruler`, `race` sekmeleri — `ic-mekan.js` `BASLIK` listesinde YOK, şehir üstü pencere). **`Zafer Anıtı`** ayrı modüldür: `ui-zafer.js:50` `ACT.zaferAniti` (`ic-mekan.js:45` `zafer` özel iç mekânı, `sahneler/zafer_aniti.webp`, `pan: 58%`). | `P35-097/098` `ACT.monument` şehir üstü pencere olarak korunur; `Zafer Anıtı` (`ACT.zaferAniti`) 8. iç mekân (`ic-mekan.js` `zafer`) özel durumu olarak ayrı korunur. |
| **2** | `P35-041/042` **Karakter / Ustalık** | GPT planı *"tab:eq ve gerçek ustalık sekmesi"* istemiş. | `ui-party.js:27`: `d?.tab === 'mst' ? 'eq' : ...` ve `shared/daily.js:146`: `'Ustalık kaldırıldı.'`. Güncel `ACT.party` sekmeleri: `eq` (Ekipman & Stat), `skill` (`P35-107/108` Yetenekler), `title` (Unvan). | Kaldırılmış Ustalık mekaniği icat edilmez; `P35-041/042` güncel `ACT.party` `eq` (ve varsa `title`) sekmesi üzerinden uygulanır. |
| **3** | `P35-059/060` **Meydan Şan Divanı** | Eski Neon planında *"Şan sıralama divanı / podyum"* yazılmıştı. | `ui-town.js:348` (`ACT.hall`) ve `ui-meydan.js:127` (`ACT.hall = () => ACT.meydan({ tab: 'san' })`): Şan ile kalıcı stat bonusu satın alma ekranıdır; sıralama/podyum YOKTUR. | GPT düzeltmesi aynen kabul edildi: kalıcı güçlendirme satırları, maliyet ve seviye düzeni uygulanır; sıralama/podyum eklenmez. |
| **4** | `P35-067/068` **Oyuncu Pazarı** | Ayrı `ACT.pazar` vs `ACT.market` belirsizliği. | `ui-town.js:148`: `ACT.pazar = () => ACT.market({ tab: 'pazar' })` (satış sekmesi `sub: 'sell'`). | `ACT.pazar` ve `ACT.market` tek ortak pencere şemasında şehir arka planı korunarak uygulanır. |

---

## 3. Savaş HUD Kapsamına Kaydedilen Açık Kusur (Madde 9 · `P35-085/086`)

- **Kusur:** Savaş başlangıcında bölge başlığı şeridi (**`VAHRAN OVASI 2 · KÜÇÜK BANDİKUT · SAVAŞ BAŞLIYOR`**) ile açılış turu duyurusu (**`AÇILIŞ TURU · ÖNCE SEN OYNARSIN`**) aynı dikey orta bantta eşzamanlı görünerek birbirinin üstüne biniyor.
- **Canlı Kanıt:** `docs/B_KOORDINASYON_ROL/neon/b3_dalga1_kanit/v5_hedefli_kapanis/m6_devam_sonrasi_667x375_tr.png`
- **Kesin Kök Neden:**
  - `oyun-son/js/combat.js:202`: Savaş açılışında bölge başlığı (`<small>${waves} dalga</small><b>${escH(title)}</b><em>Savaş başlıyor</em>`) çiziliyor.
  - `oyun-son/js/combat.js:719`: Hemen ardından `setup.lead` durumunda `showBanner('Açılış turu', 'Önce sen oynarsın', 'A')` çağrısı açılış başlığı kapanmadan aynı orta katmana bindiriliyor.
- **Dalga 2 Uygulama Hedefi (`P35-085/086` Savaş İçi Minimum HUD):** Açılış bölge başlığı ve `showBanner('Açılış turu', ...)` sıralı zamanlama veya ayrı dikey bantla ayrıştırılarak `0 px²` örtülme sağlanacak ve gerçek `1-1`/`1-2` savaş başlangıcında `880×406` ve `667×375` TR/EN doğrulanacaktır.

---

## 4. Mevcut Varlık Koruma Politikası ve Tek Birleşik Gemini Sanat Üretimi

### 4.1. Korunan Mevcut Başarılı Varlıklar (Yeniden Üretim YASAK)
- `oyun-son/img/p35/` (`26` WebP) + `oyun-son/img/p35/b3/` (`36` WebP) = **`62` canlı WebP**
- `/home/antigravity/b3_girdi/acik/` içinde doğrulanan **`57` yüksek çözünürlüklü RGBA PNG** (Diyar Haritası zemin+çerçeve+işaretçiler, Posta parşömen+mühür, Rehber parşömen, Savaş HUD+yetenek şeridi+dalga rozeti+VS armaları, Sunucu paneli+satırlar+dil rozeti, Şaman Yashka 9 poz+vurulma v2, Kader Çarkı disk+ibre, Yetenek düğümleri v2, PvE Boss düğümü, Diyalog kutusu 9-slice, köşe süsleri v3)
- `oyun-son/interiors/**` (`13` iç mekân `bg.webp`) + `oyun-son/sahneler/**` (`42` onaylı sahne) + açılış müziği + mevcut 2B savaş/portre varlıkları.

### 4.2. Kanıtlı Tek Birleşik Gemini Üretim Listesi (Yalnız `6` Ortak 9-Slice Bileşeni)
Gereksiz görsel üretim yapılmadan, mevcut kitte bulunmayan ve Dalga 2–3'te toplam **52 ekranda** ortak kullanılacak **yalnızca 6 adet RGBA 9-slice bileşeni** tek birleşik görev paketi (`KORANT_B3_GEMINI_TEK_BIRLESIK_URETIM_PAKETI.zip`, `< 30.000.000 bayt`) altında toplanmıştır:

| # | Hedef Dosya Adı | Halk | Piksel | 9-Slice TRBL | Kullanım Ekranları (P35 ID) |
|---|---|---|---|---|---|
| 1 | `Elentha_liste_satir_9slice.png` | Elentha | `640×96` | `18/28/18/28` | Pazar (`067`), Klan (`043`), Sıralama (`091`), Arkadaşlar (`005`), Bildirimler (`017`), Başarımlar (`013`), Şan Divanı (`059`), Posta listesi (`075`), Duyurular (`027`) |
| 2 | `Kragmir_liste_satir_9slice.png` | Kragmir | `640×96` | `18/28/18/28` | Pazar (`068`), Klan (`044`), Sıralama (`092`), Arkadaşlar (`006`), Bildirimler (`018`), Başarımlar (`014`), Şan Divanı (`060`), Posta listesi (`076`), Duyurular (`028`) |
| 3 | `Ortak_ilerleme_ray_9slice.png` | Ortak | `512×40` | `8/16/8/16` | Başarımlar (`013/014`), Meydan Sezonu (`061/062`), Dünya Baskını (`071/072`), Vahran Destanı (`101/102`), Balık Tut (`011/012`), Diyarın Hali (`025/026`) |
| 4 | `Ortak_ilerleme_dolgu_altin_9slice.png` | Ortak | `512×40` | `8/16/8/16` | Yukarıdaki `12` ekranın tamamında dinamik genişlikli dolgu katmanı |
| 5 | `Elentha_kompakt_baslik_9slice.png` | Elentha | `640×84` | `16/64/16/64` | Tüccar (`099`), İksirci (`031`), Promosyon (`081`), Menü Çekmecesi (`053`), Sohbet (`093`), Duyurular (`027`), Bildirimler (`017`), Çevrimiçi Ödüller (`021`) |
| 6 | `Kragmir_kompakt_baslik_9slice.png` | Kragmir | `640×84` | `16/64/16/64` | Tüccar (`100`), İksirci (`032`), Promosyon (`082`), Menü Çekmecesi (`054`), Sohbet (`094`), Duyurular (`028`), Bildirimler (`018`), Çevrimiçi Ödüller (`022`) |

- **Yüklenen Tek Birleşik Görev Paketi (Google Drive `KORANT_V51_TEAM_B`):**
  - **Dosya:** `KORANT_B3_GEMINI_TEK_BIRLESIK_URETIM_PAKETI.zip` (`3.165.724` bayt — `≤ 30.000.000` bayt)
  - **Drive ID:** `18PHrIPHf5btigSiBI9ksgZuG5qQRupj2`
  - **SHA-256:** `e883fce057c1d85629a84510253986f9dd701b11ac361dbaa22ec16c83940860`
- **Kesin Yasaklar:** Tam ekran raster mockup yok, metin/ikon gömme yok, mevcut onaylı sahne/iç mekân/arma/portre yeniden üretimi yok, dış kenar halosuz temiz alfa zorunludur.
- **Bağımsız İlerleme:** Gemini bu 6 parçayı üretirken Neon izinli teknik hazırlıklarını tamamlar; çekirdek bağımsız ACCEPT gelir gelmez Pilot 3'lüsü ve Dalga 2 CSS/DOM entegrasyonu başlar (6 parça geldiğinde tek toplu girişte WebP'ye dönüştürülüp bağlanır).
