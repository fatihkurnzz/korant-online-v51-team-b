# B3 Tur 5 — Grup 2 raporu (06.12)

Kapsam: grup5_2.json. Zorunlu retler (Dünya Baskını, Savaş HUD Kragmir), sonra <85 ekranlar: Zindanlar, Kristal Nöbeti, Bölgeler, VS.
Kanıt kökü: `/tmp/claude-0/s/353143847047/scratchpad/b3/g2/t5/`. Son çekim `son/` (tüm ekranlar × 4 kombinasyon, t4 `l_son.js` listesiyle), 4'lü montajlar `son_<Ekran>.jpg` ve `a1…a8_<Ekran>.jpg` (sol üst Elentha 880, sağ üst Elentha 667, sol alt Kragmir 880, sağ alt Kragmir 667).
Savaş bandı taraması: `t5/sv.js` + `sv.sh` (her halk × ölçü ayrı sayfa yüklemesi, oto savaş + 6 farklı uzunlukta enjekte bant; her bant karesinde yazı parçası × can çubuğu/açılış kartı/savaş arayüzü kesişimi ölçülür) → `t5/s3/` (+ `s3.log`).

## 1. Ekran × halk
| Ekran | Yapılan | Açık (neden) | Tahmin E / K | Ret | OLCE |
|---|---|---|---|---|---|
| Savaş İçi HUD | Duyuru bandı (yetenek/dalga/evre/boss uyarısı) artık sabit %44'te değil: `ui-battle.js` bant eklenince yazı parçalarının gerçek genişliğini ölçer, can çubukları (+ yürüyen birime pay), açılış kartı, öteki bantlar ve savaş arayüzü (üst paneller, dalga sayacı, yetenek çubuğu, sağ alt düğmeler) engel sayılır, CSS'in önerdiği konuma en yakın boş yere (önce dikey, gerekirse yana) alınır; birimler yer değiştirince / ekran boyutu değişince yalnız çakışma olursa yeniden seçilir (rAF). Yandan kayan giriş (translateX −60%) bandı ilk 0,2 sn can çubuklarının üstünden geçiriyordu → yerinde belirme (CSS). Boş yer yoksa bant çubukların ÜSTÜNDE (z-index) kalır, yazı kesilmez | Birim ölçeği / 667'de can çubuğu oyuncu figürüne yakın (combat.js, B2); bant yer yer figürün gövdesinin üstünde (figür canvas'ta, engel sayılamıyor) | 87 / 86 | Kragmir 667 "KÜÇÜK BANDİKUT … kesiliyor" KAPANDI | boş |
| Dünya Baskını | 667: geri sayım kutusu afişin sağ üstüne (boss figüründen ayrı), başlık altında; sol sekmeler sütuna eşit aralıkla dağıtıldı (kural kartı dipte, aradaki büyük boşluk yok; kart açılınca eski düzen) | Büyük boss afişi, ödül kutucukları (grafik) | 79 / 79 | "667'de geri sayım kutusu boss figürüyle çakışıyor" KAPANDI (iki halk) | boş |
| Zindanlar | Referans hiyerarşisi kuruldu (`ui-zindan.js`): üstte 5 zindanlık seçim şeridi (zindanın kendi sahne görseli + ad + ilk durum çipi, kilitliler gri + kilit; seçili altın/kızıl çerçeve, 52/54 px, dokunma ≥44), altta seçili zindanın geniş ayrıntı kartı (sahne solda büyük, açıklama + ilerleme yolu + çipler + Gir). Yatay kaydırma ve kartlara binen ok kalktı. 667'de ayrıntı gövdesi 2 sütun (çipler solda, düğmeler sağda — çip düğmenin altında kalmaz). 880: "Zaferde deneyim %30 fazla" artık tek satır (1. satır düzen adı + kazanç, 2. satır bitiş çipi + kurallar) | "Muhtemel ganimetler" satırı: zindan başına ganimet verisi yok (uydurma olur), kurulmadı; büyük boss sahnesi (grafik) | 80 / 80 | yok | boş (5 zindan seçimi dahil) |
| Kristal Nöbeti | "Sıradaki nöbet" plakası iki satırlı sabit düzen: başlık tek satır (667'de büyük harf yerine normal yazım, kesilmez), altında solda "Kayıt 4:16 sonra açılır", sağda etiketli "Başlangıç saati 02:40" (saat ile geri sayım artık karışmıyor); sol kural listesi 880'de 12,5 px, 667'de 11,5 px | Afiş/ödül simgeleri (grafik) | 83 / 83 | yok | boş |
| Bölgeler | Seçili bölgenin manzarası (mevcut --zr1…4) bölge şeridi ile aşama ızgarası arasındaki bantta parlak, kırpılmış (cover) ve yazı tarafı koyu geçişli ikinci katman olarak çizilir (referanstaki büyük bölge bandına yaklaşım). 667: uzun açıklamalı bölgede (Sisli Çukur, 3 satır) ızgaranın 2. satırı pencere altında yarım kalıyordu → `ui-battle.js stgSigdir()` ızgara yüksekliğini kalan alana TAM satıra yuvarlar (o bölgede 1 tam satır + kaydırma çubuğu; Vahran'da 2 satır değişmedi) | Kalkan rozet aşama karoları, ayırt edici bölge kapakları (grafik); büyük ayrı tanıtım görseli yok | 84 / 84 | yok | boş (4 bölge) |
| Savaş Öncesi VS | Oyuncu kartında kahraman büst kadrajı 1,8× → 2,6× (baş üst üçte birde, gövde kartı doldurur), sayı bandı/Karakter üstte | Karakter düğmesini başlığa taşımak denendi: 667'de ad "ARDANVE…" kesildi → geri alındı; Olası Ganimet (veri yok, B2); Thrak portresi (grafik) | 85 / 82 | yok | boş |
| Zafer, Taş Yemini | dokunulmadı (≥85, retsiz) | — | 86–89 | yok | boş |

OLCE: `son/*_olcum.json` 4 kombinasyon boş; ayrıca her ekran ayrı sayfa yüklemesiyle doğrudan girilerek (a1 Baskın, a2 Zindan + 3 seçim, a4 Nöbet, a6 Bölgeler + 3 bölge + kaydırılmış, a8 VS) hepsi boş.
Savaş bandı taraması (s3): sancak 667 14 bant karesi / 0 çakışma, sancak 880 9/0, ocak 667 14/0, ocak 880 13/0. (Önce: ocak 667 29 karede 25 çakışma.)

## 2. Değişen dosyalar + kilitler
- `oyun-son/css/b3-g2.css` — sona "BEŞİNCİ TUR (G2)" bölümü (5-Savaş HUD, 5-Baskın ×2, 5-Zindanlar, 5-Kristal Nöbeti, 5-Bölgeler, 5-VS). Önceki kurallar silinmedi.
- `oyun-son/js/ui-battle.js` — dosya sonuna duyuru bandı yerleşimi (MutationObserver #overlay + rAF; yalnız sunum), `gateZones` içinde `requestAnimationFrame(stgSigdir)` + `stgSigdir()` + resize dinleyicisi.
- `oyun-son/js/ui-zindan.js` — `card()` nesne döndürür (html + şerit bilgisi), `hooks.dungeons` seçim şeridi + tek ayrıntı kartı, `ACT.zSec`, `redraw` içe aktarımı.
- `oyun-son/js/ui-nobet.js` — `.nb-sira` içine `<span class="nb-bas">Başlangıç saati</span>`.
- Kilitler: `K/kilit5/ui-battle.js`, `K/kilit5/ui-zindan.js`, `K/kilit5/ui-nobet.js` (sahip g2). Üç JS dosyası `.mjs` kopyasıyla `node --check` geçti.

## 3. Ortak dosya istekleri
- `js/combat.js` (değişmedi, önceki istek sürüyor): birim ölçeği/kompozisyon; can çubuklarının oyuncu figürüne binmemesi. Bant yerleşimi artık combat.js'ten bağımsız (ui-battle.js); combat.js'te bant konumu değiştirilirse ui-battle.js'teki gözlemci yine çalışır.
- `shared/zones.js` + zindan tanımları: VS "Olası Ganimet" ve Zindan "Muhtemel ganimetler" için ganimet listesi verisi (yok).
- Paket: ui-battle.js / ui-zindan.js / ui-nobet.js değişti → kabul çekiminden önce paket yeniden üretilmeli.

## 4. Yeni/değişen görünür TR dizgiler
- `Başlangıç saati` (Kristal Nöbeti, sıradaki nöbet saatinin etiketi)
- Zindan seçim şeridi yeni dizgi kullanmaz: zindan adları ve ilk durum çipi mevcut dizgiler (`Bugün 0/2`, `Sıradaki kat 1/60`, `Kilitli · Sv. 65`, `Hafta sonu açılır` / `Açık`, `3 Mühür Taşı`, kilitliyse `Sv. N`).

## 5. Çekim durumu notları
- Savaş bandı: kabul betiğindeki boyut değiştirme bant ekrandayken olsa da konum her karede yeniden denetlenir. Bant enjeksiyonu (t4 `SavasBant`) de aynı yerleşime girer.
- Zindan seçimi: `document.querySelector('[data-a="zSec"][data-id="depth|kule|rift|seal|well"]').click()`; varsayılan Avcı Seferi. Seçim modül değişkeninde, sayfa yeniden yüklenince Avcı Seferi.
- Bölge 4 (667 tam satır kanıtı): `[data-a="zone"][data-z="4"]` tıkla.
- Nöbet fazı saate bağlı (çekim 23:3x UTC: "sürüyor", kayıtsız → plaka görünür).

## 6. V15 / B2 / kullanıcı kararı
- V15 (değişmedi): Baskın 4:1 Karadun afişi + baraj ödül kutuları; Zindan geniş boss sahneleri + ganimet ikonları; Nöbet kristal afişi + sandık ikonları; Bölgeler kalkan aşama rozeti + 4 ayırt edici bölge kapağı; VS bel üstü kahraman portresi + yeşil tenli Thrak; Savaş HUD yetenek ikonları.
- B2: ganimet verisi (VS/Zindan); combat.js birim ölçeği.
- Kullanıcı kararı: Kapı pencere adı (önceki turdan).

## 7. Kapatılan retler → kanıt
- Dünya Baskını (iki halk) "667'de geri sayım kutusu boss figürüyle çakışıyor" → `t5/a3_Baskin.jpg` (4 kombinasyon), `t5/son_Baskin.jpg`, tek: `t5/a1/{sancak,ocak}_667x375_Baskin.png`.
- Savaş HUD Kragmir "667'de KÜÇÜK BANDİKUT bildirimi can çubuğu/seviye rozetiyle çakışıp kesiliyor" → `t5/son_SavasBant.jpg` (4 kombinasyon), tarama `t5/s3/` (ör. `ocak_667x375_02.png` PUSU, `_08.png` boss uyarısı + Pusu, `_11.png` iki bant üst üste, `_01.png` açılış kartı + Açılış turu) ve `t5/s3/*_bant.json` (her karede çakışma listesi boş).
