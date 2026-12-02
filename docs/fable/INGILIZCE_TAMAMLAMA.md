# İngilizce tamamlama (2 Ara 2026, dal `f4/m_en`)

Kullanıcı kararı: İngilizce yazılı içeriğin tamamı çevrilir. P33'teki "çeviri gelene dek İngilizcede boş" kuralı kalktı.
NPC seslendirmeleri Türkçe kalır; dil İngilizceyken seslendirme çalarken İngilizce altyazı gösterilir (yeni ses üretilmedi).
Türkçe veri, kimlikler ve kanonik adlar değişmedi. Çeviriler yalnız görüntü katmanında (`js/i18n/en-ui.js` `EN_EXTRA` sonundaki
"İNGİLİZCE TAMAMLAMA" bölümleri ve iki `EN_CTX` kaydı). Oyun kuralı ya da sayısal değer (shared/, battle.js, meydan-denge.js,
items.js, katki.js) değişmedi.

## 1. Çevrilen kalemler (sınıf sınıf)

| Sınıf | Kaynak | Kalem | Yeni karşılık | Not |
|---|---|---|---|---|
| GPT NPC replikleri | `js/npc-soz.js` | 112 satır (16 rol anahtarı × selamlama/başarı/başarısızlık), 105 tekil Türkçe satır | 104 | 1 satır ("Toprak, çekice boyun eğer.") sözlükte zaten vardı |
| NPC rol adları | `js/npc-soz.js` `ad` | 15 | 10 | 5'i sözlükte vardı (Innkeeper, King Edran, Smuggler, King Volgar Demirdiş, Halvor the Merchant). Ekranda adla gösterilmez; tutarlılık için |
| Yükleme ekranı metinleri | `js/yukleme-metin.js` | 29 (4 bölge + 5 zindan açıklaması, 20 ipucu) | 29 | 9 bölge/zindan adı mevcut sözlükten (Vahran Plain, Ash Pass, Crimson Spring Field, Misty Hollow, Hunter Expedition, Deep Forge, Sky Rift, Sealed Chamber, Ash Tower) |
| Ses altyazıları | `js/ses-v51-harita.js` `NPC_METIN` | 36 (2 halk × 6 kişi × karşılama/onay/veda) | 36 | Kapsam dışı listesinde 34 parça görünüyordu; 36 satırın hepsine tam karşılık yazıldı |
| Tarayıcı turunda / yarım çeviri taramasında bulunan görünür metinler | çeşitli | 41 | 41 | Aşağıda |

Toplam: `EN_EXTRA`'ya 220 yeni anahtar, `EN_CTX`'e 2 bağlam kaydı; 6 mevcut değer kısaltıldı.

Ek 41 karşılık (hepsi ekranda görünen, daha önce yarım ya da hiç çevrilmeyen metinler):
- Haftalık zindan düzeni satırı: sonda noktalı birleşik satır ("Creature defence %30 fazla." görünüyordu) → 6 tam satır karşılığı;
  Avcı Seferi rota başlığı "1–3. dalgalar" → "Waves 1–3".
- Destan başlıkları ("Destan II · …" Türkçe kalıyordu) → "Saga I…VIII" (mevcut "Destan" = "Saga" terimiyle aynı).
- "Liste, istekler ve çevrimiçi" ("Liste, requests and online"), "Premium · Avantajlar", "Etkin · {0} kaldı", "{0} Günde Toplam",
  "Bölüm sonu", "Ganimetin çantana girdi.", "{0} dalga, son dalgada Yemin Bozan", Anıt sonucu "ayakta kaldı"/"kesildi",
  "Dokun: kır", "♪ Yeni dalga", "Bekleyen puan" (aria), Mühürlü Oda kart metni, Rehber görev başlıkları, Nadirlik satırı,
  öğretici savaş çubuğu ipucunun Kapı yolu, yasak komutu hata iletisi.
- Tekil/çoğul: "{0} raunt" → "1 round / 5 rounds", "1 puan" → "1 pt" (önce "5 round", "1 pts").
- Pencere bağlam etiketi geri sayımı (`ui-core.js dayLeft`: "4g 21s", "5s 12dk") → "4d 21h", "5h 12m".
- Dalga kartı başlığı "{0}. Dalga" → "Wave {0}" (önce "1. Wave").

Kısaltılan mevcut değerler (dar alana sığsın, anlam aynı): "Election in" → "Vote in" (2), "no requirement" → "any level" (4).
Bağlam kaydı (`EN_CTX`, yalnız ana görev haritası düğümünde; ayrıntı panelinde tam ad kalır): "Whispers in the Oath Market" →
"Oath Market Whispers", "Scent of the Fireless Cauldron" → "Fireless Cauldron".

Kanonik adlar: mevcut sözlük kullanıldı, yeni ad uydurulmadı. Elentha, Kragmir, Ak Kuleler, Demirdiş, Akçe, Yakut, Ares korunur;
"Yemin Pazarı" = Oath Market, "Küllerin Tarikatı" = Cult of Ashes, "Yemin Bozan" = Oathbreaker, "Han/Ahır/Kapı/Örs/Görev Defteri"
= Inn/Stable/Gate/Anvil/Quest Log, durumlar Stun/Freeze/Decay/Sundered Armor/Fortify. Ton: karanlık-fantastik, kısa cümleler;
aynı NPC'nin sesi tutarlı (Elentha hancısı sıcak, ork hancısı kaba; Kaçakçı fısıltılı; krallar ağır). Aynı Türkçe satır iki NPC'de
geçiyorsa (ör. "Alışveriş tamam.") sözlük anahtarı tek olduğu için tek karşılık alır; karşılıklar iki rolün ağzına da uyacak seçildi.

## 2. Kod değişiklikleri (yalnız görünüm)

- `js/npc-soz.js` `soz()`: dil sınırı kalktı; seçilen satır `tr()` ile oyun dilinde döner. `SOZ` verisi aynen.
- `js/yukleme-metin.js` `ipucu()`, `savasMetni()`: `trMi()` gizlemesi kalktı; ad ve metin `tr()` ile döner. Veri aynen.
- `js/main.js`: yalnız yorum (açılış ipucu dil uygulanınca yeniden çevrilir).
- `js/npc-ses.js` `acik()`: `lang() === 'tr'` koşulu kalktı; seslendirme her dilde Türkçe çalar.
- `js/ui-erisim.js` (altyazı): aşağıda §3.
- `js/ic-mekan.js` `sozSigdir()`: dar ekranda iç mekân NPC balonu pencere çerçevesinin arkasında kalıyordu (667×375'te ~100 px);
  balon, çerçevenin sağındaki alana sığacak kadar daraltılır (en az 96 px, metin sarılır). Döndürülmüş dik ekranı hesaba katar.
- CSS: `css/temel.css` `#aecap` (altyazı kutusu ekran içinde sarılır), `css/p33-kabul.css` sonu "İNGİLİZCE TAMAMLAMA" bölümü
  (yalnız `html.lang-en`): Meydan başlığı iki satır, dalga kartı başlığı 12 px, ana görev düğümleri 11 px/3 satır, Mücevherci
  açıklaması sarılır, Karaborsa kart alt satırı sarılır, savaş öncesi kart adı/seviye satırı 11 px/3 satır.
- Paketler `tools/paket/paketle.mjs` ile yeniden üretildi (index/paket düzeni değişmedi).

## 3. Altyazı mekanizması

1. `npc-ses.js` gerçek tetikleyicilerde (bina girişi → karşılama, başarılı işlem → onay, pencere kapanışı → veda) Türkçe replik
   dosyasını `playFile(..., { metin: NPC_METIN[id] })` ile çalar. Türkçe metin verisi (`ses-v51-harita.js`, otomatik üretilir) değişmedi.
2. `audio.js` ses gerçekten çalmaya başlarken `playHook('dosya:…#başlangıç,süre', metin)` çağırır (değişmedi).
3. `ui-erisim.js` kancası: dil Türkçe değilse ve replik metni varsa altyazı **Ses altyazıları ayarı kapalı olsa da** gösterilir
   (seslendirme Türkçe olduğundan İngilizce oyuncu için altyazı içeriğin kendisidir). Metin `tr()` ile İngilizceye çevrilir.
   Türkçede davranış aynı (yalnız ayar açıksa). Süre: en az 1,8 sn, ses süresi + 0,8 sn, ya da karakter başına 55 ms (hangisi büyükse).
4. Kutu (`#aecap`) en çok `min(88vw, 560px)` genişlikte ortalanır ve sarılır; pencerelerin üstünde durur (çekimlerde doğrulandı).
5. Bilinen sınır (değişmedi): ses dosyası 2,5 sn içinde inmezse `playFile` repliği atlar; o zaman altyazı da çıkmaz. Ağır yüklü
   test makinesinde bir turda ilk replikte bir kez görüldü; sonraki replikler altyazılı çaldı.

## 4. Kapsam dışı kalanlar (119; önce 281)

`node test/dil/en_kaynak.mjs`: 7824 parça, çevrilmemiş 0, kapsam dışı 119. Üç dosya gerekçesi kaldırıldı (`npc-soz.js`,
`yukleme-metin.js`, `ses-v51-harita.js`). Kalanların hiçbiri oyuncuya metin olarak görünmez ya da özel ad/veridir:

| Gerekçe | Sayı |
|---|---|
| Ad zarı hece havuzu (oyuncu adı üretir; adlar çevrilmez) | 27 |
| Başlık simgesi için anahtar söz eşleşmesi (görünmez; Türkçe kaynak başlıkla eşleşir) | 23 |
| Küfür süzgeci sözcük listesi (görünmez) | 23 |
| describe() parçaları (tam cümle en-content.js yetenek açıklamasında; parça tek başına görünmez) | 20 |
| Geliştirici konsol iletisi | 10 |
| Yapay oyuncu/klan adı parçası (özel ad) | 7 |
| Ekran klavyesinin Türkçe harf düzeni (ad yazımı; dil değil) | 3 |
| Veri anahtarı / CSS sınıfı | 2 |
| Ses dosyası anahtarı | 1 |
| Tarayıcı yanılgısı: kod yorumu | 1 |
| Tarayıcı yanılgısı: '<' karşılaştırması etiket sanıldı (tam cümle sözlükte) | 1 |
| Sunucu denetim günlüğü satırı (oyuncuya gösterilmez) | 1 |

Ek araç: `node test/dil/en_kaynak.mjs --yarim` (yalnız rapor) Türkçe harfsiz yarım çevirileri arar (EN çıktısında kaynakla ortak
olup EN sözlüğün hiçbir değerinde geçmeyen sözcük). Kalan 18 aday incelendi: hepsi describe() parçası, kod yorumu, ad zarı,
eşya adı "Opal" ya da HTML'in böldüğü ve ekranda başka anahtarla tam çevrilen parça.

## 5. Taşma denetimi (tarayıcı)

Araç: `test/tarayici/kapanis.js` evre `dil3` (+ `kapanis_dil3.js`). Kullanım:
`MOBIL=1 PORT=8831 W=667 H=375 NODE_PATH=/opt/npm-tools/node_modules node test/tarayici/kapanis.js dil3 <sancak|ocak> <dizin>`
(`MOBIL=1`: dokunmatik telefon öykünmesi; 390×844'te oyun `orient.js` ile 90° döndürülür, gerçek telefondaki gibi. İlk iki turda
öykünme yoktu ve 390×844 dik masaüstü düzeni ölçülüyordu; o sonuçlar atıldı.) Her turda 63 ekran/sekme ölçülür ve çekilir:
açılış ipucu (20'si aynı öğede döndürülür), savaş perdesi (4 bölge + 5 zindan, en uzun ipucuyla), 6 iç mekân NPC balonu (rolün 7
satırının hepsi), 4 dükkân sözü, gerçek altyazı tetiği (`DD_NPCSES.cal`, 3 replik) + 36 altyazının hepsi, Rehber, menü, ayarlar,
Sancak/Anıt/Hisar/Kristal Nöbeti/Kül Kulesi/Gök Yarığı/Avcı Seferi/Dünya Baskını/Kapı/Örs/Klan/Sezon/Meydan/Destan/Görevler/Çanta/
Karakter (ilk 3 sekmesiyle), HUD, gerçek savaş (VS, perde, sonuç) ve sonuç ekranına örnek Köz katkı dökümü. Ölçüm: ekrandan taşan
metin, `scrollWidth/scrollHeight > client` kırpılan metin, ebeveyn dışına taşan metin, üstü örtülen düğme (elementFromPoint),
EN'de Türkçe kalan metin, i18n kaçırılanları; konsol hataları.

Son tur sonuçları (düzeltmelerden sonra, `MOBIL=1`):

| Görünüm | Konsol hatası | Ekrandan taşan | Kırpılan/ebeveyn dışı | Örtülen düğme | Açılış ipucu sorunu (20) | Perde sorunu (9) | Altyazı sorunu (36) |
|---|---|---|---|---|---|---|---|
| 390×844 Kragmir (döndürülmüş) | 0 | 0 | 15 | 45* | 0 | 0 | 0 |
| 390×844 Elentha (döndürülmüş) | 0 | 0 | 17 | 1 | 0 | 0 | 0 |
| 667×375 Elentha | 0 | 0 | 11 | 4 | 0 | 0 | 0 |
| 667×375 Kragmir | 0 | 0 | 9 | 12** | 0 | 0 | 0 |
| 880×406 Kragmir | 0 | 0 | 13 | 1 | 0 | 0 | 0 |
| 880×406 Elentha | yalnız ilk (öykünmesiz, düzeltme öncesi) tur: 0 konsol hatası; son turda koşulamadı (oturum kesildi) |

\* 390 Kragmir turu, döndürülmüş ekranda kaydırma eksenini hesaba katan ölçüm düzeltmesinden önce koştu: 45'in hepsi panel
listesinde ekran dışına kaydırılmış düğmeler (çekimde görünür sorun yok). Sonraki turlarda 0–4.
\*\* 667 Kragmir: 12 kaydın 8'i başkent sahnesindeki dünyaya bağlı bina etiketlerinin HUD portresi/düğmeleri altında kalması
(şehir sahnesi yerleşimi, dilden bağımsız), kalanı panel arkasındaki öğeler.

Kalan "kırpılan" kayıtların incelemesi (çekimlerle): dalga kartındaki yaratık listesi ("×2 Small…", tasarım gereği 2 satır + üç
nokta, Türkçede de), dar başlık etiketi "Ares · Vote in 4d…" (Türkçe metinle aynı uzunluk), Karaborsa rastgele eşya adı 2 satır
(title niteliğinde tam ad), savaş sonu düğmelerinde 3 px satır yüksekliği farkı (yazı tam görünür), VS "bilinmeyen rakip" ipucunda
16 px negatif kenar payı (yazı tam görünür), klan üye/hazine satırında 13–14 px (yazı görünür). Türkçe kalan metinler yalnız yapay
oyuncu adları, bot sloganları, korunan adlar ve 200 karakterde kesilmiş Rehber satırındaki "Dağ Salonları" (korunan ad).
i18n kaçırılanları yalnız yapay oyuncu adları, "Otağ · Elentha/Kragmir" ve "Demirdiş" (korunan).

Düzeltilen taşmalar (önce → sonra): Meydan başlığı 667'de 67 px taşma → 0; dalga kartı "1. Wav" → "Wave 1" tam; ana görev
düğümlerinde 36 ad kırpılıyordu → 0; Mücevherci açıklaması tek satır üç nokta → sarılır; Karaborsa "Rare · no re…" → "Rare · any
level"; VS kart adı/seviye ("ELITE SMALL…", "Lv. 60 · Elentha …") → tam; iç mekân NPC balonu 667'de ~100 px çerçeve arkasında →
çerçevenin sağına sığar (Karaborsa, Otağ, Klan, Örs).

Kendi gözümle incelenen çekimler: 40'tan fazla (her görünüm ve iki halktan; döndürülmüş 390 çekimleri dik çevrilerek). Kanıt:
`docs/fable/kanit/dil3/` (seçilmiş çekimler + `tur_ozet.json`).

Avcı Seferi ön ekranında av rotası kutusu kahraman kartlarının alt kısmına biniyor ("Character" düğmesi örtülü, kutu yarı saydam).
Bu düzen sorunu Türkçede de var (metin uzunluğundan bağımsız); bu turda düzeltilmedi.

## 6. Yapılamayanlar / sınırlar

- **Giriş ekranı sunucu paneli görselindeki Türkçe başlıklar** ("SUNUCU SEÇİMİ", "Sunucu Adı", "Durum", "Nüfus") resmin içine
  basılı (`ui-acilis.js` PNG.panel; HTML başlık görünmez). İngilizce için yeni görsel gerekir; onaylı görsel izinsiz değiştirilmedi.
- **Yapay oyuncu adları ve bot seçim sloganları** (Otağ adaylarının "“Az söz, çok sefer.”" gibi sözleri) Türkçe kalır: oyuncu
  sözü olarak çevrilmeyen alanda (`.mquote`) gösterilir; gerçek sunucuda bunlar oyuncu metnidir. Kullanıcı kararındaki "yapay
  oyuncu adları/sohbeti" istisnasına girer.
- **Köz katkı dökümü** gerçek bir Dünya Baskını savaşıyla değil, gerçek sonuç ekranına (`showResult`) **örnek katkı verisiyle**
  çizildi (baskın yalnız hafta sonu açık; test günü çarşamba). Yerleşim ve metin gerçek, sayılar örnektir.
- **Dalga kartındaki yaratık listesi** ("×2 Small…") ve dar başlık bağlam etiketi ("Ares · Vote in 4d…") tasarım gereği üç
  noktayla kısalır; Türkçede de aynı (aynı uzunlukta metin). Ana görev haritasında panelin altında kalan düğümler kaydırma tasarımı.
- **Sözlükteki eski tutarsızlık**: bazı görev açıklamaları "Vahran Ovası" (Türkçe ad) yazar, arayüzün geri kalanı "Vahran Plain".
  Bu turda dokunulmadı (yeni metinler arayüzle aynı `tr()` sonucunu kullanır).
- Gerçek cihazda ölçüm yapılmadı; ölçümler Chromium (Playwright) dokunmatik telefon öykünmesidir.

## 7. Test sonuçları

- `node test/dil/en_kaynak.mjs`: 7824 parça, çevrilmemiş 0, kapsam dışı 119 (önce 281).
- `node --experimental-default-type=module test/birim/en_tamamlama.mjs oyun-son` (yeni): 662 denetim geçti (112 NPC satırı, 29
  yükleme metni, 36 altyazı EN'de var/İngilizce/kaynaktan farklı; `soz()`, `ipucu()`, `savasMetni()` EN'de İngilizce, TR'de kaynak).
- Güncellenen testler: `test/kabul/a01/P35_TEST/test/r5_kabul.mjs` (EN'de `null` beklentisi → İngilizce çeviri, aynı rolün TR
  satırından; 40/40), `test/birim/ses_denetim.mjs` (NPC her dilde çalar + EN altyazı; 1057 geçti).
- `bash test/calistir.sh` (tarayıcısız): `KORANT_V11_PVP_DISPATCH` dışında hepsi GEÇTİ. V11, makinedeki aşırı yük (yük ortalaması
  ~27, başka oturumların işleri) yüzünden betiğin 420 sn sınırını aştı (boş günlük); tek başına 1500 sn sınırla koşulunca
  çıkış 0 (17 dk duvar, 2 dk 10 sn CPU). Bu iş shared/ ve savaş kodlarına dokunmaz.
- `node test/statik/paket_taze.mjs`, `node test/statik/dosya_siniri.mjs`: geçti (son paketleme sonrası).
