# Korant Online V51: Gemini'ye tek seferde gidecek nihai ekran düzeltme listesi

Opus'un bağımsız ekran kapsam kontrolüdür. Kod değişmedi, yeni tasarım üretilmedi, Git'e commit yapılmadı. Uygulama skoru ölçülmedi.

## 1. Sabitlenen girdiler

### Oyun kaynağı
- Ürün dalı `team-b/batu-devam` = `bd6491ac`.
- `oyun-son/` ağacı `838032c7` ve son Yapıt kaynağı `ce2b690` ile bayt bayt aynı (`git diff` boş).
- Koordinasyon dalı `team-b/integration` = `912be1df`.

### Arşivler
| Arşiv | SHA-256 | Durum |
|---|---|---|
| `KORANT_V51_SON_EKRAN_REVIZE_KAPANIS_OPTIMIZE.zip` | `a1748ba0…` | Denetlenen son paket. 69 WebP ekran (1600×900), 2 rötuş. Kendi içinde 75/75 hash tuttu. |
| `KORANT_ONLINE_BEGENILEN_EKRAN_TASARIMLARI.zip` | `ccc3316f…` | |
| `KORANT_ONLINE_V51_PART03_SON_DUZELTME.zip` | `8f3d24f2…` | |

- Dış zarftaki 5 dosyanın SHA256SUMS kaydı da tuttu.
- OPTIMIZE paketindeki 69 ekran, PART01'deki JPG'lerden farklı dosyalardır (69/69 hash farklı). Bu rapor OPTIMIZE paketine dayanır.

## 2. Yöntem
- **Görseller:** 69 revize ekran, 18 beğenilen ekran (03–20) ve 2 rötuş dosyasının hepsi açıldı. Üç ayrı inceleme yapıldı (`kanit/inceleme_A/B/C.md`); her biri kaynakla yol:satır düzeyinde karşılaştırıldı. Koordinatör şu noktaları ayrıca kaynakta ve görselde doğruladı:
  - E038 seviye ve sınıf kuralları;
  - Mini Dizi'nin kapalı olması;
  - Kristal Nöbeti ücreti;
  - Sıralama ödüllerinin hiçbir düğmeye bağlı olmaması;
  - Hub sahnesi çelişkisi;
  - rötuş delikleri.
- **Kaynak envanteri:** `js/ui-*.js` içindeki bütün pencere (`openWin`), açılır kutu (`showModal`) ve onay (`confirmBox`) çağrıları çıkarıldı. Toplam 139 kayıt, dosya:satır ile `kanit/ui_envanter.json` içinde.
- **Canlı açılış:** Oyun yerel kipte (`?local=1`) iki halkla açıldı. 127 eylem gerçek oyun içinde doğrudan çağrıldı (normal dokunma akışı değil). Kanıt `kanit/canli_acilis_*.json`.
  - İki halkta da 96 pencere ve açılır kutu açıldı. Sekme yapıları aynı, JS hatası 0.
  - Parametre isteyen 31 eylem bu yolla açılmadı; bunlar yalnız kaynakla eşlendi (B01).
- **Eski 441 kayıt:** Her biri taslak bir hedefe eşlendi (`EKRAN_441_ESLEME_TASLAK.csv`). Eşlenemeyen kayıt kalmadı.
- **Kapsam dışı bırakılanlar:** Tam regresyon, ekonomi/denge/performans testi ve eski teknik denetimler tekrarlanmadı.

## 3. Sayılar (`GEMINI_NIHAI_TEK_IS_LISTESI.csv`, 99 satır)
| Karar | Sayı | Anlamı |
|---|---|---|
| **YENI_DUZEN** | **4** | Hiç tasarımı olmayan özgün düzen. Y01 sistem durum ekranları ailesi (6 durum), Y02 ekran klavyesi, Y03 ortak bilgi modalı kalıbı, Y04 ortak seçim modalı kalıbı. |
| **YENIDEN_DUZEN** | **17** | Mevcut E görseli yapı olarak yanlış; yeniden kurulacak. |
| **DUZELT** | **48** | 47 E görselinde belirli bileşen düzeltmesi ya da eksik durum karesi, artı 1 rötuş (T01, iki dosya). |
| KORUNAN | 18 | Beğenilen 03–20 (15 satır), fragman, Destan, 13 iç mekân. Gemini yeniden çizmez. |
| KAPSAM_DISI / IPTAL | 7 / 1 | Kaldırılan 6 sistem ve geliştirici araçları; Mini Dizi kapalı. |
| KULLANICI_KARARI | 3 | Hub sahnesi (K01), 14 numaralı görsel (K14), bakım ekranı (K02). |
| DOGRULANAMADI | 1 | Canlı açılmayan 31 parametreli eylem. |

- **Kesin yeni tasarım sayısı 4'tür.** Bunlar kalıp olarak sayıldı. Y01 tek kalıpta 6 durum, Y03 ise 8 modalı tek kalıpla karşılar.
- Önceki rapordaki 48 aday grubun her biri tekilleştirildi ve yalnız bir yere bağlandı: ya ilgili E satırına durum olarak, ya Y01–Y04 kalıplarından birine, ya da korunan, kapsam dışı (A3) veya iptal satırına. Her satırın "Birlesen_bulgular" sütunu, o satıra hangi eski bulguların bağlandığını gösterir.
- Sekiz GPT bulgusunun altısı A2 #14, 15, 21, 22, 23 ve 27 ile örtüşüyor. Bunlar R040, Y04, R005, R016 ve R059'da birer kez yazıldı. Koleksiyon Ödülleri R024'e, Sıralama Ödülleri R047'ye bağlandı.

## 4. Önemli bulgular
1. **Rötuş yapılmamış (T01).** `rotus/` dosyaları PART03'tekilerle bayt bayt aynı.
   - 768 px dosyada ayakkabı burunlarında 334 ve 37 px alfa deliği var; omuz ve göğüste de delikler var.
   - Ayakların arasında beyaz zemin parçası kalmış, gölge basamaklı kesilmiş.
   - Kanıt: `kanit/*ayak_x3.png`.
2. **Hub sahnesi çelişkisi (K01).** E007/E008, REV04 aday haritaları `map_*_1920x1080` üstüne çizilmiş.
   - Fable bu haritaları "korunan sahnenin yerine aday, kullanılmaz" diye işaretlemiş ve 8 pinin 4'ünün kaydığını ölçmüş (`tools/rev04/esleme/sahne.json:768-800`).
   - README ise bunları "onayladığın sahne" diye anıyor. Hangisinin korunacağına kullanıcı karar vermeli.
3. **Uydurma veri tasarıma yapısal olarak girmiş.** Bunlar yeniden çizim gerektirir:
   - E038: Sv75/72/74/71, olmayan sınıflar (Şövalye, Okçu), elf kulağı.
   - E042: kullanıcı kararıyla kaldırılan sıra şeridi geri gelmiş.
   - E009: iki pencere tek ekranda.
   - E011: NPC kral "Başbuğ" olarak çizilmiş.
   - E010: uydurma harita.
   - E055: Elentha ile Kragmir arasında kuşatma (gerçekte aynı ırkın klanları arasında).
   - E060: Bronz Premium yok.
   - E004: onaylı 05 düzeninden sapmış.
4. **Canlı testte görülen ama tasarımda olmayan sekmeler:**
   - Takvim'in "Etkinlikler" sekmesi;
   - Görevler penceresinin 4 sekmesi;
   - Duyurular'ın "Diyar akışı" sekmesi;
   - Bildirimler'in "Ayarlar" sekmesi.
5. **Kaynak tarafı (Fable'a, Gemini'ye değil):**
   - `rkRewards` ve `rkClaim` hiçbir düğmeye bağlı değil (`js/ui-social.js:257-266`).
   - Örs'te Su Ver, Taş Üret ve Bakım sekmeleri hâlâ duruyor (`js/ui-town.js:51-53`).
   - Klan bağış sınırında Sv70 basamağı var, oysa üst sınır 65 (`shared/clan.js:29`).
6. **Kimlik çakışması.** `EKRAN_441_KAPSAM.csv` ek satırları da `E001…` kimliklerini kullanıyor; bunlar tasarım kimlikleriyle çakışıyor. Gemini eski kayıtlara `M…/X…` gibi ayrı bir önek vermeli.
7. **Pencere üst kaynak şeridi pencereye özgüdür** (`js/ui-core.js:310` BLD_WALLET). Örneğin Taş Yemini başlığındaki "Köz" kaynağı yanlış. Gemini her pencerede yalnız o pencerenin gerçek kaynaklarını çizmeli.

## 5. Gemini'ye bağlayıcı kurallar (iş listesiyle birlikte gönderilecek)
- **Korunanlar:** Beğenilen 03–20 kompozisyonları yeniden çizilmez. İçlerindeki örnek değerler (06'da Sv83, Binek sekmesi, Pelerin/Kemer yuvası; 07'de yetenek adları; 13'te ödül metni; 19'da bölüm adları) uygulamada gerçek veriyle değiştirilir; Gemini bunlar için üretim yapmaz.
- **Ortak kalıp kullanımı:** E038, E042, E043, E044–E046 ve E056 ilgili korunan ekranın (09, 10, 11, 12, 17) çerçeve dilinde çizilir.
- **Gerçek oyun verisi:**
  - Halklar Elentha (insan, lacivert çift başlı kartal) ve Kragmir (yeşil ork, kızıl alevli göz).
  - 4 sınıf: Savaşçı, Suikastçı, Şifacı (Kragmir'de Şaman), Büyücü.
  - 8 uzmanlık (`shared/paths.js`). Seviye en çok 65; enerji en çok 120.
  - 3 eşya derecesi: Standart, Nadir, Eşsiz.
  - Premium: Bronz (yakutla), Gümüş ve Platin.
  - Sıra şeridi ve tur sayacı yok.
  - Örs yalnız + Basma. Sunucu seçimi, İlk Alım Paketi ve çevrimiçi oyuncu listesi yok.
  - Yemin Pazarı'nda 6, Klan Obası'nda 8 nokta.
  - Türkçe, yatay mobil, responsive. Yeni ekipman üretimi yok.
- **Teslimde istenecekler:**
  - Her çıktıda satır No'su ve dosya adı, SHA-256, halk, durum adı.
  - `EKRAN_441_ESLEME_TASLAK.csv` içindeki `GEMINI_hedef_dosya / GEMINI_tema / GEMINI_durum / GEMINI_istisna_gerekce` sütunlarının 441 satırın her biri için doldurulması.
  - Yeni çıkan durumlar için ek satırlar.

## 6. BLOCKED ve sınırlar
- Normal dokunma akışıyla tek tek gezinme yapılmadı. Eylemler doğrudan çağrılarak açıldı; parametre isteyen 31 eylem canlı olarak doğrulanmadı.
- Görseller 1600×900 boyutunda incelendi; okunamayan küçük yazılar uydurulmadı.
- Bu rapor bir kaynak ve manifest incelemesidir, canlı kabul değildir. Uygulamada %90 dönüşüm, ekran başına ≥90/100 ve SSIM ≥0,90 hedefleri ayrıca ölçülecek.
