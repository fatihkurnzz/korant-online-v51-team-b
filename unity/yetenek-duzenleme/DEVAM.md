# Yetenek düzenlemesi: kaldığımız yer (26 Aralık 2026)

**Düzenleme sayfası:** https://claude.ai/artifact/JKEFDjb29CA84o7S69B9eJ (Yetenek Ağaçları, yalnız sahibine açık). Sayfada yapılan her değişiklik kendiliğinden kaydolur.
`duzenlemeler.json` o anki 69 kaydın kopyasıdır; sayfadaki daha yeniyse sayfa geçerlidir.

## Klasör
- `sayfa/` düzenleme sayfasının kaynağı.
- `duzenlemeler.json` kullanıcının sayfada yaptığı yetenek değişiklikleri (koleksiyon `beceriler`; `sil:true` = silinecek).
- `oyun/degisiklik.patch` Unity projesine işlenen 64 dosyalık değişiklik. Taban: Korant 1.4.0 (15), Unity Cloud `/main/devam-22aralik`, sürüm 69. Proje kökünde `git apply degisiklik.patch` (resimler de içinde).
- `oyun/degisen_dosyalar.tar.xz` aynı 64 dosyanın son hâli; `oyun/dosyalar.json` önceki ve sonraki SHA-256 değerleri.
- `arac/` döküm, savaş ölçümü ve sayfa denetimi. Geçici klasör yolları içerir, yeni ortamda düzeltilir.

## Oyuna işlenenler
1. Savaşçıda 1 STR = Silah AP × 0,03156 saldırı. Dağıtılan STR, eşyadaki STR ve Güç Artışı için geçerli. Öteki sınıflarda değişiklik yok.
2. Taşkın Öfke: azami mananın %50'si karşılığında azami canın %25'i kadar şifa, kendine.
3. Yeni mana ayarı `mpPct`: bedel azami mananın yüzdesi olur.
4. Yeni durum `apUp` Saldırı Artışı: toplam AP +%20 (yüzdesi yazılabilir). SADECE fiziksel saldırı; büyüye ve silahın element hasarına işlemez.
5. Yeni durum `blind` Körlük: tek hedefli yetenek, seçilen hariç aynı taraftan rastgele birine gider; başka kimse yoksa seçilene. Süre turla değil, kullanılan yetenekle azalır. Sıra kör oyuncudayken ekranda pus ve "Kör oldun" yazısı çıkar. Veren yetenek: Suikastçı'nın 60 puanlık Kör Etme'si (`hancer11`), %80 şansla 1 yetenek; yanındaki Zayıflık duruyor (sayfa kaydında, oyuna toplu işlenecek).
6. Yeni durumlar `invis` Görünmezlik ve `see` Görüş. Görünmez kişi rakibin tek hedefli yeteneğine seçilemez; topluca ve rastgele vuran yetenek değer. Rakiplerin hepsi görünmezse tek hedefli yetenek boşa gider. Rakibe yetenek kullanınca görünmezlik biter. Ekranda görünmez düşman çizilmez; Görüş varsa ve kendi tarafında yarı saydamdır.
7. Kurt Gözü (`iz7`): Keskinlik 2 tur (kendine) ve Görüş 2 tur (bütün takıma).
8. Buz Oku (`yay8`) artık Yıldırım Oku: saldırı × 1,4 yıldırım, %30 şansla 1 tur Sersemleme (kilit), yavaşlatma kalktı. Simge `nisanci_um1` simgesinin aynısı.
9. Saklanma (`iz1`) 1 tur, Görünmezlik (`iz9`) 2 tur `invis` verir; eski etkileri (Sakınma, Güçlenme) duruyor.
10. Sıyrılma (`iz3`): hasar azaltma yerine %5 kaçınma. Yeni pasif bonus `dodge`; eşyadaki kaçınmayla toplanır, yalnız fiziksel vuruşta işler.
11. Yeni durum `mpDown` Büyü Kırığı: hedefin Büyü Gücü (MP) statı düşer. Büyücüde 1 puan = 3 büyü saldırısı ve yüzde bonusları; bu statı kullanmayan birimde (Şifacı, yaratık) büyü değeri düz sayı kadar düşer. Büyü hasarı, şifa ve kalkana işler. Yoldaş hayvanın vuruşuna işlemez.
12. Zihin Bulandırma (`lanet4`): Zayıflık yerine %80 şansla 2 tur −30 Büyü Gücü.
13. Kırık Zırh (`defDown`): savunma −%40 yerine −%30 (bütün yeteneklerde).
14. Dirilt etkisi mana da verebilir (`revive` içinde `mp`). Bekleme süreleri ölüyken durur; canlanan aynı tur oynayamaz (Sancak Savaşı dahil) ve vurulabilir. Resurrection yalnız sayfa kaydındadır (`yeni_resurrection`, Kara Rün); oyuna aktarmada eklenecek.
15. Hasar etkisi kendi türünü alabilir (`sc`: atk fiziksel, mag büyü). Asa Vuruşu: 0,7 büyü + 1,4 fiziksel. Sayfa kaydında ilk vuruş Buz elementli (kullanıcı seçti).
16. Yeni durumlar `fireRes` Ateş Direnci ve `boltRes` Yıldırım Direnci (`p` = direnç; 20 direnç o elementin hasarını %7 azaltır, doğrusal: 50 → %17,5, 80 → %28; Yıldırım Direnci yıldırım yeteneklerinin kilitleme şansını da aynı oranda düşürür, %5 → %4,65). Eşya direncinin %40 sınırına girmez, eşyadan sonra kalan hasara işler; silah alevi/şimşeği de kesilir. Aynı durum yeniden verilirse büyük olan kalır, toplanmaz. Otomatik savaş, rakipte o element yoksa kullanmaz. Büyücü yetenekleri (6/24/48 puan, 20/50/80) yalnız sayfa kaydındadır (`yeni_atesdirenc1-3`, `yeni_yildirimdirenc1-3`).
17. Eşyadaki ateş, buz, yıldırım, zehir ve büyü direnci artık puan: ekranda "20" yazar (yüzde işareti yok), savaşa girerken 20 puan = %7 olarak çevrilir (`EsyaDirenci`, `gearRes`), azalma tavanı %40. Oyuncu karakterinde eşyadan gelen yıldırım direnci yıldırımla kilitlenme şansını da düşürür. Silah savunmaları, delme ve `ccRes` yüzde kaldı; yaratık dirençleri ve pasif `elRes` değişmedi.
18. İskelet Kemer (`u:beykemeri`) ve Kurukafa Dizisi (`u:sos`): +%50 saldırı yerine +%50 isabet (`acc`). İsabet (`acc`) kaçınmanın tersidir: yalnız fiziksel ve elementsiz vuruşta hedefin kaçınmasından düşer (`Kurallar_silah.cs` `Kacindi`, `IsabetPayi`). Zararlı etkinin tutma şansına artık EKLENMEZ, büyüye işlemez. Elf Kemeri, isabet yan statı ve set bonusları da buna bağlı. `debuffAcc` yalnız pasif bonus olarak durur (bugün hiçbir yetenek kullanmıyor). Yaratıklarda kaçınma yok.
19. 126 yeni takı: 42 boss takısının her birinden üç zayıf benzer (`EsyaKatalogu.Benzer.cs`). Kimlik `j:<boss takısının adı>:<0|1|2>`, ör. `u:roc` → `j:roc:0/1/2`. 0 = %30 "Kırık", 1 = %40 "Eski", 2 = %60 "Onarılmış". Her değer asıl takının o artısındaki değerinin yüzdesidir, buçuk yukarı yuvarlanır; elle yazılmaz. Asıl takı değişirse benzerleri de değişir. Eşsiz değiller (Standart/Nadir), Sv 1'de giyilir, en çok +3. Ayrı resimleri yok, asıl takının resmini ve parçasını kullanırlar (`BenzerTaki.AsilTaban`; `SavasParcasi.cs` araçla üretilir, üretici `arac/parca.py` bu kuralı çağıran satırı yazar). **Henüz hiçbir yerden düşmezler**; test panelinden alınabilirler. Nereden ve ne şansla düşecekleri kullanıcı kararını bekliyor. Eski 349 eşyanın değerleri, düşmeleri, çarkı, rakip donanımı ve haberleri önce/sonra aynı (sabit tohumla karşılaştırıldı).
20. Denge ölçümleri 26 Aralık'ta yeni tohumlarla baştan koşuldu (287.302 savaş, oyun değişmedi). Belge: `unity/astra-devir/KORANT_ASTRA_DEVIR/08_DENGE_OLCUMU.md`, araç ve ham veri: `unity/denge-olcumu/tekrar/`. Hiçbir öneri uygulanmadı; kullanıcı kararı bekler.
21. Sv 20 altı düello kuralı kaldırıldı (26 Aralık, kullanıcı istedi). Kaynağı: web sürümünün otomatik denge araştırması, `oyun-son/shared/battle.js` içinde "A64 research", savaş kural sürümü 40. Meydan ve Canlı Meydan'da Sv 20'nin altında hançer ×0,45 (Sv 19'da ×0,43), yay ×0,5, ateş ×1,15, yıldırım ×1,22, Sv 19'da balta ×1,05 yapıyordu. `Kurallar_battle.cs`: koşula `v < 94` eklendi; bugünkü savaşlarda (v94) işlemez, v40–93 kayıtlı savaşların tekrarı için durur. Sürüm yükseltilmedi: bu değişiklikten önce v94 ile kaydedilmiş Sv 20 altı düello varsa tekrarı farklı oynar. Sınama: `ErkenDuelloIndirimiYok`. Öbür çarpanlara dokunulmadı: Sv 63 sıçraması (`MEYDAN_UZMAN`) ve Sv 12–30 arası hançeri güçlendiren A63 kuralı (`z1040_factor`) duruyor. Sonuç (önce → sonra, iyi normal donanım): Ağu Sv 14–19'da %18–40 → %79–92 (yükselişi Sv 12–14 arasına kaydı: %38, %57, %81), Nişancı Sv 19'da %10 → %33 (Sv 20'de %81, kalan sıçrama `MEYDAN_UZMAN`dan), Boran Sv 19'da %27 → %2. Sv 20 altındaki 51.256 düello yeniden koşuldu, 08_DENGE_OLCUMU.md bugünkü hâldir.
22. Silah, kalkan ve zırh en fazla +9 olur (26 Aralık, kullanıcı istedi; önce zırh için +8 denmişti, sonra "zırh ve silahlar +9" oldu). Takı +3 kaldı. Tek sınır `EsyaKatalogu.ArtiSiniri`; `_items_MAX_PLUS` oradan okur, Örs, pazar, test paneli ve yapay rakipler de ona bağlı. Eski kayıttaki +10 eşya açılışta +9'a iner (`NesneCevir`, `EnCokArti`), değer hesabı da +9'u aşmaz (`ArtisiSinirli`). Son ana görev `m64` "+10 yap" yerine "+9 yap" oldu, ödülü aynı. Örs'ün en yüksek artı sesi +9'da çalar. Yapay oyuncu duyuruları +9'u geçmez.

## Henüz oyuna işlenmeyenler
`duzenlemeler.json` içindeki yetenek değişiklikleri (Taşkın Öfke, Kurt Gözü, Yıldırım Oku, Saklanma, Görünmezlik, Sıyrılma, Zihin Bulandırma ve Asa Vuruşu dışında). 26 Aralık kararları sayfa kaydında: Atik Adım (`m_k2`) ve Karşı Atış (`yay12`) artık tek düşmana vurur; Kör Etme Körlük de verir; Arınma'daki (`iz5`) işlemeyen +%15 savunma kaldırıldı. Kullanıcı "bitti" deyince sayfadan son hâli okunur, hepsi birlikte işlenir ve tek pakette çıkar. O zamana kadar ara paket yapılmaz.

## Sırada
1. "bitti" gelince kayıtları oku, oyuna işle. Yeni yetenekler (`yeni_…`) ve silinenler için ağaç, simge, eski karakterlerdeki kayıtlı yetenek yuvaları denetlenir.
2. Savaş ve arayüz testleri, Unity paketi (kod derlemesi temiz, paket henüz alınmadı; düzenleyicinin lisansı yeniden açılmalı), sonra tek paket.
3. Denge ayarı kullanıcının kararı; kendiliğinden değiştirilmez.

Son test (26 Aralık, artı sınırı +9 yapıldıktan sonra): savaş 148 geçti, arayüz 280 geçti, 6 atlandı. Unity derleyicisiyle Korant.Motor, Korant.Savas.Saf, Korant.Savas ve Korant.Arayuz.Saf hatasız. Paket alınmadı, telefonda denenmedi.
Sunucu: 21 geçti, 1 kaldı. Kalan `Butun_savas_kipleri_temel_ozetle_ayni`: kayıtlı savaş özeti (`Sunucu/test-veri/temel_ozet.tsv`) önceki yetenek ve isabet değişikliklerinden beri eski; yeni takılardan önceki motor da aynı farkı verir. Yetenekler toplu işlenince özet yenilenecek. 26 Aralık'ta Sv 20 altı kuralı kaldırıldıktan ve artı sınırı +9 olduktan sonra da sonuç aynı (yalnız bu test kalıyor).
Telefonda bakılacak: uzun takı adları (en uzunu 34 harf, "Onarılmış Draki Kolyesi (Çeviklik)"; önceki en uzun ad 24) çanta, Örs ve pazar kartlarına sığıyor mu; benzer takıların resmi görünüyor mu.
Bilinen yan etki: eşya kitabı ve koleksiyon toplamı 349'dan 475'e çıktı (başlangıç eşyaları dahil), yeni takılar düşme yeri verilene kadar toplanamaz. Koleksiyon ödüllerinin sayıları değişmedi.
