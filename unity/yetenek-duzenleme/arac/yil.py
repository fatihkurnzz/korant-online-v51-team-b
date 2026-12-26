import re,os
A='/tmp/claude-0/s/333146627877/scratchpad/agac/';s=open(A+'gor.py').read();exec(s[:s.index("M='Scripts/Motor")])
d('Scripts/Motor/BeceriAdlari.cs',('"yay8" => "Buz Oku"','"yay8" => "Yıldırım Oku"'))
d('Scripts/Motor/Kurallar_skills.cs',('D("Ice Arrow"), D("enemy"), D(3d), D("arrow"), Dizi(Cagir(_skills_d, D(1.4d), _skills_ICE), Cagir(_skills_st, D("spdDown"), D(2d), D(0.7d)))','D("Lightning Arrow"), D("enemy"), D(3d), D("arrow"), Dizi(Cagir(_skills_d, D(1.4d), _skills_BOLT), Cagir(_skills_st, D("stun"), D(1d), D(0.3d)))'))
d('Scripts/Savas/Saf/Cizelge/BeceriUnsuru.cs',(' or "x_frost" or "yay8" => "ice"',' or "x_frost" => "ice"'),('"yildirim8" or "yildirim9" => "bolt"','"yildirim8" or "yildirim9" or "yay8" => "bolt"'),('(ateş oku, buz oku, buzlu bıçak)','(ateş oku, yıldırım oku, buzlu bıçak)'))
d('_Korant/Savas/Efekt/efekt_eslemesi.json',('"anahtar": "vurus:yay8",\n   "tanim": "vurus.ok",\n   "renk": "#6fd0ff"','"anahtar": "vurus:yay8",\n   "tanim": "vurus.ok",\n   "renk": "#ffe45c"'))
f='_Korant/Savas/Efekt/EfektKatalogu.asset';s=open(f,encoding='utf-8').read();i=s.index('  - anahtar: vurus:yay8');j=s.index('  - anahtar: hazirlik:yay9');b=s[i:j]
d(f,(b,b.replace('{r: 0.43529412, g: 0.8156863, b: 1, a: 1}','{r: 1, g: 0.89411765, b: 0.36078432, a: 1}')))
f='_Korant/Savas/Arayuz/SavasHudAyarlari.asset';s=open(f).read();g=re.search(r'- id: nisanci_um1\n    sprite: \{fileID: 21300000, guid: (\w+)',s).group(1)
d(f,('  - id: yay8\n    sprite: {fileID: 21300000, guid: 0054242c5526f9671972bf6cedb238af','  - id: yay8\n    sprite: {fileID: 21300000, guid: '+g))
