# rapor6.taslak.md içindeki @@X@@ işaretlerini metinle doldurur (metin son veriyle elle denetlenir)
D_='/tmp/claude-0/s/333146627877/scratchpad/denge6/'
M={}
M['KISA']='''- **1'e 1 dengesiz.** Sıradan eşyayla Zırh Yaran ve Ağu Ustası maçların %73'ünü, Boran Bilgesi yalnız %11'ini kazanıyor.
- **Sınıflar bazı seviyelerde bir anda güçlenip çöküyor.** Alazcı Sv 62'de %17, Sv 63'te %90 kazanıyor. Nedeni oyundaki gizli çarpanlar; kapatınca sıçrama kayboluyor.
- **Takımda tablo değişiyor.** 4'e 4'te en faydalı sınıf Sur Bekçisi. 1'e 1'in güçlüleri Zırh Yaran ve Ağu Ustası takımda en az işe yarayanlar.
- **En çok takılar kazandırıyor.** Bütün takıları bir artı yükseltmek, silahı bir artı yükseltmekten yedi kat fazla fark yaratıyor.
- **Sıradan silahlarda boşluklar var.** Hançer Sv 18'de bitiyor, asa Sv 18'den 43'e atlıyor.
- **Bazı eşsiz parçalar sıradanlardan kötü.** Kekuri Yüzüğü, Sert Tırpan, Kahraman Asası ve Kül Dilimi Kılıç başta.
- **Bir düzeltme:** Sana büyücülerin Yaman bölümlerde geride kaldığını yazmıştım. Asıl neden testte onlara hiç Can puanı verilmemesiymiş. Can verince Yaman'ı %94–100 kazanıyorlar.'''
M['S11']='''- **Boran Bilgesi** Sv 41–59 arasında neredeyse hiç kazanamıyor: %2.
- **Keskin Nişancı** Sv 20'ye kadar çok zayıf, sonra en güçlülerden biri.
- **Büyübozan** Sv 60'a kadar zayıf, sonra birden en güçlü sınıf oluyor.
- **Ağu Ustası** Sv 60'tan sonra ortalamanın altına düşüyor.'''
M['S12']='''- **Eşsiz eşya en çok Sur Bekçisi'ne yarıyor:** %36'dan %64'e çıkıyor.
- **En çok Alazcı kaybediyor:** %49'dan %26'ya düşüyor. Diğer sınıfların eşsizleri onunkilerden daha çok güç veriyor.
- **Boran Bilgesi** burada da en sonda: %6.'''
M['S13']='''- **Sur Bekçisi** iki savaşta da en faydalı.
- **Zırh Yaran ve Ağu Ustası** takımlarına en az yarayanlar.
- **Boran Bilgesi** Anıt'ta açık ara birinci, Sancak'ta ortalamanın altında.
- **Alazcı** tam tersi: Sancak'ta iyi, Anıt'ta zayıf.'''
M['S14A']='''Sv 65 karakter, sıradan +7 eşyayla:'''
M['S13B']='''@@BEKLE@@'''
M['S14']='''- **Çetin bölümler** herkes için kolay.
- **Kule'nin 100. katını** sıradan eşyayla yalnız Keskin Nişancı ve bazen Ağu Ustası geçiyor.
- **Eşsiz eşyayla hepsi kolaylaşıyor.** Kule 100 dahil her yer %96–100. Tek istisna Otacı, Kule 100'de %25.
- **Alazcı ve Boran'ın Yaman'daki düşük sonucu** eksik Can puanından. Ayrıntısı 4. bölümde.
- **Sv 10–60 arasında zorluk yok.** Sıradan +7 eşyayla 10 seviye yüksek yaratıklar bile hep yenildi. Eşyalar +3'e düşünce savaşçı ve Nişancı yine rahat, ama Otacı aynı savaşların yaklaşık üçte birini kaybediyor.'''
M['S15']='''"Oyunun kurulumu kötü seçilmiş olabilir" diye her uzmanlığa daha iyi yetenek, ağaç ve puan aradım. Bulduklarımı ayrı savaşlarda sınadım:'''
M['S15b']='''- **Sıralama değişmedi.** Zırh Yaran ve Ağu Ustası yine üstte, Boran Bilgesi yine altta. Demek ki dengesizlik yetenek seçiminden gelmiyor.
- **En çok Otacı ve Zırh Yaran kazandı.** Daha iyi kurulumla 19 ve 13 puan.
- **Keskin Nişancı'da oyunun kendi kurulumu daha iyi çıktı.**'''
M['S16']='''- **Çarpanlar Şifacıları ayakta tutuyor.** Onlar olmadan Otacı %18'e, Büyübozan %15'e düşüyor.
- **Büyücüleri ise bastırıyor.** Çarpansız Alazcı %90, Boran %55 kazanıyor.
- Yani çarpanları tek başına kaldırmak çözüm değil; dengesizliğin yerini değiştiriyor.'''
M['S2']='''- **Bir seviye üstünlük** kazanmayı %57'ye, beş seviye %74'e, sekiz seviye %84'e çıkarıyor.
- Düşük seviyelerde bir seviyenin değeri yüksek seviyelerin iki katı.

### Ani sıçramalar

Her seviyeyi tek tek denediğimde bazı sınıfların bir seviyede birden değiştiğini gördüm. Aynı seviyeleri gizli çarpanlar kapalıyken de koştum:

{t_sicra}

- **Sv 20'de** Keskin Nişancı %30'dan %76'ya fırlıyor, Otacı %77'den %39'a düşüyor.
- **Sv 63'te** Alazcı %28'den %92'ye çıkıyor, Keskin Nişancı %88'den %36'ya iniyor.
- **Çarpanlar kapalıyken bu sıçramaların hiçbiri yok.**'''
M['S31']='''- **Takılar en değerlisi,** ama en fazla +3 oluyorlar ve altı parça birden yükseliyor.
- **+8 ve +9 silah gösterişli ama az kazandırıyor.** +7'den +9'a çıkmak yaklaşık bir seviye kadar güç veriyor. Közsüz denemede ikisinin üst üste tutma ihtimali binde bir.
- **Zırhta +3, +6 ve +9 basamakları önemli.** Aradaki artılar az fark ettiriyor.'''
M['S32']='''- **Eşsiz silah en çok Sur Bekçisi'ne,** en az Boran Bilgesi'ne yarıyor.
- **Zırh Yaran ve Ağu Ustası'nın Sv 30'dan önce iyi eşsiz silahı yok.** O seviyelerde sıradan silahları daha iyi.
- **Eşsiz takı** her sınıfta ve her seviyede güçlü. Bunu böyle istediğini biliyorum.'''
M['S33']='''- **Düşük seviyeli bazı eşsizler oyun sonuna kadar en iyilerde kalıyor:** Boynuz Yay ve Fırtına Asası, ikisi de Sv 15.
- **Zayıf kalanlar:** Sert Tırpan, Kahraman Asası, Kül Dilimi Kılıç, Çamuryaran Balta, Kahraman Bıçağı ve Çelik Arbalet. Benzer seviyedeki sıradan silahlardan kötüler.
- **Kıymık Hançer** en zayıf eşsiz. Olduğu gibi kalmasını istemiştin, bunu yalnız bilgi olarak yazıyorum.'''
M['S34']='''**Kabuk Siper Sv 3'te takılabiliyor ve Sv 65'e kadar en iyi kalkan.** Sv 41'lik Sancak Muhafızı'nı bile geçiyor. Yüzbaşı Muhafız Kalkanı ise en zayıf sıradanlar kadar kötü.'''
M['S35']='''- **Felankor Yüzüğü** herkes için en iyi yüzük, **Cam Kemer** en iyi kemer.
- **Kekuri Yüzüğü** sıradan yüzüklerden bile kötü.
- **Lupus ve Lycaon Kolyesi, Elf Kemeri ve Opal Küpe** eşsiz olmalarına rağmen sıradan takı düzeyinde.'''
M['S36']='''- **Her yeni takım öncekinden belirgin güçlü.** Basamaklar düzgün.
- **Eşsiz zırh asıl farkı oyun sonunda yaratıyor.** Eşsiz +5 zırh, sıradan +7'ye karşı Sv 56'da 17, Sv 60'tan sonra yaklaşık 30 puan kazandırıyor.'''
M['S37']='''Bir sınıfın uzun süre yeni sıradan silah bulamadığı yerler:

<!--boyama-->
| Silah | Sıradan basamaklar (Sv) | Boşluk |
|---|---|---|
| Hançer | 1, 10, 18 | 18'den sonra hiç yok |
| Asa (büyücü) | 1, 4, 8, 11, 18, 43 | 18–43 arası |
| Şifacı silahları | 1, 3, 8, 12, 24, 29, 45 | 29–45 arası, 45'ten sonra yok |
| Yay ve arbalet | 1, 5, 8, 18, 21, 29, 44 | 29–44 arası |

Ayrıca Sv 1'lik Meşe Asa, oyun sonunda Sv 43'lük Vaha Asası kadar iyi.'''
M['S41']='''- **Kurt Gözü** iki sınıfta da en çok kaybettiren yetenek. Yalnız görünmez düşmana karşı işe yarıyor, geri kalan savaşlarda bir yuva harcıyor.
- **Tek yetenek çok şey belirliyor:** Engerek Oku, Ateş Duvarı ve Ölümcül Saplama tek başına 35 puandan fazla kazandırıyor. Bunları almayan karakter çok geride kalıyor.
- **Arınma, Saklanma, Restore ve Solid** gibi savunma yetenekleri 1'e 1'de zarar ettiriyor. Takımda işe yarayabilirler.
- **Yaratığa karşı** yetenek seçimi az fark ettiriyor. En değerliler can yenileyenler.'''
M['S42']='''- **Büyücüye Can şart.** Hazır kurulum bütün puanı Büyü ve Zekâ'ya veriyor. Puanların üçte biri Can'a gidince Yaman'da kazanma %40–50'den %94–100'e çıkıyor.
- **Bu, oyuncuyu değil yapay oyuncuları ilgilendiriyor.** Oyuncu puanını kendi dağıtıyor. Ama oyundaki yapay büyücü rakip ve takım arkadaşları bu yüzden gereğinden dayanıksız.
- 1'e 1 sonuçları bundan etkilenmiyor, çünkü orada oyun ayrı bir puan dağılımı kullanıyor.'''
M['S5']='''- **Eşit eşyayla etkinlikler fazla kolay.** Akın, Yarık, Mühür, Avcı Seferi ve Kristal Nöbeti savaşlarında kazanma neredeyse her sınıfta %100.
- **64 karakteri Sv 1'den 65'e oynattım.** Hepsi 19–21. günde 65 oldu ve hiçbiri oyundan bedava köz bulmadı. Silahları çoğunlukla +6'da kaldı.
- **Kristal Nöbeti'nde haksız kayıp var.** Tek başına giren oyuncu bütün savaşlarını kazandığı hâlde 384 Nöbet'in 244'ünü kaybetti. Yapay partilerden biri payını bitiremiyor.

Hepsinin ayrıntısı ayrı raporda: "64 karakter, 1'den 65'e".'''
M['S6']='''1. **Gizli çarpanların sıçramalarını yumuşat.** Sv 19–20 ve 62–63'te değerler bir anda değil, birkaç seviyeye yayılarak değişsin. En büyük kazanç burada.
2. **Boran Bilgesi'ni 1'e 1'de güçlendir.** Anıt'taki üstünlüğü biraz azaltılabilir.
3. **Zırh Yaran'ı 1'e 1'de biraz kıs, takımda biraz güçlendir.** Ağu Ustası için de aynısı geçerli.
4. **Sıradan silah boşluklarını doldur.** Önce hançer (Sv 30 ve 45) ve büyücü asası (Sv 28 ve 36).
5. **Zayıf eşsizleri elden geçir:** Kekuri Yüzüğü, Sert Tırpan, Kahraman Asası, Kül Dilimi Kılıç, Çamuryaran Balta, Yüzbaşı Muhafız Kalkanı.
6. **Kabuk Siper'e bak.** Sv 3 kalkanı oyun sonuna kadar en iyisi kalıyor. İstemiyorsan seviyesini yükselt.
7. **Kristal Nöbeti'nde yapay partilerin payını oyuncuya kayıp yazma.**
8. **Yapay büyücülere Can puanı ver.**'''
M['S7']='''- **Şans payı:** 1'e 1 tablolarında genel ortalamalar yaklaşık ±2, seviye dilimleri ±5 puan. 4'e 4'te ±4, kim kimi yeniyor tablosunda ±10, Yaman ve Kule'de ±14.
- Skill sayfandaki 69 düzenlemeyi oyuna işlenmiş saydım.
- Yetenek ve eşya etkileri, rastgele kurulmuş karakterlerin savaşlarından hesaplandı.
- Savaşlar oyunun kural motorunda yapıldı. Ekranda ve telefonda denenmedi, yeni APK çıkarmadım.'''
if __name__=='__main__':
    s=open(D_+'iskelet.md').read()
    for k,v in M.items(): assert '@@'+k+'@@' in s,k; s=s.replace('@@'+k+'@@',v)
    open(D_+'rapor6.taslak.md','w').write(s)
