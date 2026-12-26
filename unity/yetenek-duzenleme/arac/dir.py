A='/tmp/claude-0/s/333146627877/scratchpad/agac/'
def d(f,*q):
    s=open(f,encoding='utf-8',newline='').read();crlf='\r\n' in s
    for a,b in q:
        if crlf:a=a.replace('\n','\r\n');b=b.replace('\n','\r\n')
        assert s.count(a)==1,(f,s.count(a),a[:90]);s=s.replace(a,b)
    open(f,'w',encoding='utf-8',newline='').write(s)
d('Scripts/Motor/Kurallar_battle.cs',
('''                            Yurut(Yaz(z1170_t, "alive", Dogru));
                            Yurut(Yaz(z1170_t, "hp", Yontem(''','''                            // Ölmeden önceki azami can artışı ya da kaybı canlanmaya taşınmaz.
                            Yurut(Yontem(z985_kendi, "syncHp", z1170_t));
                            Yurut(Yaz(z1170_t, "alive", Dogru));
                            Yurut(Yaz(z1170_t, "hp", Yontem('''),
('''                            Yurut(Yontem(Oku(z992_ev, "fx"), "push", Kayit("k", D("revive"), "u", Oku(z1170_t, "id"), "hp", Oku(z1170_t, "hp"))));
''','''                            Yurut(Yontem(Oku(z992_ev, "fx"), "push", Birlestir("k", D("revive"), "u", Oku(z1170_t, "id"), "hp", Oku(z1170_t, "hp"), Yay(DirilisManasi(z985_kendi, z1170_t, z989_f)))));
'''))
d('Scripts/Motor/Kurallar_silah.cs',('        /// <summary>Asanın element gücü','''        /// <summary>
        /// Canlanan birimin manası ("mp" oranı verilmişse) ve sırası. Bekleme süreleri ölüyken durur, olduğu gibi kalır.
        /// Canlandığı turda oynayamaz: sıra çubuğu boş başlar, Sancak Savaşı'nda da o turun kalanlarından çıkar.
        /// </summary>
        V DirilisManasi(V savas,V birim,V etki)
        {
            V kalan=Oku(Oku(savas,"bdw") || Kayit(),"remaining");
            if(kalan.C==Cins.Dizi)
            {
                var yeni=new List<V>();
                foreach(V x in Gez(kalan)) if(!Olur(Ayni(x,Oku(birim,"id")))) yeni.Add(x);
                Yaz(Oku(savas,"bdw"),"remaining",Dizi(yeni.ToArray()));
            }
            V oran=Oku(etki,"mp"),azami=Oku(birim,"maxMp");
            if(oran.C!=Cins.Sayi || azami.C!=Cins.Sayi || !(azami.Sayi>0)) return Kayit();
            Yaz(birim,"mp",Math.Floor(azami.Sayi*oran.Sayi+0.5));
            return Kayit("mp",Oku(birim,"mp"));
        }

        /// <summary>Asanın element gücü'''))
d('Scripts/Motor/Kurallar_skills.cs',('return Metin("", Cagir(_skills_pc, Oku(z289_f, "pct")), " canla diriltir");','return Olur(Oku(z289_f, "mp")) ? Metin("", Cagir(_skills_pc, Oku(z289_f, "pct")), " can ve ", Cagir(_skills_pc, Oku(z289_f, "mp")), " mana ile diriltir (bekleme süreleri kaldığı yerden sürer, bir sonraki tur oynar)") : Metin("", Cagir(_skills_pc, Oku(z289_f, "pct")), " canla diriltir");'))
G='Scripts/Savas/Saf/'
d(G+'Etkiler/DirilisEtkisi.cs',("{ k:'revive', u, hp }","{ k:'revive', u, hp, mp? }"),('        public double Can { get; internal set; }\n','        public double Can { get; internal set; }\n\n        /// <summary>Yetenek mana da veriyorsa yeni mana; vermiyorsa boş (mana değişmez).</summary>\n        public double? Mp { get; internal set; }\n'))
d(G+'Olaylar/OlayAyristirici.cs',('DirilisAlanlari = { "k", "u", "hp" }','DirilisAlanlari = { "k", "u", "hp", "mp" }'),('new DirilisEtkisi { Birim = Tam(d, "u"), Can = Sayi(d, "hp") }','new DirilisEtkisi { Birim = Tam(d, "u"), Can = Sayi(d, "hp"), Mp = SayiVarsa(d, "mp") }'))
d(G+'Durum/GorselDurum.cs',('''                    b.Can = r.Can;
                    b._durumlar.Clear();
                    return GorselDegisim.Dirildi | GorselDegisim.Can | GorselDegisim.Durumlar;''','''                    b.Can = r.Can;
                    b._durumlar.Clear();
                    if (r.Mp.HasValue) b.Mp = r.Mp.Value;
                    return GorselDegisim.Dirildi | GorselDegisim.Can | GorselDegisim.Durumlar | (r.Mp.HasValue ? GorselDegisim.Mp : 0);'''))
s=A+'site/'
d(s+'kural.js',("case'revive':return yz(f.pct)+' canla diriltir';","case'revive':return f.mp?`${yz(f.pct)} can ve ${yz(f.mp)} mana ile diriltir (bekleme süreleri kaldığı yerden sürer, bir sonraki tur oynar)`:yz(f.pct)+' canla diriltir';"))
d(s+'sayfa.js',("revive:[['pct','Canı % kaçla dönsün','y',5]]","revive:[['pct','Canı % kaçla dönsün','y',5],['mp','Manası % kaçla dönsün (0 = değişmez)','y',5]]"),("revive:{k:'revive',pct:.3}","revive:{k:'revive',pct:.6,mp:.6}"))
