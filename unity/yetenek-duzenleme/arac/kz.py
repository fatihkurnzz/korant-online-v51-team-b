A='/tmp/claude-0/s/333146627877/scratchpad/agac/'
def d(f,a,b,n=1):
    s=open(f,encoding='utf-8',newline='').read();assert s.count(a)==n,(f,s.count(a),a);open(f,'w',encoding='utf-8',newline='').write(s.replace(a,b))
f='Scripts/Motor/Kurallar_battle.cs'
for u in('z47_u','z1254_t'): d(f,'(Cagir(_battle_has, %s, D("defDown"))) ? D(0.6d)'%u,'(Cagir(_battle_has, %s, D("defDown"))) ? D(0.7d)'%u,1 if u=='z47_u' else 2)
d('Scripts/Motor/Kurallar_content.cs','Savunma −%40','Savunma −%30')
d('_Korant/Arayuz/Resources/KorantArayuz/rehber.json','["Kırık Zırh","Savunma -%40"]','["Kırık Zırh","Savunma -%30"]')
d(A+'site/veri.js','"Savunma −%40"','"Savunma −%30"');d(A+'site/sayfa.js',"defDown:'savunma −%40'","defDown:'savunma −%30'")
f=A+'dok/Guc.cs';s=open(f).read();j=s.index(' // gerçek yetenekle otomatik savaş')
s=s[:j]+r''' { double Vur(string dur,double def){ V b=Yeni(_battle_Battle,Kayit("party",Dizi(H()),"waves",Dizi(Dizi(H())),"seed",9d,"v",94d)); Yontem(b,"advance"); var U=Dugum(Oku(b,"units")); foreach(V z in U){Yaz(z,"maxHp",1e7);Yaz(z,"hp",1e7);Yaz(z,"mp",1e6);Yaz(z,"crit",0d);} if(def>=0)Yaz(U[1],"def",Math.Round(Oku(U[1],"def").Sayi*def,3)); if(dur!="")St(b,U[1],dur,99); Yaz(S,"target","enemy"); Yaz(S,"fx",Dizi(Kayit("k","dmg","m",1d,"to","t"))); double h=0; for(int i=0;i<400;i++){ Yontem(b,"perform",U[0],"ofke1",Oku(U[1],"id")); foreach(V x in Gez(Oku(Olay(b),"fx"))) if(Oku(x,"k").AsString()=="dmg")h+=Oku(x,"amt").Sayi; Yaz(U[1],"hp",1e7); } return h/400; }
  Console.WriteLine($"KZ {Oku(Oku(_content_STATUS,"defDown"),"desc").AsString()} | normal {Vur("",-1):0.00}, Kırık Zırh {Vur("defDown",-1):0.00}, savunması %30 az hedef {Vur("",.7):0.00}, %40 az hedef {Vur("",.6):0.00}"); }
'''+s[j:];open(f,'w').write(s)
