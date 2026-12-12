# Tasarım jetonları: web arayüzü → Unity

Web oyunundaki pencere, düğme, sekme, kart, rozet, liste satırı ve modal bileşenlerinin ölçülmüş görünüş değerleri. İki taraf için de var (Elentha ve Kragmir). Bileşen kodu bu belgenin kapsamı dışında. Burada yalnızca veri, varlık ve içe aktarma kuralları anlatılıyor.

**Doğrulama durumu:** Değerleri Chromium (Playwright) gerçek oyun CSS'inden hesapladı. Editör betikleri yalnız derleme kontrolünden geçti (0 hata, 0 uyarı; Sprite Atlas V2 ve TMP API'leri için taslak sınıflarla). **Unity'de çalıştırılarak denenmediler.**

## Dosyalar

| Dosya | İçerik |
|---|---|
| `unity/tools/tasarim_jetonlari.json` | Jetonlar: bileşen → durum → parça → özellik. Her değerde `kaynak` alanı var: değeri belirleyen CSS bildiriminin `dosya:satır` bilgisi. |
| `unity/KorantKesit/Assets/_Korant/UI/Sprites/{Ortak,Elentha,Kragmir}/` | Bileşenlerin gerçekten kullandığı 31 görsel (11,6 MB). Tam ekran arka planlar `Arka/` alt klasöründe. |
| `unity/KorantKesit/Assets/_Korant/UI/dokuz_dilim.json` | Sprite border değerleri (sol, alt, sağ, üst). Web `border-image-slice` değerlerinden alındı. |
| `unity/KorantKesit/Assets/_Korant/Fonts/*.ttf` + `OFL-*.txt` | 6 yazı tipi dosyası ve lisansları. |
| `unity/KorantKesit/Assets/Editor/Varlik/UiIceAktarim.cs` | Sprite içe aktarma kuralları ve Sprite Atlas V2 menüsü. |
| `unity/KorantKesit/Assets/Editor/Varlik/YaziTipiUretici.cs` | TMP SDF yazı tipi varlıkları: statik atlas ve dinamik yedek. |
| `unity/tools/karakter_kumesi.txt` | Statik atlasın karakter kümesi ve frekans listesi. |
| `unity/kabul/web/*.png`, `unity/kabul/vitrin_duzeni.json` | Web referans görüntüleri ve her öğenin konum/boyutu (CSS px ve Unity birimi). |

### Yeniden üretme (depo kökünden)

```
node unity/kabul/vitrin_cek.js        # referans PNG + vitrin_duzeni.json (oyun-son'u kendi sunucusuyla açar)
node unity/kabul/jeton_cikar.js       # tarayıcıdan ham jetonlar → unity/kabul/.jeton_ham.json
node unity/kabul/svg_png.js           # CSS'e gömülü SVG'ler → PNG
python3 unity/kabul/jeton_uret.py     # tasarim_jetonlari.json + sprite kopyaları + _Korant/UI/dokuz_dilim.json
python3 unity/kabul/font_birlestir.py # woff2 → TTF (fonttools + brotli)
NODE_PATH=/opt/node-tools/node_modules node unity/kabul/karakter_say.js   # karakter_kumesi.txt (acorn)
```

Unity'de çalıştırılacak menü komutları:

1. **Korant/Varlık/UI Sprite'larını Yeniden İçe Aktar**
2. **Korant/Varlık/Sprite Atlaslarını Oluştur**
3. **Korant/Varlık/TMP Yazı Tiplerini Üret**

## Ölçüm koşulları

- **Vitrin:** `unity/kabul/vitrin.html`. Oyunun kendi CSS'ini kullanır: `kaynak.html` içindeki 45 bağlantı ve 20 satır içi stil, aynı sırayla. Gerçek yükleyiciler de çalışır: `orient.js`, `sahne.js` (v13/v15/v16 paketleri), `ui-kaplama.js` (kdPaket, p24Kit).
- **İşaretleme:** `ui-core.js` işaretlemesinin aynısı kullanıldı: drawWin, tabsHtml, showModal, rarTag ve med.
- **Kök sınıflar:** Canlı oyunun başkent ekranından alındı (880×406, `html.p35.v13.v15.v16.k24.roller…`).
- **Birim:** 1 CSS px = 2 Unity birimi. Referans tuval 1760×812; 667×375 görüntüsünde tuval yüksekliği 750.
- **Arayüz ölçeği:** `--uis` = 1 (`a11y.js:7,34`). CSS'teki yedek değer 0,95 (`temel.css:417 #win,#modal{zoom}`). Oyuncu bu ayarı değiştirirse pencere kökü ölçeklenir.
- **Büyük ekran:** `--wz = max(1, min(h/660, w/1180, 1.6))` (`orient.js:67`, `kul-demir.css:670`). Telefonda 1.
- **Hesaplanmış değer:** `css` alanı tarayıcının hesapladığı değerdir. `bildirim` alanı kuralın yazıldığı biçimdir; `onemli` alanı `!important` demektir.
- **Kenar kalınlığı:** Kenar kalınlığı zoom altında cihaz pikseline yuvarlanabilir. Böyle bir durumda `bildirim` alanındaki değer esas alınmalı.
- **Boş değer:** Dört kenarlı gruplarda `null`, değerin başlangıç değeri olduğunu gösterir (0 ya da auto).

## Taraf teması

- `html[data-faction="sancak"]` Elentha, `html[data-faction="ocak"]` Kragmir demektir. Taraf seçimi `ui-ses.js:104-105` ve `ui-hub.js:155` içinde yapılır.
- Bileşenlerin yapısı ve ölçüleri iki tarafta aynıdır. Değişenler şunlar:
  - sprite (`--v13-*`, `--v15-*`, `--kdg-*`, `--k-*` değişkenleri taraf paketine bağlanır),
  - bazı metin renkleri,
  - pencere başlığındaki tepelik (Elentha: `v15_halk_tepelik_cerceve`, Kragmir: `amblem`). Elentha arması 10.12.2026 tarihli kullanıcı kararıyla kaldırıldı (`sahne.js:55`).
- JSON'da her parçanın `ortak` / `Elentha` / `Kragmir` alt kümeleri var. Tarafa özel değişkenler `genel.tema.halk_degiskenleri` altında.
- Sprite adları iki taraf klasöründe aynı. Örneğin `Elentha/v13_ana_cerceve.png` ile `Kragmir/v13_ana_cerceve.png`. Böylece tema yalnız klasör seçimiyle değişebilir.

## Bileşenler (normal durum, kök parça)

S = sprite (Sprites/ altında; E = Elentha, K = Kragmir). Dilim ve çizim genişliği web `border-image` değerleridir.

| Bileşen | Web | Boyut px | Yazı | Renk | S, dilim / genişlik |
|---|---|---|---|---|---|
| pencere | `#win .frame` | 845×382 | Inter 14/400 | E #f2f5fa · K #f6efea | `v13_ana_cerceve`, 168 148 136 fill / 30 26 22 |
| pencere (arka) | `.scrim` | tam ekran | – | – | `Arka/v15_baskent_pencere_arkasi` (2340×1080) |
| pencere.baslik | `header h2` | 202×58 | Cinzel 17/900 | E #f3dfa6 · K #f1d9b4 | `v13_baslik_kemer`, 96 220 36 fill / 26 60 10; ::after tepelik/amblem |
| pencere.kaynak | `.wres` hap | 80×24 | Inter 11.5/700 | #f3e8d2 | `Ortak/p35_hud_nameplate_pill` + `Ortak/kd_simge_akce_kirp` |
| pencere.kapat | `header .x` | 44×44 | – | – | `v13_kapatma_dugmesi` |
| sekme | `nav.tabs button` | 168×48 | Inter 12/800 | #d9cdb8 (seçili #fff6e0) | `v13_sekme_pasif` / `v13_sekme_aktif`, 22 64 fill / 8 |
| pencere.sayfa | `section.page` | 809×306 | Inter 14/400 | #ede6d6 | `v13_ic_kart`, 68 fill (K: fill yok) / 14 |
| baslik.bolum | `.page h3` | 614×29 | Cinzel 15/700 | E #f0d488 · K #ffb347 | arka: `kd_ayrac_catlak_dikilitas` |
| liste | `.row` | 614×87 | Inter 14 | başlık E #c5a059 · K #a87948 | `v13_liste_satiri`, 18 48 fill / 6 16 |
| liste.cip / rozet.cip | `.chip` | ~86×26 | Inter 14/600 | #ede6d6 | (CSS kenar ve arka plan, sprite yok) |
| dugme.ikincil | `.btn` | ×47 | Cinzel 14/800 | #f3e8d2 | `Ortak/v13_buton_ikincil`, 34 88 fill / 14 |
| dugme.birincil / onay / tehlike | `.btn.red` / `.green` / `.red.tehlike` | ×47 | Cinzel 14/800 | #fff6e0 / #f4fff2 | `v13_buton_birincil`, 34 88 fill / 14 (genel ekranda üçü de aynı sprite) |
| dugme.kucuk, liste.dugme | `.btn.sm` | ×38 | Cinzel 12/800 | #ede6d6 | `Ortak/v13_buton_ikincil`, 34 88 fill / 11 |
| kart | `.k-card` | 214×72 | Inter 14 | #ede6d6 | `v13_ic_kart_dilim48`, 48 fill / 16 |
| kart2 | `.k-card2` | 214×72 | Inter 14 | #ede6d6 | `p24_kart_cerceve`, 48 fill / 16 |
| rozet.nadirlik | `.rar.gN` | 61×17 | Inter 11/800 | g0 #14181d | CSS arka plan rengi |
| rozet.sayi | `.badge` | 18×18 | Inter 11/800 | #fff | CSS |
| modal | `#modal .box` | 460×177 | Inter 14 | #f2e8d2 | `v13_ana_cerceve`, 168 148 136 fill / 30 26 24 |
| modal.baslik | `.box h2` | 193×32 | Cinzel 17/900 | #ffe2a8 | ::before `modal_baslik_simge` (CSS içine gömülü SVG → PNG) |

Bu tablo yalnız özettir. Kesin değerler JSON'dadır: padding, letter-spacing, text-shadow, box-shadow, clip-path ve konum; ::before/::after parçaları ve alt parçalar (etiket, ikon, alt yazı, madalyon, açıklama…).

## Durumlar

| Durum | Web mekanizması (kaynak) | Değişen |
|---|---|---|
| seçili (sekme) | `.on` | Sprite `sekme_aktif`, renk #fff6e0, filtre ve gölge. |
| basılı (düğme) | `:active` → `transform: translateY(1px)` + `filter: brightness(1.2)` (`p24-ekranlar.css:68`) | Ayrı sprite yok. |
| basılı (sekme) | `:active` → `translateX(1px)` (`kaynak.html:1765`) | Ayrı sprite yok. |
| devre dışı (düğme) | `filter: grayscale(.8) brightness(.7)` (`p24-ekranlar.css:69`) | Ayrı sprite yok. Küçük düğmede renk ve gölge de değişir. |
| kilitli (sekme) | `disabled` + satır içi `opacity:.5` (`ui-core.js:275`) + `grayscale(.7) brightness(.8)` (`p24-ekranlar.css:44`) | Opaklık ve filtre değişir. |
| kilitli (içerik) | Çip "Kilitli · Sv. X" + devre dışı düğme + `.hint` kilit simgesi | |
| iyi (çip) | `.up` | Renk ve gölge. |

Her durumun `normalden_fark` alanı, normale göre değişen özellikleri listeler. `hover` yok: dokunmatik oyun, vitrin `hasTouch` ile ölçüldü.

## Unity notları

- **Sliced Image:** Sprite border için `dokuz_dilim.json` kullanılır (bkz. `border_LBRT`). `ppu_carpani` = dilim ÷ (çizim genişliği × 2). Bu değer jetonlarda parça başına `dokuz_dilim` alanında yazılı.
- **Köşe oranı:** Web `border-image` dilimi yatay ve dikey yönde farklı ölçekleyebilir. Örneğin düğmede yatay 88→14 px, dikey 34→14 px. Unity Sliced Image ise tek çarpan kullanır. `ppu_carpani` iki değer veriyorsa (düğme 1,214 / 3,143; sekme 1,375 / 4) birebir görünüm için iki seçenek var: köşeleri eksen başına ölçekleyen özel bir Image bileşeni, ya da sprite border'ı çizim oranına göre seçmek.
- **Aynı doku, farklı dilim:** `v13_ic_kart` sayfada 68, kartta 48 dilimle kullanılıyor. Unity'de bir sprite'ın tek border'ı olabildiği için kart için ayrı kopya oluşturuldu: `v13_ic_kart_dilim48`.
- **Dokunma alanı:** En az 44 px = 88 birim (`GECIS_REHBERI.md`; `v51-neon-p35-screens.css:206 --neon-touch-min`). Görsel yüksekliği 38 px (küçük) ve 47 px (normal).
- **Pişmiş efektler:** text-shadow için TMP Underlay ya da Shadow kullanılabilir. box-shadow, radial-gradient ve clip-path değerleri JSON'da CSS olarak duruyor. Bunlar için ayrı pişmiş görsel **üretilmedi**.
- **Sprite içe aktarma (`UiIceAktarim.cs`):**
  - Sprite, FullRect, mipmap kapalı, Read/Write kapalı, sRGB, Clamp, en fazla 2048.
  - iOS ve Android: ASTC 4×4; `Arka/` için 6×6. ETC2 yedeği oyuncu ayarlarına bırakıldı.
  - Atlaslar: `Assets/_Korant/UI/Atlaslar/{Ortak,Elentha,Kragmir}.spriteatlasv2`. Dolgu 4, döndürme kapalı, sıkı paketleme kapalı.
  - Menü, Sprite Packer Mode'u gerekirse SpriteAtlasV2'ye çevirir.
  - Arka plan dokuları atlasa girmez.

## Yazı tipleri ve karakter kümesi

| Web adı / ağırlık | Unity dosyası | Kaynak |
|---|---|---|
| Cinzel 700 | Cinzel-Bold.ttf | `fonts.css:4-5` |
| Cinzel 800, 900 (800 istendiğinde tarayıcı 900'ü seçer) | Cinzel-Black.ttf | `fonts.css:6-7` |
| "Inter" 400 / 600 / 800 (800 → 700 dosyası) | SourceSerif4-Regular / SemiBold / Bold.ttf | `fonts.css:8-13` |
| "K11 Sans" 500 (yalnız HUD) | Roboto-Medium.ttf | `v51-hud11.css:7-8` |

- **Birleştirme:** Her ağırlıkta latin ve latin-ext alt kümeleri tek TTF'de birleştirildi (fontTools Merger). Hiçbir kod noktası eksik değil ve glif genişliklerinin tamamı kaynakla aynı (doğrulandı).
- **Lisanslar:** OFL-Cinzel.txt (`oyun-son/fonts/OFL.txt` içindeki Cinzel bölümü) ve OFL-Roboto.txt (`LICENSE-Roboto.txt`). OFL-SourceSerif4.txt'nin telif satırı fontun ad tablosundan (ID 0) alındı, çünkü `oyun-son/fonts/OFL-SourceSerif4.txt` yalnız "Google Inc." yazıyor. Lisans gövdesi değiştirilmedi.
- **Karakter kümesi:** 257 karakter. Bileşimi: ASCII 95, Latin-1 95 (yumuşak tire hariç), Türkçe 12 ve oyunda geçen 61 sembol (’…“”–→—−♪›▾‹✓▲★✕▼◈☠ … ₺ • € ⚔ ❤ …).
  - Kaynak: `oyun-son/js/**` (pk-* hariç, i18n dahil) ve `shared/*.js` içindeki dize/şablon belirteçleri (yorumlar sayılmadı), CSS `content:` değerleri ve kaynak.html metni.
  - BMP dışındaki 34 karakter (emoji) statik atlasa alınmadı.
- **TMP varlıkları:**
  - Statik atlas 1024², örnekleme 48, dolgu 6, SDFAA.
  - Her yazı tipinin bir dinamik yedeği var (512², çoklu atlas): sohbet ve isim metinleri için.
  - Varlık zaten varsa yerinde güncellenir, GUID korunur.

## Tahminler (JSON'da "(tahmin)" ile işaretli: 5)

1. `genel.tema.unity_onerisi`: taraf teması için ScriptableObject önerisi.
2. `genel.dokunma_alani.unity_onerisi`: dokunma alanını görünmez Image ile 88 birime büyütme.
3. `genel.durum_mekanizmalari.basili`: basılı durumun Unity karşılığı. Web değerleri ölçüldü; tahmin olan, Unity'deki uygulama biçimi.
4. `genel.durum_mekanizmalari.devre_disi`: gri tonlama malzemesi ya da ~#B3B3B3 renk çarpanı. `grayscale(.8) brightness(.7)` birebir değil.
5. `genel.pisirilmis_efektler`: box-shadow ve gradyanların Unity'de nasıl karşılanacağı.

JSON dışındaki varsayım: TMP dolgu 6 / örnekleme 48 oranının (%12,5) gölge (Underlay) için yeterli olduğu. Bunlar dışındaki bütün sayısal değerler ölçülmüştür. 1163 değerin 125'i tarayıcının "kural yok" hesaplanmış değeridir (`kaynak: hesaplanan`).

## Riskler ve açık noktalar

- **Unity'de denenmedi:**
  - Sprite Atlas V2 API'si (`SpriteAtlasAsset`, `SpriteAtlasImporter`) ve TMP API'si (`CreateFontAsset`, `TryAddCharacters`, `ClearFontAssetData`) Unity 6 belgelerindeki imzalara göre yazıldı. Derleme taslak sınıflarla yapıldı.
  - İlk çalıştırmada Console izlenmeli.
- **Eksik semboller:** Yazı tiplerinde 46-49 sembol yok (★ ✕ ⚔ ✓ ▲ ↑ ‰ …; Cinzel'de ₺ da yok). Web bunları cihazın sistem yazı tipinden çiziyor.
  - Unity'de sembol yedeği gerekir: ayrı bir sembol yazı tipi ya da sprite ikonlar.
  - Liste: `Assets/_Korant/Fonts/SDF/eksik_karakterler.txt` (menü komutu üretir) ve `karakter_kumesi.txt`.
- **Kaynak çözünürlük:**
  - `v15_baskent_pencere_arkasi` 2340×1080. 2048 sınırıyla içe aktarılınca küçülür; bu bir tam ekran arka plan.
  - WebP'den çevrilen görsellere ASTC ikinci bir kayıp ekler. Gözle kontrol gerekli.
- **Genel ve ekrana özel stil:**
  - Vitrin "genel" pencere ekranını ölçer. Bazı ekranlar düğme rollerini ve sekme yerleşimini kendi CSS'iyle değiştirir: Çanta'da yatay sekmeler ve altın onay düğmesi (`b3-*.css`, `p24-ekranlar.css #win[data-scr=…]`).
  - Bu ezmeler jetonlarda yok; ekran bazında ayrıca ölçülmeli.
- **Kaydırma alanı:** 667×375 pencere görüntüsünde 3. liste satırı kaydırma alanında kısmen kesik. Oyunda da aynı.
- **Font eşleşmesi:** Cinzel 800 web'de 900 dosyasıyla, Inter 800 ise Source Serif 700 dosyasıyla çiziliyor. Unity'de de aynı dosyalar kullanılmalı.
