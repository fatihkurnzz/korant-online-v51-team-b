# B3 grup 5 · Tur 3 raporu (2. oturum, 06.12)

Son çekimler (880×406 ve 667×375, iki halk, 13 ekran): `/tmp/claude-0/s/353143847047/scratchpad/b3/g5/t3/c/` (pano: `P_<ekran>.jpg`; ham: `<halk>_<WxH>_<ekran>.png`; OLCE: `*_olcum.json`). İlk durum: `.../t3/a/`.
**OLCE: 13 ekranda, 4 kombinasyonda liste BOŞ.** İlk durumda 44 px ihlali olanlar: Kral Otağı, İksir ve Parşömen, Han, Kral Volgar/Edran (HUD), Harita (sol ray), sohbet Genel/Irk sekmeleri, Pazar'da Silah ve Kalkan / Takı / Pazar / Şaman Yashka, Klan'da Kapı / Hisar, Diyar Haritası iğneleri (Kızıl Bahar Meydanı, Vahran Ovası). Hepsi kapandı.
Puanlar benim dürüst tahminimdir, bağımsız puan değildir. Zorunlu ret: hiçbir ekranda açık değil (görsel kontrol + OLCE).

## 1. Ekran × halk
| Ekran | Yapılan (bu oturum) | Açık `yerlesim` (neden) | Tahmin E / K | Ret |
|---|---|---|---|---|
| Diyar Haritası | Özet haritanın üstünde (önceki oturumdan, doğrulandı: harita/iğne çakışması YOK). İğne isabet alanı: saydam daire büyütüldü + iğne ortalı baklava `clip-path` (komşu iğneler birbirinin 44 px eksenini kesmez; g kutusu ortası = iğne ortası). Bölge kartları: sağ kenarda soluk geçiş (yan yana kaydırma ipucu); kart doğal yükseklik. | Harita pencerenin ~%45'i (sekme sütunu + taht sahnesi ortak Otağ düzeni); harita etiketleri ~11 px; kartlarda bonus ile çubuk arasında küçük boşluk kaldı | 80 / 81 | kapandı |
| Maden | Doğrulandı: 880'de üç takas tam, 667'de ilk takas tam + ok ipucu. Ekleme: 880'de başlık plakası ortada; çubuk sayısı 12 px. | 667'de başlık solda (sayaçlarla çakışmasın diye); madenci küçük (sahne, grafik) | 84 / 83 | kapandı |
| Han | Doğrulandı: alt başlık köşe süslerinin içinde, düz krem 12 px; üçüncü satır 11.5 px açık ton; göz 24 px. | yok (kalan düşüm grafik) | 86 / 86 | kapandı |
| Ahır | Doğrulandı: portre büyük, 880'de üç kart tam, 667'de 3. kart soluk kenarla; söz balonu kit çerçevesi. | 667'de 3. kart kaydırmayla | 86 / 87 | yok |
| Balık Tut | Pencere arkası karartma .66–.88 → .30–.55 (yalnız Balık/Çevrimiçi/Diyarın Hâli modalları; sahne okunur). Defter / Tüccar'a Sat / Kamış Olta ortak kit ikincil düğme (devre dışıda kit devre-dışı); Kovan kutusu kit çizgisi. | Kovan ikonu yok (mevcut kova/sepet glifi yok, yeni ikon yasak); HUD gizli (bilinçli) | 84 / 83 | yok |
| Takvim (Yedi Gün) | Her ödül kendi ≥38–42 px yuvasında (kit boş yuva `--u-se`; simge üstte, adet sağ alt köşede); 7. gün yuvaları iri, sandık altın çerçeveli. Düğme "Al" → "Ödülü Al". 667'de alt satır kartları örtmüyor (sayfa taşmıyor: 253/253), ödül çipleri kesilmiyor. | Sol sekme sütununun altı boş (kullanıcı kararı: dikey sekme) | 87 / 87 | yok |
| Diyarın Hâli | Yan madalyonlar kalktı; Diyar Haritası kit birincil, Otağ kit ikincil. İki sütunun alt kenarında soluk geçiş (yarım satır = "devamı var"). 667: tahmin notu tek satır, saat başlığı tek satır (16 px), sütun oranı 43/57. Karartma azaldı. | 667'de bonuslar 2,5 satır görünür (kaydırma) | 87 / 87 | yok |
| Çevrimiçi Ödüller | Süre başlığı rozetten ayrık ("51 SAAT" sorunu yok); 667'de sunucu saati başlığın soluna (çakışma yok); karartma azaldı. | yok | 91 / 89 | yok |
| Kader Çarkı | Başlık plakası öbür pencereler gibi ortada (bant 75 → 40 px, kazanılan yer kartlara); parça sayaçları 30 px, başlığın solunda (plakayla çakışmaz); Elentha'da sayaç simgesinin −22 px kayması düzeltildi. | Çark/rün hiyerarşisi yok (grafik) | 86 / 86 | yok |
| Şaman Yashka | Replik şeridin tam genişliğinde (880'de tek satır), yalnız sağ alttaki düğme yeri `shape-outside` ile boş; sayfa sayacı rozet; portre %10 büyük. | 667'de replik 2 satır (alan dar) | 90 / 90 | yok |
| Başkent HUD | Levha yerleşimi (ui-hub.js `h21Yerlesim`): levhalar 44 px dokunma kutusu kadar ayrılır (gerekirse dikeyde az aralanır, 12 tur), saat/sunucu/kaynak/Premium kutularına ve sohbet sekmelerine binmez. Sohbet sekmesi kutusu 46 px; kısa ekranda sekmeler sol rayın sağından başlar. 667'de "Kral Otağı/Kral Edran/Taş Yemini" kümesi aralandı. | Dock etiketleri bitişik (667'de dock ile SAVAŞ arasında yer yok); DENEME rozeti (yalnız geliştirici kipi) | 91 / 89 | yok |
| Yemin Pazarı HUD | Aynı HUD düzeltmeleri; Takı/Pazar/Silah ve Kalkan/Şaman Yashka aralandı. | Konum çipi yok ("Yemin Pazarı (Tarafsız)"): 667'de saat kümesine yer yok, eklemedim | 86 / 86 | yok |
| Klan Obası HUD | Aynı; Hisar artık saat kutusunun altında, Kapı sohbet sekmelerinin üstünde. | Sandık düğmesi rayın 2. sütununda (ortak HUD), Premium hapı | 89 / 89 | yok |

## 2. Değiştirilen dosyalar + kilitler
- `oyun-son/css/b3-g5.css` — sonuna "ÜÇÜNCÜ TUR · 2. OTURUM" bölümü eklendi; tek silme: Kader Çarkı'nda başlığı sola sabitleyen eski h2 kuralı (yerine açıklama satırı).
- `oyun-son/js/ui-hub.js` — `h21Yerlesim()`: dokunma kutusu (HH) ile ayırma, üst kutulara / sohbete binme önleme, 12 tur. `node --check` (.mjs kopya) geçti.
- `oyun-son/js/ui-kalicilik.js` — Yedi Gün alma düğmesi metni. `node --check` geçti.
- Kilitler: `kilit/ui-hub.js` (g5), `kilit/ui-kalicilik.js` (g5). `ui-dunya.js` ve `ui-town.js` g3'te; onlara dokunmadım (Diyar Haritası ve Maden yalnız CSS ile).

## 3. Ortak dosya istekleri
- Yok. (ic-mekan.js / sahne.js / ui-core.js gerekmedi. Not: ui-hub.js'teki levha yerleşimi g5'in HUD ekranları içindir; savaş HUD'u etkilemez.)

## 4. Yeni/değişen görünür TR dizgiler
- `Ödülü Al` (ui-kalicilik.js, Yedi Gün alma düğmesi; eski `Al`). EN sözlüğünde `'Ödülü Al': 'Claim Reward'` zaten var.

## 5. Çekim notları (kabul çekimi için)
- Betik: `/tmp/claude-0/s/353143847047/scratchpad/b3/g5/t3/liste.js` (EKR ortam değişkeniyle ekran seçilir; `cek.sh` 4 kombinasyon + OLCE özeti).
- Ahır/Han/Balık/Maden/Çark/Yashka iç mekân: her birinden önce ve sonra `binaKapat` (liste.js'teki K).
- Takvim `calendar {tab:'n7'}`; Harita `diyarMap`; Diyarın Hâli `worldInfo`; Çevrimiçi `onlineOpen`.
- Yemin Pazarı: `goCarsi`, 6 sn bekle, modal/pencere kapat, çek; sonra yine `goCarsi`.
- Klan Obası: `C.run('clan.create',{name})` (gizli `#cname` girdisiyle), kapat, `goKlan`, 6 sn bekle, kapat, çek.
- HUD levha yerleşimi her 6 karede bir hesaplanır: HUD'a girdikten sonra en az ~1 sn bekleyin.
- Sahne tonu sunucu saatine bağlı (akşam/gece çekimleri koyu).

## 6. V15 grafik ihtiyacı
| Ekran | İstenen grafik / amaç | Ölçü · alfa | Halk farkı | Mevcut varlık neden yetmiyor | Öncelik |
|---|---|---|---|---|---|
| Diyar Haritası | Parşömen Vahran Diyarı haritası (karlı Elentha, volkanik Kragmir) + metal çerçeveli küre iğne ve etiket plakası | harita 1376×768 opak; iğne 96×128 alfa | ortak; iğne halk renkli 2 sürüm | mevcut harita koyu/bulanık | yüksek |
| Maden | Tek parça boyalı maden kompozisyonu (ray, vagon, madenci yakın plan) | 2340×1080 opak | Elentha mavi kristal / Kragmir kızıl kor, yeşil tenli ork madenci | ayrık sprite'lar düz zeminde | yüksek |
| Han | Yakın plan hancı + 4 boyalı içecek görseli | hancı 900×1100 alfa; içecek 256×256 alfa | insan / yeşil ork hancı | mevcut hancı uzak ve küçük | orta |
| Ahır | Seçili binek/yoldaş vitrini (her binek bir adet) + halk sancaklı ahır sahnesi | 900×900 alfa; sahne 2340×1080 | 2 halk | sahnede binek yok | orta |
| Balık Tut | Ay ışıklı geniş göl + iskele + şamandıra; kova/sepet ikonu (Kovan) | sahne 1600×600 opak; ikon 128×128 alfa | ortak | şerit kadraj, kova ikonu yok | orta |
| Kader Çarkı | Çark/rün kompozisyonu (8 dilim, göbek) | 900×900 alfa | Elentha altın / Kragmir dikenli göz göbekli | çark görseli yok | yüksek |
| Çevrimiçi Ödüller | Kademeli sandıklar (ahşap/demir/gümüş/altın) | 256×256 alfa ×4 | Kragmir dikenli kızıl-demir sürüm | dört sandık aynı çizim | düşük |
| Takvim | Boyalı ödül karoları; 7. gün büyük sandık | 128×128 alfa | ortak | düz glifler (yuvalar kit zeminiyle çözüldü) | düşük |
| Diyarın Hâli | Boyalı güneş/şafak/gece/yağmur/poyraz/sis + 4 bonus rozeti | 128×128 ve 256×256 alfa | ırk bonusu 2 sürüm | düz glifler | orta |
| Şaman Yashka | Belirgin yeşil tenli portre | 1024×1280 alfa | ortak | ten soluk zeytin | düşük |
| HUD | Dock baklava plakalı net simgeler | 96×96 alfa | 2 halk | küçük/koyu | düşük |
Ortak (tek satır): pencere arkası aydınlık sahne/gece tonu, halk başlık plakası ve pencere çerçevesi ailesi birliği (Han çerçevesi), konum çipi.
Mevcut varlıkla çözülenler: Takvim ödül yuvaları → `--u-se` (p35 kit boş yuva); Balık/Diyarın Hâli düğmeleri → `--v13-buton-ikincil`, `--v13-buton-birincil`, `--v13-buton-devre-disi`; pencere arkası karartma → yalnız kendi modal seçicilerimle hafifletildi; Kader Çarkı sayaçları → mevcut `ri-shard_*` simgeleri.
