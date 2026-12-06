# B3 grup 1 düzeltme raporu (Çanta, Büyük Örs, Karaborsa, Tüccar Halvor, İksirci Maelis, Oyuncu Pazarı, Yakut Al, Premium, Promosyon Kodu)

Doğrulama: 9 ekran × 2 halk × 2 ölçü (880×406, 667×375) son çekimde (g1/t2/) DOM ölçümüyle <44 px dokunma hedefi = 0, JS hatası = 0.
Her ekranın görüntüsü en az bir halk/ölçü çiftinde açılıp bakıldı (çoğunda Elentha 880 + Kragmir 667 ya da tersi); dört kombinasyonun hepsi tek tek GÖRSEL olarak incelenmedi.
Son iki küçük ekleme (Promosyon "Vazgeç" çerçevesi, Pazar/Halvor alt sekme 44 px) çekimle yeniden görülmedi.

## 1. Ekran başına
**Çanta (çekirdek)** — sayaç + "Toplu sat/parçala" başlık bandına alındı; ızgara 880'de 9×4, 667'de 6×4 TAM satır (kısmi satır yok, kaydırma satıra yapışır); yuva ≥44; seçili eşya panelinde çipler tek satır, gövde alt kenarı soluklaşarak kayar, 5 eylem hep görünür; "Gerekli … ·" asılı noktası giderildi. HUD çakışması ortak katmanla zaten kapalı.
Açık: 667'de 9 yerine 6 sütun (yan panel 236 px altına inemiyor); eşya ikonlarının koyuluğu/nadirlik zemini grafik; çanta doluyken (120/120) uyarı metni eski satır düzenine döner (test edilemedi). Tahmin 80–83. Zorunlu ret: yok.
**Büyük Örs (çekirdek)** — başlık plakası↔sayaç çakışması bitti (sığmayan ilk sayaç fitRes ile gizlenir); dövme paneli: 64 px +N→+N+1 çifti, ortada %başarı madalyonu, etiketli 3 malzeme yuvası, ocak sahnesi arka planı; maliyet/uyarı 11 px; çanta ızgarası 4 tam satır; 667'de Onayla/İptal/Önizleme tam görünür (44 px); söz balonu 2 satır.
Açık: Güçlendir/Su Ver/Parçala sekmeleri YOK (kod kararı: "Örs'te yalnızca artı basma"; ürün kararı gerekir); ocak sahnesi soluk/karanlık; pencere sahneyi hâlâ büyük ölçüde örtüyor. Tahmin 78–82. Zorunlu ret: yok.
**Karaborsa** — afiş 46 px'e indi; 3 kart + SATIN AL (44 px) iki ölçüde ilk görünümde tam; simge 67–84 px; 9 teklif satır satır yapışarak kayar, altta "9 teklif · kaydır ▾" şeridi; başlıktaki yakut çipi kaldırıldı (bakiye afişte).
Açık: "RAFI YENİLE" oyunda olmayan mekanik (eklenmedi); Elentha tüccarı insan (grafik/kimlik kararı). Tahmin 82–85. Zorunlu ret: yok.
**Tüccar Halvor** — başlık "Tüccar Halvor"; solda NPC + sekmeler + satır kart raf (AL 52×44), sağda ÇANTA ızgarası + "Sıradanları sat / Seçiliyi sat" (mevcut tcPick/tcSell/tcPlain eylemleri); alt not panel içinde, kesilme yok.
Açık: yalnız 2 ürün (oyunun gerçek rafı); ürün simgeleri düz siluet (grafik); "Genel satış" sekmesi eski düzende duruyor. Tahmin 80–83. Zorunlu ret: yok.
**İksirci Maelis** — solda dikey iksir kartları (madalyon içinde şişe, ×1/×5/×10 düğmeleri 44 px), sağda büyük Maelis figürü + ad/söz kutusu; çift akçe sayacı kaldırıldı; alt not kesilmiyor.
Açık: iksirci dükkânı sahnesi yok (grafik); etki çipi (+%30 Anında Can) eklenmedi; parşömenler kaydırmayla. Tahmin 76–80. Zorunlu ret: yok.
**Oyuncu Pazarı (Satın al)** — 1. satır sekmeler + geniş arama + sıralama, 2. satır süzgeçler (667'de de tek satır); ilanlar sütunlu satır (eşya | satıcı | fiyat "Akçe" | AL 52×44); açılır menüler kit görünümünde; ocakta kızıl kenar.
Açık: "Seçili Eşya" yan paneli, sütun başlığı ve sayfalama yok (DOM'da karşılığı yok; daha büyük JS işi); Sat/İlanlarım sekmeleri eski düzende. Tahmin 76–80. Zorunlu ret: yok.
**Yakut Al** — 6 paket 3×2 iki ölçüde tam görünür; kart: görsel + ad + miktar + bonus, YAKINDA düğmesi kart içinde 44 px; "İlk alım" sol üst köşe kurdelesi.
Açık: sekmeler solda dikey kaldı (kullanıcı kararıyla serbest); paket görselleri 46 px (referanstaki iri görsel için yer yok); 667'de uzun adlar "…" ile kısalabilir. Tahmin 78–82. Zorunlu ret: yok.
**Premium** — üç kart ve AL/YAKINDA (44 px) iki ölçüde ilk görünümde tam; bilgi satırı ortalı; kademe adları tek aile; "/ 30 gün" fiyatla aynı satırda.
Açık: "(normal 10)" ipucu gizlendi (düğmeyi itiyordu) — metin kaybı sayılırsa geri alınmalı; kademe başına ayrı metal çerçeve grafik. Tahmin 80–83. Zorunlu ret: yok.
**Promosyon Kodu** — kapat düğmesi 44×44; başlık ortalı + halk arması; girdi ortalı "KODU GİRİNİZ", 46 px; karartma hafifletildi.
Açık: Kullan/Vazgeç çerçeve ailesi son çekimde hâlâ farklıydı; ek kural yazıldı ama görülmedi. Tahmin 86–88. Zorunlu ret: yok.

## 2. Değişen dosyalar
- oyun-son/css/b3-g1.css (tamamı)
- oyun-son/js/ui-esya.js — anvilUp: `.ors-med` madalyon, malzeme etiketi `.ors-ml`, `.ors-oks` sarmalı (metin aynı)
- oyun-son/js/ui-karaborsa.js — `.kb-foot` alt şerit
- oyun-son/js/ui-town.js — SHOPS.halvor.title = NPC adı; pz-head'e `tc-<dükkân>` sınıfı; mats sekmesinde `.tc-iki/.tc-sol/.tc-canta` düzeni; tcPick kaydırma konumunu korur; iksir düğmesinde `.ik-n/.ik-sep` (metin aynı)
- oyun-son/js/ui-hub.js — promo placeholder "Kodu giriniz" + aria-label
Hepsi `node --check` (.mjs kopya) geçti. shared/, combat.js, world.js, ui-core.js'e dokunulmadı. Commit/push yok.

## 3. Ortak dosya isteği
- js/ui-core.js itemLine: "Gerekli …" ile temel stat arasındaki " · " ayırıcısı; Çanta'da CSS hilesiyle (text-indent) gizlendi, kalıcı çözüm orada.
- js/ui-core.js DERLI/CTX: başlık "Tüccar Halvor" önek eşleşmesiyle çalışıyor; değişiklik gerekmez, bilgi.
- Paketleme: css/b3-g1.css `../img/ik/gorsel/maelis.webp` yoluna doğrudan başvuruyor (JS tarafı `?v=` özetli kullanıyor); paketli sürümde yolun çözüldüğü doğrulanmalı.

## 4. Çekim durumu notları
- Tüm ekranlar mevcut ACT ile doğru açılıyor: bag, anvil, karaborsa, tuccar, iksir, pazar, yakutMenu, premium, promoMenu.
- Örs ve İksir'de arka plan görselleri geç iniyor: çekimden önce ≥2 sn bekle (anvil bekle:2200, iksir 1500, karaborsa 1800).
- Halvor'da satış seçimi durumu: `document.querySelectorAll('.tc-canta .ivc')[7].click()`.

## 5. Grafik bağımlı kalanlar
Mevcut varlıkla çözülen: Örs panel sahnesi (img/p35/b3/Ortak_ors_ocak_sahne_zemin.webp; 9-dilim "fill" ve .anvil zemini örtüyordu), Örs madalyonu (Ortak_ors_oran_madalyonu_v6.webp), Maelis büyük figür (img/ik/gorsel/maelis.webp), Promosyon halk arması (--amb-sancak/--amb-ocak).
Yeni grafik gerektiren: pencere arkası aydınlık halk sahneleri (Çanta, Pazar, Tüccar, Premium, Yakut); pencere tepe arması (kartal/kızıl göz, büyük); parlak eşya ikon seti ve nadirlik zeminli yuvalar; Halvor ürün simgeleri; iksirci dükkânı sahnesi ve çelenkli şişe kaidesi; Premium kademe çerçeveleri/taçları; iri yakut paket görselleri; Karaborsa Elentha tüccarı (ork kaçakçı kararı).
