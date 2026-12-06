# B3 Tur 5 — Grup 1 raporu (Çanta, Büyük Örs, Karaborsa, Tüccar Halvor, İksirci Maelis, Oyuncu Pazarı, Yakut Al, Premium, Promosyon Kodu)

Girdi: `t4_puan/grup5_1.json` (grupta zorunlu ret yok). Hedef: <85 ekranlar (Örs 79/79, Pazar 84/84, Yakut 84/84), sonra 85–89.
Doğrulama: her düzeltmeden sonra ilgili ekran ayrı tarayıcı oturumunda (sayfa sıfırdan yüklenip ekrana doğrudan girilerek, `g1/t5/cek1.sh`) çekildi ve açılıp bakıldı. Son durum `g1/t5/c5/` = 9 ekran + ek durumlar (Pazar seçim + 2. sayfa, Maelis 2. sayfa, Çanta "Sırala") × 4 kombinasyon, tek oturumda art arda gezinerek (`cek4.sh`). Yan yana 4'lü görüntüler: `g1/t5/m5_<Ekran>.png`.
**OLCE (<44 px): 12 durum × 4 kombinasyon BOŞ** (`g1/t5/c5/*_olcum.json`). Pazar ayrıca 880'de açılıp 667'ye küçültülerek denendi (`g1/t5/rsz.js`, `c1/rsz_Pazar.png`): satır sayısı yeniden tam satıra oturuyor. `ui-town.js` `.mjs` kopyasıyla `node --check` geçti.

## 1. Ekran × halk
**Oyuncu Pazarı (E/K, 84/84)** — Yerleşim −5 kapatıldı: Satın al / Sat · İlan aç / İlanlarım sekmeleri referanstaki gibi başlık şeridinin soluna (plakanın soluna) taşındı; gövdede tek süzgeç satırı (tür · nadirlik · sınıf · arama · sıralama · sayfa). Kazanılan ~47 px liste ve Seçili Eşya'ya gitti: liste 880'de 4→5, 667'de 3→4 tam satır; Seçili Eşya 667'de 2→4–5 stat satırı + set + satıcı/kalan süre ilk bakışta. Satır sayısı artık ölçülerek tam satıra yuvarlanıyor (JS `pzOlc`, yeniden boyutlanmada da). Kaydırma ▾ işareti son stat satırının üstüne binmiyor (gövde altında ayrı boşluk) (−2 kapandı). Stat/satıcı yazısı 12–12,5 px, daha açık (−2). 667'de arama kutusu dar (54 px iç; "Eşya ara…" yer tutucusu ölçüldü 48,6 px, sığıyor). Açık: sahne kadrajı/tam ekran pencere (grafik/ortak). Not: Sat · İlan aç / İlanlarım alt sekmelerinde sekmeler eski yerinde (gövdede) kaldı — o sayfalar #page kaydırmalı, başlığa taşımak düzeni bozuyordu (denendi, geri alındı). Tahmin E 87–89, K 87–89. Ret: yok. OLCE 4/4 boş.
**Büyük Örs (E/K, 79/79)** — Başarı madalyonu büyüdü (880: 66 px, 667: 62 px; "%35"/"Başarı" halkanın iç dairesinde) (−2); malzeme adları ile eşya şeridi arasına 5 px (−2); maliyet satırı 17 px satır yüksekliği, uyarı satırı 1,2–1,3 satır aralığı (−2); İptal/Önizleme yazısı 10,5→11 px. Açık (ürün kararı, yapılmadı): "BÜYÜK ÖRS" başlığı + Güçlendir/Su Ver/Parçala kip sekmeleri + "DÖVME OCAĞI" alt başlığı (−5); örs sahnesi/ikon kontrastı (grafik). Tahmin 83–85 (emin değilim; −5 hiyerarşi kusuru ürün kararına bağlı). Ret: yok. OLCE 4/4 boş.
**Yakut Al (E/K, 84/84)** — 667'de sekme sütunu 132→142 px, seçili "Yakut Paketleri" çerçeveye dayanmıyor (−5). "Mağaza yakında açılıyor…" notu sol sütunun boş alt yarısına bilgi kutusu olarak indi (aynı düğüm, metin değişmedi; Kragmir kızıl-demir zemin) (−2); paket ızgarası üstte yer kazandı. Yazılar ölçüldü: 667'de bonus/alt bilgi 11–11,5 px. Açık: sahne kadrajı (grafik), "Yakında" düğme dokusu (grafik). Tahmin 88–90. Ret: yok. OLCE 4/4 boş.
**İksirci Maelis (E 89 / K 86)** — 667'de başlık plakasının sağ kanadı altın çipine biniyordu → çip kapatma düğmesine doğru kaydırıldı (−5 K / −2 E kapandı). Maelis sözü 11,5→12,5 px, daha açık (−2). Açık: dükkân sahnesi (grafik), panel dokusu. Tahmin E 91, K 90. Ret: yok. OLCE 4/4 boş.
**Tüccar Halvor (87/87)** — Çanta ızgarasında ortak alt solma maskesi son satır fiyatlarını kesik gösteriyordu → bu kapta maske kaldırıldı (3 tam satır net), kaydırılabildiği sürece "ÇANTA" başlığının sağında altın ▾ (aynı kaydırma zaman çizelgesi; sona inince kalkar, ölçüldü opaklık 1→0) (−2). "Sıradanları sat (1)" / "Seçiliyi sat" tek satır 12 px (667: 11,5 px) (−2). Açık: pencere sahneyi örtüyor (−5, pencere daraltma riskli, yapılmadı), fiyat ikon üstünde, rafta 2 ürün (gerçek raf). Tahmin 89–90. Ret: yok. OLCE 4/4 boş.
**Çanta (E 87 / K 85)** — Alt şerit "Sırala: Değer" / "Toplu sat / parçala" ve eylem düğmeleri tek satır 12 px (küçük-büyük harf yerine) (−2, −2 tip.); Seçili Eşya gövdesi kaydırılabildiği sürece altında belirgin altın ▾ (gövde ile düğmeler arasında, içerik üstüne binmez) (−2). Kragmir: Örs'te bas / Pazara koy / Parçala / Sırala / Toplu sat mevcut v13 `buton-ikincil` (kızıl-bronz) kit düğmesi (−2 halk). Açık: "Pazara koy" dar düğmede iki satır (667: 50 px, 880: 58 px iç); ızgara zemini K'da koyu kızıl (değiştirmedim); sahne (grafik). Tahmin E 89, K 88. Ret: yok. OLCE 4/4 boş.
**Premium (89/89)** — Fayda maddeleri 11–11,5→12 px (667 dahil), fiyat–liste arası sıkıldı, liste düğmeye çarpmıyor (ölçüldü: 667 ul 173–274 / düğme 281; 880 ul 190–293 / düğme 293) (−5 tip. hedefi). Açık: kademe çerçeve/taç (grafik). Tahmin 90–92. Ret: yok. OLCE 4/4 boş.
**Karaborsa (90/90), Promosyon Kodu (92/92)** — dokunulmadı (açık kusur yok / RAFI YENİLE mekaniği yok). Regresyon yok (c5'te çekildi). OLCE 4/4 boş.

## 2. Değişen dosyalar + kilitler
- `oyun-son/css/b3-g1.css` — sona "BEŞİNCİ TUR" bölümü (5.1 Pazar, 5.2 Örs, 5.3 Yakut, 5.4 Maelis, 5.5 Halvor, 5.6 Çanta, 5.7 Premium). Eski kurallar silinmedi.
- `oyun-son/js/ui-town.js` (kilit `kilit5/ui-town.js`): `pzPer` ölçüme dayalı (`PZN`, `pzOlc`), çizimden sonra ve `resize`'da tam satır sayısı; eski resize satırı `pzOlc` çağrısına indirildi.
- `kilit5/ui-esya.js`, `kilit5/ui-odeme.js` alındı, değişiklik gerekmedi, bırakıldı (silindi).

## 3. Ortak dosya istekleri
- Yeniden paketleme: `ui-town.js` değişikliği (Pazar tam satır ölçümü) pakette görünsün. CSS yeni sınıf istemiyor.
- (Bilgi) Ortak kaydırma ipucu maskesi (`b3-fable.css` §6) tam satıra oturtulmuş ızgaralarda son satırı "kesik" gösteriyor; Halvor çantasında kendi seçicimle kapatıp ▾ işaretine çevirdim. Aynı desen başka tam satır ızgaralarında da istenirse ortak katmanda değerlendirilebilir.

## 4. Yeni/değişen görünür TR dizgiler
Yok (yalnız yer/biçim değişti; Yakut notu aynı düğüm).

## 5. Çekim durumu notları
ACT'ler değişmedi (bag, anvil ≥2400, karaborsa, tuccar, iksir, pazar ≥1800, yakutMenu, premium, promoMenu). Pazar: satır sayısı çizimden ~2 kare sonra ölçülerek yeniden kurulur (≥1800 ms bekleme yeterli). Sat · İlan aç'ta eşya seçili durum için: `market {sub:'sell'}` + `document.querySelector('#win .ivg .ivc').click()` (bu durumda OLCE'de "pzSet 81x38" çıkıyor: yalnız #page kaydırma konumundan, düğme kısmen görünür; T4'ten beri aynı, kapsam dışı).

## 6. V15 / B2 / kullanıcı kararı
- Kullanıcı/ürün kararı: Örs penceresi adı "Büyük Örs", Güçlendir / Su Ver / Parçala kip sekmeleri, "Dövme Ocağı" alt başlığı (Örs'ün tek kalan −5'i).
- V15: Maelis dükkân sahnesi; renkli nadirlik zeminli eşya/malzeme simge seti (Çanta/Örs/Halvor/Pazar); Premium kademe çerçeve/taç; Yakut "Yakında" pasif düğme dokusu; tam ekran pencerelerde sahne kadrajı (ortak).

## 7. Kapatılan retler
Grupta zorunlu ret yoktu. Kapatılan ana yerleşim kusurlarının kanıtı (4 kombinasyon, `g1/t5/c5/<halk>_<W>x<H>_<Ekran>.png`; 4'lü: `g1/t5/m5_<Ekran>.png`):
- Pazar filtre alanı/liste–detay sıkışması: `/tmp/claude-0/s/353143847047/scratchpad/b3/g1/t5/m5_Pazar.png`, `.../m5_PazarSec.png`
- Yakut 667 sekme etiketi + boş sütun: `/tmp/claude-0/s/353143847047/scratchpad/b3/g1/t5/m5_Yakut.png`
- Maelis 667 başlık süsü–altın çipi çakışması: `/tmp/claude-0/s/353143847047/scratchpad/b3/g1/t5/m5_Iksir.png`
- Halvor çanta son satır kesik: `/tmp/claude-0/s/353143847047/scratchpad/b3/g1/t5/m5_Tuccar.png`
- Örs madalyon/etiket aralığı: `/tmp/claude-0/s/353143847047/scratchpad/b3/g1/t5/m5_Ors.png`
