# metin_arti9.py'den sonra çalışır: 4'e 4 bölümünü akıllı oyunculu yeni ölçümle değiştirir (tablolar ve D.* sayıları dort_rapor.py'den)
s=open('a.md').read()
def d(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
d("iki tarafı da oyunun yapay oyuncusu oynadı. Ölçüm","iki tarafı da oyunun yapay oyuncusu oynadı (4'e 4 takım savaşında ölçüm için yazılan daha akıllı bir oyuncu). Ölçüm")
d("\n- **A. Sınıflar ve eşyalar:** kurallar bir","\n**En son 4'e 4 takım savaşı baştan ölçüldü,** çünkü eski ölçümü hatalıydı: <<bin_(D.SAY)>> savaş çarpansız, aynı savaşlar bir de çarpanla; iki tarafta da akıllı oyuncu, takımda en çok bir Şifacı. Eski 4'e 4 tabloları kaldırıldı. **4'e 4 sayıları, oyunun gizli sınıf çarpanı yokmuş gibi** (istediğin gibi); oyunda çarpan hâlâ açık, iki hâl yan yana da yazıldı.\n\n- **A. Sınıflar ve eşyalar:** kurallar bir")
d("Takım savaşında ise en iyilerden (<<g('boran')>>).","4'e 4'te gizli çarpan kapalıyken ortalamaya yakın (Anıt <<D.g('anit','boran')>>, Sancak <<D.g('banner','boran')>>).")
d("- **Zırh Yaran her donanımda ortalamanın üstünde** (<<ar('yaran')>>).","- **Zırh Yaran düelloda her donanımda ortalamanın üstünde** (<<ar('yaran')>>). 4'e 4'te gizli çarpan kapalıyken Anıt'ta <<D.g('anit','yaran')>>, Sancak'ta <<D.g('banner','yaran')>>.\n- **4'e 4'te iki uzmanlık dengesiz:** Alazcı fazla güçlü (<<D.g('anit','alaz')>> ve <<D.g('banner','alaz')>>), Ağu Ustası fazla zayıf (<<D.g('anit','agu')>> ve <<D.g('banner','agu')>>). Gizli çarpan kapalı.")
i=s.index('### Gizli çarpan ne yapıyor'); j=s.index('## PvP: eşya farkı ne kadar kazandırıyor'); s=s[:i]+open('yorum/duz.md').read().strip()+'\n\n'+s[j:]
i=s.index("### Takım savaşında"); j=s.index("## PvE: tek başına")
s=s[:i]+open('yorum/dort_zayif.md').read().strip()+'\n\n'+open('yorum/dort.md').read().strip().replace('@SINIF@',open('yorum/dort_sinif.md').read().strip()).replace('@GUVEN@',open('yorum/dort_guven.md').read().strip()).replace('@KITDENE@',open('yorum/dort_kitdene.md').read().strip())+'\n\n'+s[j:]
i=s.index("2. **Boran'ın tek hedefe hasarını yükselt.**"); j=s.index('\n',i); s=s[:i]+open('yorum/dort_oneri.md').read().strip()+s[j:]
open('a.md','w').write(s)
s=open('b.md').read()
d("4'e 4 takım savaşında <<kk('anit','boran')>>.","takım savaşında <<kk('anit','boran')>> (Boran'ı oyunun hesaplı oyuncusu, öbür yedi karakteri basit kural oynadı).")
d("> Orta donanım, takım arkadaşları yapay.","> Bu tablo tek bir oyuncunun yapay arkadaşlarla yapay rakibe karşı oynaması; iki takım da akıllı oynadığında Sancak sonucu yukarıdaki 4'e 4 bölümünde.\n> Orta donanım, takım arkadaşları yapay.")
open('b.md','w').write(s)
