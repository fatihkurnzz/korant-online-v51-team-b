s=open('a_kuralli.md').read()
def d(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
d('Hiçbir ayar değiştirilmedi.','Ölçüm sırasında hiçbir ayar değiştirilmedi.\n\n**Ölçümden sonra bir kural kaldırıldı:** Sv 20 altındaki düelloda hançer ve yayı yarıya indiren kural, senin isteğinle. Sv 20 altındaki <<bin_(YENIDEN)>> düellonun hepsi aynı karakterler ve tohumlarla yeniden koşuldu; aksi yazmayan bütün tablolar bugünkü hâldir. Sv 20 ve üstündeki düellolar değişmedi. Yaratık, takım, Kule, Ocak ve Taş Yemini savaşlarından 673 örnek önce ve sonra karşılaştırıldı, birebir aynı çıktı.')
d('- **Denge iki yerde tek seviyede dönüyor.** Sv 19\'dan 20\'ye geçen Nişancı <<s20(\'iyi\',19,\'nisanci\')>>\'den <<s20(\'iyi\',20,\'nisanci\')>>\'e, Ağu <<s20(\'iyi\',19,\'agu\')>>\'ten <<s20(\'iyi\',20,\'agu\')>>\'e; Sv 62\'den 63\'e geçen Alazcı',
  '- **Sv 20 altındaki gizli kural kaldırıldı.** Ağu artık Sv 20\'de birden fırlamıyor; yükselişi Sv 12–14 arasına kaydı (<<k1(\'sonra_12\',\'agu\')>>, <<k1(\'sonra_13\',\'agu\')>>, <<k1(\'sonra_14\',\'agu\')>>) ve Sv 14–19\'da fazla güçlü (iyi normal donanımda <<arl(\'sonra\',\'agu\',range(14,20))>>). Zayıf olan Boran daha da geriledi.\n- **Denge iki yerde hâlâ tek seviyede dönüyor.** Sv 19\'dan 20\'ye geçen Nişancı <<k1(\'sonra_19\',\'nisanci\')>>\'ten <<k1(\'sonra_20\',\'nisanci\')>>\'e; Sv 62\'den 63\'e geçen Alazcı')
d('Sebep gizli düello çarpanlarındaki sıçrama; yeni açılan yetenek değil (aşağıda sınandı). Hata gibi duruyor.','Sebep, uzmanlık eşleşmelerine seviye seviye ayrı katsayı veren gizli tablo; yeni açılan yetenek değil (aşağıda sınandı).')
d('Kutu başına 588–1.134 düello','İki ölçüm de Sv 20 altı kuralı kaldırılmadan önce yapıldı. Kutu başına 588–1.134 düello')
i=s.index('- **Early (1–19):** Zırh Yaran'); j=s.index('\n',i)
s=s[:i]+'- **Early (1–19):** Zırh Yaran ve Otacı baskın; Sv 14\'ten sonra Ağu da onlara katılıyor. Keskin Nişancı ve Boran geride. Sv 10\'da eşsiz donanım Zırh Yaran\'ı düşürüyor (<<d(\'iyi\',\'1–10\',\'yaran\')>> → <<d(\'essiz\',\'1–10\',\'yaran\')>>), Sur\'u yükseltiyor (<<d(\'iyi\',\'1–10\',\'sur\')>> → <<d(\'essiz\',\'1–10\',\'sur\')>>).'+s[j:]
i=s.index('### Tek seviyede dönen denge: Sv 20 ve Sv 63'); j=s.index('{{SIC63}}')
s=s[:i]+'''### Kaldırılan kural: Sv 20 altında hançer ve yay

Düelloda Sv 20'nin altında hançer yetenekleri 0,45 (Sv 19'da 0,43), yay yetenekleri 0,5 ile çarpılıyordu. Aynı kural ateşi 1,15, yıldırımı 1,22, Sv 19'da baltayı 1,05 kat artırıyordu. Oyunun web sürümündeki otomatik denge denemelerinden kalmaydı. 26 Aralık'ta kaldırıldı. Aynı karakterlerle önce → sonra:

**İyi normal donanım**

{{KURALIYI}}

**Eşsiz +5**

{{KURALESSIZ}}

> Kutu başına 84 düello, ±11 puan.

- **Ağu artık Sv 20'de fırlamıyor.** Eskiden bir seviyede <<k1('once_19','agu')>>'den <<k1('sonra_20','agu')>>'e çıkıyordu. Şimdi yükselişi Sv 12–14 arasında: <<k1('sonra_12','agu')>>, <<k1('sonra_13','agu')>>, <<k1('sonra_14','agu')>>. Sonrasında, Sv 19'a kadar fazla güçlü (<<arl('sonra','agu',range(14,20))>>).
- **Bunun sebebi ikinci bir gizli kural.** Sv 12–30 arasında hançer hasarını, en çok Sv 20'de olmak üzere ayrıca artırıyor. Kaldırılan kural bir yandan bunu bastırıyordu. İkinci kural deney kopyasında kapatılınca Ağu Sv 14'te <<a63(14)>>, Sv 16'da <<a63(16)>>, Sv 19'da <<a63(19)>> kazandı; ama Sv 20'de <<a63(20)>>'ye düştü. Oyunda duruyor.
- **Nişancı pek değişmedi,** iyi normal donanımda en çok Sv 17–19'da güçlendi. Sv 20'de hâlâ sıçrıyor: <<k1('sonra_19','nisanci')>> → <<k1('sonra_20','nisanci')>>. Kalan sıçrama uzmanlık eşleşmesi tablosundan geliyor; onun katsayısı Nişancı için Sv 19'dan 20'ye birden yaklaşık 1,3 kat artıyor. Tablo kapatılınca aynı geçiş <<k1('s19_duz','nisanci')>> → <<k1('s20_duz','nisanci')>>.
- **Alazcı ve Boran zayıfladı.** Kural onlara fazladan hasar veriyordu; şimdi karşılarında daha güçlü bir Ağu da var.
- **Genel denge ne düzeldi ne bozuldu.** Sv 12–19'da uzmanlıkların %50'den ortalama uzaklığı iyi normal donanımda <<sapma('')>>, eşsizde <<sapma('e')>> puan. Ezilen Ağu'nun yerini Büyücü aldı; Nişancı iyi normal donanımda hâlâ geride.

### Sv 63'te dönen denge

'''+s[j:]
i=s.index('## Ani sıçramaların sebebi'); j=s.index('<!--orta=50-->',i)
s=s[:i]+'''## Ani sıçramaların sebebi: yetenek mi, çarpan mı?

**Bu deney Sv 20 altı kuralı kaldırılmadan önce yapıldı.** Sv 19, 20, 62 ve 63'te her seferinde tek bir etken bir önceki seviyenin hâline çevrildi. İyi normal donanım, uzmanlık başına 84 düello, ±11 puan.

'''+s[j:]
i=s.index("- **Sv 20'nin yeri belli:**"); j=s.index('\n',i)
s=s[:i]+"- **Sv 20'de iki sebep vardı.** Biri kaldırılan kuraldı ve Ağu'yu açıklıyordu. Öbürü uzmanlık eşleşmesi tablosu; Nişancı'nın sıçramasının büyük kısmı ondan."+s[j:]
d("1. **Gizli çarpanın Sv 19–20 ve Sv 62–63 arasındaki sıçramalarını yumuşat.** En ucuz ve en etkili adım; erken Suikastçı'nın sorununu da büyük ölçüde bu çözer.","1. **Uzmanlık eşleşmesi tablosunun Sv 19–20 ve Sv 62–63 sıçramalarını gider.** Nişancı ile Alazcı'nın tek seviyede dönmesini bu çözer. Sv 12–30 arası hançer artışını da birlikte ele al; Ağu Sv 14–19'da onun yüzünden fazla güçlü.")
d('Hiçbiri uygulanmadı. Yeni ölçüm bunların hiçbirini değiştirmedi.','Hiçbiri uygulanmadı.')
d('İki sıçrama hemen yumuşatılabilir, ama','Sıçramalar hemen giderilebilir, ama')
d('- **Sonuç değişmedi.** Yeni tohumlarla tekrar aynı tabloyu verdi:','- **Tekrar ölçüm öncekini doğruladı.** Yeni tohumlar aynı tabloyu verdi:')
d("(düellonun <<ar('boran')>>'u)","(düelloların <<ar('boran')>> kadarını kazanıyor)")
d("Sur <<h('oe','sur')>>'a düşüyor","Sur'un oranı <<h('oe','sur')>> oluyor")
d("ve Keskin Nişancı'da (<<h('o0','nisanci')>>'ya <<h('orta','nisanci')>>)","ve Keskin Nişancı'da (Kırık takıyla <<h('o0','nisanci')>>, normal takıyla <<h('orta','nisanci')>>)")
open('a.md','w').write(s)
s=open('b_kuralli.md').read()
d("Sv 11–59 arasında denge düzeliyor","Sv 21–59 arasında denge düzeliyor")
d("Sv 10'da Boran her düelloyu kazanıyor","Sv 10'da Boran neredeyse her düelloyu kazanıyor")
d('Bu başlıktaki oklar yalnız bu karşılaştırmadır; ilk sayı eski kural, ikincisi bugünkü.','Bu başlıktaki oklar yalnız bu karşılaştırmadır; ilk sayı o beş değişiklikten önce, ikincisi sonra. Karşılaştırma Sv 20 altı kuralı kaldırılmadan önce yapıldı.')
open('b.md','w').write(s)
