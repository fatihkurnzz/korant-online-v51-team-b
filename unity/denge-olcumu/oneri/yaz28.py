import json,glob,io,contextlib
src=open('bal28.py').read()
with contextlib.redirect_stdout(io.StringIO()) as c: exec(src)
KA=dict(sur='Sur Bekçisi (tank)',yaran='Zırh Yaran (balta)',agu='Ağu Ustası (hançer)',nisanci='Keskin Nişancı (yay)',otaci='Otacı (güçlendirici)',bozan='Büyübozan (zayıflatıcı)',alaz='Alazcı (ateş)',boran='Boran Bilgesi (yıldırım)')
n=sum(1 for d in('acik','hepsi','sinif') for f in glob.glob(f'/dev/shm/k/m/h/y28_{d}/**/*.jsonl',recursive=True) for l in open(f) if l.startswith('{'))
g=lambda *k:f"%{T['eski'][k]:.0f} → %{T['yeni'][k]:.0f}"
def tb(s,e): return '| | '+' | '.join(s)+' |\n|'+'---|'*(len(s)+1)+'\n'+'\n'.join(f'| {KA[y]} | '+' | '.join(g(*k,y) for k in e)+' |' for y in Y)
N={k:sum(1 for f in glob.glob(f'/dev/shm/k/m/h/{k}/dnp*.jsonl') for l in open(f)) for k in('y28_acik',)}
FF=[f for f in F if f[1][0]!='pve']; FP=[f for f in F if f[1][0]=='pve']; o=lambda L:f'{sum(f[0] for f in L)/len(L):.1f}'.replace('.',',')
print(f'''# Denge ölçümünün tekrarı (28 Aralık 2026)

Devirden önce PvE, 1'e 1 ve 4'e 4 ölçümlerini bugünkü kodla ve yeni rastgele sayılarla baştan koştum: {n:,} savaş. Burada bütün karakterler eşit eşya alıyor; kendi emeğiyle büyüyen karakterlerin sonuçları ayrı raporda.
'''.replace(',','.',1) if 0 else f'''# Denge ölçümünün tekrarı (28 Aralık 2026)

Devirden önce PvE, 1'e 1 ve 4'e 4 ölçümlerini bugünkü kodla ve yeni rastgele sayılarla baştan koştum: {format(n,",").replace(",",".")} savaş. Burada karşılaşan karakterlerin eşya düzeyi eşit. Kendi emeğiyle büyüyen karakterlerin sonuçları ayrı raporda.

## Sonuç

- **Denge değişmedi.** 27 Aralık ölçümüyle fark 1'e 1 ve 4'e 4'te ortalama {o(FF)} puan, PvE'de {o(FP)} puan. İkisi de şans payının içinde.
- **Köz ve Örs kuralı savaşları etkilemedi.** Eski savaşlardan seçilen 10 parçayı bugünkü kodla aynı sayılarla oynattım, sonuçlar birebir aynı çıktı.
- **Sorunlar yerinde duruyor:** Boran Bilgesi 1'e 1'de çok zayıf ama Anıt'ta açık ara birinci. Zırh Yaran ve Ağu Ustası 1'e 1'de güçlü, takımda zayıf. Büyücüler Yaman'da geride.
- **Oyunda hiçbir ayar değişmedi.** 27 Aralık'ta yazdığım öneriler hâlâ kararını bekliyor.

## Bugünkü oyun, kazanma oranları (27 Aralık → 28 Aralık)

{tb(["1'e 1, iyi normal","1'e 1, eşsiz +5","4'e 4 Anıt","4'e 4 Sancak"],[('1e1','bugün','iyi'),('1e1','bugün','essiz'),('4e4','bugün','anit'),('4e4','bugün','banner')])}

> Yanılma payı 1'e 1'de yaklaşık ±3 puan, 4'e 4'te ±4–7 puan. Sancak yalnız Sv 46 ve üstünde.

## Gizli çarpanlar kapalıyken

{tb(["1'e 1, iyi normal","1'e 1, eşsiz +5","4'e 4 Anıt","4'e 4 Sancak"],[('1e1','çarpansız','iyi'),('1e1','çarpansız','essiz'),('4e4','çarpansız','anit'),('4e4','çarpansız','banner')])}

## Yaratığa karşı, Sv 65

{tb(["Çetin, iyi normal","Yaman, iyi normal","Kule 60, iyi normal","Kule 100, iyi normal","Kule 100, eşsiz +5"],[('pve','bugün','iyi cetin'),('pve','bugün','iyi yaman'),('pve','bugün','iyi kule60'),('pve','bugün','iyi kule100'),('pve','bugün','essiz kule100')])}

> Bu tabloda her hücre 24 savaş, o yüzden 10–20 puanlık oynamalar şanstan olabilir. Sv 65'in altındaki bölümler iki ölçümde de neredeyse hep kazanıldı.
''')
