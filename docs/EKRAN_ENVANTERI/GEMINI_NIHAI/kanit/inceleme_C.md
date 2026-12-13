# İnceleme C — E047–E067, beğenilen 03–20, rötuş kontrolü

Kaynak ağaç: `scratchpad/son/oyun-son` (SHA bd6491ac). Yollar bu köke göredir. Görsellerin hepsi Read ile açıldı. Okunamayan küçük yazı uydurulmadı.

## Önce: kaynaktaki genel bulgular (görsellerden bağımsız)
- **Örs'te kaldırılacak sekmeler kaynakta hâlâ var:** `js/ui-town.js:51-53` ORS_TABS = Güçlendir / **Su Ver / Taş Üret / Bakım**. Bakım bildirimi de duruyor: `shared/meta.js:286` (stock: "…Bakım süresi bitince"), `js/ui-kalicilik.js` GO.bakim → `ACT.anvil({tab:'bakim'})`, `shared/sinks.js:50`. "Su vermek için" metni: `shared/content.js:205,211` (Usta Bileği Taşı desc), Pazar rozeti "Su verilmiş" `js/ui-town.js` pzBadges.
- **Sunucu seçimi kalıntısı:** `js/ui-hub.js:673` menüde `['server','clan','Sunucu: Ares']`.
- **Öksüz ACT'ler:** `ACT.rkRewards` ve `ACT.rkClaim` (`js/ui-social.js:257-266`) tanımlı ama hiçbir şablonda `data-a="rkRewards"`/`rkClaim` yok (`rankBar` içindeki `.rk-sp` boş; derlenmiş paket `js/pk-oyun-*.js` de aynı). Gerçek oyunda "Sıralama ödülleri" modalı ve ödül alma şu an açılamıyor.
- `shared/clan.js:29` bağış sınırı `caps: [{lvl:50},{lvl:70}]`: 70 > azami seviye 65, ulaşılamaz basamak.

---

### E047_Siralama.webp
- **Gösterilen:** "Sıralama" başlığı; Oyuncular / Klanlar / Irk Üstünlüğü sekmeleri; solda Genel / Haftalık / Sezon; 5 satırlık oyuncu listesi (sıra, halk arması, ad, sınıf, seviye, puan); altta "Kendi Sıralamanız: #142 … Ödül: 500 Yakut · 25.000 Akçe"; sağ üstte Yakut, gümüş para ve şan değerleri.
- **İki halk:** Nötr pencere. Satırlarda iki halkın arması karışık; ayrı tema gerekmiyor.
- **Eksik durumlar** (üç sekme / dönem-filtre / kendi sıra / ödül): Irk Üstünlüğü ve Klanlar sekmelerinin içeriği yok. "Tümü / Irkım" filtresi yok. **Sıralama ödülleri penceresi (`rkRewards` modalı) ayrı gösterilmemiş.** Ödül al (`rkClaim`) durumu ve kazanılan çerçeve bildirimi de yok.
- **Yanlış veya uydurma:**
  - Dönemler "Genel / Haftalık / Sezon" yazıyor. Gerçekte **Genel / Günlük / Haftalık / Aylık** (`shared/rankper.js:8`). "Sezon" yok.
  - Sınıf "Rahip" geçiyor. Doğrusu Şifacı ya da Kragmir'de Şaman.
  - Puanlar 84.500 gibi. Meydan puanı lig eşiklerine göre ~1000–1400 ölçeğinde (`shared/content.js:221`).
  - "Ödül: 500 Yakut · 25.000 Akçe" yanlış. Gerçek ödül bandı: 1. sıraya 20×m yakut + 2×m İnce Bileği Taşı, 2-3. sıraya 10×m yakut + m İnce Bileği Taşı, 4-10. sıraya 3×m Kaba Bileği Taşı; m = günlük 1, haftalık 3, aylık 8 (`shared/rankper.js:26-31`). Ödülde akçe yok.
  - Gerçek ekranda "Kendi sıranız" satırı yok; kendi satırın yalnız `.me` ile vurgulanıyor.
- **Kaynakta olup görselde olmayan:** `rkFac` (Tümü/Irkım), `pcard` (satıra dokununca oyuncu kartı), klan satırında `clanPage`, `rkRewards` modalı (dönem tablosu + çerçeve listesi), `frameSel` (profil çerçevesi).
- **Karar:** Düzelt. Dönem şeridi gerçek 4 dönemle; filtre eklensin; ödül değerleri `RANK_REWARDS`'tan alınsın. **"Sıralama ödülleri" modalı için ayrı bir panel çizilmeli.** Kodda modala giden düğme bağlanmalı (Opus işi).

### E048_Sancak_Savasi.webp
- **Gösterilen:** "Raunt 2/3 · 2 Nokta Zafer" başlıklı skor çubuğu (1.450/2.000 – 1.120/2.000); Sol / Merkez / Sağ sancak (Merkez "Çatışma"); "Savaş Süresi 06:42, Oyuncu Sayısı 15/15, Hedef: 2 Sancak Ele Geçir"; "Savaş Ödülleri: 850 Şan, 12.500 Akçe"; "Savaşa Katıl" düğmesi.
- **İki halk:** İki halk karşı karşıya, doğru. Ayrı tema gerekmiyor.
- **Eksik durumlar** (hazırlık-katıl / raunt durumu / sonuç): Raunt sonucu (nokta başına A/B) ve savaş sonu ekranı yok. Hazırlık ekranındaki "Bugün n/5" hakkı ve Sv.40 kilidi de yok.
- **Yanlış veya uydurma:**
  - Gerçek düzen: sen + 3 yapay müttefik karşı tarafa karşı (4'e 4). **3 raunt sırayla 3 kontrol noktası**; aynı anda üç sancak yok. Her nokta en çok 80 hamle sürer ve noktayı ortalama kalan can oranı belirler (`js/ui-battle.js:267`, `shared/modes.js:566-583`).
  - "15/15 oyuncu", "06:42 süre", "x/2.000 puan" uydurma.
  - Ödül gerçekte **Şan = 10 + 20 × nokta** (en çok 70) ve nokta başına 3 sefer puanı. Akçe yok.
- **Kaynakta olup görselde olmayan:** `mode` data-m="banner" (Seç), günlük 5 hak, kilit çipi.
- **Karar:** Düzelt. Kompozisyon kullanılabilir ama üç eşzamanlı sancak yerine "Nokta 1/2/3" ilerleyişi gösterilmeli; ödül ve süre metinleri düzeltilmeli; sonuç paneli eklenmeli.

### E049_Anit_Savasi.webp
- **Gösterilen:** "Elentha Ordusu / Kragmir Lejyonu" sancakları, "Etkinlik Durumu: Aktif", "Savaş Bölgesi: Kadim Sütunlar", "Kalan Süre 18:45"; "Kurallar: Anıtı ele geçir ve 10 dakika savun…"; "Katılım Ödülleri: 1.200 Şan, 35.000 Akçe, 150 Yakut"; "Anıt Savaşına Gir".
- **İki halk:** İkisi birden, doğru.
- **Eksik durumlar** (giriş / aktif-sonuç): Yalnız giriş var. Aktif savaş şeridi (puan + anıt canı, combat.js) ve sonuç yok.
- **Yanlış veya uydurma:**
  - Gerçekte süreli etkinlik değil, **20 rauntluk sıra tabanlı savaş**: rakip kahraman öldürmek 1 puan; anıt kesilirse anıta en az %50,1 hasar veren taraf kazanır; ölen kahraman 5 raunt sonra döner (`shared/anit.js:1-19`).
  - Anıtın adı **Sınır Anıtı**. "Kadim Sütunlar", "Ordusu/Lejyonu" uydurma.
  - Ödül: kazanınca seviye×60 akçe + 40 şan, kaybedince seviye×20 akçe + 10 şan, öldürme başına +2 şan. **Yakut yok.**
  - Günde 5 hak, Sv.20'de açılır. Giriş Şaman Yashka'dan (`js/ui-anit.js:1-32`).
- **Kaynakta olup görselde olmayan:** `anitGo` "Savaşa gir / Sv.20'de açılır / Bugünlük hak bitti", "Vazgeç", günlük hak sayacı.
- **Karar:** Düzelt (metin, ödül, kurallar). Aktif ve sonuç durumları için ek panel gerekir.

### E050_Klan_Bul_Kur_ve_Karargah.webp
- **Gösterilen:** Sekmeler Klan Bul / Klan Kur / Başvurularım; arama kutusu; 4 klan satırı ("Seviye 14 · Üyeler 48/50", Başvur); sağda "Klan Kur (50.000 Akçe), Min. Seviye 40".
- **İki halk:** Yalnız Elentha arması. Kragmir sürümü ya da arma değişkeni gerekir.
- **Eksik durumlar** (bul / kur / başvuru / Karargâh): **Karargâh yok** (başlıkta geçiyor). Davetler (Katıl/Reddet), "Başvuruyu geri çek", "Dolu", "herkese açık → Katıl" ayrımı ve "en az güç" yok.
- **Yanlış veya uydurma:**
  - Kurma bedeli **5.000 akçe** (`shared/content.js:250` CLAN.cost); görselde 50.000.
  - Klanlar **Sv.20**'de açılır (`UNLOCK.clan`, content.js:173); görselde 40.
  - Üye sınırı 20–30 arası (CLAN.max 30, `CLAN_LEVELS.cap`); görselde 48/50.
  - "Başvurularım" sekmesi ve klan arama kutusu yok: gerçekte tek sayfada davetler + kur + taraf klanları listeleniyor (`js/ui-klan.js:77-94`).
- **Kaynakta olup görselde olmayan:** `clanJoin`, `clanApply`, `clanUnapply`, `clanDecline`, `clanCreate`; Karargâh tesis önizlemesi (`kl-tpre`, kilitli tesisler).
- **Karar:** Düzelt. Sayılar ve sekmeler düzeltilmeli; Karargâh paneli eklenmeli.

### E051_Klan_Genel_Uyeler_Hazine.webp
- **Gösterilen:** Sekmeler Genel / Üyeler (seçili) / Hazine; solda "Korant Oba Bilgisi" (Klan Seviyesi 8, Klan Deneyimi 84.200/120.000 DP, Klan Şöhreti 15.400, Oba Nişanı 4.850, "Aktif Oba"); sağda rütbe / ad / akçe bağışı tablosu; altta serbest tutar + "Akçe Bağışla".
- **İki halk:** Nötr kurt arması. Klan arması özelleştirilebildiği için uygun.
- **Eksik durumlar** (başvuru / yetki / bağış): Başvurular (Onayla/Reddet), Yetkiler tablosu, Yönet (rütbe ver, çıkar, reisliği devret), üye alımı açık/başvuru düğmesi, "Klandan ayrıl", Genel ve Hazine sekmelerinin içeriği yok.
- **Yanlış veya uydurma:**
  - "Klan Şöhreti" ve "DP" birimi yok.
  - Bağış serbest tutarla değil, **sabit adım düğmeleriyle**: 1.000 / 5.000 / 20.000, günlük sınır 20.000 (`shared/clan.js:29`).
  - Satırlar 250.000 akçe bağış gösteriyor; günlük sınırla tutarsız değil ama örnek abartılı.
  - Rütbeler doğru (Reis / Yardımcı / Kıdemli / Üye).
- **Kaynakta olup görselde olmayan:** `klAccept`, `klReject`, `klOpen`, `klMember`, `klRank`, `klKick`, `klTransfer`, `clanLeave`, `klNotice` (duyuru, tanıtım, en düşük güç), bağış sıralaması, seviye ayrıcalıkları, klan günlüğü; Hazine'de kasa, hazine akışı ve hisar vergisi.
- **Karar:** Düzelt. Bağış düğmeleri ve "Şöhret" düzeltilmeli; başvuru ve yetki durumları eklenmeli.

### E052_Klan_Gorevler_ve_Dukkan.webp
- **Gösterilen:** Görevler listesi (Av Seferi, Savaş Borusu, Ortak Kese, Büyük Av, Hisar Yolu, Bereketli Hafta) ve 6 ürünlü "Oba Dükkânı".
- **İki halk:** Ürün adlarında "Kragmir Demir Miğferi" ve "Elentha Altın Sancağı" karışık; bu ürünler gerçekte yok.
- **Eksik durumlar** (iki ayrı gerçek düzen): İki bölüm yan yana; ayrı düzen değil. İlerleme çubuğu (n/hedef), günlük / haftalık ayrımı, "Klana bugün katıldın" kilidi yok.
- **Yanlış veya uydurma:**
  - **Görev adları doğru**, ama ödüller yanlış. Gerçek Nişan ödülleri: 30 / 30 / 20 / 120 / 120 / 100 (görselde 250–500). Haftalık görevlerde ek taş veya muska var (`shared/clan.js:59-66`).
  - Düğmeler "Tamamla / Başlat / Devam ediyor / Haftalık" yazıyor. Gerçekte yalnız "Al" ya da "Alındı" var; görev başlatılmaz.
  - **Dükkân ürünlerinin hepsi uydurma.** Gerçek 6 ürün: 3 Kaba Bileği Taşı (30), Oba Erzağı (+30 enerji, 50), İnce Bileği Taşı (60, klan Sv.3), Uğur Muskası (120, Sv.5), Mühür Taşı (150, Sv.7), Usta Bileği Taşı (250, Sv.9); her birinin haftalık sınırı var (`shared/clan.js:69-76`). Binek ve balta yok.
- **Kaynakta olup görselde olmayan:** `klQuest` (Al), `klBuy`; "Bu hafta n/max" ve "Klan Sv. N" kilidi.
- **Karar:** Düzelt. İçerik baştan; iki ayrı sekme düzeni gerekir.

### E053_Klan_Sancagi.webp
- **Gösterilen:** Sancak ve pelerinli manken önizlemesi; Arma Seçimi (Kurt, Kartal, Koç, Ejder, Tuğ, Pars); "Sancak Renk Çiftleri: Birincil / İkincil" ile 4 renk (Altın, Lacivert, Kızıl, Demir); "Pelerin Desen Adımları: Aşama 1 Kenarlık, Aşama 2 Nakış, Aşama 3 Kemer"; "Sancağı Kaydet".
- **İki halk:** Nötr. Lacivert-kızıl karışık sancak iki halkı çağrıştırıyor, ama klan rengi serbest olduğu için kabul edilebilir.
- **Eksik durumlar:** Önizleme ve kaydet var. **Pelerin rengi seçimi yok.** Yetkisiz üye görünümü ("yalnızca Reis değiştirir") yok.
- **Yanlış veya uydurma:**
  - Amblem listesinde Koç, Tuğ ve Pars yok. Gerçek liste 32 amblem: Kurt, Kartal, At, Boynuz, Geyik, Ayı, Yaban Domuzu, Yılan, Aslan, Tilki, Baykuş, Kuzgun, Ejder, Pençe, Balta, Yay, Mızraklar, Temren, Miğfer, Örs, Çekiç, Av Borusu, Nal, Dağ, Çam, Meşe Yaprağı, Alev, Güneş, Başak, Şimşek, Burç, Oba Çadırı (`shared/clan.js:115-121`).
  - Sancakta **hilal ve rünler** var. Kaynak kuralı: "inanç simgesi yok" (clan.js:114). Kurt + kartal tek armada birleşmiş; gerçekte tek amblem seçilir.
  - Renkler: gerçekte **12 hazır renk çifti** (zemin + desen) ve **12 pelerin rengi** var; ayrı birincil/ikincil seçimi yok.
  - "Desen adımları" yanlış. Gerçekte **pelerin boyu** klan seviyesiyle uzar: Omuz (1), Sırt (3), Bel (5), Diz (7), Topuk (9), Yer süpüren (10) (`shared/clan.js:136-143`).
- **Kaynakta olup görselde olmayan:** `klPair`, `klSym`, `klCape`, `klBannerSave`, pelerin boyu basamakları.
- **Karar:** Düzelt. Kompozisyon iyi; seçenek grupları gerçek verilerle yeniden kurulmalı; hilal ve rünler kaldırılmalı.

### E054_Oba_Avi_Tepegoz.webp
- **Gösterilen:** Zorluk "Normal / Azgın Av"; "Tepegöz — Oba Canavarı (Seviye 85)" ve "HP 42.500.000/42.500.000" çubuğu; hasar sıralaması (12.450.000 vb.); Av Ödülleri (800 Oba Nişanı, 50.000 Akçe, Kadim Oba Kutusu); "Saldır"; "Süre 08:14, Grup 5/5".
- **İki halk:** Nötr; görseldeki savaşçılar karışık. Uygun.
- **Eksik durumlar** (giriş / zorluk / hasar sırası / ödül / sonuç): Sandık kademeleri (1–4: 50k / 150k / 400k / 1M) ve "Sandık" al düğmesi yok. Önceki av sonucu yok.
- **Yanlış veya uydurma:**
  - Kademeler **Olağan / Azgın / Kudurmuş Av** (`shared/clan.js:81-85`); "Normal" yanlış, Kudurmuş eksik.
  - Seviye 85, üst sınır 65'i aşıyor.
  - Gerçekte canı tükenen boss yok; çubuk **klanın toplam hasarını** sandık eşiklerine göre gösteriyor.
  - Hasar değerleri en üst eşik olan 1M'in 12 katı.
  - Saldırı **tek başına, 60 tur, günde 1 hak**; "Grup 5/5" ve "Süre" yok.
  - Ödüller uydurma. Gerçek sandıklar taş, muska, 20 yakut ve mühür; sıralama ödülü 15 yakut + taş + Nişan (`HUNT_CHESTS`, `HUNT_RANK`).
- **Kaynakta olup görselde olmayan:** `klHunt` (kademe başlat, yetki), `clanClaim`, `mode` data-m="clanboss", kademe başına "Hasarın %100/125/160'ı", Hisar Kuşatması bağlantı satırı.
- **Karar:** Düzelt. Tepegöz sahnesi korunabilir; çubuk, kademe ve ödül panelleri yeniden yazılmalı.

### E055_Hisar_Kusatmasi_ve_Ittifak.webp
- **Gösterilen:** "Karakaya Hisarı — Kuşatma ve İttifak"; sekmeler Kuşatma / Vergi Dağılımı / İttifak; "Irklar Arası Vergi Havuzu 480.000 Akçe"; ittifak (3 klan); canlı kuşatma puanları (4 klan); "Kuşatmaya Katıl".
- **İki halk:** Karakaya Hisarı Kragmir'in hisarı (`shared/content.js:300`; Elentha'nınki **Yelkaya Hisarı**). Görselde Elentha kartalı ile Kragmir gözü karşı karşıya. Oysa kuşatma **aynı ırkın klanları arasında** (hisar ırka özgü). Her iki halk için ayrı görsel gerekir.
- **Eksik durumlar:** İttifak daveti, kabul, ret ve ayrıl düğmeleri yok. Yardım bölümü (yardım iste / et) yok. Pencere zamanı (sonraki kuşatma, sürüyor, sonuç hesaplanıyor) yok. Hak sayacı (Kuşat n/5) yok. Vergi üçe bölünüşü (sahip / ittifak / havuz) yok.
- **Yanlış veya uydurma:**
  - Karşı ırk sancağı yanlış.
  - Gerçekte üç ayrı sekme değil, tek kaydırmalı sayfa (`js/ui-hisar.js:32-71`). İstenen ayrı düzen olarak kabul edilebilir.
  - Para birimi satırında değer yok; "Örs Tozu" ilgisiz.
- **Kaynakta olup görselde olmayan:** `hsInvite`, `hsSend`, `hsAccept`, `hsDecline`, `hsLeave`, `hsAsk`, `hsHelp`; `mode` data-m="siege"; "Son kuşatma" tablosu; Büyük Sefer'e katılım çipi.
- **Karar:** Düzelt. Halk eşleşmesi ve ittifak/yardım durumları eklenmeli.

### E056_Oyuncu_Pazari_Ilan_Ac_ve_Ilanlarim.webp (beğenilen 17 ile karşılaştırma dahil)
- **Gösterilen:** Sekmeler Satın Al / İlan Aç (seçili) / İlanlarım. Solda "Aktif İlanlarım" (4 eşya, İptal Et), sağda "İlan Aç": eşya, fiyat kutusu, "Pazar Vergisi %5 (4.250)", "İlan Ver".
- **İki halk:** Nötr pazar (Yemin Pazarı tarafsız). Uygun.
- **Eksik durumlar:** İlan Aç ile İlanlarım aynı karede birleşmiş; CSV "ayrı düzen" istiyor. Ayrıca eksik:
  - Çanta ızgarasından eşya seçimi
  - Fiyat bandı (en düşük / önerilen / en yüksek)
  - %1 ilan ücreti (iade edilmez)
  - "Eline geçecek" satırı
  - Yuva n/8 ve "bugünkü işlem n/20"
  - Bağlı eşya uyarısı ("Pazar'a konamaz")
  - İlanda kalan süre (48 saat)
  - Boş durum
- **Yanlış veya uydurma:**
  - Düğme "İptal Et" yazıyor; gerçekte **"Geri çek"** (`js/ui-town.js:272`). "İlan Ver" gerçekte **"İlana koy"**.
  - Vergi ırka göre basamaklı (`taxText`, `js/ui-rapor.js:122`); sabit "%5" yanıltıcı.
  - "Efsanevi Yüzük" yanlış; nadirlikler Standart / Nadir / Eşsiz.
  - "Karanlık Zırh", "Kanlı Kılıç", "Kadim Miğfer" oyunda yok (adlar-tr'de bulunamadı).
  - Başlık "Korant Online" plakası ve mavi-gri çerçeve 17'deki pazar dilinden kopuk.
- **17 ile karşılaştırma:** 17'de sekme adları **SATIN AL / SAT • İLAN AÇ / İLANLARIM 0/8** gerçek kodla birebir aynı (`pzSub`). Filtreler (Tümü/Silah/Zırh/Takı, nadirlik, sınıf, arama, Yeni, sayfa 1/6), tablo (Eşya, Sv., Satıcı, Fiyat), "Seçili Eşya" paneli ve "Bugünkü işlem 0/20" de gerçek. Akçe bakiyesi ve X sağ üstte; çerçeve ahşap-taş, arkada pazar sahnesi. E056 bu çerçeveyi, sekme adlarını, bakiye yerini ve X'i kullanmıyor. Para satırında değer yok ve "Örs Tozu" ilgisiz.
- **Kaynakta olup görselde olmayan:** `marketPick`, `pzSet` (bant düğmeleri), `marketSell`, `marketCancel`, `marketSub`.
- **Karar:** Yeni düzen gerekir. 17'nin çerçevesi ve sekme şeridi aynen kullanılmalı; "Sat • İlan aç" ve "İlanlarım n/8" iki ayrı kare olmalı. İçerik gerçek alanlarla yeniden kurulmalı.

### E057_Arkadaslar.webp
- **Gösterilen:** Sekmeler Arkadaş Listesi / Gelen İstekler / Engellenenler. 4 satır ("Sv.58 Savaşçı — AlpArslan", durum Çevrimiçi / Zindanda / Çevrimdışı) ve Mesaj / Profil / Sil düğmeleri. Altta "Oyuncu adı girin" + "Arkadaş Ekle".
- **İki halk:** Nötr; halk rengi yok. Gerçekte adlar halk rengiyle yazılıyor (`fcolor`).
- **Eksik durumlar** (liste / gelen-giden istek / engellenenler / kart): **Giden istekler** (Gönderdiklerin n/max, Geri çek) yok. Gelen istekte Kabul/Reddet yok. Oyuncu kartı yok. "Arkadaşların n/max · çevrimiçi n" sayacı ve boş durum kartı yok.
- **Yanlış veya uydurma:**
  - "Rahip" sınıfı yok.
  - "Zindanda" durumu yok; gerçekte "Çevrimiçi" ya da "Son görülme: x önce".
  - Ad aramayla ekleme yok; ekleme oyuncu kartından yapılır (`js/ui-odeme.js:247`).
  - "Sil" gerçekte **"Çıkar"** ve onay modalı açar.
  - "Profil" ayrı düğme değil; ada dokunmak kartı açar.
  - Gerçek satırda sınıf değil yüz, seviye, ilvTag, klan sancağı ve unvan var.
- **Kaynakta olup görselde olmayan:** `frAccept`, `frDecline`, `frCancel`, `frRemoveAsk`, `unblock`, `pcard`, `pm`.
- **Karar:** Düzelt.

### E058_Posta.webp
- **Gösterilen:** Sekmeler Gelen Kutusu / Yeni Mesaj / Savaş Raporları. Liste (Kuşatma Ödülü, Klan Yardımı, Pazar Satışı, Sistem Bildirisi) ve seçili posta ("Sistem — Karakaya Kuşatma Ödülü"): ekler 15.000 Akçe, 250 Örs Tozu, Nadir Sandık; "Ekleri Al", "Tümünü Al".
- **İki halk:** Nötr.
- **Eksik durumlar** (gelen / yaz / rapor / ek-ödül / boş / seçili): Seçili ve ekli durum var. Yaz, Rapor ve boş durum yok.
- **Yanlış veya uydurma:**
  - Sekmeler gerçekte **Gelen / Posta Yaz / Raporlar** (`js/ui-town.js:384`); görseldeki adlar yakın.
  - Kuşatma kazanımı postayla ödül vermez. Hisar sahipliği vergi payı getirir; havuz dağıtımı postayla gelir. Bu nedenle "Kuşatma Ödülü + Örs Tozu + Nadir Sandık" uydurma.
  - Gerçek posta türleri: Oyuncu, Klan, Kral, Pazar, Sistem postası.
  - Sayaç "n posta · n ekli" yok.
- **Kaynakta olup görselde olmayan:** `mailBack`, `mailDelete`, `mailDelNo` (pazar postası silinemez), "Postayı sil", "Yanıtla"; Yaz sekmesinde Alıcı seçimi (arkadaş / klan / ulus) ve günlük sınır notu.
- **Karar:** Düzelt. Örnek içerik düzeltilmeli; Yaz, Rapor ve boş durum panelleri eklenmeli.

### E059_Sohbet.webp
- **Gösterilen:** Solda Genel / Irk / Klan / Özel sekmeleri; Genel seçiliyken [Irk], [Klan], [Özel] etiketli mesajlar da listede; metin kutusu + Gönder; üstte oyuncu çerçevesi (Seviye 62) ve Akçe / Yakut / Enerji / Örs Tozu / ₺ çubuğu.
- **İki halk:** Nötr.
- **Eksik durumlar:** Özel sekmesinde konuşma listesi ve "‹ Konuşmalar" geri dönüşü yok. Klansızken "Bir klanda değilsin" durumu yok. Emoji düğmesi yok. Sabit duyuru / ferman şeridi (`chpin`) yok. Satırdaki "⋯" (şikâyet / engel) yok. Küçük sohbet şeridiyle ortak görünüm gösterilmemiş.
- **Yanlış veya uydurma:**
  - Kanallar ayrı; Genel sekmesinde başka kanal mesajı görünmez (`js/ui-social.js:133-160`).
  - HUD'da "Örs Tozu" yok; HUD paraları Akçe, Yakut, Enerji.
  - "Hisar kuşatması 21:00" yanlış; pencere `HISAR.hour` 20 (UTC+3).
- **Kaynakta olup görselde olmayan:** `chConv`, `chBack`, `chSend`, `emoOpen`, `msgMenu`.
- **Karar:** Düzelt.

### E060_Kervan_ve_Premium.webp
- **Gösterilen:** Sekmeler "Yakut ile" / "Premium Üyelik" (seçili). Gümüş Premium kartı (30 gün ₺149; "2× Keşif ödülü, Ekstra depo alanı, %10 Tecrübe bonusu") ve Platin kartı (₺299; "2× Keşif, 3 ücretsiz Hızlı Av atlama, %25 Tecrübe, Özel binek"). Sağda "Kervan Paketleri": Kervan Erzak Paketi 350, Binek Yemi ve Nal 180, Muhafız Parşömeni 240 yakut.
- **İki halk:** Nötr.
- **Premium'da yalnız Gümüş ve Platin var.** Bronz eksik. Gerçek kademeler:
  - **Bronz:** 500 yakut, Kervan "Yakut ile" sayfasında, `premBuy` t=1.
  - **Gümüş (₺149) ve Platin (₺299):** yalnız gerçek parayla (`shared/pay.js` prem2/prem3, `shared/config/storePrices.js`, `shared/content.js:255-260`, `js/ui-town.js:519-537`).
  - Fiyatlar doğru.
- **Avantajlar yanlış.** Gerçek Gümüş: Deneyim +%27, Akçe +%20, düşme +%10, Maden ×1,10, +4 ilan yuvası, +4 meydan hakkı. Gerçek Platin: Deneyim +%47, Akçe +%30, düşme +%20, Maden ×1,15, +6, +6. Ortak avantajlar: Keşif ×2 ve 24 saatlik keşif, Hızlı Av günde 3 ücretsiz, Balık +atış (`perkList`, `js/ui-odeme.js:177`). "Ekstra depo alanı" ve "Özel binek" yok.
- **Kervan ürünleri uydurma.** Gerçek "Yakut ile" ürünleri (`shared/content.js:202-207`):

  | Ürün | Etkisi | Bedel | Günlük sınır |
  |---|---|---|---|
  | Enerji Erzağı | +60 enerji | 30 yakut | 3 |
  | Meydan Bileti | +5 hak | 20 yakut | 2 |
  | Uğur Muskası | — | 40 yakut | 2 |
  | Usta Bileği Taşı | — | 60 yakut | 2 |
  | Mühür Taşı | — | 50 yakut | 2 |

  Bunlara Bronz Premium kartı eklenir.
- **Sekmeler:** Gerçekte **"Yakut ile / Gerçek para"** (`js/ui-odeme.js:212-214`). "Gerçek para" sayfasında 6 yakut paketi + Gümüş/Platin + Yakut Kartı/Geçmiş bağlantısı var. İlk Alım Paketi görünmüyor (doğru; `pay.js` retired).
- **Eksik durumlar:**
  - Yerel kipte "Yakında" / "Mağaza yakında açılıyor" (LOCAL: gerçek ödeme yok).
  - "Üst kademedesin" ve "Uzat (+30 gün)".
  - "n yakut eksik" uyarısı.
  - Kervan ürünlerinde "Bugün n/max" sayacı.
  - "Eşsiz eşya ve Boss hakkı satılmaz" notu.
- **Kaynakta olup görselde olmayan:** `shopBuy`, `premBuy`, `payBuy`, `yakutAl` (Kart / Geçmiş), `ACT.premium` (üç kademe yan yana).
- **Karar:** Yeni düzen gerekir (iki gerçek sekme, Bronz dahil). İçerik baştan.

### E061_Yakut_Al_ve_Yakut_Karti.webp
- **Gösterilen:** Sekmeler Paketler / Yakut Kartı / Geçmiş. Üstte "Yakut Kartı (30 gün) — ₺149: Her gün 100 Yakut + Özel Bonuslar". 6 paket: Bir Avuç Yakut 100 ₺49, Yakut Kesesi 320 ₺149, Yakut Sandığı 600 ₺299, Yakut Küpü 1.300 ₺599, Yakut Hazinesi 2.800 ₺1.199, Hakan Hazinesi 7.500 ₺2.499.
- **İki halk:** Nötr.
- **Doğru olanlar:** Sekmeler gerçekle örtüşüyor (gerçek adlar "Yakut Paketleri / Yakut Kartı / Geçmiş", `js/ui-odeme.js:126`). **Paket adları, miktarları ve fiyatları birebir doğru** (`shared/pay.js` PRODUCTS, `storePrices.js`).
- **Yanlış:** Yakut Kartı gerçekte **hemen 250 yakut + her gün 50 yakut**, en çok 90 gün ileri (`pay.js` kart30, PAY.cardMaxDays). "Her gün 100 + Özel bonuslar" yanlış.
- **Eksik durumlar** (paketler / kart / geçmiş / görsel ödeme-onay; gerçek ödeme yok):
  - İlk alım bonusu şeridi ("İlk alım: +N", ×2 değer). Bu, kaldırılan İlk Alım Paketi'nden ayrı bir sistemdir.
  - Kart sekmesi: Hemen / Her gün / Toplam kutuları, "Kartın etkin: n gün", "Bugünkü 50 yakutu al", "En çok 90 gün".
  - Geçmiş: tarih, No, Ödendi / İade edildi / Ödeme itirazı çipleri, boş durum.
  - Ödeme durumları: "Bekle…", "Ödeme onay bekliyor", "Satın alma tamam" modalı, "Ödeme iptal edildi".
  - **Yerel kipte "Mağaza yakında açılıyor" ve düğmelerde "Yakında"** (ilk sürüm kararı).
- **Kaynakta olup görselde olmayan:** `payCard`, `paidBox`, `settled`/`resumePending` durumları, `banner()` metin varyantları.
- **Karar:** Düzelt. Paket ızgarası korunur; kart metni düzeltilmeli; Kart, Geçmiş ve ödeme durum panelleri eklenmeli.

### E062_Takvim_7Gun_ve_28Gun.webp
- **Gösterilen:** Sekmeler 7 Günlük Giriş / 28 Günlük Takvim. Gün 1–7 kartları:

  | Gün | Görseldeki ödül | Durum |
  |---|---|---|
  | 1 | 50.000 Akçe | Alındı |
  | 2 | 200 Enerji | Alındı |
  | 3 | 50 Örs Tozu | Alındı |
  | 4 | 100 Yakut | Al |
  | 5 | Mühür Taşı | Kilitli |
  | 6 | 300 Enerji | Kilitli |
  | 7 | 500 Yakut | Kilitli |

  Altta 28 günlük ilerleme çubuğu (yaklaşık 17 düğüm) ve "Ödülü Al".
- **İki halk:** Nötr.
- **Eksik durumlar:** 28 günlük düzenin kendisi yok (yalnız çubuk). Gerçek aylık takvimde "kaçırıldı" durumu ve 7/14/21/28. büyük ödüller var.
- **Yanlış veya uydurma:**
  - **Ödüllerin hepsi yanlış.** Gerçek CAL7 her gün 2–3 ödül verir: Gün 1 = 500 Akçe + 3 Kaba Bileği Taşı … Gün 7 = Nadir eşya + 50 Yakut + Mühür (`shared/meta.js:136-144`).
  - Sekmeler gerçekte **Etkinlikler / Yedi Gün / Aylık** (`js/ui-kalicilik.js:190-193`); Etkinlikler sekmesi eksik.
- **Kaynakta olup görselde olmayan:** Etkinlikler sekmesi (sunucu saatiyle program), "Takvim x sonra baştan başlar" notu.
- **Karar:** Düzelt. Ödüller gerçek tablolardan alınmalı; 28 gün ızgarası ayrı çizilmeli.

### E063_Cevrimici_Oduller.webp
- **Gösterilen:** "Çevrimiçi Süresi 01:42:15"; 15 / 30 / 60 / 120 / 180 dakikalık sandıklar (Alındı / Ödülü Al / Kilitli), ilerleme "102/180 DK"; her sandıkta akçe, enerji ve yakut ödülü.
- **İki halk:** Nötr.
- **Eksik durumlar:** "Sunucu denetliyor" (isChecking) ara durumu yok. Hepsi alındı durumu yok.
- **Yanlış veya uydurma:**
  - Gerçek eşikler **5 / 10 / 15 / 30 / 60 dakika** ve **sıralı**: her sandığın sayacı bir öncekini aldıktan sonra başlar. Toplam süre çubuğu yanlış model (`shared/meta.js:114-123`, `js/ui-cevrimici.js:1-4`).
  - Gerçek ödüller: 300 akçe + 10 enerji; 600 akçe + 15 enerji; 3 Kaba Bileği Taşı + 900 akçe; 30 enerji + 2 İnce Bileği Taşı; 15 yakut + Uğur Muskası.
- **Karar:** Düzelt (sayı ve model). Sandık sırası kompozisyonu korunabilir.

### E064_Promosyon_Kodu.webp
- **Gösterilen:** Kod girişi, "Kodu Kullan", yan yana başarı ("Kod onaylandı — Ödüller posta kutuna gönderildi") ve hata ("Geçersiz veya süresi dolmuş kod") kartları.
- **İki halk:** Nötr.
- **Sistem kapalı değil.** `shared/promo.js` etkin, 2 kod tanımlı; menüde `promoMenu` var. "Kaldırılmış" diye kaydedilmemeli.
- **Eksik durumlar:** "Bu kodu zaten kullandın" (used-code), "Önce kodu yaz", "Kodu doğru yaz" (3–32 karakter) yok.
- **Yanlış:** Başarı metni gerçekte **"Kod kullanıldı, ödülün çantanda."**; ödül postaya değil doğrudan verilir (`js/ui-hub.js:731`). Gerçek arayüz küçük bir modal (Kullan / Vazgeç); görsel tam sayfa ama kabul edilebilir.
- **Karar:** Düzelt (başarı metni + üçüncü hata durumu).

### E065_Duyurular_Diyar_Akisi_ve_Bildirimler.webp
- **Gösterilen:** Sekmeler Duyurular / Diyar Akışı / Bildirimler. 3 duyuru kartı: "Hafta Sonu Dünya Baskını — Büyük Ejderha Kragmir uykusundan uyandı…", "Gök Yarığı Açıldı", "Karakaya Hisarı Kuşatması". 4 anahtar: Diyar Baskını Bildirimleri, Klan Savaşları & Kuşatmalar, Gök Yarığı Etkinlikleri, Enerji Yenilenme Uyarısı.
- **İki halk:** Nötr.
- **Eksik durumlar** (Duyuru, Diyar Akışı, Bildirim listesi ve ayarları ayrı düzen): Diyar Akışı içeriği yok. Bildirim listesi (olay satırları, "yeni", dokununca ilgili ekran) yok. Cihaz izni ("Aç") yok. Boş durumlar yok.
- **Yanlış veya uydurma:**
  - **"Büyük Ejderha Kragmir" yanlış**: Kragmir bir halk.
  - Bildirim kategorileri uydurma. Gerçek 10 kategori: Enerji, Maden ve Bakım, Pazar ve posta, Meydan, Klan, Yenilenme ve takvim, Başarımlar, Arkadaşlar, Keşif, Etkinlik hatırlatması (`shared/meta.js:284-295`). "Maden ve **Bakım**" kaldırılacak sistem; kategori adı da güncellenmeli.
  - Gerçekte iki ayrı pencere: Duyurular (Duyurular / Diyar akışı, `js/ui-duyuru.js:260`) ve Bildirimler (Bildirimler / Ayarlar, `js/ui-kalicilik.js:137-150`).
- **Karar:** Yeni düzen gerekir (iki pencere, dört ayrı kare).

### E066_Sorun_ve_Teknik_Destek.webp
- **Gösterilen:** "Bir sorun mu var?" şeridi + "Yeni Talep Aç". Solda talepler (Açık / Yanıtlandı); sağda yeni talep: 5 kategori (Ödeme/Satın Alım, Hesap/Giriş, Oyun İçi Hata, Teknik Sorun, Diğer), "Sorunu anlat", Gönder.
- **İki halk:** Nötr.
- **Eksik durumlar:** Talep detayı (mesajlaşma, Destek Ekibi rozeti, "Talebi kapat", Kapandı durumu) yok. Boş durum ("Henüz bir talebin yok") yok. Başlık alanı yok.
- **Yanlış:** Kategoriler gerçekte **4: Hata, Hesap, Ödeme, Diğer** (`shared/destekdata.js:5`); "Teknik Sorun" fazla. Sınırlar (5 açık talep, günde 8) ve "Şifreni yazma" uyarısı yok.
- **Kaynakta olup görselde olmayan:** `spOpen` (detay), `spSay`, `spClose`, `spCat`, `spList`.
- **Karar:** Düzelt. Detay paneli eklenmeli; kategoriler 4'e indirilmeli.

### E067_Ortak_Yardimci_Pencere_Durumlari.webp
- **Gösterilen:** 2×3 kart düzeni:
  1. Eşya detayı (Çelik Savaş Kılıcı +5, Kuşan / Kapat)
  2. Onay gerekli (2.500 Akçe'ye satış, İptal / Onayla)
  3. Bildirim şeritleri (başarı: "İşlem başarıyla tamamlandı", hata: "Yetersiz Akçe veya Enerji")
  4. Kilitli içerik ("Seviye 30 gereklidir, Mevcut 24")
  5. Boş liste ve Yükleniyor
  6. Bağlantı kesildi (Tekrar Dene)

  Altta Elentha / Kragmir tema göstergesi.
- **İki halk:** Tema göstergesi var, ama kartların hepsi tek temada; Kragmir varyantı gösterilmemiş.
- **Gerçekten karşılanan:** tooltip/eşya detayı, onay/iptal, başarı/hata, kilitli, boş, yükleniyor, bağlantı (genel).
- **Eksik olanlar (kaynakta gerçek karşılığı var):**
  - **Çanta dolu:** "Çanta dolu (120/120). Önce eşya sat ya da parçala." (`shared/modes.js:77`, `shared/daily.js:34`; `BAG_LIMIT` 120). Savaşa girişi engelliyor.
  - **Oturum düştü / başka cihaz:** "Hesabın başka bir cihazda açıldı" ve yerel kipte "Oyun başka bir sekmede açıldı" (Buradan devam et) — `js/ui-guvenlik.js:40-49`.
  - **Oyun güncellendi (stale):** "Yenile" (`ui-guvenlik.js:50`).
  - **Yasak (ban):** geçici ve kalıcı; Neden / Bitiş / Kalan, "Şimdi denetle", itiraz satırı (`ui-guvenlik.js:52-59`; `shared/guard.js:77`).
  - **Ağ hatası (gerçek biçim):** tam ekran kart değil, kısa bildirim: "Sunucuya ulaşılamadı. Bağlantını kontrol et." (`js/api.js:59`). Savaşta "Bağlantı koptu, sonuç yeniden gönderiliyor…" (`js/ui-battle.js:304`). Görseldeki "Tekrar Dene" kartının gerçek karşılığı yok.
  - **Bakım:** Kaynakta özel bir bakım ekranı yok; yalnız duyuru metni geçiyor (`js/i18n/en-ui.js:465`). Ürün kararı gerekir: ya duyuru ile anlatılır ya yeni durum tasarlanır.
  - **Diğer gerçek durumlar:** günlük hak bitti ("Bugünlük hak bitti"), "n yakut eksik", tehlikeli işlem onayı (kırmızı `.tehlike` düğme rolü), bildirim kuyruğu biçimi (üst ortada ince şerit, 2,6 sn; `ui-duyuru.js`).
- **Yanlış:** Eşya kartında "Hasar 112-154" aralığı oyunda yok (`STAT_LABEL`, `shared/items.js:732`). "Değer 420 Akçe" ile "2.500 Akçe'ye sat" çelişiyor. Kilit metni gerçekte `lockNote` biçiminde ("Sv. N'de açılır"). CSV "gerçek ekran üzerinde temsil" istiyor; görsel soyut bir pafta.
- **Karar:** Düzelt. Eksik durum kartları (çanta dolu, oturum, güncellendi, yasak) eklenmeli; ağ hatası gerçek bildirim biçimine çekilmeli; bakım için kullanıcı kararı alınmalı.

---

## Beğenilen 03–20 (kısa notlar)
- **03 Elentha Başkenti HD:** Başkent ana ekranı (sehir2). Bina etiketleri gerçek listeyle çoğunlukla uyumlu (`js/ui-hub.js:51-62,108`): Örs, Maden, İksir ve Parşömen, Kader Çarkı, Taş Yemini, Han, Ahır, Zafer Anıtı, Karaborsa, Işınlanma Kapısı. **Kral Otağı ve Kral NPC'si (Edran) eksik.** Sınıf adı yok. Lv.33 geçerli. Kompozisyon korunur; yalnız iki etiket eklenmeli.
- **04 Kragmir Başkenti HD:** 03'ün Kragmir eşi; aynı bina seti, aynı eksik (Kral Otağı ve Volgar). Lv.64 geçerli. Orklar yeşil tenli, doğru. Korunur.
- **05 Karakter Oluştur:** Gerçekle uyumlu: 3 karakter yuvası ("Hesap 2/3"), ad 3–12 harf (`shared/roster.js:28-30`), 4 sınıf, iki halk, cinsiyet, kılıç + kalkanlı savaşçı. Görünüm satırları da var. Korunur. "Ulus" sözcüğü oyunda "halk/taraf" olarak geçiyor; küçük terim düzeltmesi.
- **06 Karakter ve Çanta HD:** Gerçek Karakter penceresi. Sorunlar:
  - **Seviye 83** (>65).
  - Silah tırpan/teber; savaşçı kararı kılıç + kalkan.
  - Sol sekmede **Binek** var. Gerçek sekmeler Karakter / Yetenek / Unvan (`js/ui-party.js:24`); Ahır ayrı.
  - **Pelerin** yuva değil (klandan gelir). **Pantolon** yerine "Bacak". **Kemer yuvası eksik.** Gerçek 13 yuva: Sağ El, Sol El, Baş, Gövde, Bacak, El, Ayak, Küpe×2, Kolye, Yüzük×2, Kemer (`shared/items.js:9-12`).
  - Nitelikler Güç / Çeviklik / Zeka / Can / Savunma yazıyor; gerçek STR / HP / DEX / INT / MP.
  - Çanta 42/120 doğru.

  Kompozisyon korunur; içerik düzeltmesi gerekir.
- **07 Yetenek ve Uzmanlık HD:** Ağaç adları Hücum / Siper / Öfke (ortak) ve uzmanlık adları gerçek. Sorunlar:
  - "Zırh Yaran Kilitli (Sv.60)" yanlış: yol Sv.10'da seçilir, değişim ücretlidir (`shared/paths.js` PATH).
  - Sur Bekçisi'nin ağacı Siper; görselde Hücum sütunu Sur'un altında.
  - **Yetenek adlarının hepsi uydurma** (Kalkan Vuruşu, Hızlı Darbe…). Gerçek adlar örneğin Engelleme, Direnç, Mıhlama, Kalkan Duvarı, Kışkırtma (`js/adlar-tr.js` SKILL_TR).
  - "Bekleme 8 sn" gerçek zamanlı; oyun sıra tabanlı.

  Düzen korunabilir; içerik ağır düzeltme ister.
- **08 Yetenek ve Uzmanlık v2:** Sekmeler Karakter / Yetenek / Unvan gerçekle birebir; "3 tur" bekleme doğru; "1 Temel + 5 Aktif" doğru. Sütunlarda iki yol ağacı ve ortak ağaç. Simge altı adlar okunamadı; "Kalkan Vuruşu" yine uydurma. 07'den daha doğru; korunur, yetenek adları düzeltilmeli.
- **09 Savaş Ekranı HUD:** Gerçek savaş (Dalga 1/3, Küçük Bandikut, Otomatik, Oto İksir, hız düğmesi; tur sayacı yok, doğru). Oyuncu adı "Denetci" (test adı) ve temel yetenek "Kılıç Darbesi" gerçekte "Vuruş" (w_k1); küçük içerik düzeltmesi. Korunur.
- **10 Zafer Ödül Ekranı:** Gerçek sonuç ekranı. Düğmeler Tekrar / Devam / Savaş Dökümü / başkent adı (`placeName` → "Elentha Ak Kuleleri") doğru; 3 yıldız doğru. Kragmir eşi gerekir. Korunur.
- **11 PvE Bölgeler ve Zindanlar:** Sekmeler Bölgeler (Sefer) / Zindanlar (Günlük) / Etkinlikler (Sefer, akın) gerçekle birebir (`js/ui-battle.js:42`). Bölge adları gerçek (Vahran Ovası, Kül Geçidi, Kızıl Bahar Meydanı, Sisli Çukur). Hızlı Av gerçek. Korunur.
- **12 Meydan PvP Arena:** Sekmeler Savaş / Kan Davası / Savunma / Meydan Marketi / Şan Dükkânı gerçekle birebir (`js/ui-meydan.js:41-43`); "Rakipleri Yenile" gerçek. Sorunlar: üst sağda "120 Enerji" (meydan enerji değil günlük hak kullanır: "Bugünkü hakkın n"); rakip kartında ödül "+35 Şan" yerine gerçekte puan ve lig bilgisi. Canlı Meydan ve Sancak Savaşı satırları yok. Korunur; içerik düzeltmesi gerekir.
- **13 Zafer Anıtı Sonuç:** Gerçek ekran (`shared/zafer.js`); skor 14.820–13.940 varsayılan veriyle aynı; "Zafer Lütufu" adı doğru. Ödül gerçekte **1.200 akçe + 25 enerji + 24 saat %5 Deneyim / %5 Akçe**; görseldeki "+1.500 Akçe · Bileği Taşı" yanlış. Kaybeden taraf için "İntikam Yemini" durumu (500 akçe + 15 enerji) eksik. Korunur; ödül metni düzeltilmeli.
- **14 Zafer Anıtı Şeref Sıralaması HD:** **Uydurma sistem.** Zafer Anıtı'nda sıralama sekmesi yok; sıralama ayrı pencerede. Ayrıca:
  - Lvl 86–90 (>65)
  - Barbar, Okçu, Şövalye sınıfları yok
  - "ZP" puanı ve "Sezon I" yok
  - Unvanlar uydurma
  - "Sayfa 1/100"

  Kompozisyon E047 (Sıralama) için kullanılabilir; içerik tamamen yeniden yazılmalı.
- **15 Büyük Örs + Basma:** **Su Ver / Taş Üret / Bakım sekmesi görünmüyor**, doğru (kaynakta hâlâ duruyor, yukarıya bkz.). Gerçekle uyumlu: Usta Bileği Taşı, Uğur Muskası, Tav Közü; +6→+7 başarı %45 (`UP_CHANCE[6]` 0,45). "Başarısız olursa yalnızca taş ve akçe gider" yalnız muska takılıyken doğru; muskasız +6 üstünde bir artı düşer (`shared/items.js:384-386`). Bu denemede gereken taş 3 (`UP_STONES[6]`). 250.000 akçe maliyeti doğrulanamadı. Korunur; uyarı metni muskaya göre değişmeli.
- **16 Maden:** Gerçekle uyumlu: Seviye 1/10, saatte 30 cevher, depo 8 saatte dolar, büyütme 650 akçe, Sv.2'de saatte 60 (`MINE`, `shared/content.js:224`); takas Akçe / Kaba / İnce Bileği Taşı. "Seviye 6 gerekli" doğrulanamadı. Korunur.
- **17 Pazar Ekranı:** Satın al düzeni gerçek kodla birebir (sekmeler, filtre, tablo, Seçili Eşya, Bugünkü işlem 0/20). Eşya adları gerçek (Kayıp Ruh Kolye, Ağır Yaran Gürz, Ulu Kâhin Cübbe, Akıncı Çelik Dizlik; `js/adlar-tr.js`). Korunur. E056 bunun dilinde yeniden çizilmeli.
- **18 Ansiklopedi:** Sekmeler Rehber / Canavarlar / Eşyalar gerçek (`js/ui-rehber.js:329`); silah türleri (Jamadar, Uzun Mızrak dahil) ve eşsiz kılıç adları (Sancak Palası, Kül Dilimi, Geçit Bekçisi, Han Kılıcı) gerçek. "24 bölüm / 144 yaratık / 1.247 kayıt" sayıları doğrulanamadı (yaratık sayısı daha önce 146 ölçülmüştü). Korunur.
- **19 Destan Vahran HD:** **Bölüm adları uydurma ve 5 tane** (İlk Yemin, Vahranın Yıkılışı, Elentha ve Kragmir, Büyük Örsün Ateşi, Sınır Savaşı). Gerçekte 8 bölüm: İki Taht, Kırılan Yemin, Demirdiş, Sözün Bedeli, Üçüncü El, Kızıl Bahar, Taşın Sırrı, Tarihin Külleri (`shared/destan.js:15-79`). Kompozisyon korunur; liste düzeltilmeli.
- **20 Destan Vahran v2:** Bölüm adları gerçekle birebir; açık/kilitli durumları, İlk bitiriş ödülü ve Oyna var. "120 Enerji" çipinin gerçek karşılığı doğrulanmadı. Korunur (19'a göre tercih edilmeli).

---

## Rötuş kontrolü: hero_sancak_priest_m_full_{512,768}_clean.webp
Kopyalar `/tmp/claude-0/s/123195740413/scratchpad/opuskap/rotus_kontrol/` içinde: siyah, beyaz ve gri zemin, ayrıca ayak bölgesinin 3 kat büyütmesi. Betikler `/tmp/claude-0/s/123195740413/scratchpad/araclar_c/`. İki dosya da RGBA ve hiçbir kenara değmiyor (kesik yok).

**Ölçüm (alt %15 = ayak bölgesi):**

| | 512 | 768 |
|---|---|---|
| Figür kutusu | y 19–493 | y 32–736 |
| Ayak bölgesi satırları | 422–493 | 631–736 |
| Yarı saydam piksel (0 < α < 255) | **2.011** (opak 3.720, oran %35) | **1.258** (opak 10.095, oran %11) |
| Yarı saydam ort. RGB / alfa | ≈108,102,97 / α≈125 | ≈84,78,71 / α≈146 |
| α < 64 piksel | 846 | 430 |
| Açık (>180) ve α < 128 | 168 | 0 |

**Alfa delikleri** (dışa bağlı olmayan kapalı saydam bölgeler, ≥4 px):

| Yer | 512 | 768 |
|---|---|---|
| Sağ (arkadaki) ayakkabı burnu | 141 px | **334 px** |
| Sol ayakkabı burnu | 15 px | 37 px |
| Gövde ve omuz zırhı (sağ omuz, göğüs; siyah zeminde siyah lekeler) | 78, 31, 29, 17… | 181, 76, 69, 38… |

Bacaklar ve gölge arasındaki büyük kapalı alan (8.130 px / 3.609 px) doğal boşluktur, kusur değil.

**Görsel inceleme:**
- **Ayakkabı burunlarında net alfa deliği var.** Arkadaki ayakkabıda belirgin, öndekinde küçük; beyaz zeminde beyaz, siyahta siyah görünüyor. Muhtemelen metalin parlak beyaz bölgesi zeminle birlikte silinmiş.
- **Omuz ve göğüs zırhında da aynı tür delikler** siyah zeminde siyah leke olarak görünüyor.
- **Ayak altı gölgesi:** açık gri ve yarı saydam, kenarı basamaklı ve sert kesik. Siyah zeminde açık gri leke olarak duruyor; beyaz zeminde gölge çevresinde soluk açık nokta ve halka var. 512'de açık renkli yarı saydam kenar pikseli var (168); 768'de açık değerli düşük alfa piksel yok.
- **Topuz ışıltısı** sert kesilmiş; siyah zeminde parıltı kenarları çentikli.
- Figür ve arması (kartal, güneş) Elentha Şifacı ile tutarlı.

**Karar:** İki dosya da "clean" sayılamaz. Ayakkabı ve omuz delikleri doldurulmalı, gölge yumuşatılmalı (ya da kaldırılıp oyunun kendi gölgesi kullanılmalı), ışıltı kenarı düzeltilmeli.

---

## En önemli 10 bulgu
1. **Kaynakta Örs hâlâ 4 sekmeli** (Su Ver / Taş Üret / Bakım: `js/ui-town.js:51-53`). Bakım bildirimi (`shared/meta.js:286`) ve "su vermek için" metinleri (`content.js:205,211`) de duruyor. Ayrıca menüde "Sunucu: Ares" var (`ui-hub.js:673`).
2. **E060 Premium'da Bronz yok** (500 yakut). Gümüş/Platin avantajları ve Kervan ürünlerinin hepsi uydurma. Gerçek sekmeler "Yakut ile / Gerçek para"; yerel kipte "Yakında".
3. **E061 paket adları ve fiyatları doğru**, ama Yakut Kartı yanlış (gerçekte 250 + günde 50). Kart, Geçmiş, ödeme durumları ve "Mağaza yakında" eksik.
4. **E047'de "Sıralama ödülleri" modalı yok.** Gerçek kodda da `rkRewards`/`rkClaim` hiçbir düğmeye bağlı değil (öksüz). Dönemler Genel/Günlük/Haftalık/Aylık olmalı; "Sezon" ve "Rahip" yanlış.
5. **E067'de eksik durumlar:** çanta dolu (120/120), oturum başka cihazda/sekmede, oyun güncellendi, yasak (geçici/kalıcı). Ağ hatası gerçekte kısa bildirim; bakım ekranı kaynakta yok (karar gerekir).
6. **E056 17'nin pazar dilinden kopuk.** "İptal Et → Geri çek", "Efsanevi" yok, fiyat bandı ve n/8 yuva eksik. 17 korunarak yeniden çizilmeli.
7. **Klan ekranlarında sayılar yanlış:** E050 kurma bedeli 5.000 (50.000 değil), açılış Sv.20 (40 değil), üye 20–30 (50 değil). E052 dükkân ürünlerinin hepsi uydurma; E053 amblem ve renkler uydurma, hilal ve rünler kurala aykırı; E054 seviye 85, "Normal", ödüller ve grup yanlış.
8. **E048 ve E049 savaş kuralları yanlış:** üç eşzamanlı sancak ve "10 dk savun" yerine 3 sıralı nokta ve 20 rauntluk sıra tabanlı savaş. Yakut ve akçe ödülleri uydurma.
9. **E055 halk eşleşmesi yanlış:** Karakaya Hisarı Kragmir'in ve kuşatma aynı ırkın klanları arasında; görselde Elentha–Kragmir karşı karşıya.
10. **Beğenilen 14 tamamen uydurma** (Sv.90, Barbar/Okçu/Şövalye, ZP). 19'un bölüm adları uydurma (20 doğru). 06'da Sv.83, Binek sekmesi ve Pelerin/Pantolon yuvası var, Kemer yok. 07'nin yetenek adları uydurma. **Rötuş dosyalarında ayakkabı burnu ve omuzda alfa deliği var, gölge sert kesik.**
