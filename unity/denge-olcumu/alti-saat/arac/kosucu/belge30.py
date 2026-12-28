S='/tmp/claude-0/s/333146627877/scratchpad/'; D=S+'devir/'
def ekle(p,sonra,metin,im):
    s=open(p).read()
    if im in s: i=s.index('**'+im); j=s.index('\n\n',i)+2; s=s[:i]+s[j:]
    assert s.count(sonra)==1,(p,s.count(sonra)); s=s.replace(sonra,sonra+metin,1); open(p,'w').write(s); print('eklendi',p)
N='''**Düzeltme (28 Aralık gecesi):** Bu belgedeki "Büyücü Yaman'da ve Kule'de geride" sonucu büyük ölçüde ölçümden geliyordu. Yapay oyuncunun hazır kurulumu büyücüye hiç Can puanı vermiyor. Puanların üçte biri Can'a verilince, oyunda hiçbir şey değişmeden, Alazcı Yaman'da %44'ten %90'a, Boran %52'den %92'ye çıktı. %s Kule 60'ta da %8–10'dan %65–71'e çıktılar. Kule'nin 80. katını sıradan eşyayla yine geçemiyorlar, ama Sur Bekçisi ve Otacı da geçemiyor. Ayrıntı 11. bölümde.

'''
B=D+'belge/'
ekle(B+'10_ONERI.md','oyuncuya açma.\n\n',N.replace('%s',"Büyücüye yaratık karşısında ek can veren öneri bu yüzden, bu düzeltmeyle yeniden ölçülmeden uygulanmamalı."),'Düzeltme (28 Aralık gecesi)')
ekle(B+'08_DENGE.md','metindeki "sen" kullanıcıdır.\n\n',N.replace('%s ',''),'Düzeltme (28 Aralık gecesi)')
Q=D+'depo/unity/denge-olcumu/oneri/yeniden_28aralik.md'
ekle(Q,'# Denge ölçümünün tekrarı (28 Aralık 2026)\n\n',N.replace('%s ','').replace('Ayrıntı 11. bölümde.','Ayrıntı `../alti-saat/rapor.md` içinde.').replace('Bu belgedeki','Aşağıdaki'),'Düzeltme (28 Aralık gecesi)')
p=B+'07_ACIK_SORULAR.md'; s=open(p).read().rstrip('\n').split('\n'); s=[l for l in s if not l.startswith('15. **Gece')]
s.append("15. **Gece testinin dokuz önerisi (28 Aralık):** 11. bölümün sonundaki liste. Hiçbiri uygulanmadı ve onaylanmadı. Hangileri yapılsın? En etkilisi, Sv 19–20 ve 62–63'teki gizli çarpan sıçramalarının yumuşatılması. Yapay büyücülere Can puanı verilmesi de bu listede."); open(p,'w').write('\n'.join(s)+'\n')
# DEVAM madde 30 (iki kopya aynı)
M='''30. **Büyük denge testi yapıldı (28 Aralık gecesi, kullanıcı istedi).** Kullanıcı uyurken yaklaşık @TOP@ savaş: her seviye (2–65), her eşya, her yetenek, artılar, nitelik puanı, 4'e 4 ve gizli çarpanlar. Hiçbir testte evcil hayvan yok. Özet: 1'e 1'de Boran Bilgesi %11, Zırh Yaran ve Ağu Ustası %73. Sv 19–20 ve 62–63'teki büyük sıçramalar gizli çarpanlardan geliyor. Sv 2–9'da (uzmanlıktan önce) Büyücü 1'e 1'in %98'ini, Şifacı %15'ini kazanıyor; Meydan Sv 12'de açıldığı için oyunda görünmüyor, Sv 10'dan sonra gizli çarpan büyücüyü bastırıyor. 4'e 4'te Sur Bekçisi iki savaşta da güçlü, Boran Bilgesi Anıt'ta, Alazcı Sancak'ta önde, Zırh Yaran en sonda. **Önceki raporlardaki "büyücü Yaman'da geride" sonucu düzeltildi:** yapay oyuncunun hazır kurulumu büyücüye hiç Can puanı vermiyordu; Can verilince Yaman'da %90'ı geçiyorlar. Bu yüzden büyücüye yaratık karşısında ek can öneren eski madde yeniden ölçülmeden uygulanmamalı. Rapor ve ham veri: `../denge-olcumu/alti-saat/`. **Oyunda hiçbir ayar değişmedi; dokuz önerinin hepsi kullanıcının kararını bekliyor.**
'''
import subprocess,re
top=re.search(r'toplam ([\d.]+) savaş',open(S+'denge6/rapor6.md').read())[1]; M=M.replace('@TOP@',top)
for p in(D+'depo/unity/yetenek-duzenleme/DEVAM.md',S+'agac/yedek3/unity/yetenek-duzenleme/DEVAM.md'):
    L=open(p).read().split('\n'); L=[l for l in L if not l.startswith('30. ')]; i=max(k for k,l in enumerate(L) if l.startswith('29. ')); L.insert(i+1,M.rstrip('\n')); open(p,'w').write('\n'.join(L))
# depo2 rapor + OKU
A='/dev/shm/k/b6/depo2/unity/denge-olcumu/alti-saat/'
import shutil
shutil.copy(S+'denge6/rapor6.md',A+'rapor.md'); shutil.copy(S+'denge6/rapor6.html',A+'rapor.html')
open(A+'OKU.md','w').write(f'''# Büyük denge testi (28 Aralık 2026 gecesi)

{top} savaş. Hiçbir oyun ayarı değişmedi, hiçbir testte evcil hayvan yok. Sonuçlar ve öneriler: `rapor.md` (aynısı `rapor.html`).

- `ham_*.tar.xz`: ham savaş sonuçları ve 64 karakterin günlükleri. `ilerleme.txt`: koşulan işler ve süreleri.
- `arac/`: ölçüm kaynağı. `Don_bst.cs`, büyücü ve Şifacının puan dağılımını değiştirebilen kopyadır; o ayar verilmezse `Don.cs` ile aynı sonucu verir.
- `arac/kosucu/`: kuyruk ve yapay oyuncu, `arac/cozum/`: çözümleme, `arac/rapor/`: tablolar, metin ve sayı denetimi (`denetle6.py`). Yollar o oturumun geçici klasörüne bakar.
- 64 karakterin ayrı raporu: `../oynanis/1den65e_ve_savaslar.md`.
''')
p=D+'depo/unity/denge-olcumu/OKU.md'; s=open(p).read(); a='**Güncel ölçüm `tekrar/` klasöründe.** Bu klasördeki dosyalar ilk turdur, karşılaştırma için durur.'
if a in s: s=s.replace(a,'**En güncel ve en geniş ölçüm `alti-saat/` klasöründe** (28 Aralık gecesi). Önceki turlar `tekrar/`, `carpansiz/` ve `oneri/` klasörlerinde. Bu klasörün kökündeki dosyalar ilk turdur, karşılaştırma için durur.'); open(p,'w').write(s)
