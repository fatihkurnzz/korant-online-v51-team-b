// Yapıt (Claude Artifact) derlemesi — TEK VERİ KAYNAĞI. Oyun içi "Bu derleme hakkında" paneli (yapit/ortam.js) ve
// docs/fable/YAPIT_DERLEMESI.md'nin tabloları bu dosyadan üretilir (tools/yapit/uret.mjs). Bir durumu değiştirmek için yalnız burayı düzelt.
// Durum sınıfları (kullanıcı kararı): tam = "Tam çalışıyor" · yerel = "Yerel kipte çalışıyor" · yok = "Artifact ortamında desteklenmiyor".
// Notlar dürüst olmalı: yerel kipteki yapay oyuncular (shared/bots.js) oyunun onaylı yerel kip davranışıdır, "çevrimiçi" diye sunulmaz.

export const SINIF = {
  tam: { tr: 'Tam çalışıyor', en: 'Fully working' },
  yerel: { tr: 'Yerel kipte çalışıyor', en: 'Works in local mode' },
  yok: { tr: 'Yapıt ortamında desteklenmiyor', en: 'Not supported in the Artifact environment' },
};

// [anahtar, durum, TR ad, TR not, EN ad, EN not]
const S = (k, d, ad, not, adEn, notEn) => ({ k, durum: d, ad, not, ad_en: adEn, not_en: notEn });
export const OZELLIKLER = [
  S('halklar', 'tam', 'İki halk (Elentha, Kragmir)', 'İki halkın başkenti, görselleri, müziği ve hikâyesi tam yüklenir.', 'Two peoples (Elentha, Kragmir)', 'Both capitals, art, music and story load in full.'),
  S('karakter', 'tam', 'Karakter oluşturma ve karakterler', 'Dört sınıf, iki cinsiyet, 3 karakter yuvası; karakterler bu tarayıcıda saklanır (bkz. kayıt kalıcılığı).', 'Character creation and characters', 'Four classes, two genders, 3 slots; characters are stored in this browser (see save persistence).'),
  S('sehir', 'tam', 'Şehirler ve iç mekânlar', 'Başkent sahnesi, binalar, iç mekân sahneleri, Diyar haritası.', 'Cities and interiors', 'Capital scene, buildings, interior scenes, realm map.'),
  S('menu', 'tam', 'Menüler', 'Çanta, Karakter, Yetenek, Görev, Rehber, Ansiklopedi, Takvim, Ayarlar, Erişilebilirlik.', 'Menus', 'Bag, Character, Skills, Quests, Guide, Codex, Calendar, Settings, Accessibility.'),
  S('hud', 'tam', 'HUD', 'Kaynaklar, enerji, hızlı erişim, sohbet şeridi (şeritteki adlar yapay oyunculardır).', 'HUD', 'Resources, energy, shortcuts, chat strip (names in the strip are AI players).'),
  S('gorev', 'tam', 'Görevler ve hikâye (Destan)', 'Ana görev zinciri, günlük/haftalık görevler, Destan bölümleri, NPC diyalogları; kurallar sunuculu oyunla aynı kod (shared/).', 'Quests and story (Saga)', 'Main quest chain, daily/weekly quests, Saga chapters, NPC dialogue; same rule code as the server game (shared/).'),
  S('pve_asama', 'tam', 'PvE: bölge aşamaları ve Boss\'lar (Kapı)', '4 bölge × 25 aşama, tur kademeleri, günlük Boss\'lar.', 'PvE: zone stages and bosses (Gate)', '4 zones × 25 stages, tiers, daily bosses.'),
  S('pve_avci', 'tam', 'PvE: Avcı Seferi', 'Dalgalı zindan, günlük hak.', 'PvE: Hunter Expedition', 'Wave dungeon, daily tries.'),
  S('pve_ocak', 'tam', 'PvE: Yeraltı Ocağı', 'Katlı aylık tırmanış.', 'PvE: Underground Forge', 'Monthly floor climb.'),
  S('pve_kule', 'tam', 'PvE: Kül Kulesi', 'Katlı tırmanış.', 'PvE: Ash Tower', 'Floor climb.'),
  S('pve_yarik', 'tam', 'PvE: Gök Yarığı', 'Yalnız cumartesi/pazar (cihaz saati); günlük hak.', 'PvE: Sky Rift', 'Weekends only (device clock); daily tries.'),
  S('pve_muhur', 'tam', 'PvE: Mühürlü Oda', 'Mühür Taşı ile giriş.', 'PvE: Sealed Chamber', 'Entry with Seal Stones.'),
  S('pve_akin', 'tam', 'PvE: Akın', '4 saatte bir açılan dalga kipi (cihaz saatiyle).', 'PvE: Raid waves (Akın)', 'Wave mode opening every 4 hours (device clock).'),
  S('pve_diger', 'tam', 'PvE: Maden, Balık Tutma, Usta Sınavı', 'Tek oyunculu yan kipler.', 'PvE: Mine, Fishing, Master Trial', 'Single-player side modes.'),
  S('baskin', 'yerel', 'Dünya Baskını ve Oba Avı', 'Oynanır; ortak hasar havuzuna yalnız bu cihazdaki oyuncu ve yapay oyuncular yazar, başka gerçek oyuncu yoktur.', 'World Raid and Camp Hunt', 'Playable; only you and the AI players on this device add to the shared damage pool, no other real players.'),
  S('meydan', 'yerel', 'Meydan (PvP)', 'Savaş motoru aynı; rakipler oyunun yapay oyuncularıdır (gerçek oyuncu değil). Puan ve sezon bu cihazdaki yerel dünyadadır.', 'Arena (PvP)', 'Same battle engine; opponents are the game\'s AI players (not real people). Rating and season live in this device\'s local world.'),
  S('canli_meydan', 'yerel', 'Canlı Meydan', 'Sunucuda saatli canlı eşleşmedir; yerel kipte saat penceresi beklenmez ve rakip yapay oyuncudur, yani "canlı" değildir.', 'Live Arena', 'On the server it is timed live matchmaking; in local mode there is no time window and the opponent is an AI player, so it is not "live".'),
  S('ortak_oda', 'yerel', 'Sancak Savaşı, Anıt, Hisar Kuşatması, Kristal Nöbeti (ortak oda)', 'Müttefik ve rakipler yapay oyunculardır; ortak oda/çok oyunculu eşleşme yoktur.', 'Banner War, Monument, Fortress Siege, Crystal Watch (shared room)', 'Allies and enemies are AI players; there is no shared room or multiplayer matchmaking.'),
  S('pazar', 'yerel', 'Pazar, Karaborsa, yapay pazar, Tüccar', 'Alım/satım yerel kurallarla çalışır; ilanlar yapay pazarın ve bu cihazın ilanlarıdır, başka oyuncuya ulaşmaz.', 'Market, Black Market, AI market, Merchant', 'Trading works with local rules; listings come from the AI market and this device, they reach no other player.'),
  S('klan', 'yerel', 'Klan ve Klan Karargâhı', 'Kurma/katılma, bağış, karargâh yerel dünyada; üyeler yapay oyunculardır.', 'Clan and Clan HQ', 'Founding/joining, donations, HQ in the local world; members are AI players.'),
  S('sohbet', 'yerel', 'Sohbet', 'Yazdığın mesaj kimseye gönderilmez; kanallarda görünen adlar ve yanıtlar yapay oyunculardır.', 'Chat', 'Your messages are sent to nobody; names and replies in channels are AI players.'),
  S('arkadas', 'yerel', 'Arkadaşlar', 'Arkadaş listesi ve istekler yapay oyuncularladır; "çevrimiçi" işareti gerçek bir kişiyi göstermez.', 'Friends', 'Friend list and requests involve AI players; the "online" marker does not indicate a real person.'),
  S('posta', 'yerel', 'Posta', 'Oyun içi posta ve ödül mektupları yerel dünyada; gerçek kişilere gönderilmez.', 'Mail', 'In-game mail and reward letters in the local world; nothing is sent to real people.'),
  S('siralama', 'yerel', 'Sıralama ve Şan Divanı', 'Bu cihazdaki yerel dünyanın sıralamasıdır (sen ve yapay oyuncular).', 'Rankings and Hall of Glory', 'Rankings of this device\'s local world (you and AI players).'),
  S('premium', 'yerel', 'Premium ve Yakut', 'Yakutla alınan kademeler ve ödüller yerel kipte çalışır; gerçek parayla satın alma yoktur ("Yakında").', 'Premium and Rubies', 'Ruby-priced tiers and rewards work in local mode; there is no real-money purchase ("Coming soon").'),
  S('ors', 'tam', 'Örs (artı basma, parçalama)', 'Kurallar ve animasyon tam.', 'Anvil (upgrading, salvage)', 'Rules and animation in full.'),
  S('animasyon', 'tam', 'Animasyonlar', 'Savaş birimleri, yaratıklar, sahne katmanları (özgün dosyalar, yeniden kodlama yok).', 'Animations', 'Battle units, creatures, scene layers (original files, no re-encoding).'),
  S('efekt', 'tam', 'Efektler', 'Savaş efektleri, parçacıklar, ışık.', 'Effects', 'Battle effects, particles, lighting.'),
  S('muzik', 'tam', 'Müzikler', 'Bütün müzik ve ortam sesleri; yapıtta tek biçim MP3 (özgün mp3 aynen, ogg/m4a kaynaklardan dönüştürülmüş; herkese açık paylaşım incelemesi için). Çalma ilk dokunuşla başlar (tarayıcı kuralı).', 'Music', 'All music and ambience; single MP3 format in the build (original mp3 as-is, ogg/m4a sources converted, for public-share review). Playback starts on first tap (browser rule).'),
  S('npc_ses', 'tam', 'NPC sesleri ve SFX', 'Karşılama/veda replikleri (Türkçe), savaş ve arayüz sesleri.', 'NPC voices and SFX', 'Greeting/farewell lines (Turkish), battle and UI sounds.'),
  S('ingilizce', 'tam', 'İngilizce', 'Dil seçimi Ayarlar\'da; NPC replikleri yalnız Türkçe çalar (ana oyunla aynı).', 'English', 'Language in Settings; NPC voice lines play only in Turkish (same as the main game).'),
  S('kayit', 'yerel', 'Kayıt kalıcılığı', 'Kayıt bu tarayıcının yerel deposundadır (yalnız bu izleyici, bu cihaz). Depo yoksa ya da hata verirse oyun yine açılır, kayıt yalnız bu oturumun belleğinde kalır.', 'Save persistence', 'Saves live in this browser\'s local storage (this viewer, this device only). If storage is missing or throws, the game still runs and the save stays in this session\'s memory only.'),
  S('kayit_aktar', 'yok', 'Kaydı dosya olarak dışa aktarma', 'Sayfanın başlattığı indirme bu ortamda reddedilir; kurtarma kartı kaydı yalnız panoya kopyalamayı dener.', 'Exporting the save as a file', 'Page-initiated downloads are refused here; the recovery card only tries to copy the save to the clipboard.'),
  S('hesap', 'yok', 'Hesap girişi/kayıt, sunucu seçimi', 'Yetkili sunucu (sunucu/) yapıta girmez; giriş ekranı sunucu yerine "Yerel kip" gösterir.', 'Account login/registration, server selection', 'The authoritative server (sunucu/) is not part of the artifact; the start screen shows "Local mode" instead of a server.'),
  S('cok_oyunculu', 'yok', 'Gerçek çok oyunculu (başka gerçek oyuncular)', 'Başka ana makineye ağ isteği bu ortamda engellidir.', 'Real multiplayer (other real players)', 'Network requests to other hosts are blocked here.'),
  S('odeme', 'yok', 'Gerçek parayla ödeme', 'Oyunun hiçbir derlemesinde gerçek ödeme yoktur; yapıtta da yok.', 'Real-money payment', 'No build of the game has real payment; neither does the artifact.'),
  S('bildirim', 'yok', 'Cihaz bildirimleri', 'Gömülü çerçevede Notification API kullanılamaz; Bildirimler penceresi desteklenmediğini gösterir.', 'Device notifications', 'The Notification API is unavailable in the embedded frame; the Notifications window says so.'),
  S('cevrimdisi', 'yok', 'Çevrimdışı kurulum (servis çalışanı, ana ekrana ekleme)', 'Servis çalışanı bu ortamda reddedilir; yapıt derlemesi kaydı hiç denemez (sw.js yapıtta yok).', 'Offline install (service worker, add to home screen)', 'Service workers are refused here; the artifact build never registers one (sw.js not included).'),
  S('tam_ekran', 'yerel', 'Tam ekran', 'Yalnız dokunuş/tıklamayla istenir; izleyici reddederse oyun kısa bir uyarı verir ve pencerede sürer.', 'Fullscreen', 'Only requested from a tap/click; if the viewer refuses, the game shows a short notice and continues in the frame.'),
  S('minidizi', 'yok', 'Mini Dizi', 'Video dosyaları ana yayında da yok; bu sürümde Mini Dizi kapalıdır (giriş ve rozet gizli, ödül yolu kurallarda da kapalı).', 'Mini Series', 'Video files are absent from the main publication too; Mini Series is closed in this version (entry and badge hidden, reward path closed in the rules as well).'),
  S('destek', 'yerel', 'Sorun / Teknik Destek', 'Bildirim bu cihazdaki yerel dünyaya yazılır; kimseye ulaşmaz.', 'Report / Support', 'Reports are written to this device\'s local world; they reach nobody.'),
];

// Pencere başlığına göre (düz başlık, tam ya da önek eşleşmesi) pencerenin üstünde gösterilen yerel kip notu. Oyun içi panelle aynı veri.
export const PENCERE_NOTLARI = [
  { b: ['Sohbet'], tr: 'Yerel kip: mesajın yalnız bu cihazdaki yerel dünyaya yazılır, kimseye gitmez.', en: 'Local mode: your message is written only to this device\'s local world; it goes to nobody.' },
  { b: ['Arkadaşlar'], tr: 'Yerel kip: arkadaşlar ve "çevrimiçi" işaretleri yapay oyunculardır, gerçek kişi değil.', en: 'Local mode: friends and "online" markers are AI players, not real people.' },
  { b: ['Sıralama', 'Şan Divanı'], tr: 'Yerel kip: bu cihazdaki yerel dünyanın sıralaması (sen ve yapay oyuncular).', en: 'Local mode: rankings of this device\'s local world (you and AI players).' },
  { b: ['Canlı Meydan'], tr: 'Yerel kip: rakip yapay oyuncudur; bu savaş canlı eşleşme değildir.', en: 'Local mode: the opponent is an AI player; this is not live matchmaking.' },
  { b: ['Meydan'], tr: 'Yerel kip: Meydan rakipleri yapay oyunculardır; puan bu cihazda tutulur.', en: 'Local mode: Arena opponents are AI players; rating is kept on this device.' },
  { b: ['Klan'], tr: 'Yerel kip: klan üyeleri yapay oyunculardır.', en: 'Local mode: clan members are AI players.' },
  { b: ['Otağ'], tr: 'Yerel kip: Başbuğ seçimi, ırk hazinesi ve bölge hâkimiyeti bu cihazdaki yerel dünyada yapay oyuncularla işler.', en: 'Local mode: chieftain elections, race treasury and territory control run in this device\'s local world with AI players.' },
  { b: ['Sancak Savaşı', 'Hisar', 'Kristal Nöbeti', 'Taş Yemini'], tr: 'Yerel kip: müttefik ve rakipler yapay oyunculardır; ortak oda yoktur.', en: 'Local mode: allies and enemies are AI players; there is no shared room.' },
  { b: ['Oba Avı', 'Dünya Baskını'], tr: 'Yerel kip: ortak havuza yalnız sen ve yapay oyuncular yazarsınız.', en: 'Local mode: only you and AI players add to the shared pool.' },
  { b: ['Pazar', 'Karaborsa'], tr: 'Yerel kip: ilanlar yapay pazarın ve bu cihazındır; başka oyuncuya ulaşmaz.', en: 'Local mode: listings belong to the AI market and this device; they reach no other player.' },
  { b: ['Posta'], tr: 'Yerel kip: posta bu cihazdaki yerel dünyadadır; gerçek kişilere gitmez.', en: 'Local mode: mail lives in this device\'s local world; it goes to no real person.' },
  { b: ['Premium', 'Yakut Al', 'Kervan'], tr: 'Yapıt derlemesi: gerçek parayla satın alma yoktur; yakutla alınanlar yerel kipte çalışır.', en: 'Artifact build: no real-money purchase; ruby purchases work in local mode.' },
  { b: ['Bildirimler'], tr: 'Yapıt ortamında cihaz bildirimleri desteklenmiyor; oyun içi bildirimler çalışır.', en: 'Device notifications are not supported in the Artifact environment; in-game notifications work.' },
  { b: ['Sorun / Teknik Destek'], tr: 'Yerel kip: bildirimin bu cihaza yazılır, kimseye ulaşmaz.', en: 'Local mode: your report is stored on this device and reaches nobody.' },
];

// Yapıta girmeyen ya da çalışmayan varlık/özellik/sistemler (açık liste)
export const HARIC = [
  { ne: 'sunucu/ (yetkili Node sunucusu, PostgreSQL, hesap/oturum, sunucu-otoriteli savaş)', neden: 'Yapıt ortamı yalnız statik dosya sunar; başka ana makineye istek engelli. Yapıta hiçbir sunucu dosyası girmez.', en: 'Artifact serves static files only; requests to other hosts are blocked. No server file is included.' },
  { ne: 'sw.js (servis çalışanı)', neden: 'Servis çalışanı ortamca reddedilir; yapıt derlemesi dosyayı ve kaydı çıkarır.', en: 'Service workers are refused; the artifact build removes the file and the registration.' },
  { ne: 'kaynak.html ve paketlere girmiş ~190 kaynak modül/45 stil (tools/paket/durum.json kaynak_yalniz)', neden: 'Ana yayında da yok; yerlerine paketler (js/pk-*, css/pk-*) sunulur.', en: 'Not in the main publication either; bundles (js/pk-*, css/pk-*) are served instead.' },
  { ne: 'oyun-son/_tasarim/ (tasarım araçları, arşiv)', neden: 'Çalışma zamanı kullanmaz; ana yayında da yok.', en: 'Unused at runtime; not in the main publication either.' },
  { ne: 'masters/ (özgün ses master\'ları)', neden: 'Çalışma zamanı yüklemez; oyun yayındaki ses dosyalarını kullanır (yapıtta MP3 olarak).', en: 'Not loaded at runtime; the game uses the published audio files (as MP3 in the build).' },
  { ne: 'Mini Dizi videoları (video/bolum-*.mp4)', neden: 'Depoda yok; Mini Dizi bu sürümde kapalı (kırık vitrin sunulmaz).', en: 'Not in the repository; Mini Series is closed in this version (no broken showcase).' },
  { ne: 'Gerçek ödeme, cihaz bildirimi, kayıt dosyası indirme, pano okuma', neden: 'Yapıt ortamı reddeder (ödeme hiçbir derlemede yok).', en: 'Refused by the Artifact environment (payment exists in no build).' },
];

// Artifact ile tam sunuculu oyun arasındaki teknik farklar (nihai ZIP'e de girer)
export const FARKLAR = [
  'Kurallar: sunuculu oyunda shared/ kuralları yetkili sunucuda (sunucu/sunucu.mjs) çalışır ve istemci yalnız işlem gönderir; yapıtta aynı shared/ kodu tarayıcıda çalışır (api.js yerel arka uç, window.DD_LOCAL = true). Sonuçlar aynı koddan gelir ama sunucu doğrulaması (hile koruması, kör tohum nonce\'u sunucudan) yoktur; nonce tarayıcıda üretilir.',
  'Savaş: sunucu-otoriteli savaş (DD_KOR, battle.act hamle kaydı) yerine yerel kipte aynı motor (ENGINE_V) ve aynı hamle kaydı yolu tarayıcıda koşar.',
  'Dünya: sunucuda tek ortak dünya ve gerçek oyuncular; yapıtta her izleyicinin tarayıcısında ayrı bir yerel dünya ve yapay oyuncular (shared/bots.js, ctx.bots = true).',
  'Hesap: sunucuda kullanıcı adı/şifre, jeton, çoklu cihaz, oturum devri; yapıtta tek yerel hesap (\'local\'), en çok 3 karakter, yalnız bu tarayıcı.',
  'Kalıcılık: sunucuda dosya deposu ya da PostgreSQL; yapıtta localStorage (dd_local_world_v2 + yedek). Depo yoksa ya da hata verirse güvenli sarmalayıcı bellek içi depoya geçer ve kayıt oturumla biter.',
  'Saat: sunucu saati yerine cihaz saati (günlük/haftalık sıfırlamalar, Akın, hafta sonu kipleri cihaz saatine göre).',
  'Geliştirici kipi: yerel kipte dev.* işlemleri açıktır ve test paneli görünür (24 Kas kullanıcı kararı; web derlemesiyle aynı). Sunucuda reddedilir.',
  'Ağ: yapıt hiçbir dış ana makineye istek atmaz; bütün varlıklar yapıtın kendi dosyalarıdır (göreli yollar, alt yoldan sunulabilir).',
  'Önbellek/çevrimdışı: servis çalışanı yok; tarayıcının normal HTTP önbelleği geçerlidir. Paket adlarındaki içerik karması korunur, kaynak URL\'lerindeki ?v= sürüm sorgusu yapıt derlemesinde atılır (dosya adı zaten karmalı ya da sürüm yapıt sürümüyle değişir).',
  'İçe aktarma haritası: ana yayındaki data: URL köprü modülleri (11 adet) yapıtta js/yk/ altında gerçek dosyalardır (script-src data: izni gerektirmesin diye); içerikleri aynı.',
  'Bildirim, tam ekran, pano, indirme: izleyicinin kum havuzu kurallarına tabidir (yukarıdaki tablo).',
  'URL: yapıt query string almaz; oyunun ?gfx=, ?lang=, ?dev= gibi isteğe bağlı geliştirici anahtarları yapıtta kullanılamaz, varsayılanlar ve Ayarlar\'daki karşılıkları (localStorage dd_*) geçerlidir.',
];

export const FARKLAR_EN = [
  'Rules: in the server game the shared/ rules run on the authoritative server and the client only sends actions; in the artifact the same shared/ code runs in the browser (local backend, window.DD_LOCAL = true). Results come from the same code but without server validation (anti-cheat); the battle nonce is generated in the browser.',
  'Battles: instead of server-authoritative battles (DD_KOR, battle.act move log) the same engine (ENGINE_V) and move-log path run locally.',
  'World: the server has one shared world with real players; the artifact gives each viewer a separate local world with AI players (shared/bots.js).',
  'Account: server = username/password, token, multiple devices; artifact = one local account, up to 3 characters, this browser only.',
  'Persistence: server = file store or PostgreSQL; artifact = localStorage (with backup). If storage is missing or throws, a safe wrapper switches to in-memory storage and the save ends with the session.',
  'Clock: device clock instead of server clock (daily/weekly resets, timed modes).',
  'Developer mode: dev.* actions and the test panel are available in local mode (same as the web build); the server refuses them.',
  'Network: the artifact makes no request to any other host; every asset is the artifact\'s own file (relative paths, works from a sub-path).',
  'Cache/offline: no service worker; normal HTTP caching. ?v= version queries on resource URLs are removed in the artifact build.',
  'Import map: the main publication\'s data: URL bridge modules are real files under js/yk/ in the artifact (no script-src data: needed); same content.',
  'Notifications, fullscreen, clipboard, downloads follow the viewer sandbox rules (table above).',
  'URL: the artifact receives no query string; optional developer switches (?gfx=, ?lang=, ?dev= …) are unavailable, defaults and Settings apply.',
];

// Uyumluluk denetimi (kaynakta Artifact kurallarına takılan her şey) — belgeye girer
export const DENETIM = [
  { konu: 'Mutlak kök yolları', bulgu: 'Yayın kümesinde yalnız sunucu arka ucunun /api/* çağrıları (js/api.js remote; pk-oyun içinde 8 dize). Varlık yollarının tümü göreli.', yapit: 'Yerel kipte /api çağrılmaz (backend = local; logout/şifre düğmeleri LOCAL\'de çizilmez). Çalışır.' },
  { konu: 'Query string bağımlılıkları', bulgu: '~30 isteğe bağlı geliştirici anahtarı (?local, ?dev, ?gfx, ?hd, ?lang, ?sehir, ?b2d, ?tut, ?pay, ?store …). Hiçbiri zorunlu değil; yokken varsayılan davranış. Yerel kip window.DD_LOCAL = true ile açık (index.html).', yapit: 'Derleme zamanı sabiti: DD_LOCAL = true index.html\'de; query yokken varsayılanlar. Çalışır.' },
  { konu: 'Kaynak URL\'lerinde ?v= sürüm sorgusu', bulgu: 'index.html (33), pk-oyun (212), pk-giris (1): paket dışı veri modülleri ve görseller ?v=<karma> ile istenir.', yapit: 'uret.mjs bütün ?v=<10 onaltılı> eklerini atar (sunucu sorguyu yok saymasa bile çalışsın). Doğrulama sunucusu sorgulu isteği 404 yapar.' },
  { konu: 'data: URL modülleri (import haritası)', bulgu: 'index.html import haritasında 11 köprü modül data:text/javascript (paketten yeniden dışa aktarma).', yapit: 'script-src data: izni olmayabilir: js/yk/<ad>.js gerçek dosyalarına çevrilir (içerik aynı).' },
  { konu: 'Servis çalışanı', bulgu: 'index.html satır içi kayıt (yalnız üst pencere + https/localhost), sw.js; ui-kalicilik.js getRegistration/showNotification (try içinde).', yapit: 'Kayıt bloğu ve sw.js yapıttan çıkarılır. ui-kalicilik çerçevede zaten bildirim kullanmaz.' },
  { konu: 'alert / confirm / prompt / window.print', bulgu: 'Yok (oyun kendi diyaloglarını çizer: confirmBox, showModal).', yapit: 'Çalışır.' },
  { konu: 'window.open', bulgu: 'Yok. Ödeme yönlendirmesi location.href = o.url yalnız sunucu kipinde (LOCAL\'de return).', yapit: 'Çalışır (yerel kipte ödeme yok).' },
  { konu: 'İndirme', bulgu: 'ui-kayit.js kurtarma kartı "Kaydı dışa aktar": <a download> + pano. İndirme sessizce reddedilir → "indirildi" yanlış olurdu.', yapit: 'Bayraklı değişiklik: yapıtta indirme denenmez, yalnız pano; sonuç dürüstçe yazılır. "Artifact ortamında desteklenmiyor".' },
  { konu: 'Pano', bulgu: 'Yazma: ui-ayarlar (kimlik kopyala), ui-kayit, ui-denetci (geliştirici). Hepsi tıklamadan ve try/catch ya da .catch ile. Okuma yok.', yapit: 'Çalışır ya da reddedilirse oyun "Kopyalanamadı" der.' },
  { konu: 'Tam ekran', bulgu: 'ui-hub ACT.fullscreen (tıklama, ret → toast), orient.js ilk dokunuşta sessiz deneme (try).', yapit: 'Yerel karşılığıyla çalışır (izin verilirse tam ekran, yoksa uyarı).' },
  { konu: 'Dış ana makine istekleri (font, analiz, CDN)', bulgu: 'Yok. Dizgilerde yalnız SVG xmlns (w3.org), lisans yorumları (fflate, CC BY 3.0) geçer; istek değildir. Fontlar fonts/ altında.', yapit: 'Çalışır; doğrulama dış isteği 0 ölçer.' },
  { konu: 'localStorage/sessionStorage', bulgu: 'Kaynak modüllerde 54 localStorage erişimi; 53\'ü try/catch içinde (api.js ls sarmalayıcısı, modül düzeyi try blokları). Korumasız: js/ui-acilis.js:46 (showStart, son sunucu seçimini okur) — depo fırlatırsa açılış ekranı "Yükleme hatası" verirdi. sessionStorage ve IndexedDB kullanılmıyor.', yapit: 'yapit/ortam.js oyundan önce yüklenir: depo yoksa/fırlatıyorsa window.localStorage ve sessionStorage bellek içi Storage ile değiştirilir → korumasız erişim de hata vermez (depo kapalı benzetimiyle doğrulandı). Kayıt o oturumda bellekte kalır, panel bunu gösterir. Ana yayın davranışı değiştirilmedi (öneri: ui-acilis.js:46\'yı ana kaynakta da try içine almak).' },
  { konu: 'history.pushState / replaceState', bulgu: 'ui-core.js geri tuşu için pushState (yalnız window.top === window); ui-odeme.js ?pay= temizliği (try, sunucu kipi).', yapit: 'Çerçevede pushState hiç çağrılmaz; çalışır.' },
  { konu: 'document.cookie', bulgu: 'Yok.', yapit: '—' },
  { konu: 'Üst pencere erişimi (window.top/parent)', bulgu: 'Yalnız window.top === window karşılaştırması (try içinde): SW, pushState, bildirim için çerçeve algılama. postMessage yok.', yapit: 'Çalışır (çerçeve algılanır).' },
  { konu: 'Notification API', bulgu: 'ui-kalicilik.js (FRAMED ise supported() = false), ui-ses.js izin isteği.', yapit: 'Artifact ortamında desteklenmiyor; pencere notu.' },
  { konu: 'Worker', bulgu: 'pk-oyun içinde fflate kitaplığının data: URL Worker\'ı (yalnız eşzamansız sıkıştırma çağrılırsa); oyun kullanmıyor.', yapit: 'Çağrılmaz; doğrulamada CSP ihlali 0.' },
  { konu: 'IndexedDB, WebSocket, EventSource, WebRTC, kamera/mikrofon/konum', bulgu: 'Yok.', yapit: '—' },
  { konu: 'location.reload / caches', bulgu: 'Kurtarma ve "Tekrar yükle" düğmeleri; caches try içinde.', yapit: 'Çalışır (yeniden yükleme yapıtın kendi sayfasını açar).' },
  { konu: 'Ses çalma', bulgu: 'AudioContext ilk kullanıcı dokunuşunda açılır (unlock).', yapit: 'Çalışır; tarayıcı kuralı gereği müzik ilk dokunuştan sonra başlar.' },
];
