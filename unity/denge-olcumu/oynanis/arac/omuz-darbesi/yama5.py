# ölçüm kopyası: KAYITYOL = başka kayıt dosyası; TEKOTUR=1 = günün dört oturumu art arda, ara vermeden
G='/dev/shm/k/oy_gs/s5/'
def d(f,a,b):
    s=open(G+f,encoding='utf-8',newline='').read(); assert s.count(a)==1,(f,a[:60],s.count(a)); open(G+f,'w',encoding='utf-8',newline='').write(s.replace(a,b))
d('Cekirdek.cs','File.ReadAllText(S0+"devir/kayitlar.json")','File.ReadAllText(Environment.GetEnvironmentVariable("KAYITYOL")??(S0+"devir/kayitlar.json"))')
d('Politika.cs','long[] sa={0,5*3600000L,(long)(10.5*3600000),(long)(14.5*3600000)};','long[] sa=Environment.GetEnvironmentVariable("TEKOTUR")=="1"?new long[]{0,0,0,0}:new long[]{0,5*3600000L,(long)(10.5*3600000),(long)(14.5*3600000)};')
