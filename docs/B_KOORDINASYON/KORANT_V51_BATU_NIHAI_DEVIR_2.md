> **16.12.2026** — Bu belgede ana oyun için geçen dosya sayısı kısıtları kaldırıldı. Önceki sayımlar tarihsel kayıttır. Yalnız özel Yapıt çıktısında platform koşullarını uygula. [Güncel karar](GUNCEL_REFERANS.md)

# KORANT ONLINE V51 — BATU FABLE NİHAİ GELİŞTİRME DEVRİ

**Tarih:** 7 Aralık 2026  
**Depo:** https://github.com/fatihkurnzz/korant-online-v51-team-b  
**Durum:** Kullanıcı bu belgeyi mevcut Batu oturumuna göndererek aşağıdaki geliştirme yetkisini etkinleştirir. Önceden bir genel Batu devir mesajı gönderilmemiştir. Bu tek belge eski Batu başlangıç ve ek mesaj taslaklarının yerini alır. Teknik şartların yerine geçmez; bunları güncel yönetim kaydıyla birlikte uygular.

## 1. Başlangıç, yetki ve bağlayıcı kaynaklar

- Yönetim: `team-b/integration @ 003f0b879b0f361fc1c2f9aac03bd3053f493914`.
- Çalışma: `team-b/batu-devam @ 002df1592d110c5c4ccae55a7616823a2f80afc6` (son doğrulanmış uzak uç; daha yeni geçerli kendi checkpoint'in varsa koru). Bu dala geliştirme, commit ve push yetkin var. Integration yalnız yönetim kaydıdır; ürün tabanı değildir. Main, Sarı, eski Opus adaylarına reset/toplu merge, force push veya geçmişi yeniden yazma yok.
- Önce güncel [BATU_SON_DEVIR_HAZIRLIK.md](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/003f0b879b0f361fc1c2f9aac03bd3053f493914/docs/B_KOORDINASYON/BATU_SON_DEVIR_HAZIRLIK.md) tamamını, özellikle §§3,6,11–14 ve [REV03](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/003f0b879b0f361fc1c2f9aac03bd3053f493914/docs/B_KOORDINASYON/KORANT_ONLINE_V51_NIHAI_PLAN_VE_PROMPTLAR_REV03.md), PROTOKOL, FAZ_KAPILARI, RUBRIK ve ilgili teknik kararları oku. Yönetim dosyalarını sabit SHA atfıyla veya dosya bazında kendi dalına uyumlaştır; eski checkpoint/kanıtları kaybetme.
- **§14 en güncel iş bölümü kararıdır.** Eski "Batu tek geliştirici", "Opus yeniden açılmaz" ve tek mesajla bütün B2'nin Batu'ya devri hükümleri yalnız R28/R29 istisnası bakımından yürürlük dışıdır. Diğer teknik ve ürün hükümleri korunur. Teknik REV02'nin eski görev/öncelik metinlerini yeniden etkinleştirme. Çelişkide dosya, madde ve SHA ile gerçek sorunu kaydet; teknik eşik tahmin etme.
- Teknik dayanak: [B2_KARAR_REV02.md](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/859ef66111093ef6f36f3ffa12cba0a9d1b9a296/docs/B_KOORDINASYON/B2_KARAR_REV02.md), [B2_OLCUM_TANIMI_NI2.md](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/859ef66111093ef6f36f3ffa12cba0a9d1b9a296/docs/B_KOORDINASYON/B2_OLCUM_TANIMI_NI2.md), [B2_KOZ_URUN_KARARI_H1.md](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/859ef66111093ef6f36f3ffa12cba0a9d1b9a296/docs/B_KOORDINASYON/B2_KOZ_URUN_KARARI_H1.md), `test/denge/R28_HEDEFLERI.json`, `test/denge/R29_META_OLCUTU.json`. H1 N=64, D-1 S1 ve Ö2/D-2 güncel kararları yönetim §11'de; eski `snapshot_savas.resmi=null` tarihsel olup Batu kaynak uygulamasında güncellenecektir. H2 reddedildi. Eski H1 öncesi toplam Köz ölçüsü yeni kişisel H1 kapısı yerine kullanılmaz.

## 2. Görev ve ortak dosya sahipliği

**Batu:** R28/R29 ve bunların bağlı Ö1/Ö2/Ö3/D-2 geliştirme ve kalibrasyonu hariç, bütün kalan oyun geliştirmesi, entegrasyon, kalite, geliştirici testleri ve özel oynanabilir teslim. D-1/S1, H1, ekonomi/XP, PvE, eşya, tüm mevcut oyun işlevleri, B3/V15, görsel/ses/animasyon, performans, paket, B4/B5/B6-Ara Batu'ya aittir. Opus adayını beklerken bağımsız işleri durdurma. Son birleşik adayın tek entegratörü Batu'dur.

**Ayrı Opus Claude geliştirici oturumu (Batu’nun iç Opus yardımcı ajanı DEĞİL):** `claude/opus-55-developer-prep-5qkdws @ 859ef66111093ef6f36f3ffa12cba0a9d1b9a296`. Ayrı kullanıcı mesajıyla yalnız R28/R29, Ö1/Ö2/Ö3/D-2 ve ilgili mekanik/kalibrasyon/test kapsamı. `shared/meydan-denge.js`, kitsecici, bots, gerekli `shared/battle.js` değişiklikleri ve ilgili denge araç/test/kanıt alanlarında geçici tek dosya sahibi. Bu dosyalara iki oturum eşzamanlı yazmaz. Batu S1/H1 için ortak motorda gerekli değişikliği gerekçeli SHA'lı yama/arayüz isteği olarak Opus'a aktarır; Opus kendi alanında uygular veya devrinde hazır fark verir. İsteği kendi dalında dosya, gerekçe, beklenen davranış, hedefli test ve SHA ile kısa, kalıcı bir kayda geçir; Opus kendi oturumunda bu kaydı okur. İletişim otomatikmiş gibi varsayma; gerekiyorsa kullanıcıya yalnız gerçek bağımlılık ve kayıt yolunu bildir. Bu işlem rutin onay değildir. S1 için ortak motor yaması beklenirken yalnız bağımlı iş açık kalır; diğer işler sürer. Opus istemci combat.js, UI, i18n, CSS, paket, H1/D-1 alanlarına ikinci sahip olmaz. Ayrıntı §14. Opus'un yeni çalışma mesajının iletildiğini veya koşunun başladığını varsayma.

**Kesin ayrım:** R28/R29 ile bunlara bağlı Ö1/Ö2/Ö3/D-2 geliştirme, dengeleme ve kalibrasyon işi yukarıda belirtilen ayrı Claude Opus oturumuna ayrılmıştır. Batu bu işi kendisi üstlenmez, kendi Opus veya Sonnet alt ajanlarına da vermez; ayrı Opus oturumunun teslimini alır, bütünleştirir ve birleşik adayda etkilenen zorunlu doğrulamaları yapar. Bu ayrım diğer işlerde Opus modeli kullanımını yasaklamaz. Kendi çalışma planını oluştur; erişilebilir olduklarında Sonnet/Opus gibi iç yardımcı ajanlarını yalnız Batu’ya ait görev kapsamında kullanabilirsin. Yeni ayrı dış geliştirici oturumu açma. Rutin ara kullanıcı onayı yok. Her önemli adımda dalına güvenli checkpoint, ham kanıt, etkin girdi manifesti ve sonraki komutu kaydet; gerçek kesintide oradan devam et. Ortam push'u reddederse izin sınırını aşmaya çalışma; yerel commit/kanıtları koru ve gerçek hatayı bildir. Çözülemeyen kapı FAIL/BLOCKED olarak kalır; kör tekrar veya yapay PASS yok.

## 3. Kaynak teslimleri

| Kaynak | Sabit SHA / kullanım |
|---|---|
| Batu mevcut çalışma | `002df1592d110c5c4ccae55a7616823a2f80afc6` |
| Opus önceki B2 teslimi | `859ef66111093ef6f36f3ffa12cba0a9d1b9a296` — geçerli kaynak ve kanıt, final R28/R29 adayı değil |
| Neon görsel kaynak | `eed9a462de6a1a58cd41d4ac55649507e07da860` — bu commit beş oyun dosyasını değiştirir; Neon tesliminin `e9c9fb9` tabanına göre kümülatif farkı altı oyun dosyasıdır |
| Neon görsel kanıt | `fd27d02f162a9847caf1a769f5816b4fcd5a5e29` |
| Neon test desteği | `c085d8d50fcfecd4a4a829eb66567593758a5192` — yalnız beş belge/manifest; eski motor91 ağacını merge etme |
| Sarı önceki teslim | `4aa1993d30dbdf68185f1d814609cbcabba74e9a` — eski geçerli kanıt, yeni çalışma tabanı değil |
| Ortak taban | `57b04f14297ac4a2966186547ca8a80b53b74eb1` — tarihsel geniş ortak taban; her teslim için gerçek merge-base ayrıca doğrulanır, Neon için aşağıdaki özel taban kullanılır |

Neon tesliminin gerçek tabanı `e9c9fb97622d1ed8b37de852fb22f67e7adbd63b` (Batu geçmişinde); `e9c9fb9..eed9a46` farkındaki altı oyun dosyası `oyun-son/js/{combat.js,p33-canli.js,savas-arka.js,savas-kamera.js}` ve `oyun-son/css/{p33-kabul.css,p35-kit.css}`. `eed9a46` tek commit farkında `savas-arka.js` yok; beş dosya değişmiştir. Neon için geniş `57b04f1` farkını teslim yaması olarak kullanma. Önceki Opus/Neon ortak hunks ve mevcut Batu değişikliklerini koruyarak gerçek tabandan seçici fark al; kanıt belgelerini ayrıca değerlendir. Özellikle `combat.js`, `savas-kamera.js`, `i18n/en-content.js` ortak değişikliklerini semantik üç yönlü diff ile çöz. Geçerli O-1/O-2/O-3/O-5/O-6/O-7/O-8/O-9b/O-10/O-11/O-12 çalışmalarını koru, eksik UI bağlarını ve gerçek birleşik regresyonu tamamla. O-4 çevrimiçi oyuncu listesi kapsam dışı; sohbet ve çevrimiçi ödüller korunur. Eski ürün/deney tablolarını karıştırma. Yeni Opus adayını teslim edildiğinde seçici biçimde bütünleştir; tüm etkin girdiler değişmediyse kanıtı devral, değişenleri ölç. Üretilmiş pk-* ve index.html'i birleşik tam kaynaktan yeniden üret; eski paketleri toplu kopyalama. 117 özgün arşiv dosyasının tarihsel erişimi `b1ef931c6a2a5205c40c0eefb364db82f78a5a57:oyun-son/_tasarim/arsiv`; ağaç `17629e66ef0bb8e508a6a8ec56edf14be2a80d2a`. Gerektiğinde geçici geri getir; oyun yayın ağacına arşivi tekrar doldurma.

### Özgün dört grafik ZIP

| Özgün dosya adı | Bayt | SHA-256 |
|---|---:|---|
| KORANT_P35_108_ORIJINAL_1536x864_GEMINI_GORSEL.zip | 28147352 | f14c9326b03c50e990853d1af9452ad2d114b7a6c833d355a2e17e1c8876c157 |
| KORANT_P35_108_MASTER_V13_FABLE_NIHAI_TESLIM.zip | 26956749 | 0f8625846f9138e8d08cbf9d9e270ec86affe4c45a47a6cb8f134d69a7390ab1 |
| KORANT_P35_V14_SAVAS_VE_ORTAM_ANIMASYON_PAKETI.zip | 10915066 | 6e119f0fdfaf261616e5e19d3fa369ca1f2a60f2691b5857f47ab8030b00afd7 |
| KORANT_V15_GEMINI_NIHAI_TESLIM (1).zip | 29013384 | 28b5b8460f36c4a42fead8c1decf63a76ac0f8e7033b15fa2e7a51e034cd4953 |

İlk kullanımda boyut, SHA-256, CRC ve varsa iç manifesti doğrula. Zaten aynı hash ile mevcutsa tekrar indirme/entegrasyon yok. P35 108 özgün JPEG 1536×864; küçültülmüş çiftler özgün kabul referansı değildir. V13/V14 önceki başarılı entegrasyonları koru. V15 son `(1)` paket 31 kalem, 206 WebP, 366 dosya; eski 28.589.834 baytlık teslim değil. Bu paketlerin GitHub'da bulunduğu varsayılmaz; kullanıcı ek olarak gönderir. Eksik dosya yalnız bağımlı işi açık bırakır, bütün geliştirmeyi durdurmaz. Özgün isim ve baytları koru; yeni grafik talebi/üretim turu yok. Yayın dışı kaynakları ayrı sakla. ≤511 için atlas/bin/gömme/ayıklama yöntemini kalite, bellek ve canlı erişim kanıtıyla sen seç; V15'in 206 dosyasını gevşek biçimde ekleyip sınırı aşma.

## 4. Yol haritası ve teslim durağı

1. B0/B1 kapalı; kaynak/kanıt alımı ve entegrasyon. Gerçek kusurlu eski iş düzeltilebilir, geçerli başarılı işi tekrar etme.
2. Opus R28/R29 üzerinde ayrı dalda çalışırken Batu kalan B2 ve B3/V15'i yürütür. R28/R29'a bağlı olmayan geliştirme/testler beklemez. D-1/S1 ve H1 N64 Batu'da. R28/R29 küçük set önce, tam kalibrasyon sonra (Opus); final birleşik kanıt Batu'da. H1 ve Sv30/50/65 ölçümleri `test/pve/b2_h1_equal.mjs`, `test/denge/kabul_altyapi.mjs`, motor/bot/kit ve diğer transitif etkin girdilere bağlıdır. S1 küçük teşhislerini, H1 altyapısı/negatif testlerini ve gerekli açık geliştirme provalarını şimdi yürüt; sırf ilerleme göstermek için uzun koşuyu tekrarlama. Nihai H1 tam 1.024 açık prova ve zorunlu Sv30/50/65 kapı ölçümlerini mümkünse Opus teslimi bütünleştirilip ilgili etkin girdiler sabitlendikten sonra koş. Önceden alınmış tam kanıt ancak tüm etkin girdiler/kapsam aynıysa devralınır; değişirse etkilenen zorunlu koşular yenilenir. Motor 92/93 veya yeni yetkili sürüm birleşiminde 1.024 replay, gerçek PG ve ilgili istemci/sunucu/AV doğrulamaları da güncel birleşik aday için kanıtlanır. Bu planlama hiçbir zorunlu testi kaldırmaz; H1 açık prova bağımsız gizli kabul değildir.
3. B3: 108 canlı ekran, V13/V14/V15, tüm ilgili görsel/işlev/AV açıkları. 6/46/56 yalnız kapsam grubu; ayrı dalga kapısı/pilot/onay yok.
4. P7-A iki halkta kısa gerçek geliştirici oynanabilirlik smoke: giriş, temel oyun döngüsü, savaş, Çanta/Örs, ödül/ilerleme, kayıt ve temel UI/AV. Önce oynanabilirlik, sonra B4. Birleşik adayda etkilenen kanıtları doğrula.
5. B4 performans/optimizasyon → B5 özel oynanabilir Yapıt ve tam uçtan uca doğrulama → B6-Ara geliştirici teslimi. R28/R29 açıkken bağımsız işlerde hazırlık/test yapılabilir; zorunlu kapı PASS ilan edilemez. Opus'un nihai geçerli kaynaklarını birleştir ve etkilenen testleri tamamla. Şerhli B6-Ara ancak açık yetkilendirmeyle; başarılı kabul değildir.
6. P7 tek temiz aday SHA/kalıcı kanıt indeksi. P8 dört bağımsız AI (GPT, Neon, Opus, Grok) bütün mevcut oyun işlevleri için eksik/kalite denetimi; kendi katkısına bağımsız hüküm yok. P8-T tek kusur matrisi; P9 Batu düzeltir; P9-R katkısız hedefli yeniden doğrulama; P9-D ayrı muhafızla gizli kabul; P10 B6-Final. Şimdiki yetki P8/P10 bağımsız kabulü veya kamuya yayın içermez.

**Batu'nun hedefi:** Korant Online V51'i mevcut bütün sistemleriyle eksiksiz, dengeli, profesyonel ve gerçekten oynanabilir hale getirmek; B6-Ara tek temiz aday SHA, özel oynanabilir Yapıt, kaynak ve kalıcı ham test kanıtlarıyla bağımsız nihai denetime hazır teslim etmek.

## 5. Esnetilemeyecek kabul ve ürün şartları (kontrol özeti)

Bu bölüm mevcut bağlayıcı ölçütleri özetler, yeni kriter oluşturmaz. Dondurulmuş teknik REV02, R28/R29 JSON, NI-2(a), H1 kararları ve V5/REV03/§11–14 ayrıntıları aynen geçerlidir.

### 5.1 R28/R29 — Opus geliştirir, Batu birleşik adayda doğrular

- 4 sınıf/8 uzmanlık, Sv12–65 (54 seviyenin tamamı), R28 ve R29 ayrı 54×200; 5.184 eşit yasal bütçe fikstürü, standard4/rare7, taraf/halk takası, aynı politika ve gerçek `battle.start` dispatch; NI-2(a) deterministik örnek×yuva yan-statları. R29 default/alt/offense temsilî yasal profilleri; tüm olası oyuncu kurulumlarını tükettiği iddia edilmez. Seçim ve ölçüm tohumları ayrı, resmî NT=10, en çok sekiz en iyi yanıt adımı. Wilson %95 raporu. 650M/670M R29 ve 660M R28 açık geliştirici tohumları; bunlar gizli holdout değildir. Tam kabul kapsamı/koşucu değişmez.
- Ölçüm skoru = 100 × (zafer + 0,5 × beraberlik)/N; gerçek Meydan beraberlik reytingi 0. Genel beraberlik en çok %15; sert eşleşme skoru %25–75; tercih edilen eşleşme %35–65 (özgün koşucunun yaptırım/raporlama semantiği korunur); ilk hamle skoru %45–55; rol eşleştirilmiş grup ve ayna taraf skoru %45–55, grup marjinal referans 10 puan. Resmî koşucunun zorunlu ihlalleri sıfır; ortalama veya yeni toleransla gizleme yok.

| Uzmanlık | Skor % | En az zafer % | En çok beraberlik % |
|---|---:|---:|---:|
| Sur Bekçisi | 44–54 | 35 | 25 |
| Zırh Yaran | 48–58 | 40 | 15 |
| Ağu Ustası | 47–57 | 40 | 15 |
| Keskin Nişancı | 47–57 | 40 | 15 |
| Otacı | 37–47 | 27 | 30 |
| Büyübozan | 43–53 | 33 | 20 |
| Alazcı | 47–57 | 40 | 10 |
| Boran Bilgesi | 47–57 | 40 | 10 |

- 45 solo aktör hamlesi; fren cap=0,2, ww=0, zayıf kurulumları yapay güçlendirmeme; eşit yasal bütçe ve rol kimliği korunur. Fikstüre özel ceza/hash, sonuca göre profil çıkarma, sahte şifa/death, eşik/NT/örneklem gevşetme yok. R28/R29 birbirinin yerine geçmez. D-2 küçük nedensel v1/v2/imza/cap testi başarılı olmadan pahalı tam kalibrasyon yok; v94 zorunlu değil. Ö2'nin dondurulmuş resmî koşucusu ve alt/offense kapsamı korunur; tüm-v2 deneysel koşucu resmî değil. Ö1 son karşılık simetrisi, DOT/çoklu vuruş/ölüm/yan etki/fork/olay sözleşmesi; Ö3 seçim kararlılığı ve parmak izi, eski kayıt uyumu. Dondurulmuş `0c24d834a5ee2cdff6852e124929404498426bf9` koşucuları ve özgün SHA'lar NI-2 belgesinde.

### 5.2 H1, D-1, ekonomi ve ilerleme

- H1 Dünya Baskını kişisel katkı ortalaması **0,30 Tav Közü/oyuncu/65 gün**; H2=0,15 reddedildi. Blok Student-t %95 GA tamamı [0,285; 0,315] içinde (df15). 16 blok × 64 yörünge = 1.024; 8 uzmanlık × 4 premium × 2 halk; 18 baskın günü; resmî snapshot başına 64 savaş. Günlük gerçek hak 3; beklenen katkı için 3×ortalama, gerçekleşen harcanabilir tam Köz ilk 3 ayrı. Köz geri beslemesi varsayımı güncel kaynakta doğrulanır. Tam 1.024 açık prova, negatif/pozitif kip ve deterministik resume; ayrı gizli kabul. RC=0 tek başına H1 PASS değil.
- Eşit yasal bütçe/katılımda en yüksek/en düşük uzmanlık ortalaması ≤1,50. Sv30/50/65 Nadir +7/+5 oranlarının **her %95 GA tamamı [1,15;1,30]** içinde. D-1 S1 kontrollü gerçek hayatta kalma baskısı yetkili; S2–S5 RED. Oyuncuyu yapay öldürme, Sv65'e özel ödül katsayısı, ödeme eğrisini yeniden tarama, yasal bütçe/tavan/ödül kuralını değiştirme yok. D-1 geçmezse açık.
- Geçerli katkıya pozitif taban, eşit puana eşit ödeme, içbükey azalan getiri, D/H/A/M/C, destek tavanı sup=0,15, AFK/çift ödeme koruması, 1 Köz=1.024.000 sabit noktalı iç birim; eski kozp/kayıt uyumu. Közsüz Örs mümkün, mevcut Köz/başarı kuralı, +5 koruma/Muska ve tek kademe başarısızlık kaybı korunur. Yasa dışı kuşanımı güvenli reddet; eski oyuncu varlığını sessiz silme/değiştirme yok.
- Normal/Bronz/Gümüş/Platin Sv65 ilerleme hedefi 40/36/32/28 gün (±1); mevcut XP/akçe/maden/drop premium oranları, Bronz 500 Yakut, 70 politika/100 gerçek günlük savaş, fiyatlar ve kaynak miktarları korunur. Yeni premium/ödül kuralı uydurma.
- 65/180/365 günlük kaynak–harcama–bakiye defteri, normal/premium, düşük/orta/yüksek katılım, bot katkısı/geliştirici hibesi yok. Kişisel kesirli/harcanabilir Köz ve ortak baraj postası ayrı; bütün meşru kaynaklar, ilk tam Köz günü, sıfır alan payı, +7/+8/+9/+10 erişimi, taş/akçe/Muska/kayıp ayrı. Ortak baraj=0 iken Normal oyuncu 65 günde premium/grup ödülü varsaymadan ≥1 tam Köz elde eden tekrarlanabilir rota. Mevcut kaynak ve Örs kurallarını değiştirme.
- PvE, Avcı Seferi, boss/dünya baskını, grup, Sancak Savaşı, Anıt Savaşı, Hisar Kuşatması, Kristal Nöbeti ve diğer mevcut işlevlerde gerçek regresyon. NI-3 Rehber/ürün metni, kayıt/göç, otorite, güvenlik, eşzamanlılık, istismar ve ödül erişimi. 1.024 eski replay bayt eşitliği; gerçek PostgreSQL dahil tam standart regresyon RC=0 ve sıfır atlama. Geçerli etkin girdi eşitliği yoksa etkilenen kanıt yenilenir.

### 5.3 B3 görsel/işlev/işitsel kabul

- 108/108 P35 özgün ekran ID'si; her ekranın en kötü zorunlu görünümü ≥85/100, hedef ≥90/100. Ortalama telafi etmez. Rubrik: yerleşim35, sahne20, malzeme20, tipografi15, halk10. Özgün 1536×864 referansa mümkün olduğunca birebir sadakat; gerçek canlı oyun. Tam ekran statik mockup, uydurma veri, yanlış durum kabul değildir.
- 880×406 ve 667×375 × TR/EN = 432 temel kombinasyon; ek 412×915 portrait, iki halk/ortak ekran bağlamı ve gerekli gerçek özel durumlar. Gerçek Chromium mobil emülasyonu, dokunma/DOM. Kapsam içi eylemlerde en az 44×44 CSS px, sıfır kritik taşma/kırpılma/çakışma; yanlış durum/özgün ad/korunmuş kimlik ihlali zorunlu RET. Görsel puan teknik ret telafi etmez.
- 17 doğru durum, 21 tarihsel çekim karşılığı, 115 ses/animasyon bulgusu, 32 kapanış; 86/48 varlık kanıtı ve kayıtlı KORU/reuse/canlı hedefler. Gerçek 1x animasyon/ses/loop/geçiş ve savaş sonucu fade-out, boss görünürlüğü/HUD, dokunma. Gerçek dinleme/ölçüm yapılmadıysa açık yaz; eski kanıtı yeni aday PASS diye sunma.
- 42 özgün sahne, özgün karakterler/armalar, yeşil tenli Kragmir, adlar, hikâye, mekanikler ve açılış müziği korunur. V15 kararları K1–K12, U1/U2 ve O-4 istisnası devir §4'te. Ahır özgünü değiştirilmez, yeni günlük ücretsiz çark hakkı/raf yenileme kuralı yok. Çevrimiçi oyuncu listesi çıkar; sohbet/kanallar ve diğer sosyal işlevler/çevrimiçi ödüller korunur. Sahte liste yok. P35 sohbet listesi yokluğu tek başına puan düşümü/ret değildir. Müzik lisans araştırması şimdilik kapsam dışı; mevcut varlık kökeni ve atıflar korunur.

### 5.4 B4/B5/B6 ve teslim

- B4 gerçek dağıtım paketi, 667×375, CDP CPU 4×, ağ 1,6 Mbit/s indirme / 750 kbit/s yükleme / 150 ms gecikme, 3 soğuk + 3 sıcak yükleme medyanı <10 sn; hedef <6 sn. İşlev/kaliteyi bozan optimizasyon yok; gerçek bellek, kaynak ve paket bütçesi doğrulanır.
- En fazla 511 yayın/Yapıt dosyası. Tam kaynak kökü, açık dış yüz manifesti/importmap ve paket tazeliği fail-closed; eksik kaynak yanlış PASS vermez. Sayı tarihi 506 veya 13 import gözleminden tahmin edilmez. H-4 mevcut `tools/yapit/uret.mjs` §5b ve `dogrula.mjs`; uzantı uyumu, N1 ilerleme/durgunluk bekçisi. Yapıt 7/7 sandbox ve iki halk gerçek uçtan uca rota, kayıt/yükleme/yenileme, savaş/ödül/ilerleme/ekonomi/etkinlik/UI/AV, hata/geri dönüş. Geçici scratchpad veya erişilemeyen Yapıt teslim sayılmaz.
- B6-Ara tek temiz aday SHA, gerçek skill/ortam, güncel geliştirici kanıtı, özel erişilebilir Yapıt, kaynak, kalıcı ham manifest ve açık/kapalı matris. B6-Final yalnız dört bağımsız denetim + düzeltmeler + P9-D + bütün zorunlu kapılar PASS. Aynı son SHA'dan kaynak/Git bundle/özel Yapıt, temiz yeniden kurulum ve rollback, tek mantıksal teslim, ZIP başına ≤30.000.000 bayt, SHA-256 manifesti, özgün adlar, kalıcı erişim.

### 5.5 Yönetim, kanıt, gizlilik ve kapsam

- Her koşuda amaç, aday/build SHA, transitif etkin kod/veri/koşucu/ölçüt/manifest/paket/kit/motor sürümleri, ortam, kapsam/katman/N/NT, tohum kimliği, komut, ham sonuç, checkpoint, atlama/ret/RC. Başarılı eski kanıt ancak etkin girdi/kapsam/bağımsızlık eşitliğiyle devralınır. Geçerli iş tekrar edilmez; gerçek kusur düzeltilir. Küçük test nihai kabul değildir. Ham kanıt değiştirme, sonuç seçme, atlamayı başarı gösterme, test veya eşiği sessiz küçültme yok.
- Bağımsız P8: aynı sabit aday, dört ayrı rapor; tüm mevcut oyun sistemleri (eşya aileleri/nadirlik, ikincil sistemler, görev/içerik, sosyal/ekonomi, oynanış, UI/AV, güvenlik/teknik) envanterde izlenir. Kendi ürettiğin bileşene bağımsız kabul verme. Katkısız çapraz kontrol, tek bulgu listesi, hedefli düzeltme/yeniden doğrulama. Oy çokluğu zorunlu kapıyı kapatmaz.
- Gizli R28/R29 commitment `ba30599b305a12cf0ae3d0684b7b380aab5a43b8f57ecfb99b758b735ce71f75`. Aday/koşucu/ölçüm/etkin girdi dondurma, gerçek bayt ve kapsam bağı, H1 gerekirse ayrı önceden yetkilendirilmiş taahhüt, izole salt okunur muhafız ve bağımsız ham hesap. Gizli tohum geliştiricilere hiçbir aşamada verilmez, Git/devir paketine konmaz; hash'ten türetilmez; açık prova holdout değildir. Muhafız ve gerçek erişim henüz doğrulanmadı; ilgili kabul BLOCKED, diğer geliştirme sürer.
- B0/B1 idari olarak kapalı; A ekibine müdahale/aktarımı yok. Yeni oyun kapsamı, yeni multiplayer/presence, gerçek ödeme, harcama, kamuya yayın yok. Fiziksel Android/iOS/Safari H-7 kapsam dışı; gerçek Chromium mobil emülasyonu zorunlu. Yeni ürün/ölçüm kuralı izinsiz değişmez. Oyun mobil RPG; mevcut ürün işlevlerini koru.
- Rutin ara onay, yeni pilot, yapay süre/kota durdurma, sabit saat garantisi yok. Gerçek erişim, teknik zorunlu engel veya yetki dışı karar gerekiyorsa açıkça kaydet; izinli işleri sürdür. Başarı kanıtla gösterilir, ilanla değil.

**Uygulama özgürlüğünün sınırı:** Batu yalnız kendi görev kapsamındaki izinli iç mekanik ve katsayı geliştirmelerini, tasarım/uygulama yöntemlerini ve araçlarını seçebilir. R28/R29 ve bağlı Ö1/Ö2/Ö3/D-2 kalibrasyonu ile ayrılan dosyalar bu özgürlüğe dahil değildir; ürün kuralları, resmî ölçüm/örneklem ve kabul eşikleri değişmez.

**Son talimat:** Mevcut proje bilgini, bağlayıcı kararlarımızı ve kalite kriterlerimizi esas alarak gerekli tüm izinli çalışmaları, düzeltmeleri, yeniden geliştirmeleri, optimizasyonları ve testleri gerçekleştir. R28/R29 ve bağlı Ö1/Ö2/Ö3/D-2 işi ayrı Claude Opus geliştirici oturumunda kalır; bu işleri kendin veya iç yardımcı ajanlarınla tekrarlama. Sonuçlarını sen bütünleştirir, birleşik adayın zorunlu doğrulamalarını yaparsın. Gerisi sende.
