# 9. Gizli çarpanlar kapalıyken ölçüm (bilgi, uygulama değil)

**Astra için not:** Oyunda bu çarpanların hepsi AÇIK. Kullanıcı yalnız ölçüm istedi; kaldırma kararı vermedi. Buradaki hiçbir öneriyi kendiliğinden uygulama. Rapor kullanıcıya yazıldı, metindeki "sen" kullanıcıdır.

**Kapatılanların koddaki adları**

- 1'e 1: `duelMultSpec`, `duelMult`, `defSoloHurtMod` ve savaş kodundaki `soloPvp()` koşullu hasar, şifa, kalkan, mühür ve durum kısıtları.
- 4'e 4: `GRUP`, `GRUP_ESYA`, mühür ve Can Artışı'nın takım kısıtları, Yorgunluk.
- PvE sınıf gücü: `soloHero`, `lowGearHero`, `yamanBossHero`, `avciDeepHero`, `nobetUnit`.
- PvE yaratık ayarı: `soloWaves`.

**8. bölümden farkı:** orada düellonun "çarpan kapalı" sütunu yalnız `duelMultSpec`/`duelMult` tablosunu kapatır (Zırh Yaran %52). Burada bütün gizli ayarlar kapalıdır (Zırh Yaran %81).


Gizli çarpanlar kapatıldı ve PvP ile PvE testleri baştan koşuldu: yaklaşık 217.000 savaş. PvE iki kez ölçüldü: yalnız sınıf gücü kapalıyken ve hepsi kapalıyken. Oyuna dokunulmadı; her şey ayrı bir ölçüm kopyasında yapıldı.

## Kısa sonuç

- **1'e 1'de güç yer değiştiriyor.** Alazcı (%87) ve Zırh Yaran (%81) herkesi eziyor.
- **Şifacılar çarpansız düelloyu kazanamıyor:** iyi normalde %1–2, üçte biri berabere. Yeteneklerini yeniden seçince de öyle: 1.560 düellodan yalnız 7'sini kazandılar, dörtte üçü berabere.
- **Seviye sıçramaları büyük ölçüde kayboluyor.** Bir seviyede ortalama 32–35 puanlık savrulma 6–9 puana iniyor.
- **Bir şey düzeliyor: Boran.** Düelloda %9'dan %55'e çıkıyor.
- **4'e 4'te denge biraz iyileşiyor.** Boran'ın Anıt'taki üstünlüğü bitiyor (%75 → %56); en güçlü Alazcı, en zayıf Ağu.
- **PvE'de bugünkü kolaylığın kaynağı gizli ayarlar.** Yalnız sınıf gücü kapanınca iyi normal giyen kendi seviyesini yine geçiyor (%98), zor kiplerde takılıyor. Yaratık ayarı da kapanınca %50'ye düşüyor.
- **PvE'nin en güçlüsü Zırh Yaran.** En çok Büyücüler ve Büyübozan geriliyor.

**Önerim**

- **4'e 4 sınıf çarpanı kaldırılabilir;** denge biraz iyileşiyor.
- **1'e 1 çarpanları tek başına kaldırılmasın.** Önce Alazcı ve Zırh Yaran kısılmalı, Şifacı'ya rakibi bitirecek vuruş verilmeli.
- **PvE'deki yaratık ayarı kalmalı.** Onsuz oyuncu, dört kişilik düşmana tek başına giriyor. Sınıf gücü ise yeteneklere ve eşyaya açıkça yedirilebilir.

## Sınıf sınıf

|  | 1’e 1, iyi normal | 1’e 1, eşsiz +5 | 4’e 4 Anıt | 4’e 4 Sancak | Kendi seviyesi, hepsi kapalı | Çetin, sınıf gücü kapalı | 100 bölüm orta donanım, sınıf gücü kapalı |
|---|---|---|---|---|---|---|---|
| Sur Bekçisi (tank) | %46 → %34 | %68 → %55 | %55 → %49 | %70 → %54 | %100 → %65 | %100 → %75 | %100 → %98 |
| Zırh Yaran (balta) | %76 → %81 | %65 → %69 | %42 → %47 | %42 → %58 | %100 → %75 | %100 → %100 | %100 → %100 |
| Ağu Ustası (hançer) | %69 → %53 | %54 → %46 | %42 → %36 | %35 → %27 | %100 → %42 | %100 → %83 | %99 → %89 |
| Keskin Nişancı (yay) | %57 → %58 | %68 → %73 | %49 → %53 | %45 → %54 | %100 → %56 | %100 → %92 | %100 → %99 |
| Otacı (güçlendirici) | %59 → %18 | %65 → %19 | %43 → %44 | %50 → %53 | %100 → %67 | %100 → %67 | %100 → %92 |
| Büyübozan (zayıflatıcı) | %39 → %15 | %47 → %18 | %45 → %45 | %57 → %57 | %100 → %38 | %98 → %63 | %100 → %92 |
| Alazcı (ateş) | %45 → %87 | %26 → %75 | %49 → %66 | %63 → %59 | %100 → %26 | %88 → %19 | %100 → %83 |
| Boran Bilgesi (yıldırım) | %9 → %55 | %7 → %45 | %75 → %56 | %42 → %44 | %100 → %27 | %94 → %2 | %100 → %75 |

> Ok işaretinin solu bugünkü oyun, sağı çarpansız.

- **Alazcı:** gizli ayarların en çok bastırdığı sınıf. Düelloda %45'ten %87'ye çıkıyor, 4'e 4'te birinci. PvE'de tersine: sınıf gücü kapanınca Çetin'i geçme oranı %88'den %19'a iniyor.
- **Zırh Yaran:** düelloda iki numara, PvE'de birinci, Sancak'ta ikinci; Anıt'ta ortada (%47). Eşsiz +5 ile çarpansız Kule 100'ü %100 geçiyor.
- **Keskin Nişancı:** düelloda çarpanlardan en az etkilenen. Düelloda, 4'e 4'te ve PvE'de ortanın üstünde.
- **Boran Bilgesi:** düelloda canlanıyor, Anıt'ta normale dönüyor. PvE'de çok kırılgan: iyi normalle Çetin %94'ten %2'ye.
- **Ağu Ustası:** düelloda ortaya, 4'e 4'te sona. Seviye arttıkça zayıflıyor; eşsiz donanımla PvE'de ise çok iyi.
- **Sur Bekçisi:** iyi normalle zayıf (%34), eşsizle iyi. 4'e 4'te ortada. PvE'de Çetin %100'den %75'e iniyor.
- **Otacı:** düelloda %59'dan %18'e; kazandığı yalnız %1, gerisi beraberlik. Şifa yetenekleri seçerse ölmüyor ama öldüremiyor da; çoğu berabere. Sancak'ta takıma değer katıyor.
- **Büyübozan:** düelloda %39'dan %15'e; Otacı gibi, en iyi ihtimalle berabere. 4'e 4'te en iyi takımın parçası. PvE'de gizli vuruş eki en yüksek olan (2,5 kata kadar) ve o kapanınca en çok gerileyenlerden.

## Ne kapatıldı, ne açık kaldı

**Kapatılanlar**

- **1'e 1:** iki sınıfın birbirine vuruşunu ayarlayan tablo, yetenek türüne göre hasar ayarları, Şifacı ile Sur'un gizli vuruş gücü, şifa kısıtı, kalkan ve zırh mührü kısıtı, kilit ve yanık şansı kısıtı.
- **4'e 4:** Anıt, Sancak ve Hisar'daki sınıf çarpanları, eşyaya göre ek çarpan, mühürlerin takımda bölünmesi, Can Artışı'nın eksik dolması, uzayan savaşta gelen Yorgunluk.
- **PvE, sınıf gücü:** tek başına oynayana verilen can, vuruş ve savunma eki; düşük eşya desteği; Yaman, Avcı ve Nöbet için ek güç.
- **PvE, yaratık ayarı:** yaratıkların can ve saldırısını düşüren tablo, dalgada en çok 3 yaratık kuralı, kiplere göre zorluk çarpanı.

**Önceki rapordan farkı:** orada düelloda yalnız sınıf eşleşme tablosu kapatılmıştı. Burada bütün ayarlar kapalı, o yüzden sayılar farklı.

**Açık kalanlar.** Bunlar çarpan değil, oyun kuralı: düelloda ölenin son karşılığı, 45 hamlede beraberlik, direnç tavanı (%40), Büyücü'nün rakip savunmasının %80'ini yok sayması, beyin öfkelenmesi, otomatik oynatmanın seçim kuralları.

> **Yaratık ayarı hakkında:** koddaki nota göre yaratık dalgaları eskiden dört kişilik takıma göre yazılmış. Bu ayar onları tek kişiye uyarlıyor. Onu da kapatınca oyuncu, dört kişilik düşmana tek başına giriyor. Bu yüzden PvE iki biçimde ölçüldü: yalnız **sınıf gücü kapalı** (sınıfları karşılaştırmak için buna bak) ve **hepsi kapalı**.

## PvE'de her sınıfa verilen gizli güç

|  | Sv 16 | Sv 26 | Sv 36 | Sv 46 | Sv 56 | Sv 65 |
|---|---|---|---|---|---|---|
| Sur Bekçisi (tank) | can +%40, vuruş +%35 | can +%44, vuruş +%44 | can +%44, vuruş +%44 | can +%30, vuruş +%30 | can +%30, vuruş +%30 | can +%30, vuruş +%31 |
| Zırh Yaran (balta) | can +%40, vuruş +%35 | can +%47, vuruş +%44 | can +%42, vuruş +%40 | can +%42, vuruş +%41 | can +%30, vuruş +%30 | can +%30, vuruş +%31 |
| Ağu Ustası (hançer) | can +%56, vuruş +%41 | can +%66, vuruş +%59 | can +%49, vuruş +%46 | can +%46, vuruş +%49 | can +%36, vuruş +%45 | can +%56, vuruş +%74 |
| Keskin Nişancı (yay) | can +%48, vuruş +%33 | can +%56, vuruş +%50 | can +%58, vuruş +%57 | can +%66, vuruş +%69 | can +%49, vuruş +%59 | can +%58, vuruş +%76 |
| Otacı (güçlendirici) | can +%24, vuruş +%94 | can −%1, vuruş +%59 | can −%14, vuruş +%44 | can −%13, vuruş +%45 | can −%13, vuruş +%62 | can −%16, vuruş +%81 |
| Büyübozan (zayıflatıcı) | can +%31, vuruş +%107 | can +%29, vuruş +%107 | can +%56, vuruş +%149 | can +%42, vuruş +%122 | can −%16, vuruş +%60 | can −%5, vuruş +%89 |
| Alazcı (ateş) | can +%101, vuruş +%33 | can +%93, vuruş +%43 | can +%72, vuruş +%24 | can +%69, vuruş +%13 | can +%52, vuruş +%4 | can +%44, vuruş 0 |
| Boran Bilgesi (yıldırım) | can +%153, vuruş +%69 | can +%118, vuruş +%62 | can +%74, vuruş +%26 | can +%86, vuruş +%34 | can +%53, vuruş +%8 | can +%71, vuruş +%26 |

> İyi normal donanım, olağan bölüm. Vuruş: Savaşçı ve Suikastçı'da saldırı, öbürlerinde büyü gücü. Büyücüler ayrıca %26–39 savunma alıyor. Zayıf donanımda ve eşsizde de aynı.

- **Herkes gizlice güçlendiriliyor, ama eşit değil.** Büyübozan Sv 36'da 2,5 kat, Otacı Sv 65'te 1,8 kat vuruyor. Boran'ın canı Sv 16'da 2,5 kat.
- **Seviyeye göre zıplıyor.** Büyübozan'ın vuruş eki Sv 46'da %122, Sv 56'da %60. Oyuncu seviye atlayınca güç kaybedebiliyor.

## PvP: 1'e 1

|  | İyi normal, bugün | **İyi normal, çarpansız** | Eşsiz +5, bugün | **Eşsiz +5, çarpansız** | Eşsiz +9, bugün | **Eşsiz +9, çarpansız** |
|---|---|---|---|---|---|---|
| Alazcı (ateş) | %45 | **%87** | %26 | **%75** | %27 | **%75** |
| Zırh Yaran (balta) | %76 | **%81** | %65 | **%69** | %62 | **%69** |
| Keskin Nişancı (yay) | %57 | **%58** | %68 | **%73** | %65 | **%66** |
| Boran Bilgesi (yıldırım) | %9 | **%55** | %7 | **%45** | %6 | **%44** |
| Ağu Ustası (hançer) | %69 | **%53** | %54 | **%46** | %50 | **%46** |
| Sur Bekçisi (tank) | %46 | **%34** | %68 | **%55** | %75 | **%66** |
| Otacı (güçlendirici) | %59 | **%18** | %65 | **%19** | %65 | **%17** |
| Büyübozan (zayıflatıcı) | %39 | **%15** | %47 | **%18** | %50 | **%17** |

> Uzmanlık ve donanım başına 966–1.134 düello, ±3 puan. Beraberlik yarım sayılır.

- **Çarpansız iki güçlü var:** Alazcı ve Zırh Yaran. Alazcı iyi normalde %87.
- **Şifacılar çöküyor.** Otacı %59'dan %18'e, Büyübozan %39'dan %15'e iniyor. Bu puanın neredeyse tamamı beraberlikten geliyor (aşağıda).
- **Boran canlanıyor:** %9'dan %55'e. Boran'ı düelloda ezen, yetenekleri değil gizli ayarlar.
- **Aynı yeteneklerle oynanırsa denge bozuluyor.** Uzmanlıkların %50'den ortalama uzaklığı iyi normalde 15 puandan 21 puana çıkıyor. Eşsiz +5'te değişmiyor (18 puan); yalnız kimin güçlü kimin zayıf olduğu değişiyor.

### Kaçını kazanıyor, kaçı berabere?

| Çarpansız | İyi normal, kazandı | İyi normal, berabere | Eşsiz +5, kazandı | Eşsiz +5, berabere | Bugün kazandığı, iyi normal |
|---|---|---|---|---|---|
| Alazcı (ateş) | %87 | yüzde 0 | %75 | yüzde 0 | %45 |
| Zırh Yaran (balta) | %80 | yüzde 4 | %68 | yüzde 7 | %75 |
| Keskin Nişancı (yay) | %59 | yüzde 1 | %72 | yüzde 0 | %59 |
| Boran Bilgesi (yıldırım) | %50 | yüzde 5 | %41 | yüzde 6 | %9 |
| Ağu Ustası (hançer) | %47 | yüzde 8 | %44 | yüzde 6 | %72 |
| Sur Bekçisi (tank) | %28 | yüzde 16 | %42 | yüzde 22 | %43 |
| Büyübozan (zayıflatıcı) | %2 | yüzde 27 | %2 | yüzde 34 | %41 |
| Otacı (güçlendirici) | %1 | yüzde 31 | %0 | yüzde 36 | %57 |

- **Şifacılar düelloyu neredeyse hiç kazanamıyor:** iyi normalde %1–2. Üçte biri 45 hamlede bitmeyip berabere kalıyor.
- Bugünkü oyunda beraberlik yok denecek kadar az (en çok %5).

### Hangi gizli ayar ne yapıyor?

|  | Sur | Yaran | Ağu | Nişancı | Otacı | Bozan | Alaz | Boran |
|---|---|---|---|---|---|---|---|---|
| Hepsi kapalı | %36 | %85 | %55 | %62 | %13 | %14 | %83 | %52 |
| Yalnız sınıf eşleşme tablosu açık | %57 | %94 | %53 | %71 | %12 | %13 | %67 | %33 |
| Yalnız yetenek hasarı ayarları açık | %39 | %63 | %78 | %52 | %13 | %13 | %84 | %59 |
| Yalnız Şifacı ve Sur’un gizli vuruş gücü açık | %24 | %73 | %33 | %45 | %62 | %65 | %69 | %29 |
| Yalnız şifa kısıtı açık | %41 | %87 | %57 | %63 | %5 | %10 | %83 | %54 |
| Hepsi açık (bugünkü oyun) | %45 | %71 | %67 | %55 | %58 | %43 | %51 | %10 |

> İyi normal donanım, satır başına 784 düello, ±7 puan. Her satırda yalnız yazılan ayar geri açıldı.

- **Şifacıları düelloda ayakta tutan tek şey gizli vuruş gücü.** Yalnız o açılınca Otacı %13'ten %62'ye, Büyübozan %14'ten %65'e çıkıyor. Bu ayar Şifacı'nın hasarını 1,38–1,65 katına çıkarıyor ve rakip savunmasının %45–74'ünü yok sayıyor.
- **Boran'ı ezen iki ayar:** eşleşme tablosu Şifacı dışındakilere karşı (%36 → %13), Şifacı'nın gizli gücü de Şifacılara karşı (%94 → %20).
- **Alazcı'yı kısan** da aynı ikisi: Şifacı dışındakilere karşı %76 → %55, Şifacılara karşı %100 → %55.
- Kalkan, zırh mührü, Can Artışı ve kilit-yanık kısıtları tek başına açılınca sonuç değişmedi (en çok 1 puan).

### İyi normal donanım, seviyeye göre

| İyi normal, çarpansız | 1–10 | 11–20 | 21–30 | 31–40 | 41–50 | 51–59 | 60–62 | 63–65 |
|---|---|---|---|---|---|---|---|---|
| Alazcı (ateş) | %79 | %83 | %89 | %92 | %91 | %91 | %83 | %83 |
| Zırh Yaran (balta) | %58 | %71 | %88 | %81 | %92 | %84 | %95 | %96 |
| Keskin Nişancı (yay) | %40 | %50 | %63 | %70 | %52 | %66 | %64 | %71 |
| Boran Bilgesi (yıldırım) | %81 | %70 | %58 | %53 | %49 | %32 | %38 | %39 |
| Ağu Ustası (hançer) | %79 | %75 | %57 | %47 | %42 | %30 | %41 | %40 |
| Sur Bekçisi (tank) | %36 | %32 | %28 | %33 | %34 | %32 | %46 | %42 |
| Otacı (güçlendirici) | %15 | %9 | %11 | %13 | %23 | %33 | %19 | %22 |
| Büyübozan (zayıflatıcı) | %13 | %11 | %8 | %11 | %17 | %32 | %15 | %7 |

### Eşsiz +5, seviyeye göre

| Eşsiz +5, çarpansız | 1–10 | 11–20 | 21–30 | 31–40 | 41–50 | 51–59 | 60–62 | 63–65 |
|---|---|---|---|---|---|---|---|---|
| Alazcı (ateş) | %67 | %79 | %93 | %71 | %80 | %72 | %66 | %63 |
| Zırh Yaran (balta) | %18 | %22 | %61 | %92 | %94 | %94 | %99 | %100 |
| Keskin Nişancı (yay) | %58 | %70 | %79 | %80 | %74 | %71 | %71 | %78 |
| Boran Bilgesi (yıldırım) | %65 | %67 | %46 | %39 | %34 | %27 | %35 | %35 |
| Ağu Ustası (hançer) | %62 | %55 | %38 | %46 | %40 | %40 | %42 | %44 |
| Sur Bekçisi (tank) | %86 | %63 | %58 | %43 | %37 | %42 | %59 | %51 |
| Otacı (güçlendirici) | %20 | %18 | %13 | %17 | %22 | %27 | %13 | %21 |
| Büyübozan (zayıflatıcı) | %24 | %24 | %12 | %12 | %18 | %27 | %14 | %8 |

> Kutu başına 84–168 düello, ±6–11 puan.

- **Early (1–20):** iyi normalde Büyücüler ve Ağu önde; eşsizde Sur ve Alazcı.
- **Mid (21–40):** Alazcı ve Zırh Yaran.
- **Late ve end (41–65):** Zırh Yaran ve Alazcı açık ara; eşsiz +5 giyen Zırh Yaran Sv 60 üstünde neredeyse hiç kaybetmiyor. Ağu ve Boran seviye arttıkça düşüyor.

### Seviye sıçramaları kayboluyor

| İyi normal | Sv 19 → 20, bugün | Sv 19 → 20, çarpansız | Sv 62 → 63, bugün | Sv 62 → 63, çarpansız |
|---|---|---|---|---|
| Sur Bekçisi (tank) | %57 → %14 | %30 → %24 | %55 → %48 | %54 → %40 |
| Zırh Yaran (balta) | %79 → %57 | %76 → %67 | %79 → %52 | %98 → %98 |
| Ağu Ustası (hançer) | %86 → %93 | %64 → %45 | %74 → %26 | %38 → %38 |
| Keskin Nişancı (yay) | %33 → %81 | %64 → %74 | %88 → %29 | %64 → %74 |
| Otacı (güçlendirici) | %83 → %45 | %6 → %6 | %33 → %48 | %13 → %26 |
| Büyübozan (zayıflatıcı) | %29 → %2 | %10 → %15 | %45 → %83 | %7 → %7 |
| Alazcı (ateş) | %31 → %67 | %93 → %95 | %21 → %93 | %83 → %83 |
| Boran Bilgesi (yıldırım) | %2 → %40 | %57 → %74 | %5 → %21 | %43 → %33 |

> Seviye başına 42 düello, ±15 puan. Tek tek kutulara değil genel düzene bak.

- **Bir seviyede savrulmanın sebebi gizli ayarlar.** Bir uzmanlığın oranı Sv 19'dan 20'ye geçerken bugün ortalama 32 puan oynuyor, çarpansız 9. Sv 62'den 63'e bugün 35, çarpansız 6. Çarpansız kalan oynama ölçüm hatası boyunda.

### Kim kimi yeniyor: iyi normal, Sv 41–65

| Satırdaki, sütundakini | Sur | Yaran | Ağu | Nişancı | Otacı | Bozan | Alaz | Boran |
|---|---|---|---|---|---|---|---|---|
| Sur Bekçisi (tank) | · | %0 | %55 | %14 | %57 | %74 | %1 | %72 |
| Zırh Yaran (balta) | %100 | · | %99 | %95 | %85 | %90 | %71 | %100 |
| Ağu Ustası (hançer) | %45 | %1 | · | %24 | %69 | %80 | %2 | %45 |
| Keskin Nişancı (yay) | %86 | %5 | %76 | · | %95 | %98 | %15 | %76 |
| Otacı (güçlendirici) | %43 | %15 | %31 | %5 | · | %51 | %0 | %27 |
| Büyübozan (zayıflatıcı) | %26 | %10 | %20 | %2 | %49 | · | %0 | %17 |
| Alazcı (ateş) | %99 | %29 | %98 | %85 | %100 | %100 | · | %93 |
| Boran Bilgesi (yıldırım) | %28 | %0 | %55 | %24 | %73 | %83 | %7 | · |

### Yetenekler çarpansız oyuna göre seçilirse

Buraya kadarki düellolarda karakterler, eski kurallara göre seçilmiş yeteneklerle oynadı. Her uzmanlığa çarpansız oyunda işe yarayan yetenekler yeniden arandı (5 seviye); yenisi eski rakiplere karşı en az 4 puan iyiyse o alındı. 40 seçimin 18 tanesi değişti.

| Sv 26–65 | İyi normal, oyunun seçtiği yetenekler | **İyi normal, yeniden seçilmiş** | Berabere | Eşsiz +5, oyunun seçtiği | **Eşsiz +5, yeniden seçilmiş** | Berabere  |
|---|---|---|---|---|---|---|
| Alazcı (ateş) | %90 | **%85** | yüzde 6 | %74 | **%63** | yüzde 8 |
| Zırh Yaran (balta) | %85 | **%72** | yüzde 25 | %88 | **%75** | yüzde 19 |
| Keskin Nişancı (yay) | %66 | **%53** | yüzde 20 | %77 | **%65** | yüzde 11 |
| Boran Bilgesi (yıldırım) | %45 | **%45** | yüzde 22 | %37 | **%39** | yüzde 27 |
| Otacı (güçlendirici) | %14 | **%40** | yüzde 79 | %14 | **%38** | yüzde 75 |
| Büyübozan (zayıflatıcı) | %16 | **%39** | yüzde 76 | %15 | **%36** | yüzde 71 |
| Sur Bekçisi (tank) | %38 | **%37** | yüzde 30 | %47 | **%51** | yüzde 30 |
| Ağu Ustası (hançer) | %46 | **%30** | yüzde 27 | %48 | **%33** | yüzde 26 |

> 3.360 düello, sütun başına ±3–5 puan. Beraberlik yarım sayılır.

- **Şifacılar toparlanıyor gibi görünüyor.** Şifa ağırlıklı yeteneklerle Otacı %14'ten %40'a, Büyübozan %16'dan %39'a çıkıyor.
- **Ama kazanarak değil, ölmeyerek.** Şifacı düellolarının dörtte üçü berabere bitiyor: rakip Şifacı'yı 45 hamlede öldüremiyor, Şifacı da rakibi. 840 düelloda Otacı 1, Büyübozan 6 kez kazandı.
- **Alazcı ve Zırh Yaran yine önde** (%85 ve %72), Ağu Ustası sona düşüyor (%30).
- **Bu tek turluk bir deneme.** Herkes yeteneğini eski rakibe göre seçti; rakipler de değişince Ağu gibi bazılarının yeni seçimi işe yaramadı. Oturmuş bir tablo değil.
- **Ortalamaya bakınca çarpansız düello bugünkünden kötü değil,** ama Şifacıların beraberlikleri onu güzel gösteriyor. %50'den ortalama uzaklık iyi normalde bugün 15, çarpansız 15 puan; eşsiz +5'te bugün 17, çarpansız 13.

### Zayıf ve orta donanım

|  | Zayıf, bugün | **Zayıf, çarpansız** | Orta, bugün | **Orta, çarpansız** |
|---|---|---|---|---|
| Alazcı (ateş) | %51 | **%79** | %49 | **%84** |
| Zırh Yaran (balta) | %76 | **%87** | %72 | **%83** |
| Keskin Nişancı (yay) | %62 | **%65** | %57 | **%60** |
| Boran Bilgesi (yıldırım) | %13 | **%44** | %12 | **%52** |
| Ağu Ustası (hançer) | %66 | **%55** | %70 | **%56** |
| Sur Bekçisi (tank) | %33 | **%35** | %35 | **%33** |
| Otacı (güçlendirici) | %55 | **%17** | %58 | **%15** |
| Büyübozan (zayıflatıcı) | %44 | **%18** | %47 | **%16** |

## PvP: 4'e 4

|  | Anıt, bugün | Anıt, yalnız takım tablosu kapalı | **Anıt, hepsi kapalı** | Sancak, bugün | Sancak, yalnız takım tablosu kapalı | **Sancak, hepsi kapalı** |
|---|---|---|---|---|---|---|
| Alazcı (ateş) | %49 | %66 | **%66** | %63 | %59 | **%59** |
| Keskin Nişancı (yay) | %49 | %53 | **%53** | %45 | %54 | **%54** |
| Zırh Yaran (balta) | %42 | %47 | **%47** | %42 | %58 | **%58** |
| Sur Bekçisi (tank) | %55 | %50 | **%49** | %70 | %54 | **%54** |
| Büyübozan (zayıflatıcı) | %45 | %45 | **%45** | %57 | %56 | **%57** |
| Boran Bilgesi (yıldırım) | %75 | %56 | **%56** | %42 | %44 | **%44** |
| Otacı (güçlendirici) | %43 | %43 | **%44** | %50 | %54 | **%53** |
| Ağu Ustası (hançer) | %42 | %36 | **%36** | %35 | %27 | **%27** |

> Takımında o uzmanlıktan fazla olan taraf ne kadar kazanıyor. Her sütunda aynı takımlar ve aynı zarlar; toplam 16.000 savaş, ±2–4 puan. Takımda en çok 1 Şifacı var.

- **4'e 4'te gizli ayarların etkisi neredeyse tamamen sınıf çarpanından geliyor.** Onun dışındakiler (mühür, Can Artışı, Yorgunluk) Sv 46'ya kadar 8.000 savaşta yalnız 5 sonucu, Sv 56–65'te 8.000 savaşta 596 sonucu değiştirdi. Hiçbir sınıfın oranı 1 puandan fazla oynamadı.
- **Boran Anıt'ta %75'ten %56'ya iniyor.** Birinciliği yetenekten değil çarpandan.
- **Alazcı iki modda da birinci** (%66 ve %59), **Ağu Ustası sonuncu** (%36 ve %27).
- **Denge biraz düzeliyor:** %50'den ortalama uzaklık Anıt'ta 7,6'dan 6,9'a, Sancak'ta 9,6'dan 8,1'e iniyor. Burada çarpanlar yarar değil zarar veriyor.

### Seviyeye göre

| Hepsi kapalı | Anıt Sv 26 | Anıt Sv 36 | Anıt Sv 46 | Anıt Sv 56 | Anıt Sv 65 | Sancak Sv 46 | Sancak Sv 56 | Sancak Sv 65 |
|---|---|---|---|---|---|---|---|---|
| Alazcı (ateş) | %63 | %67 | %75 | %62 | %64 | %65 | %55 | %58 |
| Keskin Nişancı (yay) | %42 | %68 | %48 | %59 | %49 | %49 | %56 | %56 |
| Zırh Yaran (balta) | %38 | %38 | %53 | %52 | %53 | %63 | %55 | %56 |
| Sur Bekçisi (tank) | %66 | %53 | %36 | %46 | %46 | %50 | %60 | %51 |
| Büyübozan (zayıflatıcı) | %42 | %46 | %40 | %49 | %47 | %52 | %57 | %61 |
| Boran Bilgesi (yıldırım) | %56 | %52 | %53 | %56 | %65 | %44 | %44 | %42 |
| Otacı (güçlendirici) | %28 | %63 | %52 | %37 | %38 | %64 | %50 | %47 |
| Ağu Ustası (hançer) | %56 | %27 | %31 | %32 | %36 | %26 | %26 | %28 |

> Kutu başına ±5–9 puan. Sancak Sv 46'dan sonra ölçüldü.

### Donanıma göre

| Hepsi kapalı | Anıt, iyi normal | Anıt, eşsiz +9 | Sancak, iyi normal | Sancak, eşsiz +9 |
|---|---|---|---|---|
| Alazcı (ateş) | %70 | %63 | %66 | %53 |
| Keskin Nişancı (yay) | %51 | %55 | %49 | %58 |
| Zırh Yaran (balta) | %42 | %51 | %51 | %66 |
| Sur Bekçisi (tank) | %46 | %53 | %53 | %54 |
| Büyübozan (zayıflatıcı) | %48 | %41 | %57 | %56 |
| Boran Bilgesi (yıldırım) | %57 | %56 | %43 | %44 |
| Otacı (güçlendirici) | %46 | %41 | %58 | %49 |
| Ağu Ustası (hançer) | %37 | %35 | %31 | %22 |

### Aynı sınıftan hangisi?

|  | Anıt, bugün | **Anıt, hepsi kapalı** | Sancak, bugün | **Sancak, hepsi kapalı** |
|---|---|---|---|---|
| Sur (Yaran yerine) | %67 | **%62** | %66 | **%48** |
| Ağu (Nişancı yerine) | %47 | **%38** | %47 | **%34** |
| Otacı (Bozan yerine) | %46 | **%46** | %40 | **%42** |
| Alaz (Boran yerine) | %28 | **%62** | %65 | **%59** |

- Sınıfı doldururken Sur, Nişancı ve Alazcı daha iyi seçim; Sancak'ta Sur ile Zırh Yaran eşit. Şifacı'da Büyübozan biraz önde.

### Takıma Şifacı almaya değer mi?

| Şifacılı takım, şifacısıza karşı | Anıt, bugün | **Anıt, hepsi kapalı** | Sancak, bugün | **Sancak, hepsi kapalı** |
|---|---|---|---|---|
| Otacı ile | %41 | **%44** | %54 | **%60** |
| Büyübozan ile | %41 | **%38** | %59 | **%57** |
| Hangisi olursa | %41 | **%41** | %56 | **%58** |

- **Sancak'ta evet, Anıt'ta hayır.** Çarpanlar kapanınca da böyle.

**En iyi takım iki modda da aynı:** Sur Bekçisi, Keskin Nişancı, Büyübozan, Alazcı (Anıt %73, Sancak %66).
**En kötüleri:** Anıt'ta Zırh Yaran, Ağu, Otacı, Boran (%28); Sancak'ta Sur, Ağu, Otacı, Boran (%28).

Kırık, Eski ve Onarılmış takıyla (Sv 26 ve 36, 1.200 savaş) sonuç, yalnız takım tablosu kapalıykenkiyle birebir aynı.

## PvE: kendi seviyesindeki bölümler

| Kendi seviyesi | Zayıf | Orta | İyi normal | Eşsiz +5 | Eşsiz +9 |
|---|---|---|---|---|---|
| Bugün | %99 | %100 | %100 | %100 | %100 |
| Sınıf gücü kapalı | %81 | %95 | %98 | %100 | %100 |
| Hepsi kapalı | %8 | %30 | %50 | %96 | %99 |

### İyi normal donanım

|  | İyi normal, bugün | İyi normal, sınıf gücü kapalı | **İyi normal, hepsi kapalı** |
|---|---|---|---|
| Sur Bekçisi (tank) | %100 | %100 | **%65** |
| Zırh Yaran (balta) | %100 | %100 | **%75** |
| Ağu Ustası (hançer) | %100 | %100 | **%42** |
| Keskin Nişancı (yay) | %100 | %100 | **%56** |
| Otacı (güçlendirici) | %100 | %95 | **%67** |
| Büyübozan (zayıflatıcı) | %100 | %94 | **%38** |
| Alazcı (ateş) | %100 | %99 | **%26** |
| Boran Bilgesi (yıldırım) | %100 | %98 | **%27** |
| Hepsi | %100 | %98 | **%50** |

### Zayıf ve eşsiz +5

|  | Zayıf, bugün | Zayıf, sınıf gücü kapalı | **Zayıf, hepsi kapalı** | Eşsiz +5, bugün | Eşsiz +5, sınıf gücü kapalı | **Eşsiz +5, hepsi kapalı** |
|---|---|---|---|---|---|---|
| Sur Bekçisi (tank) | %99 | %88 | **%13** | %100 | %100 | **%96** |
| Zırh Yaran (balta) | %100 | %100 | **%13** | %100 | %100 | **%100** |
| Ağu Ustası (hançer) | %99 | %82 | **%11** | %100 | %100 | **%100** |
| Keskin Nişancı (yay) | %100 | %90 | **%6** | %100 | %100 | **%100** |
| Otacı (güçlendirici) | %95 | %87 | **%12** | %100 | %100 | **%89** |
| Büyübozan (zayıflatıcı) | %100 | %76 | **%7** | %100 | %100 | **%88** |
| Alazcı (ateş) | %99 | %64 | **%1** | %100 | %100 | **%99** |
| Boran Bilgesi (yıldırım) | %99 | %61 | **%2** | %100 | %100 | **%96** |
| Hepsi | %99 | %81 | **%8** | %100 | %100 | **%96** |

### 10 seviye üstündeki bölümler

|  | İyi normal, bugün | İyi normal, sınıf gücü kapalı | **İyi normal, hepsi kapalı** | Eşsiz +5, bugün | Eşsiz +5, sınıf gücü kapalı | **Eşsiz +5, hepsi kapalı** |
|---|---|---|---|---|---|---|
| Sur Bekçisi (tank) | %100 | %88 | **%7** | %100 | %100 | **%90** |
| Zırh Yaran (balta) | %100 | %96 | **%4** | %100 | %100 | **%92** |
| Ağu Ustası (hançer) | %100 | %93 | **%1** | %100 | %100 | **%72** |
| Keskin Nişancı (yay) | %97 | %89 | **%1** | %100 | %100 | **%85** |
| Otacı (güçlendirici) | %100 | %83 | **%1** | %100 | %100 | **%79** |
| Büyübozan (zayıflatıcı) | %100 | %65 | **%0** | %100 | %100 | **%68** |
| Alazcı (ateş) | %100 | %82 | **%0** | %100 | %100 | **%68** |
| Boran Bilgesi (yıldırım) | %100 | %72 | **%0** | %100 | %100 | **%50** |
| Hepsi | %100 | %84 | **%2** | %100 | %100 | **%76** |

> Uzmanlık ve donanım başına 72–84 savaş, en çok ±12 puan.

- **Bugünkü kolaylık iki ayardan geliyor.** Yalnız sınıf gücü kapanınca iyi normal giyen kendi seviyesini yine geçiyor (%98), ama savaşı daha az canla bitiriyor (%77 yerine %63). Yaratık ayarı da kapanınca %50.
- **Sınıf gücü olmadan PvE'nin en güçlüsü Zırh Yaran,** en zayıfı Büyübozan ve Boran.
- **Hepsi kapalıyken Büyücüler ve Büyübozan geride:** Alazcı %26, Boran %27, Büyübozan %38; Zırh Yaran %75.
- **Eşsiz +5 her durumda yetiyor:** hepsi kapalıyken bile kendi seviyesinde %96.

## PvE: 100 bölümün tamamı

### Zayıf donanım

| Seviye | 1–9 | 10 | 11–20 | 21–30 | 31–40 | 41–50 | 51–59 | 60–65 | Hepsi |
|---|---|---|---|---|---|---|---|---|---|
| Bugün | %98 | %100 | %95 | %97 | %92 | %83 | %68 | %81 | %87 |
| Sınıf gücü kapalı | %95 | %94 | %46 | %51 | %38 | %32 | %24 | %40 | %43 |
| Hepsi kapalı | %24 | %2 | %0 | %0 | %0 | %0 | %0 | %0 | %1 |

### Orta donanım

| Seviye | 1–9 | 10 | 11–20 | 21–30 | 31–40 | 41–50 | 51–59 | 60–65 | Hepsi |
|---|---|---|---|---|---|---|---|---|---|
| Bugün | %100 | %100 | %100 | %100 | %100 | %99 | %100 | %100 | %100 |
| Sınıf gücü kapalı | %100 | %100 | %92 | %88 | %85 | %85 | %95 | %96 | %92 |
| Hepsi kapalı | %64 | %71 | %25 | %15 | %9 | %23 | %43 | %53 | %34 |

### Tam donanım

| Seviye | 1–9 | 10 | 11–20 | 21–30 | 31–40 | 41–50 | 51–59 | 60–65 | Hepsi |
|---|---|---|---|---|---|---|---|---|---|
| Bugün | %100 | %100 | %100 | %100 | %100 | %100 | %100 | %100 | %100 |
| Sınıf gücü kapalı | %100 | %100 | %100 | %99 | %100 | %100 | %100 | %100 | %100 |
| Hepsi kapalı | %97 | %100 | %78 | %63 | %38 | %64 | %87 | %95 | %76 |

### Bölüm türüne ve sınıfa göre

|  | Orta, olağan | Orta, kapı | Orta, bey | Tam, olağan | Tam, kapı | Tam, bey |
|---|---|---|---|---|---|---|
| Bugün | %100 | %100 | %99 | %100 | %100 | %100 |
| Sınıf gücü kapalı | %95 | %80 | %78 | %100 | %98 | %100 |
| Hepsi kapalı | %38 | %31 | %13 | %79 | %85 | %53 |

| Sv 10–65 | Orta, sınıf gücü kapalı | Orta, hepsi kapalı | Tam, sınıf gücü kapalı | Tam, hepsi kapalı |
|---|---|---|---|---|
| Sur Bekçisi (tank) | %98 | %46 | %100 | %92 |
| Zırh Yaran (balta) | %100 | %54 | %100 | %92 |
| Ağu Ustası (hançer) | %89 | %12 | %100 | %68 |
| Keskin Nişancı (yay) | %99 | %48 | %100 | %89 |
| Otacı (güçlendirici) | %92 | %45 | %100 | %79 |
| Büyübozan (zayıflatıcı) | %92 | %28 | %100 | %67 |
| Alazcı (ateş) | %83 | %12 | %100 | %57 |
| Boran Bilgesi (yıldırım) | %75 | %9 | %99 | %52 |

> Donanım başına 4.536 savaş. Zayıf: silah var, yuvaların yarısı dolu. Orta: dörtte üçü dolu. Tam: hepsi dolu, silah ve zırh +8.

- **Sınıf gücü kapalıyken** tam donanımlı oyuncu yine rahat (%100), orta donanımlı %92, zayıf donanımlı %43. Yani bugün eksik donanımı bağışlayan şey gizli sınıf gücü.
- **Hepsi kapalıyken en sert yer Sv 31–40:** tam donanımla bile %38.
- **Geride kalmanın bedeli artıyor:** oyuncu bölümden 5 seviye geride ve orta donanımdayken bugün %97, sınıf gücü kapalıyken %76, hepsi kapalıyken %17.

## PvE: Çetin, Yaman, Kule ve Ocak

| Sv 65 | Çetin | Yaman | Kule 60 | Kule 80 | Kule 100 |
|---|---|---|---|---|---|
| Orta, bugün | %84 | %67 | %41 | %19 | %5 |
| Orta, sınıf gücü kapalı | %42 | %19 | %1 | %0 | %0 |
| Orta, hepsi kapalı | %0 | %0 | %0 | %0 | %0 |
| İyi normal, bugün | %97 | %84 | %59 | %32 | %17 |
| İyi normal, sınıf gücü kapalı | %63 | %46 | %8 | %0 | %0 |
| İyi normal, hepsi kapalı | %0 | %0 | %0 | %0 | %0 |
| Eşsiz +5, bugün | %100 | %100 | %100 | %99 | %91 |
| Eşsiz +5, sınıf gücü kapalı | %100 | %99 | %87 | %76 | %67 |
| Eşsiz +5, hepsi kapalı | %78 | %60 | %64 | %60 | %39 |

### Sınıf gücü kapalı, iyi normal

| İyi normal, sınıf gücü kapalı | Çetin | Yaman | Kule 60 | Kule 80 | Kule 100 |
|---|---|---|---|---|---|
| Sur Bekçisi (tank) | %75 | %67 | %2 | %0 | %0 |
| Zırh Yaran (balta) | %100 | %90 | %25 | %0 | %0 |
| Ağu Ustası (hançer) | %83 | %52 | %8 | %0 | %0 |
| Keskin Nişancı (yay) | %92 | %60 | %29 | %0 | %0 |
| Otacı (güçlendirici) | %67 | %58 | %0 | %0 | %0 |
| Büyübozan (zayıflatıcı) | %63 | %38 | %0 | %0 | %0 |
| Alazcı (ateş) | %19 | %2 | %0 | %0 | %0 |
| Boran Bilgesi (yıldırım) | %2 | %0 | %0 | %0 | %0 |

### Hepsi kapalı, eşsiz +5

| Eşsiz +5, hepsi kapalı | Çetin | Yaman | Kule 60 | Kule 80 | Kule 100 |
|---|---|---|---|---|---|
| Sur Bekçisi (tank) | %83 | %71 | %10 | %0 | %0 |
| Zırh Yaran (balta) | %100 | %100 | %100 | %100 | %100 |
| Ağu Ustası (hançer) | %100 | %92 | %100 | %100 | %96 |
| Keskin Nişancı (yay) | %96 | %88 | %100 | %96 | %42 |
| Otacı (güçlendirici) | %65 | %52 | %0 | %0 | %0 |
| Büyübozan (zayıflatıcı) | %31 | %6 | %0 | %0 | %0 |
| Alazcı (ateş) | %69 | %48 | %100 | %90 | %35 |
| Boran Bilgesi (yıldırım) | %81 | %23 | %98 | %92 | %42 |

### Ocak ve Kule, bütün katlar birlikte

|  | Bugün, Ocak | Sınıf gücü kapalı, Ocak | Hepsi kapalı, Ocak | Bugün, Kule | Sınıf gücü kapalı, Kule | Hepsi kapalı, Kule |
|---|---|---|---|---|---|---|
| Sur Bekçisi (tank) | %99 | %89 | %11 | %85 | %61 | %33 |
| Zırh Yaran (balta) | %100 | %99 | %72 | %94 | %67 | %45 |
| Ağu Ustası (hançer) | %93 | %50 | %18 | %76 | %42 | %17 |
| Keskin Nişancı (yay) | %100 | %94 | %58 | %98 | %77 | %42 |
| Otacı (güçlendirici) | %97 | %47 | %0 | %68 | %36 | %15 |
| Büyübozan (zayıflatıcı) | %100 | %54 | %4 | %87 | %47 | %20 |
| Alazcı (ateş) | %98 | %63 | %22 | %72 | %52 | %23 |
| Boran Bilgesi (yıldırım) | %99 | %44 | %6 | %65 | %36 | %15 |

> İlk üç tablo Sv 65, kutu başına 48 savaş, ±14 puan. Ocak ve Kule'de donanım orta-iyi arası, uzmanlık başına 66–72 savaş (kapalı sütunlar), ±12 puan.

- **Eşsiz takımı olmayan için zor kipler kapanıyor.** İyi normalle Çetin %97'den %63'e, Yaman %84'ten %46'ya iniyor; hepsi kapalıyken ikisi de %0.
- **Eşsiz +5 ile Zırh Yaran her şeyi geçiyor:** hepsi kapalıyken Kule 100 dahil %100. Ağu Ustası da öyle (%92–100).
- **Şifacılar Kule'de bitiyor.** Hepsi kapalıyken eşsiz +5 ile bile Kule 60'ı hiç geçemediler.
- Taş Yemini her durumda %100; yanındaki üç yapay arkadaş yetiyor.

### Tam donanımla Çetin ve Yaman

| Tam donanım, Sv 65 | Çetin, sınıf gücü kapalı | Çetin, hepsi kapalı | Yaman, sınıf gücü kapalı | Yaman, hepsi kapalı |
|---|---|---|---|---|
| Sur Bekçisi (tank) | %100 | %54 | %100 | %30 |
| Zırh Yaran (balta) | %100 | %100 | %100 | %100 |
| Ağu Ustası (hançer) | %100 | %43 | %99 | %2 |
| Keskin Nişancı (yay) | %100 | %100 | %100 | %95 |
| Otacı (güçlendirici) | %99 | %30 | %62 | %30 |
| Büyübozan (zayıflatıcı) | %100 | %30 | %70 | %25 |
| Alazcı (ateş) | %100 | %98 | %100 | %79 |
| Boran Bilgesi (yıldırım) | %100 | %71 | %100 | %9 |

### Eksik donanımla Çetin ve Yaman

| Yuvaların üçte ikisi dolu, Sv 65 | Çetin, bugün | Çetin, sınıf gücü kapalı | Çetin, hepsi kapalı | Yaman, bugün | Yaman, sınıf gücü kapalı | Yaman, hepsi kapalı |
|---|---|---|---|---|---|---|
| Sur Bekçisi (tank) | %85 | %53 | %7 | %53 | %20 | %0 |
| Zırh Yaran (balta) | %100 | %93 | %22 | %95 | %72 | %1 |
| Ağu Ustası (hançer) | %86 | %17 | %0 | %65 | %8 | %0 |
| Keskin Nişancı (yay) | %100 | %70 | %16 | %99 | %46 | %5 |
| Otacı (güçlendirici) | %97 | %35 | %19 | %71 | %26 | %6 |
| Büyübozan (zayıflatıcı) | %99 | %35 | %6 | %90 | %16 | %0 |
| Alazcı (ateş) | %85 | %22 | %0 | %48 | %7 | %0 |
| Boran Bilgesi (yıldırım) | %88 | %10 | %0 | %49 | %0 | %0 |

> Sv 65. Tam: bütün yuvalar dolu, takıların çoğu ve zırh eşsiz, silah ve zırh +8; bugün herkes %100. Eksik: silah Nadir +4, yuvaların üçte ikisi dolu. Uzmanlık başına 120 savaş, en çok ±14 puan.

- **Tam donanımlı oyuncu sınıf gücü olmadan da geçiyor;** yalnız Şifacılar Yaman'da zorlanıyor (%62 ve %70).
- **Eksik donanımda fark büyük:** Zırh Yaran Çetin'de %93, Boran %10.

## PvE: etkinlikler (ilk kez ölçüldü)

| Kazanma | İyi normal, bugün | İyi normal, sınıf gücü kapalı | İyi normal, hepsi kapalı | Eşsiz +5, bugün | Eşsiz +5, sınıf gücü kapalı | Eşsiz +5, hepsi kapalı |
|---|---|---|---|---|---|---|
| Akın | %100 | %68 | %0 | %100 | %99 | %3 |
| Gök Yarığı | %99 | %85 | %5 | %100 | %100 | %90 |
| Mühürlü Oda | %99 | %88 | %22 | %100 | %100 | %69 |
| Avcı Seferi, 5. taş | %100 | %100 | %98 | %100 | %100 | %100 |
| Avcı Seferi, Av Kaptanı | %100 | %100 | %61 | %100 | %100 | %100 |
| Kristal Nöbeti, dalga | %100 | %95 | %30 | %100 | %100 | %91 |
| Kristal Nöbeti, muhafız | %100 | %83 | %32 | %100 | %100 | %96 |
| Kristal Nöbeti, bey | %100 | %90 | %23 | %100 | %100 | %91 |

### İyi normal, sınıf gücü kapalı, sınıf sınıf

| İyi normal, sınıf gücü kapalı | Akın | Gök Yarığı | Mühürlü Oda | Avcı, Av Kaptanı | Nöbet, dalga | Nöbet, muhafız | Nöbet, bey |
|---|---|---|---|---|---|---|---|
| Sur Bekçisi (tank) | %92 | %100 | %86 | %100 | %100 | %96 | %71 |
| Zırh Yaran (balta) | %100 | %100 | %100 | %100 | %100 | %100 | %100 |
| Ağu Ustası (hançer) | %83 | %96 | %100 | %100 | %100 | %100 | %96 |
| Keskin Nişancı (yay) | %58 | %100 | %100 | %100 | %100 | %100 | %100 |
| Otacı (güçlendirici) | %97 | %100 | %64 | %100 | %100 | %100 | %100 |
| Büyübozan (zayıflatıcı) | %94 | %96 | %69 | %100 | %92 | %100 | %100 |
| Alazcı (ateş) | %11 | %46 | %97 | %100 | %75 | %33 | %79 |
| Boran Bilgesi (yıldırım) | %11 | %46 | %89 | %100 | %92 | %38 | %75 |

### Oba Avı ve Dünya Baskını'nda vurulan hasar

| Vurulan hasar, bin | Oba Avı, bugün | Oba Avı, sınıf gücü kapalı | Oba Avı, hepsi kapalı | Dünya Baskını, bugün | Dünya Baskını, sınıf gücü kapalı | Dünya Baskını, hepsi kapalı |
|---|---|---|---|---|---|---|
| Sur Bekçisi (tank) | 38 | 12 | 12 | 37 | 13 | 12 |
| Zırh Yaran (balta) | 66 | 52 | 52 | 65 | 52 | 42 |
| Ağu Ustası (hançer) | 67 | 40 | 38 | 62 | 41 | 33 |
| Keskin Nişancı (yay) | 78 | 56 | 54 | 78 | 57 | 37 |
| Otacı (güçlendirici) | 43 | 8 | 8 | 39 | 8 | 7 |
| Büyübozan (zayıflatıcı) | 56 | 14 | 12 | 49 | 12 | 10 |
| Alazcı (ateş) | 52 | 53 | 31 | 42 | 26 | 15 |
| Boran Bilgesi (yıldırım) | 37 | 45 | 28 | 33 | 25 | 15 |

> Sv 30, 50 ve 65; kutu başına 24–36 savaş, ±16 puan. Gök Yarığı Sv 35'te, Nöbet Sv 46'da açılıyor. Oba Avı ve Dünya Baskını'nda kazanma yok, 60 hamlede vurulan hasar sayılıyor. Avcı Seferi taş yolu toplanan özellikler olmadan denendi.

- **Bugün etkinliklerin hepsi çok kolay:** iyi normal giyen neredeyse hiç kaybetmiyor.
- **Sınıf gücü kapanınca Akın'da Büyücüler düşüyor** (%11), Nişancı da %58'e iniyor.
- **Hasar yarışında Şifacıların katkısı neredeyse tamamen gizli güçten geliyor.** Otacı Oba Avı'nda bugün 43 bin vuruyor, sınıf gücü kapalıyken 8 bin. Zırh Yaran'da bu 66'dan 52 bine iniyor.

## Yapay arkadaşlarla Anıt ve Sancak

|  | Anıt, bugün | Anıt, çarpansız | Sancak, bugün | Sancak, çarpansız |
|---|---|---|---|---|
| Sur Bekçisi (tank) | %71 | %65 | %87 | %77 |
| Zırh Yaran (balta) | %79 | %75 | %86 | %82 |
| Ağu Ustası (hançer) | %62 | %53 | %84 | %82 |
| Keskin Nişancı (yay) | %80 | %81 | %94 | %100 |
| Otacı (güçlendirici) | %51 | %57 | %69 | %79 |
| Büyübozan (zayıflatıcı) | %54 | %49 | %81 | %70 |
| Alazcı (ateş) | %72 | %74 | %96 | %95 |
| Boran Bilgesi (yıldırım) | %81 | %64 | %79 | %77 |

> Tek oyuncu, yapay arkadaşlarla yapay rakibe karşı. Orta donanım, çarpansız sütunlarda uzmanlık başına 88 ve 56 savaş, ±11–13 puan.

- Boran Anıt'ta burada da geriliyor (%81 → %64). Sancak yapay rakibe karşı hâlâ kolay.

## Hisar

|  | Bugün | Sınıf gücü kapalı | Hepsi kapalı |
|---|---|---|---|
| Sur Bekçisi (tank) | %21 | %5 | %0 |
| Zırh Yaran (balta) | %36 | %43 | %4 |
| Ağu Ustası (hançer) | %11 | %2 | %0 |
| Keskin Nişancı (yay) | %71 | %45 | %9 |
| Otacı (güçlendirici) | %24 | %9 | %2 |
| Büyübozan (zayıflatıcı) | %28 | %7 | %0 |
| Alazcı (ateş) | %20 | %27 | %2 |
| Boran Bilgesi (yıldırım) | %7 | %2 | %0 |

> Art arda dört yapay rakip, hep bire bir; orta donanım, uzmanlık başına 56 savaş (kapalı sütunlar), ±13 puan.

- Bugün de zor. Sınıf çarpanları kapanınca yalnız Nişancı (%45), Zırh Yaran (%43) ve Alazcı (%27) ayakta kalıyor. Hepsi kapanınca en iyisi %9.

## Parti: Nöbet'te birlikte savaş

| Kadro, bey savaşı | Bugün | **Çarpansız** | Tur, bugün | Tur, çarpansız | Ölen, bugün | Ölen, çarpansız |
|---|---|---|---|---|---|---|
| Sur + Ağu + Otacı + Alaz | %100 | **%100** | 83 | 82 | 0,0 | 0,0 |
| Sur + Nişancı + Otacı + Boran | %100 | **%100** | 62 | 60 | 0,0 | 0,0 |
| Yaran + Ağu + Otacı + Boran | %100 | **%100** | 64 | 62 | 0,0 | 0,1 |
| Yaran + Nişancı + Bozan + Alaz | %100 | **%100** | 45 | 47 | 0,2 | 0,3 |
| Sur + Ağu + Bozan + Boran | %100 | **%97** | 82 | 85 | 0,2 | 0,3 |
| Sur + Yaran + Ağu + Alaz | %87 | **%83** | 59 | 60 | 1,9 | 2,1 |
| Yaran + Nişancı + Alaz + Boran | %87 | **%90** | 38 | 37 | 1,8 | 1,7 |
| Ağu + Nişancı + Otacı + Alaz | %100 | **%100** | 53 | 52 | 0,0 | 0,0 |
| Sur + Yaran + Otacı + Bozan | %100 | **%100** | 102 | 109 | 0,0 | 0,0 |
| 4 Sur | %41 | **%43** | 142 | 142 | 2,6 | 2,5 |
| 4 Yaran | %100 | **%100** | 38 | 38 | 0,1 | 0,0 |
| 4 Ağu | %59 | **%53** | 60 | 62 | 2,3 | 2,4 |
| 4 Nişancı | %99 | **%100** | 30 | 29 | 0,2 | 0,1 |
| 4 Otacı | %8 | **%97** | 417 | 337 | 0,5 | 0,5 |
| 4 Bozan | %100 | **%100** | 124 | 232 | 0,0 | 0,1 |
| 4 Alaz | %17 | **%17** | 37 | 36 | 3,6 | 3,6 |
| 4 Boran | %21 | **%17** | 39 | 38 | 3,4 | 3,5 |
| Sur + Otacı | %100 | **%100** | 152 | 128 | 0,0 | 0,0 |
| Yaran + Otacı | %100 | **%100** | 58 | 54 | 0,0 | 0,0 |
| Alaz + Otacı | %100 | **%100** | 47 | 45 | 0,0 | 0,0 |
| Nişancı + Bozan | %100 | **%100** | 32 | 34 | 0,0 | 0,0 |
| Sur + Alaz | %66 | **%67** | 48 | 47 | 1,1 | 1,1 |
| Ağu + Boran | %19 | **%20** | 34 | 34 | 1,7 | 1,7 |

> Orta donanım, Sv 46–65, kadro başına 30 savaş (çarpansız), ±18 puana kadar.

- **Sonuçlar neredeyse aynı.** Parti savaşları gizli çarpanlara dayanmıyor.
- **Tek büyük fark 4 Otacı:** bugün beyi süresinde öldüremiyor (%8), çarpansız %97.
- Şifacılı karışık kadrolar her iki durumda da en sağlamı.

## Eşya, takı, silah ve kaçınma

| İyi normal giyen rakibe karşı | Bugün | **Çarpansız** |
|---|---|---|
| Yalnız takı eşsiz +2 | %97 | **%88** |
| Yalnız silah eşsiz +5 | %69 | **%66** |
| Yalnız zırh eşsiz | %57 | **%54** |
| Hepsi eşsiz +5 | %98 | **%95** |
| Hepsi normal +9 | %80 | **%73** |
| Hepsi orta | %24 | **%31** |

| Normal takı giyen rakibe karşı | Bugün | **Çarpansız** |
|---|---|---|
| Takısız | %1 | **%11** |
| Kırık takı | %35 | **%39** |
| Eski takı | %57 | **%54** |
| Onarılmış takı | %84 | **%72** |
| Normal takı | %49 | **%48** |
| Eşsiz takı | %99 | **%89** |

### Yeni takılar herkesteyken, 1'e 1

|  | Kırık, bugün | Kırık, çarpansız | Eski, bugün | Eski, çarpansız | Onarılmış, bugün | Onarılmış, çarpansız |
|---|---|---|---|---|---|---|
| Sur Bekçisi (tank) | %46 | %44 | %44 | %39 | %39 | %33 |
| Zırh Yaran (balta) | %74 | %82 | %77 | %82 | %77 | %81 |
| Ağu Ustası (hançer) | %63 | %50 | %65 | %51 | %70 | %52 |
| Keskin Nişancı (yay) | %47 | %51 | %48 | %52 | %53 | %59 |
| Otacı (güçlendirici) | %59 | %21 | %58 | %21 | %58 | %20 |
| Büyübozan (zayıflatıcı) | %46 | %20 | %45 | %20 | %45 | %19 |
| Alazcı (ateş) | %48 | %79 | %45 | %81 | %44 | %80 |
| Boran Bilgesi (yıldırım) | %18 | %53 | %16 | %55 | %15 | %56 |

### Yeni takılarla PvE

| Kazanma | Kendi seviye, bugün | Kendi seviye, sınıf gücü kapalı | Kendi seviye, hepsi kapalı | +10 seviye, bugün | +10 seviye, sınıf gücü kapalı | +10 seviye, hepsi kapalı |
|---|---|---|---|---|---|---|
| Kırık takı | %100 | %93 | %16 | %93 | %48 | %0 |
| Eski takı | %100 | %96 | %27 | %97 | %62 | %0 |
| Onarılmış takı | %100 | %97 | %49 | %99 | %82 | %2 |

### Silah türü

|  | Silah | Bugün | **Çarpansız** |
|---|---|---|---|
| Sur Bekçisi (tank) | tek el + kalkan | %38 | **%37** |
| Sur Bekçisi (tank) | iki tek el silah | %48 | **%50** |
| Sur Bekçisi (tank) | çift el | %36 | **%38** |
| Zırh Yaran (balta) | tek el + kalkan | %58 | **%82** |
| Zırh Yaran (balta) | iki tek el silah | %63 | **%89** |
| Zırh Yaran (balta) | çift el | %48 | **%81** |
| Ağu Ustası (hançer) | iki hançer | %47 | **%38** |
| Ağu Ustası (hançer) | yay | %42 | **%31** |
| Keskin Nişancı (yay) | iki hançer | %69 | **%71** |
| Keskin Nişancı (yay) | yay | %62 | **%65** |
| Otacı (güçlendirici) | topuz + kalkan | %41 | **%11** |
| Otacı (güçlendirici) | iki topuz | %34 | **%8** |
| Büyübozan (zayıflatıcı) | topuz + kalkan | %42 | **%11** |
| Büyübozan (zayıflatıcı) | iki topuz | %32 | **%8** |

> 1'e 1, Sv 26, 46 ve 65; satır başına 252 düello, ±6 puan.

### Kaçınma

|  | Bugün | **Çarpansız** |
|---|---|---|
| Ağu, Kıymık Hançer | %21 | **%27** |
| Ağu, tek Çapulcu Dişi | %42 | **%35** |
| Ağu, çift Çapulcu Dişi | %50 | **%42** |
| Nişancı, Kıymık Hançer | %17 | **%25** |
| Nişancı, tek Çapulcu Dişi | %57 | **%70** |
| Nişancı, çift Çapulcu Dişi | %71 | **%79** |

- **Eşsiz takı çarpansız da belirleyici:** %97 yerine %88. Aradaki fark Şifacılardan; öbür sınıflarda %96–100.
- **Yeni takıların sırası korunuyor:** Kırık < Eski < Onarılmış < Eşsiz.
- **Silah tercihi değişmiyor:** Sur ve Zırh Yaran'da iki tek el silah, Suikastçı'da iki hançer, Şifacı'da topuz ve kalkan yine en iyisi.
- **Çapulcu Dişi:** Nişancı'da çarpansız da çok güçlü, Ağu'da biraz zayıflıyor.

## Ne kadar güvenilir?

- **Çarpanlar açıkken ölçüm kopyası oyunun bugünkü hâliyle aynı sonucu verdi:** 147 düello ve 114 bölüm savaşında fark 0.
- **Çarpanların gerçekten kapandığı denendi:** aynı vuruş düelloda ve düello dışında birebir aynı çıktı (25.376 vuruş, fark 0). Çarpanlar açıkken aynı denemede 22.730 fark çıkıyordu.
- **Aynı karakterler, aynı zarlar.** Bugünkü ve çarpansız sütunlar aynı savaşların iki hâli.
- **Silah savunması ortalaması** düelloda açık bırakıldı; o da kapatılınca sonuçlar en çok 6 puan oynadı.
- **Yetenekler ve donanım eski kurallara göre seçilmişti.** 1'e 1 için yeniden seçilip denendi; 4'e 4 ve PvE'de eskiler kaldı. Çarpansız oyunda oyuncular başka dizilişler bulabilir.
- **Kuklaya karşı ham güç ölçümleri de tekrarlandı** (silah, yetenek, nitelik ve ağaç dağılımı; 1.760 ölçüm). Hasar değerleri birebir aynı çıktı, çünkü gizli ayarlar oraya işlemiyor. Tabloları önceki raporda.
- **Raporda yer almayan tekrarlar:** eski yetenek seçimleriyle yapılan yedek düellolar, yeni takılara karşı tam eşsiz donanım ve kaçınması sıfırlanmış hançer denemesi. Kayıtları depoda.
- Bütün savaşları otomatik oynatma oynadı; iyi bir oyuncu daha iyisini yapabilir.
