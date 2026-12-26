import re,os
A='/tmp/claude-0/s/333146627877/scratchpad/agac/'
def d(f,*q):
    s=open(f,encoding='utf-8',newline='').read();crlf='\r\n' in s
    for a,b in q:
        if crlf:a=a.replace('\n','\r\n');b=b.replace('\n','\r\n')
        assert s.count(a)==1,(f,s.count(a),a[:90]);s=s.replace(a,b)
    open(f,'w',encoding='utf-8',newline='').write(s)
M='Scripts/Motor/Kurallar_'
d(M+'silah.cs',('        /// <summary>Asanın element gücü','''        /// <summary>Büyü Gücü statı büyü saldırısı veren sınıfta (Büyücü) 1 puanın verdiği büyü saldırısı. Başka sınıfa alan eklenmez.</summary>
        V BuyuPuani(V katsayi,V carpan)
            => katsayi.C==Cins.Sayi && katsayi.Sayi>0 ? Kayit("mpk",Cagir(_items_r4,katsayi*carpan)) : Kayit();
        /// <summary>Büyü Kırığı ("mpDown") o birimde kaç büyü saldırısı düşürür. Bu statı kullanmayan birimde değer olduğu gibi düşer.</summary>
        V BuyuKaybi(V birim,V puan)
        {
            V k=Oku(birim,"mpk");
            return k.C==Cins.Sayi && puan.C==Cins.Sayi ? Cagir(_items_r4,puan.Sayi*k.Sayi) : puan;
        }
        /// <summary>Büyü Kırığı süren birim yeteneğini düşük büyü saldırısıyla kullanır (hasar, şifa, kalkan). 0'ın altına inmez; yetenek bitince özgün değer geri konur.</summary>
        V BuyuKirigi(V islev)=>Islev((V kendi,V[] g)=>
        {
            V u=Girdi(g,0),m=u.C==Cins.Nesne ? Oku(u,"mag") : Yok;
            double kayip=m.C==Cins.Sayi && m.Sayi>0 ? Cagir(_battle_stv,u,"mpDown",30d).Sayi : 0;
            if(!(kayip>0)) return Bagli(islev,kendi,g);
            Yaz(u,"mag",Math.Max(0,m.Sayi-kayip));
            try { return Bagli(islev,kendi,g); }
            finally { Yaz(u,"mag",m); }
        });

        /// <summary>Asanın element gücü'''))
f=M+'battle.cs';s=open(f,encoding='utf-8').read()
i=s.index('                "perform", Islev((V z965_kendi');j=s.index('{',i);n=0;k=j
while True:
    if s[k]=='{':n+=1
    if s[k]=='}':
        n-=1
        if n==0:break
    k+=1
assert s[k+1]==')',s[k:k+5]
s=s[:i]+s[i:k+2].replace('"perform", Islev(','"perform", BuyuKirigi(Islev(',1)+')'+s[k+2:]
open(f,'w',encoding='utf-8').write(s)
d(f,('''                                z1143_v = GucArtisi(z1141_t, z1143_v);
                            }
''','''                                z1143_v = GucArtisi(z1141_t, z1143_v);
                            }
                            if (Olur(Ayni(Oku(z989_f, "s"), D("mpDown"))))
                            {
                                z1143_v = BuyuKaybi(z1141_t, (z1143_v || D(30d)));
                            }
'''))
d(M+'hero.cs',('                        Yay(KacinmaYansitma(','                        Yay(BuyuPuani(Oku(Oku(z290_C, "k"), "mp"), (((D(1d) + (Oku(z294_m, "magPct") || D(0d))) * Cagir(z297_hb, D("atk"))) * z305_ca))),\n                        Yay(KacinmaYansitma('))
C=r'\"weakP\":{\"name\":\"Atak Kırığı\"'
d(M+'content.cs',(C,r'\"mpDown\":{\"name\":\"Büyü Kırığı\",\"good\":false,\"icon\":\"⤓\",\"desc\":\"Büyü Gücü azalır; büyü hasarı, şifası ve kalkanı düşer\"},'+C))
d(M+'skills.cs',('D("Confusion"), D("enemy"), D(3d), D("bolt"), Dizi(Cagir(_skills_st, D("atkDown"), D(2d), D(0.8d)))','D("Confusion"), D("enemy"), D(3d), D("bolt"), Dizi(Cagir(_skills_stp, D("mpDown"), D(2d), D(30d), D(0.8d)))'),
('? Metin(" +", Oku(z289_f, "p"), " Güç") :','? Metin(" +", Oku(z289_f, "p"), " Güç") : Olur(Ayni(Oku(z289_f, "s"), D("mpDown"))) ? Metin(" −", Oku(z289_f, "p"), " Büyü Gücü") :'))
G='Scripts/Savas/Saf/'
d(G+'Giris/GirisMetinleri.cs',('            { "Körlük", "Blind" },\n','            { "Körlük", "Blind" },\n            { "Büyü Kırığı", "Magic Break" },\n'))
d(G+'Cizelge/SavasSesi.cs',('or "weakP" or "blind"','or "weakP" or "mpDown" or "blind"'))
d('Scripts/Savas/Arayuz/Kit/HudKiti.cs',('see invis")','see invis mpDown")'))
f='_Korant/Savas/Efekt/efekt_eslemesi.json';s=open(f,encoding='utf-8').read();i=s.index('  {\n   "anahtar": "st:weakP"');j=s.index('"anahtar": "ward:weakP"');j=s.index('  },\n',j)+5;b=s[i:j].replace('weakP','mpDown').replace('#9a8aa8','#8a7ad0');s=s[:i]+b+s[i:];open(f,'w',encoding='utf-8').write(s)
f='_Korant/Savas/Efekt/EfektKatalogu.asset';s=open(f,encoding='utf-8').read();i=s.index('  - anahtar: st:weakP');j=s.index('  - anahtar: ',s.index('  - anahtar: ward:weakP')+5);b=s[i:j].replace('weakP','mpDown').replace('{r: 0.6039216, g: 0.5411765, b: 0.65882355, a: 1}','{r: 0.5411765, g: 0.47843137, b: 0.8156863, a: 1}');assert b.count('- anahtar')==3;s=s[:i]+b+s[i:];open(f,'w',encoding='utf-8').write(s)
GU='9b61e0d47c2f4a8fb35d1a7690ce42f8'
d('_Korant/Savas/Arayuz/SavasHudAyarlari.asset',('  - id: blind\n','  - id: mpDown\n    sprite: {fileID: 21300000, guid: %s, type: 3}\n  - id: blind\n'%GU))
d('StreamingAssets/kesit/kurulum_meta.json',('  "weakP": {\n','  "mpDown": {\n   "ad": "Büyü Kırığı",\n   "iyi": false,\n   "cc": false\n  },\n  "weakP": {\n'))
d('_Korant/Arayuz/Resources/KorantArayuz/rehber.json',('{"hucre":["Atak Kırığı",','{"hucre":["Büyü Kırığı","Büyü Gücü azalır; büyü hasarı, şifası ve kalkanı düşer"]},{"hucre":["Atak Kırığı",'))
from PIL import Image,ImageDraw,ImageFilter
def asa(n):
    # büyü asası (küre) ve aşağı ok
    N=n*8;im=Image.new('L',(N,N),0);q=ImageDraw.Draw(im);p=lambda *a:[N*v for v in a]
    q.line(p(.20,.80,.50,.40),fill=255,width=int(N*.075));q.ellipse(p(.40,.13,.68,.41),fill=255);q.ellipse(p(.475,.195,.565,.285),fill=0)
    q.rectangle(p(.69,.48,.79,.70),fill=255);q.polygon([(N*.60,N*.66),(N*.88,N*.66),(N*.74,N*.84)],fill=255)
    return im.resize((n,n),Image.LANCZOS)
D='_Korant/UI/Sprites/Savas/Durum/';K='_Korant/Arayuz/Resources/KorantArayuz/kit/'
for h in 'ek':
    f=K+h+'_durum.png';x=Image.open(f).convert('RGBA');o=x.crop((128,192,192,256));t=o.copy();assert not x.crop((320,192,384,256)).getbbox()
    for y in range(11,51):
        for z in range(10,54): t.putpixel((z,y),o.getpixel((8,y)))
    e=asa(64);g=Image.new('RGBA',(64,64),(40,8,8,0));ga=Image.new('L',(64,64),0);ga.paste(e,(1,2));g.putalpha(ga.filter(ImageFilter.GaussianBlur(1)).point(lambda v:int(v*.6)))
    t.alpha_composite(g);b=Image.new('RGBA',(64,64),(250,245,236,0));b.putalpha(e);t.alpha_composite(b);x.paste(t,(320,192));x.save(f+'.y','PNG');os.replace(f+'.y',f)
o=Image.open(D+'blind.png').convert('RGBA');b=o.copy()
for y in range(6,42):
    for z in range(7,41): b.putpixel((z,y),o.getpixel((5,y)))
w=Image.new('RGBA',(48,48),(255,255,255,0));w.putalpha(asa(48));b.alpha_composite(w);b.save(D+'mpDown.png')
open(D+'mpDown.png.meta','w').write(re.sub(r'guid: \w{32}','guid: '+GU,open(D+'blind.png.meta').read(),count=1))
z=Image.new('RGB',(900,220),(60,60,70))
for i,h in enumerate('ek'):
    c=Image.open(K+h+'_durum.png').crop((192,192,384,256)).resize((432,144),Image.LANCZOS);z.paste(c,(450*i,0),c)
z.paste(b,(10,160),b);z.save(A+'durum4.png')
S=A+'site/'
d(S+'veri.js',('"weakP": ["Atak Kırığı"','"mpDown": ["Büyü Kırığı","Büyü Gücü azalır; büyü hasarı, şifası ve kalkanı düşer",false],"weakP": ["Atak Kırığı"'))
d(S+'sayfa.js',("weakP:['Azaltma %'","mpDown:['Büyü Gücü (MP) kaybı','s',5,30],weakP:['Azaltma %'"),("weakP:'fiziksel saldırı azalır (%)'","mpDown:'Büyü Gücü (Magic Power) düşer (sayı)',weakP:'fiziksel saldırı azalır (%)'"))
d(S+'kural.js',("strUp:()=>` +${p} Güç`,","strUp:()=>` +${p} Güç`,mpDown:()=>` −${p} Büyü Gücü`,"))
