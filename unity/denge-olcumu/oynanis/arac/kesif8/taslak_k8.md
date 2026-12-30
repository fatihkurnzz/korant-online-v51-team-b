# 1’den 65’e: günde en çok 8 saat keşifle

> 30 Aralık 2026. Aynı test, aynı karakterler, evcil hayvansız. Tek değişiklik: keşif artık günde en çok 8 saat.

## Kısaca

- **İlerleme değişmedi.** 32 karakterin 32’si yine 65’e vardı: Sv 50 yine 7. günde, Sv 65 yine 19–20. günde. Hepsi Çetin’i ve Yaman’ı da yenilmeden bitirdi.
- **Keşif parası yarıdan aza indi:** 65’e kadar karakter başına {{f(kes(EA)['para']/1000,'.0f')}} bin yerine {{f(kes(A)['para']/1000,'.0f')}} bin akçe.
- **Bu kayıp hissedilmiyor.** 65 olan karakterin elinde ortalama {{f(mn([sv(r,65)['akce'] for r in EA])/1e6)}} milyon yerine {{f(mn([sv(r,65)['akce'] for r in A])/1e6)}} milyon akçe kalıyor. 50’den sonra hiçbir karakterin parası {{f(math.floor(EN50/1e5)/10)}} milyonun altına düşmedi, para hiç dar boğaz olmadı.
- **Zor kısım yine Sv 21–38 arasındaki bosslar:** {{len(tum)}} yenilginin {{sum(20<v<39 for v in tum)}} tanesi orada. Sıralama da aynı: en çok zorlanan Sur Bekçisi, sonra Otacı ve Büyübozan.
- **Yükseltmek yine şart değil.** Eşyasını hiç yükseltmeyen 16 karakter de aynı günlerde 65 oldu, Çetin’i ve Yaman’ı yenilmeden bitirdi. 50’den sonra yükselten ortalama %{{yz(gm(A2,65),gm(H,65))}} daha güçlü.

## Yeni keşif kuralı

- Günde en çok 8 saat. Süre keşfe çıkarken düşer, hak her gün 00.00’da yenilenir.
- Seçenekler 15 dakika, 1 saat, 4 saat ve 8 saat. Kalan süreye sığmayan seçenek kapanır.
- Erken dönen ödül almaz; aynı gün içinde dönerse süresi geri gelir.
- Gece yarısını aşan keşfin süresi başladığı günden düşer, ödülü ertesi gün alınır.
- **Yalnız Premium’da olan 24 saatlik keşif kalktı,** çünkü 8 saate sığmıyor. Premium’un iki kat keşif ödülü duruyor.
- İki kez 4 saat, tek seferde 8 saatten %25 fazla kazandırıyor. Kısa keşifler saat başına zaten daha çok veriyordu, bunu değiştirmedim.

## Eski ve yeni kural yan yana

Oklar eski kuraldan (günde yaklaşık 20 saat keşif) yeni kurala. Sayılar karakterlerin ortalaması.

{{farkt()}}

- Keşif deneyimin yalnız %{{f(kespay(EA)[1])}} kadarını veriyordu, şimdi %{{f(kespay(A)[1])}} kadarını veriyor. Seviye hızı bu yüzden değişmedi.
- 65’e 20. günde varan karakter sayısı {{G65(EA)[20]}} yerine {{G65(A)[20]}}, ortalamada 0,1 günlük fark.
- Güç farkları keşiften değil, şanstan: kiminde Örs tuttu, kiminde yandı, kimine başka eşya düştü. Sekiz uzmanlığın ortalaması {{im(yz(gm(A,65),gm(EA,65)))}}.

## Nasıl oynandı

Her uzmanlıktan 4 karakter, toplam 32. Bir önceki koşuyla aynı kurallar:

- **Sv 50’ye kadar** yükseltme yok, eşya alışverişi yok, para birikiyor. Tek istisna, “Örs’ün Sesi” ana görevinin istediği bir deneme.
- **Sv 50’den sonra** yalnız işe yarayacaksa ve risk düşükse yükseltme. En çok +7.
- **Keşif her gün:** günde iki kez 4 saat. Toplam {{NG}} günün {{NG-len(EK)}} tanesinde 8 saatin tamamı kullanıldı. Kalan {{len(EK)}} günde savaşlar uzun sürdüğü için ikinci 4 saat araya sığmadı, o günler 7 saatte kaldı.
- Günde 4 kez oyuna giriliyor, günlük 100 bölüm hakkı her gün bitiriliyor.

## Bütün sınıflar tek tabloda

{{ozett()}}

Bu tabloda ve aşağıdaki sınıf tablolarında süre ve para orta değer (dört karakterin ortadakileri), yenilgi ortalama. Meydan yenilgileri ve ilk iki gündeki otomatik tekrar savaşlarında alınan {{sri}} yenilgi bu sayılara girmez.

@KARTLAR@

## Yükseltmek gerekli miydi?

Bu kez de aynı 16 karakter (uzmanlık başına 2) üç ayrı biçimde oynadı: hiç yükseltmeden, 50’den sonra yükselterek ve baştan yükselterek. Güç, hiç yükseltmeyene göre. Oklar hiç yükseltmeyenden 50’den sonra yükseltene.

{{karst()}}

- Hiç yükseltmeyen 16 karakterin 16’sı da Çetin’i ve Yaman’ı bitirdi, Sv 50’den sonra bölümlerde hiç yenilmedi. {{len(y7)}} tanesi hazır +7 parça edinmişti (Pazar ya da ganimet); ötekiler onsuz da aynı sonuca vardı.
- 50’den sonra yükselten ortalama %{{yz(gm(A2,65),gm(H,65))}}, baştan yükselten %{{yz(gm(F,65),gm(H,65))}} daha güçlü.

## Örs’te ne oldu?

Karakter başına ortalama, Sv 65’e kadar.

{{orst()}}

Tutma oranları (50’den sonra ve baştan yükseltenler birlikte, közsüz): +5 → +6 {{k6[1]}} denemede {{k6[0]}} kez (%{{f(100*k6[0]/k6[1],'.0f')}}, kuralda %60). +6 → +7 {{k7[1]}} denemede {{k7[0]}} kez (%{{f(100*k7[0]/k7[1],'.0f')}}, kuralda %30; sayı az).

## Para nereden geldi?

Karakter başına ortalama, 65 olunan günün sonuna kadar.

{{gelirt}}

Aynı sürede gider: Örs {{f(harc,'.0f')}} bin, maden geliştirmesi {{f(HH['mine.upgrade']/1000,'.0f')}} bin, Pazar’dan eşya {{f(pz(A),'.0f')}} bin, Pazar’dan köz {{f(kzo,'.0f')}} bin, iksir {{f(HH['npc.pot']/1000,'.0f')}} bin.

## Sınırlar

- Karakterleri yapay oyuncu oynattı. Gerçek oyuncu daha çok yenilebilir.
- Uzmanlık başına 4 karakter var, karşılaştırmada 2. Tek bir sınıftaki küçük farklar şans olabilir.
- Karakterlerin hiçbiri Premium değildi.
- Kule, Baskın, Akın, Sancak ve Anıt oynanmadı. 65’ten sonraki uzun dönem ölçülmedi.
