# metin_kural.py'den sonra çalışır: a.md ve b.md'yi yeni artı sınırına (+9) göre günceller
import re
s=open('a.md').read()
def d(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
Y=lambda n:open('yorum/'+n+'.md').read().strip()
d("- **A. Sınıflar ve eşyalar:** kurallar bir","**Sonra silah, kalkan ve zırhın sınırı +10'dan +9'a indi** (takı +3 kaldı), yine senin isteğinle. +10 kullanan her ölçüm aynı karakterler ve tohumlarla +9'da yeniden koştu (kontrollerle birlikte <<bin_(ZIRHSAY)>> savaş). Artısı +9'u geçmeyen savaşlar değişmedi; bu da ayrıca sınandı.\n\n- **A. Sınıflar ve eşyalar:** kurallar bir")
d("(+10'da <<h('ust','sur')>>)","(+9'da <<h('ust','sur')>>)")
d("- **Denge iki yerde hâlâ tek seviyede dönüyor.**",Y('kisa')+"\n- **Denge iki yerde hâlâ tek seviyede dönüyor.**")
d("| Eşsiz +10 | Eşsiz +10 | Sv 55'ten sonra eşsiz +10, öncesinde Nadir +10 | Eşsiz +3 |","| Eşsiz +9 | Eşsiz +9 | Sv 55'ten sonra eşsiz +9, öncesinde Nadir +9 | Eşsiz +3 |")
d("### Eşsiz +10, seviye dilimlerine göre","### Eşsiz +9, seviye dilimlerine göre")
d("İki ölçüm de Sv 20 altı kuralı kaldırılmadan önce yapıldı.","İki ölçüm de Sv 20 altı kuralı kaldırılmadan ve artı sınırı +9'a inmeden önce yapıldı.")
i=s.index("### Sv 63'te dönen denge")
s=s[:i]+'''### Artı sınırı +9 olunca ne değişti

{{ARTI9}}

> İlk sayı sınır +10'ken, ikincisi +9'ken. Aynı karakterler, aynı tohumlar; iki taraf da en iyi eşsiz donanımda ve en yüksek artıda. Kutu başına 84–168 düello, ±8–11 puan.

'''+Y('uzun')+'\n\n'+s[i:]
d("- **Normal +10, eşsiz +5'i yakalayamıyor:** baştan ayağa Nadir +10 ve takı +3 giyen,","- **Normal +9, eşsiz +5'i yakalayamıyor:** baştan ayağa Nadir +9 ve takı +3 giyen,")
i=s.index("Çift Çapulcu Dişi'nin kaçınması +5'te %31, +10'da %59'dur (Sıyrılma dahil)."); d("+5'te %31, +10'da %59'dur (Sıyrılma dahil).","+5'te %31, +9'da %53'tür (Sıyrılma dahil).")
i=s.index("- **İsabet beklenenden bol.**"); j=s.index('\n',i); s=s[:i]+Y('isabet')+s[j:]
d("<<kc2('nisanci','çift Çapulcu Dişi',56)>>'a çıkarıyor","<<kc2('nisanci','çift Çapulcu Dişi',56)>> aralığına çıkarıyor")
open('a.md','w').write(s)
s=open('b.md').read()
i=s.index("- **Yükseltme anlamlı.**"); j=s.index('\n',i); s=s[:i]+Y('yukselt')+s[j:]
i=s.index("- **End (60–65):** zırh öne geçiyor."); j=s.index('\n',i); s=s[:i]+Y('end')+s[j:]
open('b.md','w').write(s)
for f in('a.md','b.md'):
    for m in re.finditer(r'(?m)^.*\+10.*$',open(f).read()): print(f,m[0][:220])
