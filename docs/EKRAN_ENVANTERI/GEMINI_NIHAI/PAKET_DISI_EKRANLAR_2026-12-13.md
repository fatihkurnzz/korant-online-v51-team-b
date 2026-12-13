# Korant Online V51: revize paketinde olmayan ekranlar

- **Karşılaştırılan paket:** `KORANT_V51_SON_EKRAN_REVIZE_KAPANIS_PART01.zip`. Paketteki ekranlar şunlar: `E001`–`E067` (E007, E008a/b ve E011a/b ile toplam 69 revize), korunan referanslar `03`–`22` ve 2 rahip rötuşu.
- **Oyun kaynağı:** son Yapıt **1797114528-93ca** (ürün `ce2b690`) = `838032c7` = güncel dal başı `bd6491ac`. Üçünde de `oyun-son/` bayt bayt aynı (`git diff` boş); liste son sürüm için geçerli. `oyun-son/js/ui-*.js` altındaki 57 arayüz dosyası tarandı:
  - bütün `openWin` pencereleri ve sekmeleri;
  - bütün `showModal` açılır kutuları;
  - tam ekran durumlar;
  - ~600 `ACT.*` eylemi.
- **Yöntem:** Eşleme, paketteki ekran adlarına ve `REVIZE_69_SONUC.csv` içindeki "karşılanacak durumlar" sütununa göre yapıldı. Görsellerin içi tek tek açılıp piksel düzeyinde kontrol edilmedi; yalnız E067 açılıp bakıldı.
- **"Kısmen" ne demek:** Pakette ilgili ana ekran var, ama bu alt durumun ayrı bir çizimi yok ya da açıkça adı geçmiyor.

---

## A. Pakette hiç karşılığı olmayan ekranlar

### A1. Tam ekran ve sistem durumları
| # | Ekran | Oyunda nerede | Not |
|---|---|---|---|
| 1 | **Kayıt kurtarma kartı** (Yeniden dene / Son yedekten yükle / Dışa aktar / Yeni başla, iki adımlı onay) | `ui-kayit.js` | Yerel kayıt bozuk açılınca çıkar (F-001). |
| 2 | **Kayıt yazılamadı uyarısı** (depolama kotası dolu) | `ui-kayit.js` | Tek seferlik görünür uyarı. |
| 3 | **Yasak (ban) ekranı**: neden, bitiş saati, geri sayım | `ui-guvenlik.js` | Oyunun geri kalanını kapatan tam ekran. |
| 4 | **"Başka cihazda oturum açıldı"** ekranı (tek düğmeyle yenile) | `ui-guvenlik.js` | |
| 5 | **"Oyun güncellendi, sekmeyi yenile"** ekranı (eski sürüm sekmesi) | `ui-guvenlik.js` | |
| 6 | **Çoklu sekme kilidi uyarısı** (yerel kipte ikinci sekme) | `api.js` / sekme kilidi | F-021. |
| 7 | **Açılış fragmanı** (~30 sn 2B sinematik; Ayarlar → Hesap'tan yeniden izlenir) | `ui-fragman.js` | E001 yalnız "fragman kimliği korunsun" diyor; fragmanın kendi kareleri yok. |
| 8 | **Oyun içi ekran klavyesi** (Türkçe Q, rakam/işaret sayfası, sayı düzeni) | `ui-klavye.js` | Dik tutulan telefonda bütün yazı kutularında açılır. |
| 9 | **Oyun Denetçisi paneli** (FPS, kare süresi, bellek, "Ölçüm al" özeti) | `ui-denetci.js` | Ayarlar → Grafik ya da `?denetci=1`. |
| 10 | **Geliştirici/test araçları** (enerji, seviye, eşya ver, kilit aç, sıfırla, DENEME rozeti) | `ui-hub.js` `dev*` | Yalnız `?dev=1`; oyuncuya görünmez, bilgi için. |

### A2. Açılır pencereler (modal)
| # | Ekran | Oyunda nerede | Not |
|---|---|---|---|
| 11 | **Sunucu Bilgileri paneli** (Başbuğ, en güçlü klan, şampiyon, sefer, bölgeler, hazine, sezon) | `ui-sunucu.js` | README yalnız "sunucu seçimi"ni kapsam dışı sayıyor; bu ayrı bir bilgi paneli. |
| 12 | **Cihaz bildirim izni penceresi** ("Oyunda değilken haber verelim mi?" İzin ver / Şimdi değil) | `ui-kalicilik.js` `devAsk` | |
| 13 | **OTO savaş açıklama penceresi** | `ui-kalicilik.js:32` | |
| 14 | **Aktif Avantajlar** penceresi | `ui-kesif.js` `avantaj` | E040/E041 Keşif ve Hızlı Av'ı kapsıyor, bunu kapsamıyor. |
| 15 | **İz Takası** (boss izi karşılığı eşsiz eşya seçimi) | `ui-battle.js` `exchange` | |
| 16 | **Saldırı Türleri** bilgi penceresi (VS ekranındaki katsayı bilgisi) | `ui-battle.js` `vsCoef` | |
| 17 | **Zindan düzenleri** bilgi penceresi | `ui-pvp.js` `modInfo` | |
| 18 | **Kademe bilgisi** ("… kademe") | `ui-pvp.js` `tierInfo` | |
| 19 | **Çanta dolu** penceresi (Parçala / Pazara koy yönlendirmesi) | `ui-pvp.js:35` | E067'deki genel durumlarda yok. |
| 20 | **CZ - PK** seçim penceresi (Şan Divanı / Meydan / …) | `ui-hub.js` `czpk` | Kapı'dan açılır. |
| 21 | **Profil fotoğrafı seçimi** | `ui-hub.js` `avatarPick` | |
| 22 | **Profil çerçevesi seçimi** | `ui-social.js` `frameSel` | |
| 23 | **Kader Çarkı: Ücretsiz çevirme oranları** | `ui-town.js` `wheelFreeInfo` | |
| 24 | **Klan duyuru ve tanıtım düzenleme** | `ui-klan.js:151` | |
| 25 | **Klan üye kartı** (rütbe ver, at, reisliği devret) | `ui-klan.js:179` | E051 "yetki" diyor; üye kartının ayrı çizimi yok. |
| 26 | **Başka klanın sayfası** (klan kartı/sayfası) | `ui-social.js` `clanPage` | |
| 27 | **Şikâyet et** (neden seçimi + gönder) | `ui-odeme.js` `reportAsk` | |
| 28 | **Oyuncuyu engelle** ve **Arkadaşlıktan çıkar** onayları | `ui-odeme.js` | E057'de engellenenler listesi var, onay pencereleri yok. |
| 29 | **Sohbet mesaj menüsü** (alıntıla, özel yaz, şikâyet) ve **emoji seçici** | `ui-social.js`, `ui-odeme.js` `msgMenu` | |
| 30 | **Sohbette susturma bildirimi** (yazı kutusunun yerinde neden ve bitiş) | `ui-guvenlik.js` | |
| 31 | **Çıkış yap** onayı ve **Karakter değiştir** akışı | `ui-hub.js` `logoutMenu`, `charSwitchMenu` | |
| 32 | **Destan: "Öteki tarafın anısı"** ve bölüm sonu (outro) sahnesi | `ui-destan.js` `destanMemory`, `destanOutro` | 19/20 Destan referansı yalnız ana ekranı gösteriyor. |

### A3. README'nin bilerek kapsam dışı bıraktığı, ama oyunda var olan ekranlar
| # | Ekran | Oyunda nerede |
|---|---|---|
| 33 | Sunucu seçimi | `ui-acilis.js` |
| 34 | İlk Alım Paketi (`starterOpen`) | `ui-hub.js` |
| 35 | Çevrimiçi oyuncu listesi | `ui-hub.js` / sohbet |
| 36 | **Örs → Su Ver** (yeniden dövme) sekmesi | `ui-town.js` `anvilReforge` |
| 37 | **Örs → Taş Üret** (Örs Tozu ile) sekmesi | `ui-town.js` `anvilStone` |
| 38 | **Örs → Bakım** sekmesi (eşya düşme oranı artışı) | `ui-rapor.js` `bakimPage` |

---

## B. Ana ekranı pakette olan, alt durumu ayrı çizilmemiş ekranlar (kısmen)
| # | Alt ekran / durum | Pakette ilgili ekran | Eksik kalan |
|---|---|---|---|
| 39 | Maden → **Cevher takası** ve **Maden yükselt** | 16 (Maden) | Takas ve yükseltme durumları. |
| 40 | Örs → **Artı yükseltme önizlemesi** penceresi | 15 (Büyük Örs + Basma) | Ayrı önizleme kutusu. |
| 41 | **Kral (Hükümdar) diyaloğu** | E020 (Yashka) | E020 "farklı kompozisyonlar gerekiyorsa" diyor; kral ve öğretici anlatıcısı ayrı çizilmemiş. |
| 42 | Öğretici: **Halvor ilk alım**, **Bran/Nessa kurtarma kartı**, **Dev Solucan** girişi | E027 | Öğretici NPC kartlarının ayrı durumları. |
| 43 | **Savaş Raporları** penceresi (son savaşlar + meydanda savunmana yapılan saldırılar) | E043, E058 | Profil → raporlar listesi. |
| 44 | **Meydan Sezonu unvanı** seçimi/kaldırılması | E046 | |
| 45 | **Canlı Meydan rakip arama** (`liveFind`) durumu | E046 | |
| 46 | **Erişilebilirlik**: ana ekrandaki simge ve sesli ipucu yazısı (altyazı) | E006 | Ayarlar sekmesi var; oyun içi altyazı katmanı yok. |
| 47 | **Grafik ayarı penceresi** (`ui-isik.js` "Grafik", önizlemeli kademe) | E006 | Ayarlar içinde mi, ayrı modal mı belirsiz. |
| 48 | **Kayan duyuru şeridi** ve sağ üstten gelen **bildirim kartı** | E065, E067 | Ana ekran üstündeki canlı hâli. |
| 49 | Savaş sonuçları: **Nöbet, Kule, Meydan (PvP), Anıt, Taş Yemini** sonuçları | 10, 13, E043, E038, E039, E049 | Her kipin kendi sonuç kartı ayrı çizilmemiş olabilir. |
| 50 | **Boss uyarısı / evre geçişi** ve **ikinci evre** görünümü | E042 | E042 "boss evreleri" diyor; geçiş anı ayrı çizilmemiş. |
| 51 | **Han/Ahır iç mekân** dışındaki iç mekânlar (Taht Salonu dışında `interiors/` 13 sahne) | E011a/b, E012, E013 | İç mekân sahnelerinin hepsi ayrı ekran olarak çizilmemiş. |
| 52 | **Yükleme** ekranının oyun içi geçiş (bölge, savaş) hâlleri | E001 | Yalnız açılış yüklemesi var. |

---

## C. Pakette eksiksiz karşılığı olan oyun ekranları (kontrol listesi)

| Grup | Ekran ve pakette karşılığı |
|---|---|
| Giriş ve karakter | Açılış/yükleme E001 · Giriş/kayıt E002 · Karakter seçimi E003 · Oluşturma E004, 05 |
| Profil ve ayarlar | Profil/oyuncu kartı E005 · Ayarlar 6 sekme + menü çekmecesi E006 |
| Şehir ve harita | Yemin Pazarı E007 · Klan obası E008a/b · Kapı, Işınlanma ve Savaş menüsü E009 · Diyar Haritası ve Diyarın Hâli E010 · Taht Salonu/Kral Otağı (seçim, oy, hazine, ulufe, ferman) E011a/b · Başkentler 03/04 |
| Binalar ve satıcılar | Han E012 · Ahır E013 · İksir ve Parşömen E014 · Karaborsa E015 · Kader Çarkı E016 · Halvor E017 · Silah, Zırh ve Takı satıcıları E018 · Balık Tut ve Balık Defteri E019 · Yashka diyaloğu E020 |
| Karakter, eşya ve ilerleme | Karakter ve çanta 06, E021 · Parçala ya da Sat E022 · Yetenek 07/08 · Unvan ve Yol (uzmanlık) E023 · Başarımlar ve Koleksiyon E024 · Ana Görev ve Görev Defteri E025 · Günlük/Haftalık/Aylık görevler E026 · Öğretici E027 · Mini Dizi E028 · Ansiklopedi ve Rehber 18, E029 |
| PvE savaş | VS ve Seri Savaş E030 · Kapı Bölgeler/Zindanlar/Etkinlikler 11, E031 · Yeraltı Ocağı ve Seri İniş E032 · Kül Kulesi E033 · Gök Yarığı E034 · Mühürlü Oda E035 · Dünya Baskını E036 · Avcı Seferi ve Akın E037 · Taş Yemini E038 · Kristal Nöbeti E039 · Keşif E040 · Hızlı Av E041 · Savaş HUD'u 09, E042 · Zafer 10 · Yenilgi ve döküm E043 |
| PvP | Meydan 12, E044 · Meydan Marketi ve Şan Dükkânı E045 · Canlı Meydan ve Sezon E046 · Sıralama E047 · Sancak Savaşı E048 · Anıt Savaşı E049 · Zafer Anıtı 13/14 |
| Klan | Bul, kur ve Karargâh E050 · Genel, Üyeler ve Hazine E051 · Görevler ve Dükkân E052 · Sancak E053 · Oba Avı E054 · Hisar ve İttifak E055 |
| Ticaret ve sosyal | Pazar 17, E056 · Arkadaşlar E057 · Posta E058 · Sohbet E059 |
| Ekonomi ve ödüller | Premium E060 · Yakut Al E061 · Takvim E062 · Çevrimiçi Ödüller E063 · Promosyon kodu E064 |
| Bildirim ve destek | Duyurular, akış ve bildirimler E065 · Destek E066 · Genel modal durumları E067 |

---

## Özet
- **Pakette hiç olmayan:** 32 ekran ya da pencere (A1 + A2). Bunlardan 10'u tam ekran sistem durumu.
  - En önemlileri: kayıt kurtarma, yasak, başka cihazda oturum, güncelleme, sekme kilidi, ekran klavyesi ve açılış fragmanı.
- **Bilerek kapsam dışı bırakılmış ama oyunda var olan:** 6 ekran (A3). Örs'ün Su Ver, Taş Üret ve Bakım sekmeleri bu gruptadır.
- **Kısmen karşılanan:** 14 alt durum (B).
- Liste kod taramasına dayanır. Bir ekranın paketteki görselde küçük bir köşede gösterilmiş olması mümkündür. Görseller tek tek açılırsa B listesi kısalabilir.
