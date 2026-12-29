# Onaylanan tek ara mızrağı oyuna yazar (bir kez). Kullanım: silah_ekle.py <seviye> "<atk 8 sayı>" "<Türkçe ad>" "<İngilizce ad>" [kök]
import re,json,sys
sv,atk,tr,en=sys.argv[1:5]; P=(sys.argv[5] if len(sys.argv)>5 else '/tmp/claude-0/s/555753596084/scratchpad/Korant105/').rstrip('/')+'/'; M=P+'Assets/Scripts/Motor/'; K='w:spear1:4:1'
assert len(atk.split())==8
def oku(f): return open(f,encoding='utf-8',newline='').read()
def yaz(f,s): open(f,'w',encoding='utf-8',newline='').write(s)
def bir(s,a,b): assert s.count(a)==1,(a[:80],s.count(a)); return s.replace(a,b)
f=M+'EsyaTablosu.cs'; s=oku(f); assert K+' ' not in s; m=re.search(r'(?m)^w:spear1:4 \|.*$',s); e=m.end()-(s[m.end()-1]=='\r'); nl='\r\n' if '\r\n' in s else '\n'
s=s[:e]+nl+f'{K} | spear1 | {sv} | - | atk {atk}'+s[e:]; s=bir(s,'129 silah ve kalkanın','130 silah ve kalkanın'); yaz(f,s)
f=M+'EsyaKatalogu.cs'; s=oku(f); s=bir(s,'129 silah ve kalkan,','130 silah ve kalkan,'); s=bir(s,'"w:staff:4:1","w:staff:4:2" };','"w:staff:4:1","w:staff:4:2","w:spear1:4:1" };'); yaz(f,s)
def js(f,ad,fn):
    s=oku(f); m=re.search(r'('+ad+r'\(\) => JsonOku\()("(?:[^"\\]|\\.)*")(\))',s); v=json.loads(json.loads(m.group(2)))
    d=lambda v:json.dumps(json.dumps(v,ensure_ascii=False,separators=(',',':')),ensure_ascii=False); assert d(v)==m.group(2),ad; fn(v); yaz(f,s[:m.start(2)]+d(v)+s[m.end(2):])
def var(v): L=v.setdefault('spear1',{}).setdefault('4',[]); assert not L; L.append([en,'guc'])
def trad(v): assert K not in v and tr not in v.values(); v[K]=tr
js(M+'Kurallar_items_var.cs','Veri_items_var_W_VAR_1',var); js(M+'Kurallar_OyunDunyasi.cs','Veri_OyunDunyasi_turkceEsyaAdlari_2',trad); js(M+'Kurallar_Duzenleyici.cs','Veri_Duzenleyici_turkceEsyaAdlari_1',trad)
f=P+'Assets/Scripts/Savas/Saf/BenzerTaki.cs'; s=oku(f); s=bir(s,'"w:mace:1" => "w:mace:2", "w:mace:3" => "w:mace:2",','"w:mace:1" => "w:mace:2", "w:mace:3" => "w:mace:2", "'+K+'" => "w:spear1:4",'); yaz(f,s)
f=P+'Assets/_Korant/Arayuz/Resources/KorantArayuz/rehber.json'; s=oku(f); a='Kanatlı Mızrak'; print('rehberde Kanatlı Mızrak:',s.count(a)); 
if s.count(a)==1: s=s.replace(a,a+' · '+tr); json.loads(s); yaz(f,s)
print('tamam')
