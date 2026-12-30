# Premium’suz oyuncu: 1’den oyun sonuna

> 30 Aralık 2026. 64 Premium’suz karakter (8 uzmanlık, üç oyuncu tipi) ve karşılaştırma için 24 Premium’lu karakter. Hepsi evcil hayvansız, günde 8 saat keşif kuralıyla. “Oyun sonu” burada Sv 65, sonra Çetin ve Yaman zorluklarının bitmesi demek.

## Kısaca

- **Premium’suz oyuncu oyun sonuna rahat varıyor.** Günde 4 kez giren 19–20. günde, günde tek 20 dakika giren 20–27. günde Sv 65 oluyor. 64 karakterin 64’ü de Çetin’i ve Yaman’ı bitirdi.
- **Savaş zorluğu Sv {{ZOR_}} arasındaki bosslarda.** 107 yenilginin 99’u bu arada, kalanı Sv 9–16’da. 38’den sonra hiçbir karakter bölüm savaşı kaybetmedi.
- **Asıl engel beklemek.** Günde 100 savaş hakkı var; 50’den sonra her 5 seviye 3,5–5 gün sürüyor, çok oynamak bunu kısaltmıyor.
- **Premium 65’i 2–3 gün öne çekiyor,** güç vermiyor. Yenilgi sayısı aynı.
- **Parasız oyuncu da Premium alabiliyor.** Premium 500 yakut; çok oynayan bu yakutu ilk gün, az oynayan 3–5. günde topluyor.

## Kimler oynadı

- **Günde 4 giriş, süre sınırsız (32 karakter):** her gün 100 savaş hakkını bitirir. Bunlar bir önceki testin karakterleri; hiçbirinde Premium yoktu.
- **Günde 2 giriş, 20’şer dakika (16 karakter):** yeni koşu.
- **Günde 1 giriş, 20 dakika (16 karakter):** yeni koşu. Süresini önce yeni bölüme, sonra seri savaşa, kalırsa günlük bosslara harcar.

Öteki kurallar önceki testle aynı: Sv 50’ye kadar yükseltme ve alışveriş yok, sonra düşük riskli ve en çok +7. Gerçek para hiç harcanmadı.

## Ne kadar sürede varıyor?

@varist@

- Sv, Çetin ve Yaman sütunları kaçıncı günde varıldığını gösterir. “Günde” sütunu, 65’e kadarki günlük oyun süresinin ortalamasıdır. İlk günlerde uzun, sonra kısa sürüyor.
- Günde tek giren, 4 kez girenden 65’e ortalama {{f(FARK1,'.0f')}} gün geç varıyor ama toplamda üçte bir daha az oynuyor.
- Oyun sonunda fark açılıyor: 65’ten sonra Çetin ve Yaman, 4 girişle {{f(YS['yog'])}} gün, günde 20 dakikayla {{f(YS['bir'])}} gün sürüyor. Buradaki 200 bölüm seri savaşla geçilmiyor, tek tek oynanıyor.

## Nasıl kasılıyor?

1. **Sv 1–33, ilk 1–3 gün:** deneyimin yarıdan çoğu yeni bölümlerden gelir. Seviye çok hızlı atlanır.
2. **Sv 33–50, 7–13. güne kadar:** 100 bölüm biter. Artık her gün aynı düzen vardır: 82–90 seri savaş, 10–14 günlük boss, sonra Mühür ve Avcı Seferi.
3. **Sv 50–65:** aynı düzen sürer, seviyeler yavaşlar. Yükseltme burada başlar.

@bantt@

@payt@

Pay tablosu günde 4 kez girenlerindir. Keşif, deneyimin yüzde birinden azını verir; asıl getirisi akçedir (günde yaklaşık 8–12 bin).

## Ne zorlukla karşılaşıyor?

### Bosslar

@yert@

- Tablo 64 Premium’suz karakterin toplamıdır.
- Yenilgilerin 98’i bölüm bosslarına karşıydı; bunların 87’sinde oyuncu bosstan 13–32 seviye aşağıdaydı. Bölümlerde seviye şartı olmadığı için oyuncu erken varıyor.
- **Az oynayan daha az yeniliyor:** günde 4 kez girenler karakter başına {{YN('yog')}}, günde tek girenler {{YN('bir')}} kez yenildi. Çünkü bossa daha yüksek seviyede varıyor: Mantikor’a ilk kez günde 4 giren Sv 30’da, tek giren Sv 39’da çıktı.

### Bekleme

- Günlük 100 savaş hakkı, 65’e kadar günlerin %{{DOLU('yog')}} kadarında (4 giriş) ve %{{DOLU('bir')}} kadarında (1 giriş) tamamen bitti. Hız sınırı bu.
- Enerji uzun süre dert değil, çünkü her seviye 120 enerji veriyor ve bu birikiyor. Günde tek girenin biriken enerjisi Sv {{ENSV}} arasında bitiyor. Sonra çorba, tomar ve yakutla enerji alıyor; 65’e kadar buna ortalama {{round(ENY)}} yakut harcadı.

### Para ve yükseltme

- Akçe sıkıntısı yok: Sv 65’te elde ortalama {{f(PARA['yog'])}} milyon (4 giriş) ve {{f(PARA['bir'])}} milyon (1 giriş) var. 50’den sonra en düşük değer {{f(ENAZ)}} milyon.
- Asıl eksik Tav Közü: yalnız gerçek parayla satılıyor. Parasız oyuncu onu ancak Pazar’dan pahalıya alabiliyor; karakter başına {{f(KOZ,'.1f')}} tane alındı. Bu yüzden yükseltmeler közsüz yapıldı ve karakter başına ortalama {{f(YAN)}} takılı eşya yandı.
- Sv 65’te zırhlar ortalama +5, silahlar +6, takılar +3. En yüksek +7; +8 ve +9 hiç denenmedi.

### Meydan

Sv 12–49 arasında Büyücü ve Şifacı zorlanıyor: Boran Bilgesi savaşların %29, Otacı %51, Büyübozan %53 kadarını kazandı. Zırh Yaran, Ağu Ustası ve Keskin Nişancı %94–95 kazandı. 50’den sonra herkes toparlanıyor, en zayıfı yine Boran Bilgesi (%65).

## Sınıf sınıf

Kaçıncı günde vardı:

@sinift@

- **Sur Bekçisi:** en çok zorlanan. Az oynayınca 65’e en geç o varıyor.
- **Zırh Yaran:** hiçbir bölüm savaşı kaybetmedi, akıcı.
- **Ağu Ustası:** rahat. Yenilgileri Sv 28–31 arasında.
- **Keskin Nişancı:** her oyuncu tipinde en hızlısı ya da en hızlılardan. Az zamanı olana en uygun uzmanlık.
- **Otacı:** sağlam ama yavaş. Çok oynayanda Dev Golem’e takılıyor, az oynayanda hiç yenilmedi.
- **Büyübozan:** Otacı gibi. Günde 20 dakikayla Yaman’ı bitirmesi 36–38 gün.
- **Alazcı:** hiçbir bölüm savaşı kaybetmedi, hızlı.
- **Boran Bilgesi:** bölümlerde rahat, Meydan’da en zayıf.

## Premium olsaydı?

Aynı karakterler, kazandıkları yakutla Premium aldı (500 yakut, 30 gün, bitince yenilendi). 4 girişte 16, tek girişte 8 karakter karşılaştırıldı; bu yüzden ortalamalar yukarıdaki tablodan biraz farklı.

@premt@

- **Fark yalnız hız ve kazanç:** ilk hafta savaş başına %13, sonra %16 fazla deneyim, iki kat keşif ödülü. Günde 4 girende 16 karakterin 16’sı, tek girende 8 karakterin 8’i 65’e 2–3 gün erken vardı.
- **Zorluk değişmiyor:** yenilgi aynı. Sv 65’teki ortalama güç, Premium’la 4 girişte %1 yüksek, 1 girişte %4 düşük çıktı. Karakterler arasında fark %17 düşükten %31 yükseğe kadar değiştiği için bu, Örs şansından geliyor; Premium’un güç verdiği görülmüyor.
- **Yakut nereden geliyor:** ilk gün çoğu bossları ilk kez yenmekten. Sv 65’te elde ortalama 3.200–4.150 yakut var. Bunun 500 kadarı 28 günde bir verilen Meydan sezonu birinciliği; test dünyasında gerçek rakip olmadığı için geldi, gerçek oyunda herkes alamaz.
- **Sonra da geliyor:** günlük, haftalık ve takvim ödülleri 65’ten önce günde 51–53, 65’ten sonra günde 47 yakut getirdi. Bu hızla 500 yakut 10–11 günde toplanıyor, Premium ise 30 gün sürüyor.
- Yani “Premium’suz” oyuncu, parası olmayan değil, yakutunu başka şeye harcayan oyuncu demek. Bu bir karar konusu, oyunda bir şey değiştirmedim.

## Sınırlar

- Karakterleri yapay oyuncu oynattı. Gerçek oyuncu daha çok yenilebilir ve menülerde daha çok vakit harcar. Süreler tahmindir.
- Az oynayan grupta uzmanlık başına 2 karakter var; küçük farklar şans olabilir.
- Her karakter her gün girdi. Gün atlayan oyuncu, atladığı gün kadar geç varır.
- Premium’un Market’i, ek Meydan hakkı ve bedava Hızlı Av hakkı kullanılmadı. Gerçek parayla satılacak yüksek Premium paketleri henüz satışta değil, denenmedi.
- Kule, Baskın, Akın, Sancak ve Anıt oynanmadı. 65’ten sonraki uzun dönem ölçülmedi.
