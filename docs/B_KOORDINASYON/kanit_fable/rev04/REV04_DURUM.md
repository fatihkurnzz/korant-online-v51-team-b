# REV04 bütünleşik entegrasyon — geliştirici durum kaydı (12.12.2026)

Bu belge geliştirici kaydıdır; bağımsız kabul değildir. `independent_acceptance` ve `p8_ready` **false** kalır. P7/P8 başlatılmadı.

## 1. Bağlanan REV04 içeriği (paket katmanı `oyun-son/img/r4/*.bin`, dizin `js/rev04-dizin.js`, manifest `tools/rev04/manifest.json`)

| Paket | İçerik | Kanon / kanıt |
|---|---|---|
| `esya` | 315 ekipman ve takı ikonu | `tools/rev04/kanon/esya.json` |
| `yetenek` | 192 yetenek ikonu (103'ü semantik çapraz eşleme) | `kanon/yetenek.json` |
| `kahraman` | 12 kahraman tam boy + büst, 20 yüz; savaş içi birim de aynı parça | `KARAKTER_ENTEGRASYON.md`, `KAHRAMAN_SAVAS.md` |
| `kisi` | 5 NPC, 6 yoldaş, 6 uzmanlık rozeti | `KARAKTER_ENTEGRASYON.md` |
| `yaratik1..4` | 146 yaratık (24 boss), portreleri | `YARATIK_ENTEGRASYON.md` |
| `vfx` | 20 savaş efekti | `YARATIK_ENTEGRASYON.md` |
| `simge` | akçe, yakut, şan, enerji, Örs tozu, külçe, 3 element taşı, 2 iksir, Tav Közü; koru-ocak sahnesi | `kanon/simge.json`, `kanon/sahne.json` |

Etkileşim noktaları: Yemin Pazarı 6, Klan Obası 8 (`ETKILESIM_NOKTALARI.md`). Hiçbir ACT silinmedi.

## 2. İzinli eski grafik listesi (REV04 açıkken bilerek eski kalanlar)

| Alan | Eski kalan | Neden |
|---|---|---|
| Sahneler | korunan 42 sahne, Diyar Haritası, hub haritaları | bağlayıcı koruma; teslimdeki adaylar korunanla çelişiyor ya da uyumsuz (`tools/rev04/esleme/E_NOTLAR.md`) |
| Ana HUD | onaylı HUD (`v51-hud11`) ve sayaç simgeleri | 00_BASLA §0 istisnası |
| Pencere kiti | V13–V16 kabuk, P24 kiti | teslimde halk ayrımlı kullanılabilir kit yok (F10 tek nötr çerçeve; sekme, kapat, kart çerçevesi yok) |
| Kahraman | 4 Savaşçı (her yerde) | yeni çizimler çift elli silahlı (kılıç+kalkan kararı); iki kadın çizimde alfa bozuk |
| NPC | Edran, Volgar, Lira, Thrak, Maelis, Corin, Bran, Nessa; 8 yeni rol figürü | kimlik uyuşmuyor / yuva yok |
| Rozet | `boran`, `alaz` | `boran` çizimi yanlış elementte; Büyücü çifti tutarlı kalsın diye `alaz` da eski |
| Ekipman | 9 Savaşçı zırh parçası; seçki dışı 378 kimlik; W041/W042/W046 | `esleme/esya_eski_kalan.json`; W04x için hiçbir kökte yeni çizim yok |
| Yetenek | 11 kimlik | `esleme/yetenek_eski_kalan.json` (anlamca uygun yeni ikon yok) |
| Simge | durum simgeleri, bileği taşları, sandık, nal, etkinlik madalyonları | `esleme/simge_eski_kalan.json` |
| Savaş | öğretici "Kül Kurdu" özel paketi; Meydan'da rakip HUD portresi | bilerek / henüz bağlanmadı |

## 3. Geri alma ve hata kapanışı

- Bayraklar: `?r4=0` / `dd_r4='0'` (tamamı), `?r4_<kategori>=0` / `dd_r4_<kategori>='0'`. Kayıtlara dokunulmaz.
- Paket boyu, SHA-256, aralık ve WebP imzası doğrulanır; uyuşmazlıkta REV04 oturumda tümüyle geri alınır.
- Olumsuz testler: `test/tarayici/rev04_negatif.js` 13/13 geçti (`OLUMSUZ_TEST.json`): eksik paket, bozuk bayt, kısa/bayat paket, boş gövde, geçersiz aralık, WebP olmayan parça, bayat dizin özeti, iki tam geri alma bayrağı, iki kategori bayrağı, oturum içi geri alma.

## 4. Üç gösterge (00_BASLA §5) — dürüst durum

| Gösterge | Durum | Açıklama |
|---|---|---|
| REV04 alanı ≥ %90 | **KARŞILANMADI (ölçüldü)** | `KAPSAMA_OLCUM.json`: iki halk, 55 ekran, 880×406 + 667×375; ortalama %1,6–1,7, en yüksek %34; eşik üstü ekran yok. Teslimde kullanılabilir pencere kiti/sahne olmadığından alanın çoğu §2'deki izinli katmanlarda. Hub ekranları tuval üzerinde çizildiği için sınıflanamadı. |
| Her ekran ≥ 90/100 | **BLOCKED** | puanlama bağımsız denetimin işidir; geliştirici kendi kendine puan vermez |
| Ana ekran/HUD SSIM ≥ 0,90 | **ÖLÇÜLDÜ (geliştirici ölçümü)** | `HUD_SSIM.json` (`tools/hud11/tur.sh`, paketli sayfa, 667×375@2x, demo durumu, referans 2737/2739): tam ekran Elentha 0,9319, Kragmir 0,9315. Bölgelerden `top_left_player` 0,855 / 0,877 ile 0,90 altında (REV04 öncesi 10.12 ölçümünde de aynı düzeydeydi); diğer altı bölge ≥ 0,90. Bağımsız kabul değildir. |

## 5. Yapılmayan / görülmeyen (özet; ayrıntı ilgili kanıt belgelerinde)

- Gerçek dağıtımda B4 ölçümü; fiziksel cihaz.
- EN dilinde ve 412×915'te yeni ekranların gözle denetimi.
- Klan Obası alt menülerinin açılıp denenmesi (8 nokta 667×375 Elentha'da görüldü); kilitli Pazar; öğreticide Bran adımı.
- Nöbet/zindan/dünya bossu akışlarında yeni yaratık; Taş Yemini'nde yeni kahraman.
- 20 VFX'in 14'ü bağlı ama tek tek çekimle doğrulanmadı.
- F10 V4 dinamik barlar bağlanmadı (savaş barları mevcut CSS ile çalışıyor).
- Tam set önizleme görselleri için kullanım noktası yok; beş yuvaya basılmadı.
- İlk Alım Paketi: satışta ve arayüzde yok; `shared/pay.js` içindeki `retired` kayıtları ve `s:<silah>` eşyaları eski sipariş iadesi ve eski kayıtlar için durur.

## 6. Teslim edilen sanatta gerçek sapmalar (olduğu gibi girdi)

- 50 Savaşçı zırh parçası Şifacı parçalarının kopyası; bazı silah/çizme/miğferlerde düzeltilmemiş opak beyaz boşluk.
- Yaratık: nightmare, dark_mare, shade_mare tür kayması; Mareşal Marven ve Adsız kimlik kayması; bazılarında açık beyaz duman artığı.
- Kahraman: `sancak.priest.m` ayak altında gri leke; büyücülerde asa alevi baş üstüne taşıyor; yeni figürler cepheden duruyor (tek duruş).
