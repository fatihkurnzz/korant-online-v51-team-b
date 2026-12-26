# kur08.py'den sonra: zayıf benzer takıların ölçümünü ve notunu 08_DENGE.md'ye ekler (iki kez çalışırsa bir şey değişmez)
f='../devir/belge/08_DENGE.md'; s=open(f).read()
if '## Zayıf benzer takılar nereye' not in s:
    m="## PvP: takım savaşı (4'e 4, Anıt kuralları)"; b='- **B. Önceki ölçümden kalanlar:**'; assert s.count(m)==1 and s.count(b)==1
    s=s.replace(m,open('ek08_benzer.md').read()+m).replace(b,'- Bu ölçümden sonra eklenen 126 zayıf takı (`03_ESYALAR.md` 3.14) bu bölümde yalnız "Zayıf benzer takılar nereye oturuyor" başlığında vardır; aşağıda geçen "68 takı" onlardan öncesidir.\n'+b); open(f,'w').write(s)
