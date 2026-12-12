# REV04 Kategori E — sahne/harita, UI kiti, etkileşim noktası, İlk Alım Paketi notları

Yalnız analiz. `oyun-son/` içinde hiçbir dosya değişmedi; paketleyici koşmadı; commit yok.
Kaynak kökü (salt okunur): `/tmp/claude-0/s/333146627877/scratchpad/rev04/kok/{TABAN,EK_URETIM,KAPANIS}`.
Tablolar: `sahne.json` (89 kayıt), `ui_kit.json` (17 parça + 10 PNG ikizi), `etkilesim.json`.
`sahne.json` içindeki `kaynak` alanı kaynak köküne göre görelidir. sha256 ve ölçüler dosyadan hesaplandı
(kaynak paketlerinde hazır sha listesi yoktu). Bütün hükümler görsel föylerde GÖRÜLEREK verildi
(föyler: `/tmp/claude-0/s/333146627877/scratchpad/rev04/ajan_e/*.jpg`, geçici).

Dal: `team-b/batu-devam`. Satır numaraları bu dalın bugünkü hâline göredir.

## 1. Mevcut sahne hattının haritası

### 1.1 Başkent / Yemin Pazarı / Klan Obası (hub2d "sehir2": tek fotoğraf + yüzde etiket)
- Veri dosyası `js/hub2d-data.js` YOK; yerine `js/hub2d-grafik5-veri.js` (`js/hub2d.js:8-9`).
- `js/hub2d.js:212-216` S2_IRK (eski başkent noktaları), `:267` S2_BG11 (v11 1920×1080 + 20:9 2400×1080),
  `:268-270` S2_IRK11 (v11 başkent etiketleri), `:250` S2_BG, `:252` S2_CARSI_BG, `:254` S2_KLAN_BG.
- `js/hub2d.js:225-237` S2_YER: `carsi` 11 nokta (R2(x,y), 1376×768 referans pikseli), `klan` 10 nokta (yüzde).
  `:234` yorumu: obadaki sağ ön demirci ve sağ üst çeşme/mangal bugün etiketsiz DEKOR.
- `js/hub2d.js:313` S2_CARSI_FIGUR (Yashka ayrı figür: x 54.1, y 67.8, h 9.6); `:155-160` NPC_HAR (eski 2340 yolu).
- `js/ui-hub.js:61-62` BUILDINGS2, `:72` CARSI, `:75-77` CARSI2, `:81` npcs(), `:97-99` KLAN, `:101` blds(),
  `:104` ACT.klanTab, `:114` ACT.gateMenu, `:131` ACT.portalMenu (kartlar `:133-136`), `:143-145` tc* tezgâhları,
  `:228` h21Yerlesim (etiket kaçınması), `:645` ACT.building.
- `js/ui-klan.js:21-28` sekmeler (hq, genel, uyeler, hazine, gorev, dukkan, sancak, av, hisar), `:48` ACT.clan.
- Dosyalar: `sahneler/baskent_<halk>.webp` 1536×864, `_v11` 1920×1080, `_v11_20x9` 2400×1080;
  `sahneler/yemin_pazari.webp` 1600×893; `sahneler/klan_obasi_<halk>.webp` 1376×768.

### 1.2 İç mekânlar
- `js/ic-mekan.js:24-47` MEKAN: han, ahir, taht, karaborsa, maden, klan, ors (`dosya: 'yemin-pazari/ors'`),
  zafer (`yol: 'sahneler/zafer_aniti.webp'`, `oran: 512/217`). Her kayıtta `np` (NPC dokunma noktası),
  `fx` (ateş/fener/kor parçacık noktaları), klanda `arma` (klan arması bindirme), örste `kv` (kıvılcım).
  Koordinatlar 0–1 ve resmin oranına bağlı (varsayılan 1584/672 = 2,357).
- `js/ic-mekan.js:3`: "NPC'ler görselle tek parçadır: ayrı sprite YOK". Yine de Han'da `js/ui-han.js:49`
  V15 `han-hanci` ayrı katmanı var; `:59` V15_MEKAN (ahır sancak `ahir-sicak-isik`), `:62` mekanYol.
- Dosyalar: `interiors/<elentha|kragmir>/<han|ahir|taht-salonu|karaborsa|maden|klan-karargahi>/bg.webp`
  ve `interiors/yemin-pazari/ors/bg.webp` — 13 adet, hepsi 1584×672.

### 1.3 Savaş zeminleri
- `js/savas-arka.js:16-29` BGS (`sah('<dosya>', hi, ky)`; `hi` = resimdeki zemin kenarı gözle ölçülür,
  `ky = ((hi+0.01)*1018 − 0.53*862)/156`), `:36-50` ZEMIN_TON, `:56` ZONE_BG (1 vahran, 2 kulgecit,
  3 kizilbahar, 4 sisli), `:58` PVP_BG/BOSS_BG, `:60` ZINDAN_BG (well→zkuyu, rift→zyarik, seal→zmuhur,
  kule→zkule, depth→zocak, clanboss→obaavi, baskin→bossmag), `:72-76` KIND_BG (eski gömülü 10 resim),
  `:87` pickBg, `:140` sahUrl. Tuval 1824×862, cover + alt ayna.
- Savaş sonucu zemini: `css/p29-savas.css:4,9,16` (`savas_sonuc_arkaplan`, zafer ve yenilgi ORTAK).
- Öğretici savaşı: BGS.orman (`p26-orman-png.js`), `--sc-koru-*` ile ilgisi yok.

### 1.4 Diğer kullanım noktaları
- Diyar Haritası: `js/ui-dunya.js:302` DIYAR_URL, `:305` ZHIT, `:306-311` ZPIN (2336×1752 piksel);
  `js/ui-battle.js:56-59` GATE_MAP + GATE_MX {1:71, 2:96, 3:44, 4:21}; `js/ui-hub.js:506,619,667` diyarMap.
- Karakter seçimi/oluşturma/Karakter penceresi: `js/karakter-sahne.js:291-294` (BG, BG_ODAK),
  `css/p28-arka.css:3-5` (`--kx-stage`), `js/ui-kahraman.js:46`.
- Balık Tut: `css/p29-mekan.css:4`, `css/p33-kabul.css:91`. Zafer Anıtı: `css/p31-atmosfer.css:8`,
  `css/p28-binalar.css:13`. Keşif: `css/v51-kesif.css:17`, `js/ui-kesif.js:97,189`.
- Zindan kartları: `js/ui-zindan.js:18` ZSAHNE, `:22` ZKART.
- Destan: `js/destan-medya.js:5-9` (hall/field/mist/red/c), `:13-20` destanMedia; `js/ui-destan.js:23`;
  `js/ui-ayarlar.js:89` (taht salonu önizlemesi). Bölüme özgü illüstrasyon yuvası YOK.
- `--sc-*` sahneleri: `js/sahne.js:6,43` → `img/ik/gorsel/*.webp` (1600×738): koru-sancak, koru-ocak, maden,
  dipsiz-kuyu, yeralti-ocagi, balik-tut, kristal-nobeti, dunya-baskini, minidizi-01..10.
  Kullanım `css/duzen.css:202-218`.
- Afişler: `js/ui-hisar.js:9` HISAR_BAN (iki halk TEK görsel), `js/ui-klan.js:258,296`,
  `js/ui-karaborsa.js:8-9`, `js/ui-odeme.js:188-189` (`--kv-ban`, üstüne metin biner),
  `js/ui-baskin.js:19-21`, `js/ui-nobet.js:22-25`, `js/ui-sunucu.js:28-29,62` (`p24Img('ban_sunucu_vs')`),
  `css/p27-savas.css:19-21` (img/p27/card_sefer|card_hizli_av|card_meydan, 960×540).
- P24 paketi (`img/ik/p24`, 43 anahtar): `ban_kervan, ban_karaborsa, ban_hisar_ocak, ban_hisar_sancak`
  bugün ÇAĞRILMIYOR (canlı afişler `sahneler/banner_*`); yalnız `ban_sunucu_vs` canlı.
  `map_carsi, map_klan_*` artık inmez.
- Açılış: `img/korant-acilis.jpg` (`css/p23-giris.css:8`, `css/d23-yazi.css:3`, `css/b3-g4.css:596`).

### 1.5 Korunan 42 sahne sayımı
`sahneler/` 33 dosya = 29 özgün + 4 v11 türevi (baskent_*_v11, _v11_20x9); `interiors/` 13 bg.webp.
`img/ik/gorsel/*` (koru-*, dipsiz-kuyu, yeralti-ocagi, kristal-nobeti…) bu 42'nin DIŞINDADIR.

## 2. Kaynak ↔ oyun özeti (ayrıntı sahne.json)

| Küme | Adet | Sonuç |
|---|---|---|
| TABAN F01–F07 (2400×1029) | 7 | 5 korunan yerine aday, 2 karşılıksız yeni yer (F03, F04) |
| TABAN Parti1 UI paftaları | 18 | hepsi UYUMSUZ (yazılı maket; varlık değil) |
| TABAN Parti2 temiz mekân P016–P025 | 10 | hepsi korunan yerine aday |
| TABAN Parti2 levhalar P031–P075 | 8 | kategori E dışı, UYUMSUZ |
| Destan illüstrasyonu (PILOT 5 + Parti A 3) | 8 | Destan V2 görseli değişir → aday, karar sende |
| EK7 hub haritaları | 3 | sahne yeniden üretilmez → kullanılmaz |
| EK7 iç mekân | 10 | korunan yerine aday (oran + figür sorunları) |
| EK7 karakter seçimi | 2 | aday |
| EK7 savaş/etkinlik | 5 | aday |
| EK7 zindan | 5 | 1 aday, 4 şüpheli (kimlik eşlemesi yok) |
| KAPANIS/04 | 6 | 2 aday (Diyar, Zafer Anıtı), 3 şüpheli, 1 UYGUN (koru-ocak) |
| KAPANIS/05 afiş + kristal | 7 | 4 aday, 2 şüpheli, 1 UYUMSUZ |

Hüküm toplamı: KORUNAN_YERINE_ADAY 50, UYUMSUZ 27, SUPHELI 11, UYGUN 1. `korunanla_celiski: true` 59.

EK7'de KARŞILIĞI OLMAYAN mevcut slotlar (kaynak yok): Karaborsa ×2 (yalnız TABAN P025 tek görsel), Büyük Örs
(yalnız TABAN P022), Gök Yarığı, Mühürlü Oda, Kül Kulesi zindanları, PvP arenası, Oba Avı arenası, başkentler
(yalnız TABAN P016/P017), açılış.

## 3. Tuzaklar

1. **Pin JSON yanlış dosyayı gösteriyor.** `EK_URETIM/09…/YEMIN_PAZARI_VE_OBA_PIN_KOORDINATLARI.json`
   `dosya` alanı EK7 `map_*` haritalarıdır, ama oba pinleri o haritalara oturmaz (iki halkta ≥4/8 kayık:
   klan_portali sur duvarına, talim_alani demirciye, klan_demircisi talim alanına, klan_pazari boş zemine).
   Aynı pinler MEVCUT `sahneler/klan_obasi_*.webp` üstünde 8/8 doğru yapıda. Pinleri mevcut sahnede kullan.
2. **Pin adları yeni mekanik ima ediyor** (Şifa Çeşmesi, Oba Örs, Taraf Geçitleri). Oyunda karşılığı yok;
   yalnız mevcut ACT'lere bağlanır (etkilesim.json).
3. **KAPANIS Diyar Haritası korunanla çelişir:** 16:9, yazısız, coğrafya farklı (kızıl bölge ve ayrı sisli
   bölge yok), 1920 px < 2336 px. ZPIN/ZHIT/GATE_MX tamamen geçersiz olur.
4. **EK7 Yemin Pazarı'nda haç** (sol üst Elentha yapısının çatı tepeliği; yakın kırpımda doğrulandı).
5. **İç mekân oranı:** EK7 16:9, mevcut 2,357:1. `np/fx/arma/kv` koordinatları ve `.icm-sahne` oranı
   yeniden ölçülmeden değiştirilemez. Panel (`pan` %46–76) açıkken sahnenin yalnız sol kısmı görünür.
6. **Figür çakışması iki yönlü:** mevcut 13 iç mekânda NPC resme boyalı (np onun üstünde). EK7 iç mekânları
   figürsüz → taht boş, karaborsacı/seyis yok; np boşa düşer. TABAN P021 (hancı), P023 (madenci + vagon),
   P024 (at) ise gömülü figürlü → oyun katmanlarıyla (han-hanci, madenci kareleri) ÇİFT figür.
   Mevcut üründe de Han'da boyalı hancı + V15 `han-hanci` katmanı birlikte duruyor (denetlenmeli).
7. **Klan Karargâhı arma bindirmesi:** mevcut sahnelerde BOŞ sancaklar var, oyun klan armasını bindirir
   (`MEKAN.klan.*.arma`). EK7 sürümlerinde sancaklara halk arması boyalı; Kragmir sürümü açık hava kampı.
8. **Zindan kimlik eşlemesi yok:** KANONIK json `zindan_1..5` → EK7 `dungeon_01..05` der; oyunun kimlikleri
   well/depth/rift/seal/kule ve adlar örtüşmez. Yalnız 03 (lav ocağı) ≈ Yeraltı Ocağı açık; 02 (zehirli
   bataklık) ve 04 (buzul tapınağı) karşılıksız. Körlemesine 1→well… bağlama.
9. **Savaş zemini ölçümü:** her yeni zemin için `hi/ky` ve ZEMIN_TON yeniden ölçülür; P019/P020 kuş bakışı
   manzaradır, düz zemin yok (savaş için uyumsuz). F06 ön planında iki yanda taş blok var (uç birimler).
10. **Kimlik kaymaları:** F01'de kızıl ağaç yok; EK7 Kül Geçidi'nde lav yok; F02 Sisli Çukur turkuaz değil;
    EK7 Vahran v2'de tarafsız ovaya büyük kale girmiş; EK7 Kragmir oba "portalı" girdap değil ateş kapısı.
11. **Afişler:** 960×320 (3:1), süslü çerçeve görsele PİŞMİŞ; canlı afişler 16:9 1376 px ve `cover` ile
    basılıyor → çerçeve köşeleri kırpılır, çözünürlük düşer. `ban_hisar_*` iki halk; canlı Hisar afişi tek.
    `ban_sefer_hizli_av` için P24'te anahtar yok. KAPANIS FARK manifestinin "P24 ban_* yuvası" eşlemesi
    yalnız `ban_sunucu_vs` için canlıdır.
12. **`kristal-nobeti_512.webp`** 512² saydam NESNE; `GORSEL.dosya['kristal-nobeti']` 1600×738 opak sahne
    yuvası. Aynı anahtarla değiştirilirse arka plan bozulur.
13. **`koru-sancak_oba_avi`** adı iki amaç taşıyor: koru-sancak (öğretici perdesi) için uygun, Oba Avı
    savaş zemini için uyumsuz (orman; korunan arena kemikli tozlu meydan; ortak iki halk zemini).
14. **`dipsiz-kuyu` / `yeralti-ocagi`** anahtarları GORSEL yuvasıyla eşleşir (42 korunan dışı) ama görseller
    iç mekân savaş zemini kompozisyonu; `sahneler/zindan_*` yerine konursa korunan yerine geçmiş olur.
15. **Parti1 paftaları** varlık değildir; P006 üstünde "Başarısız olursa eşya yanabilir — Tav Közü korur"
    yazıyor (Örs kuralına AYKIRI). P011'de Seçki/Arşiv süzgeci çizili (yeni özellik eklenmez).
    P001/P002 HUD yerleşimi onaylı 2737/2739 HUD'dan farklı.
16. **Destan P077:** Elentha tarafındaki taçlı figür KADIN; Kral Edran erkek → metinle denetlenmeden kullanma.
    Parti A Bölüm 4 yalnız Elentha bakışı (Edran + Lira); Kragmir oyuncusu için karşılık yok.
17. **KAPANIS belgelerindeki "30 MB sınırı kaldırılmıştır"** iddiası 00_BASLA §2'ye göre uygulanmaz;
    ayrıca yayın sürümü ≤511 dosya sınırı sürer → yeni BGS anahtarı/yeni sahne = yeni dosya.
18. **Çalışma türevi:** kaynaklar 1920×1080…3061×1312; oyun slotları 1376×768 / 1584×672 / 1600×738.
    Özgün kaynak baytı değişmez; türevler ayrı üretilir, manifestte iki sha tutulur.
19. **Mevcut varlık gözlemi (REV04 dışı):** `img/ik/gorsel/koru-ocak.webp`teki oturan izci yeşil tenli
    görünmüyor ("orklar yeşil" kararı). KAPANIS koru-ocak figürsüz olduğu için bu sorunu da kaldırır.

## 4. UI kiti özeti (ayrıntı ui_kit.json)

- F10_1 panel 512²: iç delik [85,85,428,427] → `border-image-slice: 85`, merkez saydam (fill yok),
  ≈22 px saydam dış pay. Tek nötr çerçeve; oyunda çerçeveler halka göre iki ayrı dosya
  (`css/p35-kit.css:161-163`, slice 112, width 20px).
- F10_2 portre halkası: iç delik Ø320 (tuvalin %62,5'i), halka 74 px.
- F10_3/4/5 (V3 barlar): dolgu çerçeveye PİŞMİŞ (mp/xp kısmi dolu) → dinamik değil, kullanılmaz.
- F10_V4 (EK1 g07): ray + 4 ayrı dolgu (hp/mp/xp/enerji), aynı tuvalde hizalı. 512×109: pencere
  [52,29,458,76], dolgu alfa kutusu [55,30,453,75]. 512×64: pencere [8,12,504,52], dolgu [9,13,503,51].
  Dolgu kırpılarak (ölçeklenmeden) dinamik çalışır. PNG ve WebP ikizleri piksel olarak farklı (WebP kayıplı).
- F10_6/7 düğmeler 512×235 (2,18:1), yazısız; kenar tahmini crimson 35/45/41/43, iron 52/46/52/45.
  Oyun düğmeleri ≈4:1 → yalnız yatay uzatma güvenli.
- Savaş barları bugün CSS div (`js/combat.js:319`, `css/p35-v16.css:191`); `--p35-bar`
  (`css/p35-kit.css:31`) tanımlı ama kullanım bulunamadı. V4 için doğal hedef burası.
- Onaylı ana HUD = `js/v51-hud11-<halk>.js` pişmiş parçalar + `css/v51-hud11*.css` → F10 buraya girmez.
- Kitte olmayanlar: halk ayrımı, sekme, kapat, kaydırma, rozet, kart çerçevesi, tehlike/sessiz düğme.

## 5. İlk Alım Paketi bulguları

Durum: satıştan KALDIRILMIŞ; arayüzde vitrin/düğme yok. Geriye geçmiş sipariş/iade yolu ve ad/fiyat
kalıntıları kalmış. "Tamamen kaldırılmış" sayılıp sayılmayacağı aşağıdaki kalıntılara bağlı.

Kalıntılar (ürün kodu):
- `shared/pay.js:40-42` `starter_*` ürünleri `retired: true` (ad "İlk Alım Paketi", storeId `ilk_alim_<k>`);
  `:68` `if (P.retired) fail('retired', …)` yeni sipariş reddi; `:81-83` eski açılmış siparişin teslimi;
  `:104-106` iade; `:127` `pay.view` retired ürünleri süzer; `:57` newPay'de starter alanı yok.
- `shared/config/storePrices.js:19` `starter: 49`, `:26-28`.
- `shared/items.js:122-132` STARTER / STARTER_WEAPONS / starterBases (`s:<anahtar>` paket silahları).
- `shared/game.js:7,66`; `js/adlar-tr.js:8,43-48` (STARTER_TR adları).
- i18n: `js/i18n/en-ui.js:2719`, `js/i18n/en-content.js:460`.
- `js/ui-odeme.js:120-121` (`g.weapon` dalı: eski sipariş sonucu gösterimi).
- Araçlar: `tools/p35/b3_cek.js:87`, `tools/kabul/cek_ekran.js:55` (`dd_starter_` anahtarı).
- Bulunmayanlar (iyi): `starterOpen/starterBtn`, `img/silah/`, `js/gp-silah.js`.
  Denetleyen testler: `test/statik/dosya_siniri.mjs:81-83`, `test/birim/kaldirilmis_sistemler.mjs`.

Karıştırılmaması gereken AYRI sistemler (kalır):
- Yakut ilk satın alma bonusu: `shared/pay.js:17` `PAY.firstBonus`, `:63` quote, `S.first`;
  `js/ui-odeme.js:123` ("ilk alım bonusu dahil"); `js/i18n/en-ui.js:2148`.
- Öğretici başlangıç eşyası: `shared/state.js:114-137` STARTER_GEAR / STARTER_PLUS;
  `shared/metaops.js:150-167` (öğretici atlanınca `starter` kuşanma hediyesi); `js/ui-town.js:155-181`
  (öğretici ilk alışveriş Halvor'da); `js/ui-core.js:157`.
- Promosyon kodu menüsü `js/ui-hub.js:671,709` (promoMenu) İlk Alım değildir.

Adlandırma tuzağı: "starter" kelimesi üç ayrı sistemde geçer (paket ürünü, öğretici eşyası, test anahtarı);
toplu arama-silme öğretici eşyasını bozar. "ilk alım" dizgesi de bonus metninde meşru olarak geçer.

REV04 kaynaklarında İlk Alım Paketi görseli/afişi görülmedi (Kategori E kapsamındaki 89 dosyada yok).

## 6. Doğrulanmayanlar
- Hiçbir görsel oyunda denenmedi (çekim yok); `hi/ky`, np/fx, etiket konumu değerleri önerilmedi, yalnız
  "yeniden ölçülmeli" denildi.
- F10_6/7 kenar ölçüleri renk eşiğiyle tahmindir.
- Destan illüstrasyonlarının metinle (VAHRAN_destan) satır satır tutarlılığı denetlenmedi; yalnız P077'deki
  görünür çelişki işaretlendi.
- Parti2 levhaları (P031–P075) kategori E dışı sayıldı, içerikleri değerlendirilmedi.
