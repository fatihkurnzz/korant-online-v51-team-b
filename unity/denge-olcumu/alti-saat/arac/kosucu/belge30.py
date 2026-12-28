S='/tmp/claude-0/s/333146627877/scratchpad/'; D=S+'devir/'
def ekle(p,sonra,metin,im):
    s=open(p).read()
    if im in s: print('zaten var',p); return
    assert s.count(sonra)==1,(p,s.count(sonra)); s=s.replace(sonra,sonra+metin,1); open(p,'w').write(s); print('eklendi',p)
N='''**Düzeltme (28 Aralık gecesi):** Bu belgedeki "Büyücü Yaman'da ve Kule'de geride" sonucu büyük ölçüde ölçümden geliyordu. Yapay oyuncunun hazır kurulumu büyücüye hiç Can puanı vermiyor. Puanların üçte biri Can'a verilince, oyunda hiçbir şey değişmeden, Alazcı Yaman'da %44'ten %90'a, Boran %52'den %92'ye çıktı. %s Gerçek kalan eksik: sıradan eşyayla Kule'nin 80. katı. Ayrıntı 11. bölümde.

'''
B=D+'belge/'
ekle(B+'10_ONERI.md','oyuncuya açma.\n\n',N.replace('%s',"Büyücüye yaratık karşısında ek can veren öneri bu yüzden geçersizdir, uygulama."),'Düzeltme (28 Aralık gecesi)')
ekle(B+'08_DENGE.md','metindeki "sen" kullanıcıdır.\n\n',N.replace('%s ',''),'Düzeltme (28 Aralık gecesi)')
Q=D+'depo/unity/denge-olcumu/oneri/yeniden_28aralik.md'
ekle(Q,'# Denge ölçümünün tekrarı (28 Aralık 2026)\n\n',N.replace('%s ','').replace('Ayrıntı 11. bölümde.','Ayrıntı `../alti-saat/rapor.md` içinde.').replace('Bu belgedeki','Aşağıdaki'),'Düzeltme (28 Aralık gecesi)')
# DEVAM madde 30 (iki kopya aynı)
M='''30. **Büyük denge testi yapıldı (28 Aralık gecesi, kullanıcı istedi).** Kullanıcı uyurken yaklaşık @TOP@ savaş: her seviye (10–65), her eşya, her yetenek, artılar, nitelik puanı, 4'e 4 ve gizli çarpanlar. Hiçbir testte evcil hayvan yok. Özet: 1'e 1'de Boran Bilgesi %11, Zırh Yaran ve Ağu Ustası %73. Sv 19–20 ve 62–63'teki büyük sıçramalar gizli çarpanlardan geliyor. 4'e 4'te Sur Bekçisi ve büyücüler önde, Zırh Yaran en sonda. **Önceki raporlardaki "büyücü Yaman'da geride" sonucu düzeltildi:** yapay oyuncunun hazır kurulumu büyücüye hiç Can puanı vermiyordu; Can verilince Yaman'da %90'ı geçiyorlar. Bu yüzden büyücüye yaratık karşısında ek can öneren eski madde geçersiz. Rapor ve ham veri: `../denge-olcumu/alti-saat/`. **Oyunda hiçbir ayar değişmedi; dokuz önerinin hepsi kullanıcının kararını bekliyor.**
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
