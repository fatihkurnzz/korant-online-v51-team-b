# 1den65e_oneriler.md üretir. Bütün sayılar ham dosyalardan; yalnız açıklama cümleleri elle.
from sinif_on import *
import re,json
H='/tmp/claude-0/s/333146627877/scratchpad/oynanis/oneri/'
EN=__import__('bak2').AD   # İngilizce ad -> kimlik
TRAD={e['kimlik']:e['ad'] for e in json.load(open('/tmp/claude-0/s/333146627877/scratchpad/devir/paket/KORANT_ASTRA_DEVIR/veri/esyalar.json'))}
AD=dict(sur='Sur Bekçisi',yaran='Zırh Yaran',agu='Ağu Ustası',nisanci='Keskin Nişancı',otaci='Otacı',bozan='Büyübozan',alaz='Alazcı',boran='Boran Bilgesi')
SIN=dict(sur='Savaşçı',yaran='Savaşçı',agu='Suikastçı',nisanci='Suikastçı',otaci='Şifacı',bozan='Şifacı',alaz='Büyücü',boran='Büyücü')
bulunmayan=set()
def tr(s):
    m=re.match(r'(.*?)( \+\d+)?$',s); k=EN.get(m[1]); a=TRAD.get(k) if k else None
    if not a: bulunmayan.add(s); return s
    return a+(m[2] or '')
T=oku('setli'); A=oku2('uclu'); N=oku2('n0'); N10=oku2('n10'); BK=oku2('bosk'); D2=oku2('dag2'); SK=oku2('surk'); S0=oku2('surk0')
g=lambda Q,y:sorted([r for r in Q if y in(r['y'],'hepsi')],key=lambda r:int(r['t']))
v=lambda x,b='.1f':f(x,b)
def yz(x): return '-' if x is None else ('%0' if round(x)==0 else ('+' if x>0 else '−')+f'%{abs(x):.0f}')
def tb(bas,sat): return '\n'.join(['| '+' | '.join(bas)+' |','|'+'---|'*len(bas)]+['| '+' | '.join(map(str,s))+' |' for s in sat])
def can(R,a):
    q=[next((x for x in r['sefer'] if x[2]==a),None) for r in R]; w=[float(x[7]) if x[5]!='0' else 0 for x in q if x]; return f"%{st.mean(w):.0f}"
dkk=lambda R,k:v(med([ilk(r,k,'dk') for r in R]),'.0f')
t15=lambda R:(v(med([ilk(r,tamam(r,15,0)[1],'dk') for r in R]),'.0f'),v(med([tamam(r,15,0)[1] for r in R]),'.0f'))
EK=lambda n:'’'+{0:'a',1:'e',2:'ye',3:'e',4:'e',5:'e',6:'ya',7:'ye',8:'e',9:'a'}[int(n)%10]
def yer(R):
    c=collections.Counter(x[2] for r in R for x in r['sefer'] if x[5]=='0' and int(x[1])>=20); L=[a for a,_ in c.most_common(3)]; return ', '.join(L) if L else 'yok'
def elde(R,k):
    c=collections.Counter(tr(re.sub(r' \+\d+$','',ilk(r,k,'esya')['wr'][0])) for r in R); return ', '.join(a+(f' ({n})' if n>1 else '') for a,n in c.most_common())
def s45t(y,R):
    if y=='sur': return 'takamaz (kalkanlı)'
    b=s45(R); return f"{b['tak']}/4"+(f", Sv {b['bit']:.0f}{EK(round(b['bit']))} kadar" if b['tak'] else ', elindeki daha iyi')
def kart(y):
    C,R=g(T,y),g(A,y)
    s=[['45 silahını takan',s45t(y,C),s45t(y,R)],
       ['15 setinin son parçası','%s. dakika, Sv %s'%t15(C),'%s. dakika, Sv %s'%t15(R)],
       ['Yenilgi, Sv 1–19',v(yen(C,0,20)),v(yen(R,0,20))],['Kurtadam’ı ilk denemede yenen',ilk1(C,'1-25'),ilk1(R,'1-25')],
       ['Kurtadam’da kalan can',can(C,'1-25'),can(R,'1-25')],
       ['Yenilgi, Sv 20–65',v(yen(C,20,99)),v(yen(R,20,99))],['En çok yenildiği yer, Sv 20+',yer(C),yer(R)],
       ['Sv 20 / 40 / 65’e varış, dakika',' / '.join(dkk(C,k) for k in(20,40,65)),' / '.join(dkk(R,k) for k in(20,40,65))],
       ['Sv 30’da eldeki silah',elde(C,30),elde(R,30)],['Sv 40’ta eldeki silah',elde(C,40),elde(R,40)],['Sv 50’de eldeki silah',elde(C,50),elde(R,50)]]
    gu='Güç farkı: '+', '.join(f"Sv {k} {yz(G(R,C,k))}" for k in(10,15,20,30,40,50,65))+'.'
    return tb(['','Bugün','Üç öneriyle'],s)+'\n\n'+gu
def ozet():
    sat=[]
    for y in Y:
        C,R=g(T,y),g(A,y); a,b=s45(C),s45(R)
        sat.append([AD[y],'takamaz' if y=='sur' else f"{a['tak']} → {b['tak']}",f"{v(yen(C,0,20))} → {v(yen(R,0,20))}",f"{v(yen(C,20,99))} → {v(yen(R,20,99))}",f"{ilk1(C,'1-25')} → {ilk1(R,'1-25')}",yz(G(R,C,10)),yz(G(R,C,40)),f"{dkk(C,65)} → {dkk(R,65)}"])
    return tb(['Uzmanlık','45 silahını takan (4 karakterde)','Yenilgi, Sv 1–19','Yenilgi, Sv 20–65','Kurtadam ilk deneme','Güç, Sv 10','Güç, Sv 40','Sv 65, dakika'],sat)
def silahk():
    sat=[]
    for ad,Q in(('Bugün',T),('10 kat az düşerse',N10),('100 kat az, üç öneri birlikte',A),('Hiç düşmezse',N)):
        b=s45(Q); hv=[ [x[3].split('~')[-1].split('/') for x in r['olay'] if x[2]=='elde'][-1] for r in Q] if Q is not T else None
        sat.append([ad,f"{b['tak']}/28",'%'+v(b['kaz']) if b['kaz']>=0 else '−%'+v(-b['kaz']),f"Sv {b['bit']:.0f}",v(yen(g(Q,'sur'),20,99)),v(yen([r for r in Q if r['y']!='sur'],20,99)),f"{sum(tur(ilk(r,45,'esya')['wr'])=='17' for r in Q)}/{len(Q)}"])
    return tb(['17 silah','45 silahını takan','Geldiği an kazancı (ortanca)','Ne zamana kadar elde','Sur Bekçisi yenilgisi, Sv 20–65','Öteki 7 uzmanlık, ortalama','Sv 45’te hâlâ 17’den birini kullanan'],sat)
def eski(): pass
if __name__=='__main__' and '--ham' in sys.argv:
    Z=oku('setsiz')
    print(silahk()); print(); print(ozet())
    for y in Y+[]: print('\n###',AD[y]); print(kart(y))
    print('ADI BULUNMAYAN',bulunmayan)
    for ad,Q in(('temel',T),('bosk',BK),('uclu',A),('dag2',D2)): print(boss(Q,ad)); print(dag(Q,Z,ad))
    print('bosk y',{y:v(yen(g(BK,y),0,20)) for y in Y})
PA=[('j:%s:0','takı'),('boots','Çizme'),('helm','Miğfer'),('gloves','Eldiven'),('legs','Dizlik'),('chest','Göğüslük'),('w:','Silah (ve kalkan)')]
def parca(R,s):
    d=collections.defaultdict(list)
    for r in R:
        say=collections.Counter()
        for x in r['set']:
            if x[2]=='AL' and x[3]==str(s):
                k=x[4]
                if k.startswith('a:'): ad=dict(boots='Çizme',helm='Miğfer',gloves='Eldiven',legs='Dizlik',chest='Göğüslük')[k.split(':')[-1]]
                elif k.startswith('w:'): ad='Silah'
                else:
                    e=x[5]; t='Yüzük' if re.search('Ring',e) and 'Earring' not in e else 'Küpe' if 'Earring' in e else 'Kemer' if 'Belt' in e else 'Kolye'
                    say[t]+=1; ad=(f'{say[t]}. '+t.lower()) if t in('Yüzük','Küpe') else t
                d[ad].append(int(x[1]))
    return d
def parcat():
    sat=[]
    a,b=parca(T,15),parca(A,15)
    for k in ('1. yüzük','2. yüzük','Kemer','1. küpe','2. küpe','Kolye','Çizme','Eldiven','Miğfer','Dizlik','Silah','Göğüslük'): sat.append([k,f'Sv {med(a[k]):.0f}',f'Sv {med(b[k]):.0f}'])
    return tb(['15 setinin parçası','Bugün','Yayılmış hâli'],sat)
YORUM=dict(
sur='**Tek kaybeden.** İlk bölgede sorunsuz, ama Sv 30–47 arasında dört karakterin üçü bugün o 17 silahtan birini kullanıyor. Onlar nadirleşince yenilgisi iki katına çıkıyor; 17 silahın azaldığı dört denemenin hepsinde ortalama yenilgi 12’nin üstüne çıktı. Ona kalkanlı bir 45 silahı vermek de denendi (senin “öteki setlerde iki el” kararının dışında, yalnız ölçmek için): takıyor ve Sv 47’ye kadar kullanıyor, ama yenilgi azalmıyor (kalkanlı silahla 15,0, onsuz 12,8).',
yaran='**En çok kazananlardan.** 45 silahı bugün geldiğinde elindekinden zayıf, üç öneriyle dördü de takıyor. İlk bölge ona hâlâ kolay, hiç yenilmiyor.',
agu='45 silahı zaten işine yarıyordu, şimdi dördü de takıyor. Kaptanları yenilmeden geçiyor, ama Kurtadam artık canının çoğunu alıyor.',
nisanci='Üç karakter 45 yayını takıyor, ama Sv 40’lık Çelik Yay kısa sürede yerini alıyor. İlk bölge artık onu gerçekten zorluyor; takıldığı yer Hobgoblin (1-15).',
otaci='45 silahını takan 2’den 0’a indi. Bu fark şans olabilir: silahlar tek başına nadirleştiğinde 1–2 karakter takmıştı. Karakterlerin çoğu 25 setinin Hacı Asası’nda ya da 15 setinin Dikenli Gürz’ünde kalıyor. Sv 65’teki güç düşüşü de aynı şekilde kesin değil. İlk bölgede en çok Kapkaççı’da (1-10) yeniliyor.',
bozan='45 silahını en uzun kullanan, Sv 55’e kadar. **İlk bölgede en çok zorlanan da o:** Kurtadam’ı dört karakterden yalnız biri ilk denemede yendi.',
alaz='Hiç yenilmiyor, ne bugün ne üç öneriyle. Vaha Asası Sv 40’ta takılıyor, Sv 47’de yerini İksir Rün Asası alıyor. İlk bölge ona hâlâ çok kolay.',
boran='**En çok kazananlardan.** Dördü de Vaha Asası’nı takıyor. Kurtadam ona hâlâ kolay.')
def rapor():
    Y1=lambda Q:v(yen(Q,0,20)); q=lambda Q:ilk1(Q,'1-25')
    dagil=tb(['','Bugün','Yalnız set yayılırsa'],[['Setin bittiği an','%s. dakika, Sv %s'%t15(T),'%s. dakika, Sv %s'%t15(D2)],['Yenilgi, Sv 1–19',Y1(T),Y1(D2)],['Sv 20’ye varış, dakika',dkk(T,20),dkk(D2,20)],['Güç farkı, Sv 10','',yz(G(D2,T,10))],['Güç farkı, Sv 20','',yz(G(D2,T,20))]])
    bosst=tb(['','Bugün','Kaptan ×2,5, Kurtadam ×1,75, set aynı','Kaptan ×2,25, Kurtadam ×1,5, set yayılmış'],[['Kapkaççı (1-10) ilk deneme']+[ilk1(Q,'1-10') for Q in(T,BK,A)],['Hobgoblin (1-15) ilk deneme']+[ilk1(Q,'1-15') for Q in(T,BK,A)],['İskelet Er Başı (1-20) ilk deneme']+[ilk1(Q,'1-20') for Q in(T,BK,A)],['Kurtadam (1-25) ilk deneme']+[q(Q) for Q in(T,BK,A)],['Yenilgi, Sv 1–19, karakter başına']+[Y1(Q) for Q in(T,BK,A)],['Sv 20’ye varış, dakika']+[dkk(Q,20) for Q in(T,BK,A)]])
    s=f'''# Üç önerinin denemesi: sınıf sınıf sonuçlar

> Yalnız test kopyasında denendi, oyunda hiçbir şey değişmedi. Oranları ve çarpanları ben seçtim, karar senin.

## Kısaca

- **17 güçlü silah nadirleşince 45 silahı takılıyor, ama kazancı küçük.** Takan karakter sayısı 28’de 6’dan 21’e çıkıyor. Silah geldiği an ortalama yalnız %1,5 güç katıyor ve Sv 46–47’de bırakılıyor.
- **Bunun bedeli var.** Karakterler Sv 40–45’te %4–5 daha zayıf, Sur Bekçisi’nin yenilgisi de iki katına çıkıyor.
- **15 setini yaymak bugünkü bosslarla sorunsuz.** Set 13. dakika yerine 26–28. dakikada bitiyor. Oyuncu Sv 10’da %20 daha zayıf, Sv 20’de fark kapanmış oluyor.
- **Boss güçlendirmesi yalnız üç uzmanlığı zorluyor:** Keskin Nişancı, Otacı ve Büyübozan. Öteki beşi ilk bölgede hâlâ hiç yenilmiyor.
- Sv 65’e varış süresi değişmiyor: {dkk(T,65)} dakika yerine {dkk(A,65)} dakika.

## Ne denendi

8 uzmanlık, her birinden 4 karakter, 1’den 65’e. “Bugün” ile “üç öneriyle” aynı 32 karakterin iki koşusu. Evcil hayvan yok, Örs düşük riskli kullanılıyor. Birlikte denenen ayar:

- 17 silah bugünkünün yüzde biri kadar düşüyor.
- 15 seti Sv 10 yerine Sv 16’da tamamlanıyor.
- İlk bölgenin dört kaptanı 2,25 kat, Kurtadam 1,5 kat güçlü (can, saldırı ve büyü).

17 silahın oranını ve boss çarpanlarını bu karakterlerin önceki sonuçlarına bakarak seçtim. Yeni karakterlerle ayrıca doğrulanmadı.

Yenilgi sayıları karakter başına ortalama. “Kurtadam’da kalan can” ilk denemenin sonundaki candır, yenilgi 0 sayılır. Uzmanlık başına yalnız 4 karakter var; Sur Bekçisi’nin yenilgisi, 45 silahını takanlar ve Sv 10 gücü dışındaki küçük farklar şans olabilir.

## Bütün sınıflar tek tabloda

Oklar bugünden üç öneriye.

{ozet()}

'''
    for y in Y: s+=f'## {SIN[y]}: {AD[y]}\n\n{YORUM[y]}\n\n{kart(y)}\n\n'
    s+=f'''## 1. öneri: 17 silah ne kadar nadir olmalı

{silahk()}

- “10 kat az” yetmiyor: Sv 45’te karakterlerin yarıya yakını yine bu silahlardan birini kullanıyor. Bir karakterin karşısına Sv 65’e kadar yine 30 kadarı çıkıyor (düşme, ödül, karaborsa ve Pazar birlikte). 100 kat azda bu sayı 3’e iniyor.
- “Hiç düşmezse” ile “100 kat az” birbirine yakın. 100 kat azda silahlar oyunda kalıyor ve gerçekten nadir oluyor.
- 45 silahı Sv 46–47’de bırakılıyor, çünkü Sv 47’de Partizan Mızrak ve İksir Rün Asası gibi silahlar geliyor. Bu seviye sırasına uygun.

## 2. öneri: 15 setinin yayılması

{parcat()}

{dagil}

25 seti yine Sv 25’te tamamlanıyor. Yalnız zırhın son iki parçasını Sv 12’ye kaydırmak da denendi, etkisi küçük kaldı: set 17. dakikada bitti.

## 3. öneri: ilk bölge bossları

{bosst}

Set aynı kalıp hepsi 2 kat güçlenince Kurtadam’ı 16 karakterden yalnız 7’si ilk denemede yendi, 2,5 katta 3’ü. Sertlik kaptanlarda değil Kurtadam’da hissedildiği için iki ayrı çarpan kullandım.

**Set yayılınca aynı boss daha sert geliyor.** Kaptan ×2,5 ve Kurtadam ×1,75 yayılmış setle de denendi: yenilgi 0,7 yerine 1,6 oldu, Kurtadam’ı ilk denemede 23 yerine 18 karakter yendi. Bu yüzden birlikte denemede çarpanları düşürdüm.

## Benim önerim

- **15 setini yay.** Yan etkisi görünmedi, set uzun sürede tamamlanıyor.
- **17 silahı 100 kat nadir yap,** ama Sur Bekçisi’nin Sv 30–47 arası da düzeltilirse. Kalkanlı 45 silahı tek başına yetmedi, buna henüz bir çözüm bulmadım.
- **Boss güçlendirmesi isteğe bağlı.** İlk bölgeyi biraz ciddileştiriyor, ama yükü en çok Şifacı çekiyor.

Yalnız 1 ve 2’nin birlikte olduğu bir koşu yapılmadı. Bu öneri ayrı koşulardan çıkarıldı: Sv 1–19 için yalnız setin yayıldığı koşu, Sv 20 sonrası için silah koşuları.
'''
    open(H+'1den65e_oneriler.md','w').write(s); assert not bulunmayan,bulunmayan
if __name__=='__main__' and '--ham' not in sys.argv: rapor(); print(open(H+'1den65e_oneriler.md').read()[:200])
