# Savaş HUD jetonları: web → Unity

Bu belge, web savaş ekranındaki 2B HUD'un ölçülmüş görünüş değerlerini anlatır. HUD, 3B sahnenin üstünde duran katmandır. Ölçüm iki halk için de yapıldı (Elentha, Kragmir). Biçim F1 ile aynıdır (`unity/tools/TASARIM_JETONLARI.md`): bileşen → durum → parça → (`ortak` | `Elentha` | `Kragmir`) → özellik. Her özellikte şunlar var: `css`, `unity` (1 CSS px = 2 birim), `hex`, `kaynak` (`dosya:satır`), `bildirim` ve `onemli`.

Hangi verinin nereden geldiği ayrı belgede: `unity/tools/SAVAS_HUD_VERISI.md`. Bileşen kodu (C#) başka bir işin konusu.

**Doğrulama durumu:**
- Değerler Chromium (Playwright) ile ölçüldü. Ölçüm, gerçek bir yerel savaşın (`DD_LOCAL`, aşama 1-1, 3 dalga) belirli anlarda dondurulmuş sayfasından yapıldı.
- Referans görüntülere tek tek bakıldı.
- **Unity tarafında hiçbir şey denenmedi.** Ne sprite içe aktarma, ne dokuz dilim, ne de karşılaştırma çalıştırıldı.

## Dosyalar

| Dosya | İçerik |
|---|---|
| `unity/tools/savas_jetonlari.json` | Jetonlar (23 bileşen, 65 durum, 332 parça). Ek bölümler: `genel` (ölçekleme, katman sırası, JS animasyonları), `keyframes` (17), `spritelar`, `icerik_gorselleri`, `beceri_ikonlari`, `durum_ikonlari`, `boyut`, `dokuz_dilim_eklenen`, `f1_spritelari_yeniden_kullanilan`, `uyarilar`. |
| `unity/KorantKesit/Assets/_Korant/UI/Sprites/Savas/{Ortak,Elentha,Kragmir}/` | HUD kromu: 28 yeni PNG (2,2 MB). 10 görsel F1 klasörlerindekiyle piksel piksel aynı olduğu için kopyalanmadı; JSON'da F1 yolu verildi. |
| `…/Sprites/Savas/Beceri/<id>.png` | 203 beceri ikonu (6,4 MB): 192'si REV04 `yetenek.bin` (128×128), 11'i G6 yedeği (112×112). |
| `…/Sprites/Savas/Durum/<anahtar>.png` | 26 durum simgesi (48×48 = 12 px × 4; saydam köşe). Kaynak: oyunun kendi CSS'iyle çizilmiş karakter/emoji. |
| `unity/KorantKesit/Assets/_Korant/UI/dokuz_dilim.json` | Yalnız **1 girdi eklendi**: `Savas/Ortak/v13_buton_ikincil_dilim28_60.png`. Mevcut girdilerin hiçbiri değişmedi; bu, yedekle karşılaştırılarak doğrulandı. |
| `unity/kabul/savas/web/*.png` | 40 referans görüntü: 5 an × 2 halk × 2 boyut, her biri tam ekran ve `_yalnizhud` olarak. |
| `unity/kabul/savas/savas_duzeni.json` | Her an, halk ve boyut için öğe dikdörtgenleri (CSS px ve Unity birimi), görünürlük, sınıf ve metin. Her öğe için işaretlemeyi üreten `combat.js` satırı da var. |

### Yeniden üretme (depo kökünden)

```
node unity/kabul/savas/savas_cek.js            # referans PNG + savas_duzeni.json (BOYUT=, HALK= ile daraltılabilir)
node unity/kabul/savas/savas_jeton_cikar.js    # ham jetonlar → unity/kabul/savas/.jeton_ham.json, görseller → $DURUM_DIZIN/gorsel
node unity/kabul/savas/durum_ikon_cek.js       # durum simgeleri → $DURUM_DIZIN/durum_ikon
python3 unity/kabul/savas/savas_jeton_uret.py  # savas_jetonlari.json + Sprites/Savas + dokuz_dilim.json eklemesi
```

- Bu betikler oyunu kendi statik sunucularıyla açar (sabit `PORT`, varsayılan 8793). Karakteri yerel kipte oluşturur ve depolama durumunu `$DURUM_DIZIN`'e yazar. Varsayılan dizin: geçici dizinde `korant_savas_durum`.
- Son üç komut **aynı** `DURUM_DIZIN` ile çalıştırılmalı.
- Üretici yeniden çalıştırılabilir. `dokuz_dilim.json` içinde yalnız `Sprites/Savas/` girdilerini yeniden yazar. `Sprites/Savas/{Ortak,Elentha,Kragmir}` içinde artık kullanılmayan PNG'leri siler.
- Karşılaştırma için Unity görüntüleri `unity/kabul/savas/unity/` altına aynı adlarla konmalı. Sonra şu komut çalıştırılır: `python3 unity/kabul/karsilastir.py --web unity/kabul/savas/web --unity unity/kabul/savas/unity --cikti unity/kabul/savas/fark`. Eşik varsayılanı SSIM 0,90'dır. 3B sahne farklı olacağı için `_yalnizhud` görüntüleri karşılaştırılmalı.

## Ölçüm koşulları

- **Sayfa:** `oyun-son/kaynak.html`. Ayarlar: `DD_LOCAL`, `dd_gfx=mid`, hız 1x, OTO kapalı, Chromium, `deviceScaleFactor` 1, dokunmatik açık, servis çalışanı kapalı.
  - Başsız tarayıcı kendiliğinden `low` kademesini seçer. `gfx-low` bazı animasyonları kapattığı için `mid` zorlandı (`kaynak.html:2216-2219`).
- **Anlar** (`savas_cek.js` başlığında ayrıntılı):

| An | Ne zaman dondurulur |
|---|---|
| `sira` | Oyuncunun ilk sırası; ilk aktif beceri seçili, hedefler işaretli |
| `hasar` | İlk hasar sayısı eklendikten 300 ms sonra |
| `bitis` | Bitiş kartı ("Zafer") eklendikten 900 ms sonra |
| `zafer` | Sonuç paneli açıldıktan 2 sn sonra |
| `yenilgi` | **Sentetik:** `showResult()`, gerçek sonucun `win=false` ve ödülsüz kopyasıyla çağrılır |

- **Dondurma:** `requestAnimationFrame` kuyruğa alınır, CSS animasyonları duraklatılır, bu arada düşen `setTimeout`'lar ertelenir. Bitiş kartında oyun saati (`engine3d.js clock.scale`) neredeyse durduruldu; yoksa sonuç paneli kartın önüne geçiyordu.
- **`_yalnizhud`:** `#stage` (3B tuval ve boyalı arka plan) ve sahne VFX resimleri gizlenir, zemin `#120d09` olur.
  - Sonuç panelinin arka planı (`v15_baskent_pencere_arkasi`) modalın kendisine ait. Bu yüzden `yalnizhud` görüntüsünde de kalır.
- **Sentetik durumlar** (`"sentetik": true`, 39/65): Savaşta o an doğal olarak görünmeyen durumlar için oyunun **kendi işaretleme şablonu** sayfaya eklenip ölçüldü. Her birinin `ornek_html` ve `isaretleme_kaynagi` alanı var. CSS gerçek, yalnız veri uydurma. Bunlar:
  - uçan sayı türleri
  - duyuru A/B ve boss uyarısı
  - açılış kartı
  - yenilgi ve beraberlik kartları
  - boss kartı ve boss çubuğu
  - usta vinyet
  - OTO ipucu
  - düşük can, boss, müttefik hedef ve durum simgeli baş üstü
  - mana yetersiz ve bekleme yuvaları
  - otomatik açık ve hız kapalı
- **Birim:** 1 CSS px = 2 Unity birimi, referans tuval 1760×812 (F1 ile aynı). `savas_duzeni.json` içinde 667×375 görüntüsünün tuvali 1334×750'dir (F1 kuralı).

## Ölçekleme: savaş HUD'u tek kurala uymaz (önemli)

`savas_jetonlari.json` → `genel.olcekleme`. Jeton değerleri 880×406 ölçümüdür.

| Rejim | Kural (kaynak) | Öğeler | Unity |
|---|---|---|---|
| `--g` ölçekli | `--g = 1,25 × min(boy/1080, en/2340)` (`v31-savas-hud.css:110`). Ölçüler 2340×1080 maketinde × `--g`. | oyuncu ve hedef kartı, dalga, parti rayı, çıkış, beceri çubuğu ve bilgi satırının konumu, boss çubuğu | Match=1 tek başına yetmez. En-boy oranı 2,167'den darsa ek çarpan uygulanır: `min(1, (en/boy) / 2,1667)`. 880×406'da çarpan 1,000; 667×375'te 0,821 (ölçüldü: kart 239,6 → 181,7 px). |
| Dar ekran basamağı | `html.narrow` = genişlik < 760 px (`orient.js:63`); kurallar `b3-g2.css:222-231` | beceri yuvası 50 → 44 px (ikon 44 → 40), kontrol düğmeleri 56 → 50 px, beceri çubuğu ortalanır, kart çubuk yazıları 11 px, duyuru 20 px | Ayrı düzen ön ayarı |
| Sabit px | — | baş üstü (88×22), uçan sayı (23 px), kart yazıları, `#bctl` 44×44 | CSS px × 2 |

## Taraf teması

- Mekanizma F1 ile aynı: `html[data-faction="sancak"|"ocak"]` ve halk paketlerinden gelen CSS değişkenleri (`--sv-lider`, `--sv-dusman`, `--sv-dalga`, `--sv-kadro`, `--sv-cember`, `--v13-*`, `--v15-*`).
- Savaş HUD'unda yapı iki halkta aynı; farklı olan sprite'lar. Halka özel sprite kullanan yerler:
  - oyuncu ve hedef kartı arka planı
  - portre çemberi
  - parti rayı
  - birincil düğme
  - yuvarlak kontrol düğmesi zemini (Kragmir'de 259×264, Elentha'da 232×222)
  - çıkış düğmesi
  - sonuç çerçevesi, sonuç düğmesi, ödül plakası, ışık halesi ve sonuç arka planı
- Halklar arasında renk ya da yazı tipi farkı yok. Ölçülen farkların hepsi görsel.

## Bileşenler

| Bileşen | Durumlar | Kök boyut (880×406) | Not |
|---|---|---|---|
| `oyuncu_karti` (#ystat) | normal, dusuk_can | 240×59 | Zemin `--sv-lider` 510×126, portre 120 maket px, çember `::after`. Ad Cinzel 600 31×g, çubuk yazısı Georgia 600 26×g, çubuk kenarı 2×g `#97794e`. |
| `hedef_karti` (#btgt) | normal, boss | 240×59 | Oyuncu kartının aynası; portre sağda, yazı sağa yaslı. |
| `dalga` (#bwave) | normal | 114×30 | `p35_hud_nameplate_pill` (F1 Ortak); Cinzel 600 33×g. |
| `ust_baslik` (#btop) | normal | gizli | HUD11 düzeninde 0×0. |
| `sira_seridi` (#border) | normal, boss | — | 7 portre; `.now` ve `.boss` çerçeveleri. |
| `parti_rayi` (#bparty) | normal | — | Tek kahramanda görünmez. |
| `kontrol` | normal, otomatik_acik, hiz_kapali | düğme 56×56, çıkış 44×44 | Simgeler `::before` maskesi (96×96 PNG). Yazı Georgia 800. |
| `bilgi_satiri` (#bwho) | normal | 520×27 | Inter 600 12 px. |
| `beceri_cubugu` (#skills) | normal | 414×66 | Satır 5×50 + 7 aralık. |
| `beceri` | temel, secili, kilitli, bos, mana_yetersiz, devre_disi, bekleme | 50×50 (ikon 44) | Seçili: kenar `#f0cf7a` + parıltı (`b3-g2.css:637`). Bekleme ve MP rozeti `em`, mana bedeli `i.mpc`. |
| `iksir` | can, mana, devre_disi | 50×50 | Sayı rozeti 18×18. |
| `birincil` (#bprim) | normal | gizli | Ölçüldü ama oyunda `hidden`. |
| `bas_ustu` (.hud) | oyuncu_aktif, dusman, dusman_hedeflenebilir, muttefik_hedef, durumlu, dusuk_can, boss | 88×22 | Can 70×8, mana 70×3, sıra dolumu 70×3, seviye rozeti 22×22. |
| `sayi` (.float) | 19 durum (aşağıda) | — | Cinzel 900. |
| `duyuru` (.banner) | oyuncu, dusman, boss_uyari | 880×48 | Taraf A/B rengi; `.p33-uyari`. |
| `acilis_karti` (.bopen) | normal | 440×96 | |
| `bitis_karti` (.bend) | zafer, yenilgi, beraberlik | tam ekran | `rays` ışınları. |
| `boss_karti` (.bosscard) | normal | 320×97 | |
| `boss_cubugu` (#bboss) | evre2 | 352×40 | Evre çizgileri. |
| `vinyet`, `usta_vinyet`, `parlama` | — | tam ekran | `parlama` canlı savaşta yakalanamadı (450 ms); yalnız sentetik ölçüldü. |
| `oto_ipucu` (.oto-tip) | normal | 210×57 | |
| `sonuc` (#modal .p25bres) | zafer, yenilgi | tam ekran | F1 v13 çerçevesi, kanatlı arma, yıldızlar, 3 ödül plakası, `v13_buton_*`. |

### Uçan sayılar (`sayi`)

Hepsi Cinzel 900. Kaynak: `oyun-son/css/temel.css:1981-1987` ve `kul-demir.css:171-172`.

| Durum | Sınıf | Renk | Boyut |
|---|---|---|---|
| hasar, hasar_kalkanli, himaye, efsun | `dmg` (+`efx-*`, `guard`) | #ffffff | 23 px |
| kritik, ofke | `crit` | #ffe27a | 31 px |
| zayif / zayif_kritik | `dmg weak` / `crit weak` | #7dffb0 / #b6ffd4 | 23 / 31 px |
| sifa | `heal` | #8dffb0 | 23 px |
| emildi / durum_kalkan | `shield` | #a8dcff | 23 / 13 px |
| durum_iyi, durum_kotu | `st good` / `st bad` | #ffffff | 13 px |
| iska ("Direndi") | `miss` | #d6d9df | 14 px |
| sureli_* , patlatma | `dot <s>` | #ffffff | 17 px |

- **Ezilen kurallar:** `temel.css:475-478` dosyasındaki `.efx-poison/flame/lightning/glacier` renkleri ve `dot`/`st` tür renkleri, daha özgül olan `#overlay .float` kuralı (`temel.css:1981`) tarafından eziliyor. Web oyunda bu sayılar **beyaz** görünür; dört efsun türü ayrıca ölçülerek doğrulandı. Unity'de birebir eşleşme için beyaz kullanılmalı. Renkli istenirse bu bir tasarım kararıdır.
- Gölgeler `text-shadow` olarak `css` ve `unity` alanlarında duruyor.

## Animasyonlar

**CSS keyframes** (`keyframes`, 17 tane): bwPulse, selGlow, tgtA, tgtB, lowHp, lowBar, g2BantGir, p33-nabiz, p33-acil, bopen, bline, bend, rays, bossIn, mvig, otoTip, kpLoot.
- Her birinde kaynak `dosya:satır` ve kareler var.
- Kullanan parçada `animation-name`, `-duration`, `-timing-function`, `-iteration-count` ve `-delay` alanları var. Tween'e doğrudan çevrilebilir.

**JS ile sürülenler** (`genel.animasyonlar_js`):

| Öğe | Süre / kural | Kaynak |
|---|---|---|
| Uçan sayı | 1,1 sn **gerçek zaman**. 70 px yükselme (doğrusal), ±15 px yatay kayma. Ölçek: ilk %15'te 0,6 → 1,2, sonra 1,0 (sıçrar). Son 0,3 sn sönme. Satırlar 21 px. Üst sınır ekran yüksekliğinin %20'si + 12 px. | `engine3d.js:296-318` |
| Duyuru bandı | 1500 ms (gerçek zaman) | `combat.js:275-282` |
| Açılış kartı | 2100 / hız ms | `combat.js:286-301` |
| Bitiş kartı | 2600 ms; sonuç paneli 1,6 sn oyun saati sonra | `combat.js:302-306, 970-975` |
| Boss kartı | çıkış 2300 ms, silinme 2900 ms | `combat.js:309-323` |
| Usta vinyet / parlama | 1400 ms / 450 ms | `combat.js:763, 137` |
| OTO ipucu | 3000 ms, ilk 3 savaş | `combat.js:51-62` |
| Yavaş çekim | özel yetenekte oyun saati ×0,25 | `combat.js:135` |
| Savaş hızı | `clock.scale` 1/2/3 | `combat.js:984-990` |

## Sprite'lar

Liste ve boyutlar `spritelar` bölümünde. Her girdide `web_kaynak` (paket@ofset+uzunluk ya da data/blob), `kullanan` ve `boyut_px` var.

- **Yeni (Savas/):**
  - Elentha ve Kragmir: kart zemini (510×126), portre çemberi (120×120), parti rayı (112×380), birincil düğme (292×128), yuvarlak kontrol zemini, ödül plakası (280×360), zafer ışık halesi (640×240).
  - Yalnız Elentha: nadir eşya parıltısı `p35_fx_ui_nadir` (1536×192). Kragmir'in ödülünde nadir eşya yoktu, bu yüzden Kragmir için ölçülemedi.
  - Ortak: iksir can/mana (128×128), üç kontrol maskesi (96×96), tarama ve zafer FX şeritleri, zafer ve yenilgi kanatlı arması, dolu yıldız, akçe ikonu, XP kalkanı, `v13_buton_ikincil_dilim28_60`.
- **F1'den yeniden kullanılanlar** (kopyalanmadı):
  - `Elentha|Kragmir/v13_ana_cerceve`, `v13_buton_birincil`, `v13_kapatma_dugmesi`, `Arka/v15_baskent_pencere_arkasi`
  - `Ortak/p35_hud_nameplate_pill`, `Ortak/v13_buton_ikincil`
- **İçerik görselleri (kopyalanmadı):** kahraman ve yaratık portreleri, sıra şeridi portreleri, ödül eşya ikonu. Kaynakları `icerik_gorselleri` içinde.
  - Yaratık portreleri web'de 2B poz paketinden (`b2d`) ya da `mobImg`'den gelir. Unity'de birimler 3B olacağı için portreler ya 3B'den çekilmeli ya da ayrıca sağlanmalı.
- **Dokuz dilim:** Sonuç düğmesi (`v13_buton_ikincil`), F1'deki girdiden farklı bir dilimle çiziliyor: `28 60 28 60` (border_LBRT 60, 28, 60, 28). F1 girdisine dokunmamak için doku `_dilim28_60` adıyla ayrı dosyaya kopyalandı. Diğer `border-image` kullanımları (v13 ana çerçeve, birincil düğme) F1'deki girdilerle aynı dilimi kullanıyor. Bunlar için ekleme gerekmedi.
- **Durum simgeleri:** `STATUS[].icon` karakterleri TMP'nin varsayılan yazı tipinde çoğunlukla yok (emoji, ⛓ ⤓ ❖ …). Bu yüzden PNG olarak çizildi. İyi ve kötü zemin rengi simgeye pişmiş durumda. `durum_ikonlari` içinde karakter, kod noktası, ad ve iyi/kötü bilgisi var.
  - Emoji görünüşü Noto Color Emoji'dir. iOS'ta web, Apple emojisi gösterir.

## Unity notları

- **Katmanlar** (`genel.katman_sirasi`): `#stage` → `#overlay` (baş üstü, sayılar, bant, kartlar) → `#battleUI` (sabit HUD) → `.flash` → `#modal`. Öneri: dünya bağlı göstergeler ayrı tuvalde, sabit HUD ayrı, sonuç modalı Overlay'de *(tahmin)*.
- **Hedef işaretleri:** Görüntülerdeki kırmızı ve sarı halkalar 3B sahnenin parçası (yer halkası). HUD'daki karşılıkları baş üstünde `.targetable`/`.ally`/`.active` sınıfları ve `tgtA/tgtB/bwPulse` animasyonları.
- **Pişmiş efektler:** F1'deki gibi gölge ve gradyanlar `css` değeri olarak duruyor; ayrı görsel üretilmedi *(tahmin: Unity'de shader ya da 9-dilim gölge gerekebilir)*.
- **Yazı tipleri:** F1 ile aynı (`tasarim_jetonlari.json genel.yazi_tipleri`). `--display` = Cinzel. "Inter" bildirimi F1'deki eşlemeyle Source Serif 4'e gider.

## Tahminler (JSON'da "(tahmin)": 5)

1. `_aciklama`: genel not.
2. `genel.katman_sirasi.unity_onerisi`: tuval bölmesi.
3. `genel.olcekleme.sabit_px.unity`: 667×375'te sabit px öğelerin %8 büyük kalmasının kabul edilebilir olduğu.
4. `genel.animasyonlar_js.ucan_sayi.unity_onerisi`: `unscaledDeltaTime`.
5. `genel.pisirilmis_efektler`.

Bunların dışındaki her değer ölçüm ya da kod okumasıdır.

## Riskler ve açık noktalar

- **Unity'de hiçbir şey çalıştırılmadı.** İçe aktarma, dokuz dilim ve SSIM karşılaştırması doğrulanmadı.
- **Grafik kademesi:** Ölçüm `mid` kademesinde. Gerçek telefonlarda kademe `low` olabilir; o zaman vinyet ve ışın animasyonları kapalıdır (`kaynak.html:2216-2219`).
- **Rastgelelik:** Savaş tohumu her oturumda değişir. Sayılar, yerleşim ve konumlar görüntüden görüntüye farklıdır (ör. hasar 29/30/31).
  - 3B izdüşümüne bağlı öğelerin (baş üstü, sayılar) konumu sabit değil.
  - Karşılaştırmada bu öğeler maskelenmeli ya da `_yalnizhud` görüntüsünde düşük ağırlıkla değerlendirilmeli.
- **Sentetik durumlar:** 39 durum ve yenilgi paneli sentetik ölçüldü. CSS gerçek, ama bu durumların canlı savaşta aynı göründüğü ayrıca doğrulanmadı.
- **667×375 için jeton çıkarılmadı:** Yalnız dikdörtgenler var. Dar ekran farkları kaynak satırlarıyla `genel.olcekleme` içinde listelendi.
- **Ezilen renk kuralları:** Efsun, sürekli hasar ve durum sayılarının beyaz olması web'in **mevcut** davranışı. Muhtemelen istenmeyen bir CSS çakışması.
- **`border-image` ölçekleme:** Sonuç düğmesinde kenar kalınlığı (9/18 px) dilimden farklı (28/60). Bu, eşit olmayan bir ölçekleme. `dokuz_dilim.json` içindeki `ppu_carpani` [1,556, 1,667] Unity'de tek bir PPU ile birebir karşılanamaz.
- **Oto ipucu ve Başarım bildirimi:** Bitiş ve sonuç anlarında beliren "Başarım" bildirimi (sol üst) HUD'a ait değil, ölçülmedi.
