# yama_b.py'nin üstüne: keşif günde en çok 8 saat (oyunun kuralı). Oyuncu her gün hakkını tam kullanır: önce iki kez 4 saat (tek seferde 8 saatten verimli), sığmazsa 1 saat, 15 dakika.
G='/dev/shm/k/oy_b/s/'
s=open(G+'Politika.cs',encoding='utf-8',newline='').read()
def d(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
d('foreach(var (ka,kd) in new[]{("k8",480),("k4",240),("k1",60),("k15",15)}) if(kd<=bos+(ka=="k4"?pay:0)){ if(Olur(Yap("kesif.start","dur",ka))){ kesB++; kesDk+=kd; if(t+kd*60000L>son) kesSon=t+kd*60000L; } break; } }',
  'double kal=KesKal(); foreach(var (ka,kd) in new[]{("k4",240),("k1",60),("k15",15)}) if(kd<=kal&&kd<=bos+(ka=="k4"?pay:0)){ if(Olur(Yap("kesif.start","dur",ka))){ kesB++; kesDk+=kd; KesYaz(kd); if(t+kd*60000L>son) kesSon=t+kd*60000L; } else kesRet++; break; } }')
d('   long kesSon=0;\n','''   long kesSon=0; internal int kesRet=0; readonly SortedDictionary<string,double> kesGun=new(StringComparer.Ordinal);
   // Kalan süre oyunun kendi sayacından okunur; yeni günde sayaç ilk işlemle sıfırlanır.
   double KesKal()=>O(p,"daily","day").Sayi==Cagir(K._content_dayKey,(double)t).Sayi?Cagir(K._kesif_kesifKalanMs,p).Sayi/60000:480;
   void KesYaz(double kd){ string g=N(O(p,"daily","day").Sayi); kesGun[g]=(kesGun.TryGetValue(g,out var e)?e:0)+kd; double oy=S_(O(p,"daily"),"kesifDk"); if(oy>480||oy!=kesGun[g]){ Console.WriteLine($"KURAL_BOZULDU keşif {g}: oyun {oy}, oyuncu {kesGun[g]}"); Environment.Exit(8); } }
''')
d('"\\"gun65\\":"+gun65,','"\\"gun65\\":"+gun65,"\\"kesRet\\":"+kesRet,"\\"kesGun\\":{"+string.Join(",",kesGun.Select(x=>"\\""+x.Key+"\\":"+N(x.Value)))+"}",')
open(G+'Politika.cs','w',encoding='utf-8',newline='').write(s)
