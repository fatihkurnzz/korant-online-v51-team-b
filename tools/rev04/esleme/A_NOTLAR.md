# REV04 · Kategori A (yetenek / durum / iksir / para / taş simgeleri) — analiz notları

12.12.2026 · yalnız analiz. `oyun-son/` değiştirilmedi, paketleyici çalıştırılmadı, commit yok.
Çıktılar: `yetenek.json` (203 satır), `simge.json` (66 satır), bu dosya.
Kontak föyleri (bakılan görseller): `/tmp/claude-0/s/333146627877/scratchpad/rev04/ajan_a/`
(`foy_01..13.png` = yeni 256 | bugünkü oyun ikonu yan yana; `oneri_1..3.png` = önerilen çapraz eşleme | bugünkü ikon;
`foy_kullanilmayan.png`, `foy_durum.png`, `foy_iksir.png`, `foy_para.png`). Üreten betikler aynı klasörde (`foy.py`, `foy2.py`, `foy3.py`, `yaz_yetenek.py`, `yaz_simge.py`).

Hükümler föylerde ~176 px (öneri föyünde 112 px) görünümle verildi; 203 yetenek görselinin tamamı ve 25+25+para/taş görselleri gerçekten açılıp bakıldı. Emin olmadığım yerler satır notunda "ADAY / emin değilim" diye yazılı.

## 1. Bugünkü yükleme hattı (dosya:satır)

### Yetenek ikonları
- Kaynak: `oyun-son/js/gorsel-png.js` — `_tasarim/araclar/gom.py` + `tarif/yetenek.json` üretir (OTOMATİK). 241 anahtar = 38 NPC/sahne/Mini Dizi + **203 yetenek** (anahtar = `shared/skills.js` kimliği). Yetenek görselleri **112×112 WebP q78**; tarifteki kaynak PNG yolları eski bir oturumun scratchpad'ine bakıyor (artık yok) → `gom.py` ile yeniden üretilemez.
- Yayın: `tools/paket/paketle.mjs:171-181` "İkili görseller" → `GORSEL` türü `karma`. Yetenekler aile paketine girer: `img/ik/gorsel-y-<aile>.bin`, aile = `ates|buz|hancer|hucum|iz|kutsama|lanet|ofke|sifa|siper|x|yay|yildirim`, kalan her şey `temel` (w_/r_/p_/m_ temel+k, bütün `*_um*`) (`paketle.mjs:179`). Dizin `js/ikili-dizin.js` → `GORSEL.dizin[id] = [aile, ofset, uzunluk]`, `GORSEL.paket[aile] = adres?v=karma`. Baytlar kaynakla aynı (yeniden kodlama yok, `paketle.mjs:206`).
- Çalışma zamanı: `js/sahne.js:14-31` (`gorsel()`, `aileYukle`, Blob dilimi → `blob:` adres; aile inince `dd-gorsel` olayı).
- Tek giriş noktası: `js/skill-icons.js:219` `skillIcon(id)` → sıra: (1) V15 istisnası `V15_BECERI` (`skill-icons.js:217`: Kragmir'de `w_basic` → v15 `beceri-w-basic`), (2) `GORSEL` boyalı kart `<img class="yico-png">`, (3) `SKILL_ICONS[id]` SVG siluet.
- Kullanım noktaları: savaş çubuğu `js/combat.js:528` (`#skills .skill > span`), kısayol çubuğu `js/hud17.js:23` (`.hb-slot`), yetenek ağacı `js/ui-yetenek.js:21,63` (`.yt-ic`, `.yt-ti`), parti/sınıf `js/ui-party.js:94`, `js/ui-sinif.js:19` (`.sico`), `js/ui-pvp.js` (içe aktarır).
- Boyut: savaş yuvası `132 × --g` tasarım pikseli, içteki span %80 (`css/v31-savas-hud.css` üretilmiş kural) → 880×406'da ≈ 40 CSS px ≈ 106 aygıt px (dpr 2,66); ağaç ayrıntısı `.yt-dh .yt-ic` 42 px; kısayol 36 px; `.yt-ti` 20 px. `img.yico-png` `object-fit:cover`, %100 (`css/duzen.css:193-196`). **128 px türev yeterli; 256 çalışma zamanında gereksiz.**
- REV04 iskeleti hazır: `js/rev04.js` (`r4Url(anahtar) || <eski>`; anahtar `yetenek:<id>`), `tools/rev04/paketle.py` (kategori `yetenek`, `simge` tanımlı; `kirp`/`boyut` destekli), `js/rev04-dizin.js` henüz boş.

### Durum (buff/debuff) simgeleri
- Bugün **görsel yok**: `shared/content.js:134-162` `STATUS[k].icon` Unicode glif/emoji. Çizim: `js/combat.js:379` (`#overlay .hud .sts > i`, yükseklik 12 px, yazı 8,5–11 px: `css/temel.css:1972`, `css/p35-v16.css:191`), yüzen metin `combat.js:633,646,651,654,655,829,834`, Rehber tablosu `js/ui-rehber.js:83`. 26 durum anahtarı.
- Yeni 25 görseli kullanmak **kod değişikliği** ister (glif → `<img>`); 12 CSS px'lik rozet için 64 px türev yeter.

### İksir / örs taşı / kaynak / para
- İksir: `shared/mana.js:24` `POT.hp`, `POT.mp` (yalnız iki tür). `js/iksir.js:5` `potSvg` → `esyaUrl('iksir-can'|'iksir-mana')` (`js/esya-png.js`, 128 px, `_tasarim/araclar/esya-gom.py`); savaş düğmesi `js/combat.js:539`; raf `js/ui-town.js:348,364`. Büyük döşeme: `riBuyuk('iksir_can'|'iksir_mana')` → V15 `ikon-can-iksiri-kaideli` / `ikon-mana-iksiri-kaideli` (`js/icons.js:101`).
- Satır içi kaynak simgesi `ri(kind)` `js/icons.js:92`: `svg(kind)` = `RES_PNG` (stone0/1/2 → esya-png `tas-kaba/ince/usta`, `icons.js:82`) → `uiIcon` (`js/item-icons.js:256-339` `UI_ICONS`, game-icons SVG) → yerel SVG. CSS üstüne boyar: `.ri-akce/.ri-energy/.ri-gem/.ri-san` → `--kdg-simge-{akce,enerji,yakut,san}-kirp` (KD ortak paketi; `css/kul-demir.css:727-732`), `.ri-toz` → `--c-toz` = KD `simge-ors-tozu-<halk>` (`kul-demir.css:649,664,733`).
- Büyük ödül simgesi `riBuyuk/ribUrl` `js/icons.js:97-110` (`RIB` tablosu): V15 ortak paketi (`ikon-kaba/ince/usta/usta-isi-bilegi-tasi`, `ikon-ugur-muskasi`, `ikon-ors-tozu-kesesi`, `ikon-xp-kalkani`, `ikon-kulce`, `ikon-nal`, `ikon-ors`, `ikon-yedinci-gun-sandigi`, iksirler) ve V13 kiti (`ikon-akce`, `ikon-yakut`, `ikon-enerji`, `ikon-onur-madalyon`, `odul-sandigi-kapali`, `tas-yemini-muhur`). **Tav Közü (`ember`) için boyalı karşılık yok** (`icons.js:103` yorumu).
- HUD başlıkları: `css/v51-hud21.css:68-70` `--h21-akce/-yakut/-enerji` (`js/v51-hud21-png.js` → halk dosyaları, `tools/hud21-gom.py`); yuvalar kare değil (68/84, 73/80, 82/93). Eski HUD: `js/v51-hud11-<halk>.js` (akce, enerji, yakut, sandik), KD `kaynak-sayaci-*-<halk>`.
- Element taşları: `js/p24-ekran-png.js` → `P24.gem_kor|gem_ayaz|gem_simsek` (`img/ik/p24/…`, ~248×261 **RGB opak**), Kader Çarkı `js/ui-town.js:488`; satır içi `shard_kor/ayaz/simsek` `UI_ICONS` SVG (`item-icons.js:271`), ad eşlemesi `js/ui-kaplama.js:119`.
- Etkinlik simgeleri: kapı penceresi `js/ui-battle.js:51,111,126,129,144-145` `med('akin'|'siege'|'banner')` = kod simgesi (`js/ui-core.js:118`); boyalı etkinlik rozeti kancası yok. `tools/dosya/gorsel_paketle.mjs` yalnız p27/p28 takımlarını (yakut paketleri, Han, Ahır, Anıt) paketler; A kapsamıyla ilgisi yok.

## 2. Yetenek tablosu denetimi (203 satır)

Teknik: 203/203 kimlik `shared/skills.js` ve `GORSEL.dizin` ile birebir; 406 dosyanın tamamı var; hepsi 256×256 / 128×128 **RGB** WebP; her 128, kendi 256'sının küçültülmüşü (ortalama mutlak fark ≤ 3,39/255; eşik 6); 203 farklı SHA; yollar ve SHA'lar `01_TUM_KAYNAK_DOSYA_SHA256.csv` ile eşit. CSV'deki `ANA_PAKET/` öneki = `EK_URETIM/`, öneksiz yollar = `KAPANIS/`.

Semantik (CSV'nin olduğu gibi uygulanması hâlinde):

| grup | UYGUN | ŞÜPHELİ | UYUMSUZ |
|---|---|---|---|
| korunan132 | 45 | 34 | 53 |
| yeniden42 | 2 | 10 | 30 |
| yaratik29 | 28 | 1 | 0 |
| **toplam** | **75** | **45** | **83** |

- 14 öncelikli aday: **14/14 UYUMSUZ** (ör. okçu ustalarına hançer, Inferno'ya tipi, Iron Body'ye kılıç, Resurrection'a mor kristal, Blessing of Light'a zincirli kum saati).
- "Yeniden eşlenen 42" yeni çizim değil: 42 dosyanın tamamı EK6'daki `*_extra_*` (21), çakışan `*_mag_m*/*_atk_m*` (20) ve `kutsama6` (1 → `lanet16`) dosyalarının **bayt kopyası**; eşleme konuya göre değil sıra numarasına göre yapılmış.
- Asıl bulgu: sorun 42 ile sınırlı değil. EK6 görselleri oyunun kimlik sırasından kaymış bir listeye göre adlandırılmış; **"korunan 132"nin 53'ü de UYUMSUZ**. Kalıplar:
  - Büyücü: `buz1..8` dosyalarının hepsi yıldırım; `yildirim5..9` dosyaları buz; `yildirim1,2` ateş; gerçek `buz6,7,8` görselleri `boran_um1`, `boran_um2`, `m_um1` adında; gerçek `boran_um1,2` görselleri `alaz_um1,2` adında; asa ustalığı görseli `yildirim3` adında.
  - Suikastçı: `iz1..9` dosyaları ok yetenekleri (aslında `yay6..13` + `nisanci_um1`); `yay1..7` dosyaları iz/gizlilik yetenekleri (`iz2,4,5,6,7,8,9`); `hancerN` dosyaları çoğunlukla `hancer(N+2)` konusunu çiziyor; `r_k1`↔`r_k2` yer değiştirmiş.
  - Savaşçı/Şifacı: usta dosyaları yol çiftleri arasında karışık (sur ↔ yaran, otacı dosyaları lanet görünümlü), `kutsama` zırh/can güçlendirmeleri birer sıra kaymış.
- Yaratık 29: tamamı konuya uygun; yalnız `x_stab` ŞÜPHELİ (zehirli yılan; yetenekte zehir yok).

### Öneri: kaynaklar içinde yeniden eşleme (yeni çizim gerekmeden)
`yetenek.json` `oneri` alanı her UYUMSUZ/ŞÜPHELİ satır için şunlardan biridir:
- `CAPRAZ <yol>`: başka bir kimliğin yetkili dosyası, konu olarak bu yeteneğe uyuyor. 98 satır (4'ü `ISTEGE_BAGLI`: kendi eşlemesi uygun, yalnız dosyası başka kimliğe önerildiği için yedek gösterildi).
- `EK6_SERBEST <yol>`: EK6'da oyunda olmayan adla duran, extra/çakışma OLMAYAN dosya. 5 satır (`kutsama5`→kutsama4, `kutsama8`→kutsama18, `kutsama10`→kutsama13, `p_m_m1`→lanet10, `siper9`→siper3).
- `eski`: kaynaklarda uygun görsel yok → bugünkü oyun ikonu (G6, `gorsel-png.js`) geçici yedek. **11 satır.**
- boş: 18 ŞÜPHELİ satır için daha iyisi yok; yeni görsel kabul edilebilir düzeyde, karar entegratörün.

Öneri kümesi tutarlı bir permütasyondur (betikte doğrulandı): hiçbir dosya iki kimliğe önerilmedi; dosyası alınan her kimliğin kendi önerisi var. **Parça parça uygulanırsa çift kullanım doğar; ya küme olarak al ya da zinciri izle.** Öneriler `oneri_1..3.png` föylerinde bugünkü ikonla yan yana ikinci kez gözden geçirildi. Görece zayıf kalan öneriler (ŞÜPHELİ düzeyinde uyum): `hancer7` (zehirli hançer), `yildirim3` (büyü çemberi), `kutsama11` (taç), `kutsama13` (aslan güneşi), `sur_um3` (demir kalp), `w_k3` (çapraz kılıçlar), `hucum9` (alevli kılıç), `iz8` (kızıl hançer), `lanet13` (rün çemberinde kılıç).

"37 extra ve 10 çakışma yeniden kullanılmaz" kuralı: önerilerde EK6'nın `*_extra_*` ve çakışan adlı dosya yolları HİÇ kullanılmadı; `CAPRAZ` yolları KAPANIS'ın kanonik adlı kopyaları ya da EK6'nın gerçek kimlik adlı dosyalarıdır. Yine de KAPANIS kopyaları o dosyalarla bayt eş olduğundan, kuralın "bu görseller başka kimlikte de kullanılmaz" diye okunup okunmayacağı entegratör kararıdır. O okuma seçilirse çapraz önerilerden KAPANIS kaynaklı olanlar düşer ve `eski` sayısı artar.

### Gerçek sanat eksiği (öneri kümesi uygulansa bile yeni REV04 görseli olmayanlar) — 11 kimlik
`hucum3` (Shear), `hucum8` (Prick), `hucum14` (Sword Dancing), `ofke3` (Rise, pasif can), `ofke5` (Outrage, kendine kalkan), `siper8` (Sacrifice, müttefike şifa), `kutsama7` (Heapness, can artışı), `kutsama15` (Crushing Blow), `lanet15` (Shadow Blast), `lanet16` (Curse Wave), `sifa8` (Group Complete Heal).
Öneri kümesi uygulanmazsa (CSV aynen): 83 UYUMSUZ kimliğin tamamı eski ikonda kalmalı; ŞÜPHELİ 45 için karar gerekir.

### Kullanılmayan EK6 dosyaları (bilgi)
- Serbest, önerilmeyen 5: `m_m_m1` (yere düşen şimşek), `siper10` (öfkeli kızıl göz), `siper11` (kopan zincirler), `siper12` (kızıl balta/teber; `hucum8` için zayıf aday), `siper13` (kükreyen aslan).
- Yasaklı 16 extra (kullanılmadı): mage 44–50 (buz kalkanı, girdap, yörüngeli küre, üç element üçgeni, kum saati, kuyrukluyıldız, büyü kitabı), rogue 46–50 (zehirli hançer, yeşil ayak izleri, nişangâhta baykuş gözü, ayı kapanı, sis bombası), warrior 47–50 (kızıl kadeh, parlayan yumruk, kızıl sancak, örs-çekiç).

## 3. Durum / iksir / para / taş (`simge.json`)

- **Durum 25: dosya adları içerikle uyuşmuyor** (yetenek setindeki aynı kayma). 25'in yalnız 2'si adıyla uyumlu (`01 atk_up`, `02 def_up`). Eşleme içeriğe göre yapıldı: 22 görsel bir `STATUS` anahtarına bağlandı (6'sı "ADAY, emin değilim": 04→critUp, 08→hpUp, 14→weakP, 23→mark, 24→hpDown, 07→ward/resUp), 3'ü "kullanım noktası yok" (uyku, körlük, bağışıklık). Karşılığı olmayan oyun durumları: `guard`, `provoked` (taunt ile ortak aday), `rot`, `resUp` (ward ile ortak aday). Hepsi RGB, çerçeve pişmiş; 128 ve 64 px.
- **İksir/örs/cevher/etkinlik 25: adların çoğu içerikle uyuşmuyor** (uyumlu olanlar: 01, 08, 11, 13; kısmen 12, 24). Kullanılabilir karşılıklar: 01→can iksiri, 03→mana iksiri (adı `hp_large`), 06→**Tav Közü** (adı `pot_energy`; oyunun bilinen boyalı eksiğini kapatır), 07→Uğur Muskası (adı `antidote`), 11/13→Kaba/Usta bileği taşı, 12→İnce taş ŞÜPHELİ (altın damarlı; oyunda mavi), 18→anahtar, 19→sandık (açık), 20→nal; etkinlik adayları 21→Sancak Savaşı, 22→Avcı Seferi, 23→Akın, 24→Meydan, 25→berat (son dördü emin değil). Kullanım noktası yok: 02, 04, 05, 08, 09, 14, 15, 17 (ayrıca 10, 16 kanca doğrulanmadı). Hepsi RGB, kare çerçeve pişmiş → satır içi `ri()` için uygun değil.
- Para/HUD: `F09_1 örs tozu` ve `F09_2 külçe` TABAN sürümünde beyaz hale görüldü → EK1 `f09_*` kullanılır. `F09_3 yakut`, `F09_4 şan` TABAN; `F09_5 akçe`, `F09_6 enerji` EK1 (128/256/512). `F08_4` TABAN ejderha → EK1 Karadun V2 kullanılır. Hepsi RGBA saydam.
- Taşlar: `gem_kor/ayaz/simsek` KAPANIS, 256 RGBA; oyundaki `P24.gem_*` ile aynı kimlik.
- Kapsamda olup görsel gelmeyen kaynak türleri: `ore` (cevher), `mark`, `seal`, `nisan`, `ticket`, `xp`, `stone3` (Usta İşi) — mevcut (V13/V15/kod) simgeleri kalır.

## 4. Entegratör için tuzaklar

1. **Dosya adı = içerik varsayma.** Yetenek, durum ve iksir setlerinin üçünde de adlandırma kaymış; `YETENEK_203_KESIN_ESLEME_TABLOSU.csv` yalnız dosya varlığını kanıtlar. `yetenek.json`/`simge.json` hükümleri esas alınmalı.
2. **Çift çerçeve.** Yeni yetenek ikonlarının hepsinde taş/bronz kare çerçeve görsele pişmiş (kenardan yaklaşık 20–24 px, ölçülmedi); oyun kendi yuva çerçevesini ayrıca çiziyor (`--sv-hazir`, span %80) ve eski kartlar çerçevesizdi ("kenarlardan 16 px boş"). `paketle.py` `kirp` ile iç alan kırpılmalı ya da yuva çerçevesi kapatılmalı; karar görsel ölçümle verilmeli. Üç ayrı çerçeve stili var: sınıf ikonları (düz köşe), `x_*` (kemik köşeli), durum (ahşap).
3. **Saydamlık yok.** Yetenek, durum ve iksir setleri RGB; para/HUD/taş/etkinlik RGBA.
4. **V15 istisnası önce gelir:** Kragmir'de `w_basic` V15 `beceri-w-basic` kartını çizer (`skill-icons.js:217-219`). REV04 `yetenek:w_basic` eklenirse sıra bilinçli seçilmeli (halk kimliği kaybolmasın).
5. **Yedek zinciri:** `r4Url('yetenek:<id>') || GORSEL` yazılırsa `eski` satırları kendiliğinden bugünkü karta düşer; kanon tablosuna UYUMSUZ kimlik için satır KONMAMALI (fail-closed "eksik zorunlu varlık" denetimi bu 11 kimliği izinli eski listesine almalı).
6. **`gorsel-png.js` yeniden üretilemez** (tarif kaynakları kayıp); dosyayı elle düzenleme, REV04 katmanını üstüne koy.
7. **Aile paketi:** bütün `*_um*`, temel ve `_k` yetenekleri `temel` ailesinde; REV04'te paket bölümü ayrıysa savaş başında gereksiz indirme olmasın.
8. **Taşlar:** yeni `gem_*` saydam 256×256, eskisi opak ~248×261; Kader Çarkı dilimi/kartı opak zemine güveniyorsa görünüm değişir. 128 türevi yok.
9. **HUD yuvaları kare değil** (`v51-hud21.css:68-70` `--cw`, `aspect-ratio`); kare akçe/enerji görseli için oranlar yeniden ölçülmeli. `.ri-toz` ve KD sayaçları halka özel iki görsel bekler, yeni görseller tek.
10. **Durum simgeleri için kanca yok;** 12 CSS px'lik `.sts > i` rozetinde çerçeveli boyalı görsel okunmayabilir (11 px kuralı). Uygulanacaksa önce tek durumla 880×406 ve 667×375'te denenmeli; ADAY işaretli 6 eşleme 128 px'te yeniden bakılmadan bağlanmamalı.
11. İksirlerde iki ayrı kullanım var (esya-png 128 px savaş düğmesi + V15 kaideli döşeme); yeni görsel çerçeveli kare olduğundan ikisine aynı dosya uymayabilir.
12. `boran_um1` adı "Blizzard" ama verisi **yıldırım** hasarı + Yavaşlık (`shared/skills.js`); hüküm veriye göre verildi. Yetenek adları KO kökenli İngilizce; TR adlar `js/adlar-tr.js` dil katmanında (denetimde `skills.js` adı ve `describe()` metni kullanıldı).
