A='/tmp/claude-0/s/333146627877/scratchpad/agac/'
def d(f,*q):
    s=open(f,encoding='utf-8',newline='').read()
    for a,b in q:
        assert s.count(a)==1,(f,s.count(a),a[:90]);s=s.replace(a,b)
    open(f,'w',encoding='utf-8',newline='').write(s)
M='Scripts/Motor/Kurallar_'
d(M+'battle.cs',('                z993_E = Cagir(_battle_elemOf, z988_S);\n','                z988_S = EtkiTuru(z988_S, z989_f);\n                z993_E = Cagir(_battle_elemOf, z988_S);\n'))
d(M+'silah.cs',('        /// <summary>Asanın element gücü','''        /// <summary>Hasar etkisi kendi türünü ("sc": atk = fiziksel, mag = büyü) verirse o vuruş yeteneğin türü yerine onunla hesaplanır.</summary>
        V EtkiTuru(V yetenek,V etki)
            => Olur(Ayni(Oku(etki,"k"),"dmg")) && Olur(Oku(etki,"sc")) && !Olur(Ayni(Oku(etki,"sc"),Oku(yetenek,"sc")))
                ? Birlestir(Yay(yetenek),"sc",Oku(etki,"sc")) : yetenek;

        /// <summary>Asanın element gücü'''))
d(M+'skills.cs',('Dizi(D(3d), D("Staff Attack"), D("enemy"), D(1d), D("melee"), Dizi(Cagir(_skills_d, D(0.7d))))','Dizi(D(3d), D("Staff Attack"), D("enemy"), D(1d), D("melee"), Dizi(Cagir(_skills_d, D(0.7d)), Cagir(_skills_d, D(1.4d), Kayit("sc", D("atk")))))'),
('(Oku(z289_f, "hits") + D(" kez ")) : D("")), "", z279_power, " × "','(Oku(z289_f, "hits") + D(" kez ")) : D("")), "", (Olur(Ayni(Oku(z289_f, "sc"), D("atk"))) ? D("fiziksel saldırı") : (Olur(Ayni(Oku(z289_f, "sc"), D("mag"))) ? D("büyü gücü") : z279_power)), " × "'))
s=A+'site/'
d(s+'kural.js',("${guc} × ${f.m} ","${f.sc?(f.sc=='atk'?'fiziksel saldırı':'büyü gücü'):guc} × ${f.m} "))
d(s+'sayfa.js',("dmg:[['m','Hasar çarpanı','s',.1],","dmg:[['m','Hasar çarpanı','s',.1],['sc','Vuruş türü','sc'],"),("bolt:'Yıldırım'});else if(b=='to')","bolt:'Yıldırım'});else if(b=='sc')h+=sec(y+k,et,v,{'':'Yeteneğin kendi türü',atk:'Fiziksel',mag:'Büyü'});else if(b=='to')"))
f=A+'dok/Guc.cs';s=open(f).read();j=s.index(' // gerçek yetenekle otomatik savaş')
s=s[:j]+r''' { V M=Oku(_skills_SKILLS,"m_k1"); Console.WriteLine("ASA "+Cagir(_skills_describe,M).AsString()); V F=Oku(M,"fx");
  V mu=Cagir(_hero_heroUnit,bul("mage","m_k1"),"h0"); if(!Gez(Oku(mu,"skills")).Any(x=>Olur(Ayni(x,"m_k1"))||Olur(Ayni(Oku(x,"id"),"m_k1")))) DiziEkle(Oku(mu,"skills"),D("m_k1"));
  double[] O(V fx,string dur,double zk){ Yaz(M,"fx",fx); V b=Yeni(_battle_Battle,Kayit("party",Dizi(mu),"waves",Dizi(Dizi(H())),"seed",9d,"v",94d)); Yontem(b,"advance"); var U=Dugum(Oku(b,"units")); foreach(V z in U){Yaz(z,"maxHp",1e7);Yaz(z,"hp",1e7);Yaz(z,"mp",1e6);Yaz(z,"crit",0d);} if(dur!="")Yontem(b,"setStatus",dur=="weakP"||dur=="apUp"?U[0]:U[1],Kayit("s",dur,"t",99d,"v",zk,"fresh",Yanlis)); var h=new double[3]; for(int i=0;i<400;i++){ Yontem(b,"perform",U[0],"m_k1",Oku(U[1],"id")); int n=0; foreach(V x in Gez(Oku(Olay(b),"fx"))) if(Oku(x,"k").AsString()=="dmg"){ h[Math.Min(n++,1)]+=Oku(x,"amt").Sayi/400; h[2]++; } Yaz(U[1],"hp",1e7); } return h; }
  var g1=Dugum(F); Console.WriteLine($"ASA büyücü: fiziksel saldırı {Oku(mu,"atk").Sayi}, büyü {Oku(mu,"mag").Sayi}");
  foreach(var (ad,dur,zk) in new[]{("normal","",0d),("hedefte Zırh 300","armorUp",300d),("büyücüde Atak Kırığı %20","weakP",.2),("büyücüde Saldırı Artışı %20","apUp",.2)}){ var eski=O(Dizi(g1[0]),dur,zk); var yeni=O(F,dur,zk); Console.WriteLine($"ASA {ad}: eskiden {eski[0]:0.0} | şimdi büyü {yeni[0]:0.0} + fiziksel {yeni[1]:0.0} = {yeni[0]+yeni[1]:0.0}, vuruş sayısı {yeni[2]/400:0.0}"); }
  Yaz(M,"fx",F); }
'''+s[j:];open(f,'w').write(s)
