# 7. Kullanıcıya sorulacak açık noktalar

Bunlar veride **olduğu gibi** bırakıldı. Kendiliğinden düzeltme; kullanıcıya sor.

## Karara bağlananlar (26-29 Aralık 2026, veriye işlendi; yeniden sorma)

- **Atik Adım (`m_k2`)** ve **Karşı Atış (`yay12`)** artık kullanana değil **tek düşmana** vurur. Sayıları değişmedi.
- **Körlük**, Suikastçı'nın 60 puanlık **Kör Etme (`hancer11`)** yeteneğine bağlandı: %80 şansla, 1 yetenek boyunca. Yetenekteki Zayıflık (%80, 2 tur) duruyor.
- **Arınma (`iz5`)** yalnız temizler, savunma vermez.
- **İskelet Kemer (`u:beykemeri`)** ve **Kurukafa Dizisi (`u:sos`)** artık +%50 saldırı değil **+%50 isabet** (`acc`) verir.
- **İsabet** yalnız fiziksel vuruşa işler ve kaçınmanın tersidir: hedefin kaçınmasından düşer. Zararlı etkilerin tutma şansına artık eklenmez.
- **Eşsiz takıların normal takılardan çok güçlü olması bilerek böyledir.** Kullanıcının kararı: güçlü kalacaklar, çünkü nadir olacaklar. Statlarını düşürme, seviye şartı koyma.
- **Silah, kalkan ve zırh en fazla +9 olur** (eşsizler dahil). Takı +3 kalır. Eski kayıttaki +10 eşya +9'a iner. Son ana görevin (`m64`, "Taşa Kazınan Ad") hedefi de +10'dan +9'a indi, yoksa bitirilemezdi; ödülü aynı.
- **Takımların hız bonusu kalktı** (27 Aralık): Ağır Levha, Zımbalı Gölge, Kabuk Otacı ve Gümüş Kâhin'in 4 parça bonusu yok. 2 ve 5 parça bonusları aynı.
- **Şifacı'nın altı saldırısının yalnız yaratığa işlemesi bilerek böyledir** (27 Aralık): `kutsama14`-`16` ve `lanet14`-`16`. Oyuncuya açma.
- **Örs kuralı değişti** (27 Aralık): yeni şanslar 3.9'daki tabloda, başarısız olan deneme eşyayı **yok eder**. Kırılma Muskası oyundan kalktı. Bu kuralı yumuşatma, koruma ekleme.
- **Tav Közü yalnız gerçek parayla oyuna girer** (28 Aralık): Mağaza'da ₺ ile satılır, oyuncular Pazar'da akçeyle birbirine satabilir. Hiçbir ödül köz vermez (3.9). Paket fiyatları öneridir; kesin fiyatı kullanıcı verir.
- **Görev setleri** (28 Aralık, 3.16): ana görevler Sv 15, 25 ve 45 için tam takım verir. +5 (takıda +3) kalır, yükseltilmez, takas edilmez. Suikastçı yay ya da arbalet ile hançeri, Şifacı kalkan ile tek el silahı birlikte alır; Savaşçı 25’te iki tek el, 15 ve 45’te çift el silah alır. Bu düzeni değiştirme.
- **Sekiz ara silah** (28 Aralık, 3.15) yalnız düşük ve orta seviye içindir. Mevcut silahların saldırısını değiştirme, yüksek seviyeye yeni eşya önerme.
- **Kitin takımı tüccarda satılmaz** (27 Aralık). Yalnız Megantereon (3-5) ve Trol Kralı'ndan (3-10) düşer; düşme şansı değişmedi.
- **Eşsiz sayılan 17 silah 100 kat nadir** (29 Aralık). Ayrıntı `03_ESYALAR.md` 3.11. Sur Bekçisi için ara mızrak önerildi, kullanıcı istemedi.
- **Sur Bekçisi’ne canavara özel saldırı eklendi** (29 Aralık): Omuz Darbesi (`yeni_omuzdarbesi`), Siper ağacında 30 puan, saldırı × 1,8, bekleme 3 tur. Yalnız canavara ve hikâyenin yönettiği rakiplere işler; oyuncuya açma. Öteki yetenek düzenlemeleriyle birlikte 29 Aralık’ta oyunun koduna işlendi. Adı geçicidir, kullanıcı değiştirebilir.
- **15 seti görevlere yayıldı** (29 Aralık). Yaklaşık Sv 16’da tamamlanır; 25 setinin görevleri de kaydı. Tablo `03_ESYALAR.md` 3.16.
- **İlk bölge bosslarının güçlendirilmesi uygulanmadı** (29 Aralık). Değerleri aynı.
- **Bölümler seviyeye yayıldı** (30 Aralık): 2. bölge Sv 16-28, 3. bölge Sv 35-46, 4. bölge Sv 50-62 arasında beşer beşer açılır. 45 setinin eldiveni, çizmesi ve omuzluğu bu yüzden `m33`, `m35` ve `m40`'a taşındı. Tablo `05_YARATIKLAR_BOLGELER.md` 5.4.
- **65'ten sonra Ustalık** (30 Aralık): güç vermeyen seviye, 28 günlük sezon ve unvanlar. Kural `13_OTEKI_BONUSLAR_VE_DENEYIM.md` 13.13.
- **Dönüş kazancı** (30 Aralık): birkaç gün girmeyene kısa süreli ek deneyim. Kural 13.14.

## Sorulacaklar

1. **İsabetin kullanım alanı dar:** kaçınmayı bugün yalnız Suikastçı alabiliyor (Çapulcu Dişi el başına %5-27, Sıyrılma pasifi %5) ve hiçbir yaratıkta kaçınma yok. Bu yüzden isabet yaratığa karşı hiç, oyuncuya karşı yalnız kaçınması olan Suikastçı'ya işe yarar; Büyücü'nün büyülerinde ise hiçbir zaman işlemez. İskelet Kemer, Kurukafa Dizisi, isabet yan statı ve bazı takımların 4 parça bonusu buna bağlı. Yaratıklara ya da başka eşyalara kaçınma eklensin mi, yoksa böyle mi kalsın?
2. **Yavaşlık ve Çabukluk etkisiz:** hız askıda. Yavaşlatma (`lanet2`) yeteneğinin tek etkisi bu olduğu için şu an hiçbir işe yaramıyor. Buz ağacındaki yavaşlatmalar da öyle.
3. **Güçlenme (`w_k4`, Savaşçı):** adı Güçlenme ama verdiği etki Zırh +50. Güçlenme durumunu (saldırı ve büyü +%30) şu an hiçbir oyuncu yeteneği vermiyor. Ad mı değişsin, etki mi?
4. **Patlayıcı Ok (`yay10`):** ikinci vuruşu yalnız 0,05 x saldırı ve "canı %30 altındaki hedefe ek hasar" payı %0. Bilerek mi?
5. **Buz direnci:** hiçbir oyuncu eşyası buz direnci vermiyor; oyuncular arasında buz hasarı yalnız büyü direncine ve Sur Bekçisi'nin Direnç ve Dayanım pasiflerine (%6 ve %12) takılıyor.
6. **Geçici ya da Türkçe olmayan adlar:** Party Buff (`yeni_my3plfjh5h8`), Resurrection (`yeni_resurrection`), Minor healing (`p_k2`), "korunma 1" (`iz2`). Kalıcı adları ne olsun?
7. **Şu an kullanılmayan durumlar:** Himaye ve Çürüme'yi hiçbir oyuncu yeteneği vermiyor. Nişan'ı yalnız bir yaratık yeteneği veriyor. Dursun mu?
8. **Eşsizlerin yükseltme şansı:** 3.11'deki "eşsiz +5, normal +7" kuralı için ayrı bir şans tablosu gerekiyor. Öneri (yalnız hesap, oyunda denenmedi): +2 %70, +3 %50, +4 %35, +5 %25, +6 %15, +7 %10.
9. **Eşsizlerin düşme şansı:** eşsiz sayılan 17 silah için karar verildi, 100 kat az geliyorlar (3.11). Geri kalan soru gerçek eşsizler ve eşsiz takı için: şansları değişsin mi? Erken takılan gerçek eşsizlerde şans en çok %1. Eşsiz takıda tek bir parçanın şansı %0,3-0,5, ama 45. seviye ve üstü beylerin her birinden 12-17 ayrı eşsiz takı düşer; herhangi birinin gelme şansı bey başına yaklaşık %4-6 (Yaman'da x4, yaklaşık %16-22). Ayrıca 60 bey nişanı o beyin eşsizini kesin verir (olağan turda 60, Çetin'de 30, Yaman'da 20 bey).
10. **Eşsiz sayılan 17 silah ve 8 aday (3.11):** 17 silahın düşmesi azaldı, dereceleri değişmedi. Gerçekten eşsiz dereceye geçsinler mi (3 yan stat, Usta taşı)? 8 aday da onlar gibi nadir olsun mu?
11. **Denge:** `yaratik_kurallari.json` içindeki tek oyunculu çarpanlar ve `06_DUELLO_EKI.md`, yetenek değişikliklerinden önce ayarlandı. Ölçüm sonuçları `08_DENGE_OLCUMU.md`, en yeni öneriler `10_YENI_OLCUM_VE_ONERI.md` içinde. Hangi öneriler uygulansın? En acil görünen: uzmanlık çifti çarpanı iki yerde tek seviyede sıçrıyor. İyi normal donanımda Sv 19'dan 20'ye geçen Nişancı düelloda %33'ten %81'e, Sv 62'den 63'e geçen Alazcı %21'den %93'e çıkıyor. Sebep yeni açılan yetenek değil, çarpan (sınandı, `08_DENGE_OLCUMU.md`). Bu tablo kaldırılsın mı, yumuşatılsın mı? Sv 20 altında hançer ve yayı yarıya indiren ayrı kural kullanıcı kararıyla kaldırıldı; geri koyma.
12. **Boss takılarının zayıf benzerleri (3.14) nereden düşsün?** 126 takının 48’i ana görevlerde ödül olarak geliyor (3.16), yaratıklardan hiçbiri düşmüyor. Hangi seviyelerde, hangi yaratıklardan ve ne şansla gelecekleri belirlenmeli. Geri kalan 78 takının bugün hiçbir kaynağı yok. Satıştan kalkmış eski bir paketin 4 eşyası da (`s:asa`, `s:hancer`, `s:kalkan`, `s:tirpan`) hiçbir yerden gelmiyor: kalksınlar mı, bir yere bağlansınlar mı?
13. **Kristal Nöbeti'nde tek başına oynayan:** bütün savaşlarını kazansa da yapay partilerden biri payını bitiremezse Nöbet kaybedilir. 384 denemenin 244'ünde böyle oldu (`11_OYNANIS_VE_TEKRAR_OLCUM.md`). Böyle mi kalsın?
14. **Güç kaynaklarının üst üste binmesi:** oynanmış karakterler Sv 40'tan sonra yaratık savaşlarını hiç kaybetmiyor. Sv 65'te Kule'nin 100. katını Zafer ve koleksiyon bonusları, takılar ve silahlar birlikte kolaylaştırıyor; en çok etkileyen takılar. Ölçümler evcil hayvansız yapıldı. İstenen zorluk bu mu?
15. **Gece testinin dokuz önerisi (28 Aralık):** 11. bölümün sonundaki liste. Hiçbiri uygulanmadı ve onaylanmadı. Hangileri yapılsın? En etkilisi, Sv 19–20 ve 62–63'teki gizli çarpan sıçramalarının yumuşatılması. Yapay büyücülere Can puanı verilmesi de bu listede.
16. **Sur Bekçisi Sv 20-45 arasında hâlâ en zorlanan uzmanlık.** Omuz Darbesi eklenince Sv 20-65 arasındaki yenilgisi karakter başına 14,0’dan 9,8’e indi; öteki yedi uzmanlığın ortalaması 1,7 (en yükseği Otacı, 8,2). Kullanıcı bilerek ölçülü bir güç istedi (“çok güçlü olmasın”). Sayıyı kendiliğinden artırma. **Yeni silah ya da kalkan ekleme;** mızrağı kullanıcı istemedi (29 Aralık). Ayrıntı 11. bölümün başında.
