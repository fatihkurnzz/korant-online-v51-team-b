# Yalnız ölçüm kopyası: gözcüler (hayvan, GSYOK) ve öneri anahtarları. Anahtar verilmezse oyunun aynısı.
G='/dev/shm/k/oy_gs/s/'
def d(f,*c):
    s=open(G+f,encoding='utf-8',newline='').read()
    for a,b in c: assert s.count(a)==1,(f,a[:90],s.count(a)); s=s.replace(a,b)
    open(G+f,'w',encoding='utf-8',newline='').write(s)
B='if(System.Environment.GetEnvironmentVariable("PETSIZ")!=null && Olur(%s)){ System.Console.WriteLine("PET_VAR "+Oku(%s,"name")); System.Environment.Exit(9); }'
d('motor/Kurallar_ahir.cs',*[('%s = Cagir(_ahir_activeCompanion, %s);'%(c,p),'%s = Cagir(_ahir_activeCompanion, %s);\n            '%(c,p)+B%(c,p)) for c,p in(('z35_c','z34_p'),('z39_c','z38_p'))])
d('motor/Kurallar_GorevSeti.cs',('            if(sinif==null) return l;','            if(sinif==null || System.Environment.GetEnvironmentVariable("GSYOK")!=null) return l;'))
