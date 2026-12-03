# B0 — Özel Yapıt Pilotu Raporu (Opus, 03.12.2026)

**Kapsam:** Motor91 `3a070cd` (V51) için oyun kaynaklarını değiştirmeden özel Claude Yapıtı üretmek, bütünlüğünü doğrulamak ve iki halkta temel akışı test etmek. **Hata düzeltmesi YAPILMADI**, B1 geliştirmesine başlanmadı. Oyun herkese açık yayımlanmadı.

- Çalışma dalı: `claude/opus-55-developer-prep-5qkdws` (= `team-b/integration` e342406 + birleştirme). `git diff 3a070cd HEAD -- oyun-son` **boş**: oyun kaynağı değişmedi.
- Kanıtlar: `docs/B0_YAPIT_KANIT/` (rota JSON'ları, bütünlük raporu, ekran görüntüleri, test araçları).

## 1. Özel Yapıt

| | |
|---|---|
| Bağlantı | **https://claude.ai/artifact/TNpaaZZK5QkHpi9cH3qSxF** |
| Görünürlük | **Özel**: yalnız hesap sahibi açabilir; paylaşılmadı |
| Sürüm | 4 (`1796290935-8820`) |
| Dosya | 458 / 511 sınır |
| Boyut | 134 992 799 bayt (128,74 MiB) / 256 MB sınır |
| En büyük dosya | `js/esya2.js` 4,63 MB (metin sınırı 16 MB; ikili sınır 15 MB) |
| Gönderim | 4 parti: 77 dosya / 44,8 MB · 200 / 18,8 MB · 125 / 44,1 MB · 55 / 27,3 MB (her biri ≤255 dosya, ≤64 MB) |
| Manifest | `MANIFEST_SHA256.json` sha256 `61b3109d7ce2…adbe86e`. Canlı listedeki sha ile aynı |
| Kaynak kimliği | `kimlik.json`: commit `3a070cd`, kaynak_sha256 `3e83c33f67de…`, 445 kaynak dosya |

### Üretim zinciri
1. `3a070cd` ayrı çalışma ağacında `node tools/yapit/uret.mjs`, ardından `partiler.mjs` ve `dogrula.mjs` çalıştırıldı. **Statik doğrulama GEÇTİ**: gizli dosya 0, çözülemeyen başvuru 0, yeniden üretilebilir. Manifest Neon'un B0 ölçümüyle aynı (`c51920c4…`).
2. `tools/yapit/uzanti_uyarla.py` çalıştırıldı (main 2e3120a). Yapıt sunucusu `.m4a` ve `.bin` dosyalarını sunmadığı için 60 dosya `.m4a→.mp4` ve `.bin→.wasm` olarak yeniden adlandırıldı.
3. Manifest uret biçiminde yeniden yazıldı (`arac/manifest_yenile.mjs`; bkz. **H-4**).
4. Bağımsız bütünlük denetimi `arac/butunluk.mjs` **GEÇTİ** (`butunluk.json`):
   - manifest ↔ disk 458/458 eşleşiyor.
   - Ham ↔ son karşılaştırmasında içeriği değişen dosyalar yalnız MANIFEST ile iki giriş paketi (`js/pk-giris-*.js`, `js/pk-oyun-*.js`, uzantı başvuruları).
   - Kalan `.m4a`/`.bin` başvurusu 0, çözülmeyen `.mp4`/`.wasm` başvurusu 0, sınır aşan dosya 0.
5. Canlı içerik türleri: `.mp4` → `video/mp4`, `.wasm` → `application/wasm` (dosya listesinden doğrulandı).

## 2. Akış testleri (Elentha = sancak, Kragmir = ocak)

Ortam CSP'li sandbox öykünmesi (`tools/yapit/sandbox_sun.mjs`, `/a/b/` alt yolu, Yapıt başlıkları), Playwright Chromium. Rota: açılış → karakter oluşturma → başkent → Çanta → Örs ("Örs'te bas" ile) → 1-1 savaş (OTO) → kayıt → sayfa yeniden yükleme → karakter seçimi → başkent → durum karşılaştırması.

| Halk | Ölçü / DPR | Akış (8 adım) | Konsol / JS / CSP / ağ / HTTP hatası | Süre |
|---|---|---|---|---|
| Elentha | 880×406 @2,66 | 8/8 GEÇTİ | 0 / 0 / 0 / 0 / 0 | 86,6 sn |
| Kragmir | 880×406 @2,66 | 8/8 GEÇTİ | 0 | 74,7 sn |
| Elentha | 412×915 @2,625 | 8/8 GEÇTİ | 0 | 87,9 sn |
| Kragmir | 412×915 @2,625 | 8/8 GEÇTİ | 0 | 86,0 sn |
| Elentha | 667×375 @2 | 8/8 GEÇTİ | 0 | 72,6 sn |
| Kragmir | 667×375 @2 | 8/8 GEÇTİ | 0 | 78,6 sn |
| Elentha, **canlı index.html** | 880×406 @2,66 | 8/8 GEÇTİ | 0 | 86,7 sn |
| Kragmir, **canlı index.html** | 880×406 @2,66 | 8/8 GEÇTİ | 0 | 81,0 sn |

- **Kayıt kalıcılığı:** yeniden yüklemeden sonra durum birebir aynı (ör. Elentha: Sv 3, xp 104, akçe 1637, 3 eşya, 1 savaş, 154 enerji; `farklar: []`).
- **Savaş:** 1-1 Küçük Bandikut, iki halkta da 3 yıldızlı zafer.
- **Canlı index.html:** sunucunun yayında index.html'e eklediği iskelet, canlı sürümden alınıp (`ab86cecad03f…`) sandbox'a konarak denendi. `yapit/ortam.js` hâlâ ilk betik ve akış bozulmuyor.
- Kanıt: `docs/B0_YAPIT_KANIT/rota/*.json`, ekranlar `docs/B0_YAPIT_KANIT/ekran/`.

## 3. Bulgular (DÜZELTİLMEDİ)

| Kod | Önem | Bulgu | Kanıt |
|---|---|---|---|
| **H-1** | Yüksek (kabul ölçütü: görünür + 44×44) | **Çanta eylem düğmeleri ekran dışında.** Eşya seçilince `Kuşan`, `Örs'te bas` (y≈520) ve `Parçala`, `Sat` (y≈563) 406 px yüksekliğin altında kalıyor; sol paneli kaydırmadan erişilemiyor. 6 ölçünün hepsinde 4 düğme dışarıda. Neon'un B0 ölçümünü doğruluyor. | `rota_*.json → canta.olcum.disari`, `ekran/*_04_canta.jpg`, `*_04c_canta_kaydirma.jpg` |
| **H-2** | Orta | **44 px altı dokunma hedefleri.** Çanta: 4 eylem düğmesi 38 px yüksek, "Toplu sat / parçala" 183×38 (667'de bir tane daha). Örs: Mekânı gör 36×36, taş/muska seçicileri `upOpt` 32×32, İptal/Önizleme 80×35; 667×375'te ayrıca ✕ 34×34 ve `pickUp` 43×43. | `rota_*.json → canta.olcum.kucuk`, `ors.olcum.kucuk` |
| **H-3** | Orta (ilk deneyim) | **Örs'te ilk deneme kilitli.** Öğretici hediyesi +1 Meşin Savaşçı Miğfer ve 5× Kaba Bileği Taşı. +1→+2 basma **İnce Taş** istiyor (elinde 0), bu yüzden `Onayla` pasif kalıyor. Mekanik doğru çalışıyor, ancak yeni oyuncuya "Örs'te bas" önerisi kullanamayacağı bir yol gösteriyor. Tasarım kararı kullanıcıda. | `rota_*_412x915.json → ors.maliyet/depo`, `ekran/*_05_ors.jpg` |
| **H-4** | Orta (araç) | **`tools/yapit/uzanti_uyarla.py` manifest biçimini bozuyor.** `MANIFEST_SHA256.json` dosyasını düz `{yol: sha}` sözlüğüyle eziyor; `kimlik` ve `toplam` alanları kayboluyor. `yapit/ortam.js` paneli dosya/bayt sayısını bunlardan okuyor. Pilotta manifest scratchpad aracıyla yeniden üretildi; depodaki araç değiştirilmedi. `dogrula.mjs` yeniden adlandırmayı bilmediği için `.m4a` dosyalarını "eksik" sayıyor. | `arac/manifest_yenile.mjs`, `butunluk.json` |
| **H-5** | Düşük | 667×375 sonuç ekranında "BAŞARIM 1" bildirimi "ZAFER" başlığının üstüne biniyor. | `ekran/ocak_667x375_08_sonuc.jpg` |
| **H-6** | Düşük | Öğretici hediye bildirimi Örs ekranına geçince de açık kalıyor. | `rota_*.json → ors.sonuc_metni` |
| **H-7** | Risk (test edilmedi) | `.mp4` uzantılı AAC sesler ve `.wasm` uzantılı ikili dosyalar Chromium'da sorunsuz. **iOS/Safari ve gerçek Android WebView'de denenmedi.** | — |
| **B0-önceki** | Orta | `v51_ses_yaratik` EN dilinde `npcEn` susturması başarısız (Neon B0 raporu, 45/47). Bu pilotta yeniden ele alınmadı. | `docs/B0_ALIM_VE_ORTAM_RAPORU.md` |

## 4. Yapılmayanlar / sınırlar
- **Gerçek cihaz testi yapılmadı.** Yukarıdaki sonuçlar masaüstü Chromium öykünmesidir, gerçek telefon değildir. Android testi kullanıcıda (aşağıda).
- Canlı Yapıt sayfası burada tarayıcıyla açılamaz (hesap oturumu gerekir). Canlı index.html ve dosya listesi indirilerek doğrulandı.
- Yavaş ağ/CPU performansı, uzun oturum ve bellek ölçülmedi.
- Yapıtın küçük resmi yok (dosya sayısı fazla). Kullanıcı Paylaş menüsünden ekleyebilir.

## 5. Android'de test (kullanıcı)
1. Telefonda claude.ai'ye aynı hesapla girip bağlantıyı açın: https://claude.ai/artifact/TNpaaZZK5QkHpi9cH3qSxF
2. Telefonu yatay tutun. İlk açılış 128 MiB indirir; Wi-Fi önerilir.
3. Sırayla deneyin: iki halkta karakter oluşturma, başkent, Çanta (eşya seçince alttaki düğmeler görünüyor mu?), Örs, Vahran Ovası 1-1 savaşı, sesler (müzik/ortam).
4. Kayıt: sekmeyi kapatıp yeniden açın. Karakter ve akçe korunmalı.
5. Ekranın köşesindeki Yapıt panelinde (ortam.js) sürüm `3a070cd` ve 458 dosya görünmeli.
6. Sorunları ekran görüntüsüyle bildirin.

## 6. Yeniden üretme
```
git worktree add <dizin> 3a070cd
node <dizin>/tools/yapit/uret.mjs <dizin>/oyun-son <cikti_ham>   # ardından partiler.mjs + dogrula.mjs
cp -r <cikti_ham> <cikti_son> && python3 -I tools/yapit/uzanti_uyarla.py <cikti_son>
node docs/B0_YAPIT_KANIT/arac/manifest_yenile.mjs <cikti_son>
node docs/B0_YAPIT_KANIT/arac/butunluk.mjs <cikti_ham> <cikti_son>
node tools/yapit/sandbox_sun.mjs <cikti_son> 8881   # .mp4/.wasm MIME eklenmiş kopya gerekir
NODE_PATH=/opt/node22/lib/node_modules node docs/B0_YAPIT_KANIT/arac/b0_rota.js <sancak|ocak> 880x406 2.66 <out.json> <ekran_dizini>
```
Araçlar scratchpad yollarına göre yazıldı; başka ortamda yolları ve bağımsız değişkenleri uyarlayın.
