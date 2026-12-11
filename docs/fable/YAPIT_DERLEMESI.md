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
Kaynak özeti = yayın kümesindeki her dosyanın `yol\0sha256` satırlarının SHA-256'sı (dönüşümden önce). Commit = yapıtın girdilerine (oyun-son, tools/yapit, tools/paket, test/statik) dokunan son commit (yalnız belge commit'leri kimliği değiştirmez). İşlenmemiş değişiklik varsa
`+değişik` alır. Tarih gömülmez: aynı kaynak → bayt bayt aynı çıktı (`dogrula.mjs` ikinci üretimle denetler).

## 3. Boyut, dosya sayısı, partiler

Ölçüm: tarayıcı koşuları derleme `1e2cf2b` (manifest özeti `40e3677e…0067633`); son statik doğrulama derleme `7f702e5` (manifest `b202e480…06e2db`).
İkisinin kaynak SHA-256'sı aynı (`2122b24ce1d1…`, yayın kümesi 445 dosya): fark yalnız `kimlik.json` ve `yapit/ortam.js` içindeki commit dizgisi
(arada yalnız `uret.mjs`'in kimlik kuralı değişti). Ana oturum son kaynakta yeniden üretince kimlik yine değişir.

| | Değer |
|---|---|
| Yapıt dosya sayısı | **458** / 511 (445 ana yayın − sw.js + 11 `js/yk` köprü + `yapit/ortam.js` + `kimlik.json` + `MANIFEST_SHA256.json`) |
| Toplam boyut | **128,78 MiB** (135,0 MB; `oyun-son/` bütünü ~170 MB, `_tasarim` ve paketlenmiş kaynaklar yayında yok) |
| En büyük dosya | `js/esya2.js` 4,41 MiB — **32 MiB'ı aşan dosya yok** |
| Partiler | **3**: `parti_1.json` 244 dosya / 59,85 MiB (index.html ilk) · `parti_2.json` 181 / 59,08 MiB · `parti_3.json` 33 / 9,85 MiB |
| Ses | 94 dosya, hepsi çift biçimli (4 mp3+ogg, 43 ogg+m4a; tek biçimli 0) — ikisi de korundu, yeniden kodlama yok |

Dosya türleri: js 79 (50,98 MiB) · webp 231 (16,87) · m4a 43 (26,38) · ogg 47 (19,54) · mp3 4 (5,11) · json 6 (4,89) · bin 17 (2,10) · css 3 (1,78) ·
jpg 1 · png 15 · woff2 10 · html 1 · txt 1.

Boyut sınırı bir sorun çıkarmadı (bir partide en çok 60 MiB güvenlik payı; platform 64 MiB). İleride sığmazsa öneri (kaliteyi düşürmeden):
parti sayısını artırmak (yama kipinde eklenir; sürüm başına 511 dosya sınırı geçerli, şu an 53 boş yer) — yeniden kodlama/sıkıştırma önerilmez.

<!-- YAPIT_URETILEN_BASLA (tools/yapit/belge.mjs; elle düzenleme, ozellikler.mjs'i düzelt) -->

## 4. Özellik durum tablosu

Üç sınıf (kullanıcı kararı): **Tam çalışıyor** (20) · **Yerel kipte çalışıyor** (14) · **Yapıt ortamında desteklenmiyor** (7). Oyun içinde: giriş ekranı ve Ayarlar → "Bu derleme hakkında" (aynı veri, TR/EN).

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
| Müzikler | Tam çalışıyor | Bütün müzik ve ortam sesleri; yapıtta tek biçim MP3 (özgün mp3 aynen, ogg/m4a kaynaklardan dönüştürülmüş; herkese açık paylaşım incelemesi için). Çalma ilk dokunuşla başlar (tarayıcı kuralı). |
| NPC sesleri ve SFX | Tam çalışıyor | Karşılama/veda replikleri (Türkçe), savaş ve arayüz sesleri. |
| İngilizce | Tam çalışıyor | Dil seçimi Ayarlar'da; NPC replikleri yalnız Türkçe çalar (ana oyunla aynı). |
| Kayıt kalıcılığı | Yerel kipte çalışıyor | Kayıt bu tarayıcının yerel deposundadır (yalnız bu izleyici, bu cihaz). Depo yoksa ya da hata verirse oyun yine açılır, kayıt yalnız bu oturumun belleğinde kalır. |
| Kaydı dosya olarak dışa aktarma | Yapıt ortamında desteklenmiyor | Sayfanın başlattığı indirme bu ortamda reddedilir; kurtarma kartı kaydı yalnız panoya kopyalamayı dener. |
| Hesap girişi/kayıt, sunucu seçimi | Yapıt ortamında desteklenmiyor | Yetkili sunucu (sunucu/) yapıta girmez; giriş ekranı sunucu yerine "Yerel kip" gösterir. |
| Gerçek çok oyunculu (başka gerçek oyuncular) | Yapıt ortamında desteklenmiyor | Başka ana makineye ağ isteği bu ortamda engellidir. |
| Gerçek parayla ödeme | Yapıt ortamında desteklenmiyor | Oyunun hiçbir derlemesinde gerçek ödeme yoktur; yapıtta da yok. |
| Cihaz bildirimleri | Yapıt ortamında desteklenmiyor | Gömülü çerçevede Notification API kullanılamaz; Bildirimler penceresi desteklenmediğini gösterir. |
| Çevrimdışı kurulum (servis çalışanı, ana ekrana ekleme) | Yapıt ortamında desteklenmiyor | Servis çalışanı bu ortamda reddedilir; yapıt derlemesi kaydı hiç denemez (sw.js yapıtta yok). |
| Tam ekran | Yerel kipte çalışıyor | Yalnız dokunuş/tıklamayla istenir; izleyici reddederse oyun kısa bir uyarı verir ve pencerede sürer. |
| Mini Dizi | Yapıt ortamında desteklenmiyor | Video dosyaları ana yayında da yok; bu sürümde Mini Dizi kapalıdır (giriş ve rozet gizli, ödül yolu kurallarda da kapalı). |
| Sorun / Teknik Destek | Yerel kipte çalışıyor | Bildirim bu cihazdaki yerel dünyaya yazılır; kimseye ulaşmaz. |

### Pencere notları (yapıtta pencere başlığının altında, TR/EN)

| Pencere (başlık öneki) | Not |
|---|---|
| Sohbet | Yerel kip: mesajın yalnız bu cihazdaki yerel dünyaya yazılır, kimseye gitmez. |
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
| Bildirimler | Yapıt ortamında cihaz bildirimleri desteklenmiyor; oyun içi bildirimler çalışır. |
| Sorun / Teknik Destek | Yerel kip: bildirimin bu cihaza yazılır, kimseye ulaşmaz. |

## 5. Yapıta dahil edilemeyenler

- **sunucu/ (yetkili Node sunucusu, PostgreSQL, hesap/oturum, sunucu-otoriteli savaş)** — Yapıt ortamı yalnız statik dosya sunar; başka ana makineye istek engelli. Yapıta hiçbir sunucu dosyası girmez.
- **sw.js (servis çalışanı)** — Servis çalışanı ortamca reddedilir; yapıt derlemesi dosyayı ve kaydı çıkarır.
- **kaynak.html ve paketlere girmiş ~190 kaynak modül/45 stil (tools/paket/durum.json kaynak_yalniz)** — Ana yayında da yok; yerlerine paketler (js/pk-*, css/pk-*) sunulur.
- **oyun-son/_tasarim/ (tasarım araçları, arşiv)** — Çalışma zamanı kullanmaz; ana yayında da yok.
- **masters/ (özgün ses master'ları)** — Çalışma zamanı yüklemez; oyun yayındaki ses dosyalarını kullanır (yapıtta MP3 olarak).
- **Mini Dizi videoları (video/bolum-*.mp4)** — Depoda yok; Mini Dizi bu sürümde kapalı (kırık vitrin sunulmaz).
- **Gerçek ödeme, cihaz bildirimi, kayıt dosyası indirme, pano okuma** — Yapıt ortamı reddeder (ödeme hiçbir derlemede yok).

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

Ortam: Playwright + Chromium, `tools/yapit/sandbox_sun.mjs` (port 8881). Oyun `<iframe sandbox="allow-scripts allow-same-origin">` içinde,
**alt yoldan** (`/a/b/index.html`), **sorgusuz** (sorgulu istek 404), **servis çalışanı engelli**, yapıt dosyalarına şu CSP başlığıyla:
`default-src 'self' data: blob:; script-src 'self' 'unsafe-inline' blob:; style-src 'self' 'unsafe-inline' data: blob:; img-src/media-src 'self' data: blob:;
font-src 'self' data:; connect-src 'self' data: blob:; frame-src 'none'; worker-src 'self' blob:; object-src 'none'`.
(Görevdeki listeye `style-src 'unsafe-inline'` eklendi: platform belgesi satır içi stillere izin veriyor; olmasa oyunun bütün `style=` öznitelikleri ihlal sayılırdı.)
Ses: Chromium'un varsayılan otomatik oynatma kuralı (yalnız kullanıcı dokunuşundan sonra) — oyun gerçek tıklamayla açıldı.
Depo kapalı varyant (`/kati.html`): sunucu index.html'in başına `localStorage`/`sessionStorage`/`indexedDB` erişimini **fırlatan** betik enjekte eder.

Senaryo (her koşu): açılış → yerel giriş (gerçek tıklama) → karakter oluşturma → başkent → menü turu (Çanta, Diyar haritası/Otağ, Görevler,
Rehber, Sohbet, Ayarlar → "Bu derleme hakkında" gerçek tıklama) → PvE 1-1 (OTO, oyunun hız tercihi 3×, sonuca dek; ilerleme tabanlı bekleme)
→ `dev.level` ile Sv. 15 (yerel kipte açık deneme kaydı işlemi) → Meydan rakip listesi → Meydan savaşı (sonuca dek) → müzik/SFX kanıtı → dil EN + Ayarlar + Meydan notu.

| Halk | Boyut | Kip | Sonuç | Süre | PvE | Meydan | Konsol hatası | CSP ihlali | Başarısız istek | Dış istek | HTTP ≥400 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Elentha (sancak) | 1280×800 | normal | **GEÇTİ** | 196 sn | zafer | sonuçlandı (yenilgi) | 0 | 0 | 0 | 0 | 0 |
| Kragmir (ocak) | 1280×800 | normal | **GEÇTİ** | 186 sn | zafer | sonuçlandı (yenilgi) | 0 | 0 | 0 | 0 | 0 |
| Elentha | 667×375 (dokunmatik, dpr 2) | normal | **GEÇTİ** | 173 sn | zafer | sonuçlandı (yenilgi) | 0 | 0 | 0 | 0 | 0 |
| Kragmir | 667×375 (dokunmatik) | normal | **GEÇTİ** | 122 sn | zafer | zafer (puan 1000→1003) | 0 | 0 | 0 | 0 | 0 |
| Elentha | 390×844 (telefon dik; oyun 90° döner) | normal | **GEÇTİ** | 128 sn | zafer | zafer (1000→1003) | 0 | 0 | 0 | 0 | 0 |
| Kragmir | 390×844 (telefon dik) | normal | **GEÇTİ** | 134 sn | zafer | sonuçlandı (yenilgi) | 0 | 0 | 0 | 0 | 0 |
| Kragmir | 667×375 | **depo kapalı** | **GEÇTİ** | 117 sn | zafer | sonuçlandı (yenilgi) | 0 | 0 | 0 | 0 | 0 |

Ayrıntılar `docs/fable/kanit/yapit/sandbox_<halk>_<boyut>_<kip>.json`, özet `dogrulama_tarayici.json`, statik `dogrulama_statik.json`,
ekran görüntüleri `docs/fable/kanit/yapit/ekran/` (20 JPEG, toplam ~1,3 MB).

Ortak gözlemler (7/7 koşu):
- Sunucu günlüğü: sorgulu istek 0, alt yol dışı (kök-mutlak) istek 0, 404 0. Servis çalışanı kaydı 0.
- Ses: başkentte AudioContext `running`, müzik öğesi gerçekten akıyor (`m01_elentha_baskent` / Kragmir başkent müziği, `currentTime` ilerliyor);
  savaşta sahne `mus.v51.m05_pve_farm` + `amb.battle`, SFX dosyası `audio/v51/sfx.ogg` çözüldü, çalınan sesler ör. `bt.start, swing.sword, hit.sword,
  mob.attack, hero.hit, bt.crit, mob.death, bt.victory`. (Oyun müzik değiştirirken ses akışını bilinçli keser: `ERR_ABORTED` ses istekleri 0–3 adet,
  ana yayın testleriyle aynı kuralla hata sayılmadı.)
- "Bu derleme hakkında": 41 satırlık tablo, üç sınıf, manifest özeti tarayıcıda hesaplandı (`40e3677e… · 458 dosya · 128.8 MiB`).
- EN: `html lang=en`, Ayarlar başlığı "Settings", kimlik satırı "Artifact build · About this build", Meydan notu İngilizce.
- Depo kapalı: `localStorage` durumu `hata` → bellek içi depo (`bellek: true`); oyun açıldı, karakter oluşturuldu, PvE ve Meydan oynandı, kayıt
  bellekte tutuldu (~31 KB), panel "Yerel depo bu ortamda kullanılamıyor…" uyarısını gösterdi.

Ana yayın etkilenmedi: `bash test/calistir.sh` (tarayıcısız) **TÜMÜ GEÇTİ** (sözdizimi, importlar, dosya sınırı 445/511, paket tazeliği, A01/P35/R5
kabul, birim, içerik, EN dizgi taraması, replay V11/V19/V82/V90, sunucu güvenliği, sunucu+PostgreSQL); ana yayın tarayıcı duman turu
(`test/tarayici/duman.js`, yayın kümesi, 880×406) Elentha ve Kragmir: hata 0, başkent + 1-1 zafer.

Bilinen sınırlar (yapılmadı / benzetim ≠ gerçek): gerçek Claude izleyicisinde (claude.ai iframe'i, iOS/Android uygulaması) koşu yapılmadı; benzetim
CSP'si platform belgesinden türetildi, gerçek başlık birebir aynı olmayabilir. Menü turu ekranların açıldığını ve hata olmadığını ölçer, her
sistemin derin oynanışını değil. Canlı Meydan, Sancak/Hisar/Kristal Nöbeti, Dünya Baskını, pazar, klan bu turda ayrıca oynanmadı (durumları kod
incelemesine dayanır; yerel kipte ana yayınla aynı kod yolu).

## 9. Gizli bilgi taraması

`tools/yapit/dogrula.mjs` §6: yapıttaki 90 metin dosyası (html/js/css/json/txt) 14 desenle tarandı: özel anahtar, AWS/GitHub/Slack/OpenAI-Anthropic/
Google anahtarları, JWT, parola/sır/jeton ataması, veritabanı bağlantı dizesi, `DATABASE_URL`, e-posta, kişisel yol (`/home/…`, `/root/`, `/Users/…`,
`C:\Users`), iç ağ adresi (10/8, 192.168/16, 172.16/12), `localhost:port`. **Bulgu 0**, gerekçeli zararsız eşleşme 0. `sunucu/` dosyası 0; `.env`/`.pem`/`.key` 0.
İkili varlıklar (görsel/ses) metin olarak taranmadı. `parti_*.json` mutlak yerel yollar içerir ama yayım listesidir, yapıta girmez.
Yapıtta kalan `/api/*` dizeleri (9) sunucu arka ucunun kodudur, gizli bilgi değildir ve yerel kipte çağrılmaz. Yapıt yalnız sahibine özel başlar.
