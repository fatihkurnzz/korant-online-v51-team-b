import re,os
A='/tmp/claude-0/s/333146627877/scratchpad/agac/'
def d(f,*q):
    s=open(f,encoding='utf-8',newline='').read();crlf='\r\n' in s
    for a,b in q:
        if crlf:a=a.replace('\n','\r\n');b=b.replace('\n','\r\n')
        assert s.count(a)==1,(f,s.count(a),a[:90]);s=s.replace(a,b)
    open(f,'w',encoding='utf-8',newline='').write(s)
M='Scripts/Motor/Kurallar_'
d(M+'silah.cs',('        /// <summary>Asanın element gücü','''        static string DirencDurumu(V element)
            => element.C!=Cins.Metin ? null : element.AsString()=="fire" ? "fireRes" : element.AsString()=="bolt" ? "boltRes" : null;
        /// <summary>
        /// Ateş ve Yıldırım Direnci ("fireRes", "boltRes"): 1 direnç o elementin hasarını %1 azaltır.
        /// Eşya direncinin en çok %40 sınırına girmez; eşyadan sonra kalan hasara ayrıca işler.
        /// </summary>
        V DirencEkle(V kesinti,V hedef,V element)
        {
            string s=DirencDurumu(element);
            double p=s==null ? 0 : Cagir(_battle_stv,hedef,s,0d).Sayi;
            return p>0 ? D(1-(1-kesinti.Sayi)*(1-Math.Min(100,p)/100)) : kesinti;
        }
        /// <summary>Otomatik savaş, yalnız direnç veren yeteneği rakipte o elementle vuran yoksa kullanmaz.</summary>
        bool DirencGereksiz(V yetenek,V rakipler)
        {
            bool direnc=false;
            foreach(V f in Gez(Oku(yetenek,"fx")))
            {
                string s=Oku(f,"s").C==Cins.Metin ? Oku(f,"s").AsString() : "";
                if(s!="fireRes" && s!="boltRes") return false;
                direnc=true;
                foreach(V r in Gez(rakipler))
                {
                    if(Oku(r,"wfx").C==Cins.Metin && DirencDurumu(Oku(_battle_WFX_RES,Oku(r,"wfx")))==s) return false;
                    foreach(V y in Gez(Oku(r,"skills")))
                        foreach(V g in Gez(Oku(Oku(_skills_SKILLS,Oku(y,"id")),"fx") || Dizi()))
                            if(DirencDurumu(Oku(g,"el"))==s) return false;
                }
            }
            return direnc;
        }

        /// <summary>Asanın element gücü'''))
f=M+'battle.cs'
d(f,('                z370_S = Oku(_skills_SKILLS, z367_id);\n','                z370_S = Oku(_skills_SKILLS, z367_id);\n                if (DirencGereksiz(z370_S, z369_foes)) return Yanlis;\n'),
('                if (Olur((Buyuk(z1270_cut, D(0d)) && Oku(Oku(z1253_u, "mods"), "cutIgnore"))))\n','                z1270_cut = DirencEkle(z1270_cut, z1254_t, Oku(z1256_f, "el"));\n                if (Olur((Buyuk(z1270_cut, D(0d)) && Oku(Oku(z1253_u, "mods"), "cutIgnore"))))\n'),
('                    z1313_rawEx = Yontem(','                    z1312_rs = DirencEkle(z1312_rs, z1254_t, Oku(_battle_WFX_RES, Oku(z1253_u, "wfx")));\n                    z1313_rawEx = Yontem('))
C=r'\"see\":{\"name\":\"Görüş\"'
T1='Ateş hasarı azalır: 1 direnç %1. Eşya direncinden sonra ayrıca işler';T2=T1.replace('Ateş','Yıldırım')
d(M+'content.cs',(C,r'\"fireRes\":{\"name\":\"Ateş Direnci\",\"good\":true,\"icon\":\"◈\",\"desc\":\"'+T1+r'\"},\"boltRes\":{\"name\":\"Yıldırım Direnci\",\"good\":true,\"icon\":\"◈\",\"desc\":\"'+T2+r'\"},'+C))
d(M+'skills.cs',('Olur(Ayni(Oku(z289_f, "s"), D("mpDown"))) ? Metin(" −"','Olur(Ayni(Oku(z289_f, "s"), D("fireRes"))) ? Metin(" +", Oku(z289_f, "p"), " (ateş hasarı −%", Oku(z289_f, "p"), ")") : Olur(Ayni(Oku(z289_f, "s"), D("boltRes"))) ? Metin(" +", Oku(z289_f, "p"), " (yıldırım hasarı −%", Oku(z289_f, "p"), ")") : Olur(Ayni(Oku(z289_f, "s"), D("mpDown"))) ? Metin(" −"'))
G='Scripts/Savas/Saf/'
d(G+'Giris/GirisMetinleri.cs',('            { "Görüş", "True Sight" },\n','            { "Görüş", "True Sight" },\n            { "Ateş Direnci", "Fire Resistance" },\n            { "Yıldırım Direnci", "Lightning Resistance" },\n'))
d(G+'Cizelge/SavasSesi.cs',('"shield" or "guard" or "ward" or "resUp"','"shield" or "guard" or "ward" or "resUp" or "fireRes" or "boltRes"'))
d(G+'Cizelge/BoyaliEfektSecimi.cs',('or "armorUp" or "ward" or "resUp" =>','or "armorUp" or "ward" or "resUp" or "fireRes" or "boltRes" =>'))
d(G+'Durum/GorselDurum.cs',('or "invis" or "see";','or "invis" or "see" or "fireRes" or "boltRes";'))
d('Scripts/Savas/Arayuz/Kit/HudKiti.cs',('see invis mpDown")','see invis mpDown fireRes boltRes")'))
kay=lambda a,t,r,k:'  {\n   "anahtar": "%s",\n   "tanim": "%s",\n   "renk": "%s",\n   "kaynak": "%s"\n  },\n'%(a,t,r,k)
RE={'fireRes':('#ff9a4d','{r: 1, g: 0.6039216, b: 0.3019608, a: 1}'),'boltRes':('#8fd0ff','{r: 0.56078434, g: 0.8156863, b: 1, a: 1}')}
f='_Korant/Savas/Efekt/efekt_eslemesi.json';s=open(f,encoding='utf-8').read()
m=re.search(r'"anahtar": "st:resUp",\s+"tanim": "([^"]*)"',s);tan=m.group(1);kn=re.search(r'"anahtar": "st:resUp".*?"kaynak": "([^"]*)"',s,re.S).group(1);print(tan,kn)
ek=''.join(kay('st:'+n,tan,r[0],kn.replace('resUp',n))+kay('resist:'+n,'blok','','EVENT_FX.resist=resist')+kay('ward:'+n,'sakinma','','EVENT_FX.ward=wardOff') for n,r in RE.items())
d(f,('  {\n   "anahtar": "st:blind",',ek+'  {\n   "anahtar": "st:blind",'))
f='_Korant/Savas/Efekt/EfektKatalogu.asset';s=open(f,encoding='utf-8').read();b={}
for blk in re.split(r'(?=  - anahtar: )',s):
    a=re.match(r'  - anahtar: (\S+)',blk)
    if a:b[a.group(1)]=blk
y=''
for n,r in RE.items():
    q=b['st:resUp'].replace('resUp',n);q=re.sub(r'renkVar: \d','renkVar: 1',q);q=re.sub(r'renk: \{[^}]*\}','renk: '+r[1],q);assert q.count('\n')==b['st:resUp'].count('\n')
    y+=q+b['resist:blind'].replace('blind',n)+b['ward:blind'].replace('blind',n)
d(f,('  - anahtar: st:blind',y+'  - anahtar: st:blind'))
GU={'fireRes':'5e0a7c31d94b4f6e8a2cb71f3d6098e4','boltRes':'a83f5d1206ce4b7990e41bd27c65fa18'}
d('_Korant/Savas/Arayuz/SavasHudAyarlari.asset',('  - id: blind\n',''.join('  - id: %s\n    sprite: {fileID: 21300000, guid: %s, type: 3}\n'%x for x in GU.items())+'  - id: blind\n'))
d('StreamingAssets/kesit/kurulum_meta.json',('  "weakP": {\n',''.join('  "%s": {\n   "ad": "%s",\n   "iyi": true,\n   "cc": false\n  },\n'%x for x in(('fireRes','Ateş Direnci'),('boltRes','Yıldırım Direnci')))+'  "weakP": {\n'))
d('_Korant/Arayuz/Resources/KorantArayuz/rehber.json',('{"hucre":["Atak Kırığı",','{"hucre":["Ateş Direnci","%s"]},{"hucre":["Yıldırım Direnci","%s"]},{"hucre":["Atak Kırığı",'%(T1,T2)))
from PIL import Image,ImageDraw,ImageFilter
def sim(n,tur):
    N=n*8;im=Image.new('L',(N,N),0);q=ImageDraw.Draw(im);c=lambda l,o=.5,k=1:[((o+(x-.5)*k)*N,(.5+(y-.5)*k)*N) for x,y in l]
    kal=[(.5,.13),(.80,.24),(.80,.50),(.70,.70),(.5,.87),(.30,.70),(.20,.50),(.20,.24)]
    q.polygon(c(kal),fill=255);q.polygon(c(kal,k=.80),fill=0)
    if tur=='boltRes':q.polygon(c([(.56,.24),(.36,.53),(.48,.53),(.43,.75),(.65,.44),(.52,.44)]),fill=255)
    else:
        q.polygon(c([(.52,.23),(.60,.36),(.66,.48),(.66,.58),(.60,.68),(.50,.73),(.40,.68),(.34,.58),(.35,.47),(.41,.39),(.44,.46),(.50,.37)]),fill=255)
        q.polygon(c([(.51,.50),(.57,.59),(.55,.66),(.50,.69),(.45,.66),(.44,.60)]),fill=0)
    return im.resize((n,n),Image.LANCZOS)
D='_Korant/UI/Sprites/Savas/Durum/';K='_Korant/Arayuz/Resources/KorantArayuz/kit/'
for h in 'ek':
    f=K+h+'_durum.png';x=Image.open(f).convert('RGBA')
    for i,n in enumerate(RE):
        o=x.crop((192,192,256,256));t=o.copy();X=384+64*i;assert not x.crop((X,192,X+64,256)).getbbox()
        for v in range(11,51):
            for z in range(10,54): t.putpixel((z,v),o.getpixel((8,v)))
        e=sim(64,n);g=Image.new('RGBA',(64,64),(8,10,30,0));ga=Image.new('L',(64,64),0);ga.paste(e,(1,2));g.putalpha(ga.filter(ImageFilter.GaussianBlur(1)).point(lambda v:int(v*.6)));t.alpha_composite(g)
        w=Image.new('RGBA',(64,64),(250,245,236,0));w.putalpha(e);t.alpha_composite(w);x.paste(t,(X,192))
    x.save(f+'.y','PNG');os.replace(f+'.y',f)
o=Image.open(D+'see.png').convert('RGBA');z=Image.new('RGB',(900,220),(60,60,70))
for i,n in enumerate(RE):
    b=o.copy()
    for v in range(6,42):
        for q in range(7,41): b.putpixel((q,v),o.getpixel((5,v)))
    w=Image.new('RGBA',(48,48),(255,255,255,0));w.putalpha(sim(48,n));b.alpha_composite(w);b.save(D+n+'.png');z.paste(b,(10+60*i,160),b)
    open(D+n+'.png.meta','w').write(re.sub(r'guid: \w{32}','guid: '+GU[n],open(D+'see.png.meta').read(),count=1))
for i,h in enumerate('ek'):
    c=Image.open(K+h+'_durum.png').crop((320,192,512,256)).resize((432,144),Image.LANCZOS);z.paste(c,(450*i,0),c)
z.save(A+'durum5.png')
s=A+'site/'
d(s+'veri.js',('"weakP": ["Atak Kırığı"','"fireRes": ["Ateş Direnci","%s",true],"boltRes": ["Yıldırım Direnci","%s",true],"weakP": ["Atak Kırığı"'%(T1,T2)))
d(s+'sayfa.js',("mpDown:['Büyü Gücü (MP) kaybı'","fireRes:['Ateş direnci','s',5,20],boltRes:['Yıldırım direnci','s',5,20],mpDown:['Büyü Gücü (MP) kaybı'"),("mpDown:'Büyü Gücü (Magic Power) düşer (sayı)'","fireRes:'ateş hasarı azalır (sayı)',boltRes:'yıldırım hasarı azalır (sayı)',mpDown:'Büyü Gücü (Magic Power) düşer (sayı)'"))
d(s+'kural.js',("mpDown:()=>","fireRes:()=>` +${p} (ateş hasarı −%${p})`,boltRes:()=>` +${p} (yıldırım hasarı −%${p})`,mpDown:()=>"))
