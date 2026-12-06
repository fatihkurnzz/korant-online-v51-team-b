# B3 Tur 3 — Grup 1 raporu (Çanta, Büyük Örs, Karaborsa, Tüccar Halvor, İksirci Maelis, Oyuncu Pazarı, Yakut Al, Premium, Promosyon Kodu)

Doğrulama: her ekran 2 halk × 2 ölçüde (880×406, 667×375, dpr 1) çekildi: `g1/t3/c2/` tam 4 kombinasyon, son düzeltmelerden sonra `g1/t3/c3/` (Canta/Ors/Pazar/Yakut, 4 kombinasyonun 3'ü) + `c1/`. Görüntüler Read ile açıldı. **OLCE (<44 px) 9 ekranda 4 kombinasyonda BOŞ**; tur başındaki ihlal (Örs Onayla/İptal/Önizleme 880'de 43 px) giderildi. JS değişikliği yok (yalnız CSS), JS hatası yok.
Tur başında yarım kalan tur 3 değişiklikleri (Yakut 3×2 + dipnot, Pazar tam satır, Maelis iki sayfa, Premium, Promosyon) şimdiki hâlleriyle çekilip doğrulandı; aşağıdakiler bu oturumda eklenenler.

## 1. Ekran × halk
**Yakut Al (E/K)** — Zorunlu ret (dipnot kesik) ÇÖZÜLDÜ: üst not + 3×2 ızgara + dipnot iki ölçüde tam (kaydırma yok). Bu oturum: 880'de sekme sütunu 146 px ("Yakut Paketleri" kenara taşmıyor); 667'de bonus satırı ortalı. Açık: görsel solda/metin sağda (referans dikey ortalı kart; 2 satırlık 880 yüksekliğinde 72 px görsel + metin + düğme sığmıyor); paket görselleri küçük (grafik). Tahmin E 80–83, K 80–83. Ret: yok.
**Oyuncu Pazarı (E/K)** — Kragmir ilk satır kırpılma reti ÇÖZÜLDÜ (sabit yükseklik tam satır, 880'de 4/667'de 3; ocak 880 yakın çekimle doğrulandı); açılır kutular kit görünümlü; bu oturum: başlıktaki yinelenen ikinci simge (ortak sandık .kp-hi) Pazar'da gizlendi. Açık: sütun başlığı, "Seçili Eşya" paneli, sayfalama yok (DOM'da karşılığı yok, JS + yeni dizgi gerekir); 667'de uzun çip/set çipi sütunda kırpılıyor. Tahmin E 86–87, K 84–86. Ret: yok.
**Promosyon Kodu (E/K)** — 667 HUD çakışması reti ÇÖZÜLDÜ (ortak katman HUD'u gizliyor; koyu perde 0.72; iki ölçüde görüldü). Dengeli açıklama satırları, Vazgeç aynı çerçeve ailesinde (soluk). Açık: başlık arması küçük (grafik). Tahmin 87–89. Ret: yok.
**Büyük Örs (E/K)** — malzeme adedi artık yuvanın İÇİNDE koyu rozet (etiketle çakışmıyor), malzeme simgeleri 20→30 px; Onayla/İptal/Önizleme 880'de de 44 px (içerik taşması giderildi); 667'de kaynak çipleri sığıyor (238 artık görünür, yalnız Örs Tozu fitRes ile gizli — 880'de de öyle); çanta simgeleri aydınlatıldı; ızgara "+N" rozetleri yuva içinde. Açık: başlık "ÖRS" küçük/sol (başlık metni ui-core DERLI anahtarı 'Örs'; "Büyük Örs" yapılamaz); Güçlendir/Su Ver/Parçala sekmeleri yok (ürün kararı); dövme ocağı sahnesi (grafik). Tahmin 77–81. Ret: yok.
**Tüccar Halvor (E/K)** — raf iki sütunlu vitrin: kart üstte 44 px simge + ad/açıklama, altta fiyat · Stok · AL (44 px); sol sütun 1.3fr; 667 Kragmir'de akçe sayacı başlık plakasından ayrıldı (kapat düğmesine çakışmadan). Sekme etiketi tek satır, portre 58 px (önceki yarım tur). Açık: yalnız 2 ürün (oyunun gerçek rafı, uydurma eklenmedi) → alt kısım dolu değil; sahne karanlığı ortak konu; simgeler düz (grafik). Tahmin 80–84. Ret: yok.
**İksirci Maelis (E/K)** — iki sayfa (İksirler tam ⇄ Parşömenler + bilgi notu), yarım kesik kart yok, "Parşömenler ▾" göstergesi; başlıkta Maelis yüzü (mevcut maelis-yuz.webp); büyük şişe madalyonu, düğmeler 46 px. Bu oturumda değişiklik yok (doğrulandı). Açık: etki çipi (+%30 Anında Can) oyunda ayrı veri değil; dükkân sahnesi/kaide (grafik). Tahmin 82–85. Ret: yok.
**Çanta (E/K)** — 667'de fiyat çipleri tam ("1.440" kesilmiyor), "Yan Statlar" satırı görünür (başlık simgesi 44 px, sıkı çip); Kragmir'de "Örs'te bas" ikincil çelik düğme (kırmızı yalnız Sat); simgeler aydınlatıldı; seçili yuva halkasının altında kalan "+N" rozeti öne alındı. Not: yuvaların hepsi turuncu çünkü kayıttaki ilk 71 eşya gerçekten Eşsiz (g2); derece çerçeveleri (slot_rarity_*) zaten dereceye göre — kusur değil, veri. Açık: 667'de 9 yerine 6 sütun; Yan Statlar gövdesi kaydırmalı. Tahmin E 87–88, K 86–87. Ret: yok.
**Karaborsa (E/K)** — "+N" artı etiketi simgenin içinde (kırpılmıyor), göz düğmesi kapat düğmesinin yanına alındı, indirim rozeti kesik köşeli etiket, alt şerit 12 px. Açık: Kragmir'de Nadir eşya çerçevesi mavi (derece rengi, bilinçli bırakıldı); satıcı küçük/uzak (sahne). Tahmin E 88–89, K 86–87. Ret: yok.
**Premium (E/K)** — kademe kartlarına kademe renginde iç ışık + madde ayırıcı (bronz/gümüş/altın); Kragmir'de AL/YAKINDA ince plaka yerine tam boy v13 kit düğmesi (dikenli çerçeve, 44 px). Açık: kademe taçları/çerçeveleri (grafik); 880'de kart altında az boşluk. Tahmin 84–86. Ret: yok.

## 2. Değiştirilen dosyalar / kilitler
- `oyun-son/css/b3-g1.css` (yalnız ekleme; "ÜÇÜNCÜ TUR — devam" bölümü: 4c, 2c, 1c, 7c, 3c, 8c ve küçük ekler). Başka dosya yok; kilit alınmadı (JS gerekmedi). ui-town.js g3 kilidinde (Posta değişikliği) — Halvor/Maelis DOM'una etkisi yok, doğrulandı.

## 3. Ortak dosya istekleri
- `js/ui-core.js` itemLine: "Gerekli …" ile temel stat arasındaki " · " ayırıcısı (Çanta'da CSS text-indent hilesiyle gizli) — kalıcı düzeltme orada (tur 2'den devam).
- İsteğe bağlı: Örs pencere başlığı "Büyük Örs" olsun isteniyorsa ui-town.js `ACT.anvil` title + ui-core.js EMB/RES/DERLI anahtarları ('Örs') birlikte değişmeli; tek başına başlık değişirse kaynak çipleri ve amblem kaybolur. Öneri: dokunmayın.

## 4. Yeni/değişen görünür TR dizgiler
Yok (yalnız CSS; metin eklenmedi/silinmedi/bölünmedi).

## 5. Çekim durumu notları
ACT'ler doğru: bag, anvil (bekle ≥2200), karaborsa (≥1800), tuccar (≥1800), iksir (≥1500), pazar (≥1800), yakutMenu, premium, promoMenu. İç mekânlar arasında `binaKapat` (liste.js'teki K) gerekir. Halvor satış seçimi: `document.querySelectorAll('.tc-canta .ivc')[7].click()`. Maelis 2. sayfa: `document.querySelector('#win .g2-iksir').scrollTop=9999`.

## 6. V15 grafik ihtiyacı
- Örs: dövme paneli arka planı (örs + kor ocağı + kıvılcım, orta sade) 980×560 opak, Kragmir lav tonu varyantı; mevcut Ortak_ors_ocak_sahne_zemin soluk/bulanık — Yüksek.
- Örs: parlak yükseltme oku + yüzde madalyonu 320×96 şeffaf; mevcut v6 madalyon küçük — Orta.
- Halvor: Örs malzemesi simge seti (Örs Tozu Kesesi, Kaba/İnce/Usta Bileği Taşı) 256² şeffaf boyalı; mevcut toz simgesi düz siluet — Orta. Halvor yuvarlak madalyon portre (altın/demir çerçeve) 256² — Düşük.
- Maelis: dükkân sahnesi (tezgâh, imbik, raflar) 720×900 opak + iksir kaidesi/çelenk 256² — Orta.
- Yakut Al: 6 paket illüstrasyonu (avuç, kese, sandık, küp, hazine, hakan hazinesi) 256² şeffaf, kartın ortasında büyük — Yüksek.
- Premium: 3 kademe tacı (bronz/gümüş/mor taşlı altın) 256² + kademe kart çerçevesi 3 varyant — Orta.
- Karaborsa: Elentha tüccarı (şu an insan; ork kaçakçı kararı) — ürün kararı.
- Ortak (tek satır): pencere arkası aydınlık halk sahneleri, büyük pencere tepe arması/başlık plakası, eşya ikonlarının parlak seti.
Mevcut varlıkla çözülenler: Maelis başlık simgesi (img/ik/gorsel/maelis-yuz.webp), Maelis büyük figür (maelis.webp), Örs panel sahnesi (Ortak_ors_ocak_sahne_zemin.webp), Örs madalyonu (Ortak_ors_oran_madalyonu_v6.webp), Kragmir Premium düğmeleri (--v13-buton-birincil), Çanta Kragmir "Örs'te bas" (Ortak_buton_ikincil_9slice.webp), Promosyon arması (--amb-*). Örs/Çanta "derece rengi": slot_rarity_* zaten dereceye göre uygulanıyor (görünen turuncu = gerçekten Eşsiz).
