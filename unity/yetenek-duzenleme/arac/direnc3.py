A='/tmp/claude-0/s/333146627877/scratchpad/agac/'
def d(f,*q):
    s=open(f,encoding='utf-8',newline='').read();crlf='\r\n' in s
    for a,b in q:
        if crlf:a=a.replace('\n','\r\n');b=b.replace('\n','\r\n')
        assert s.count(a)==1,(f,s.count(a),a[:90]);s=s.replace(a,b)
    open(f,'w',encoding='utf-8',newline='').write(s)
M='Scripts/Motor/Kurallar_'
d(M+'silah.cs',('        internal static string DirencYuzdesi(V p)','''        /// <summary>Eşyadaki ateş, buz, yıldırım, zehir ve büyü direnci puandır (kayıtta 0,20 = 20 puan). Silah savunmaları yüzde kalır.</summary>
        static bool PuanliDirenc(V k)
            => k.C==Cins.Metin && k.AsString() is "fire" or "ice" or "bolt" or "poison" or "magic" or "rFire" or "rIce" or "rBolt" or "rPoison" or "rMagic";
        static V EsyaDirenci(V k,V deger) => PuanliDirenc(k) && deger.C==Cins.Sayi ? D(deger.Sayi*0.35) : deger;
        static string DirencPuani(V v) => Math.Round(v.Sayi*100,1).ToString("0.#",System.Globalization.CultureInfo.InvariantCulture).Replace('.',',');
        internal static string DirencYuzdesi(V p)'''),
('Yıldırım yeteneğinin kilitleme şansı, hedefin Yıldırım Direnci kadar düşer.','Yıldırım yeteneğinin kilitleme şansı, oyuncu karakterinin eşyadan ve yetenekten gelen Yıldırım Direnci kadar düşer.'),
('''            double p=Cagir(_battle_stv,hedef,"boltRes",0d).Sayi;
            if(p<=0) return sans;
''','''            double kalan=1-DirencOrani(Cagir(_battle_stv,hedef,"boltRes",0d).Sayi);
            V esya=Olur(Oku(hedef,"cls")) && Olur(Oku(hedef,"res")) ? Oku(Oku(hedef,"res"),"bolt") : Yok;
            if(esya.C==Cins.Sayi) kalan*=1-esya.Sayi;
            if(kalan>=1) return sans;
'''),('D(sans.Sayi*(1-DirencOrani(p)))','D(sans.Sayi*kalan)'))
d(M+'hero.cs',('z270_v = ((Oku(z265_g, Cagir(_items_resKey, z269_k)) || D(0d)) +','z270_v = (EsyaDirenci(z269_k, (Oku(z265_g, Cagir(_items_resKey, z269_k)) || D(0d))) +'))
d(M+'items.cs',('                z735_v = Girdi(z733_girdi, 1);\n','                z735_v = Girdi(z733_girdi, 1);\n                if (PuanliDirenc(z734_k)) return DirencPuani(z735_v);\n'))
d('_Korant/Arayuz/Resources/KorantArayuz/rehber.json',('savunma delme katsayıları bulunur (toplam direnç en çok %40, delme en çok %50).','savunma delme katsayıları bulunur. Element, zehir ve büyü direnci puandır: 20 direnç o hasarı %7 azaltır. Yıldırım direnci yıldırımla kilitlenme şansını da aynı oranda düşürür (toplam azalma en çok %40, delme en çok %50).'))
f=A+'dok/Guc.cs';s=open(f).read()
a='  // otomatik savaş: ateşçiye karşı kullanır';assert s.count(a)==1
s=s.replace('double Kil(bool simsek,string dur,double p,double c,int N){','double Kil(bool simsek,string dur,double p,double c,int N,double esya=0){').replace('Yaz(U[0],"lock",0d);','Yaz(U[0],"lock",0d);{ V er=Cagir(_hero_gearRes,Kayit("rBolt",esya),Bos); Yaz(U[1],"res",er); }')
s=s.replace(a,r'''  { V Y(string k,double v)=>Cagir(_items_fmtStat,k,v); Console.WriteLine($"RES eşya yazısı: ateş {Y("rFire",.2)}, buz {Y("rIce",.2)}, yıldırım {Y("rBolt",.0275)}, zehir {Y("rPoison",.3)}, büyü {Y("rMagic",.15)}, kılıç savunması {Y("rSword",.07)}, delme {Y("pen",.05)}, denetim direnci {Y("ccRes",.3)}");
  V gr=Cagir(_hero_gearRes,Kayit("rFire",.2,"rBolt",.5,"rIce",.8,"rMagic",2d,"rSword",.2),Kayit("el",.06)); Console.WriteLine("RES eşya oranı (pasif +%6 ile): "+string.Join(", ",AlanAdlari(gr).Dizi().Select(k=>k.AsString()+" "+Oku(gr,k).Sayi)));
  int say=0; foreach(var kv in EsyaTablosu.Satirlar.Values){ V it=Kayit("b",kv.Kimlik,"p",0d,"g",0d); V st; try{st=Cagir(_items_itemStats,it);}catch{continue;} V rb=Oku(st,"rBolt"); if(rb.C==Cins.Sayi&&say++<3)Console.WriteLine($"RES gerçek eşya {kv.Kimlik}: Yıldırım direnci {Cagir(_items_fmtStat,"rBolt",rb)} → savaşta %{Oku(Cagir(_hero_gearRes,st,Bos),"bolt").Sayi*100:0.##}"); } Console.WriteLine($"RES tabloda yıldırım dirençli {say} eşya"); }
  Console.WriteLine($"RES eşya kilit %5: 20 puan %{Kil(true,"",0,.05,30000,.2):0.00} | %100: 20 puan %{Kil(true,"",0,1,4000,.2):0.0}, 50 %{Kil(true,"",0,1,4000,.5):0.0}, eşya 20 + yetenek 20 %{Kil(true,"boltRes",20,1,4000,.2):0.0}");
'''+a);open(f,'w').write(s)
