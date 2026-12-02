# Köz katkı sistemi (Dünya Baskını) — pve4, dal `f3/c_pve`

> **koz2 son ayar (2026-12-02, dal `f4/l_koz`): GEÇERLİ FORMÜL §10.** Rampa yerine adil taban + azalan verimli bonus:
> pay = 2 + round(106 · x / (x + 2,5)), x = max(0, puan − 0,16). Aşağıdaki §3 ve §9 sabitleri tarihseldir.

> **xp3 güncellemesi (2026-12-01, dal `f3/d_xp`):** taban ve bonus tavanı **20‰ / 200‰ → 2‰ / 29‰** (rampa `lo 0,30 / hi 0,80`,
> geçerlilik ve destek kuralları aynı). Neden: 65 günlük benzetimdeki GERÇEK eşya dağılımında (oyuncunun ilerledikçe taşıdığı eşya)
> pve4 sabitleri toplam Köz'ü eski kurala göre **8,2–8,6 kat** veriyordu; yeni sabitlerle oran ayar tohumunda 0,997, doğrulama
> tohumunda 0,952 (±%5 içinde; ayrıntı ve belirsizlik §9 ve `docs/fable/XP_VE_EKONOMI.md` §C). Aşağıdaki §3–§6 pve4 ölçümleridir;
> §3 formülü yeni sabitlerle okunmalıdır, §5–§6 tablolarının "yeni" sütunları pve4 sabitlerine aittir (yeni sabitlerle değerler §9'da).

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
pay (binde Köz) = geçerliyse 2 + round(29 × clamp((puan − 0,30) / (0,80 − 0,30), 0, 1)), değilse 0      (pve4: 20 + round(200 × …))
p.kozp += pay; her 1000'de bir 1 Köz verilir, kalan saklanır
```

* (xp3) Taban 2‰ (geçerli katılım), katkı bonusu en çok 29‰; savaş başına en çok 0,031 Köz. (pve4: 20‰ / 200‰ / 0,22.)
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

## 9. xp3: gerçek eşya dağılımıyla yeniden ayar (2026-12-01)

**Ölçüm.** `test/pve/EKONOMI_65.mjs` (XP_POLICY referans politikası, günde 70 giriş, 65 gün, 8 uzmanlık × 4 kademe, tohum 968000001)
her gün sonunda oyuncu kaydının anlık görüntüsünü yazar. `test/pve/koz_gercek.mjs` hafta sonu günlerinin (Baskın açık; 18 gün,
Sv ≥ 15) her birinde o günün kaydıyla gerçek baskın savaşları oynar (gerçek dispatch, katkı sunucu tekrarından); eski kural
(boss hasarı ≥ %50 → 1 Köz) ve katkı payı AYNI savaştan hesaplanır. Toplam = Σ (anlık görüntü ortalaması × günlük hak 3).
Eski kuralın olayları seyrek olduğundan katmanlı örnekleme: ortalama hasarı ≥ 0,30 olan 197 anlık görüntüde 200'er savaş, geri
kalanında 48'er savaş (ayar: OFF 967000001 / 967100001 / 967200001; doğrulama: OFF 968000001 / 968100001 / 968200001;
her biri 57 592 savaş). Analiz `test/pve/koz_karsilastir.py` (önyükleme %95 GA anlık görüntüler üzerinden).

| | eski kural (toplam Köz, 32 oyuncu × 65 gün) | pve4 sabitleri 20/200 | oran | xp3 sabitleri 2/29 | oran |
|---|---|---|---|---|---|
| ayar | 6,33 | 54,27 | 8,57 [6,16–13,50] | 6,31 | **0,997** [0,72–1,56] |
| doğrulama | 6,63 | 54,27 | 8,19 [5,79–13,22] | 6,31 | **0,952** [0,68–1,52] |
| doğrulama, eski kural modelle (bd normal uydurma, P(bd ≥ 0,5)) | 5,70 | | 9,52 | | 1,107 |

**Yorum.** Benzetimdeki oyuncu yalnız silahını +5'e basar, zırhı düşen Standart/Nadir +1'dir; baskın hasarı çoğunlukla boss canının
%10–45'i arasında kalır. Eski kural bu dağılımda neredeyse hiç Köz vermez (oyuncu başına 65 günde ~0,2 Köz; olayların hepsi
Sv 61–65'te, ortalama hasarı ≥ 0,30 olan günlerde), pve4 sabitleri ise taban payla her geçerli katılıma 0,02 Köz verdiği için ~8–9 kat
fazla Köz üretiyordu (Köz, Örs'te başarı ×1,2; +9/+10 beklenen bedelini yarıya indirir: `XP_VE_EKONOMI.md` §B Örs tablosu).
Taban ve bonus tavanı aynı oranda küçültüldü (rampa biçimi, geçerlilik, destek tavanları ve istismar korumaları aynı); en az
müdahale budur. Belirsizlik büyük: eski kuralın toplamı az sayıda yüksek hasarlı günde toplanır, %95 GA ±%50 mertebesinde; nokta
kestirimi doğrulamada ±%5 içinde (0,952), model kestirimi 1,107.

**Yan etkiler (açıkça).** pve4'ün eşit ağırlıklı Sv 30/50/65 × S+4/N+5/N+7 dağılımında toplam artık eskinin 0,13 katı
(`koz_ayar.py` doğrulama verisi: yeni 0,68 / eski 5,30 Köz-%/savaş); yalnız S+4/N+7 ağırlığında 0,087. Yani Nadir +7 / Sv 50–65
hücrelerindeki güçlü oyuncu eskisinden çok daha az Köz alır; zayıf eşyalı oyuncu ise eskiden hiç almadığı yerde az da olsa alır.
Hangi dağılımın gerçek oyuncuyu temsil ettiği canlı veri olmadan bilinemez; görev tanımı gereği benzetimin dağılımı esas alındı.
Sekiz uzmanlığın hücre içi en büyük farkı 1,0 puan (≤ 10 hedefi; pve4'te 7,0), gerçek dağılımda yol başına savaş başı Köz farkı
0,47 puan (eski kural 1,46). `test/birim/katki.mjs` 30/30, `guvenlik.test.mjs` f) geçti; `koz_ayar.py` sabitleri katki.js ile aynı.
Arayüz payı üç basamakla gösterir (`ui-baskin.js` kozK: "+0,002").

| yol | eski kural, savaş başı Köz % (doğrulama) | xp3, savaş başı Köz % |
|---|---|---|
| agu | 0,00 | 0,29 |
| alaz | 0,00 | 0,20 |
| boran | 0,00 | 0,20 |
| bozan | 0,22 | 0,56 |
| nisanci | 0,00 | 0,29 |
| otaci | 1,40 | 0,48 |
| sur | 1,46 | 0,67 |
| yaran | 0,00 | 0,22 |

Ham veriler: `kanit/xp3/koz_*.jsonl.gz` (anlık görüntü başına savaşlar), özetler `kanit/xp3/koz_ozet_*.json`.


## 10. Son ayar (koz2, 2026-12-02, dal `f4/l_koz`)

**Sorun.** xp3 rampası (taban 2‰ + 29‰ × clamp((puan − 0,30)/0,50)) güçlü eşyalı oyuncuya eskisine göre çok az Köz veriyordu ve güncel
motorda (denge v91 sonrası) gerçek eşya dağılımındaki toplamı da tutmuyordu: aynı veride (ayar tohumu 971000001) eski kurala göre
**0,43** kat. Kullanıcı kararı: rol bazlı adil katkı korunur; güçlü ekipman ve gelişim **gerçek savaş katkısı yoluyla** anlamlı ödül
avantajı sağlar (eşya puanına sahip olmayı ödüllendiren yapay bonus yok).

### 10.1 Formül ve sabitler (`shared/katki.js` `KATKI`, `kozBonusHam`, `kozPay`)

```
puan  = d + destek                           (§3 ile aynı: tür tavanları 0,10/0,10/0,10/0,05, destek tavanı 0,15)
geçerli katılım                              (§3 ile aynı: kendi hamlesi ≥ 5, etkin oran ≥ 0,6, D > 0, puan ≥ 0,03)
x     = max(0, puan − lo)
bonus = round(bonusCap · x / (x + kap))      azalan verimli (içbükey), yumuşak doygun: bonusCap'e yalnız yaklaşır
pay   = geçerliyse base + bonus, değilse 0   (binde Köz; p.kozp birikimi ve 1000'de 1 Köz §3 ile aynı)
```

| sabit | değer | anlamı |
|---|---|---|
| base | 2‰ | adil taban (her geçerli katılım) |
| lo | 0,16 | bonusun başladığı katkı puanı (altı yalnız taban) |
| kap | 2,5 | doygunluk ölçeği: her ek puanın getirisi (kap/(x+kap))² oranında azalır |
| bonusCap | 106‰ | bonusun asimptotu; erişilebilir en yüksek puanda (1,15) bonus ≈ 30‰, pay ≈ 32‰ |

Pay eğrisi (binde): puan 0,10 → 2 · 0,16 → 2 · 0,20 → 4 · 0,30 → 8 · 0,40 → 11 · 0,50 → 15 · 0,60 → 18 · 0,80 → 24 · 1,00 → 29.
Marjinal getiri puan 0,48'de başlangıcın %78'i, 1,15'te %51'i. Bonus YALNIZ sunucu tekrarındaki katkı puanının işlevidir; eşya, güç,
seviye girdisi yoktur (birim testte istemci/eşya alanlarıyla aynı sonuç). Güçlü eşyanın avantajı, savaşta daha çok etkili hasar/destek
üretmesinden gelir; aynı eşyayla az katkı daha az pay alır.

**Neden bu biçim.** Hedef (a) her seviyede Nadir +7 / Nadir +5 = 1,15–1,30. Ölçülen ortalama katkı puanı oranı Sv 30/50/65'te
1,21 / 1,20 / **1,13**: Sv 65'te güçlü eşya puanı yalnız %13 artırır. Saf içbükey işlev bu oranı büyütemez (küçültür), saf doğrusal
pay Sv 65'te 1,13 verir. Eşik (lo) oranları büyütür, içbükeylik Sv 30'u (eşiğe yakın, esnekliği yüksek) Sv 65'ten çok büyütür; bu
yüzden uygun bölge dardır: Sv 65 alt sınıra, Sv 30 üst sınıra yakın. Tarama (`test/pve/koz2_ayar.py ara`, `kanit/koz2/tarama_ayar.txt`):
base 1–3 × lo 0,04–0,26 × kap 0,2–5; her aday için bonusCap (c) koşulundan çözülür. Seçim: üç seviyede hedef içinde ve kenar payı en
geniş adaylar arasında belirgin içbükeylik (kap 2,5) ve base 2.

### 10.2 Ölçüm düzeni

* (a)(b) `test/pve/koz_olc.mjs`: Sv 30/50/65 × Standart +4 / Nadir +5 / Nadir +7 (eşit bütçeli planlar) × 8 yol × N = 64; ayar OFF
  971000001 + 971000002 (9 216 savaş), doğrulama OFF 972000001 + 972000002 (9 216 savaş). GA: hücre içi savaşların önyüklemesi (2000).
* (c) XP_VE_EKONOMI.md §C yöntemi: `EKONOMI_65.mjs` (POLICY_CAP 70, 65 gün, 8 yol × 4 kademe = 32 oyuncu) anlık görüntüleri,
  hafta sonu günlerinde `koz_gercek.mjs` ile gerçek baskın savaşları; eski kural ve yeni pay aynı savaştan. Tohum başına 32 oyuncu;
  ayar 971000001 + 971000002, doğrulama 972000001 + 972000002 (anlık görüntü ve savaş tohumu aynı ofset; yüksek katman ofset +100000).
  Katmanlı örnekleme: ortalama hasarı ≥ 0,30 olan anlık görüntüde N = 200 (…001) / 100 (…002), diğerlerinde 48 / 24. Toplam
  89 808 (ayar) ve 89 352 (doğrulama) savaş. GA: **oyuncu (benzetim yörüngesi) düzeyinde** önyükleme (4000); aynı oyuncunun günleri
  bağımlı olduğundan xp3'teki anlık görüntü önyüklemesinden daha dürüst (ve daha geniş).
* JS ↔ Python: `koz_ayar.py pay` = `katki.js kozPay` doğrulama verisinde 4 608/4 608 (olc 972000002) ve 73 848/73 848 savaş
  (gerçek dağılım 972000001, ara sabitlerle); ayar verisinde 72 056/72 056.

### 10.3 (a) Nadir +7 / Nadir +5 ve Standart +4 (savaş başına beklenen Köz, %; 8 yol ortalaması)

| | ayar S+4 / N+5 / N+7 | ayar N+7/N+5 [GA] | ayar S+4/N+5 | doğrulama S+4 / N+5 / N+7 | doğrulama N+7/N+5 [%95 GA] | doğrulama S+4/N+5 [GA] | eski kural S+4 / N+5 / N+7 (doğr.) |
|---|---|---|---|---|---|---|---|
| Sv30 | 0,41 / 0,95 / 1,22 | **1,277** [1,266–1,289] | 0,435 | 0,41 / 0,95 / 1,21 | **1,272** [1,261–1,284] | 0,432 [0,427–0,436] | 0,0 / 0,0 / 3,1 |
| Sv50 | 0,46 / 1,14 / 1,42 | **1,248** [1,237–1,259] | 0,403 | 0,46 / 1,14 / 1,43 | **1,248** [1,237–1,258] | 0,399 [0,395–0,403] | 0,0 / 1,0 / 28,6 |
| Sv65 | 0,50 / 1,15 / 1,33 | **1,161** [1,152–1,170] | 0,434 | 0,50 / 1,15 / 1,34 | **1,164** [1,155–1,173] | 0,431 [0,427–0,436] | 0,0 / 0,4 / 14,6 |

Hedef (1,15–1,30) üç seviyede ayar ve doğrulamada tutuyor; Sv 65 alt sınıra yakın (doğrulama GA alt ucu 1,155). Standart +4 < Nadir +5
(oran 0,40–0,43) ve geçerli katılımda sıfır değil (taban + küçük bonus); geçerli katılım bütün hücrelerde %100. Karşılaştırma: xp3
rampası aynı ayar verisinde 1,86 / 1,59 / 1,38 (Sv 30/50/65; hedef dışı), S+4 yalnız taban. Eski kural güçlü eşyaya Sv 50'de %29 verir,
N+5 ve S+4'e neredeyse hiç: hedef aralığı, (c) toplamı korunurken bu uçurumu bilinçli olarak 1,16–1,28'e indirir.

### 10.4 (b) Sekiz uzmanlık arası erişim (doğrulama, savaş başına Köz %)

| hücre | sur | yaran | agu | nisanci | otaci | bozan | alaz | boran | yayılım (yp) | ayar yayılımı |
|---|---|---|---|---|---|---|---|---|---|---|
| Sv30 S+4 | 0,40 | 0,46 | 0,44 | 0,37 | 0,45 | 0,45 | 0,28 | 0,44 | 0,18 | 0,15 |
| Sv30 N+5 | 0,89 | 0,84 | 0,97 | 1,04 | 0,95 | 0,91 | 0,96 | 1,06 | 0,21 | 0,21 |
| Sv30 N+7 | 1,18 | 1,12 | 1,19 | 1,31 | 1,18 | 1,17 | 1,26 | 1,30 | 0,19 | 0,21 |
| Sv50 S+4 | 0,50 | 0,44 | 0,48 | 0,49 | 0,51 | 0,66 | 0,28 | 0,29 | 0,39 | 0,38 |
| Sv50 N+5 | 1,00 | 1,06 | 1,26 | 1,07 | 1,28 | 1,19 | 1,06 | 1,21 | 0,28 | 0,28 |
| Sv50 N+7 | 1,29 | 1,29 | 1,38 | 1,29 | 1,58 | 1,67 | 1,38 | 1,53 | 0,38 | 0,39 |
| Sv65 S+4 | 0,48 | 0,53 | 0,51 | 0,45 | 0,55 | 0,65 | 0,30 | 0,50 | 0,35 | 0,34 |
| Sv65 N+5 | 1,26 | 0,96 | 1,15 | 1,01 | 1,20 | 1,15 | 1,31 | 1,16 | 0,35 | 0,37 |
| Sv65 N+7 | 1,49 | 1,12 | 1,22 | 1,23 | 1,34 | 1,25 | 1,66 | 1,38 | 0,54 | 0,55 |

En büyük fark **0,55 yüzde puanı** (≤ 10 hedefi; xp3'te 1,0). Göreli olarak (hücre ortalamasına bölünmüş) en büyük fark Sv 50 Standart
+4'te %88'dir (0,28–0,66 %; alaz ve boran'ın düşük hasarı); mutlak değerler küçük olduğundan yüzde puanı hedefi rahat tutuyor.

### 10.5 (c) Toplam Köz: gerçek eşya dağılımı, eski kural ↔ koz2

| küme | tohum başına: eski → yeni Köz (oran) | eski, oyuncu başına | yeni, oyuncu başına | oran (nokta) | %95 GA (oyuncu önyüklemesi) | eski toplamda en büyük tek oyuncunun payı |
|---|---|---|---|---|---|---|
| ayar (971000001 + 971000002) | 971000001: 14,89 → 12,40 (0,833); 971000002: 10,56 → 13,05 (1,236) | 0,398 | 0,398 | **1,000** | [0,49–4,96] | 45 % |
| doğrulama (972000001 + 972000002) | 972000001: 4,98 → 12,34 (2,478); 972000002: 10,98 → 11,35 (1,034) | 0,249 | 0,370 | **1,484** | [0,69–6,73] | 47 % |

bonusCap ayar kümesinde oran = 1,000 olacak şekilde çözüldü. **Doğrulama nokta kestirimi 1,48: ±%5 hedefi TUTMADI.** Nedeni ölçülü:
eski kural (boss hasarı ≥ %50) benzetimde seyrek ve ağır kuyrukludur; toplamın %45–47'si tek bir oyuncu yörüngesinden gelir
(971000001 sur_1: tek başına 11,4 Köz), tohum başına eski toplam 5,0–14,9 arasında değişir (yeni kural 11,4–13,1, dar). Oyuncu
düzeyindeki %95 GA iki kümede de 1'i içerir ve ±%5'ten iki kat büyüklük mertebesi geniştir; yani ±%5'lik bir eşitlik bu örneklemle
doğrulanamaz. İlk tek tohumlu ayar (971000001, bonusCap 131) doğrulamada 2,98 vermişti; ikinci ayar tohumu eklenip yeniden ayarlandı
(bonusCap 106). Dört tohumun birleşik nokta kestirimi (ayar + doğrulama, 128 oyuncu) yeni/eski = 1,19. Daha dar bir (c) için eski
kural toplamını onlarca tohumla ölçmek gerekir (tohum başına ~1–1,5 saat bu makinede); yapılmadı.

### 10.6 (d) İstismarlar ve testler

`test/birim/katki.mjs` **39/39** (eski 30'un hepsi korunur; sabit eşitlik denetimi `hi` → `kap`). Yeni 9: bonus tekdüze artar;
azalan verim (ardışık artışlar küçülür); yumuşak doygunluk (0,8 → 1,0 hâlâ artar, pay ≤ base + bonusCap); **güçlü eşyayla yalnız
taban** (puan < lo → bonus 0, pay = base); rol adaleti (aynı puan, hasar ya da şifa bileşimi → aynı pay); **eşya/güç/seviye alanları
formüle girmez**; **güçlü eşyayla AFK** (süren hasar 8 000 yazsa da kendi hamleleri boş güçlendirme → 0); gerçek dispatch: aynı güçlü
eşya (Sv 50, kalite 1) az katkı politikasıyla daha az pay; güçlü/zayıf eşya: pay = base + round(bonus(puan)), fark yalnız sunucunun
ölçtüğü puandan. AFK, sahte istemci alanı, boş şifa, gereksiz hasar, kendi kendine katkı (destek tavanı), kontrol spam'i, çift sayım
korumaları §4'teki gibi değişmedi.

### 10.7 (e) Sunucu otoritesi

`node --test test/sunucu/guvenlik.test.mjs`: 29 geçti, 0 kaldı, 1 atlandı (PostgreSQL, DATABASE_URL yok; değişiklik öncesinde de
atlanıyor); "f) Köz katkısı sunucu otoritelidir" geçti. Katkı toplayıcı (`katkiSink`) ve sunucu akışı değişmedi; yalnız `kozPay`.

### 10.8 65. seviye süresi

Köz referans politikada ilerlemeyi etkilemez: `XP_POLICY.mjs` baskına girmez ve Örs'te Köz kullanmaz (`baskin|ember|kozp` 0 eşleşme);
EKONOMI_65 anlık görüntülerinde `kozp` hep 0. Denetim: `PATHS=sur TIERS=0 POLICY_CAP=70 SEED_OFFSET=973000001 DAYS=60 STOP_AT_65=1`
önce (xp3 katki.js) ve sonra (koz2) çıktısı **bayt bayt aynı** (65. seviye 38. gün; `kanit/koz2/xp65_once_sonra.txt`). Koşul
(ilerlemeyi etkileme) sağlanmadığı için 4 yol × 4 kademe önce/sonra koşusu yapılmadı; yalnız bu bir yol koşuldu.

### 10.9 Oyuncu metni (TR + EN)

`ui-baskin.js` KOZ_KURAL ve `js/i18n/en-ui.js`: "Köz kuralı: geçerli katılım taban pay verir; hasar, cana yazılan şifa, emilen kalkan,
önlenen hasar ve düşmana kaybettirilen hamle katkı payını artırır. Her ek katkının getirisi biraz daha azdır (sert tavan yok). Eşya
tek başına pay getirmez, yalnız savaştaki katkın sayılır. Pay birikir, her 1,00 birikim 1 Tav Közü olur." / "… raise the contribution
share. Each extra bit of contribution adds a little less (no hard cap). Gear alone earns nothing; only what you contribute in the fight
counts. …". Savaş sonu dökümü (taban + katkı, birikim) biçimi aynı. `kullanici_kabul/veri/kabul_veri.js` (kabul paketi dökümü) eski
cümleyi taşır; kapsam dışı olduğu için yeniden üretilmedi.

### 10.10 Reddedilen seçenekler

* **xp3 rampası (2/29, lo 0,30–hi 0,80):** N+7/N+5 1,38–1,86 (hedef dışı), S+4 yalnız taban, güncel motorda toplam eski kuralın 0,43'ü;
  basamaklı tavan (0,80 üstü katkı ödülsüz).
* **Saf doğrusal (eşiksiz):** Sv 65'te oran 1,13 < 1,15; azalan verim yok.
* **Güçlü içbükeylik (kap ≤ 1, x/(x+kap) ya da üstel doygunluk):** Sv 65 oranı 1,15'in altına iner ya da kenar payı < 0,005 (önyüklemede
  hedef içinde kalma olasılığı ≤ %70).
* **Dışbükey (üstel) eğri:** oranları en kolay tutturur ama "azalan verim" koşulunu çiğner.
* **Eşya puanına bağlı çarpan:** kullanıcı kararıyla yasak (avantaj katkıdan doğmalı).
* **Daha ince birim (1/10 000):** kayıt göçü gerektirir; tamsayı ‰ yuvarlaması hücre ortalamalarında ihmal edilebilir (puan dağılımı
  yuvarlamayı titreştirir).
* **Tek ayar tohumu (971000001, bonusCap 131):** o tohumdaki tek uç oyuncu yüzünden doğrulamada 2,98; iki tohumla yeniden ayarlandı.

### 10.11 Ham veriler (`kanit/koz2/`, ~400 KB)

`olc_<tohum>.tsv.xz` (hücre satırları: puan × 10⁴, geçersiz/eski kural işaretleri), `gercek_<tohum>.tsv.xz` (anlık görüntü başına
savaşlar, aynı kodlama; katman t/y), `ozet_ayar.json`, `ozet_dogrulama.json` (`koz2_ayar.py olc` çıktısı: a/b tabloları, yol değerleri,
GA, c), `tarama_ayar.txt` (parametre taraması), `xp65_once_sonra.txt`. Puan 10⁻⁴'e yuvarlanmıştır (boyut sınırı); tam hassasiyetli
satırlar `koz_olc.mjs` / `koz_gercek.mjs` ile aynı tohumlardan yeniden üretilir. Yeniden üretim:
`python3 test/pve/koz2_ayar.py olc <olc1,olc2> '<t1 taban+yuksek>;<t2 taban+yuksek>' [base bonusCap lo kap]`.

## §11 Entegrasyon ayarı (Fable, 2 Ara 2026)
§10'daki sabit `bonusCap = 106` iki ayar tohumunda toplam Köz'ü eski kurala eşitliyordu (1,000) ama iki doğrulama tohumunda 1,48
çıktı; dört tohumun birleşik oranı 1,19'du. Eski kuralın toplamı çok seyrek olaylara dayandığı için (toplamın %45–47'si tek
oyuncudan) hiçbir tek küme güvenilir değil; en iyi tahmin dört tohumun birleşimi. Bu yüzden bonus sabiti birleşik orana göre
ölçeklendi: **bonusCap 106 → 90** (birleşik oran ≈ 1,02; bonus doğrusal ölçeklendiği için kaba hesap: 2‰ taban sabit, bonus × 0,85).
Formülün biçimi, taban, eşik ve doygunluk değişmedi; Nadir +7 / Nadir +5 oranı bonusun ölçeğinden hemen hemen bağımsızdır
(taban payı küçük olduğu için oran en çok ~0,01 değişir) ve 1,15–1,30 bandında kalır. `katki.mjs` 39/39.
**Sınır:** bu ayar yeni tohumla ayrıca doğrulanmadı (tohum başına 1–1,5 saat); toplam Köz hedefi ±%5 İSTATİSTİKSEL OLARAK
DOĞRULANMIŞ DEĞİL, yalnız nokta tahmini merkezlendi. Dört tohumun oyuncu düzeyinde güven aralığı geniştir.
