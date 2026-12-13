# İnceleme A: E001–E023 (25 görsel)

Kaynak: `son/oyun-son` (SHA bd6491ac). Görseller `KORANT_V51_SON_EKRAN_REVIZE_KAPANIS_OPTIMIZE/ekranlar/`. Karşılanacak durumlar `REVIZE_69_SONUC.csv`'den alındı.
Not: istenen `js/hub2d-data.js` bu ağaçta YOK. Nokta listeleri `js/ui-hub.js` (CARSI2 :79, KLAN :104, PORTAL :50, npcs() :87), koordinatlar `js/hub2d.js` S2_YER (:225-243), sahne veri dosyası `js/hub2d-grafik5-veri.js`.

**Ortak bulgular (birden çok görselde):**
- **Enerji üst sınırı 120** (`shared/content.js:129` ENERGY.max). E005/E006/E009/E010'da "160/200", E011a'da "120/180" yazıyor. Yanlış.
- **"Rahip" sınıf adı yok.** Gerçek ad Elentha'da Şifacı, Kragmir'de Şaman (`shared/content.js:9-11` PRIEST_NAME). E003, E004 ve E023'te "Rahip" yazıyor.
- **Eşya dereceleri 3 tane:** Standart, Nadir, Eşsiz. "Destansı" adı ve mor çerçeve yok. E021'de yazı olarak geçiyor; E021 ve E022'de mor çerçeve var.
- Üst şeritte para kutusu E001–E023 boyunca **5 farklı biçimde** çizilmiş: "Akçe: 245.180" düz yazı, simge+sayı, yalnız etiket, sağda 2 para, 3 para. Onaylı 03/04 HUD'undaki kutu tek bir biçim olmalı.

---

### E001_Acilis_ve_Yukleme.webp
- **Gösterilen ekran/durumlar:** tek kare var. Ortada logo, solda Elentha, sağda Kragmir yarım sahnesi. Altta "Diyar yükleniyor... %78" çubuğu ve "Kaynaklar doğrulanıyor..." satırı.
- **İki halk:** iki halk aynı karede, ayrı çizim gerekmez.
- **Karşılanacak durumlardan EKSİK olanlar:**
  - Yalnız yükleme anı çizilmiş.
  - Yükleme %100 olunca açılan durum yok: alttaki giriş düğmesi ("Oyuna gir" ya da "Giriş yap", sonra "Yükleniyor..." spinner'ı) ve not satırı (`js/ui-acilis.js:58-70`).
  - Fragman kimliği (`js/ui-fragman.js`, ~31 sn sinematik) hiç gösterilmemiş.
- **Yanlış/uydurma içerik:** "Kaynaklar doğrulanıyor..." kaynakta yok. Gerçek adım metinleri `js/main.js:107-109`: "Dil dosyaları yükleniyor", "Oyun dosyaları yükleniyor"… Önemli değil.
- **Kaynakta olup görselde olmayan:** `.ld-go` düğmesi ve `.ld-note` satırı. Sunucu satırı kaynakta hâlâ var (`ui-acilis.js:15-17`, yalnız Ares). Kurala göre sunucu seçimi kaldırılmış bir sistem; görselde de yok, bu doğru.
- **Karar önerisi:** düzelt. İkinci kare olarak "yükleme bitti + giriş düğmesi" durumunu ekle.

### E002_Hesap_Girisi_ve_Kayit.webp
- **Gösterilen ekran/durumlar:** "Giriş Yap" sekmesi seçili, "Hesabı Aç" sekmesi var. Alanlar: Kullanıcı adı, Şifre, **Şifre (tekrar)**. Ayrıca GİRİŞ YAP düğmesi, sağ üstte ayar ve ses düğmesi, altta "Sunucu durumu: Çevrimiçi • Bağlantı güvenli".
- **İki halk:** ortak ekran (iki halkın sancağı süs olarak var). Ayrı çizim gerekmez.
- **Karşılanacak durumlardan EKSİK olanlar:**
  - Kayıt durumu ayrı çizilmemiş.
  - Hata/bağlantı durumu yok. Gerçekte kırmızı ileti satırı gösterilir: `gr-msg err`, örneğin "Şifreler aynı değil.", "Bağlantı hatası."
  - Kayıt sekmesindeki kural ipucu yok (`gr-hint`: 3–20 karakter, şifre en az 8 karakter) (`js/ui-giris.js:19-21`).
- **Yanlış/uydurma içerik:**
  - Giriş sekmesi seçiliyken "Şifre (tekrar)" alanı görünüyor. Bu alan yalnız kayıtta çıkar (`ui-giris.js:19`).
  - "Sunucu durumu: Çevrimiçi • Bağlantı güvenli" satırı kaynakta yok.
  - Ayar ve ses düğmeleri bu ekranda yok.
- **Kaynakta olup görselde olmayan:** "Korant Online" logosu (`gr-logo`), alt bilgi metni (`gr-foot`) ve "Bekle…" meşgul durumu.
- **Karar önerisi:** düzelt. Giriş ile kayıt ayrı çizilsin, hata satırı eklensin, uydurma sunucu satırı kaldırılsın.

### E003_Karakter_Secimi.webp
- **Gösterilen ekran/durumlar:** soldaki listede 3 karakter ve 1 "Boş Yuva" var. Ortada Elentha savaşçı. Düğmeler: Oyuna Gir, Yeni Karakter, Geri.
- **İki halk:** sahne Elentha. Kart amblemleri karışık: Suikastçı ve Rahip kartlarında Kragmir gözü var, ama portreler insan.
- **Karşılanacak durumlardan EKSİK olanlar:**
  - Hiç karakter seçili olmayan durum yok. Gerçekte "Oyuna gir" bu durumda pasif kalır.
  - Kragmir sahnesi yok (`sahneler/karakter_secim_kragmir.webp` var).
  - Karakter işlemleri eksik. Silme gerçekte yok (`js/ui-karakter.js:3`), bunu uydurmaması doğru.
- **Yanlış/uydurma içerik:**
  - Toplam 4 yuva çizilmiş. Gerçekte hesap başına 3 yuva var (`shared/roster.js:29` slots: 3).
  - "Rahip" → Şifacı/Şaman.
  - Kartlarda karakter adı yok. Gerçek kart: ad, halk · sınıf, klan, Sv. (`ui-karakter.js:86-89`).
  - Ayrı "YENİ KARAKTER" düğmesi kaynakta yok. Boş yuva kartı karakter oluşturmayı açar (`ks-new`, data-a charCreate). "GERİ" düğmesi de yok.
- **Kaynakta olup görselde olmayan:**
  - Sağdaki ad levhası (`plate()`: halk, ad, sınıf, rol, seviye, klan).
  - Üstteki "Karakterler n/3" sayacı.
  - Yerel kip notu "Karakterler bu cihazda saklanır."
- **Karar önerisi:** düzelt. Yuva sayısı 3 olsun, sınıf adı düzelsin, amblemler halka göre olsun, ad levhası eklensin, boş/seçili durumlar çizilsin.

### E004_Karakter_Olusturma_Kragmir.webp (referans 05_Karakter_Olustur_3831 ile karşılaştırma)
- **Gösterilen ekran/durumlar:** Kragmir erkek savaşçı. Solda sınıf listesi (Savaşçı, Suikastçı, Rahip, Büyücü). Altta Erkek/Kadın seçimi ve Yüz / Saç / Ten Rengi / Savaş Boyası satırları. Sağda Kragmir sancağı, karakter adı alanı, KARAKTER OLUŞTUR düğmesi.
- **İki halk:** yalnız Kragmir çizilmiş. CSV "eş düzen" istiyor, Elentha karşılığı yok.
- **Karşılanacak durumlardan EKSİK olanlar:**
  - Elentha eşi yok.
  - Halk seçimi (Taraf Seç) yok. 05'te solda ULUS paneli var: Elentha ve Kragmir yan yana.
  - Kadın durumu ve öbür sınıflar yok. Bunlar tek düzenle anlatılabilir; her birinin yeniden çizilmesi gerekmez.
- **05 ile yerleşim farkı:**
  - **05:** sol panel ULUS + SINIF SEÇİMİ (4 simge, 2×2 ya da tek sıra) + CİNSİYET. Orta karakter kaidede. Sağ panel GÖRÜNÜM: Yüz 1/5, Saç 1/7 adımlayıcı, Saç/Göz/Ten renk hapları, 5 yüz portresi. Altta Geri | Karakter adı (3–12) + zar | Oluştur. Üstte "Hesap 2/3".
  - **E004:** sınıf solda büyük liste olmuş, halk seçimi kalkmış, sağ panel sancak ve ad alanı olmuş. Göz rengi, saç rengi ve yüz portreleri kaybolmuş. Geri, zar ve hesap sayacı yok.
  - Gerçek kodun düzeni 05'e yakın (`js/ui-olustur.js:1-6`): solda Taraf Seç + yüz portreleri, sağda Sınıf Seç 2×2 + Cinsiyet + Görünüm, altta Geri / ad + zar / Oluştur.
- **Yanlış/uydurma içerik:**
  - "Rahip" → Kragmir'de **Şaman** (`shared/content.js:10`).
  - "Savaş Boyası" kaynakta yok.
  - Kragmir'de "Ten Rengi" değil "**Deri Rengi**" yazılır (`ui-olustur.js:150`).
  - Gerçekte görünüm satırları şunlar: Yüz, Saç Stili, Saç Rengi, Göz Rengi, Deri/Ten Rengi ve yalnız erkekte Sakal (`ui-olustur.js:145-151`).
  - Sınıf sırası farklı. Kaynak: Savaşçı, Suikastçı, Büyücü, Şifacı (`ui-olustur.js:36` CLS_ORDER).
- **Kaynakta olup görselde olmayan:**
  - Dil düğmeleri TR/EN (`ui-olustur.js:74`).
  - Halk kapalı durumu (nüfus dengesi, `nufusInfo`, `ui-olustur.js:61`).
  - Rastgele ad zarı (`#olzdice`) ve Geri düğmesi.
- **Karar önerisi:** yeni düzen gerekir. 05'teki onaylı yerleşime dönülmeli: halk seçimi, 4 sınıf, cinsiyet, görünüm adımlayıcıları, yüz portreleri, Geri/zar. E004 yalnız Kragmir teması (renk, sahne) için kullanılabilir.

### E005_Profil_ve_Oyuncu_Karti.webp
- **Gösterilen ekran/durumlar:** "Profilim" sekmesi seçili, "Oyuncu Kartı" sekmesi var. Solda Elentha savaşçı, "Savaşçı • Sur Bekçisi • Sv. 48". Sağda NİTELİKLER paneli (Can, Saldırı, Savunma, Hız, Direnç %35). Düğmeler: Arkadaş Ekle, Mesaj Gönder, Meydan Oku.
- **İki halk:** Elentha. Kragmir için tema farkı yeterli.
- **Karşılanacak durumlardan EKSİK olanlar:**
  - Rakip/arkadaş kartı çizilmemiş. Yalnız sekme adı olarak duruyor.
  - Kendi profilinde başka oyuncuya ait düğmeler var (Arkadaş Ekle vb.). İki durum karışmış.
- **Yanlış/uydurma içerik:**
  - "Meydan Oku" diye bir oyuncu kartı eylemi yok.
  - Gerçek oyuncu kartı eylemleri: Özel mesaj, Posta yaz, Klana davet et (`js/ui-social.js:211`), ayrıca Arkadaş ekle / İsteği kabul et / Engelle / Şikâyet et (`js/ui-odeme.js:304-311`). Başbuğ'a ayrıca Ulufe ver (`js/ui-dunya.js:271`).
  - Enerji 160/200 → üst sınır 120.
- **Kaynakta olup görselde olmayan:**
  - Kendi profili (`js/ui-hub.js:765-795` p23Profile): Güç, Meydan Puanı, Başarım n/m, Rütbe + Şan, XP çubuğu, Ekipman şeridi + Eşya Sv., sayaçlar (Savaş, Zafer, Başarılı/Başarısız Basma, Çanta n/120), halk bonusu, Unvan seç (titlePick), Klan, Fotoğrafı değiştir (avatarPick), Ayarlar dişlisi.
  - Oyuncu kartı: Güç, Eşya seviyesi, Meydan puanı, Lig, Premium kademesi, çerçeve.
- **Karar önerisi:** yeni düzen gerekir. Kendi profili ile oyuncu kartı iki ayrı düzen olsun. "Nitelikler" paneli yerine gerçek alanlar konsun.

### E006_Ayarlar_ve_Menu_Cekmecesi.webp
- **Gösterilen ekran/durumlar:** sol sekmeler Grafik, Ses, Dil, Bildirimler, Hesap. Grafik sayfasında Canlı Önizleme, Efekt yoğunluğu: Az (kaydırıcı), Kare hızı sınırı: 30 (kaydırıcı), Pil tasarrufu ve Oyun Denetçisi (anahtar). Sağda 8 maddelik menü çekmecesi.
- **İki halk:** nötr. Önizleme halkın taht salonundan gelir (`ui-ayarlar.js:89`).
- **Karşılanacak durumlardan EKSİK olanlar:**
  - **Erişilebilirlik sekmesi yok** (`js/ui-ayarlar.js:203`).
  - Ses, Dil, Bildirim ve Hesap sayfaları çizilmemiş.
  - Grafik sayfasında kademe kartları yok (Otomatik + 4 kademe, `ui-ayarlar.js:91`).
- **Yanlış/uydurma içerik:**
  - "Efekt yoğunluğu: Az" ve "Kare hızı sınırı: 30" kaynakta kaydırıcı değil, aç/kapa anahtarı (`ui-ayarlar.js:96-97`).
  - Oyun Denetçisi bir düğme, anahtar değil (`:99`).
  - Menü çekmecesi maddeleri uydurma: Karakter, Envanter, Görevler, Klan, Dükkan, Beceriler, Sıralama, Posta.
  - Gerçek çekmece (`js/ui-hub.js:679-694` p23Drawer): Bildirimler, Takvim, Başarımlar, Çevrimiçi Ödül, Duyurular, Diyar Haritası, Sıralama, Rehber, Arkadaşlar, Promosyon Kodu, Destek, Mini Dizi. Altta Ayarlar / Tam Ekran / Karakter Değiştir / (Çıkış yap). Başlıkta "Sunucu bilgileri".
  - Enerji 160/200 → 120.
- **Kaynakta olup görselde olmayan:** Hareketi azalt, Çevre animasyonları, önizleme çipleri (Çözünürlük, Gölge, Işıma, Efektler), "Yeniden aç" ipucu.
- **Karar önerisi:** düzelt. Ayarlar 6 sekme olsun; anahtarlar gerçek türde çizilsin. Çekmece yeniden çizilsin (gerçek 12 kart + alt şerit).

### E007_Yemin_Pazari_HUD_6Nokta.webp (03/04 HUD ile karşılaştırma)
- **Gösterilen ekran/durumlar:**
  - Yemin Pazarı sahnesi, 6 etiket: Pazar ve İskele, Tezgâhlar, Tüccar Halvor, Işınlanma Kapısı, Şaman Yashka, Karaborsa.
  - Sol üstte yer kutusu "YEMİN PAZARI · Tarafsız Ticaret Kasabası • 6 Gerçek Nokta".
  - Sağ üstte düz yazı para kutusu.
  - Altta 6 düz düğme: Karakter, Çanta, Görevler, Pazar, Klan, Menü.
- **Gerçek 6 nokta ve görseldeki eşleşme** (`js/ui-hub.js:79-80` CARSI2 + `:87` npcs()):

  | # | Kaynak id | Ad | Eylem | Görselde |
  |---|---|---|---|---|
  | 1 | c_silah | Tezgâhlar | tezgahMenu → Silah ve Kalkan / Zırh / Takı / Sarf ve Malzeme (`:115`) | var (sol tente) |
  | 2 | pazar | Pazar ve İskele | pazarMenu → Pazar (market kilidi) / Balık Tut (`:117`) | var (sol üst bina) |
  | 3 | karaborsa | Karaborsa | karaborsa | var (sağ kızıl tente) |
  | 4 | yashka | Şaman Yashka | yashka | var (sağ orta tezgâh) |
  | 5 | portal | Işınlanma Kapısı | portalMenu (`:50`) | var (orta kapı) |
  | 6 | merchant (NPC) | Tüccar Halvor | tuccar | var (araba önü) |
  | (geçici) | child | Küçük Bran | npcChild, yalnız öğretici adımında | yok (doğru) |

  Altı nokta adıyla tam eşleşiyor.
- **Sahne tutarsızlığı:**
  - CSV durumu "onayli_sahne_revize_hud", yani sahne korunacaktı. Görseldeki sahne oyundaki `sahneler/yemin_pazari.webp` ile **aynı değil**. Oyundakinde sol beyaz-mavi kubbeli çarşı, ortada kapı, sağda kara Kragmir surları ve tenteler var. E007 yeni bir kompozisyon: sol Gotik katedral, ortada sur kapısında girdap, sağ volkan.
  - Etiket koordinatları `hub2d.js:234` S2_YER.carsi değerleriyle uyuşmaz.
  - Yashka kimliği şart: "yaşlı ork kadın" ve ayrı figürü olmalı (`hub2d.js:157, 310-315`). E007'deki Yashka etiketinin altında tanınır bir yaşlı ork kadın figürü yok.
- **HUD (03/04'e göre) eksik/tutarsız:**
  - Sol üstte oyuncu kartı yok (portre, ad, Sv., Güç, PREMIUM, Arkadaşlar/Avantajlar düğmeleri, EXP çubuğu).
  - Sağ üstte Posta / Başarımlar / Ayarlar şeridi yok.
  - Sol alt sohbet paneli yok (Genel/Irk/Klan/Özel).
  - Sağ alt SAVAŞ düğmesi yok.
  - Alt dock farklı. 03/04 ve kaynak k11 dock'u: Karakter, Çanta, Ansiklopedi, Görevler, Klan, Kervan (`ui-hub.js` k11: party, bag, codex, quests, clan, shop). E007'de Ansiklopedi ve Kervan yok, onların yerine "Pazar" ve "Menü" var. Kaynakta Menü çekmecesi ayrı bir düğme (drawer).
  - Simgeli, süslü dock yerine düz metin düğmeler var.
  - Para kutusu 03/04'teki simgeli "Akçe / Enerji / Yakut" sırasında değil.
- **Yanlış/uydurma içerik:**
  - "6 Gerçek Nokta" alt yazısı tasarım notu; oyun metni değil.
  - Yer kutusundaki amblem Elentha kartalı, ama pazar tarafsız. Gerçekte HUD oyuncunun halkını gösterir; burada yer kutusu amblemi tartışmalı.
- **Karar önerisi:** düzelt.
  - HUD 03/04'teki onaylı HUD ile birebir olsun: oyuncu kartı, Posta/Başarımlar/Ayarlar, sohbet, 6'lı dock, SAVAŞ.
  - Sahne ya onaylı `yemin_pazari.webp` olarak geri alınsın ya da yeni sahneye geçilecekse kullanıcı onayı alınsın ve noktalar yeniden ölçülsün.
  - Alt seçimler (Tezgâhlar 4'lü, Pazar ve İskele 2'li) çizilmemiş, eklenmeli.

### E008a_Klan_Obasi_Elentha_HUD_8Nokta.webp
- **Gösterilen ekran/durumlar:** Elentha klan obası, 8 etiket. Sol üstte "ELENTHA KLAN OBASI · Klan Toprağı • 8 Gerçek Nokta". Para kutusu ve E007 ile aynı 6 düz dock düğmesi.
- **Gerçek 8 nokta ve görseldeki eşleşme** (`js/ui-hub.js:104-106` KLAN):

  | # | Kaynak id | Ad | Eylem | Görselde |
  |---|---|---|---|---|
  | 1 | gate | Kapı | gateMenu | var |
  | 2 | portal | Işınlanma Kapısı | portalMenu | var |
  | 3 | k_hq | Karargâh ve Salon | klanMenu → Karargâh (hq) / Klan Salonu (genel) (`:101`) | var |
  | 4 | k_gorev | Görev Panosu | klanTab gorev | var |
  | 5 | k_dukkan | Klan Dükkânı | klanTab dukkan | var |
  | 6 | k_sancak | Sancak Direği | klanTab sancak | var, ama çeşme üstünde |
  | 7 | k_av | Oba Avı ve Hisar | klanMenu → Oba Avı (av) / Hisar (hisar) (`:102`) | var |
  | 8 | k_hazine | Klan Hazinesi | klanTab hazine | var |

  Sekiz ad tam eşleşiyor. Gerçek sahnede k_salon ve k_hisar için ayrı koordinat duruyor (`hub2d.js:243`), ama bunlar nokta değil, alt seçim. Bu doğru.
- **Sahne tutarsızlığı:**
  - Oyundaki `sahneler/klan_obasi_elentha.webp` (1376×768) yuvarlak surlu bir oba: üst ortada portal kapısı, sol üstte bayraklı Sancak kulesi, ortada çadır, sağ üstte çeşme (etiketsiz), solda hazine binası, altta Salon binası.
  - E008a farklı bir sahne: dikdörtgen kale, uçurum ve şelaleler.
  - "Sancak Direği" etiketi bir **çeşmenin** üstünde. Oyunda çeşme etiketsizdir, Sancak bayraklı kuledir (`hub2d.js:237-238` yorumu).
  - Koordinatlar S2_YER.klan ile uyuşmaz. Örneğin k_sancak kaynakta [31,27], görselde ~[68,27]; k_dukkan kaynakta [33,52], görselde ~[77,47]; k_gorev kaynakta [65,56], görselde ~[39,56].
- **HUD:** E007'deki eksiklerin tamamı burada da var (oyuncu kartı, Posta/Başarımlar/Ayarlar, sohbet, SAVAŞ, doğru dock).
- **Yanlış/uydurma içerik:**
  - Başlık: oyunda yer adı "Klan toprağı" ya da harita başlığı "Klan Toprağı – <klan adı>" (`ui-hub.js:107, 467`). "Elentha Klan Obası" yerine klanın adı görünmeli.
  - "8 Gerçek Nokta" bir tasarım notu.
- **Karar önerisi:** düzelt. HUD 03/04 ile aynı olsun. Sahne onaylı oba sahnesine dönsün (ya da onay alınıp yeniden ölçülsün). Sancak Direği bayraklı yapıya taşınsın. Başlıkta klan adı olsun.

### E008b_Klan_Obasi_Kragmir_HUD_8Nokta.webp
- **Gösterilen ekran/durumlar:** E008a'nın Kragmir karşılığı. 8 etiketin hepsi var ve aynı adlarla.
- **İki halk:** Kragmir kimliği iyi (kızıl, lav). Etiket eşleşmesi E008a'daki tablo ile aynı. Etiket yerleri E008a ile benzer; kaynakta iki halkın yerleşimi aynı olduğundan bu doğru.
- **Eksikler ve sahne sorunu:**
  - E008a ile aynı. Oyundaki `klan_obasi_kragmir.webp` ile sahne aynı değil.
  - Sancak Direği bir lav çeşmesi/volkan üstünde; bayrak direği yok.
- **HUD:** oyuncu kartı, sohbet, SAVAŞ, doğru dock ve Posta/Başarım/Ayarlar yok.
- **Karar önerisi:** düzelt (E008a ile aynı maddeler).

### E009_Isinlanma_ve_Savas_Secimi.webp
- **Gösterilen ekran/durumlar:**
  - İki sekme: Işınlanma (seçili) ve Savaş.
  - Sol sütun: Başkent, Yemin Pazarı ve kilitli Klan Obası ("Sv. 20 kilidi").
  - Sağ sütun: Bölgeler, Zindanlar, Etkinlikler (GİT düğmeleri).
- **İki halk:** Başkent kartı nötr ya da altın; halka göre olmalı (`portalMenu` S2 arka planı).
- **Karşılanacak durumlardan EKSİK olanlar:**
  - "Buradasın" durumu yok (bulunulan yerin kartı pasif olur, `ui-hub.js:152-154`).
  - Gerçek Savaş menüsü çizilmemiş.
- **Yanlış/uydurma içerik:**
  - Işınlanma ile Savaş kaynakta iki ayrı pencere, sekme değil (portalMenu `ui-hub.js:148`; savas `js/ui-kesif.js:47`).
  - Işınlanma sekmesi seçiliyken sağda savaş kartları görünüyor; iki içerik karışmış.
  - Klan kilidi "Sv. 20" değil, "**Bir klana katılınca açılır**" (`ui-hub.js:152`, lock: !S.clan).
  - Gerçek Savaş menüsü (`ui-kesif.js:47-58`): Sefer (Bölge Savaşları), Keşif (Pasif Sefer + süre rozeti), Zindan (Zindan Akını), Meydan (PvP Düello, Sv.12 kilidi). Alt satırda Şan Divanı, CZ - PK, Etkinlikler. "Keşiftesin" kilit durumu da var.
  - Görselde Keşif, Meydan, Şan Divanı ve CZ-PK yok. "Bölgeler" kaynakta "Sefer" adıyla geçiyor.
  - Enerji 160/200.
- **Karar önerisi:** yeni düzen gerekir. İki ayrı pencere çizilsin (3 kartlı Işınlanma + 4 kart ve 3 ek düğmeli Savaş), kilit ve "Buradasın" durumları eklensin.

### E010_Diyar_Haritasi_ve_Diyarin_Hali.webp
- **Gösterilen ekran/durumlar:** parşömen harita (ELENTHA – YEMİN PAZARI – KRAGMİR). Sağda "Diyarın Hali" paneli: Elentha %54, Kragmir %46 bölge hakimiyeti, "Aktif Durum: Savaş Sürüyor".
- **İki halk:** ortak ekran.
- **Karşılanacak durumlardan EKSİK olanlar:** gerçek bölgeler ve gerçek egemenlik yok.
- **Yanlış/uydurma içerik:**
  - Gerçek Diyar Haritası 4 bölgedir: Vahran Ovası, Kül Geçidi, Kızıl Bahar Meydanı, Sisli Çukur. Her bölgenin o haftaki hâkim ırkı, imzası ve Vahran Sınırı gösterilir (`js/ui-dunya.js:273-299`; `shared/zones.js`).
  - Harita, Otağ penceresinin "Harita" sekmesi olarak açılır (`ui-dunya.js:168`).
  - "Diyarın Hâli" kaynakta yüzde hâkimiyet paneli değil: saat, hava, etkin bonuslar ve hava tahmini (`ui-dunya.js:97-133`).
  - "%54/%46 Bölge Hakimiyeti" ve "Savaş Sürüyor" uydurma.
  - Başlıkta "Hali" yazıyor, kaynakta "Hâli".
  - Enerji 160/200.
- **Karar önerisi:** yeni düzen gerekir. Harita 4 bölge + hâkim halk ile çizilsin. Diyarın Hâli ayrı panel olsun: saat, hava, bonus listesi, tahmin.

### E011a_Taht_Salonu_Elentha.webp
- **Gösterilen ekran/durumlar:** "TAHT SALONU". Sekmeler: Hükümdar, Seçim, Hazine, Fermanlar (seçili). Tahtta NPC kral, "HÜKÜMDAR EDRAN", "Akçe Hazinesi: 1.250.000", FERMAN YAYINLA düğmesi.
- **İki halk:** Elentha.
- **Karşılanacak durumlardan EKSİK olanlar:**
  - Aday ve seçim içeriği yok.
  - Ulufe defteri yok.
  - Harita sekmesi yok.
- **Yanlış/uydurma içerik:**
  - Pencere iki halkta da "**Otağ**" (`shared/realm.js:21` court; `ui-dunya.js:166` başlık "Otağ · <halk>"). Başkentteki bina adı "Kral Otağı" (`ui-hub.js:53`). "Taht Salonu" yalnız bir ana görev adımının adı (`shared/anagorev.js:103`).
  - Gerçek sekmeler (`ui-dunya.js:160`): **Başbuğ** (Taht ve seçim), **Hazine** (Ulufe defteri), **Ulufe** (Dağıt, ferman yaz), **Harita**. "Hükümdar", "Seçim" (ayrı sekme olarak) ve "Fermanlar" yok. Ferman, Ulufe sekmesinin içinde.
  - **Kavram hatası:** Başbuğ her hafta seçilen bir OYUNCUdur (`realm.js:13-24`, aday Sv.40 + 500 Şan + depozito). NPC kral Edran Başbuğ değildir. Tahtta NPC kralı "Hükümdar" diye göstermek yanlış.
  - Enerji 120/180.
- **Karar önerisi:** yeni düzen gerekir. Otağ penceresi 4 gerçek sekmeyle çizilsin. Başbuğ sekmesinde oyuncu Başbuğ, adaylar ve oy verilsin.

### E011b_Kral_Otagi_Kragmir.webp
- **Gösterilen ekran/durumlar:** "KRAL OTAĞI". Sekmeler: BAŞBUĞ, SEÇİM, HAZİNE, ULUFE (seçili). Tahtta NPC Volgar. Panelde "Başbuğ Volgar Demirdiş", Hazine Akçesi 150.000, Savaşçı Payı %100, Ordu Morali %92 ve ULUFE DAĞIT düğmesi.
- **İki halk:** Kragmir teması iyi. Elentha (E011a) ile sekmeler TUTARSIZ; kaynakta iki halk aynı sekmeleri kullanır.
- **Karşılanacak durumlardan EKSİK olanlar:**
  - Harita sekmesi yok.
  - Gerçek ulufe akışı yok: alıcı listesi (roster), tutar sınırları (binde 3 / haftalık %20 / alıcı %1) ve ferman alanı.
- **Yanlış/uydurma içerik:**
  - "Başbuğ Volgar Demirdiş" yanlış. Volgar NPC kraldır (`ui-hub.js:91`); Başbuğ seçilen oyuncudur.
  - "Savaşçı Payı %100" ve "Ordu Morali %92" kaynakta yok.
  - "SEÇİM" ayrı sekme değil, Başbuğ sekmesinin içinde.
  - Sol üst portrede "Sv.60" ile "40" rozeti çelişiyor.
  - Sohbet satırı ve sağ alt hançer düğmesi bu pencereye ait değil.
- **Karar önerisi:** yeni düzen gerekir (E011a ile ortak, 4 sekme).

### E012_Han.webp
- **Gösterilen ekran/durumlar:** hancı NPC ve konuşma balonu "Hoş geldin yolcu, ne ikram edeyim?". 4 içecek kartı ve "ETKİYİ ETKİNLEŞTİR" onay kutusu + ONAYLA.
- **İki halk:** tezgâhta Elentha kartalı var; Kragmir hanı için ayrı tema gerekir (kaynakta g5-hsancak halka göre, `js/ui-han.js:52`).
- **Karşılanacak durumlardan EKSİK olanlar:**
  - Aktif etki göstergesi yok (kalan süre, kalan savaş hakkı; `shared/han.js:2`).
  - Etki değiştirme onayı yok. Başka buff etkinken "confirm" ister (`han.js` han.drink).
  - Çorbanın günlük sınır dolu durumu yok.
- **Yanlış/uydurma içerik:**
  - İçecek adları ve fiyatları doğru (`shared/han.js:11-16`).
  - Hancı cümlesi uydurma. Gerçek cümle: "Cepheye çıkmadan önce boğazını ıslat savaşçı; tek seferde bir kadeh etki eder." (`js/ui-han.js:13`).
  - "Etkiyi etkinleştir" onay kutusu kaynakta yok; içeceğe dokunmak doğrudan içer.
  - Kartlarda süre ve hak bilgisi yok (45 dk / 5 savaş).
  - Açıklama "+%10 Savunma/Can" olarak kısaltılmış; gerçek metin "+%10 Savunma ve +%10 azami Can".
- **Karar önerisi:** düzelt. Aktif etki şeridi ve değiştirme onayı penceresi eklensin, onay kutusu kaldırılsın, hancı cümlesi gerçek metin olsun, Kragmir teması eklensin.

### E013_Ahir.webp
- **Gösterilen ekran/durumlar:** solda 3 yoldaş (Zırhlı Savaş Atı Sv.5 2.500, Gümüş Şahin Sv.15 8.000, Safir Aslan Sv.25 18.000/150 Yakut). Ortada at. Sağ panelde Hız, Dayanıklılık, Yetenek, 4 yetenek simgesi ve AÇ / KUŞAN / BESLE (400 Akçe).
- **İki halk:** yalnız Elentha yoldaşları. Kragmir'in 3 yoldaşı (Kara Savaş Kurdu, Demir Yaban Domuzu, Kül Ejderi) gerekli (`shared/ahir.js:33-41`).
- **Karşılanacak durumlardan EKSİK olanlar:**
  - CSV "altı gerçek yoldaş" istiyor; 3 tane var.
  - Aktif/pasif ve açılmamış durumları ayrışmıyor.
  - Yoldaş seviyesi (en çok 10), XP ve günlük besleme sayacı (3/gün) yok.
- **Yanlış/uydurma içerik:**
  - Statlar "Hız, Dayanıklılık, Yetenek" değil. Gerçek statlar: **Can, Saldırı %, Savunma %, Kritik %** (`ahir.js:17-21`, `js/ui-ahir.js` etiketleri).
  - Her yoldaşın **tek** destek hamlesi var (ör. at: her 4 turda %8 kalkan). 4 yetenek simgesi uydurma.
  - Aynı panelde "AÇ" ve "KUŞAN" birlikte görünüyor; açılmamış yoldaş kuşanılamaz.
  - Gerçek düğmeler: "Aç · 2.500 Akçe" (aslanda ayrıca "Aç · 150 Yakut"), "Kuşan"/"Aktif", "Besle (n/3) · 400×Sv Akçe".
  - Sol üstteki portrede "Sv.60" yanında **69** rozeti var: seviye üst sınırı 65.
- **Karar önerisi:** düzelt. 6 yoldaş (halka göre 3), gerçek statlar, tek hamle açıklaması ve doğru düğme durumları olsun; seviye rozeti düzeltilsin.

### E014_Iksir_ve_Parsomen_Maelis.webp
- **Gösterilen ekran/durumlar:** Maelis portresi. 6 ürün kartı: Can İksiri 120, Mana İksiri 120, Saldırı Parşömeni 450, Savunma Parşömeni 450, Hız Parşömeni 500, Arınma İksiri 600. Altta −/1/+ miktar ve SATIN AL.
- **İki halk:** Maelis Elentha NPC'si. Kragmir'de iksirci başkadır (`npc-iksirci-kragmir`, `hub2d.js:163`); ayrı tema gerekir.
- **Karşılanacak durumlardan EKSİK olanlar:**
  - İksirler / Parşömenler sekmeleri yok (`js/ui-town.js:370` IV.tab pots|scrolls).
  - Onay durumu yok.
  - Günlük kalan hak yok.
- **Yanlış/uydurma içerik:**
  - Gerçek ürünler yalnız: Can İksiri, Mana İksiri (`shared/mana.js:25-26`) ve **Enerji Parşömeni**, **Meydan Parşömeni** (`shared/npc.js:58-61`).
  - Saldırı, Savunma ve Hız Parşömeni ile Arınma İksiri yok.
  - Fiyatlar sabit değil, seviyeyle büyür.
  - İksir alımı serbest miktar değil, 1/5/10 paket (`npc.js:51` POT_PACKS). Parşömenlerde günlük sınır var (2 ve 1); Meydan Parşömeni Sv.12 kilitli.
- **Karar önerisi:** düzelt. 4 gerçek ürün, iki sekme, paket düğmeleri ve günlük sınır gösterilsin; Kragmir iksircisi eklensin.

### E015_Karaborsa.webp
- **Gösterilen ekran/durumlar:** başlıklı NPC, "Yeni raf: 02:45:12", 3×3 = 9 ürün (%30–50 indirim şeritli). Altta Ödeme: Yakut, "Yenile: 50 Yakut", Geri.
- **İki halk:** ortak (Yemin Pazarı).
- **Karşılanacak durumlardan EKSİK olanlar:**
  - Alındı/tükendi durumu yok (her raf bir dönemde yalnız bir kez alınır).
  - Seçim ve alım onayı yok.
- **Yanlış/uydurma içerik:**
  - İndirim aralığı **%5–25** (`shared/karaborsa.js:12`); %30–50 yanlış.
  - **Yenileme yok.** "Raf yenilemekle değişmez", 8 saatte bir kendisi değişir (`karaborsa.js:1-3`). "Yenile: 50 Yakut" uydurma.
  - Raf düzeni: 5 Nadir kademe eşya, 2 Eşsiz eşya, 2 malzeme (2 Usta Bileği Taşı, 2 Uğur Muskası, 2 Mühür Taşı, 5 İnce Bileği Taşı, 300 Örs Tozu arasından) (`karaborsa.js:13-21`).
  - "Kadim Rün", "Gölge Taşı" ve "Kor Parçası" malzemeleri yok.
  - 8 saatlik zamanlayıcı ve 9 yuva doğru.
- **Karar önerisi:** düzelt. Yenile kalksın, indirimler %5–25 olsun, gerçek raf düzeni ve "alındı" durumu eklensin.

### E016_Kader_Carki.webp
- **Gösterilen ekran/durumlar:** 8 dilimli çark (Akçe, Yakut, Örs Tozu, Mühür Taşı, Çark Parçası, Nadir Sandık, Kadim Cevher ×2). Sağda "GÜNLÜK ÖDÜLLER", "Günlük Ücretsiz Çevirme: 1/1", 3 kilitli sandık ilerleme çubuğu, "Çevir · 10 Yakut", "Son Kazananlar: Demirhan (Örs Tozu)".
- **İki halk:** başkentte iki halkın çarkı farklı çizilmiş (03/04). Bu ekran nötr; onaylı çark kimliği halka göre değişmeli.
- **Karşılanacak durumlardan EKSİK olanlar:**
  - Dönme ve bekleme animasyonu durumu yok.
  - Sonuç/ödül kartı yok.
  - **Oranlar** gösterilmemiş; kaynakta "Oranlar arayüzde açık gösterilir" kuralı var (`shared/content.js:238`).
- **Yanlış/uydurma içerik:**
  - Ücretli çark 6 dilim: Usta Bileği Taşı, 3 İnce Bileği Taşı, Nadir kademe eşyası, Uğur Muskası, 20 Yakut, Eşsiz eşya (`content.js:227-234`).
  - Ücretsiz çevirme ayrı havuzdan çeker (8 ödül: 300 Akçe, 2 Kaba Bileği Taşı, 40 Örs Tozu…; `:239-248`).
  - "Kadim Cevher", "Çark Parçası", "Nadir Sandık" ve "Mühür Taşı" çarkta yok.
  - 3 sandıklı ilerleme ve "Son Kazananlar" kaynakta yok.
  - 10 Yakut bedeli ve 1/1 ücretsiz hak doğru.
- **Karar önerisi:** düzelt. Dilimler gerçek havuzlara göre olsun; ücretsiz ve ücretli havuz ayrımı ile oran tablosu gösterilsin; sandık çubuğu ve son kazananlar kaldırılsın.

### E017_Tuccar_Halvor_ve_Sarf_Tezgahi.webp
- **Gösterilen ekran/durumlar:** Halvor ("Gezgin Tüccar"). Satın Al / Sat sekmeleri. 8 ürün: Can İksiri, Mana İksiri, Bileme Taşı, Kor Tozu, Efsun Yağı, Kutsal Öz, Sargı Bezi, Kuvvet İksiri. Sağda seçili ürün, miktar ve toplam.
- **İki halk:** Kragmir'de tüccar figürü başka (`npc-tuccar-kragmir`, `hub2d.js:163`). Tezgâh sözleri halka göre (`ui-town.js:116`).
- **Karşılanacak durumlardan EKSİK olanlar:**
  - Satış durumu çizilmemiş (yalnız sekme adı var).
  - Gerçek satış akışı yok: çanta ızgarası, "Sıradanları sat", "Seçiliyi sat (+akçe)", "Balıkları sat".
- **Yanlış/uydurma içerik:**
  - Halvor'un rafı (`shared/npc.js:24-27` NPC_MATS): **Örs Tozu Kesesi** (+20 toz, 900, günde 5) ve **Kaba Bileği Taşı** (1500, günde 5).
  - Sekme adları "Erzak ve Örs Malzemeleri" ve "Genel satış" (`js/ui-town.js:127`).
  - "Bileme Taşı" → Bileği Taşı. "Kor Tozu" → Örs Tozu.
  - Efsun Yağı, Kutsal Öz, Sargı Bezi ve Kuvvet İksiri uydurma.
  - İksirler Maelis'te satılır.
  - "Gezgin Tüccar" unvanı kaynakta yok.
- **Karar önerisi:** düzelt. Gerçek raf (2 ürün + günlük sınır), satış sekmesi çanta ızgarasıyla çizilsin.

### E018_Silah_Zirh_ve_Taki_Saticilari.webp
- **Gösterilen ekran/durumlar:** üç tezgâh yan yana: Silah ve Kalkan (Demirhan), Zırh (Korhan), Takı (Selin). Her birinde 2 ürün ve SATIN AL.
- **İki halk:** ortak (Yemin Pazarı).
- **Karşılanacak durumlardan EKSİK olanlar:**
  - Ortak mağaza düzeni yok: tek dükkân penceresi + raf + bilgi kartı.
  - Satış sekmesi yok.
  - Sarf ve Malzeme (4. tezgâh, Halvor'a gider) yok.
- **Yanlış/uydurma içerik:**
  - NPC adları doğru (`ui-town.js:128-130`, `ui-hub.js:115`).
  - Gerçek sekmeler:
    - Demirhan: Silahlar / Kalkanlar / Tüccara sat.
    - Korhan: Zırhlar (sınıf süzgeci tcCls) / Tüccara sat.
    - Selin: Takılar / Tüccara sat.
  - Ürün adları (Gölge Kılıcı, Çelik Göğüslük…) gerçek eşya adı değil.
  - Fiyatlar (9.500–24.000) gerçek raf fiyatlarına uymuyor (taban × 1,4; kademe 0 silah ≈ 85 akçe, `shared/npc.js:13-16`).
  - Günlük 3 alım sınırı (`NPC_DAILY`) gösterilmemiş.
- **Karar önerisi:** düzelt. Kimlik karesi olarak 3 NPC kullanılabilir. Ama asıl dükkân penceresi tek ve ortak düzen olmalı (sekmeler + raf + bilgi kartı + satış).

### E019_Balik_Tut_Iskele.webp
- **Gösterilen ekran/durumlar:** göl manzarası, olta, şamandıra, "HEDEF BÖLGEDE TUT" çubuğu, büyük TUT! düğmesi, "Atış 8/10". Alt düğmeler: Tüccar'a sat (+1.450), Olta Yükselt (2.000 Akçe), Balık Defteri. Ayrıca pusula, mini harita ve sanal joystick.
- **İki halk:** ortak.
- **Karşılanacak durumlardan EKSİK olanlar:**
  - Sonuç durumu yok: yakalanan tür, nadirlik, ağırlık, malzeme şansı.
  - Balık Defteri içeriği yok.
  - Olta kademeleri yok.
- **Yanlış/uydurma içerik:**
  - Günlük atış **30**, Premium'da +10 (`shared/balik.js:37`). "8/10" yanlış.
  - Olta yükseltme bedelleri 800 / 3.000 / 9.000 (`balik.js:32-36`). "2.000" yanlış.
  - Joystick, pusula ve mini harita oyunda yok; oyun sıra tabanlı ve hareketsiz.
  - Sahne Yemin Pazarı şelale iskelesi olmalı (`sahneler/sahne_balik_tutma.webp`, `ui-hub.js:117` "Şelalenin dibindeki iskele"). Ormanlık göl kaynağa uymuyor.
  - İsırma anında gerçek istem "Çek!" (`balik.js:38` BITE_MS yorumu).
- **Karar önerisi:** düzelt. Joystick, pusula ve mini harita kaldırılsın; sayılar düzeltilsin; sonuç kartı ve defter eklensin; onaylı balık sahnesi kullanılsın.

### E020_NPC_Diyalogu_Saman_Yashka.webp
- **Gösterilen ekran/durumlar:** ork çadırı. Solda Yashka büstü. Diyalog kutusunda "ŞAMAN YASHKA", tek replik, düğmeler Kristal Nöbeti ve Kapat.
- **İki halk:** Yashka tarafsız pazarda; diyalog halka göre çerçevelenir (`ui-anit.js:12` halk).
- **Karşılanacak durumlardan EKSİK olanlar:** CSV'deki öbür kompozisyonlar (hükümdar diyaloğu, çocuk Bran) çizilmemiş.
- **Yanlış/uydurma içerik:**
  - Yashka kimliği **yaşlı ork KADIN** (`js/hub2d.js:157`). Görseldeki figür erkek görünümlü; kadın olduğu net değil. Eski "sakallı erkek ork" figürü bilerek kaldırılmıştı.
  - Unvan "Kemik okuyucu" görünmüyor.
  - Replik uydurma. Gerçek replikler: "Kemiklerim iki yol gösteriyor, yiğit. Hangisine yürürsün?" ve Nöbet/Anıt açıklaması (`js/ui-anit.js:13-14`).
  - Gerçek düğmeler **Kristal Nöbeti** + **Anıt Savaşı** (ana) (`ui-anit.js:15`; `shared/anit.js:9`). "Kapat" var, Anıt Savaşı eksik.
- **Kaynakta olup görselde olmayan:** Anıt Savaşı düğmesi ve unvan satırı. Ortak diyalog şablonu `js/ui-diyalog.js` (kim, ad, unvan, halk, satırlar, son).
- **Karar önerisi:** düzelt. Yashka yaşlı ork kadın olsun, gerçek replikler ve 2 düğme konsun, unvan satırı eklensin.

### E021_Bagimsiz_Canta.webp
- **Gösterilen ekran/durumlar:** ÇANTA. Sekmeler: Tümü, Ekipman, İksir, Malzeme, Görev. Izgara ve sağda bilgi kartı "Çelik Savaş Kılıcı +5 · Destansı" (Saldırı, Savunma, Hız). Düğmeler: Kuşan, Parçala, Sat. Üstte Akçe, Yakut, Örs Tozu.
- **İki halk:** nötr.
- **Karşılanacak durumlardan EKSİK olanlar:**
  - Gerçek filtreler yok: Hepsi / Silah / Zırh / Takı / Kuşanılı / Boşta / Yeni ve Sırala (`js/ui-envanter.js`).
  - Doluluk sayacı yok (n/120, `shared/content.js:130`).
  - Kuşanılı işareti yok.
- **Yanlış/uydurma içerik:**
  - "Destansı" derecesi yok.
  - İksirler çantada yer kaplamaz (`shared/npc.js:50`), "İksir" sekmesi olmamalı.
  - "Görev" eşyası yok.
  - Malzemeler eşya değildir; kaynak sayaçlarıdır (toz, taşlar).
  - Kazma, odun, tahta ve balta gibi malzemeler oyunda yok.
- **Kaynakta olup görselde olmayan:** Örs'te bas, Pazara koy, "Toplu sat / parçala" (breakWin), kıyas satırı (cmpLine).
- **Karar önerisi:** düzelt. Gerçek filtreler, sayaç, 3 derece ve gerçek eylem düğmeleri olsun; iksir ve görev sekmeleri kalksın.

### E022_Parcala_ya_da_Sat.webp
- **Gösterilen ekran/durumlar:** "Sıradan" ve "Nadir" onay kutuları. Seçilmiş ızgara (bazı Eşsiz/turuncu eşyalar da işaretli). "ELDE EDİLECEK" kutusunda +340 Örs Tozu ve +4.250 Akçe. Düğmeler: SEÇİLENLERİ PARÇALA, SEÇİLENLERİ SAT, Kapat.
- **İki halk:** nötr.
- **Karşılanacak durumlardan EKSİK olanlar:**
  - Onay adımı ayrı çizilmemiş. Değerli (Eşsiz) seçimde uyarı olmalı.
  - Seçili sayısı yok.
- **Yanlış/uydurma içerik:**
  - Gerçek düğmeler "Standartları seç / Nadirleri de seç / Temizle" (`js/ui-town.js:70`). "Sıradan" adı yanlış, Standart olmalı.
  - Kuşanılı eşyalar listede yer almaz.
  - Mor çerçeve (Destansı) yok.
  - Kazma eşyası yok.
  - Önizleme doğru yönde: parçala toz verir, sat akçe verir.
  - Örs sekmesi değil, ayrı pencere ("Parçala ya da Sat", `ui-town.js:56`). Bu doğru.
- **Kaynakta olup görselde olmayan:** ipucu satırı ("Elinde n toz"), "n seçili", eşyanın tozu (ızgara notu), bilgi kartı.
- **Karar önerisi:** düzelt. Seçim düğmeleri gerçek ad ve davranışla olsun, onay penceresi eklensin, derece renkleri 3'e insin.

### E023_Unvan_ve_Uzmanlik_Secimi.webp
- **Gösterilen ekran/durumlar:** sekmeler Unvanlar ve Uzmanlık Yolu (Sv. 10, seçili). 4 sınıf kutusunda 8 uzmanlık. Sağda önizleme ("Sur Bekçisi" başlığı, altında "Zırh Yaran" yazısı, etiketsiz 3 çubuk) ve YOLU SEÇ.
- **İki halk:** nötr.
- **Karşılanacak durumlardan EKSİK olanlar:**
  - Unvan seçimi çizilmemiş: `js/ui-kalicilik.js:346` titlePick (Ünvansız + kazanılmış başarım unvanları "[Unvan]", "Bütün unvanlar", Geri).
  - Sınıfa göre düzen yok. Oyuncu yalnız KENDİ sınıfının iki yolunu yan yana görür (`js/ui-sinif.js:1-2, 100`, P.cls !== cls → dönüş).
- **Yanlış/uydurma içerik:**
  - "RAHİP" → Şifacı/Şaman.
  - 8 uzmanlık adı doğru (`shared/paths.js`).
  - 4 sınıfın hepsini seçilebilir göstermek yanlış.
  - Önizlemede başlık ile alt yazı çelişiyor (Sur Bekçisi / Zırh Yaran).
  - Çubuklar etiketsiz.
  - Gerçek seçim penceresinde Bedel / Akçen / Sonraki değişiklik ve "Yolu seç / Yolu değiştir (bedel)" + Vazgeç var (`ui-sinif.js:98-113`; ilk seçim bedelsiz, sonra 500×Sv, `paths.js:13`).
- **Kaynakta olup görselde olmayan:**
  - Yetenek basamakları: aktif 1/20/40/60, pasif 10/30/50.
  - Yol değiştirme onayı ve uyarı metni.
  - Akçe yetersiz durumu.
- **Karar önerisi:** yeni düzen gerekir. Unvan ekranı ayrı çizilsin; uzmanlık ekranı tek sınıfın 2 yolunu karşılaştırsın; onay penceresi eklensin.

---

## En önemli 10 bulgu
1. **E007/E008a/E008b sahneleri onaylı oyun sahneleri değil.** Durum "onayli_sahne_revize_hud", ama sahneler `sahneler/yemin_pazari.webp` ve `klan_obasi_*.webp` ile farklı. Etiket koordinatları S2_YER ile uyuşmaz. E008'de Sancak Direği çeşmenin üstünde.
2. **Noktalar doğru, HUD eksik.** E007'nin 6 ve E008'in 8 nokta adı kaynakla birebir eşleşiyor. Ama HUD 03/04'e uymuyor: oyuncu kartı, Posta/Başarımlar/Ayarlar, sohbet ve SAVAŞ yok; dock'ta Ansiklopedi ve Kervan yerine "Pazar" ve "Menü" var.
3. **E004 onaylı 05 düzeninden sapmış.** Halk seçimi, göz/saç rengi, yüz portreleri, Geri ve zar yok. "Rahip" ve "Savaş Boyası" yanlış; Kragmir'de "Deri Rengi" yazmalı.
4. **E011a/E011b'de kavram hatası.** Başbuğ seçilen oyuncudur, NPC kral değildir. Pencere "Otağ" olmalı; sekmeler Başbuğ / Hazine / Ulufe / Harita. İki halkta sekmeler birbirini tutmuyor. "Ordu Morali" ve "Savaşçı Payı" uydurma.
5. **E010 Diyar Haritası uydurma.** Gerçekte 4 bölge (Vahran Ovası, Kül Geçidi, Kızıl Bahar, Sisli Çukur) ve haftalık hâkim halk var. Diyarın Hâli de yüzde paneli değil: saat, hava, bonus ve tahmin.
6. **E009 iki ayrı pencereyi tek ekranda karıştırmış.** Keşif, Meydan, Şan Divanı ve CZ-PK yok. Klan kilidi "Sv.20" değil, "klana katılınca".
7. **Dükkân ürünleri uydurma.**
   - E014: gerçekte yalnız Can/Mana İksiri + Enerji/Meydan Parşömeni.
   - E017: Halvor yalnız Örs Tozu Kesesi + Kaba Bileği Taşı satar.
   - E015: indirim %5–25; "Yenile" yok.
   - E016: çark dilimleri yanlış, oran tablosu yok.
8. **Sınır aşan ya da yanlış sayılar.** Enerji 160/200 ve 120/180 (gerçek 120). E013'te seviye rozeti 69 (>65). E003'te 4 karakter yuvası (gerçek 3). E019'da atış 8/10 (gerçek 30) ve olta 2.000 (gerçek 800/3.000/9.000).
9. **"Rahip" ve "Destansı" adları oyunda yok.** "Rahip" E003, E004 ve E023'te; doğrusu Şifacı/Şaman. "Destansı" E021'de yazılı, mor çerçeve E021/E022'de; oyunda yalnız Standart/Nadir/Eşsiz var. E021'de ayrıca olmayan İksir ve Görev sekmeleri ve oyunda olmayan malzemeler (odun, kazma) var.
10. **Eksik ikinci halk ve kimlik sapmaları.**
    - E013: yalnız Elentha'nın 3 yoldaşı var, 6 gerekli.
    - E012 ve E014: Kragmir teması ya da NPC'si yok.
    - E020: Yashka yaşlı ork kadın olmalı; replikler ve Anıt Savaşı düğmesi eksik.
    - E005: "Meydan Oku" eylemi yok; profil ile oyuncu kartı karışmış.
