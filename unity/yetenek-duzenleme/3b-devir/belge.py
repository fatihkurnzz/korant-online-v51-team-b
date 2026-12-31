import json,csv,struct,glob,os,hashlib
C='/dev/shm/k/3b/paket/'
E={x['kimlik']:x for x in json.load(open('/tmp/claude-0/s/333146627877/scratchpad/devir/paket/KORANT_ASTRA_DEVIR/veri/esyalar.json',encoding='utf-8'))}
S=json.load(open('/dev/shm/k/tmp/esle.json')); SI={'warrior':'Savaşçı','rogue':'Suikastçı','priest':'Şifacı','mage':'Büyücü'}
def oku(f):
    b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; return json.loads(b[20:20+n])
def bilgi(f):
    j=oku(f); a=j['accessors']; t=0; h=set()
    for m in j['meshes']:
        for p in m['primitives']: t+=a[p['indices']]['count']//3; 
        for p in m['primitives']:
            if 'targets' in p: h.add(len(p['targets']))
    return t,'kendi dokusu' if j.get('images') else 'ortak yüzey',h
sat=[]; yay=[]
for d,l in S['sil'].items():
    t,y,h=bilgi(C+f'Silah/{d}.glb')
    if h: yay.append((d,h))
    for k,o in l:
        x=E[k]; sat.append(['Silah/'+d+'.glb',x['ad'],x['kaynakAdi'],x['turAdi'],', '.join(SI[s] for s in x['siniflar']),x['kusanmaSeviyesi'],'','modelini başka eşyayla paylaşır' if len(l)>1 else '',t,y,k])
for d,l in S['zir'].items():
    t,y,_=bilgi(C+f'Zirh/{d}.glb')
    for k,h in l:
        x=E[k]; sat.append(['Zirh/'+d+'.glb',x['ad'],x['kaynakAdi'],x['turAdi'],', '.join(SI[s] for s in x['siniflar']),x['kusanmaSeviyesi'],h or 'iki halk','',t,y,k])
sat.sort(key=lambda r:(r[0][0]=='Z',r[4],r[3],r[5],r[1]))
with open(C+'LISTE.csv','w',encoding='utf-8-sig',newline='') as f:
    w=csv.writer(f,delimiter=';'); w.writerow(['Dosya','Oyundaki adı','Kaynak adı','Tür','Sınıf','Kuşanma seviyesi','Halk','Not','Dosyadaki üçgen','Yüzey','Eşya kimliği']); w.writerows(sat)
def tablo(b,r): return '| '+' | '.join(b)+' |\n|'+'---|'*len(b)+'\n'+'\n'.join('| '+' | '.join(str(v) for v in x)+' |' for x in r)+'\n'
z=[]
for d,l in S['zir'].items():
    x=E[l[0][0]]; ad=x['ad'].rsplit(' ',1)[0]; t,y,_=bilgi(C+f'Zirh/{d}.glb')
    z.append((SI[x['siniflar'][0]],x['kusanmaSeviyesi'],ad,l[0][1] or 'iki halk','`'+d+'.glb`'+(' + `'+d+'_kol.glb`' if os.path.exists(C+f'Zirh/{d}_kol.glb') else ''),y))
z.sort(key=lambda r:(r[0],r[1],r[2],r[3]))
s={}
for r in sat:
    if r[0].startswith('Silah'): s.setdefault(r[0],[]).append(r)
w=sorted(((v[0][4],v[0][3],v[0][5],' / '.join(f'{q[1]}' for q in v),'`'+k[6:]+'`') for k,v in s.items()),key=lambda r:(r[0],r[1],r[2],r[3]))
oku_md=f'''# Korant Online: zırh ve silahların 3B modelleri

Oyunun savaşta gösterdiği modeller. {len(S['sil'])} silah ve kalkan dosyası, {len(S['zir'])} zırh takımı ({len(glob.glob(C+'Zirh/*.glb'))} dosya). Biçim GLB (glTF 2.0), ölçü metre, +Y yukarı, ön yüz +Z.
Hangi dosyanın hangi eşya olduğu aşağıdaki tablolarda ve `LISTE.csv` içinde. Eşya değerleri bu pakette yok, bu paket yalnız görünüş içindir.

## Paketler

| Dosya | İçinde |
|---|---|
| `KORANT_3B_SILAHLAR.zip` | `Silah/`: oyundaki dosyaların aynısı |
| `KORANT_3B_ZIRHLAR.zip` | `Zirh/`: oyundaki model. Yalnız parçaların duruş konumu eklendi ki takım ayakta açılsın. Şekil, renk ve doku aynı |
| `KORANT_3B_ORTAK_YUZEY.zip` | `OrtakYuzey/`: DonatiA ve DonatiB. Kendi dokusu olmayan modellerin metal, deri, kumaş yüzeyi |

## Açınca renkler neden soluk?

Modellerin çoğu ("ortak yüzey" yazanlar) dokuyu dosyada taşımaz. Yüzeyi oyun kaplar. Bu yüzden başka programda düz ve açık renkli görünürler, halk renginde olması gereken yerler beyaz çıkar. Dosya bozuk değildir.
"Kendi dokusu" yazan 17 silah ve 6 zırh takımı her programda renkli açılır.

Oyundaki yüzeyin kuralı, `KorantDonati` malzemesi için:

- `COLOR_0` rengi karekökle saklanır. Doğrusal renk = rgb × rgb.
- `COLOR_0` alfası saydamlık değildir. `alfa × 255 = katman × 8 + işaret`.
- İşaret 0: düz renk. İşaret 1: halk rengiyle çarpılır. Doğrusal değerler: Elentha (0.070, 0.19, 0.52), Kragmir (0.42, 0.045, 0.035). İşaret 2 ve üstü: ışıyan yer.
- UV 8 ile çarpılır ve katmanın karesinde tekrar eder. DonatiA ve DonatiB 4 × 4 karedir. 0 sol üsttedir, soldan sağa ve yukarıdan aşağı sayılır.
- DonatiA: rgb ayrıntı (o da karekökle), alfa parlaklık. DonatiB: r ve g yüzey eğimi, b oyuk, alfa metal.
- Yaklaşık renk = köşe rengi² × halk rengi (işaret 1 ise) × DonatiA² × 1.12.

| Katman | Yüzey | Katman | Yüzey |
|---|---|---|---|
| 0 | dövme metal | 8 | kumaş |
| 1 | cilalı çelik | 9 | kadife |
| 2 | kaba demir | 10 | ahşap |
| 3 | aşınmış çelik | 11 | kemik |
| 4 | zincir örgü | 12 | kitin |
| 5 | pul | 13 | kabuk |
| 6 | deri | 14 | kıvrım işlemeli metal |
| 7 | kapitone | 15 | sargı |

Katman 0–6, 10 ve 14'ün adı dokunun görünüşünden verildi. Ötekiler oyun kodunda böyle geçer.

## Değiştirilebilir

Şekil, süs, ayrıntı, köşe rengi, katman seçimi, kendi dokusu olan modellerin dokusu, üçgen sayısı (telefonda çalışır, bugünkü sayılara yakın kal; sayılar `LISTE.csv` içinde).

## Değişmemeli, yoksa parça oyunda görünmez ya da yanlış yerde durur

1. **Dosya adı.** Oyun modeli adıyla bulur.
2. **Zırhta parça (düğüm) adları:** `yuva__eklem`. Örnek: `helm__head`, `gloves__elbowL`. L, modelin −X yanıdır.
3. **Etek ve pelerin kemiklerinin adları:** `etekO`, `etekL`, `etekR`, `etekLK`, `etekRK`, `pelerinU`, `pelerinA`. Aynı dosyada aynı adlı ikinci bir takım bulunabilir. Blender bunlara `.001` ekler, kaydetmeden önce bu ek silinmeli. Kemik ağırlıkları ve bağ matrisleri de kalmalı.
4. **Malzeme adı `KorantDonati`** ve `COLOR_0` alfası, UV. Biri eksilirse yüzey yanlış kaplanır.
5. **Her parçanın sıfır noktası.** Silahta avuç, kalkanda arkadaki tutamak, zırhta o eklem. Dönüşümü geometriye işleme (Apply Transform yapma). Zırhta parçayı nesne olarak taşımak, döndürmek ya da büyütmek oyunda işe yaramaz: oyun üçünü de kendi tablosundan yazar. Değişikliği köşelerde yap.
6. **Yön:** silahın ucu +Y, geniş yüzü XY düzleminde. Kalkanın önü +Z. Yayın kirişi +X yanında. Arbaletin ucu +Z, kundağı geriye uzanır.
7. **Yayların şekil hedefi** (kiriş gerilmesi, tek hedef, kirişin ortası +X yönünde .37 m kayar): {', '.join('`'+d+'`' for d,_ in sorted(yay))}. Köşe sayısı değişirse hedef de aynı sırayla yenilenmeli.
8. **Arbaletin `Kol` düğümü:** dosyada tek kol vardır, eksik değildir. Oyun aynı kolu iki yana takar. `helenid`, `xbow_1`, `xbow_3`, `xbow_5`, `xbow_7` için kol ayrı düğüm olarak kalmalı, sıfır noktası (mafsal) yerinde durmalı ve ikinci kol eklenmemeli.
9. **`helm__head__sakal`** (Kor Bilgesi) ayrı kalmalı, yalnız erkekte görünür.
10. **Parça sayısı:** silah tek ağ ve tek malzemedir. Yeni süs, var olan parçanın ağına katılmalı. Zırhta adı `yuva__eklem` düzenine uymayan yeni düğüm oyunda görünmez.
11. **Miğferin iç boşluğu.** Oyun başı her takımda bu boşluğa göre küçültür. İçi daralırsa yüz miğferden taşar.

`KHR_mesh_quantization` ortak yüzeyli dosyalarda zorunlu uzantıdır. Açmayan program olursa dosya düz sayıya çevrilebilir, görünüş değişmez. Geri verilen dosyada bu uzantı şart değildir.

## Zırhın ayakta duruşu

Oyundaki zırh dosyalarında bütün parçalar aynı noktadadır, çünkü oyun onları karakterin kemiklerine kendisi takar. Bu pakette parçalar ayakta görünsün diye düğümlere yalnız `translation` eklendi (metre):

| Eklem | Konum | Eklem | Konum |
|---|---|---|---|
| hips, torso, etekO, pelerinU | 0, 1, 0 | elbowL / elbowR | ∓0.44, 1.38, 0 |
| head | 0, 1.95, 0 | legL / legR | ∓0.15, 1, 0 |
| armL / armR | ∓0.44, 1.78, 0 | kneeL, footL / kneeR, footR | ∓0.15, 0.51, 0 |

Bu duruş yaklaşıktır. Bazı takımlarda kolla gövde arasında, miğferle boyun arasında boşluk görünür. Oyunda parçalar karakterin ölçüsüne göre yerleşir, bu boşluğu kapatmak için parçayı büyütme.
Oyunun dosyadaki konumu kullanmadığı kodundan okundu (`OzgunZirh.Otur`), bu dosyalar oyuna takılıp denenmedi.

Dosyalar bir glTF görüntüleyicide (three.js) açılarak denendi, hepsi açıldı. Astra'da denenmedi.
Oyun klasöründe olup hiçbir eşyanın kullanmadığı beş eski dosya pakete alınmadı: `chitin_shield`, `cleaver_dagger`, `dread_shield`, `giga_hammer`, `hell_breaker`.

## Zırhta hangi parça hangi eşya

| Eşya | Ortak yüzeyli takımlar | Kendi dokusu olan altı takım |
|---|---|---|
| Miğfer | `helm__*` | `helm__*` |
| Gövdelik | `chest__*`, `cape__*` (etek ve bacak dahil) | `chest__torso`, `legs__*`, `cape__*`, ayrıca `_kol.glb` (omuzluk giyilmemişken görünen kol) |
| Omuzluk | `omuz__*` | `chest__armL`, `chest__armR` |
| Eldiven | `gloves__*` | `gloves__*` |
| Çizme | `boots__*` | `boots__*` |

El ve parmaklar karakterin gövdesindedir, bu dosyalarda yoktur.

## Zırh takımları

Her takım miğfer, gövdelik, omuzluk, eldiven ve çizmeden oluşur.

{tablo(['Sınıf','Seviye','Takım','Halk','Dosya','Yüzey'],z)}
## Silahlar ve kalkanlar

{tablo(['Sınıf','Tür','Seviye','Oyundaki adı','Dosya'],w)}
## Geri verirken

Değişen dosyaları aynı adla, GLB olarak ver. Silahın boyu, ucu ya da asanın taşı yer değiştirdiyse bunu yaz: oyunda ışık ve vuruş izi bu noktalara göre ayarlıdır, ayrıca düzeltilir. Çanta simgeleri modelden çizilmiş hazır resimlerdir, model değişince yeniden çizilmeleri gerekir.
'''
open(C+'OKU.md','w',encoding='utf-8').write(oku_md)
with open(C+'SHA256.txt','w') as f:
    for y in sorted(glob.glob(C+'*/*')): f.write(hashlib.sha256(open(y,'rb').read()).hexdigest()+'  '+y[len(C):]+'\n')
print(len(sat),'satır',yay); print(tablo(['Sınıf','Seviye','Takım','Halk','Dosya','Yüzey'],z)); print('\n'.join(' | '.join(map(str,r)) for r in w))
