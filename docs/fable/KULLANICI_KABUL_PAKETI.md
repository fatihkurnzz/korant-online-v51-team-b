# Kullanıcı kabul paketi (kişisel onay için) — `kullanici_kabul/`

Dal `f3/i_paket`, çalışma ağacı `wt3/i_paket`. Oyun kodu ve verisi (`oyun-son/`, `sunucu/`) **değiştirilmedi**; paket oyunun
dosyalarını yalnız okur. Yeni dosyalar: `kullanici_kabul/` (paket), `tools/kabul/` (üretici betikler), bu belge.

## Nasıl açılır
- **Giriş dosyası:** `kullanici_kabul/inceleme.html` (yanında `galeri.html`, `gorsel/`, `ses/`, `video/`, `veri/`, `yazi/`).
  İnternet gerekmez (harici CDN/ağ yok); `file://` ile çift tıklayıp açılır. Veri `veri/*.js` içinde `window.KABUL_VERI = {...}`
  biçimindedir ve `<script src>` ile yüklenir (Chromium `file://` altında `fetch` ile JSON okumayı engellediği için).
- **Telefonda:** ZIP'i bir klasöre çıkarıp `inceleme.html`'i tarayıcıyla açın (Android: Dosyalar → Chrome). iPhone'da Dosyalar
  uygulaması HTML'i klasörüyle birlikte açamayabilir: bilgisayarda klasörde `python3 -m http.server 8000` çalıştırıp telefondan
  aynı Wi-Fi'de `http://<bilgisayarın-IP'si>:8000/inceleme.html` açın. Bu talimat sayfanın içinde de var ("Bu paketi telefonda açmak").
- **Kararlar:** her maddede *Onay / Düzeltme iste / Not* (+ varsa seçenekler ve açıklama). Tarayıcıda `localStorage`'da tutulur
  (try/catch; izin yoksa yalnız bellekte ve sayfada uyarı çıkar). Ana sayfanın sonunda **"Kararlarımı kopyala / indir / göster"**
  bütün sayfaların (galeri notları dahil) seçimlerini tek metne döker (`korant_kabul_kararlarim_<tarih>.txt`).

## İçerik dökümü (ana sayfa, öncelik sırasıyla)
| # | Bölüm | Kaynak | Not |
|---|---|---|---|
| ✦ | Durum: **TEKNİK KABUL** / **KİŞİSEL KULLANICI KABULÜ** / **YAYIN ÖNCESİ HUKUKİ GEREKLİLİKLER** | `FABLE_NIHAI_RAPOR.md` ("Karar" satırı + "Açık kalanlar"), `FABLE_DENETIM_DURUMU.json`, `FABLE_TUM_HATALAR.json` (31 bulgu tablosu) | Teknik karar betikle okunur; nihai rapor değişince yeniden üretin |
| 1 | Şaman Yashka nihai görünümü | `ICERIK_KAPANIS.md §1`, `kanit/yashka/` (14 görsel) | portre, orman, çarşı (yedek figür + varsayılan foto), diyalog, Destan VII VS/savaş; iki uyumsuzluk açıkça işaretli |
| 2 | Kararınızı bekleyen açık maddeler | `tools/kabul/icerik.mjs` (her maddede belge yolu) + belgelerde otomatik "karar" taraması | 22 madde, öncelik 1–3 süzgeci (aşağıda liste) |
| 3 | Köz katkı sistemi + Sur/silah değişiklikleri (sade) | `KOZ_KATKI_SISTEMI.md`, `SUR_VE_R29_KOK_MEKANIK.md` | ne değişti / oyuncu ne görür / neden |
| 4 | Önce / sonra | `kanit/hud`, `kanit/menu`, `kanit/p35/yanyana` + `kanit/son/b22`, `kanit/son/b23`, `PERFORMANS.md` | ayrıca her çiftin yanında **bugünkü** güncel çekim |
| 5 | Savaş dengesi ısı haritaları | `denge/NIHAI_R28_HAM_OZET.json`, `NIHAI_R29_HAM_OZET.json` (+ `nihai_r2{8,9}_ozet.txt` "!" işaretleri) | 54 seviye × 28 eşleşme × 2 kademe, ıraksak ölçek, dokununca değer; uzmanlık çizgi grafiği; kaynak commit ve sha256 yazılı |
| 6 | XP ve gelişim süreleri | `XP_VE_EKONOMI.md` (tablolar betikle okunur) | kademe başına medyan/ortalama/P10–P90 ve hedef (nokta grafiği + tablolar) |
| 7 | Performans | `PERFORMANS.md` | "EMÜLASYON, GERÇEK TELEFON DEĞİL" uyarısıyla |
| 8 | Ses lisans durumları | `ses/SES_MANIFEST.json`, `SES_VE_LISANS_RAPORU.md §6` | BELGELI / KISMI / LISANS_BELIRSIZ; "hukuki değerlendirme değildir" notu |
| 9 | Dinleme kabulü | `ses/DINLEME_KONTROL_LISTESI.md` (35 madde betikle okunur) | her maddede ilgili çalar(lar) `<audio controls preload="none">` + karar; bölüm başına bütün sesler |
| 10 | Gerçek telefon testi (kısa liste) | `icerik.mjs` | 10 madde |

Karar maddeleri (bölüm 2): Iron Impact · Köz dağılımı · Bronz 36 gün (~36,6) · XP ±1 gün toleransı · NPC seslendirme lisansı ·
eski yedek müzikler · açılış/Kızıl Göz sahipliği · EN'de boş 100 NPC repliği + 28 yükleme metni · karakter ekranı görsellerini önden
indirme · DD_BOTS varsayılanı · yapay alıcı musluğu · akçe birikimi · 4 küçük içerik tasarım maddesi (m18/m22, m44, yaratık adı harfleri,
"Dipsiz Yürek") · balık zamanlaması · Hisar/Kristal zayıf eşyayla %0 · Meydan "Kurulum dengesi" kuralı · boss kükremesi/sessiz olaylar ·
Yashka'nın sesi · Nöbet sınıf harfleri. Otomatik tarama (`veri_uret.mjs`) belgelerdeki "tasarım kararı / kullanıcı kararı / ürün kararı"
satırlarının hepsini ayrıca listeler; sonradan eklenen bir madde orada görünür.

## Ayrıntılı galeri (`galeri.html`, bölümler yalnız açılınca çizilir, 12'şer sayfa, `loading="lazy"`)
| Bölüm | İçerik | Kaynak |
|---|---|---|
| Bütün ekranlar | **126 çekim**: `P35_KARSILASTIRMA.json`'daki 108 referansın hepsi (53 ekran × 2 halk + 2 ortak açılış ekranı; ortaklar iki halkta ayrı çekildi → 110), her biri **880×406 ve 667×375**; + 8 etkinlik/mod ekranı × 2 halk (Sancak/Anıt Savaşı, Hisar, Kül Kulesi, Gök Yarığı, Avcı Seferi, Dünya Baskını, Raporlar; yalnız 880×406). Halk ve boyut süzgeci; büyük görünümde P35 durumu ve notu | `tools/kabul/cek_ekran.js` (GÜNCEL kaynak, yayın kümesi) |
| Açılış ve karakter | yükleme, sunucu seçimi, karakter oluşturma, karakter seçme, öğretici orman (iki halk) | aynı çekim |
| Nihai HUD, menüler, savaş | başkent HUD V2.1, Yemin Pazarı, Klan Obası, menü çekmecesi, derli toplu pencereler, VS / savaş içi / Zafer, raporlar | aynı çekim |
| Etkinlikler, PvE, Meydan | Kapı (bölgeler/zindanlar/etkinlikler), Kristal Nöbeti, Meydan sekmeleri ve 7 etkinlik/mod ekranı | aynı çekim |
| Animasyon ve efektler | **10 video** (iki halk × yakın dövüş [Savaşçı 1-1], büyü [Büyücü 2-10], boss girişi [Şifacı, Sisli Çukur 25], Şifacı boss savaşı [Kızıl Bahar 25], Zafer ekranı); **21 efekt şeridi** CSS ile canlı oynatılır; **16 kahraman poz şeridi** (7 poz: bekleme, saldırı hazırlık/vuruş, büyü, vurulma, yere düşüş, zafer) | `cek_video.js`; `js/vfx-png.js`; `js/b2d-sancak.js`, `b2d-ocak.js` |
| Karakterler | 16 karakter oluşturma çizimi, 8 sınıf portresi, 20 yüz | `js/karakter-png-veri.js`, `portre-png.js` |
| NPC portreleri | 31 (G4 diyalog portreleri, kral portreleri, çarşı figürleri, dükkân NPC'leri; kullanılmayan iki eski Yashka/şaman görseli işaretli) | `js/gorsel-png.js`, `hikaye-png.js`, `p23-npc-png.js`, `p24/p25`, `gp-p28-han.js`, `p26-orman-png.js` |
| Hikâye görselleri | Taş Yemini 4 kare, Diyar, 10 Mini Dizi kapağı | `js/hikaye-png.js`, `gorsel-png.js` |
| Binalar, bölgeler, zindanlar | 5 şehir sahnesi, 8 etkinlik/zindan kapağı, 5 savaş arka planı, maden/taht/harita/afişler, açılış, Zafer Anıtı, 4 kart | `img/kd/sehir`, `js/gorsel-png.js`, `savas-arka-png.js`, `p23/p24/p26` |
| Bosslar | 56 (iki evreli bossların her evresi ayrı) | `js/b2d-y*.js`, `b2d-yb.js`, `b2d-ob.js`, `p26-savas-png.js` |
| Yaratıklar | 131 (bekleme pozu, 128 px) | `js/b2d-*.js` |
| Sancaklar, rozetler, armalar | 38 (halk armaları, logo, Zafer Anıtı sancakları, rozet/madalya, taçlar, levha/mühür, HUD V2.1 arma parçaları) | `img/v51_armalar`, `amblem-glif-png.js`, `gp-p28-anit.js`, `p23/p24/p25`, `v51-hud21-png.js` |
| Binekler, Han, silahlar | 26 (6 binek, Han içecekleri, başlangıç silah kartları, Yakut paketleri, 96 eşya simgesinin tek levhası) | `gp-*.js`, `esya-png-veri.js` |

Gömülü görseller `tools/kabul/varlik_cikar.mjs` ile modüllerden SALT OKUNARAK çıkarılır (46 modül, 1865 görsel; pakete seçilenler küçültülerek girer).

## Boyut
| Klasör | MB |
|---|---|
| `gorsel/ekran` (236 görsel) | 4,80 |
| `gorsel/kanit` | 1,93 |
| `gorsel/varlik` | 3,45 |
| `gorsel/anim` (poz + efekt şeritleri) | 0,86 |
| `ses` (129 dosya) | 14,33 |
| `video` (10 MP4 + poster) | 2,03 |
| `veri` + sayfalar + yazı tipleri | ~0,5 |
| **Toplam** | **27,93 MB, 974 dosya** (sınır 28 MB); `zip -9` ile **27,4 MB** (sınır 30 MB) |

Bütçe için yapılanlar: ekran WebP q40/q28, varlıklar küçültüldü (yaratık 128 px, boss 220 px), müzik 30 sn kesit, 14 ortam sesi 64k,
NPC 64k tek kanal, ek ekranların 667 sürümü yok.

## Yeniden üretim
```
node tools/kabul/uret.mjs                # eksik çekimleri yapar (devam ettirilebilir), sonra veri + medya + denetim
node tools/kabul/uret.mjs --taze-cekim   # nihai kaynak dondurulunca: ekran + video çekimlerini GÜNCEL kaynaktan baştan al
node tools/kabul/uret.mjs --cekimsiz     # tarayıcısız: yalnız belgeler/denge/medya yeniden (ör. nihai rapor ya da denge JSON'u değişince)
node tools/kabul/denge_veri.mjs --r28 <json> --r29 <json>   # denge girdisi başka dosyadaysa (uret.mjs de --r28/--r29 alır)
node tools/kabul/denetle.mjs             # bağlantı/boyut/base64 + Chromium file:// ve http:// × 390×844 / 667×375 / 1280×800
```
- Çekim: Playwright + Chromium (`NODE_PATH=/opt/npm-tools/node_modules`), statik sunucu **PORT 8811** (varsayılan), sunulan küme
  `test/calistir.sh tarayici` ile aynı **yayın kümesi** (`tools/paket/yayin.mjs kopya`, paketlenmiş `index.html`). Kapıda başka bir
  ağaç varsa betik durur. Tek tarayıcı örneği, sırayla; dosyası olan çekim atlanır (ortam yeniden başlarsa kaldığı yerden).
- Önbellek `tools/kabul/.onbellek/` (git dışı): `ham_ekran/` (JPEG q90), `ham_video/` (WebM), `varlik/` (gömülü modüllerden çıkarılmış görseller), `denetim/`.
- Ekran yolu ve deneme komutları `docs/fable/kanit/p35/araclar/p35_cek.js` ile aynıdır (`dev.level 53`, `dev.give/gear/unlock`; yalnız yerel deneme kaydı, kural değişmez).
- Elle yazılan metinler (karar maddeleri, sade açıklamalar, telefon/hukuki listeler) `tools/kabul/icerik.mjs`'tedir; belgeler değişirse orayı da gözden geçirin.

## Biçim kararları
- Görseller WebP (ImageMagick ölçekleme → ffmpeg libwebp). Ekranlar 880×406 ve 667×375 asıl boyutta; galeri ızgarası 667 sürümünü, büyük görünüm seçilen boyutu yükler.
  HTML'e hiçbir büyük varlık base64 gömülmedi (denetim bunu arar).
- **Ses:** müzik (18 V51 parçası, eski tema/boss/Kızıl Göz) oyundaki `.m4a`/`.mp3`'ten **yeniden kodlamadan** (`-c copy`) ilk 30 sn'lik kesit
  (arayüzde "KESİT" yazar; `s01–s04` 9–10 sn olduğu için tam); **açılış müziği tam** (`audio/intro.mp3` kopyası) + karşılaştırma için
  özgün masterın ilk 20 sn'si. Ortam (22) tam uzunlukta: dinleme listesinde adı geçen 8'i özgün dosya kopyası, kalan 14'ü boyut sınırı
  için paket kopyasında AAC 64k (özgün ~98k; arayüzde her çaların yanında yazar). SFX (48) ve NPC replikleri (36, metinleriyle) oyundaki
  tek dosyalardan (sprite) kesildi; paket kopyasında AAC (SFX 96k, NPC 64k tek kanal). Oyunun ses dosyalarına dokunulmadı.
- **Video:** gerçek tarayıcıda gerçek savaş (Playwright `recordVideo`, 880×406) → H.264 MP4 640 px, sessiz, `faststart`, poster WebP.
- Isı haritası ve çizgi grafiği kütüphanesiz SVG; renk ölçeği ıraksak (mavi ↔ gri %50 ↔ kırmızı), %25–75 bandı dışı hücreler ayrıca çerçeve + noktayla işaretli; dokununca değer; bant dışı hücrelerin tablo görünümü.
  Uzmanlık çizgileri sabit sıralı 8 kategori rengi + lejant; özet dosyasındaki "!" noktaları halkayla.
- Koyu/açık tema (sistem tercihi + düğme), tek sütun, ≥ 44 px dokunma alanları, oyunun yazı tipleri (Cinzel, Inter; SIL OFL, `yazi/OFL.txt`).

## Doğrulama
`node tools/kabul/denetle.mjs` (son koşu, `tools/kabul/.onbellek/denetim/denetim.json`):
- Statik: 1270 yerel yol (HTML `src/href`, CSS `url()`, veri dosyalarındaki bütün görsel/ses/video yolları) dosyaya çözülüyor, **kırık 0**;
  dış ağ adresi 0; base64 gömülü büyük varlık 0; toplam 27,93 MB ≤ 28 MB; ekran eksiği 0 (126/126).
- Chromium (Playwright), **file:// ve http://** × **390×844, 667×375, 1280×800** × `inceleme.html` ve `galeri.html` = 12 koşu:
  **konsol/sayfa hatası 0, başarısız istek 0, kırık görsel 0** (tembel görseller zorla yüklendi: inceleme 76, galeri her bölümün ilk
  sayfası 164 görsel), yatay taşma 0. Isı haritası: 1512 hücre çiziliyor, dokununca değer çıkıyor ("Sv 41 · Zırh Yaran → Boran …");
  çizgi grafiği 8 seri. Karar dışa aktarma: düğme + açıklama → metin "DÜZELTME İSTE … deneme açıklaması" içeriyor, `.txt` indirme başlıyor,
  `localStorage` kalıcı. Ses çözme örneği (müzik kesiti 30 sn, açılış 154,6 sn, ortam 32 sn, SFX 0,2 sn, NPC 4 sn) ve video çözme
  (9 / 5 / 10 sn) geçti; galeri büyük görünümü görseli yüklüyor. 129 sesin ve 10 videonun hepsi `ffprobe` ile çözüldü.
- Ekran çekimi: iki halkta 62'şer ekran, tarayıcı hatası **0** (`cekim_sancak.json`, `cekim_ocak.json`). Video: 8 senaryo, hata 0.
- Gözle incelenen örnekler: Ansiklopedi, Zafer (ocak), Gök Yarığı 667 (sancak), Klan Obası (ocak), yakın dövüş/büyü/boss/şifacı videolarının
  kare levhaları, ana sayfanın Yashka/kararlar/denge/XP/lisans/dinleme bölümleri (390 dikey, koyu tema), ısı haritası (1280, açık tema),
  galeri ızgarası ve büyük görünüm (390).

## Eksik kalanlar ve sınırlar
- **Şifa anı videoda yok.** Şifacı ile iki boss aşamasında (Sisli Çukur 25, Kızıl Bahar 25) kayıt alındı; ikisinde de Şifacı yenildi ve
  can çubuğunda şifa görülmedi. Video bu yüzden "Şifacı boss savaşı … şifa anı kayıtta yok" adıyla durur; şifa efektinin kendisi galeride
  canlı efekt şeridi (`heal`) olarak var. Şifanın görüldüğü bir savaş için `cek_video.js`'teki `sifa` senaryosunun aşaması değiştirilip yeniden çekilmeli.
- **Ses:** müzik 30 sn'lik kesit (tamamı oyunda); 14 ortam sesi, SFX ve NPC replikleri paket kopyasında yeniden kodlandı (arayüzde yazar).
  Bütün sesler yalnız `ffprobe` + Chromium'da her türden birer örnekle çözüldü; kimse dinlemedi.
- **Çekim kapsamı:** yerel kip (statik sunucu, deneme kaydı Sv 53 + deneme eşyası); sunucu kipinde çekim yok. P35'teki 1180×820 / 1440×900
  boyutları ve ekranların bütün alt sekmeleri pakette yok. İngilizce ekranlar yok. Çekimler bu dalın kaynağından (`a84cb58`; `oyun-son/` bu dalda
  değişmedi) — **nihai kaynak dondurulunca `node tools/kabul/uret.mjs --taze-cekim` ile yeniden alınmalı.**
- **Teknik kabul bölümü** şu anki `FABLE_NIHAI_RAPOR.md`'den (Karar: ŞARTLI KABUL) üretildi; nihai rapor güncellenince `uret.mjs --cekimsiz` yeterli.
- **Denge verisi** kabul koşusu `4a304b2f…` (R28 dosyasında yazılı); R29 dosyası kaynak commit taşımıyor (arayüzde belirtildi). Uzmanlık hedef
  aralıkları uzmanlığa göre değiştiği için çizgi grafiğinde yalnız özet dosyasındaki "!" noktaları işaretli; gri %45–55 şeridi görsel kılavuzdur.
- **Karar maddeleri** elle yazıldı (`icerik.mjs`); belgelerdeki otomatik "karar" taraması ayrı listede. Sayılar belgelerden aktarıldı, yeniden ölçülmedi.
- **Galeri varlıkları** küçültülmüş önizlemedir (asıl boyut ve kalite oyunda). Görsellerin onay durumu (hangisinin kullanıcı onaylı olduğu)
  ayrı bir kayıttan doğrulanmadı; galeri oyunda kullanılan modüllerin içeriğini gösterir, iki eski kullanılmayan görsel işaretlidir.
- **Telefonda açılış** yalnız Chromium görüntü alanı benzetimiyle denendi; gerçek telefonda ve iOS Safari'de (özellikle `file://` ve ZIP'ten açma) denenmedi.
- Hukuki liste hatırlatmadır, hukuki değerlendirme değildir.
