A='/tmp/claude-0/s/333146627877/scratchpad/agac/'
def d(f,*q):
    s=open(f,encoding='utf-8',newline='').read();crlf='\r\n' in s
    for a,b in q:
        if crlf:a=a.replace('\n','\r\n');b=b.replace('\n','\r\n')
        assert s.count(a)==1,(f,s.count(a),a[:90]);s=s.replace(a,b)
    open(f,'w',encoding='utf-8',newline='').write(s)
M='Scripts/Motor/Kurallar_'
d(M+'silah.cs',('1 direnç o elementin hasarını %1 azaltır.\n','20 direnç o elementin hasarını %7 azaltır (1 direnç %0,35).\n        /// Yıldırım Direnci, yıldırım yeteneklerinin kilitleme şansını da aynı oranda düşürür: %5, 20 dirençte %4,65 olur.\n'),
('            return p>0 ? D(1-(1-kesinti.Sayi)*(1-Math.Min(100,p)/100)) : kesinti;\n        }\n','''            return p>0 ? D(1-(1-kesinti.Sayi)*(1-DirencOrani(p))) : kesinti;
        }
        static double DirencOrani(double p) => Math.Min(100,Math.Max(0,p)*35/100)/100;
        internal static string DirencYuzdesi(V p)
            => Math.Round(DirencOrani(p.Sayi)*100,2).ToString("0.##",System.Globalization.CultureInfo.InvariantCulture).Replace('.',',');
        /// <summary>Yıldırım yeteneğinin kilitleme şansı, hedefin Yıldırım Direnci kadar düşer.</summary>
        V KilitSansi(V sans,V durum,V yetenek,V element,V hedef)
        {
            if(durum.C!=Cins.Metin || durum.AsString()!="stun") return sans;
            double p=Cagir(_battle_stv,hedef,"boltRes",0d).Sayi;
            if(p<=0) return sans;
            bool simsek=element.C==Cins.Metin && element.AsString()=="bolt";
            foreach(V g in Gez(Oku(yetenek,"fx"))) simsek|=DirencDurumu(Oku(g,"el"))=="boltRes";
            return simsek ? D(sans.Sayi*(1-DirencOrani(p))) : sans;
        }
'''))
d(M+'battle.cs',('                            if (Olur((Kucuk(z1142_c, D(1d)) && BuyukEsit(Yontem(z985_kendi, "rand"), z1142_c))))\n','                            z1142_c = KilitSansi(z1142_c, Oku(z989_f, "s"), z988_S, z993_E, z1141_t);\n                            if (Olur((Kucuk(z1142_c, D(1d)) && BuyukEsit(Yontem(z985_kendi, "rand"), z1142_c))))\n'))
O1='Ateş hasarı azalır: 1 direnç %1. Eşya direncinden sonra ayrıca işler';O2=O1.replace('Ateş','Yıldırım')
T1='Ateş hasarı azalır: 20 dirençte %7. Eşya direncinden sonra ayrıca işler';T2='Yıldırım hasarı ve yıldırımla kilitlenme şansı azalır: 20 dirençte %7. Eşya direncinden sonra ayrıca işler'
for f in(M+'content.cs','_Korant/Arayuz/Resources/KorantArayuz/rehber.json',A+'site/veri.js'): d(f,(O1,T1),(O2,T2))
d(M+'skills.cs',('" (ateş hasarı −%", Oku(z289_f, "p"), ")")','" (ateş hasarı −%", DirencYuzdesi(Oku(z289_f, "p")), ")")'),('" (yıldırım hasarı −%", Oku(z289_f, "p"), ")")','" (yıldırım hasarı ve kilitlenme şansı −%", DirencYuzdesi(Oku(z289_f, "p")), ")")'))
yz="${String(Math.min(100,Math.round(p*35)/100)).replace('.',',')}"
d(A+'site/kural.js',('(ateş hasarı −%${p})','(ateş hasarı −%'+yz+')'),('(yıldırım hasarı −%${p})','(yıldırım hasarı ve kilitlenme şansı −%'+yz+')'))
d(A+'site/sayfa.js',("fireRes:'ateş hasarı azalır (sayı)',boltRes:'yıldırım hasarı azalır (sayı)'","fireRes:'ateş hasarı azalır (20 = %7)',boltRes:'yıldırım hasarı ve kilitlenme şansı azalır (20 = %7)'"))
f=A+'dok/Guc.cs';s=open(f).read()
a='  // otomatik savaş: ateşçiye karşı kullanır';assert s.count(a)==1
s=s.replace(a,r'''  double Kil(bool simsek,string dur,double p,double c,int N){ Yaz(S,"target","enemy");Yaz(S,"sc","mag"); V e=Kayit("k","dmg","m",1d,"to","t"); if(simsek)Yaz(e,"el","bolt"); Yaz(S,"fx",Dizi(e,Kayit("k","st","s","stun","t",1d,"c",c,"to","t"))); V b=Yeni(_battle_Battle,Kayit("party",Dizi(rd),"waves",Dizi(Dizi(H())),"seed",9d,"v",94d)); Yontem(b,"advance"); var U=Dugum(Oku(b,"units")); DiziEkle(Oku(U[0],"skills"),Kayit("id","ofke1","cd",0d)); foreach(V z in U){Yaz(z,"maxHp",1e7);Yaz(z,"mp",1e9);Yaz(z,"ccRes",0d);} Yaz(U[0],"lock",0d);Yaz(U[0],"ed",0d);Yaz(U[0],"wfx",Yok);Yaz(Oku(U[0],"mods"),"debuffAcc",0d);Yaz(Oku(U[0],"mods"),"ccAcc",0d); int k=0; for(int i=0;i<N;i++){ Yaz(U[1],"hp",1e7); Yaz(U[1],"st",dur==""?Dizi():Dizi(Kayit("s",dur,"t",99d,"v",p,"fresh",Yanlis))); Yontem(b,"perform",U[0],"ofke1",Oku(U[1],"id")); if(Var(U[1],"stun"))k++; } Yaz(S,"target",sT);Yaz(S,"fx",sF);Yaz(S,"sc",sC); return 100.0*k/N; }
  Console.WriteLine($"RES kilit %5: dirençsiz %{Kil(true,"",0,.05,30000):0.00}, 20 LR %{Kil(true,"boltRes",20,.05,30000):0.00}");
  Console.WriteLine($"RES kilit %100: 20 LR %{Kil(true,"boltRes",20,1,4000):0.0}, 50 %{Kil(true,"boltRes",50,1,4000):0.0}, 80 %{Kil(true,"boltRes",80,1,4000):0.0} | ateş direnci 80 %{Kil(true,"fireRes",80,1,500):0.0} | yıldırımsız kilit 80 LR %{Kil(false,"boltRes",80,1,500):0.0}");
'''+a);open(f,'w').write(s)
