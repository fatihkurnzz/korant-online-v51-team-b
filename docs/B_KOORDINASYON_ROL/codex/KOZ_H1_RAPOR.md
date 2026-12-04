# B2-02 · H1 geliştirici adayı

Mühürlü kaynak `516f61017790711528f212aa52b144ef6d45434e` · `team-b/codex-economy` · ürün kararı `e13eead2e81c7914a5461c6aa9b695ff46d612b3`. Üç H1 kapısı geliştirici verisinde sağlandı. B2-02 bağımsız kabulü açıktır. Birleşik kaynak, paket üretimi ve koşu kaydı Neon'a aittir. Sonnet'in 16×64 bağımsız doğrulamasını Opus başlatır.

## Kök neden ve değişiklik

Eski %50 hasar eşiği eşit büyüklükte ve aynı katman ağırlığındaki dört yörünge grubunda 519/21/68/91 ödeme üretti. Eski 699 ödülün 425'i ilk gruptaki iki Platin Sur yörüngesinde toplandı. Aynı başlangıç ve savaş tohumlarıyla yasal ekipman çaprazında donanım bütünü 9,85–10,18 yüzde puan, ana silah tek başına 3,06–3,29 yüzde puan hasar farkı yarattı. Seyrek olaylara ek savaş ayıran katmanlı koşu her günü kendi örnek sayısına bölüp üç günlük hakla ağırlıklandırdı. Grup farkı devam etti. [Kök tanı ve korunmuş 9f3b14e kanıtı](KOZ_KOK_RAPOR.md).

H1 geçerli katılıma 5.248 alt birim verir. Bonus, aktivasyon eşiği 0,32 üzerinde azalan marjinal getirili üstel birikimdir. Bonus asimptotu 60.223 alt birimdir. Ödeme 1 Köz = 1.024.000 alt birim ölçeğinde tam sayıyla taşınır. Eski `kozp` binde Köz bakiyesini, yeni `kozr` alt birim artığını saklar. Eşit katkı puanı aynı ödemeyi alır. Ekipman ancak savaşta gerçekleşen katkı üzerinden avantaj sağlar. D/H/A/M/C hesabı, geçerlilik ve sunucu tekil kapatma kuralları korunur. Eski katkı kaydı olmayan savaşların %50 ödeme dalı korunur. Üretim farkı `katki.js`, baskın Köz kapatması ve `kozr` varsayılanıyla sınırlıdır.

## Kapı 1 · Kişisel arz

Sekiz geliştirici bloğu, blok başına 64 yörünge, toplam **512 yörünge ve 73.728 Dünya Baskını**. Her 65 günlük yörüngenin 18 açık baskın gününde sekiz gerçek savaş katkısı ölçüldü. Günlük ortalama üç giriş hakkıyla çarpıldı. Bağımsız istatistik birimi ilerleme bloğu. Kişi başına ortalama **0,301050 Köz**, %95 blok t aralığı **0,297928–0,304172** ve CV **0,01240**. Aralık 0,285–0,315 içinde.

Aynı savaşlardan eski %50 kuralı ayrı hesaplandı. Sekiz blokta kişi başına 0,05859 / 0,01758 / 0,21680 / 0,20508 / 0,02930 / 0,24023 / 0,04688 / 0,04102 Köz. Başlangıç bakiyesi sıfır olan ilk üç savaşlık 512 kampanyada kişisel katkıdan tam Köz oluşmadı. Kesirler saklandı. Ortak baraj postası Kapı 3'e işlendi.

Daha önce açıklanmış dört referans bloktaki 256 yörüngenin aynı ham katkıları da yeniden puanlandı. Ortalama 0,300091, %95 blok aralığı 0,295870–0,304313. Bu dört blok geliştirme sırasında erişilebilen referanstır. [Kapı 1 ham çıktısı ve 64 katman](koz-h1-kanit/gates12-final.json).

## Kapı 2 · Uzmanlık, ekipman ve XP

Donmuş R28 fikstürlerinden Sv30/50/65, iki ekipman katmanı, sekiz uzmanlık, dört premium kademesi ve iki halkta **3.072** yasal savaş. Her seviye ve katmanda akçe, taş ve toz bütçesi eşitliği ve gerçek kuşanım kontrol edildi. En yüksek/en düşük uzmanlık ortalaması **1,170**, altı seviye/ekipman hücresindeki en yüksek değer **1,471**. Üst sınır **1,50**. Sekiz uzmanlık × dört kademe × iki halkın ayrı sonuçları ve hücre maliyetleri ham dosyalarda durur.

| Nadir +7/+5 | Tahmin | %95 güven aralığı |
| --- | ---: | ---: |
| Sv30 | 1,266 | 1,258–1,273 |
| Sv50 | 1,256 | 1,248–1,265 |
| Sv65 | 1,171 | 1,164–1,178 |

Eşya ölçümünde 18.432 gerçek savaş. Üç aralık da 1,15–1,30 içinde. Sv65 XP ortalamaları Normal/Bronz/Gümüş/Platin için **39,078 / 36,703 / 31,500 / 27,672** gün. Her kademede **128/128** yörünge Sv65'e ulaştı. Hedefler **40/36/32/28 ±1**. [Eşit bütçe, eşya ve ilerleme çıktıları](koz-h1-kanit/gates12-final.json).

## Kapı 3 · Kaynak, harcama ve bakiye

Botsuz düşük/orta/yüksek katılım × dört premium kademesi. Her hücre bir Sur yörüngesi, toplam **12 × 365 = 4.380** gün. Düşük katılımda başka baskın katılımcısı yok. Orta ve yüksek katılım için 6 ve 64 katılımcı arka planı, yasal donanımlı 128 gerçek savaşın hasar profillerine dayanır. Senaryolar örnek yönetim ve etkinlik takvimleridir. Sıfır alan payı gözlenen örnekten gelir. Her ufukta her sunucuda Normal için 0/1, premium kademeleri için 0/3.

| Normal rota | Gün | Kişisel tam | Baraj | Aylık | Akın | Ocak | Nöbet | Düşüm | Harcanan Köz | Kalan |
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

Normal düşük katılım rotası sıfır bakiyeyle başlar. İlk tam Köz **14. gün, Sv48, 4-3** düşümüdür. O ana dek diğer altı kaynak sıfırdır. 365 günde ortak baraj ve Kristal Nöbeti ödemesi sıfır kaldı. Aynı rota aynı tohumla yeniden 65 gün çalıştırıldı ve ilk ödül bire bir eşleşti. +7/+8/+9/+10'a ilk erişim günleri sırasıyla **40/79/113/314**. Tüm kademelerde kişisel kesir, toplam kaynaklar, taş, akçe, Muska, başarısızlıkta eşya seviyesi düşüşü ve harcanabilir bakiye ayrı alanlarda durur. Düşüm ve Örs üretim kuralları, kaynak miktarları ve premium sözleşmesi korundu. [36 ufkun özeti](koz-h1-kanit/ledger-summary.json) · [Günlük ham defter ve tekrar](koz-h1-kanit/ledger-raw.tar.gz).

## Regresyon ve entegrasyon kaydı

H1 tam sayı hesabı, eski kayıt, eski baskın kapatması, tekrar/AFK ve gerçek HTTP, savaş otoritesi, Örs, kaynak sözleşmeleri, PostgreSQL ve 1.024 eski savaş kaydı denetlendi. Mühürlü kaynaktaki ödeme işlevi 73.728 ham savaşta kayıtlı tam birimlerle bire bir eşleşti.

İlk tam koşu `8c4ab60` üzerinde paket tazeliği, iki eski birim testi ve İngilizce dizgi taramasında kaldı. Dizgi düzeltmesi `ae16857` ile işlendi. `test/birim/katki.mjs` eski binde yuvarlamayı, `test/birim/xp_goc.mjs` eski kayıt alan kümesini bekliyor. Neon'un yetki alanı için iki asgari beklenti değişikliği ayrı yama olarak ekli. Her iki test yamalı geçici ağaçta gerçek adayla doğrulandı. Yayın paketi geçici ağaçta üretildi. Üretilecek birleşik paket ve yamanın uygulanması Neon'un entegrasyon kaydına bağlı. Geçici ağaçtaki tam koşuda bütün çalıştırılan adımlar geçti. Standart koşucunun sistem PostgreSQL adımı atlandı ve koşucu 1 döndü. Mühürlü adayın gömülü gerçek PostgreSQL içeren ayrı hedefli koşusu 48/48, atlama 0 ile geçti. [Geliştirici regresyon günlükleri](koz-h1-kanit/regresyon/) · [Neon için test yaması](koz-h1-kanit/NEON_H1_BIRIM_UYUM.patch).

[R28/R29 dondurulmuş koşucular, NI-1 ve NI-2(a) kanıtı](NI1_NI2.md). [Kaynak, komutlar, kayıt noktaları ve SHA-256](koz-h1-kanit/README.md).
