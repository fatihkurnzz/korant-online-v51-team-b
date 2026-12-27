import json
T=json.load(open('oneri_c8.json')); s=lambda v:('%g'%v).replace('.',',')
def tablo(us):
    o=['| Yetenek | Bugün | Oyuncuya öneri |','|---|---|---|']
    for t in T:
        if t['uz'] not in us: continue
        k=f"{t['kez']}× " if t['kez']>1 else ''; o.append(f"| {t['ad']} | {k}{s(t['eski'])} | {k}{s(t['yeni'])}{', bütün düşmanlara' if t['alan'] else ''} |")
    return '\n'.join(o)
M=f'''PvE, 1'e 1, 4'e 4 ve sekiz uzmanlık bugünkü oyunla baştan ölçüldü: yaklaşık 100.000 savaş. Düzeltme fikirleri ayrıca yaklaşık 180.000 savaşta denendi. **Oyunda hiçbir şey değişmedi;** denemeler ayrı bir ölçüm kopyasında yapıldı.

## Kısa sonuç

- **En büyük sorun Boran Bilgesi.** 1'e 1'de savaşların yalnız %7–11'ini kazanıyor, 4'e 4 Anıt'ta ise %76 ile açık ara birinci.
- **1'e 1'de Zırh Yaran ve Ağu Ustası fazla güçlü,** 4'e 4'te ise ikisi de ortanın altında. Sebebi: ikisinin de bütün düşmanlara vuran yeteneği yok.
- **Kazanan, seviyeye göre bir anda değişiyor.** Örneğin Alazcı Sv 62'de %35, Sv 63'te %94. Bu sıçramaların çoğu gizli PvP çarpanlarından geliyor.
- **PvE kolay.** Orta donanım bölümlerin neredeyse hepsini geçiyor, eşsiz +5 ise Çetin ve Yaman'ı her uzmanlıkla %100 geçiyor.
- **PvE'nin zor kiplerinde Büyücü geride.** Yaman'ı iyi normal donanımla yaklaşık %45 geçiyor, öbür uzmanlıklar %88–100.

**Önerim, önem sırasıyla**

1. PvP'deki gizli çarpanları kaldır, gücü yetenek kartında yazan sayıya taşı. Balta ve Hançer'e birer alan vuruşu ver.
2. Büyücü'yü yalnız yaratığa karşı daha dayanıklı yap.
3. Eşsiz eşyası olanlar için Yaman'ın üstüne yeni bir zorluk ekle.

## Bugünkü oyun

Kazanma oranları. Dengeli bir sınıfın PvP oranı %50'ye yakın olur.

| | 1’e 1, iyi normal | 1’e 1, eşsiz +5 | 4’e 4 Anıt | 4’e 4 Sancak |
|---|---|---|---|---|
| Sur Bekçisi (tank) | %43 | %67 | %60 | %69 |
| Zırh Yaran (balta) | %73 | %62 | %44 | %47 |
| Ağu Ustası (hançer) | %69 | %57 | %38 | %34 |
| Keskin Nişancı (yay) | %59 | %67 | %51 | %56 |
| Otacı (güçlendirici) | %55 | %61 | %43 | %50 |
| Büyübozan (zayıflatıcı) | %42 | %50 | %45 | %49 |
| Alazcı (ateş) | %49 | %29 | %46 | %56 |
| Boran Bilgesi (yıldırım) | %11 | %7 | %76 | %46 |

> 1'e 1'de yanılma payı yaklaşık ±3 puan, 4'e 4'te ±4–7 puan. Sancak yalnız Sv 46 ve üstünde ölçüldü, çünkü Sv 40'ta açılıyor. Takımda en fazla bir Şifacı var.

**Aynı sınıfın iki uzmanlığı (4'e 4)**

İki takım aynı, yalnız bir kişinin uzmanlığı farklı. Oran, ilk yazılanın kazanma oranı.

| | Anıt | Sancak |
|---|---|---|
| Sur Bekçisi, Zırh Yaran'a karşı | %69 | %66 |
| Ağu Ustası, Keskin Nişancı'ya karşı | %49 | %44 |
| Otacı, Büyübozan'a karşı | %43 | %39 |
| Alazcı, Boran Bilgesi'ne karşı | %28 | %64 |

- **Savaşçı:** takımda Sur Bekçisi açıkça daha değerli.
- **Büyücü:** hangi uzmanlığın iyi olduğu kipe göre tersine dönüyor.

**PvE**

<!--boyama-->
| | Çetin, iyi normal | Yaman, iyi normal | Kule 100, iyi normal | Kule 100, eşsiz +5 |
|---|---|---|---|---|
| Sur Bekçisi | %98 | %88 | %0 | %100 |
| Zırh Yaran | %100 | %100 | %5 | %100 |
| Ağu Ustası | %100 | %100 | %60 | %100 |
| Keskin Nişancı | %100 | %100 | %70 | %100 |
| Otacı | %98 | %90 | %0 | %40 |
| Büyübozan | %100 | %88 | %0 | %95 |
| Alazcı | %80 | %45 | %0 | %100 |
| Boran Bilgesi | %90 | %48 | %0 | %100 |

- **Kendi seviyesi:** her uzmanlık neredeyse her bölümü geçiyor; zayıf donanımla bile en az %96.
- **100 bölümün tamamı:** orta donanım %99–100. Zayıf donanımda Alazcı %72 ile en geride, Keskin Nişancı %97 ile en önde.
- **Hız:** Keskin Nişancı Yaman'ı 9 hamlede bitiriyor; Sur Bekçisi, Otacı ve Büyübozan 45–50 hamlede.

## 1. öneri: PvP gücünü gizli çarpandan yetenek kartına taşı

Bugün aynı Boran düelloda bastırılıyor, Anıt'ta güçlü kalıyor. Yetenekleri 1,6 kat güçlendirince düelloda %49'a çıktı, ama Anıt'ta da %76'dan %88'e çıktı. Yani gizli çarpanlar dururken yetenek sayılarıyla iki kipi birden düzeltemedim.

**Ne değişecek**

- 1'e 1 ve 4'e 4'teki bütün gizli çarpanlar kalkacak.
- Vuruşların oyuncuya karşı ayrı bir değeri olacak ve bu değer yetenek kartında açıkça yazacak. Yaratığa karşı değer aynı kalacak.
- **Geniş Yarma** (Balta) ve **Kanlı Pençe** (Hançer) bütün düşmanlara vuracak.
- Şifacı'nın oyuncuya da işleyen üç vuruşu güçlenecek: Topuz Darbesi, Rün Vuruşu ve Çarpışma. Büyübozan'ın Işık Darbesi ve Kara Işın'ı ise kısılacak. Yalnız yaratığa işleyen saldırılarına dokunulmadı, onlar senin istediğin gibi kalıyor.

**Denemenin sonucu**

| | 1’e 1, iyi normal | 1’e 1, eşsiz +5 | 4’e 4 Anıt | 4’e 4 Sancak |
|---|---|---|---|---|
| Sur Bekçisi | %43 → %42 | %67 → %68 | %60 → %37 | %69 → %46 |
| Zırh Yaran | %73 → %65 | %62 → %56 | %44 → %52 | %47 → %54 |
| Ağu Ustası | %69 → %55 | %57 → %45 | %38 → %50 | %34 → %42 |
| Keskin Nişancı | %59 → %45 | %67 → %62 | %51 → %52 | %56 → %54 |
| Otacı | %55 → %42 | %61 → %39 | %43 → %47 | %50 → %68 |
| Büyübozan | %42 → %39 | %50 → %49 | %45 → %53 | %49 → %66 |
| Alazcı | %49 → %57 | %29 → %42 | %46 → %50 | %56 → %39 |
| Boran Bilgesi | %11 → %55 | %7 → %38 | %76 → %57 | %46 → %48 |

> Solda bugünkü oyun, sağda öneri. Öneri, değerler aranırken kullanılmamış yeni savaşlarla ölçüldü.

- **1'e 1'in uçları daralıyor:** iyi normalde %11–73 aralığı %39–65'e iniyor.
- **Aynı sınıfın iki uzmanlığı eşitleniyor:** Anıt'ta %28–69 aralığı %42–51'e, Sancak'ta %39–66 aralığı %41–49'a iniyor.
- **Sıçramalar azalıyor:** bir seviyede ortalama değişim 11 puandan 7'ye düşüyor. 20 puandan büyük sıçrama 48 geçişte 9'dan 4'e iniyor; kalan dördünün hepsi Sv 19'dan 20'ye geçişte.
- **PvE'de kimse gerilemiyor, bazıları kolaylaşıyor.** Balta, Hançer ve Şifacı Yaman'ı yaklaşık üçte bir daha az hamlede bitiriyor. Kule 100'ü iyi normalle geçme oranı Ağu Ustası'nda %60'tan %92'ye, Büyübozan'da %0'dan %58'e çıkıyor.
- **Üst yetenek seçmek yine kârlı.** Bir uzmanlığa üst yetenekleri yerine Sv 20 yeteneklerini verince yedisi belirgin geriledi. Yalnız eşsiz giyen Zırh Yaran'da fark yok; bugünkü oyunda da böyle.

**Çözmediği yerler**

- Sur Bekçisi, Sv 30'a kadar iyi normal donanımla zayıf kalıyor (%11–16). O seviyelerde saldırı yeteneği çok az; ona erken açılan bir vuruş gerekebilir. Bunu denemedim.
- Keskin Nişancı ilk 10 seviyede çok zayıf (%5, az savaş). Bugün de %17.
- Otacı Sv 30'dan sonra düelloda geriliyor (%19–46), ama Sancak'ta %68 ile en değerli uzmanlık.
- Sur Bekçisi 4'e 4 Anıt'ta %37'ye iniyor.
- Oyunun otomatik yetenek seçimi Büyübozan'a Sv 61'den sonra kötü yetenek veriyor. Sv 60'taki seçimiyle devam edince kazanma oranı Sv 61–65'te %47. Bu kural da birlikte düzeltilmeli, yoksa yapay rakipler zayıf kalır.

Yani bu tablo bitmiş bir ayar değil, iyi bir başlangıç. Değerler oyuna girince aynı ölçüm bir kez daha koşulmalı.

## 2. öneri: Büyücü yaratığa karşı daha dayanıklı olsun

Büyücü'nün canı %30 artırılarak denendi:

<!--boyama-->
| İyi normal donanım | Bugün | %30 fazla can |
|---|---|---|
| Alazcı, Çetin | %80 | %100 |
| Boran Bilgesi, Çetin | %90 | %100 |
| Alazcı, Yaman | %45 | %78 |
| Boran Bilgesi, Yaman | %48 | %85 |

**Bu can yalnız yaratığa karşı sayılmalı.** Her yerde verilirse Alazcı bugünkü düelloda %49'dan %74'e çıkıyor. En sade yolu, kartta görünen bir sınıf özelliği: "Yaratıklardan %23 daha az hasar alır". Aynı dayanıklılığa denk geliyor, ama bu hâlini ayrıca denemedim.

## 3. öneri: eşsiz eşyaya göre yeni bir zorluk

Eşsiz +5 giyen oyuncuya Çetin ve Yaman'da zorluk kalmıyor. Yaratıkların canı ve vuruşu 2 kat olunca:

<!--boyama-->
| Yaman, yaratıklar 2 kat | Eşsiz +5 | En iyi donanım (+9) |
|---|---|---|
| Sur Bekçisi | %85 | %100 |
| Zırh Yaran | %100 | %100 |
| Ağu Ustası | %100 | %100 |
| Keskin Nişancı | %100 | %100 |
| Otacı | %62 | %95 |
| Büyübozan | %48 | %100 |
| Alazcı | %85 | %100 |
| Boran Bilgesi | %95 | %100 |

- **Yaman'ın üstüne** 2 kat güçlü bir kademe koy, ödülü de daha iyi olsun. Mevcut Çetin ve Yaman'a dokunma; normal eşya giyen orada zaten zorlanıyor.
- **Kule 100'e 2 katı uygulama.** Eşsiz +5 giyen Sur Bekçisi, Otacı, Büyübozan ve Alazcı hiç geçemiyor.

## Denediğim ama önermediklerim

- **Bütün ağacı aynı oranda kısmak** (Balta ve Yay 0,75, Ateş 0,65 kat): ortalama düzeliyor, ama Balta alt seviyelerde çöküp Sv 41'den sonra %80–98 kazanıyor.
- **Alt yetenekleri güçlendirip üst yetenekleri çok kısmak:** aramada en düz tablo buydu. Ama Şaşırtma, İleri Saplama'dan iki kat güçlü oluyor ve üst yetenek açmanın anlamı kalmıyor.
- **PvE'deki gizli sınıf gücünü kaldırmak:** Çetin'de Büyücü %4–8'e düşüyor. Kalmasını öneririm.

## Denenen yetenek değerleri

Sayılar saldırı ya da büyü gücünün kaç katı vurduğunu gösterir. Yaratığa karşı bugünkü değer geçerli; iki yeni alan vuruşu yaratıkta da bütün düşmanlara işler. **Yalnız Şifacı'nın değerleri herkese karşı geçerli.**

**Sur Bekçisi**

{tablo(['sur'])}

**Zırh Yaran**

{tablo(['yaran'])}

**Ağu Ustası**

{tablo(['agu'])}

**Keskin Nişancı**

{tablo(['nisanci'])}

**Şifacı** (son iki satır yalnız Büyübozan'ın yetenekleri)

{tablo(['otaci','bozan'])}

**Alazcı**

{tablo(['alaz'])}

**Boran Bilgesi**

{tablo(['boran'])}

> Buz yeteneklerine dokunulmadı. Vuruş ve Biçme'yi Zırh Yaran da kullanabilir.

## Nasıl ölçüldü

- Oyunun kendi savaş kuralları kullanıldı. Yetenek Ağacı sayfasındaki 69 kaydın hepsi ölçüme dahil; çoğu oyuna henüz işlenmedi.
- Savaşları yapay oyuncular yaptı. Gerçek oyuncu daha iyi ya da farklı yetenek seçebilir, oranlar birkaç puan oynar.
- 1'e 1'de her uzmanlık öbür yedisiyle, Sv 10'dan 65'e kadar karşılaştı. Beraberlik yarım galibiyet sayıldı.
- PvE denemeleri zor kiplerde Sv 65 ile yapıldı, her satır 24–40 savaş. Bu yüzden yanılma payı en fazla ±20 puan.
- Hız bonusunun kalkması sonuçları hiç değiştirmedi: aynı zarlarla 4.512 savaşın hepsi aynı bitti.
'''
open('/tmp/claude-0/s/333146627877/scratchpad/denge2/ONERI_10.md','w').write(M)
