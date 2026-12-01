# Köz katkı sistemi (Dünya Baskını) — pve4, dal `f3/c_pve`

Dünya Baskını'nın Köz (Tav Közü) ödülü eskiden tek kurala bağlıydı: boss'a verilen hasar boss canının **%50'si ve üstüyse 1 Köz**
(`modes.js` baskin.settle, eski satır `if (sum.bossDamage >= 0.5)`). Basamaklı eşik yolların ortalama hasarının hemen üstünde
durduğu için küçük hasar farkları büyük Köz farkına dönüşüyordu (3. tur: yol başına Köz oranı aynı hücrede %0–81), şifa, kalkan,
savunma ve denetim hiç sayılmıyordu, Standart +4 eşyada hiçbir yol Köz alamıyordu. Bu belge yeni kuralı, formülü, tavanları,
istismar korumalarını, ekonomi korunumunu ve sekiz uzmanlığın erişim tablosunu verir. Akın'ın Köz'ü (skor ≥ 500) değişmedi.

## 1. Tasarım

* **Sunucu otoriteli.** Katkı, sunucunun `battle.finish`'te yeniden oynattığı savaşın olay akışından hesaplanır
  (`game.js:252–254`: savaş raporu toplayıcısının yanına `katkiSink()` eklenir; kör kipte oynatılan hamleler yalnız sunucuda kayıtlı
  hamlelerdir). İstemcinin gönderdiği hiçbir katkı/pay/birikim alanı okunmaz: `settle` katkıyı ayrı bir argümanla, yalnız
  sunucudaki tekrardan alır (`game.js:264`, `modes.js:3, 541–547`, P28 sarmalayıcısı `modes.js` `M.settle(p, b, sum, env, kat)`).
* **Sürüm kapısı.** Katkı kaydı yalnız kurulumu `opts.kz = 1` taşıyan savaşta açılır (`modes.js:534` baskin.build;
  `setupOf` → `kz: true`); motor yalnız `v >= 91 && kz` iken olay akışına not düşer (`battle.js:106–109`). Güncellemeden önce
  başlamış (kz'siz) bir baskın savaşı eski %50 kuralıyla kapanır (`modes.js:548`). ENGINE_V değişmedi.
* **Motorun katkısı yalnız bir not.** Oyuncu tarafına gelen her vuruşta, etkin savunma etkilerinin önlediği hasar karşı-olgusal
  olarak hesaplanır ve vuruş olayına `mit` alanı olarak yazılır (`battle.js:1164–1169, 1187`). Hesap zar çekmez, durum değiştirmez;
  `test/birim/katki.mjs` aynı kurulumun kz'li ve kz'siz oynatılışının özet ve hamle listesinin aynı olduğunu denetler.
* **Kayıt.** Oyuncu kaydında yeni alan `kozp` (binde Köz birikimi; `state.js:27–28`, eski kayda 0 eklenir, sürüm artmaz).

## 2. Katkı türleri (olay akışından; `shared/katki.js` `katkiSink`)

| Tür | Ne sayılır | Ne SAYILMAZ |
|---|---|---|
| D etkili hasar | düşmanın canından gerçekten düşen (vuruş, patlatma, süren hasar) | kalkana giden pay, aşırı vuruş |
| H etkili şifa | kahramanın yaptığı ve cana yazılan şifa (yol şifası, yenilenme, can çalma) | taşan şifa, tam cana şifa (motor zaten cana yazılanı verir), iksir |
| A kalkan soğurması | kalkanın gerçekten emdiği hasar | kullanılmadan biten kalkan |
| M önlenen hasar | Sağlamlık (defUp), Zırh (armorUp); düşmanda Zayıflık (atkDown), Atak Kırığı (weakP), yoldaş zayıflatması olmasaydı gelecek fazladan hasar | alınan hasar (gereksiz ya da isteyerek alınan hasar ödül değildir), pasif savunma |
| C denetim | düşmanın sersemletme/dondurma yüzünden kaybettiği hamle × düşmanın hamle başı ortalama ham vuruşu | aynı hedefte pencere içindeki yinelemeler azalan getiriyle: 1, 1/2, 1/4 … (pencere: hedefin son 6 kendi turu) |

Güçlendirme ayrıca sayılmaz: tek kahramanlı baskında kendine verdiğin güçlendirme zaten D / A / M olarak görünür (çift sayım yok).
Aynı olay tek türde sayılır: düşmana giden vuruş yalnız D'ye, sana gelen vuruşun emilen payı yalnız A'ya, kesilen payı yalnız M'ye
yazılır; şifa olayı yalnız H'ye.

## 3. Formül ve tavanlar (`katki.js:18–30`, `kozPay` `katki.js:97–`)

```
B      = boss azami canı
d      = D / B
destek = min(0,15,  min(0,10, H/B) + min(0,10, A/B) + min(0,10, M/B) + min(0,05, C/B))     (ağırlık 1: 1 can puanı = 1 katkı puanı)
puan   = d + destek
geçerli katılım = (kendi hamlesi ≥ 5) ve (etkin hamle oranı ≥ 0,6) ve (D > 0) ve (puan ≥ 0,03)
pay (binde Köz) = geçerliyse 20 + round(200 × clamp((puan − 0,30) / (0,80 − 0,30), 0, 1)), değilse 0
p.kozp += pay; her 1000'de bir 1 Köz verilir, kalan saklanır
```

* Taban 20‰ (geçerli katılım), katkı bonusu en çok 200‰; savaş başına en çok 0,22 Köz.
* Destek toplamı tavanlı (0,15): yalnız destek üreterek hasarsız tam pay alınamaz (`test/birim/katki.mjs`).
* Ayar: `test/pve/koz_ayar.py` (eski kuralla aynı satırlardan beklenen Köz'ü hesaplar, parametre taraması `ara`), ayar tohumu
  OFF 7700000 (`test/pve/koz_olc.mjs`, N=64 × 72 hücre = 4 608 savaş). `koz_ayar.py` ile `katki.js` sabitlerinin eşitliği birim
  testte denetlenir; doğrulama verisinde Node ve Python payı 4 608/4 608 savaşta aynı.

## 4. İstismar korumaları ve testleri

| Koruma | Kural | Test |
|---|---|---|
| Boş şifa | tam cana / taşan şifa 0; etkin hamle sayılmaz | `test/birim/katki.mjs` "tam cana şifa" |
| Kullanılmayan kalkan | yalnız emilen hasar | "kullanılmadan biten kalkan" |
| Gereksiz hasar alma | alınan hasar hiçbir türe yazılmaz; yalnız önlenen/emilen pay, tavanlı | "gereksiz/isteyerek alınan hasar", "yalnız kalkanın emdiği ve önlenen payı" |
| Kendi kendine katkı | destek toplam tavanı; puanın tabanı hasara bağlı (D > 0, puan ≥ 0,03) | "yalnız destek üretip hasarsız tam pay alınamaz", "katkısız katılım" |
| Pasif bekleme / AFK | kendi hamlesi ≥ 5 ve etkin hamle oranı ≥ 0,6; yalnız güçlendirme veren art arda hamlelerden yalnız ilki etkin | "güçlendirme yığma", "etkin hamle oranı düşükse", "az hamle" |
| Kontrol spam'i | aynı hedefte 6 turluk pencerede 1, 1/2, 1/4 …; denetim türü 0,05 tavanlı | "yinelenen kontrol azalan getiri", "bağışıklık penceresi geçince" |
| Çift sayım | olay başına tek tür; güçlendirme ayrıca sayılmaz | "aynı hamlenin olayları ayrı türlerde, bir kez" |
| İstemci değeri | katkı/pay/birikim/kz alanları yok sayılır; yinelenen bitiş ikinci pay yazmaz | `test/sunucu/guvenlik.test.mjs` "f) Köz katkısı sunucu otoritelidir" (gerçek HTTP, kör tohum, bağımsız yerel tekrarla eşitlik) |
| Eski kayıt | kz'siz savaş eski eşikle; bozuk `kozp` 0 sayılır | birim testte |

`test/birim/katki.mjs`: 30/30 geçti. `guvenlik.test.mjs` f): geçti.

## 5. Ekonomi korunumu (kanıt)

Ölçüm: `test/pve/koz_olc.mjs`, **doğrulama tohumu OFF 9700000**, N=64 savaş × 8 yol × Sv 30/50/65 × Standart +4 / Nadir +5 /
Nadir +7 (4 608 savaş; eşit bütçeli eşya planları `PLANS_R33.json`). "Eski" = aynı savaşlarda `bossDamage ≥ 0,5` (savaş sonucu
iki kuralda da bayt bayt aynı; yalnız ödül kuralı farklı). Değer: savaş başına beklenen Köz × 100 (yol ortalaması).

**Tipik eşya dağılımı (birincil):** Sv 30/50/65 eşit, Standart +4 / Nadir +5 / Nadir +7 eşit ağırlık.

| | eski | yeni | oran |
|---|---|---|---|
| Toplam (Sv 30/50/65 × S+4/N+5/N+7 eşit) | 5,30 | 5,27 | **0,996** (±%5 içinde) |
| Ayar tohumunda (OFF 7700000) | 5,23 | 5,27 | 1,008 |
| Duyarlılık: yalnız Standart +4 ve Nadir +7 (önceki turların `olc baskin` kümesi) | 7,68 | 5,17 | 0,672 (±%5 DIŞINDA) |

Yorum: toplam, birincil dağılımda korunuyor. Ancak dağılım eşyaya göre yeniden paylaşıldı: eski kural Köz'ün neredeyse tamamını
Nadir +7 / Sv 50–65 hücrelerine veriyordu (Sv 50 Nadir +7 ort. %30,5; Nadir +5 ort. %0,5; Standart +4 %0), yeni rampa aynı
toplamı daha geniş bir eşya aralığına yayıyor (Standart +4 %2, Nadir +5 %4–6, Nadir +7 %7–10). Bu yüzden ağırlığı Nadir +7'ye
kayan bir dağılımda toplam düşer (yukarıdaki duyarlılık satırı). Hangi dağılımın "tipik" olduğu oyuncu verisi olmadan kesin
değildir; seçilen birincil ağırlık ve bu yan etki açıkça kayıtlıdır. Gerekirse `base / bonusCap / lo / hi` dört sabitle
(`katki.js:29`) başka bir dağılıma yeniden merkezlenebilir (`koz_ayar.py ara`).

## 6. Sekiz uzmanlığın erişim tablosu (doğrulama OFF 9700000, N=64/hücre)

Savaş başına beklenen Köz (%). Hedef: benzer eşya ve geçerli katılımda yollar arası fark ≤ 10 puan.

| Hücre | sur | yaran | agu | nisanci | otaci | bozan | alaz | boran | yayılım yeni | yayılım eski |
|---|---|---|---|---|---|---|---|---|---|---|
| Sv30 S+4 | 2,0 | 2,0 | 2,0 | 2,0 | 2,0 | 2,0 | 2,0 | 2,0 | 0,0 | 0,0 |
| Sv30 N+5 | 3,3 | 2,8 | 4,3 | 5,1 | 3,8 | 3,5 | 4,2 | 5,3 | 2,5 | 0,0 |
| Sv30 N+7 | 6,8 | 5,9 | 6,8 | 8,1 | 6,9 | 6,1 | 7,8 | 8,4 | 2,5 | 12,5 |
| Sv50 S+4 | 2,0 | 2,0 | 2,0 | 2,0 | 2,0 | 2,0 | 2,0 | 2,0 | 0,0 | 0,0 |
| Sv50 N+5 | 4,5 | 5,3 | 7,4 | 5,5 | 7,7 | 6,7 | 5,3 | 6,9 | 3,2 | 7,8 |
| Sv50 N+7 | 8,0 | 7,9 | 8,9 | 7,9 | 11,8 | 12,8 | 9,3 | 10,8 | 5,0 | **70,3** |
| Sv65 S+4 | 2,0 | 2,0 | 2,0 | 2,0 | 2,0 | 2,0 | 2,0 | 2,0 | 0,0 | 0,0 |
| Sv65 N+5 | 7,5 | 4,0 | 5,9 | 5,0 | 6,8 | 6,1 | 8,3 | 6,5 | 4,3 | 3,1 |
| Sv65 N+7 | 9,5 | 5,3 | 6,9 | 6,9 | 8,5 | 7,4 | 12,3 | 8,9 | 7,0 | **68,8** |

En büyük hücre içi fark: **7,0 puan** (eski 70,3). Hedef (≤ 10) tutuyor. Kalan fark yolların baskındaki hasar farkından
(Sv 65 Nadir +7 Alazcı d=0,52, Zırh Yaran 0,39); rampa eğimi bu farkı ~7 puana indiriyor. Destek türlerinin baskındaki payı
küçük (boss canının oranı olarak ortalama: Büyübozan şifa %2,9, Otacı şifa %2,0 + önlenen %0,4, Boran kalkan %0,5 + denetim
%0,4, Sur şifa %1,2), çünkü tek kahramanın canı boss canının yanında küçük; puan yine de rahiplere ve Boran'a 1–3 puan ekliyor.

Ham veriler: `kanit/pve4/koz_dogrulama_9700000.jsonl.gz`, `kanit/pve4/koz_ayar_7700000.jsonl.gz`.

## 7. Oyuncu metni (TR + EN)

Savaş sonu (BASKIN BİTTİ ekranı, `ui-battle.js:279` → `ui-baskin.js:52` `hooks.kozLine`):

> Katkın: Hasar **41 230** · Şifa **2 115** · Kalkan **320**
> Köz payı **+0,13** (taban 0,02 + katkı 0,11) · birikim **0,47**/1,00
> *Köz kuralı: geçerli katılım taban pay verir; hasar, cana yazılan şifa, emilen kalkan, önlenen hasar ve düşmana kaybettirilen
> hamle katkı payını artırır (tavanlı). Pay birikir, her 1,00 birikim 1 Tav Közü olur.*

Geçersiz katılımda: "Köz payı 0 (çok az hamle | hamlelerin çoğu etkisiz | katkı çok düşük)". Baskın kartında aynı kural cümlesi
ve "Birikimin 0,47/1,00." gösterilir. EN karşılıkları `js/i18n/en-ui.js:600–606` ("Your contribution:", "Ember share", "Ember rule:
valid participation gives a base share; …"). Yeni görsel dosyası yok; iki küçük CSS kuralı (`css/temel.css` `.bk-katki`,
`.bk-kural`).

## 8. Bilinen sınırlar

* Sırayı geri itme (`tm`) ile kaybettirilen düşman hamlesi denetim sayılmaz (olay akışında karşı-olgusal yok).
* Can Artışı (hpUp) ayrı bir soğurma türü olarak sayılmaz; artırılan canla hayatta kalma D'ye yansır.
* Meydan (soloPvp) savaşlarında katkı kaydı yoktur: `meydan_degismez.mjs` 500/500 bayt bayt aynı.
