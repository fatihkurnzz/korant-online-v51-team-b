# Görsel inceleme B: E024–E046 (23 görsel)
Kaynak: `scratchpad/son/oyun-son` (salt okuma). Görseller 1600×900 webp, hepsi Read ile tek tek açıldı. Yollar `oyun-son/` köküne göredir.

### E024_Basarimlar_ve_Koleksiyon.webp
- Gösterilen ekran/durumlar: Üst sekmeler Başarımlar | Koleksiyon. Solda 4 başarım satırı var: Kara Orman Fatihi 1000/1000, Demir Muhafız 1/1, Kragmir Kuşatması 3/3, Sırlar Çözüldü 10/10. Her satırda "Ödül: X Akçe + Y Yakut" ve ÖDÜLÜ AL düğmesi bulunuyor. Sağda "Koleksiyon İlerlemesi" paneli var: Silahlar 18/30, Zırhlar 14/25, Yaratıklar 62/146.
- İki halk: Nötr lacivert tema, halk arması yok. Ayrı halk sürümü gerekmez.
- Karşılanacak durumlardan EKSİK olanlar: Koleksiyon kategorileri gerçek değil, sekmesi de açık gösterilmiyor. Hiçbir satır yarım ilerlemede ya da kilitli değil; dördü de "tamamlandı + ödül al" durumunda.
- **Koleksiyon ödülleri penceresi (özel kontrol): YOK.** Gerçekte koleksiyon sekmesinde "Koleksiyon ödülleri · n/N alındı · sıradaki: … (x/y)" şeridi ve "Ödüller / n ödül hazır" düğmesi var (`js/ui-kalicilik.js:291-296`). Bu düğme ayrı bir pencere açar (`ACT.collectionRewards`, `:297-303`). Pencerede her kilometre taşının adı, x/y ilerlemesi, ödül çipleri ve "Ödülü al / Alındı / N kaldı" durumu bulunur. Ödüller `shared/collection.js:37-42`'de: 10 çeşit → 500 akçe + 2 taş, 30 → 10 yakut + 2 Nadir taş, 75/150/250 … . "Sadece eksikler" süzgeci (`ACT.collectionMissing`, `:306`) da görselde yok.
- Yanlış/uydurma içerik:
  - Başarımlar akçe ya da yakut ödülü vermez, "Ödülü al" düğmesi de yoktur. Her kademe kalıcı nitelik bonusu verir ("kademe başına Can/Saldırı/Savunma +%", tavanlı) ve kendiliğinden işlenir (`js/ui-kalicilik.js:313-323`, `shared/meta.js:176`).
  - Başarım adları uydurma. Gerçek adlar örneğin Çekiç Sesi, Yılmayan Bilek, Artının Peşinde, Derin Damar, Mühür Kıran, Oba Ateşi (`shared/meta.js:183+`). Satır biçimi de farklı: "Ad · Unvan", kademe rozeti held/max (ör. 1/3).
  - "Kragmir Kuşatması" adı halka özgü ve uydurma.
  - Koleksiyon kartları gerçekte Eşyalar / Yaratıklar / Bosslar / Destan (`:287`). Süzgeçler Tüm eşyalar, Silahlar, Zırhlar, Kalkanlar, Takılar, Yaratıklar, Bosslar, Destan (`:274`). "Silahlar 18/30" kart olarak yok.
- Kaynakta olup görselde olmayanlar: "Unvan ve Bonus" sekmesi (`titles`) ve gerçek adıyla "Vahran Koleksiyonu" sekmesi (`:270`). Kalıcı bonus satırı ve tavan. Kategori süzgeçleri `achCat` (Örs, Maden, Savaş, Boss, Meydan, Klan, Pazar, Koleksiyon, Sadakat, Irk; `shared/meta.js:175`). Sayfalama (`collectionPage`). Eşya satırında "Standart/Nadir kaynağı" düğmeleri (`cxItem`).
- Karar önerisi: **Yeni düzen gerekir.** Başarım satırı ödül değil bonus ve kademe göstermeli. Koleksiyon sekmesi 4 kart, ödül şeridi ve ayrı "Koleksiyon ödülleri" penceresiyle ayrıca çizilmeli.

### E025_Ana_Gorevler_ve_Gorev_Defteri.webp
- Gösterilen ekran/durumlar: Solda 1/2/3. Bölüm satırlarında düğüm ağacı var: Kayıp Karakol, Gölgelerin Uyanışı, Sır Sığınağı, Közlerin Öfkesi, Demir Yolu, Boran Kalesi, Kadim Ayin. Sağda defter paneli: "Gölgelerin Uyanışı · Aktif", 7/12 ilerleme, ödül 4.500 Akçe + 1.200 Tecrübe, GÖREVE GİT ve ÖDÜLÜ AL düğmeleri.
- İki halk: Nötr. Ayrı sürüm gerekmez.
- Karşılanacak durumlardan EKSİK olanlar: "Ayrı defter" ile kastedilen Günlük/Haftalık/Aylık sekmeleri yok. Kilitli düğüm ("Önce: …" ve "N. seviyede açılır") gösterilmiyor. Tamamlandı (✓) ve "Al" rozetli düğümler de yok.
- Yanlış/uydurma içerik:
  - Bölüm ve görev adları uydurma. Gerçekte 16 bölüm var (1 Çıraklık, 2 Örs ve Maden, 3 Diyar Yolu …; `shared/anagorev.js:27-43`) ve 64 görev (m01 İlk Kan, m02 Donan, m04 İlk Kapı …; `:48+`). Her bölümde a, b/c, d yerleşimi bulunur.
  - "Karanlık Mağara" ve "Elentha keşif raporu" oyunda yok.
  - "Tecrübe" ödülü yok. Ana görev ödülleri yalnız akce, energy, yakut, stone, san ve market (sayım `shared/anagorev.js`).
  - Aktif görevde "Ödülü al" görünmez; yalnız `ready` durumunda görünür (`js/ui-anagorev.js:51-52`).
- Kaynakta olup görselde olmayanlar: Sekmeler Ana Görevler, Günlük, Haftalık, Aylık ve "N ödül hazır" rozetleri (`:20,25`). Toplam ilerleme x/64 çubuğu. Bölüm başlıklarında got/all sayısı. Gerçek düğme adı "Git" (`mqGo`).
- Karar önerisi: **Düzelt.** Ağaç düzeni kullanılabilir. Gerçek bölüm ve görev adları, 4 sekme, kilitli/tamam/hazır düğüm durumları eklenmeli ve XP ödülü çıkarılmalı.

### E026_Gunluk_Haftalik_Aylik_Gorevler.webp
- Gösterilen ekran/durumlar: Günlük sekmesi açık. "10 görevden 7'si — Günlük Bonus Sandığı" çubuğu var. 5 satır: Günlük Zindan Tamamla 0/1, 15 Canavar Avla 15/15, Ekipman Geliştir 1/1, Lonca Katkısı Yap 0/1, Kaynak Topla 5/10. Her satırda akçe ve iksir ödülü, AL düğmesi var.
- İki halk: Nötr.
- Karşılanacak durumlardan EKSİK olanlar: Haftalık ve Aylık içerik ve düzeni gösterilmemiş. CSV "farklı bilgi düzenini ayrıca göster" diyor, oysa yalnız Günlük çizilmiş.
- Yanlış/uydurma içerik:
  - Gerçek 10 günlük görev `shared/content.js:177-190`'da: 5 savaş kazan, Örste 3 deneme yap, 5 eşya parçala ya da sat, Bir günlük Boss ile savaş, Meydanda 2 kez dövüş, Maden kazancını topla, Kader Çarkı'nı çevir, Çevrimiçi sandık aç, Bir balık tut, Keşif ödülü al. Görseldeki 5 görevin hiçbiri gerçek değil. "Lonca" kavramı yok; oyunda "Klan" geçer.
  - Her görevin tek ödülü var (enerji, taş, akçe, yakut ya da şan). "Akçe + iksir" ikili ödülü uydurma.
  - Toplu ödül sandık değil: 15 Yakut (`QUEST_ALL`, `:191`).
  - Tamamlanmamış satırda "AL" düğmesi gösterilmiş.
- Kaynakta olup görselde olmayanlar: Günlük giriş hediyesi (`S.daily.gift`). Haftalık ve aylık bonus (`weeklyBonus`, `monthlyBonus`; `js/ui-kalicilik.js:261-263`). Sekme alt yazıları "00:00'da yenilenir / Pazartesi / Ayın 1'inde" (`js/ui-anagorev.js:20`).
- Karar önerisi: **Düzelt ve tamamla.** Gerçek 10 görev ve tek ödül yazılmalı. Haftalık ve Aylık için ayrı karelere ihtiyaç var.

### E027_Ogretici_Orman_ve_Katmani.webp
- Gösterilen ekran/durumlar: Orman zemininde savaş var. Üstte TUR 1 yazısı ve 7 portreli sıra şeridi, sol üstte Sv2 Yaşam/Mana kartı, sağ üstte "Atla" düğmesi görünüyor. Elentha zırhlı şövalye, kukuletalı haydutla karşı karşıya. Anlatıcı yaşlı insan şövalye: "Sıra sende! … Ağır Darbe yeteneğini seç". Yetenekler: Ağır Darbe (oklu), Kalkan Vuruşu, Savunma, Öfke.
- İki halk: Yalnız Elentha çizilmiş. Öğretici replikleri halka göre ayrılıyor (`js/orman.js:47-50`), bu yüzden Kragmir sürümü gerekir.
- Karşılanacak durumlardan EKSİK olanlar: Şehir katmanı (başkentte 'bar' adımından sonraki odak) yok. Diyalog adımları, ganimet ve izci (Corin/Thrak) gösterilmemiş.
- Yanlış/uydurma içerik:
  - Anlatıcı gerçekte **Şaman Yashka** ("Orman Kâhini"; Kragmir'in yaşlı ork kadın şamanı, tek kimlik). Kaynak: `js/orman.js:36, 52-55`.
  - Düşman haydut değil, **Kül Kurdu** (`js/orman.js:34`).
  - Yer adı Kemikli Koru (`:28`).
  - Tur sayacı ve sıra şeridi kullanıcı kararıyla savaşta YOK (CLAUDE.md "Savaş").
  - Savaş çubuğunda gerçekte Temel + 5 yetenek + 2 iksir, Otomatik / Oto İksir / hız düğmeleri bulunur. Görselde 4 yetenek var, iksir yok.
  - Sıra şeridindeki çoklu kahramanlar öğreticide yok.
- Kaynakta olup görselde olmayanlar: `ormanFight`, Yashka'nın sahne 1 ve sahne 3 replikleri, öğreticiyi atlama akışı (`.p26o-x`).
- Karar önerisi: **Yeni düzen gerekir.** Doğru NPC (Yashka) ve doğru düşman (Kül Kurdu) çizilmeli, sıra şeridi ve tur kaldırılmalı, 09 HUD diline uyulmalı.

### E028_Mini_Dizi.webp
- Gösterilen ekran/durumlar: Video oynatıcı (04:12/08:35, OYNAT ve DURAKLAT). Sağda 10 bölüm listesi: 1–3 İzlendi, 4 "Hazır (+1.200 Tecrübe)", 5–10 Kilitli. Bölüm adları Karanlığın Doğuşu … Son Hesaplaşma.
- İki halk: Nötr. Videoda Elentha sancağı var.
- Karşılanacak durumlardan EKSİK olanlar: Bölüm seçimi, kilitli/izlendi ve oynatma durumları var. Ödül alındı sonucu (akçe, XP, 5. ve 10. bölümde taş) gösterilmemiş.
- Yanlış/uydurma içerik:
  - **Mini Dizi bu sürümde KAPALI**: `SERIES_ACIK = false`, menü girişi gösterilmez (`shared/minidizi.js:8-9`, `js/ui-minidizi.js:18`).
  - Bölüm adları gerçekte yalnız "Bölüm N" (`shared/minidizi.js:12`); görseldeki adlar uydurma.
  - Gerçek ödül akçe + XP, 5. ve 10. bölümde ayrıca 1 taş (`:15-19`). Görselde yalnız Tecrübe var.
- Kaynakta olup görselde olmayanlar: "Önce önceki bölümü izle" uyarısı (`seriesLocked`). %80 izleme kuralı.
- Karar önerisi: **Doğrulanamadı / ertele.** Özellik kapalı. Açılırsa adlar "Bölüm N" olmalı ve ödül satırı akçe + XP (+taş) göstermeli.

### E029_Ansiklopedi_Rehber_ve_Yaratiklar.webp
- Gösterilen ekran/durumlar: Sekmeler Eşyalar | Yaratıklar (146) | Rehber. Arama kutusu ve yaratık listesi var: Karanlık Kurt, Kül Trolü, Kragmir Gözcüsü (seçili), Gölge Hayaleti, Zehirli Örümcek, Bataklık Canavarı, Demir Dev, Kemik Şövalye. Ayrıntı panelinde "Seviye 42 · Elit Sınıf", Yaşam 18.500 / Saldırı 420 / Zırh 280 / Direnç %35 ve ganimetler (150–320 akçe, Örs Tozu, Yıpranmış Zırh, Karanlık Kılıç) yazıyor.
- İki halk: Nötr.
- Karşılanacak durumlardan EKSİK olanlar: Eşyalar ve Rehber sekmelerinin içeriği gösterilmemiş.
- Yanlış/uydurma içerik:
  - Yaratık adları uydurma. Gerçek Türkçe adlar `shared/bestiary.js:154 TR_NAME`'de (Küçük Bandikut, Azman Kurt, Trol, Trol Kamı, Tarantula, Kara Şövalye …). "Kragmir Gözcüsü" yaratık olamaz, çünkü Kragmir oynanabilir halk.
  - "Elit Sınıf" ve sabit HP/Zırh sayıları gerçek ayrıntıda yok.
  - Gerçek ayrıntıda saldırı türü, elementler, zayıflık (+%25), dirençler (Sv.+), geçtiği aşamalar, yetenekler, kesim sayısı ve ganimet oranları var (`js/ui-esya.js:142-152`). "Karanlık Kılıç" ve "Yıpranmış Zırh" eşya adları uydurma.
  - Sekme adı gerçekte "Canavarlar"; Rehber ilk ve varsayılan sekme (`js/ui-rehber.js:323-330`).
- Kaynakta olup görselde olmayanlar: Bölge alt sekmeleri `cxZone` (Vahran Ovası, Kül Geçidi, Kızıl Bahar Meydanı, Sisli Çukur). Kart biçimi "tür · N kesim / henüz kesilmedi". Eşya kaydı sayısı (1.247).
- Karar önerisi: **Düzelt.** Düzen kullanılabilir. Adlar, bölge süzgeci ve gerçek ayrıntı alanları değişmeli.

### E030_Savas_Oncesi_VS_ve_Duzen.webp
- Gösterilen ekran/durumlar: "Savaş Öncesi — Hazırlık". Solda "Elentha Birliği" (Savaşçı Sv3, Suikastçı Sv1, Rahip Sv3, Büyücü Sv5) ve Grup Gücü 42.500. Sağda "Kragmir Dalgası" (Kragmir Savaşçısı, Gölge Okçusu, Karanlık İfrit, Kül Devi) ve Düşman Gücü 38.200. Altta Dalga 1/3, 10 Enerji, Seri Savaş anahtarı ve SAVAŞA BAŞLA.
- İki halk: Elentha solda. Kragmir oyuncusu için ayna sürüm gerekir.
- Karşılanacak durumlardan EKSİK olanlar: Solo ve grup ayrımı yok. Yıldız koşulları ("Can > %25" …) yok. Dalga kartları şeridi yok; yalnız "1/3" yazıyor. Düzen seçimi (Karakter/`vsForm`) yok. Olası Ganimet şeridi de yok.
- Yanlış/uydurma içerik:
  - PvE aşamasında düşman karşı halk değil, yaratıktır. "Kragmir Dalgası" ve "Kragmir Savaşçısı" yanlış.
  - Sınıf adı "Rahip" değil, Şifacı/Şaman (`shared/content.js:9-10, 58`).
  - Seri savaş anahtar değil, "Seri ×5 / ×10" düğmeleri (yalnız 3 yıldızla, Sv15'ten itibaren; `js/ui-battle.js:196-197, 247`).
  - Düğme adı "Başla" (+enerji).
  - 4 kahramanın seviyeleri farklı ve düşük (1–5); güç 42.500 bu seviyelerle tutarsız.
  - **11 ile tutarlılık:** 11'deki taş ve ahşap çerçeve, sol dikey sekme dili bu ekrana taşınmamış. Ayrı bir kırmızı/mavi afiş dili kurulmuş.
- Kaynakta olup görselde olmayanlar: `renderVs` alanları: oyuncu adı ve alt satır (Sv · halk · sınıf), `vsCoefs` katsayıları, `elChips` element çipleri, "Oto" düğmesi, Hızlı Av düğmesi (`hooks.vsHav`), dalga kartları (`waveCard`). Kaynak `js/ui-battle.js:186-201`.
- Karar önerisi: **Yeni düzen gerekir.** Sağ taraf yaratık olmalı, koşul kartı, dalga şeridi, Oto, Seri ×5/×10, Hızlı Av ve Karakter eklenmeli, 11 ile aynı çerçeve dili kullanılmalı.

### E031_Bolge_Asamalari_ve_Zindan_Secimi.webp
- Gösterilen ekran/durumlar: Üst sekmeler Bölgeler | Zindanlar (açık) | Etkinlikler. 4 kart: Yeraltı Ocağı Sv30 15 Enerji, Kül Kulesi 20 Enerji, Gök Yarığı Sv35 25 Enerji, Mühürlü Oda 30 Enerji. Altta Hızlı Katılım, Grup Bul ve "Gereksinim: Seviye 30+".
- İki halk: Nötr.
- Karşılanacak durumlardan EKSİK olanlar: Bölgeler (aşama haritası, aşama ayrıntısı, kilitli aşama) ve Etkinlikler gösterilmemiş. "11 korunur" deniyor, oysa 11'in sol dikey sekmeli çerçevesi yerine üst sekmeli yeni bir düzen kurulmuş.
- Yanlış/uydurma içerik:
  - **Avcı Seferi kartı eksik.** Gerçek zindanlar 5 tane: Avcı Seferi, Yeraltı Ocağı, Kül Kulesi, Gök Yarığı, Mühürlü Oda (`js/ui-zindan.js:82-96`).
  - Enerji değerleri yanlış. Gerçekte Yeraltı Ocağı 8 enerji/kat (`shared/rules.js:8`) ve Kül Kulesi 8/kat (`shared/kule.js:11`). Gök Yarığı ve Avcı Seferi enerji değil günlük hak ister (3 ve 2). Mühürlü Oda Mühür Taşı harcar. Oyun içi ipucu: "Zindanlar enerji yerine günlük hak ya da anahtar ister" (`js/ui-zindan.js:102`).
  - Kül Kulesi Sv65'te açılır (`shared/kule.js:10`). Avcı Seferi Sv25'te, Mühürlü Oda Sv30'da açılır (`shared/content.js:173`).
  - "Hızlı Katılım / Grup Bul" kaynakta yok (grep sonucu boş).
- Kaynakta olup görselde olmayanlar: Kartlardaki iz ve durumlar: kat izi `depthTrack`, hafta günleri `riftTrack`, mühür taşı sayısı, "Seri iniş" ve "Katlar" düğmeleri, haftalık zindan düzeni şeridi `modBanner`. 11'deki "Hızlı Av" ve "Diyar Haritası" düğmeleri.
- Karar önerisi: **Düzelt.** 11 çerçevesine dönülmeli, 5 kart konmalı, değerler gerçeğe çekilmeli. Bölgeler ve Etkinlikler ayrıca çizilmeli.

### E032_Yeralti_Ocagi.webp
- Gösterilen ekran/durumlar: Kat merdiveni 11 ✓, 12 (seçili), 13, 14, 15 Boss. Sağ panel: "Sıradaki kat 12/30", 15 Enerji, Maden Ganimetleri (Nadir Zırh Parçası, Demir Cevheri, Akçe), SERİ İNİŞ, İN, "Önerilen Güç".
- İki halk: Nötr.
- Karşılanacak durumlardan EKSİK olanlar: Gerçek sonuç durumu (kat geçildi ve ödül) yok. Boss girişi ayrı gösterilmemiş. Dönem sıfırlama süresi yok.
- Yanlış/uydurma içerik:
  - Kat sayısı 60, "/30" değil (`shared/rules.js:8`). Enerji 8 (15 değil).
  - Kat ödülü Nadir bileği taşı + Nadir eşya; boss katında ayrıca Usta taş ve 5 Yakut. 50. kattan sonra parça eklenir (`shared/pvp.js:182-186`). "Demir Cevheri" ve "Nadir Zırh Parçası" uydurma.
  - Seri iniş yalnız `S.depth < S.depthPrev` iken görünür (`js/ui-zindan.js:80,87`).
  - "Önerilen Güç" kaynakta yok.
- Kaynakta olup görselde olmayanlar: "Katlar" düğmesi (`depthFloors`), "Sıfırlanma <süre>" çipi, haftalık düzen `modBanner`.
- Karar önerisi: **Düzelt.** Değerler (60 kat, 8 enerji, ödüller) düzeltilmeli, sonuç karesi eklenmeli.

### E033_Kul_Kulesi.webp
- Gösterilen ekran/durumlar: "Sıradaki kat 25 — Boss Katı", ardından 24 ve 23. Panelde "Küllerin Tarikatı'nın Adsızı · Seviye 45 · Zorluk: Kabus", 20 Enerji, ödüller Kül Muhafızı Miğferi, Köz Kristali ve Akçe, KULEYE GİR düğmesi, Önerilen Güç 58.000.
- İki halk: Nötr.
- Karşılanacak durumlardan EKSİK olanlar: Normal kat ile boss katı ayrımı yok; yalnız boss gösterilmiş. Kilitli durum (Sv65 altı) yok.
- Yanlış/uydurma içerik:
  - Boss her 10 katta bir gelir (`shared/kule.js:12,43`), yani 25 boss katı olamaz.
  - Açılış Sv65 (Seviye 45 yanlış). Enerji 8.
  - Adsız adı biçimi "Adsız · Kül Dilli / Sönmüş Ocak …" (`:40-42`).
  - Kat ödülü akçe (2400 + 180×kat) + Standart taş; boss katında ayrıca 15 Yakut ve eşya (`:45`). "Miğfer" ve "Köz Kristali" uydurma. "Zorluk: Kabus" yok.
- Kaynakta olup görselde olmayanlar: "Katlar sıfırlanmaz" notu. Gerçek düğme adı "Tırman".
- Karar önerisi: **Düzelt.** Boss katı 10'un katı olmalı, Sv65 kilidi ve normal kat karesi eklenmeli, ödüller düzeltilmeli.

### E034_Gok_Yarigi.webp
- Gösterilen ekran/durumlar: "Yalnızca Cumartesi ve Pazar açılır". 7 gün şeridi var, Cts ve Paz AÇIK. Panelde "Haftalık Etkinlik Ödülleri" (Kader Çarkı Parçası, Akçe, Yakut), Günlük Hak 3/3, 25 Enerji, YARIĞA GİR.
- İki halk: Nötr.
- Karşılanacak durumlardan EKSİK olanlar: Savaş durumu (3 dalga) ve kapalı gün durumu ayrı gösterilmemiş. CSV "giriş ve savaş ayrımı" istiyor.
- Yanlış/uydurma içerik:
  - Enerji harcanmaz, günlük hak harcanır (`shared/modes.js:369-373`).
  - Ödül 3–5 parçadır: Kor / Ayaz / Şimşek Parçası (`shared/rules.js:9`, `shared/content.js:226`) ve kesim akçesi ile XP. Yakut yok.
  - "Haftalık Etkinlik" değil, zindan.
- Kaynakta olup görselde olmayanlar: "Bugün n/3", "3 dalga" çipleri, haftalık düzen.
- Karar önerisi: **Düzelt.** Enerji ve Yakut çıkarılmalı, üç parça türü gösterilmeli, savaş karesi eklenmeli.

### E035_Muhurlu_Oda.webp
- Gösterilen ekran/durumlar: Zincirli mühürlü kapı ve "?" boss silüeti. Panelde MÜHÜR TAŞI: 3, "Rastgele bir Boss çıkar · Eşsiz eşya şansı artar · Günlük sınır yok", olası ödüller (zırh, miğfer, kılıç) ve MÜHRÜ KIR. Üst çubukta Akçe, Yakut, Enerji, Mühür Taşı, Köz; başlıkta "Korant Savaşçısı · Sv. 58".
- İki halk: Nötr.
- Karşılanacak durumlardan EKSİK olanlar: **Açılan gerçek boss durumu yok.** Gerçekte boss iki seçkin yaratıkla çıkar (`shared/modes.js:401-409`).
- Yanlış/uydurma içerik: Büyük ölçüde doğru (`js/ui-zindan.js:94-96` metniyle uyumlu). Gerçek ödül olarak zaferde 1 Nadir taş ve 3 kat eşsiz şansı da yazılabilir. "Korant Savaşçısı" oyuncu adı olarak yer tutucu.
- Kaynakta olup görselde olmayanlar: Mühür taşı ızgarası (8 yuva ve +N), haftalık düzen.
- Karar önerisi: **Mevcut uygun (kapalı durum).** Açılan boss karesi eklenmeli.

### E036_Dunya_Baskini_Karadun.webp
- Gösterilen ekran/durumlar: "Kül Ağası Karadun — SV. 80" ve can çubuğu. "Ortak Hasar: %74,2 / 10.000.000.000". Irk Katkısı Elentha %52, Kragmir %48. "Köz Payı Aşama I/II/III" sandıkları. SALDIR düğmesi.
- İki halk: İki halk birlikte; doğru (ortak havuz).
- Karşılanacak durumlardan EKSİK olanlar: Hazırlık durumu yok (hafta içi kapalı, cumartesi 00:00'da açılır). Sonuç ve posta ödülü durumu yok. Günlük 3 deneme gösterilmemiş. İlk 10 listesi yok.
- Yanlış/uydurma içerik:
  - **Sv. 80 yok** (üst sınır 65).
  - Hedef nüfusa göre kilitlenir (nüfus × 80.000; `shared/baskin.js:18-20`). 10 milyar sabit değil.
  - Barajlar %33 / %66 / %100. Kademe ödülleri akçe, taş, köz ve mühür içerir (`:22-27`). "Köz Payı" adı yanıltıcı.
  - Savaşta kazanma ya da kaybetme yok; 60 tur hasar verilir (`:17`).
- Kaynakta olup görselde olmayanlar: `ACT.baskinGo`, Etkinlikler sekmesindeki kart (`js/ui-baskin.js`).
- Karar önerisi: **Düzelt.** Sv kaldırılmalı, hedef ve baraj göstergesi %33/66/100 olmalı, deneme hakkı eklenmeli. Hazırlık ve sonuç için ayrı kareler gerekir.

### E037_Avci_Seferi_ve_Akin.webp
- Gösterilen ekran/durumlar: Sekmeler Avcı Seferi (açık) | Akın. Harita üzerinde Dalga 1–10, 7 "Güncel", 8–10 kilitli. Enerji Maliyeti 24, Akçe Ödülü 12.500, Düşen Eşyalar (zırh, miğfer, kılıç). SEFERE ÇIK ve AKINA KATIL.
- İki halk: Nötr.
- Karşılanacak durumlardan EKSİK olanlar: CSV iki ayrı kompozisyon istiyor; burada Akın içeriği hiç çizilmemiş. Giriş ve sonuç ayrımı yok.
- Yanlış/uydurma içerik:
  - Avcı Seferinde enerji yok, günde 2 hak var (`shared/rules.js:7`).
  - Ödül her geçilen dalgaya bir bileği taşı: 1–4 Standart, 5–8 Nadir, 9–10 Usta (`shared/modes.js:242`). Eşya düşmez (`drops:false`).
  - Asıl seçim olan **3 aşamalı av rotası** (her aşamada 2 dal, derin rota) yok (`shared/avci.js:11-30`).
  - Akın ayrı bir mod: 4 saatte bir 1 saat açık, günde 3 hak, 12 dalgalık kesim yarışı, puandan şan, 300 puanda taş, 500 puanda köz (`shared/modes.js:643-660`).
- Kaynakta olup görselde olmayanlar: `avciChoices` rota düğmeleri (`js/ui-battle.js:198`), Akın skor tablosu.
- Karar önerisi: **Yeni düzen gerekir.** Avcı Seferi rota seçimi ve Akın skor yarışı iki ayrı ekran olarak çizilmeli.

### E038_Tas_Yemini.webp
- Gösterilen ekran/durumlar: "Taş Yemini — Haftalık Ortak Baskın". Ortada Yemin Taşı, iki yanda halk sancakları. Dört kahraman: Elentha Şövalyesi Sv75, Elentha Okçusu Sv72 (elf kulaklı), Kragmir Savaşçısı Sv74, Kragmir Şamanı Sv71. Altta "Haftalık durum: Bu hafta hazır", "Kül de olsak, yemin taşta kalır." sözü ve YEMİNE KATIL düğmesi.
- İki halk: İki halk birlikte; doğru (ortak baskın).
- Karşılanacak durumlardan EKSİK olanlar: Ritüel (iki el taşa basar, 2,6 sn tören; `js/ui-yemin.js:19-24`) ayrı gösterilmemiş. Savaş öncesi VS ve gerçek sonuç (akçe, 4 taş, ilk zaferde "ty" çerçevesi) yok.
- **Yanlış/uydurma içerik (özel kontrol):**
  - **Sv75/72/74/71 imkânsız.** Seviye üst sınırı 65 (`shared/content.js:5`). Yemin seviyesi `yeminLevel = clamp(p.lvl, 30, 65)` (`shared/yemin.js:24`). Bütün yoldaşlar oyuncuyla aynı seviyede kurulur (`botTeam(env, lvl, …)`, `shared/modes.js:314-316`), dolayısıyla dört farklı seviye de yanlış.
  - **"Elentha Şövalyesi" ve "Elentha Okçusu" sınıf değil.** Sınıflar Savaşçı, Suikastçı, Şifacı ve Büyücü. Okçu yalnız Suikastçının Keskin Nişancı uzmanlığı.
  - Grup, oyuncunun sınıfı + kalan 3 sınıftan oluşur (`rest = CLASS_KEYS.filter(c => c !== cls)`, `shared/modes.js:314`), yani 4 sınıf birbirinden farklıdır. Görselde Şövalye ve Savaşçı iki ön saf.
  - "Kragmir Şamanı" adı geçerli (Şifacının Kragmir adı Şaman; `shared/content.js:10`).
  - Elentha insandır; elf kulaklı okçu yanlış.
  - Dağılım oyuncu + öteki halktan 2 + kendi halkından 1 (`shared/yemin.js:13`). Görsel 2+2 olarak buna uyuyor, ama oyuncu ve yapay zekâ yoldaşlar ("(yemin)" eki) ayırt edilmiyor.
- Kaynakta olup görselde olmayanlar: Gerçek düğme "Yemin et". Çipler: "Bu hafta açık / tutuldu", "3 dalga", akçe miktarı, "Kilitli · Sv.30" (`js/ui-yemin.js:10-15`). Son dalgada "Yemin Bozan".
- Karar önerisi: **Düzelt.** Seviyeler oyuncu seviyesi (≤65) olmalı. 4 farklı sınıf olmalı (ör. Elentha Suikastçı, Elentha Büyücü, Kragmir Savaşçı, Kragmir Şaman). Elf kulağı kaldırılmalı. Tören ve sonuç kareleri eklenmeli.

### E039_Kristal_Nobeti.webp
- Gösterilen ekran/durumlar: "Kayıt açık · 01:45". Otomatik Grup listesinde Savaşçı, Suikastçı, Rahip, Büyücü (can ve mana çubuklu). Kurallar: Ücret 500 Akçe, "5. ve 10. dk Kristal Muhafızı", Ödüller Akçe / Yakut / Taş Sandığı. NÖBETE GİR ve KAYDI BIRAK.
- İki halk: Nötr.
- Karşılanacak durumlardan EKSİK olanlar: Aktif oda/dalga durumu (55 dalga, parti hedefi) yok. Sonuç ve sandık alma yok. Geri sayım var.
- Yanlış/uydurma içerik:
  - Ücret **100.000 akçe** (`shared/nobet.js:24`).
  - 5. ve 10. dakikada +%15 güçlendirme gelir; 12. dakikada boss Lav Yürek gelir, muhafız Kristal Muhafızı (`:28-29`).
  - Ödül Mavi ya da Yeşil Sandık (akçe, yakut, taş, köz ve mühür), haftada 1 tam sandık (`:34-38`). "Taş Sandığı" uydurma.
  - "Rahip" yerine Şifacı/Şaman olmalı.
  - Seviye dilimleri Sv46–59 ve 60+ gösterilmemiş. Parti en çok 8 kişi.
  - Yer adı Sönmüş Mabet ve NPC Şaman Yashka eksik.
- Kaynakta olup görselde olmayanlar: `nbJoin` onayı, `nbLeave` ("ücret geri verilmez"), `nbGo`, `nbClaim`, haftalık tavan uyarısı (`js/ui-nobet.js:59-99`).
- Karar önerisi: **Düzelt.** Ücret, süre çizelgesi ve sandıklar düzeltilmeli, sınıf adı değişmeli. Aktif dalga ve sonuç kareleri eklenmeli.

### E040_Kesif.webp
- Gösterilen ekran/durumlar: Solda harita (Karanlık Orman, Kragmir Sınırı, Elentha Tapınağı). Sağda süreler 15 dk (seçili), 1/4/8 saat ve 24 saat (Premium). "Aktif Süre: 03:14:20", Beklenen Ödüller "Akçe 12.500 · Tecrübe +45.000 TP", "Erken dönüşte ödül verilmez" uyarısı, KEŞFE ÇIK ve ERKEN DÖN düğmeleri. Üst para kutularında değer yok.
- İki halk: Nötr harita. Gerçekte arka plan halka göre değişir (`img/v51k/kesif_<halk>.webp`, `js/ui-kesif.js:96`), bu yüzden ikinci halk sürümü gerekir.
- **Karşılanacak durumlardan EKSİK olanlar (gerçek durumlarla karşılaştırma):**
  - Kaynak 3 ayrı panel çizer (`js/ui-kesif.js:69-97`):
    1. **Boş** ("Keşif Modu"): 5 süre düğmesi, Premium yoksa 24 saat kilitli, Tahmini Ödüller (akçe ve XP), "Keşif boyunca savaşlara katılamazsın. Enerji harcanmaz.", Keşfe Çık.
    2. **Aktif** ("Keşifte"): seçilen süre, Premium 2× rozeti, geri sayım, ilerleme çubuğu, ödül, kilit uyarısı ("Şu an keşiftesin…"), yalnız Erken Dön.
    3. **Tamamlandı**: "Keşif Tamamlandı", kazanılan ödüller, "Ödülü almadan yeni keşfe çıkılmaz", Ödülü Al. Ardından "Keşif Ödülü" modalı (seviye atladı satırı ile).
  - **Erken dönüş onayı** (`confirmBox`: "Keşiften şimdi dönersen hiç ödül alamazsın", `:101`) ayrı modal.
  - Görsel boş ve aktif durumu tek karede karıştırıyor (süre seçimi + aktif süre + iki düğme). Tamamlandı durumu ve onay modalı hiç yok.
- **Aktif Avantajlar penceresi** (`ACT.avantaj`, `:202-213`) görselde yok. Pencerede Premium, han güçlendirmesi, Zafer güçlendirmesi, Sefer Galibi, Keşif durumu ve Hızlı Av (bekleme, token, premium hak) satırları bulunur. HUD'da "Avantajlar · Keşif <süre> / Keşif ödülü hazır" kutucuğu da var (`hooks.avHud`).
- Yanlış/uydurma içerik:
  - Keşifte **varış yeri seçimi yok**; harita ve yer adları uydurma.
  - XP payı çok küçük (`xpShare 0.02`, akçe payı 0.25; `shared/kesif.js:19-20`). 12.500 akçeye karşı 45.000 XP oranı gerçek dışı. "TP" kısaltması oyunda geçmiyor.
  - Savaş menüsündeki Keşif kartı rozetleri gösterilmemiş.
- Kaynakta olup görselde olmayanlar: `kesifSure` Premium uyarısı, Premium 2× rozeti, `kesif_kilitli_savas` uyarısı.
- Karar önerisi: **Yeni düzen gerekir.** Gereken kareler: boş, aktif, tamamlandı, erken dönüş onayı, Aktif Avantajlar, iki halk arka planı. Harita ve yer adları kaldırılmalı.

### E041_Hizli_Av.webp
- Gösterilen ekran/durumlar: Ayrı tam ekran "Hızlı Av" (orman). "Ortak bekleme: 04:32 (5 dk)", "Premium ücretsiz atlama 3/3", "Tahmini Kazanım: Akçe +8.400, Tecrübe +16.200 TP". HIZLI AV BAŞLAT ve ÜCRETSİZ ATLA.
- İki halk: Nötr.
- **Karşılanacak durumlardan EKSİK olanlar (gerçek durumlar):**
  - Hızlı Av ayrı bir ekran değil. Savaş öncesi (VS) ekranında, yalnız olağan sefer aşamasında çıkan bir düğmedir (`hooks.vsHav`, `js/ui-kesif.js:121-138`). Durumları:
    - "denetleniyor…"
    - "Uygun ✓" (enerji maliyetiyle)
    - uygun değil, nedeniyle: Güvenilir zafer yok, Enerji yetersiz, Çanta dolu, Günlük sefer hakkı bitti, Keşiftesin, Savaş sürüyor, Öğretici bitince açılır, Nöbete kayıtlısın (`:119`)
    - **bekleme**: "Bekleme mm:ss · Kaldır · Token: n" ve Premium hakkı düğmesi (`havAtla` tok/prem)
    - keşif kilidi
  - Sonuç modalı: Zafer/Yenilgi, yıldız, XP, akçe, ganimet ya da "Eşya düşmedi" (`ACT.havKos`, `:140-148`).
  - Görselde **token ile atlama** yok (`S.avTok`, tavan 5, kaynağı günlük toplu ödül; `shared/content.js:195-198`). Sonuç ve uygun değil durumları yok.
- Yanlış/uydurma içerik:
  - "Tahmini Kazanım" kaynakta yok.
  - Bekleme sürerken "Hızlı Av Başlat" etkin gösterilmiş; gerçekte bekleme sırasında kilitli (`kilit: true`).
  - Enerji maliyeti gösterilmemiş.
  - "TP" kısaltması oyunda yok.
- Kaynakta olup görselde olmayanlar: Aktif Avantajlar'daki Hızlı Av satırı (bekleme · Token · Premium n/3).
- Karar önerisi: **Yeni düzen gerekir.** VS ekranı alt şeridinde düğme durumları (hazır, bekleme + token/premium, uygun değil, keşif kilidi) ve sonuç modalı olarak çizilmeli.

### E042_Savas_HUD_Boss_ve_Coklu_Birim.webp
- Gösterilen ekran/durumlar: Üstte 6 portreli sıra şeridi (Savaşçı, Suikastçı, Minyon, Büyücü, Boss, Rahip). "Volkanik Muhafız HP %82 654.200/800.000". 4 kahraman ile boss ve 2 minyon. Alttaki 4 yetenek: Hazır, 2 Tur, 3 Tur, Hazır. OTO düğmesi.
- İki halk: Elentha tipi insan kahramanlar. Kragmir (yeşil ork) sürümü gerekir.
- Karşılanacak durumlardan EKSİK olanlar: PvP, boss 2. evre geçişi, gerçek HP/MP sayıları ve sonuç yok. Solo ile grup ayrımı yok.
- **Yanlış/uydurma içerik, 09 ile karşılaştırma:**
  - 09'da sol üstte oyuncu kartı (Sv, HP/MP sayıları), ortada "DALGA 1/3", sağ üstte düşman kartı, birim başlarında "ad · Sv · can/azami" etiketleri bulunur. Alt çubukta **Temel + 5 yetenek + 2 iksir (sayılı)**, açıklama şeridi, Otomatik / Oto İksir / hız (1x, kilitli) düğmeleri var.
  - E042'de sıra şeridi var; bu kullanıcı kararıyla savaşta YOK. Dalga sayacı yok. Yalnız 4 yetenek var, Temel ve iksir yok. Oto İksir ve hız yok.
  - "Tur" geri sayımlı yetenekler ve "Rahip" adı yanlış. "Minyon" adı da yanlış.
  - Boss adı uydurma: lav bossu Lav Yürek (`shared/zones.js:81`).
  - Kahraman HP sayıları yok.
  - Görsel dil (çerçeve, düğme biçimi) 09'dan belirgin biçimde farklı.
- Kaynakta olup görselde olmayanlar: Boss evre-2 çizimi (CLAUDE.md P34-07), boss şeridi `.nb-boss`, OTO ile hız ayrımı.
- Karar önerisi: **Yeni düzen gerekir.** 09'un HUD'u temel alınmalı; çoklu birim ve boss için yalnız düşman kartına boss can çubuğu ve evre eklenmeli.

### E043_Yenilgi_ve_Savas_Dokumu.webp
- Gösterilen ekran/durumlar: "YENİLGİ — SAVAŞ DÖKÜMÜ" tek tablosu: Verilen Hasar 142.850, Alınan 312.400, İyileştirme 24.150, Emilen Kalkan 18.900, Tur Sayısı 18, "Karakter: Sv. 58 Muhafız". ŞEHRE DÖN düğmesi. Üst çubukta Akçe / Yakut / Şan.
- İki halk: Nötr, savaş alanında kızıl sancak.
- Karşılanacak durumlardan EKSİK olanlar: Yenilgi ve döküm tek kartta birleşmiş. Gerçekte bunlar iki ayrı ekran.
- **Yanlış/uydurma içerik, 10 ile karşılaştırma:**
  - 10'da (Zafer) üstte kanatlı arma ve büyük başlık, yıldızlar, Akçe ve Deneyim kartları, "Kazanılan Eşyalar" ve 4 düğme var: Tekrar, Devam, Savaş Dökümü, başkent adı.
  - Gerçek yenilgi ekranı aynı çerçeveyi kullanır (`p25r yenilgi`, mat gümüş-demir arma). 3 kart (Akçe, Deneyim, Eşya "—"), "Karakterini güçlendirip tekrar dene…" ipucu ve düğmeler Tekrar / Savaş dökümü / <başkent adı> bulunur (`js/ui-battle.js:360-381`).
  - Savaş dökümü ayrı bir modal: iki sütun (Sen / Düşman), birim başına verilen hasar, alınan hasar ve iyileştirme, "Geri" düğmesi (`js/ui-rapor.js:15,58,75-79`).
  - "Emilen Kalkan" alanı ve "Muhafız" sınıfı yok.
  - "Şehre Dön" yerine başkent adı yazılır (ör. "Elentha Ak Kuleleri").
  - Ortak dil zayıf: 10'daki kanatlı arma ve ödül kartları yok.
- Kaynakta olup görselde olmayanlar: Tekrar, `repLog` / `repBack`, PvP puan şeridi.
- Karar önerisi: **Yeni düzen gerekir.** 10'un kalıbında yenilgi (gri arma, 3 kart, ipucu, 3 düğme) ve ayrı bir "Savaş Dökümü" modalı (iki sütun birim satırları) çizilmeli.

### E044_Meydan_Kan_Davasi_ve_Savunma.webp
- Gösterilen ekran/durumlar: Üst sekmeler Savaş | Kan Davası (açık) | Savunma. Solda Kan Davası listesi: Sv54 Alkar, Sv61 Boral, Sv64 Erlik; Güç ve RÖVANŞ düğmesi. Sağda "Savunma Kurulumu": Savunma Gücü 184.250, Sv52 Savaşçı, Sv58 Büyücü, Sv45 Okçu, KARAKTERİ DÜZENLE.
- İki halk: Nötr. Rakiplerin halk rengi yok.
- Karşılanacak durumlardan EKSİK olanlar: CSV "Kan Davası ve Savunma farklı sekme düzenleri" istiyor; burada tek sayfada yan yana. "12 korunur" deniyor, oysa 12'nin sol dikey 5 sekmesi (Savaş, Kan Davası, Savunma, Meydan Marketi, Şan Dükkânı) üstte 3 sekmeye inmiş.
- Yanlış/uydurma içerik:
  - **"Okçu" sınıf değil.** Savunma tarafında 3 farklı seviyeli kahraman var.
  - Gerçek Kan Davası satırında şunlar bulunur: ad ve unvan, "Seni meydanda yendi / Savunmanı düşürdü", "n kez", zaman, Sv, puan, halk rengi, "Öç alındı" çipi, "Kaydı yok" durumu, üstte "N hak" (`js/ui-meydan.js:96-105`). Görselde yalnız güç var.
  - "Erlik" adı oyunda Mareşal Marven'in iç kimliği (`shared/zones.js:67 erlik`); rakip adı olarak kullanılması karışıklık yaratır.
- Kaynakta olup görselde olmayanlar: Boş liste metni. "Savunma kayıtları" düğmesi (`reports def`). Savunma ipucu satırı (`:112-116`).
- Karar önerisi: **Düzelt.** 12 çerçevesine dönülmeli ve iki ayrı kare yapılmalı (Kan Davası, Savunma). Okçu kaldırılmalı, satır alanları gerçeğe çekilmeli.

### E045_Meydan_Marketi_ve_San_Dukkani.webp
- Gösterilen ekran/durumlar: Sekmeler Meydan Marketi (Şan ile) | Şan Dükkânı (Kalıcı Bonus) ve 4.850 Şan. Solda "Tüketim ve Ekipman": Savaşçı Miğferi 1.200, Karanlık İksir 250, Savaş Muskası 800, Bileme Taşı 150. Sağda "Kalıcı Geliştirmeler": Saldırı, Savunma ve Can +%2, her biri YÜKSELT 1.500 Şan.
- İki halk: Nötr.
- Karşılanacak durumlardan EKSİK olanlar: İki mağaza aynı karede yan yana; ayrım başlıkla yapılmış. "Günde N", "Bugün n/max" ve tükendi (sold) durumları yok. Şan Dükkânı kilidi (Sv25) yok.
- Yanlış/uydurma içerik:
  - Gerçek market 7 ürün (`shared/content.js:210-218`): İnce Bileği Taşı 120, Usta Bileği Taşı 400, Uğur Muskası 300, Örs Tozu Kesesi 90, Savaşçı Erzağı 80, Mühür Taşı 350, Meydan Bileti 150. Hepsinin günlük sınırı var. Görseldeki ürün adlarının ve fiyatlarının hepsi uydurma. Ekipman (miğfer) satılmaz.
  - Şan Dükkânı Can / Saldırı ve büyü / Savunma için seviye başına +%2, 10 seviye, maliyet 100×(sv+1), yani en çok 1.000 (`:223`). 1.500 Şan imkânsız.
  - Seviye pip'leri ve "Sv x/10 · +%a → +%b" satırı yok.
- Kaynakta olup görselde olmayanlar: "Ürünler her gün yenilenir" notu, "En yüksek" çipi (`js/ui-meydan.js:121-139`).
- Karar önerisi: **Düzelt.** Ürünler ve fiyatlar gerçek olmalı, günlük sayaçlar ve seviye pip'leri eklenmeli. Tercihen iki ayrı kare (12 düzeninde) yapılmalı.

### E046_Canli_Meydan_ve_Sezon.webp
- Gösterilen ekran/durumlar: Sekmeler Canlı Meydan | Sezon | Ödüller | Geçmiş ve "13:00 ve 21:00 saatlerinde açık". Günün Irk Yarışı Elentha %52 / Kragmir %48. "Meydan Puanı 1.840 · Derece: Kanlı Muhafız" ve Sv58 çubuğu. SEZON ÖDÜLLERİ düğmesi.
- İki halk: İki halk birlikte; doğru (ırk yarışı).
- Karşılanacak durumlardan EKSİK olanlar: Sezon, Ödüller ve Geçmiş sekmelerinin içeriği yok. Canlı Meydan eşleşmesi (`liveFind`, hamle süresi 15 sn, +45 şan) gösterilmemiş.
- Yanlış/uydurma içerik:
  - Lig adları Bronz, Gümüş, Altın, Şampiyon (`shared/content.js:220`). "Kanlı Muhafız" derecesi uydurma.
  - Gerçekte Canlı Meydan, Meydan → Savaş sekmesinde bir mod kartı (`js/ui-meydan.js:77`). Sezon ise ayrı bir "Meydan Sezonu" penceresi; sekmeleri Sezon / Ödüller / Geçmiş (`js/ui-pvp.js:159-163`).
  - Gerçek sezon sayfasında şunlar bulunur: lig arması ve puan, sonraki lige kalan puan, sıra ya da "sıralama için N dövüş daha", G/Y sayısı, "Sezon N · tarih · bitişine", ligin sezon sonu ödülleri ve unvanı, lig basamak şeridi, pazartesi puanı ve sezon sonu tahmini, ilk on ve geçen sezon (`:174-194`). Görselde bunlar yok. Sv58 çubuğunun anlamı da belirsiz.
- Kaynakta olup görselde olmayanlar: `seasonTitle` (sezon unvanı seçimi), "Nasıl işler?" açılır bilgisi, "Tüm ödüller".
- Karar önerisi: **Yeni düzen gerekir.** Canlı Meydan kartı 12 içinde kalmalı. Meydan Sezonu için Sezon, Ödüller ve Geçmiş sekmeleri gerçek içerikle çizilmeli.

---
## En önemli 10 bulgu
1. **E038 Taş Yemini:** Sv75/72/74/71 imkânsız (üst sınır 65; yoldaşlar oyuncuyla aynı seviyede, 30–65; `shared/yemin.js:24`, `shared/modes.js:314-316`). "Elentha Şövalyesi" ve "Elentha Okçusu" sınıf değil. Grup 4 farklı sınıftan oluşur (Şövalye + Savaşçı çiftlenemez). Elentha okçusu elf kulaklı çizilmiş.
2. **E024:** Koleksiyon ödülleri penceresi (`collectionRewards`) ve "Sadece eksikler" (`collectionMissing`) hiç yok. Başarımlara uydurma akçe ve yakut "Ödülü al" eklenmiş; gerçekte kademe başına kalıcı nitelik bonusu var.
3. **E040 Keşif:** Boş ve aktif durum tek karede karışmış. Tamamlandı paneli, erken dönüş onay modalı ve Aktif Avantajlar penceresi yok. Harita ve varış yerleri uydurma. XP oranı gerçek dışı.
4. **E041 Hızlı Av:** Gerçekte ayrı ekran değil, VS ekranında bir düğme. Token ile atlama, uygun değil nedenleri ve sonuç modalı yok. Bekleme sürerken "Başlat" etkin çizilmiş.
5. **E042 Savaş HUD:** 09 ile tutarsız. Sıra şeridi var (kullanıcı kararıyla yasak). Temel, iksirler, Oto İksir, hız ve dalga sayacı yok. "Rahip" ve "Minyon" adları ile uydurma boss adı kullanılmış.
6. **E043:** Yenilgi ve döküm tek tabloya indirgenmiş. 10'un kanatlı arma, ödül kartları ve 3–4 düğme dili yok. Gerçek döküm iki sütunlu, birim bazlı ayrı bir modal.
7. **E031 / E032 / E033 / E034:** Zindan enerji değerleri uydurma (15/20/25/30). Gerçekte Ocak ve Kule 8 enerji/kat, Yarık günlük hak, Mühürlü Oda anahtar ister. Avcı Seferi kartı eksik. Kule Sv65'te açılır ve boss her 10 katta gelir (25 değil). Ocak 60 katlı (30 değil). Yarık yakut vermez.
8. **E036 Dünya Baskını:** Karadun "Sv. 80" (>65). Hedef 10 milyar sabit değil, nüfusa göre. Hazırlık, sonuç ve günlük 3 deneme durumları yok.
9. **E044 / E045 / E046 Meydan:** 12'nin sol 5 sekmeli çerçevesi bozulmuş. Savunmada "Okçu" var. Market ürünleri ve fiyatları tamamen uydurma (gerçek 7 ürün). Şan Dükkânı fiyatı 1.500, oysa en çok 1.000. Lig adı "Kanlı Muhafız" uydurma (gerçek: Bronz, Gümüş, Altın, Şampiyon).
10. **E025 / E026 / E029 / E027 içerik uydurması:** Ana görev bölüm ve görev adları (gerçek 16 bölüm, 64 görev) ve XP ödülü uydurma. Günlük görev adları (gerçek 10 görev) ve Lonca uydurma. Yaratık adları ("Kragmir Gözcüsü") uydurma. Öğreticide anlatıcı Yashka yerine insan şövalye, düşman Kül Kurdu yerine haydut çizilmiş. Ayrıca E028 Mini Dizi bu sürümde kapalı (`SERIES_ACIK=false`).
