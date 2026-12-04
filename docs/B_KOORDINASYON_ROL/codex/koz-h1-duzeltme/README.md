# B2-02 · Köz H1 düzeltmesi

Giriş kimliği `B2-H1-20261204`. Mühürlü kaynak `33982bff01aad4227860c38392795d9cd4610d2a`, dal `team-b/codex-economy`. Geliştirici sonucu **BLOCKED / REVIEW**. Sv65 ekipman bandı açık. [Neon devri](NEON.md) · [Kaynak manifesti](ADAY_DOSYALARI.sha256) · [Kanıt manifesti](SHA256SUMS).

## Kök neden ve düzeltme

`516f610` ödemesi, `max(0, sc − 0,32)` kullandığı için 0,32 öncesinde sıfır marjinal bonus, hemen sonrasında pozitif marjinal bonus veriyordu. 0,31/0,32/0,33 için ödeme 5.248/5.248/5.488 alt birimdi. Yeni sözleşme eski kaynakta yuvarlama öncesi ve tam sayı eşik kontrollerini kırdı (4 geçti, 2 kaldı, RC=1).

Geçerli katkıda `u = sc − 0,03`. Yeni eğri alt birim cinsinden `1960 + 441944 × (1 − exp(−u/30))`. Birinci türev `441944 × exp(−u/30) / 30 > 0`. İkinci türev `−441944 × exp(−u/30) / 900 < 0`. Yeni tam birimler 6.066/6.212/6.357, artışlar 146 ve 145. 0,03 katılım sınırında geçerli kayıt 1.960 alt birim alır. Sözleşme, tüm nominal 0,03–1,15 aralığında farklı adımlarla yuvarlamasız içbükeyliği ve 112.001 sabit nokta üzerinde monotonluk ve ±0,5 alt birim hatayı kontrol eder. AFK/geçersiz katılım ve pozitif taban ayrı sınırdır.

D/H/A/M/C, geçerlilik, 1.024.000 alt birim/Köz, `kozp`/`kozr`, eski savaş dalı ve kapatma korumaları korunur. Diğer meşru kaynakların miktarları, fiyatlar, premium oranları, Örs ve XP kuralları korunur. `516f610` ile karşılaştırıldığında tek üretim kaynak farkı `katki.js` katkı eğrisidir.

## Kapı 1 · Geçti

Sıfır bakiye ile sekiz geliştirici bloğu × 64 oyuncu. 73.728 gerçek baskının arşivlenmiş ham katkısı yeni kaynakla yeniden puanlandı. Her yörüngede 18 açık gün ve gün başına 8 örneğin ortalaması, üç yasal giriş hakkıyla ağırlıklandırıldı. Blok t ortalaması **0,300000 Köz**, %95 GA **[0,294905; 0,305096]**. İlk üç gerçekleşmiş oyun kullanıldığında yalnız kişisel katkı bakiyesinden 512 kişinin hiçbiri 65. günde tam Köz çıkarmadı.

Eski %50 hasar kuralının eşlenmiş ortalaması **0,106934** Köz. Sekiz blok sırasıyla 0,05859 / 0,01758 / 0,21680 / 0,20508 / 0,02930 / 0,24023 / 0,04688 / 0,04102. [Blok ve 64 katman çıktısı](gates12-final.json) · [Yeniden puanlanmış ham kayıtlar](raid-rescored.tar.gz).

## Kapı 2 · Sv65 açık

Eşit yasal bütçeli 3.072 savaşta sekiz uzmanlık ortalamasının oranı **1,17565**. En yüksek seviye/ekipman hücresi oranı **1,49634** (Sv50 Standart +4). 8 uzmanlık × 4 premium × 2 halk, altı ekipman/seviye hücresi için ayrı raporlandı. Katman başına gerçek ödeme ve kuşanım maliyeti ham dosyada. Sv65 XP ortalamaları Normal/Bronz/Gümüş/Platin için **39,078 / 36,703 / 31,500 / 27,672 gün**, her kademede 128/128 Sv65. Doğrulanmış ilerleme kayıtları tekrar koşturulmadı.

| Nadir +7/+5 | Oran | %95 GA | Sonuç |
| --- | ---: | --- | --- |
| Sv30 | 1,15506 | [1,15053; 1,15943] | İçinde |
| Sv50 | 1,15916 | [1,15437; 1,16417] | İçinde |
| Sv65 | 1,10616 | [1,10199; 1,11045] | Açık |

18.432 gerçek ekipman savaşı ve 4.000 eşlenmiş bootstrap örneği kullanıldı. [Ekipman, uzmanlık ve XP](gates12-final.json) · [Ekipman ham](gear.jsonl.gz) · [Eşit bütçe ham](equal.jsonl.gz).

Sv65 sınırı yalnız bu geliştirici fikstürü ve korunmuş katkı puanları için geçerlidir. Artan içbükey bir ham ödeme, geçerli aralığın başında pozitif bir sabit ile `min(sc−minSc,t)` fonksiyonlarının negatif olmayan karışımı olarak temsil edilebilir. Her bileşenin +7/+5 ortalama oranı, ardışık gözlenmiş katkı noktaları arasında doğrusal kesirdir; uç noktalar maksimumu kapsar. 67.181 düğümde yuvarlamasız üst sınır **1,145051**. Kapı 1 alt sınırı, Sv65 +5 ham ortalaması için alt sınır sağlar. Ödeme başına ±0,5 alt birim dahil +7/+5 üst sınırı **1,145250**. Mevcut puan ve örneklemde ödeme eğrisini tek başına ayarlamak Sv65 için 1,15 alt sınırına ulaşamaz. [Sınır hesabı](fixed-score-bound.json) · [Hesaplayıcı](fixed_score_bound.py).

Denenen erken doyan üstel eğriler Sv65 marjını daha çok düşürdü. Tarama ve yaklaşık parçalı içbükey uygunluk çözümü sabit puanda sonuç vermedi. Ayrı bir araştırma denemesinde H/A/M/C ağırlıklarına geniş aralık verildi. Pozitif tabanı sıfıra yaklaştıran Sv65 odaklı deneme %95 alt sınırda 1,14573 ve rol oranında 1,69030 verdi. Uzmanlık oranını hedefleyen deneme Sv65 alt sınırında 1,14395 kaldı. İki deneme de üretime taşınmadı. [Eğri taraması](fit.log) · [Ağırlık denemesi](fit-support-bootstrap.log).

## Kapı 3 · Geliştirici verisinde geçti

Düşük/orta/yüksek sunucuda sırasıyla 0/6/64 ek insan katılımı modeli kullanıldı. Orta ve yüksek arka plan, 128 gerçek yasal savaşın insan ekipman profillerini örnekler. Bot katkısı yoktur. Dört premium kademesi ve üç katılım düzeyi için 12 Sur yörüngesi, toplam 4.380 günlük kayıt ve 36 ufuk. Her hücrede bir yörünge var. Her sunucu ve ufukta sıfır Köz alan 0/1 Normal ve 0/3 premium. Bu oranlar gözlenen örnekleri gösterir.

| Normal sunucu | Gün | Kişisel tam | Baraj | Aylık | Akın | Ocak | Nöbet | Düşüm | Harcanan | Bakiye |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Düşük | 65 | 0 | 0 | 0 | 16 | 0 | 0 | 3 | 19 | 0 |
| Düşük | 180 | 1 | 0 | 0 | 55 | 0 | 0 | 5 | 61 | 0 |
| Düşük | 365 | 2 | 0 | 0 | 116 | 0 | 0 | 7 | 107 | 18 |
| Orta | 65 | 0 | 18 | 0 | 15 | 0 | 3 | 3 | 26 | 13 |
| Orta | 180 | 1 | 60 | 8 | 51 | 1 | 27 | 8 | 29 | 127 |
| Orta | 365 | 3 | 129 | 20 | 112 | 4 | 69 | 18 | 29 | 326 |
| Yüksek | 65 | 0 | 63 | 0 | 15 | 0 | 3 | 3 | 26 | 58 |
| Yüksek | 180 | 1 | 175 | 8 | 51 | 1 | 27 | 8 | 29 | 242 |
| Yüksek | 365 | 3 | 364 | 20 | 112 | 4 | 69 | 18 | 29 | 561 |

Dört kademenin her ufuktaki Köz kesri, üretilen harcanabilir tam Köz, ilk gün, +7/+8/+9/+10 ilk erişim günleri, taş/akçe/Muska ve seviye kaybı [36 satırlık CSV](ledger-horizons.csv) ve [defter özeti](ledger-summary.json) içinde. Günlük eylemler, harcamalar ve makbuzlar [ham profillerde](ledger-initial-raw.tar.gz).

İlk Normal rota denemesinde `1449000001` tohumu 63. günde tek başına %33 ortak barajı açıp 2 Köz aldı. Özetleyici ilk denemeyi reddetti. Bu olay, önceki muhasebe kontrolündeki geçerli `kademe 1 → 2 Köz` olasılığını da ortaya çıkardı. Sözleşme `0 / 2 / 7` ödülünü ve kademe 1/2/3 karşılıklarını üretim kuralına göre doğrular. [Reddedilen olay](ledger-first-disqualification.json) · [Ham hata](ledger-first-analysis.stderr).

### Tekrarlanabilir Normal rota

Sur uzmanlığını seçin. Ölçülen politika dört günlük oturumda (`00:00/06:00/12:00/18:00`, sunucu UTC+3) günlük hediye, maden toplama ve açık aşamaları oynama ile ilerler. İlk temizlemelerde yasal düşen ekipmanı kuşanır, gereksiz parçaları satar ve uygun taş/akçeyle ana silahı +5'e kadar yükseltir. Enerji uygunsa açık Kuyu rotasına girer. Ölçüm politikası günlük en fazla 70 çiftçilik savaşı yapar. Sv50'ye ulaşınca her üçüncü rota günü `20:00` Akın penceresinde tek solo deneme yapar. Üretim eşiği 500 puan ve bu puanla ödül bir tam Köz. Bu rotanın koşuları Dünya Baskını ve Kristal Nöbeti'ne girmez, başka oyuncu veya premium ödülü almaz. Düşümler deftere yazılır ve başarı Akın'ın kendi ödemesiyle ölçülür.

16/16 Normal oyuncu 18. günde, Sv51–52 aralığında, ilk solo Akın denemesinde 560 puanla bir tam Köz aldı. Sekiz oyuncu Sancak, sekizi Ocak. Hiçbiri bu ödülden önce Köz harcamadı. Ortak baraj postası ve kişisel baskın geliri 0. 65. gün sonu harcanmamış Köz bakiyesi 7/16 oyuncuda en az bir, kalan dokuz oyuncu kazandığı Közleri Örs'te harcadı. Kazanılan Köz, Örs'te isteğe bağlı tüketilmediği sürece cüzdanda kalır. [16 rota özeti](ledger-summary.json) · [Ham rota, tohum ve kayıt noktaları](routes-raw.tar.gz).

## Regresyon ve kanıt devri

Yeni sözleşme 6/6, gerçek PostgreSQL içeren hedefli seçki 55/55 ve atlama 0. V11/V19/V82/V90 eski kayıtları 1.024/1.024. Güncellenmiş iki birim testi yaması geçici aday ağacında doğrulandı. Geçici paket üretimi ve tazelik geçti. Standart birleşik tam regresyon açık. [Gerçek komutlar, çıkış kodları ve tohumlar](KOSU.md) · [Neon uygulama notu](NEON.md).

Eski `c3e0bed` arşivindeki 512 XP makbuzu, 73.728 baskının olay/katkı girdisi, eski %50 eşlenmiş karşılaştırması ve 128 kişilik arka plan savaş havuzu doğrulanarak devralındı. Motor, ekipman, olay ve ilerleme girdilerinin farkı yalnız ödeme, bakiye artığı ve isteğe bağlı defter kancasındadır. Eski ödeme, ekipman oranı ve uzun dönem Köz bakiyeleri tarihsel kanıttır. NI-1/NI-2(a) dondurulmuş girdilerinde bu düzeltme kapsamında değişiklik olmadı. Eski tek tohum Normal rota örneği yeni rota doğrulaması yerine kullanılmadı.

B2 açık. Eksik kapı Sv65 Nadir +7/+5. Birleşik SHA, gerçek PostgreSQL dahil standart tam regresyon ve bağımsız doğrulama daha sonra Neon/Opus ve GPT/Dot kayıtlarıyla kapanır.
