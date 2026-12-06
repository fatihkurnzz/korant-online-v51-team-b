# B3 grup 4 — ÜÇÜNCÜ TUR raporu (Batu devamı, 06.12.2026)

Depo: /home/user/korant-online-v51-team-b (dal team-b/batu-devam). Git yazma yok, paketleme yok. JS `.mjs` kopyasıyla `node --check` geçti.
Çekim: her ekran iki halk × 880×406 / 667×375 (4 kombinasyon) çekildi ve görüntüler açılarak bakıldı. OLCE ölçüm çıktıları: `/tmp/claude-0/s/353143847047/scratchpad/b3/g4/t3/c*/` ve `a*/`.

## 1. Ekran × halk
### Yetenekler_Agac (tur 2: 71, zorunlu ret) — ret KAPANDI
- 667'de ağaçlar iki sütunlu yılan dizilimine geçer (ui-yetenek.js iki konum takımı yazar: `--l2/--t2`, `svg.yt-l2`); HÜCUM/SİPER/ÖFKE üçü yan yana tam görünür (4 kombinasyonda görüldü).
- Düğüm adımı tam 44 px; ağaç sütununun görünür yüksekliği tam satıra yuvarlanır (CSS `round()` + `container-type:size`), ilk görünümde yarım düğüm yok; kaydırma satıra oturur (scroll-snap). 880'de 5 satırlı ağacın 4 satırı, 667'de 3 satırı (6 düğüm) ilk görünümde; gerisi ağaç içi kaydırma.
- Kilit yazısı ("Yalnız … uzmanlığında") düğümleri örten büyük kutu yerine üstte ince şerit; dokunmayı geçirir. Kilitli ağaç soluk ama okunur.
- Alt şerit iki satır (puan + savaş düzeni / üç 44 px düğme); düğmeler gri taş yerine halk renkli ince çerçeveli kit iç düğmesi (Elentha lacivert-altın, Kragmir kızıl-demir); "Düzenden çıkar" da aynı.
- Sol sütun: sınıf düğmeleri 44 px, temel yetenekler (4) iki ölçüde de tam görünür; 667'de başlık "Temel yetenekler" tek satır.
- OLCE: 4 kombinasyonda BOŞ. Açık: kemerli pano/tepe arması/bağlantı oku grafiği yok (V15); kilit şeridi ilk satır düğümlerinin üst kenarına biniyor (küçük). Tahmin: Elentha 84, Kragmir 84. Zorunlu ret: yok.
### Ayarlar_Grafik_Onizleme (tur 2: 73/71, zorunlu ret) — ret KAPANDI
- 667'de pencere ekranın içinde (çerçeve 9–364 px, alt çerçeve görünür); beş kademe satırı 44 px, hepsi ilk görünümde tam; YÜKSEK kenara yapışık değil.
- Kademe açıklamaları artık "…" ile kesilmiyor: liste sütunu genişledi (1,32fr/1,5fr), açıklama 11 px, en çok 3 satır, satır içinde dikey ortalı; seçili kademenin ✓ işareti başlığa binmiyor.
- Sekmelerde simge kalktı (referans gibi yalnız yazı); "Erişilebilirlik" ve alt yazıları ("Görme, duyma, dokunma", "Kimlik, profil") kesilmeden iki satıra sarar; 667'de Erişilebilirlik sekmesi 1,5 kat geniş.
- Önizleme: karakter %116 ölçekle kareyi daha çok doldurur, sahne %12 aydınlık; 667'de değer çipleri kesilmez (iki satır).
- OLCE: 4 kombinasyonda BOŞ. Açık: kademe satırı "başlık solda/açıklama sağda" (referansta ortalı iki satır; 667'de yükseklik buna yetmiyor), başlık plakası arması (ortak), önizleme taht salonu durağan görsel (V15). Tahmin: Elentha 84, Kragmir 83. Zorunlu ret: yok.
### Ogretici_Orman (tur 2: 79/76, zorunlu ret) — ret KAPANDI
- Sayfa sayacı "1 / 4" sağ üstte, atla düğmesinin solunda, 12 px ve okunur; İleri ile çakışmıyor (4 kombinasyonda görüldü). Atla (44×44) halk kit kapat görünümü (--k-close), İleri 112×44 halk birincil kit düğmesi (--k-btn1).
- Metin şeridin dikey ortasına indi, 1 px büyüdü, sayaca/atla düğmesine binmez.
- Halk kimliği: şerit zemini ve üst çizgi halk renginde (Elentha lacivert-altın, Kragmir kızıl-demir), metin alanına halk panel çerçevesi (--k-frame 9 dilim, mevcut varlık), ad plakası halk zemini. İki halk artık ayrışıyor.
- OLCE: 4 kombinasyonda BOŞ. Açık: portre büyütülmedi (genişlik 30cqw sınırında, büyütme metne biner); rün işlemeli özel diyalog çerçevesi V15. Tahmin: Elentha 85, Kragmir 85. Zorunlu ret: yok.
### Ortak_Yukleme (tur 2: 83, zorunlu ret) — ret KAPANDI
- Durum yazısı ("Hazır"/"Oyun dosyaları yükleniyor") çubuğun SOLUNA, aynı satıra alındı; çubuk + yüzde + ipucu açılış resmindeki "Powered by BFS Game" satırının altındaki boş şeritte; çakışma yok (880 ve 667'de görüldü; ekran halk bağımsız).
- Yüzde 11 px, çubuk 15 px kalın; durum yazısı 11 px Cinzel.
- Açık: "100%" biçimi kaynak.html'de üretiliyor (ortak dosya isteği, aşağıda); 880'de yan siyah boşluk P27 kararı (bulanık şerit bilinçli kapatılmış) — dokunmadım. Tahmin: 86. Zorunlu ret: yok. OLCE: boş.
### Ortak_Sunucu_Secimi (tur 2: 78)
- Panel kısaldı (panel görselinin üstü + alt çerçeve dilimi `::after` ile; yeni görsel yok), logo %13, panel %29 büyüdü → "Oyuna gir" panelin hemen altında, alt kenardan ≈30 px paylı (880 ve 667). Sütun başlıkları ve "Powered by" yazısı ölçekle büyüdü (başlıklar ≈10 px; görselin içinde gömülü, daha fazlası panel görselini büyütmeyi ister). Sunucu satırı yazısı 11 px+.
- OLCE: boş. Açık: sütun başlıkları rasterde (≈10 px; V15: yazısız panel görseli istenir). Tahmin: 85. Zorunlu ret: yok.
### Karakter_Olusturma (tur 2: 84, zorunlu ret) — ret KAPANDI
- 667'deki taraf kartı çakışması giderildi: kart içi akış dikey (arma → ad → alt ad → bereket kutusu), kutu 11 px ve kartın içinde; iki halkta 880/667'de görüldü.
- Bütün hedefler ≥44 px (OLCE 4 kombinasyonda BOŞ): TR/EN 44×44, yüz portreleri 44×44, sınıf 2×2 (44 px), cinsiyet 2×44 px, görünüm okları 44×44, ad kutusu 44 px, zar 44 px dokunma alanı, Geri 112×44, Oluştur 150/136×44.
- Sağ panel iki sütun: solda Sınıf + Cinsiyet, sağda Görünüm; her görünüm satırı 44 px (◀ | etiket · değer · sayaç | ▶). Kragmir'de "Kazınmış" ile "1/7" artık ayrı satırda, çakışmıyor. Etiketler/değerler 11–12 px (önce 7–9 px).
- Kahraman, başlık plakası, mühür ve ad kutusu panellerin arasındaki boşluğun ortasına kaydırıldı (CSS translate; placeHero değişmedi).
- Açık: sağ panel referanstan geniş (iki sütun; 44 px kuralı tek sütunda 375 px yüksekliğe sığmıyor) → kahraman ekran ortasından ≈70–85 px solda; yan panel çerçeveleri ince (V15 grafik). Tahmin: Elentha 84, Kragmir 84. Zorunlu ret: yok.
### Menu_Cekmecesi (tur 2: 79/75)
- Alt düğmeler (Ayarlar/Tam Ekran/Karakter Değiştir) artık 44 px tam (OLCE önce 81×43): satırlar 44 px, aralar 2–4 px, modal üst/alt dolgusu 6 px → kutu 667'de 17–389 değil 9–366, alt çerçeve görünür, düğmeler kenara yapışık değil. 880'de de alt çerçeve görünür.
- Sunucu çipi kapat düğmesinden ≥8 px ayrık; Kragmir'de çip lacivert yerine kızıl-demir. Pencere arkası karartması .78 → .58.
- OLCE: 4 kombinasyonda BOŞ. Açık: başlık plakası/kanatlı arma ve satır simgeleri (V15), arka sahne koyuluğu (ortak). Tahmin: Elentha 85, Kragmir 83. Zorunlu ret: yok.
### Ansiklopedi_Rehber (tur 2: 83)
- Sol bölüm listesinin görünür yüksekliği tam satıra yuvarlanır (667'de yarım kesik 5. düğme yoktu → OLCE 81×28 kapandı), kaydırma satıra oturur.
- 667'de başlık özeti "146 Yaratık · 1.247 Eşya" tek satır ve kesilmeden (plaka 22 px sola). Pencere 880'de %87 genişlik, tepe süsü kesilmez (iki yanda sahne payı).
- OLCE: 4 kombinasyonda BOŞ. Açık: tepe arması (ortak), parşömen kenar dokusu (V15). Tahmin: 85/85. Zorunlu ret: yok.
### Bildirimler (tur 2: 80)
- Pencere alçaldı/daraldı: tepe süsü artık ekranın üstünde kesilmiyor (880 ve 667). Süre ("20 sa") ve okunmamış noktası tek satırda dikey ortalı. Liste altında solma (kaydırma ipucu). "Ayarlar" düğmesi çelik yerine halk renkli kit iç düğmesi, 44 px.
- OLCE: BOŞ. Açık: başarım simgesi düz yıldız (V15), sahne koyuluğu (ortak). Tahmin: 85/85. Zorunlu ret: yok.
### Duyurular (tur 2: 85)
- Ortak pencere ayarı (tepe süsü görünür), liste altı solma. İki kart 880'de tam; 667'de ikinci kart kaydırmalı ama solma ipucu var.
- OLCE: BOŞ. Tahmin: 86/86. Zorunlu ret: yok.
### Vahran_Destani (tur 2: 81)
- Başıboş durum çipi ("Açık" / "Kilitli · Sv. n" / "Tamam") bölüm görselinin sağ üstüne rozet oldu (eylem değil, dokunma almaz). Ödüller solda, Oyna sağda aynı hizada; açıklama 12,5 px açık renk.
- Bölüm listesi 44 px satır + 2 px ara, görünür yükseklik tam satıra yuvarlanır (yarım satır yok; 880'de 5, 667'de 4 tam satır), kaydırma satıra oturur. 667'de "VAHRAN: TARİHİN KÜLLERİ" tek satır.
- OLCE: BOŞ. Açık: parşömen bölüm paneli, ödül simgeleri (V15); pencere başlığı "Destan" (ui-core, ortak istek). Tahmin: 85/85. Zorunlu ret: yok.
### Karakter_Secme (tur 2: 80)
- "Oyuna gir" bilgi panelinin içine alındı (tek blok; düğme panel tabanında, 44 px); panel metni ortalı. Karakter listesi logodan ayrık (liste 74 px'ten başlar); logonun altında görünür olan sunucu etiketi "Ares" (data-a=server, 33×12) 44 px dokunma alanı aldı (::after).
- Kahraman ölçeği bu turdan önceki commit'te büyümüştü (≈%80 yükseklik) — tekrar yapılmadı.
- OLCE: 4 kombinasyonda BOŞ. Açık: logo düz yazı (V15 taçlı logo), kart/panel süslü çerçevesi (V15). Tahmin: 85/85. Zorunlu ret: yok.
### Basarimlar_Koleksiyon (tur 2: 69, zorunlu ret) — önceki oturumun "bitti" beyanı DOĞRULANDI
- 4 kombinasyonda yeniden çekildi: başlık özeti "20/119 Kademe · +%2,5 Güç" tek satır ve tam; süzgeç şeridi taşmıyor (Silahlar/Zırhlar/Kalkanlar/Takılar/Sadece eksikler); 880'de 2 tam kayıt satırı (4 kayıt), 667'de 2 tam kayıt; kaynak düğmeleri halk renkli kit iç düğmesi. Bu tur değişiklik yapılmadı (ortak pencere küçültmesinden bilinçli hariç tutuldu: küçülünce kaynak düğmeleri 36 px'e düşüyordu).
- OLCE: 4 kombinasyonda BOŞ. Açık: 880'de pencere tepe süsü ekran üstüne yakın; 4 kategori kapak görseli yok (V15). Tahmin: Elentha 84, Kragmir 84. Zorunlu ret: yok.
### Karakter_Ustalik — DOKUNULMADI (talimat gereği; kullanıcı kararı bekliyor)
- OLCE (Karakter sekmesi, değişmeden): 880: kuşam yuvası 38×37, nitelik "+" 42×22, çanta "+2" seçimi 50×39; 667: kuşam yuvası 34×33, "+" 41×22, süzgeç sekmeleri 36×44. 7 kuşam yuvası ~210 px sütunda 44 px adımla sığmaz (yeniden yerleşim ister). Zorunlu ret: yanlış durum (Ustalık kapalı) + 44 px — karar bekliyor.

## Özet tablo (tahmini puan, dürüst)
| Ekran | Elentha | Kragmir | Zorunlu ret | OLCE (4 komb.) |
|---|---|---|---|---|
| Yetenekler_Agac | 84 | 84 | yok (kapandı) | boş |
| Ayarlar_Grafik_Onizleme | 84 | 83 | yok (kapandı) | boş |
| Ogretici_Orman | 85 | 85 | yok (kapandı) | boş |
| Ortak_Yukleme | 86 | — | yok (kapandı) | boş |
| Karakter_Olusturma | 84 | 84 | yok (kapandı) | boş |
| Basarimlar_Koleksiyon | 84 | 84 | yok (doğrulandı) | boş |
| Menu_Cekmecesi | 85 | 83 | yok | boş |
| Ortak_Sunucu_Secimi | 85 | — | yok | boş |
| Karakter_Secme | 85 | 85 | yok | boş |
| Bildirimler | 85 | 85 | yok | boş |
| Duyurular | 86 | 86 | yok | boş |
| Ansiklopedi_Rehber | 85 | 85 | yok | boş |
| Vahran_Destani | 85 | 85 | yok | boş |
| Karakter_Ustalik | (dokunulmadı) | | karar bekliyor | 3–4 öğe (yukarıda) |
85 altında kalanlar (Yetenek, Ayarlar, Oluşturma, Başarımlar, Kragmir Menü) için kalan düşümler ağırlıkla grafik (V15) ve ortak katman (tepe arması, sahne koyuluğu) kaynaklı; yerleşim kusurlarının büyükleri kapandı.

## 2. Değiştirilen dosyalar + kilitler
- `oyun-son/css/b3-g4.css` — sonuna "3T-2 … 3T-11" bölümleri eklendi (önceki kurallar korundu; yalnız 3T-9'daki ortak pencere seçicisi Başarımlar'ı ve 667 Ayarlar'ı hariç tutar).
- `oyun-son/js/ui-yetenek.js` — treeCol: ikinci (2 sütunlu) düğüm konum takımı (`--l2/--t2` satır içi değişken, `--rows2`, `svg.yt-l2`); `pos()` isteğe bağlı `cols` parametresi. Mekanik/veri değişmedi. `node --check` (.mjs kopya) geçti.
- Kilit: `/tmp/claude-0/s/353143847047/scratchpad/b3/kilit/ui-yetenek.js` (sahip g4).

## 3. Ortak dosya istekleri
- `kaynak.html` (satır ≈2336, yükleme çubuğu): `b.textContent = p + '%'` → `b.textContent = '%' + p` ve satır 2313'teki ilk değer `<b>0%</b>` → `<b>%0</b>`; ayrıca `js/ui-acilis.js:57` `<b>100%</b>` → `<b>%100</b>` (ui-acilis.js kilitlenebilir ama kaynak.html ile birlikte değişmesi gerektiği için entegratöre bırakıldı). Neden: Türkçe yüzde biçimi (Ortak_Yukleme tipografi bulgusu). EN dilinde `p + '%'` kalmalı → i18n ile koşullu yazılmalı.
- `js/ui-core.js`: Destan penceresi başlığı "Destan" → "Vahran Destanı" (DERLI/CTX/amblem tablolarıyla birlikte); tur 2'den açık.
- Ürün kararı: Karakter_Ustalik (yukarıda).

## 4. Yeni/değişen görünür TR dizgiler
- Yok. (Hiçbir metin eklenmedi, silinmedi, kısaltılmadı; yalnız yerleşim. ui-yetenek.js değişikliği metin içermez.)

## 5. Doğru çekim durumu notları
- Yetenekler_Agac: `party {tab:'skill'}` + `document.querySelector('[data-a="skv"][data-id="tree"]').click()`.
- Ayarlar_Grafik_Onizleme: `settings {tab:'gfx'}`. Basarimlar_Koleksiyon: `achs {tab:'collection'}`. Menu_Cekmecesi: `drawer`. Bildirimler: `notifs`. Duyurular: `news`. Ansiklopedi: `rehber`. Vahran: `destan`.
- Karakter_Secme: `charSwitch` (bekle ≈2500 ms).
- Ortak_Yukleme: `goto(kaynak.html, {waitUntil:'commit'})` → `#loading .ld-bar` görünür olunca +900 ms çek (`.ready` almadan; storageState'siz bağlam).
- Ortak_Sunucu_Secimi: aynı akışta `.sv-go` görünür olunca +600 ms.
- Karakter_Olusturma: `.sv-go` tıkla → `[data-o="race"]` bekle → halk kartı (0 Elentha, 1 Kragmir) tıkla → +1500 ms.
- Ogretici_Orman: oluşturmada ad doldur + `#olzgo` → `#tkenter` → 5 sn → "Geç" metinli düğme → `.p26o-ileri` bekle +2500 ms (Yashka 1/4).
- Betikler: `/tmp/claude-0/s/353143847047/scratchpad/b3/g4/t3/cek4.sh <çıktı> <liste.js> ["s880 s667 o880 o667"]`, `akis4.sh <çıktı> [yukle,sunucu,olustur,orman]`, liste `t3/liste.js`.

## 6. V15 grafik ihtiyacı
- Ortak (tek satır): pencere tepe halk arması (Elentha altın kartal / Kragmir kızıl göz) başlık plakasının üstü için, ≈96×64 px, saydam PNG — Rehber, Duyurular, Bildirimler, Menü, Ayarlar, Destan, Başarımlar'da ortak; mevcut `--amb-*` amblemi plaka içine sığıyor ama kanatlı tepe süsü değil. Öncelik: orta.
- Yetenekler_Agac: üç ağaç için kemerli pano zemini (9 dilim, ≈160×300, opak, halk farkı: Elentha mavi taş/altın, Kragmir demir/kor) + sütun tepe armaları (kılıç sancağı/kalkan/ruh sancağı, 48×48 saydam, sınıf başına 3) + düğüm bağlantı oku (çizgi sonu, 12×12). Mevcut: düz renkli şerit; CSS çizgileri ok değil. Öncelik: yüksek (puanı 84'te tutan ana neden).
- Basarimlar_Koleksiyon: 4 kategori kapak görseli (Eşyalar/Yaratıklar/Bosslar/Destan), 512×512 opak, ortak; eksik/toplanmış yuva çerçevesi (64×64 saydam, 2 durum). Öncelik: yüksek.
- Karakter_Olusturma: yan panel kalın oymalı çerçeve (Elentha altın, Kragmir dikenli demir; 9 dilim), cinsiyet/renk seçici kit çerçevesi. Öncelik: orta.
- Karakter_Secme: taçlı altın "KORANT ONLINE" logosu (≈240×70 saydam, ortak) + süslü kart/panel çerçevesi (9 dilim, halk farkı). Öncelik: orta.
- Ogretici_Orman: rün işlemeli diyalog çerçevesi ve ad plakası süsü (9 dilim, ≈1600×220 kaynak, halk farkı). Şimdilik mevcut `--k-frame` panel çerçevesi + `--k-btn1`/`--k-close` ile çözüldü. Öncelik: düşük.
- Ortak_Sunucu_Secimi: sütun başlıkları yazısız panel görseli (başlıklar HTML olsun, 11 px+). Öncelik: düşük.
- Ortak_Yukleme: süslü uçlu yükleme çubuğu çerçevesi (≈600×24, saydam, ortak). Öncelik: düşük.
- Vahran_Destani: parşömen bölüm paneli (9 dilim) + ödül simge yuvası. Öncelik: orta.
- Menu_Cekmecesi / Bildirimler: satır simgeleri ve kanatlı başarım rozeti (64×64). Öncelik: düşük.
- Mevcut varlıkla çözülenler: Öğretici diyalog çerçevesi/İleri/atla (`--k-frame`, `--k-btn1`, `--k-close`), Sunucu paneli kısaltma (mevcut `--sv-panel` görselinin üst ve alt dilimi), yetenek/bildirim/başarım iç düğmeleri (CSS kit reçetesi), Ayarlar önizleme (mevcut taht salonu + 2B karakter).
