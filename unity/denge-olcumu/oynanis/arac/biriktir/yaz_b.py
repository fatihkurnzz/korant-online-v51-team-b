# 1den65e_biriktir.md: sayılar ham dosyadan, yorum cümleleri elle
import sys; sys.path.insert(0,'/tmp/claude-0/s/333146627877/scratchpad/oynanis/biriktir')
from rapor_b import *
import math
BL=json.load(open(V+'bolumler.json')); BL=BL if isinstance(BL,list) else next(v for v in BL.values() if isinstance(v,list)); BA={b['id']:(b['ad'],b['lvl']) for b in BL}
A,H,F=oku('birik'),oku('hic'),oku('serbest'); assert (len(A),len(H),len(F))==(32,16,16)
A2=[r for r in A if r['t'] in '12']; g=lambda Q,y:[r for r in Q if y in(r['y'],'hepsi')]
for r in A+H:  # kurallar
    d=[x for x in r['gun'] if x['sv']<50][-1]; assert not orsay(d) and sum(v[0] for v in d['orsG'].values())<=1 and max(orsay(r['gun'][-1]),default=0)<=7
for r in A+H:  # Sv 50'den önce alışveriş yok
    x=[q for q in r['gun'] if q['sv']<50][-1]; assert x['oh'][1]==x['oh'][2]==x['kozAl']==x['oh'][5]==0
y7=[r for r in H if any(v[1]>=6 for v in r['gun'][-1]['esya'].values())]; assert len(y7)==6 and all(not yen(r,50,66) for r in H) and all(r['gun'][-1]['sinir']=='bitti' for r in H)
en=lambda g:med([r['gun'][g-1]['enerji'] for r in A if len(r['gun'])>=g])
assert all(not orsay(r['gun'][-1]) for r in H) and all(max(orsay(r['gun'][-1]))<=7 for r in A+F)
yz=lambda a,b:round(100*(math.exp((a-b)/2)-1)); gm=lambda R,k:mn([sv(r,k)['guc'] for r in R]); im=lambda v:('+' if v>0 else '−' if v<0 else '')+f'%{abs(v)}'
def md(R):
    v=[d['s'].get('meydan',[0,0]) for r in R for d in r['gun'] if 50<=d['sv0']<65]; return round(100*sum(x[1] for x in v)/sum(x[0] for x in v))
def yb(R): q=[x for r in R for x in r['sefer'] if x[2][0]=='Y' and x[5]!='0']; return mn([float(x[7]) for x in q]),mn([float(x[8]) for x in q])
def yer(R,n=3):
    c=collections.defaultdict(list)
    for r in R:
        for x in r['sefer']:
            if x[5]=='0' and x[2][0] not in 'CY': c[x[2]].append(int(x[1]))
    L=sorted(c.items(),key=lambda k:-len(k[1]))[:n]
    return [(f"{BA[k][0]} ({k}, Sv {BA[k][1]})",len(v)) for k,v in L]
def b100(R): q=[next(d for d in r['gun'] if d['sinir']=='bitti' or d['sinir'][0] in 'CY') for r in R]; return [d['gun'] for d in q],[d['sv'] for d in q]
ar=lambda l:f"{min(l)}" if min(l)==max(l) else f"{min(l)}–{max(l)}"
top6=lambda R,h:(sum(orsay(r['gun'][-1]).get(h,[0,0])[1] for r in R),sum(orsay(r['gun'][-1]).get(h,[0,0])[0] for r in R))
def ozett():
    s=[]
    for y in Y+['hepsi']:
        R=g(A,y); G_,S_=b100(R); w=lambda k,a:med([sv(r,k)[a] for r in R])
        s.append([AD.get(y,'Hepsi'),ar(G_)+'. gün, Sv '+ar(S_),f"{w(50,'gun'):.0f}. gün",ar([sv(r,65)['gun'] for r in R])+'. gün',f(w(65,'dk')/60),f(mn([yen(r,1,50) for r in R])),f(mn([yen(r,50,66) for r in R]),'.0f'),f(w(49,'akce')/1e6),f(w(65,'akce')/1e6)])
    return tb(['Uzmanlık','100 bölümün bittiği an','Sv 50','Sv 65','Sv 65’e oynanan saat','Yenilgi, Sv 1–49','Yenilgi, Sv 50–65','Para Sv 49 (milyon)','Para Sv 65 (milyon)'],s)
def karst():
    s=[]
    for y in Y+['hepsi']:
        R,Q,Z=g(A2,y),g(H,y),g(F,y); a,b=yb(R),yb(Q)
        s.append([AD.get(y,'Hepsi'),im(yz(gm(R,65),gm(Q,65))),im(yz(gm(Z,65),gm(Q,65))),f"{b[1]:.0f} → {a[1]:.0f}",f"%{b[0]:.0f} → %{a[0]:.0f}",f"%{md(Q)} → %{md(R)}",f"{f(mn([sv(r,65)['gun'] for r in Q]))} → {f(mn([sv(r,65)['gun'] for r in R]))}"])
    return tb(['Uzmanlık','Güç: 50’den sonra yükselten','Güç: baştan yükselten','Yaman bossu, tur','Yaman bossunda kalan can','Meydan kazanma, Sv 50–64','Sv 65 günü'],s)
def orst():
    s=[]
    for y in Y+['hepsi']:
        R=g(A,y); D=[son65(r) for r in R]; o=lambda h:mn([orsay(d).get(h,[0,0])[0] for d in D]); w=lambda h:mn([orsay(d).get(h,[0,0])[1] for d in D])
        s.append([AD.get(y,'Hepsi'),f(mn([top(orsay(d)) for d in D]),'.0f'),*(f"{f(o(h))} / {f(w(h))}" if o(h) else '-' for h in(5,6,7)),f(mn([d['kay'][0] for d in D])),f(mn([d['kay'][1] for d in D])),f(mn([d['oh'][0] for d in D])/1000,'.0f')])
    return tb(['Uzmanlık','Toplam basış','+4 → +5 (deneme / tutan)','+5 → +6','+6 → +7','Yanan takılı eşya','Yanan yedek','Harç (bin akçe)'],s)
def kart_(y):
    R=g(A,y); Q=g(H,y); D=[son65(r) for r in R]; L=yer(R)
    s=[['Sv 65’e varış',ar([sv(r,65)['gun'] for r in R])+f". gün, {f(med([sv(r,65)['dk'] for r in R])/60)} saat oyun"],
       ['100 bölümü bitirdiği an',ar(b100(R)[0])+'. gün, Sv '+ar(b100(R)[1])],
       ['Yenilgi, Sv 1–49 (karakter başına)',f(mn([yen(r,1,50) for r in R]))],
       ['En çok yenildiği boss (4 karakterde toplam)',', '.join(f'{a}: {n}' for a,n in L) or 'yok'],
       ['Silah, Sv 49',esya(R,49,'wr')+(' · sol el: '+esya(R,49,'wl') if esya(R,49,'wl')!='boş' else '')],
       ['Silah, Sv 65',esya(R,65,'wr')+(' · sol el: '+esya(R,65,'wl') if esya(R,65,'wl')!='boş' else '')],
       ['Zırhın ortalama artısı, Sv 49 → Sv 65',f"+{f(arti(R,49,'z'))} → +{f(arti(R,65,'z'))}"],
       ['Güç artışı, Sv 49 → Sv 65',im(yz(gm(R,65),gm(R,49)))],
       ['Yükseltme: basış, yanan eşya',f"{f(mn([top(orsay(d)) for d in D]),'.0f')} basış, {f(mn([d['kay'][0]+d['kay'][1] for d in D]))} eşya yandı ({f(mn([d['kay'][0] for d in D]))} takılı)"],
       ['Para, Sv 49 → Sv 65',f"{f(med([sv(r,49)['akce'] for r in R])/1e6)} → {f(med([sv(r,65)['akce'] for r in R])/1e6)} milyon"],
       ['Çetin ve Yaman',f"{kad(R,'C').split(',')[0]} ve {kad(R,'Y').split(',')[0]} karakter bitirdi, yenilgisiz"]]
    return tb(['Konu','Sonuç'],s)
G_,HH=gelir(A); GA=dict(seri='Seri savaş (geçilmiş bölümleri tekrar)')
AN=[('Seri savaş (geçilmiş bölümleri tekrar)',['seri','tekrar']),('Boss savaşları',['gunluk-boss','sinir-boss']),('Bölümleri ilk kez geçmek',['sinir-mob','sinir-gate']),('Mühür',['muhur']),('Keşif',['kesif.claim']),('Maden (taş satışı)',['mine.trade']),('Eşya satışı',['item.sell']),('Avcı Seferi',['avci','avci.pick']),('Posta',['mail.claim']),('Ocak zindanı',['ocak'])]
gt=sum(G_.values()); gelirt=tb(['Kaynak','65 olunan günün sonuna kadar (bin akçe)','Pay'],[[a,f(sum(G_[k] for k in K_)/1000,'.0f'),f"%{100*sum(G_[k] for k in K_)/gt:.0f}"] for a,K_ in AN]+[['Kalanlar',f((gt-sum(G_[k] for _,K_ in AN for k in K_))/1000,'.0f'),f"%{100*(gt-sum(G_[k] for _,K_ in AN for k in K_))/gt:.0f}"],['**Toplam**',f(gt/1000,'.0f'),'']])
dx=[sum(v[2] for v in son65(r)['df'].values()) for r in A]; kx=mn([son65(r)['df']['kesif.claim'][2]/d for r,d in zip(A,dx)])
def ks(q,h): return tuple(sum(r['gun'][-1][q].get(str(h),[0,0])[i] for r in A+F) for i in(1,0))
k6,k7=ks('ors',6),ks('ors',7); kz=sum(v[0] for r in A for v in r['gun'][-1]['orsK'].values()); kza=sum(r['gun'][-1]['kozAl'] for r in A); kzo=mn([son65(r)['ohKoz'] for r in A])/1000; pza=pz=lambda R:mn([son65(r)['oh'][1] for r in R])/1000
sri=sum(d['s'].get('seri',[0,0])[0]-d['s'].get('seri',[0,0])[1] for r in A for d in r['gun']); tum=[int(x[1]) for r in A for x in r['sefer'] if x[5]=='0']; ene=mn([d['enerji'] for r in A for d in r['gun'][3:18]]); assert all(d['sefer']==100 for r in A for d in r['gun'][:-1]) and max(tum)<=38
def z45(Q):
    n=0
    for r in Q:
        t={}
        for x in r['set']:
            if x[3]=='45' and x[4].startswith('a:'):
                if x[2]=='TAK': t[x[4]]=1
                if x[2]=='CIKAR': t.pop(x[4],None)
        n+=len(t)
    return round(100*n/5/len(Q))
md4=lambda y:md(g(A,y))
hd=[son65(r) for r in A]; harc=mn([d['oh'][0] for d in hd])/1000
bek=[x for r in A for x in r['olay'] if x[2]=='tekbasis']; tk=sum('takılı' in x[3] for x in bek)
YR=dict(
sur='En çok zorlanan uzmanlık. İlk üç günde boss boss takıldı: Mareşal Marven, Trol Kralı ve Dev Golem onu en çok yenen bosslar. Sv 38’den sonra bir daha hiç yenilmedi. **Yükseltmenin en çok işine yaradığı uzmanlık da o:** mızrağı +1’den +6/+7’ye çıkınca Yaman bosslarını belirgin biçimde daha hızlı kesti.',
yaran='Rahat bir yolculuk. 65’e kadar dört karakterde toplam bir yenilgi var, o da son bölümde. 100 bölümü daha ilk gün, Sv 33’te bitirdi. İki eline de mızrak alıyor. Yükseltme gücünü artırdı ama oyunda bir şeyi değiştirmedi: yükseltmeden de aynı günde, yenilmeden bitirdi.',
agu='Rahat. Bütün yenilgileri Sv 28–31 arasında, üçüncü ve dördüncü bölgenin bosslarında. Yükseltme sırasında takılı eşyasını sık yaktı, karakter başına 2,2 parça.',
nisanci='**En hızlı ilerleyen.** 65’e en az oyun süresiyle o vardı. Sv 27–31 arasında birkaç bossa takıldı, sonra hiç yenilmedi. Canı sekiz uzmanlığın en düşüğü, ama bossları en kısa sürede o kesiyor.',
otaci='**En uzun oynayan.** Öldürmesi yavaş olduğu için savaşlar uzun sürüyor, 65’e Keskin Nişancı’nın yaklaşık iki katı oyun süresiyle vardı. En büyük engeli Dev Golem (2-20): dört karakter orada toplam 10 kez yenildi. Sv 34’ten sonra hiç yenilmedi, üstelik savaşları neredeyse tam canla bitiriyor.',
bozan='Otacı’ya benziyor: yavaş ama sağlam. Yenilgileri tek bir bossta toplanmıyor, neredeyse hepsi Sv 27–33 arasında. Takılı eşyasını en çok yakan uzmanlık o, karakter başına 2,8 parça.',
alaz='**Tek bir bölüm savaşı bile kaybetmedi.** 100 bölüm ilk gün, Sv 33’te bitti. 50’den sonra yükseltmek en az ona yaradı. Hiç yükseltmeyen Alazcılar da iyi bir asayı (İksir Rün Asası +5 ve +7) Pazar’dan ya da ganimetten bulmuştu.',
boran=f'Neredeyse yenilmeden geldi. Zayıf yanı Meydan: Sv 50–64 arasında savaşların %{md4('boran')} kadarını kazandı, sekiz uzmanlığın en düşüğü. Yükseltme bu açığı biraz kapattı, tamamen değil.')
e=ozett(); y1=lambda Q:f(mn([yen(r,1,50) for r in Q]))
m=f'''# 1’den 65’e: önce para biriktir, 50’den sonra yükselt

> 29 Aralık 2026. Oyunun bugünkü koduyla, evcil hayvansız. Oyunda hiçbir ayar değiştirilmedi.

## Kısaca

- **8 uzmanlığın hepsi 65’e vardı.** 32 karakterin 32’si Çetin’i ve Yaman’ı da bitirdi.
- **Sv 50’ye kadar yükseltme gerekmiyor.** Karakterler oraya 7. günde, yaklaşık 2 milyon akçe biriktirmiş hâlde varıyor.
- **50’den sonra da zorunlu değil.** Örs’e hiç gitmeyen 16 karakter de aynı günlerde 65 oldu, Çetin’i ve Yaman’ı yenilmeden bitirdi. {len(y7)} tanesi Pazar’dan hazır +7 bir parça almıştı; almayan {16-len(y7)} tanesi de aynı sonuca vardı. Yükselten, yükseltmeyenden ortalama %{yz(gm(A2,65),gm(H,65))} daha güçlü oluyor, savaşları kısalıyor.
- **Para harcanacak yer bulamıyor.** 65 olduğunda elde yaklaşık 6 milyon akçe kalıyor, Örs’e giden {harc:.0f} bin.
- **100 bölüm çok erken bitiyor:** ilk üç günde, Sv 33–41 arasında. Son boss 65. seviye.
- **Zor olan kısım Sv 21–38 arasındaki bosslar.** {len(tum)} yenilginin {sum(v>20 for v in tum)} tanesi orada. En çok zorlanan Sur Bekçisi, Otacı ve Büyübozan. Sv 38’den sonra bölüm ve boss savaşlarında kimse bir daha yenilmedi.

## Nasıl oynandı

Her uzmanlıktan 4 karakter, toplam 32.

- **Sv 50’ye kadar:** yükseltme yok, silah, zırh ve takı alışverişi yok. Yalnız düşen ve görevden gelen eşya kullanıldı. Harcanan tek para iksir ve maden geliştirmesi, karakter başına yaklaşık {(HH['npc.pot']+gelir(A,g50)[1]['mine.upgrade'])/1000:.0f} bin akçe.
- **Tek istisna:** ana görevlerden “Örs’ün Sesi” bir yükseltme denemesi istiyor ve sonraki görevlerin önünü kapatıyor. Bunun için bir kez, %100 şansla basıldı ({len(bek)-tk} karakterde yedek, {tk} karakterde takılı bir eşyaya).
- **Sv 50’den sonra:** yükseltme ancak güce yaradığında yapıldı. +6’ya kadar en az %60 tutma şansı arandı, +7 için %30 yeterli sayıldı. Takılı eşya da basılabildi, yeter ki yanarsa güç kaybı küçük olsun. Pazar’dan eşya ve köz almak serbestti. +7’nin üstü hiç denenmedi.
- **Keşif:** oyunda günlük keşif hakkı diye bir sayı yok, keşif süreyle çalışıyor. Her oyun arasına sığan en uzun keşif başlatıldı: günde 4 keşif, 20 saat.
- Günde 4 kez oyuna giriliyor, günlük 100 bölüm hakkı her gün bitiriliyor.

## Bütün sınıflar tek tabloda

{e}

Süre ve para, karakterlerin orta değeri; yenilgi karakter başına ortalama. Meydan yenilgileri ve ilk iki gündeki otomatik tekrar savaşlarında alınan {sri} yenilgi bu sayılara girmez.

## Yükseltmek gerekli miydi?

Aynı 16 karakter (uzmanlık başına 2) üç ayrı biçimde oynadı: hiç yükseltmeden, 50’den sonra yükselterek ve baştan yükselterek. Güç, hiç yükseltmeyene göre. Oklar hiç yükseltmeyenden 50’den sonra yükseltene.

{karst()}

- **65’e varış değişmiyor.** İlerlemeyi güç değil, günlük 100 bölüm hakkı sınırlıyor. Enerji 65’e kadar yetiyor.
- **Baştan yükseltmek az şey kazandırıyor.** Sv 50’den önceki yenilgi {y1(A2)} yerine {y1(F)}. 65’teki güç, 50’ye kadar bekleyenle hemen hemen aynı.
- **Yükseltmenin asıl karşılığı:** Yaman bosslarının daha kısa sürmesi ve Meydan’da biraz daha çok kazanmak.
- Hiç yükseltmeyenler Pazar’dan hazır eşya alabiliyordu (65’e kadar ortalama {pz(H):.0f} bin akçe). 16 karakterin {len(y7)} tanesi 300 bin akçe civarına hazır +7 bir parça aldı. Bu Pazar’ın satıcıları yapay; gerçek oyuncuların Pazar’ında +7 daha pahalı ya da hiç olmayabilir. Yine de almayan {16-len(y7)} karakter, örneğin +1/+3 silahlı iki Zırh Yaran, her şeyi yenilmeden bitirdi.
- **Büyük olasılıkla nedeni 45 görev seti.** Zırhı +5 geliyor. Koşu bittiğinde bu zırh parçalarının, hiç yükseltmeyenlerde %{z45(H)}’ü, 50’den sonra yükseltenlerde %{z45(A)}’sı hâlâ takılıydı. Asıl değişen silah ve kalkan.

## Örs’te ne oldu?

Karakter başına ortalama, Sv 65’e kadar.

{orst()}

- Tutma oranları kurala yakın (50’den sonra ve baştan yükseltenler birlikte, közsüz): +5 → +6 {k6[1]} denemede {k6[0]} kez tuttu (%{100*k6[0]/k6[1]:.0f}, kuralda %60). +6 → +7 {k7[1]} denemede {k7[0]} kez (%{100*k7[0]/k7[1]:.0f}, kuralda %30; sayı az).
- 50’den sonra yükseltenlerde +7’yi yalnız Savaşçılar denedi. Ötekilerde kayıp riski kazançtan büyük çıktı.
- Köz az kullanıldı: 32 karakter Pazar’dan toplam {kza} köz aldı, karakter başına {kzo:.0f} bin akçe tuttu.

## Para nereden geldi?

{gelirt}

Aynı sürede gider: Örs {harc:.0f} bin, maden geliştirmesi {HH['mine.upgrade']/1000:.0f} bin, Pazar’dan köz {kzo:.0f} bin, Pazar’dan eşya {pz(A):.0f} bin, iksir {HH['npc.pot']/1000:.0f} bin.

Keşfin payı: paranın %{100*G_['kesif.claim']/gt:.0f} kadarı, deneyimin %{f(100*kx)} kadarı.

'''
for y in Y: m+=f"## {SIN[y]}: {AD[y]}\n\n{YR[y]}\n\n{kart_(y)}\n\n"
m+=f'''## Oynarken dikkatimi çekenler

Bunlar yalnız gözlem, oyunda bir şey değiştirmedim.

- **Bölümler seviyeden çok önde bitiyor.** Sv 33’lük bir karakter 65. seviyedeki son bossu yenebiliyor. Ondan sonraki yaklaşık 17 gün aynı bölümleri tekrarlayarak geçiyor.
- **Paranın değeri yok.** 50’ye kadar biriken 2 milyonun çoğu hiç harcanmıyor. Para biriktirmek ya da yükseltmek oyuncu için gerçek bir karar olmuyor.
- **Çetin ve Yaman bu karakterlere kolay geldi.** İkisi 65’ten sonra 2–3 günde bitti. Karakterler bossları ortalama %90’ın üstünde canla kesti.
- **Oyunu enerji değil, günlük 100 bölüm hakkı sınırlıyor.** Gün sonunda elde kalan enerji 7. günde {en(7):.0f}, 14. günde {en(14):.0f}, 19. günde {en(19):.0f} (orta değer). Seviye atladıkça gelen enerji azaldığı için 65’e doğru eriyor.
- **Yükseltmenin riski gerçek, ödülü küçük.** Karakter başına {f(mn([d['kay'][0]+d['kay'][1] for d in hd]),'.0f')} eşya yandı, bunların {f(mn([d['kay'][0] for d in hd]))} tanesi takılıydı.

Bunları değiştirmek istersen bakılacak üç yer: bölümlere seviye şartı, 45 setinin artısı, Çetin ve Yaman’ın gücü. Etkilerini henüz ölçmedim, istersen test kopyasında ölçerim.

## Sınırlar

- Karakterleri yapay oyuncu oynattı. Savaşta iyi yetenek seçiyor; gerçek oyuncu daha çok yenilebilir.
- Uzmanlık başına 4 karakter var, karşılaştırmada 2. Küçük farklar şans olabilir.
- Kule, Baskın, Akın, Sancak ve Anıt oynanmadı. Zorluk yalnız bölümler, bosslar, Meydan, Avcı Seferi, Yarık, Mühür ve Ocak zindanı için söylenebilir.
- Karakterler Yaman bitince durduruldu; 65’ten sonraki uzun dönem ölçülmedi.
'''
assert not bul,bul
open('/tmp/claude-0/s/333146627877/scratchpad/oynanis/biriktir/1den65e_biriktir.md','w').write(m); print(m[:15000])
