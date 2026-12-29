# yaz_omuz.py : Omuz Darbesi denemesinin belgesi (sayılar ham kayıtlardan)
import sys,glob,os; sys.path.insert(0,'/tmp/claude-0/s/333146627877/scratchpad/oynanis/oneri')
import json
from sinif_on import *
f1=lambda x:('%.1f'%x).replace('.',',')
A=[(20,25),(25,30),(30,37),(37,46)]
def kol(k): return [r for r in oku2(k) if r['y']=='sur']
def ort(R,a,b): return sum(yen([r],a,b) for r in R)/len(R)
def boss(k):
    b=[0,0]
    for f in glob.glob(f'/dev/shm/k/oy_gs/k/{k}/sur-*.gun.jsonl'):
        for i,l in enumerate(open(f)):
            if i>=8: break
            s=json.loads(l)['s']
            for q in('gunluk-boss','sinir-boss'):
                if q in s: b[0]+=s[q][0]; b[1]+=s[q][2]
    return b[1]/b[0]
K=[('iki','Yeteneksiz (bugünkü oyun)'),('o15','× 1,5'),('o18','**× 1,8 (seçilen)**'),('o20','× 2,0'),('o22','× 2,2')]
R={k:kol(k) for k,_ in K}
sat='\n'.join(f"| {ad} | {len(R[k])} | {' | '.join(f1(ort(R[k],a,b)) for a,b in A)} | **{f1(ort(R[k],20,46))}** | {round(med([ilk(r,45,'dk') for r in R[k]]))} dk |" for k,ad in K)
S0,S1=kol('son'),kol('omuz'); sa=lambda R_,sv:f1(med([ilk(r,sv,'dk') for r in R_])/60)
AR=[(1,20),(20,30),(30,46),(46,99)]
tam='\n'.join(f"| Yenilgi, Sv {a}–{min(b-1,65)} | {f1(ort(S0,a,b))} | {f1(ort(S1,a,b))} |" for a,b in AR)+f"\n| Yenilgi, Sv 20–65 | **{f1(ort(S0,20,99))}** | **{f1(ort(S1,20,99))}** |\n"+'\n'.join(f"| Sv {sv}’e varış | {sa(S0,sv)} saat | {sa(S1,sv)} saat |" for sv in(30,45,65))
md=f"""## Sur Bekçisi’nin yeni saldırısı: Omuz Darbesi

> 29 Aralık 2026, kullanıcı isteği. Yetenek düzenleme kayıtlarında; oyuna öteki yetenek düzenlemeleriyle birlikte işlenecek.

**Yetenek:** Siper ağacında 30 puanla açılır. Tek düşmana saldırının 1,8 katı hasar, bekleme 3 tur. **Yalnız canavarlara** ve hikâyenin yönettiği rakiplere (Destan askerleri) işler, gerçek oyuncuya kullanılamaz. Bütün puanını Siper ağacına veren karakterde Sv 24’te açılıyor.

### Güç nasıl seçildi

Yalnız Sur Bekçisi oynatıldı, en az Sv 45’e kadar. Sayılar karakter başına ortalama yenilgidir.

| Güç | Karakter | Sv 20–24 | Sv 25–29 | Sv 30–36 | Sv 37–45 | Sv 20–45 | Sv 45’e varış (ortanca) |
|---|---|---|---|---|---|---|---|
{sat}

Kullanıcı “çok güçlü olmasın, PvE başarısını biraz artırsın” dedi; bu yüzden belirgin fark veren en düşük değer, 1,8 seçildi.

### Sv 1’den 65’e

Dört karakter, aynı başlangıçlarla:

|  | Yeteneksiz | Omuz Darbesi ile |
|---|---|---|
{tam}

- Boss dövüşü {round(boss('iki'))} tur yerine {round(boss('o18'))} tur sürüyor (Sv 1’den yaklaşık Sv 51’e kadar).
- **Kazancın hepsi Sv 30–45 arasında.** Sv 20–29’da fark yok (4,8 ve 5,8; şans payı içinde). Sur Bekçisi hâlâ en çok yenilen uzmanlık.
- **Oyuncuya vurmadığı iki yoldan denetlendi.** Elle seçim denendi: rakip gerçek oyuncuyken oyun yeteneği geri çeviriyor (“hedef yok”), canavarda ve hikâye rakibinde kabul ediyor. Üç günlük oynanışta yeteneğin sınıfı olan 4.430 hedefinin hepsi oyunun yönettiği rakipti, gerçek oyuncu sıfır. Şifacı’nın altı canavara özel saldırısı da elle seçimde aynı sonucu verdi.
- Meydan galibiyeti değişmedi (%69 ve %70). 1’e 1 ve 4’e 4 denge ölçümü yeniden yapılmadı.
- Oyunun otomatik düzeni yeteneği yuvaya koyuyor. Sv 46’dan sonra Taş Duruş’un yerini alabiliyor. Oyuncuya karşı savaşta o yuva boşa gider; öteki canavara özel yeteneklerde de böyledir.
- Dört ya da sekiz karakterlik ölçümdür; bir iki yenilgilik farklar şans olabilir. Öteki yedi uzmanlık yeniden oynatılmadı, bu yetenek onları etkilemez.
"""
import statistics as st
def gl(p): return [json.loads(l) for l in open(p)]
T=[('yaran','Zırh Yaran'),('agu','Ağu Ustası'),('alaz','Alazcı'),('otaci','Otacı')]; g=[]
for y,a in T:
    D=gl(f'/dev/shm/k/oy_gs/k/tek/{y}-1.gun.jsonl'); assert {x['sefer'] for x in D[:-1]}=={100}; m=[x['dk'] for x in D[1:]]; g.append(f'| {a} | {round(D[0]["dk"])} dk | {round(st.median(m))} dk ({round(min(m))}–{round(max(m))}) | {len(D)} |')
E={}
for f in glob.glob('/dev/shm/k/oy_gs/k/son/*.gun.jsonl'):
    for x in gl(f): E.setdefault(x['gun'],[]).append(x['enerji'])
b=lambda n:f'{round(st.median(E[n])):,}'.replace(',','.')
md+='''
## Günlük enerji kaç saat oynatıyor

Kullanıcı sordu: Sv 65’e yaklaşık 10 saatte geliniyor, günlük enerji aralıksız kaç saate yetiyor? Yanıt: **oyuncuyu enerji değil, günde 100 sefer hakkı durduruyor.** Sv 65, 19–20 güne yayılan toplam süredir.

Dört karakter her gün hiç ara vermeden oynatıldı (bu ölçümde Omuz Darbesi yoktu). Hepsi, Sv 65’e vardığı son gün dışında, her gün 100 sefer hakkını bitirdi:

| Uzmanlık | İlk gün | Sonraki günler (ortanca, en az–en çok) | Gün |
|---|---|---|---|
{gun}

- Geçilmiş kolay bölümler “seri” ile dövüşmeden bitiriliyor; sonraki günler bu yüzden kısa. Hepsi tek tek oynansa kaba hesapla 1–1,5 saat sürer, denenmedi.
- Her seviye atlama 120 enerji verir. Gün sonunda biriken enerji (32 karakterin ortancası): 1. gün {e1}, 7. gün {e7}, 14. gün {e14}, 19. gün {e19}.
- Olağan bölüm 6 enerji ister, enerji günde 420 dolar. Değerler değiştirilmedi.
'''.replace('{gun}','\n'.join(g)).replace('{e1}',b(1)).replace('{e7}',b(7)).replace('{e14}',b(14)).replace('{e19}',b(19))
if '--belge' in sys.argv:
    p='/tmp/claude-0/s/333146627877/scratchpad/devir/belge/11_OYNANIS.md'; s=open(p,encoding='utf-8').read(); a,b='<!--omuz-bas-->','<!--omuz-son-->'
    if a in s: s=s[:s.index(a)]+s[s.index(b)+len(b)+2:]
    i=s.index('<!--sonhal-bas-->'); s=s[:i]+a+'\n'+md+b+'\n\n'+s[i:]; open(p,'w',encoding='utf-8').write(s)
    open('/tmp/claude-0/s/333146627877/scratchpad/omuz/omuz_darbesi.md','w',encoding='utf-8').write(md)
print(md)
