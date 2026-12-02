# Korant Online — Claude Artifact (Yapıt) derlemesi

Dal `f4/p_yapit`. Bu belge oynanabilir Claude Artifact yayınının **hazırlığını** anlatır; yayımlamayı ana oturum yapar.
Yapıt çıktısı (`yapit_cikti/`) git'e girmez; tek akışla kaynaktan üretilir:

```bash
node tools/yapit/uret.mjs && node tools/yapit/partiler.mjs && node tools/yapit/dogrula.mjs
# tarayıcı benzetimi (iki halk × üç boyut + depo kapalı; ~25 dk, Playwright):
NODE_PATH=/opt/npm-tools/node_modules node tools/yapit/dogrula.mjs --tarayici
```

`uret.mjs` paketler bayatsa durur (`test/statik/paket_taze.mjs`): kaynak değiştiyse önce `NODE_PATH=/opt/npm-tools/node_modules node tools/paket/paketle.mjs`.
Yayım: `yapit_cikti/parti_1.json`, `parti_2.json`, `parti_3.json` sırayla `publish_files`'a `files` olarak verilir (ilki yeni yapıtı oluşturur,
sonrakiler aynı `slug` + son `base_version` ile yama kipinde). `parti_*.json` yayım listesidir, yapıta girmez.

## 1. Dosyalar

| Dosya | Görev |
|---|---|
| `tools/yapit/ozellikler.mjs` | TEK VERİ KAYNAĞI: özellik durumları (3 sınıf), pencere notları, dahil edilemeyenler, teknik farklar, uyumluluk denetimi |
| `tools/yapit/ortam.js` | Yapıtın ortam betiği (kaynak). `uret.mjs` veriyi gömüp `yapit_cikti/yapit/ortam.js` yazar |
| `tools/yapit/uret.mjs` | Ana yayın kümesinden `yapit_cikti/` üretir; bu belgenin üretilen bölümünü (§4–7) yazar (`belge.mjs`) |
| `tools/yapit/partiler.mjs` | Yayım partileri (≤250 dosya, ≤60 MiB; index.html ilk partide) |
| `tools/yapit/dogrula.mjs` | Statik doğrulama (+ `--tarayici`) → `docs/fable/kanit/yapit/dogrulama_*.json` |
| `tools/yapit/sandbox_sun.mjs` | Artifact benzetim sunucusu (port 8881) |
| `tools/yapit/sandbox_test.js` | Playwright uçtan uca senaryo (iframe içinde) |

## 2. Yapılan bayraklı kaynak değişiklikleri (ana kaynakta, kayıtlı)

Ana yayında `window.__KORANT_YAPIT` **tanımsızdır**; bütün kancalar `?.` ile çağrılır ve hiçbir şey yapmaz. Ana yayının davranışı aynı kalır
(paketler yeniden üretildi: paket adları/karmaları değişti, `paket_taze` geçer; ana yayın duman turu: §8).

| Dosya | Değişiklik | Yapıtta etkisi |
|---|---|---|
| `js/ui-acilis.js` | Sunucu satırı ve notu `window.__KORANT_YAPIT` varsa ondan; altına derleme kimliği satırı | Giriş ekranı "Ares · Aktif · Yüksek" yerine "Ares · Yerel kip · –" + "Artifact ortamında sunucu desteklenmiyor…" notu + kimlik satırı |
| `js/ui-ayarlar.js` | Ayarlar sayfasının sonuna `__KORANT_YAPIT.satir()` | Her Ayarlar sekmesinde kimlik satırı + "Bu derleme hakkında" |
| `js/ui-core.js` | `drawWin` içinde `__KORANT_YAPIT.pencere(win, başlık)` | Yerel kipte yanıltıcı olabilecek pencerelerde (Sohbet, Arkadaşlar, Meydan, Canlı Meydan, Klan, Pazar…) başlık altında "Yerel kip: …" notu |
| `js/ui-kayit.js` | Kurtarma kartı "Kaydı dışa aktar": `__KORANT_YAPIT.kayitAktar` varsa indirme denenmez, yalnız pano | Sessizce reddedilen indirme için "indirildi" yalanı yerine dürüst sonuç |

Metinler (TR/EN) yapıt betiğindedir: oyunun EN dizgi taraması (`test/dil/en_kaynak.mjs`) yeni Türkçe kaynak dizgisi görmez.

**Yapıt çıktısına özgü dönüşümler** (`uret.mjs`, yalnız `yapit_cikti/`; `oyun-son/` bayt bayt aynı kalır):
1. `index.html`: `<meta charset>`ın hemen ardından `<script src="yapit/ortam.js">` (bütün satır içi betiklerden ve modüllerden önce);
   servis çalışanı kayıt bloğu çıkarılır; import haritasındaki 11 `data:text/javascript` köprü modülü `js/yk/*.js` dosyalarına çevrilir.
2. `sw.js` çıkarılır.
3. Metin dosyalarındaki `?v=<10 onaltılı>` sürüm sorguları atılır (index.html 33, pk-oyun 212, pk-giris 1).
4. Görsel/ses/model dosyaları **yeniden kodlanmaz** (aynı bayt). `kimlik.json` + `MANIFEST_SHA256.json` eklenir.

**`yapit/ortam.js`** (oyundan önce, eşzamanlı): `window.__KORANT_ORTAM = 'yapit'`; güvenli depo (localStorage/sessionStorage yoksa ya da
fırlatıyorsa bellek içi Storage); çerçevede kullanıcı etkileşiminden önceki `focus()` çağrılarını atlar (izleyicinin izin politikası reddedip
konsola hata yazıyordu); `window.__KORANT_YAPIT` (kimlik satırı, giriş ekranı metinleri, pencere notları, kayıt aktarma, "Bu derleme hakkında"
paneli: kimlik, kayıt deposu durumu, özellik tablosu, dahil edilemeyenler, teknik farklar; `MANIFEST_SHA256.json` özeti tarayıcıda SHA-256 ile hesaplanır).

**Derleme kimliği** (giriş ekranında ve Ayarlar'da görünür): `Korant Online V51 · motor 91 · <kısa commit> · SHA-256 <kaynak özeti 12> · Yapıt derlemesi`.
Kaynak özeti = yayın kümesindeki her dosyanın `yol\0sha256` satırlarının SHA-256'sı (dönüşümden önce). İşlenmemiş değişiklik varsa commit
`+değişik` alır. Tarih gömülmez: aynı kaynak → bayt bayt aynı çıktı (`dogrula.mjs` ikinci üretimle denetler).

## 3. Boyut, dosya sayısı, partiler

SONUC_BOYUT

<!-- YAPIT_URETILEN_BASLA (tools/yapit/belge.mjs; elle düzenleme, ozellikler.mjs'i düzelt) -->

## 4. Özellik durum tablosu

Üç sınıf (kullanıcı kararı): **Tam çalışıyor** (20) · **Yerel kipte çalışıyor** (14) · **Artifact ortamında desteklenmiyor** (7). Oyun içinde: giriş ekranı ve Ayarlar → "Bu derleme hakkında" (aynı veri, TR/EN).

| Özellik | Durum | Not |
|---|---|---|
| İki halk (Elentha, Kragmir) | Tam çalışıyor | İki halkın başkenti, görselleri, müziği ve hikâyesi tam yüklenir. |
| Karakter oluşturma ve karakterler | Tam çalışıyor | Dört sınıf, iki cinsiyet, 3 karakter yuvası; karakterler bu tarayıcıda saklanır (bkz. kayıt kalıcılığı). |
| Şehirler ve iç mekânlar | Tam çalışıyor | Başkent sahnesi, binalar, iç mekân sahneleri, Diyar haritası. |
| Menüler | Tam çalışıyor | Çanta, Karakter, Yetenek, Görev, Rehber, Ansiklopedi, Takvim, Ayarlar, Erişilebilirlik. |
| HUD | Tam çalışıyor | Kaynaklar, enerji, hızlı erişim, sohbet şeridi (şeritteki adlar yapay oyunculardır). |
| Görevler ve hikâye (Destan) | Tam çalışıyor | Ana görev zinciri, günlük/haftalık görevler, Destan bölümleri, NPC diyalogları; kurallar sunuculu oyunla aynı kod (shared/). |
| PvE: bölge aşamaları ve Boss'lar (Kapı) | Tam çalışıyor | 4 bölge × 25 aşama, tur kademeleri, günlük Boss'lar. |
| PvE: Avcı Seferi | Tam çalışıyor | Dalgalı zindan, günlük hak. |
| PvE: Yeraltı Ocağı | Tam çalışıyor | Katlı aylık tırmanış. |
| PvE: Kül Kulesi | Tam çalışıyor | Katlı tırmanış. |
| PvE: Gök Yarığı | Tam çalışıyor | Yalnız cumartesi/pazar (cihaz saati); günlük hak. |
| PvE: Mühürlü Oda | Tam çalışıyor | Mühür Taşı ile giriş. |
| PvE: Akın | Tam çalışıyor | 4 saatte bir açılan dalga kipi (cihaz saatiyle). |
| PvE: Maden, Balık Tutma, Usta Sınavı | Tam çalışıyor | Tek oyunculu yan kipler. |
| Dünya Baskını ve Oba Avı | Yerel kipte çalışıyor | Oynanır; ortak hasar havuzuna yalnız bu cihazdaki oyuncu ve yapay oyuncular yazar, başka gerçek oyuncu yoktur. |
| Meydan (PvP) | Yerel kipte çalışıyor | Savaş motoru aynı; rakipler oyunun yapay oyuncularıdır (gerçek oyuncu değil). Puan ve sezon bu cihazdaki yerel dünyadadır. |
| Canlı Meydan | Yerel kipte çalışıyor | Sunucuda saatli canlı eşleşmedir; yerel kipte saat penceresi beklenmez ve rakip yapay oyuncudur, yani "canlı" değildir. |
| Sancak Savaşı, Anıt, Hisar Kuşatması, Kristal Nöbeti (ortak oda) | Yerel kipte çalışıyor | Müttefik ve rakipler yapay oyunculardır; ortak oda/çok oyunculu eşleşme yoktur. |
| Pazar, Karaborsa, yapay pazar, Tüccar | Yerel kipte çalışıyor | Alım/satım yerel kurallarla çalışır; ilanlar yapay pazarın ve bu cihazın ilanlarıdır, başka oyuncuya ulaşmaz. |
| Klan ve Klan Karargâhı | Yerel kipte çalışıyor | Kurma/katılma, bağış, karargâh yerel dünyada; üyeler yapay oyunculardır. |
| Sohbet | Yerel kipte çalışıyor | Yazdığın mesaj kimseye gönderilmez; kanallarda görünen adlar ve yanıtlar yapay oyunculardır. |
| Arkadaşlar | Yerel kipte çalışıyor | Arkadaş listesi ve istekler yapay oyuncularladır; "çevrimiçi" işareti gerçek bir kişiyi göstermez. |
| Posta | Yerel kipte çalışıyor | Oyun içi posta ve ödül mektupları yerel dünyada; gerçek kişilere gönderilmez. |
| Sıralama ve Şan Divanı | Yerel kipte çalışıyor | Bu cihazdaki yerel dünyanın sıralamasıdır (sen ve yapay oyuncular). |
| Premium ve Yakut | Yerel kipte çalışıyor | Yakutla alınan kademeler ve ödüller yerel kipte çalışır; gerçek parayla satın alma yoktur ("Yakında"). |
| Örs (artı basma, parçalama) | Tam çalışıyor | Kurallar ve animasyon tam. |
| Animasyonlar | Tam çalışıyor | Savaş birimleri, yaratıklar, sahne katmanları (özgün dosyalar, yeniden kodlama yok). |
| Efektler | Tam çalışıyor | Savaş efektleri, parçacıklar, ışık. |
| Müzikler | Tam çalışıyor | Bütün müzik ve ortam sesleri (mp3/ogg/m4a ikisi de durur); çalma ilk dokunuşla başlar (tarayıcı kuralı). |
| NPC sesleri ve SFX | Tam çalışıyor | Karşılama/veda replikleri (Türkçe), savaş ve arayüz sesleri. |
| İngilizce | Tam çalışıyor | Dil seçimi Ayarlar'da; NPC replikleri yalnız Türkçe çalar (ana oyunla aynı). |
| Kayıt kalıcılığı | Yerel kipte çalışıyor | Kayıt bu tarayıcının yerel deposundadır (yalnız bu izleyici, bu cihaz). Depo yoksa ya da hata verirse oyun yine açılır, kayıt yalnız bu oturumun belleğinde kalır. |
| Kaydı dosya olarak dışa aktarma | Artifact ortamında desteklenmiyor | Sayfanın başlattığı indirme bu ortamda reddedilir; kurtarma kartı kaydı yalnız panoya kopyalamayı dener. |
| Hesap girişi/kayıt, sunucu seçimi | Artifact ortamında desteklenmiyor | Yetkili sunucu (sunucu/) yapıta girmez; giriş ekranı sunucu yerine "Yerel kip" gösterir. |
| Gerçek çok oyunculu (başka gerçek oyuncular) | Artifact ortamında desteklenmiyor | Başka ana makineye ağ isteği bu ortamda engellidir. |
| Gerçek parayla ödeme | Artifact ortamında desteklenmiyor | Oyunun hiçbir derlemesinde gerçek ödeme yoktur; yapıtta da yok. |
| Cihaz bildirimleri | Artifact ortamında desteklenmiyor | Gömülü çerçevede Notification API kullanılamaz; Bildirimler penceresi desteklenmediğini gösterir. |
| Çevrimdışı kurulum (servis çalışanı, ana ekrana ekleme) | Artifact ortamında desteklenmiyor | Servis çalışanı bu ortamda reddedilir; yapıt derlemesi kaydı hiç denemez (sw.js yapıtta yok). |
| Tam ekran | Yerel kipte çalışıyor | Yalnız dokunuş/tıklamayla istenir; izleyici reddederse oyun kısa bir uyarı verir ve pencerede sürer. |
| Mini Dizi videoları | Artifact ortamında desteklenmiyor | Video dosyaları ana yayında da yok (bilinçli eksik); pencere "yakında" der. |
| Sorun / Teknik Destek | Yerel kipte çalışıyor | Bildirim bu cihazdaki yerel dünyaya yazılır; kimseye ulaşmaz. |

### Pencere notları (yapıtta pencere başlığının altında, TR/EN)

| Pencere (başlık öneki) | Not |
|---|---|
| Sohbet | Yerel kip: mesajın kimseye gitmez; buradaki adlar ve yanıtlar oyunun yapay oyuncularıdır. |
| Arkadaşlar | Yerel kip: arkadaşlar ve "çevrimiçi" işaretleri yapay oyunculardır, gerçek kişi değil. |
| Sıralama, Şan Divanı | Yerel kip: bu cihazdaki yerel dünyanın sıralaması (sen ve yapay oyuncular). |
| Canlı Meydan | Yerel kip: rakip yapay oyuncudur; bu savaş canlı eşleşme değildir. |
| Meydan | Yerel kip: Meydan rakipleri yapay oyunculardır; puan bu cihazda tutulur. |
| Klan | Yerel kip: klan üyeleri yapay oyunculardır. |
| Otağ | Yerel kip: Başbuğ seçimi, ırk hazinesi ve bölge hâkimiyeti bu cihazdaki yerel dünyada yapay oyuncularla işler. |
| Sancak Savaşı, Hisar, Kristal Nöbeti, Taş Yemini | Yerel kip: müttefik ve rakipler yapay oyunculardır; ortak oda yoktur. |
| Oba Avı, Dünya Baskını | Yerel kip: ortak havuza yalnız sen ve yapay oyuncular yazarsınız. |
| Pazar, Karaborsa | Yerel kip: ilanlar yapay pazarın ve bu cihazındır; başka oyuncuya ulaşmaz. |
| Posta | Yerel kip: posta bu cihazdaki yerel dünyadadır; gerçek kişilere gitmez. |
| Premium, Yakut Al, Kervan | Yapıt derlemesi: gerçek parayla satın alma yoktur; yakutla alınanlar yerel kipte çalışır. |
| Bildirimler | Artifact ortamında cihaz bildirimleri desteklenmiyor; oyun içi bildirimler çalışır. |
| Sorun / Teknik Destek | Yerel kip: bildirimin bu cihaza yazılır, kimseye ulaşmaz. |

## 5. Yapıta dahil edilemeyenler

- **sunucu/ (yetkili Node sunucusu, PostgreSQL, hesap/oturum, sunucu-otoriteli savaş)** — Artifact yalnız statik dosya sunar; başka ana makineye istek engelli. Yapıta hiçbir sunucu dosyası girmez.
- **sw.js (servis çalışanı)** — Servis çalışanı ortamca reddedilir; yapıt derlemesi dosyayı ve kaydı çıkarır.
- **kaynak.html ve paketlere girmiş ~190 kaynak modül/45 stil (tools/paket/durum.json kaynak_yalniz)** — Ana yayında da yok; yerlerine paketler (js/pk-*, css/pk-*) sunulur.
- **oyun-son/_tasarim/ (tasarım araçları, arşiv)** — Çalışma zamanı kullanmaz; ana yayında da yok.
- **masters/ (özgün ses master'ları)** — Çalışma zamanı yüklemez; oyun yayındaki mp3/ogg/m4a dosyalarını kullanır (hepsi yapıtta).
- **Mini Dizi videoları (video/bolum-*.mp4)** — Depoda yok (ana yayında da bilinçli eksik başvuru).
- **Gerçek ödeme, cihaz bildirimi, kayıt dosyası indirme, pano okuma** — Artifact ortamı reddeder (ödeme hiçbir derlemede yok).

## 6. Artifact ile tam sunuculu oyun arasındaki teknik farklar

1. Kurallar: sunuculu oyunda shared/ kuralları yetkili sunucuda (sunucu/sunucu.mjs) çalışır ve istemci yalnız işlem gönderir; yapıtta aynı shared/ kodu tarayıcıda çalışır (api.js yerel arka uç, window.DD_LOCAL = true). Sonuçlar aynı koddan gelir ama sunucu doğrulaması (hile koruması, kör tohum nonce'u sunucudan) yoktur; nonce tarayıcıda üretilir.
2. Savaş: sunucu-otoriteli savaş (DD_KOR, battle.act hamle kaydı) yerine yerel kipte aynı motor (ENGINE_V) ve aynı hamle kaydı yolu tarayıcıda koşar.
3. Dünya: sunucuda tek ortak dünya ve gerçek oyuncular; yapıtta her izleyicinin tarayıcısında ayrı bir yerel dünya ve yapay oyuncular (shared/bots.js, ctx.bots = true).
4. Hesap: sunucuda kullanıcı adı/şifre, jeton, çoklu cihaz, oturum devri; yapıtta tek yerel hesap ('local'), en çok 3 karakter, yalnız bu tarayıcı.
5. Kalıcılık: sunucuda dosya deposu ya da PostgreSQL; yapıtta localStorage (dd_local_world_v2 + yedek). Depo yoksa ya da hata verirse güvenli sarmalayıcı bellek içi depoya geçer ve kayıt oturumla biter.
6. Saat: sunucu saati yerine cihaz saati (günlük/haftalık sıfırlamalar, Akın, hafta sonu kipleri cihaz saatine göre).
7. Geliştirici kipi: yerel kipte dev.* işlemleri açıktır ve test paneli görünür (24 Kas kullanıcı kararı; web derlemesiyle aynı). Sunucuda reddedilir.
8. Ağ: yapıt hiçbir dış ana makineye istek atmaz; bütün varlıklar yapıtın kendi dosyalarıdır (göreli yollar, alt yoldan sunulabilir).
9. Önbellek/çevrimdışı: servis çalışanı yok; tarayıcının normal HTTP önbelleği geçerlidir. Paket adlarındaki içerik karması korunur, kaynak URL'lerindeki ?v= sürüm sorgusu yapıt derlemesinde atılır (dosya adı zaten karmalı ya da sürüm yapıt sürümüyle değişir).
10. İçe aktarma haritası: ana yayındaki data: URL köprü modülleri (11 adet) yapıtta js/yk/ altında gerçek dosyalardır (script-src data: izni gerektirmesin diye); içerikleri aynı.
11. Bildirim, tam ekran, pano, indirme: izleyicinin kum havuzu kurallarına tabidir (yukarıdaki tablo).
12. URL: yapıt query string almaz; oyunun ?gfx=, ?lang=, ?dev= gibi isteğe bağlı geliştirici anahtarları yapıtta kullanılamaz, varsayılanlar ve Ayarlar'daki karşılıkları (localStorage dd_*) geçerlidir.

## 7. Uyumluluk denetimi (kaynak → yapıt)

| Konu | Kaynakta bulgu | Yapıt derlemesinde |
|---|---|---|
| Mutlak kök yolları | Yayın kümesinde yalnız sunucu arka ucunun /api/* çağrıları (js/api.js remote; pk-oyun içinde 8 dize). Varlık yollarının tümü göreli. | Yerel kipte /api çağrılmaz (backend = local; logout/şifre düğmeleri LOCAL'de çizilmez). Çalışır. |
| Query string bağımlılıkları | ~30 isteğe bağlı geliştirici anahtarı (?local, ?dev, ?gfx, ?hd, ?lang, ?sehir, ?b2d, ?tut, ?pay, ?store …). Hiçbiri zorunlu değil; yokken varsayılan davranış. Yerel kip window.DD_LOCAL = true ile açık (index.html). | Derleme zamanı sabiti: DD_LOCAL = true index.html'de; query yokken varsayılanlar. Çalışır. |
| Kaynak URL'lerinde ?v= sürüm sorgusu | index.html (33), pk-oyun (212), pk-giris (1): paket dışı veri modülleri ve görseller ?v=<karma> ile istenir. | uret.mjs bütün ?v=<10 onaltılı> eklerini atar (sunucu sorguyu yok saymasa bile çalışsın). Doğrulama sunucusu sorgulu isteği 404 yapar. |
| data: URL modülleri (import haritası) | index.html import haritasında 11 köprü modül data:text/javascript (paketten yeniden dışa aktarma). | script-src data: izni olmayabilir: js/yk/<ad>.js gerçek dosyalarına çevrilir (içerik aynı). |
| Servis çalışanı | index.html satır içi kayıt (yalnız üst pencere + https/localhost), sw.js; ui-kalicilik.js getRegistration/showNotification (try içinde). | Kayıt bloğu ve sw.js yapıttan çıkarılır. ui-kalicilik çerçevede zaten bildirim kullanmaz. |
| alert / confirm / prompt / window.print | Yok (oyun kendi diyaloglarını çizer: confirmBox, showModal). | Çalışır. |
| window.open | Yok. Ödeme yönlendirmesi location.href = o.url yalnız sunucu kipinde (LOCAL'de return). | Çalışır (yerel kipte ödeme yok). |
| İndirme | ui-kayit.js kurtarma kartı "Kaydı dışa aktar": <a download> + pano. İndirme sessizce reddedilir → "indirildi" yanlış olurdu. | Bayraklı değişiklik: yapıtta indirme denenmez, yalnız pano; sonuç dürüstçe yazılır. "Artifact ortamında desteklenmiyor". |
| Pano | Yazma: ui-ayarlar (kimlik kopyala), ui-kayit, ui-denetci (geliştirici). Hepsi tıklamadan ve try/catch ya da .catch ile. Okuma yok. | Çalışır ya da reddedilirse oyun "Kopyalanamadı" der. |
| Tam ekran | ui-hub ACT.fullscreen (tıklama, ret → toast), orient.js ilk dokunuşta sessiz deneme (try). | Yerel karşılığıyla çalışır (izin verilirse tam ekran, yoksa uyarı). |
| Dış ana makine istekleri (font, analiz, CDN) | Yok. Dizgilerde yalnız SVG xmlns (w3.org), lisans yorumları (fflate, CC BY 3.0) geçer; istek değildir. Fontlar fonts/ altında. | Çalışır; doğrulama dış isteği 0 ölçer. |
| localStorage/sessionStorage | Kaynak modüllerde 54 localStorage erişimi; 53'ü try/catch içinde (api.js ls sarmalayıcısı, modül düzeyi try blokları). Korumasız: js/ui-acilis.js:46 (showStart, son sunucu seçimini okur) — depo fırlatırsa açılış ekranı "Yükleme hatası" verirdi. sessionStorage ve IndexedDB kullanılmıyor. | yapit/ortam.js oyundan önce yüklenir: depo yoksa/fırlatıyorsa window.localStorage ve sessionStorage bellek içi Storage ile değiştirilir → korumasız erişim de hata vermez (depo kapalı benzetimiyle doğrulandı). Kayıt o oturumda bellekte kalır, panel bunu gösterir. Ana yayın davranışı değiştirilmedi (öneri: ui-acilis.js:46'yı ana kaynakta da try içine almak). |
| history.pushState / replaceState | ui-core.js geri tuşu için pushState (yalnız window.top === window); ui-odeme.js ?pay= temizliği (try, sunucu kipi). | Çerçevede pushState hiç çağrılmaz; çalışır. |
| document.cookie | Yok. | — |
| Üst pencere erişimi (window.top/parent) | Yalnız window.top === window karşılaştırması (try içinde): SW, pushState, bildirim için çerçeve algılama. postMessage yok. | Çalışır (çerçeve algılanır). |
| Notification API | ui-kalicilik.js (FRAMED ise supported() = false), ui-ses.js izin isteği. | Artifact ortamında desteklenmiyor; pencere notu. |
| Worker | pk-oyun içinde fflate kitaplığının data: URL Worker'ı (yalnız eşzamansız sıkıştırma çağrılırsa); oyun kullanmıyor. | Çağrılmaz; doğrulamada CSP ihlali 0. |
| IndexedDB, WebSocket, EventSource, WebRTC, kamera/mikrofon/konum | Yok. | — |
| location.reload / caches | Kurtarma ve "Tekrar yükle" düğmeleri; caches try içinde. | Çalışır (yeniden yükleme yapıtın kendi sayfasını açar). |
| Ses çalma | AudioContext ilk kullanıcı dokunuşunda açılır (unlock). | Çalışır; tarayıcı kuralı gereği müzik ilk dokunuştan sonra başlar. |

<!-- YAPIT_URETILEN_BITIR -->

## 8. Doğrulama sonuçları

SONUC_DOGRULAMA

## 9. Gizli bilgi taraması

SONUC_GIZLI
