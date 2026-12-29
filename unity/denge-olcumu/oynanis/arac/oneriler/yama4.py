# Deneme mızrağı (yalnız ölçüm kopyası): YENI="35|70 73 77 80 83 87 92 99" verilirse w:spear1:4:1 tabloya girer
import re,json
M='/dev/shm/k/oy_gs/s4/motor/'
def oku(f): return open(f,encoding='utf-8',newline='').read()
def yaz(f,s): open(f,'w',encoding='utf-8',newline='').write(s)
def bir(s,a,b): assert s.count(a)==1,(a[:80],s.count(a)); return s.replace(a,b)
f=M+'EsyaTablosu.cs'; s=oku(f)
s=bir(s,"foreach(string ham in metin.Split('\\n'))","string yeni=Environment.GetEnvironmentVariable(\"YENI\"); string mt=metin; if(yeni!=null){ var yp=yeni.Split('|'); int yi=mt.IndexOf(\"w:spear1:4 \",StringComparison.Ordinal),yj=mt.IndexOf('\\n',yi); mt=mt.Substring(0,yj+1)+\"w:spear1:4:1 | spear1 | \"+yp[0]+\" | - | atk \"+yp[1]+\"\\n\"+mt.Substring(yj+1); }\n            foreach(string ham in mt.Split('\\n'))"); yaz(f,s)
f=M+'EsyaKatalogu.cs'; s=oku(f); s=bir(s,'"w:staff:4:1","w:staff:4:2" };','"w:staff:4:1","w:staff:4:2","w:spear1:4:1" };'); yaz(f,s)
def js(f,ad,fn):
    s=oku(f); m=re.search(r'('+ad+r'\(\) => JsonOku\()("(?:[^"\\]|\\.)*")(\))',s); v=json.loads(json.loads(m.group(2))); fn(v); yaz(f,s[:m.start(2)]+json.dumps(json.dumps(v,ensure_ascii=False,separators=(',',':')),ensure_ascii=False)+s[m.end(2):])
js(M+'Kurallar_items_var.cs','Veri_items_var_W_VAR_1',lambda v:v.setdefault('spear1',{}).setdefault('4',[]).append(['Raider Spear','guc']))
js(M+'Kurallar_OyunDunyasi.cs','Veri_OyunDunyasi_turkceEsyaAdlari_2',lambda v:v.update({'w:spear1:4:1':'Deneme Mızrağı'}))
