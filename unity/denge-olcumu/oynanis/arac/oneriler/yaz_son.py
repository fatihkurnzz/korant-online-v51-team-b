from rapor_son import *
import re
S='/tmp/claude-0/s/333146627877/scratchpad/'
P=[ts(y) for y in Y]; C=[r for a,_ in P for r in a]; Q=[r for _,b in P for r in b]
assert len(C)==len(Q)==32 and all(ilk(r,65,'dk') for r in Q)
sc,sq=ts('sur'); a,b=s45(C),s45(Q); u=lambda R_,x,y_:f1(yen(R_,x,y_)); o7=lambda R_:[r for r in R_ if r['y']!='sur']
t17=lambda R_:sum(tur(ilk(r,45,'esya')['wr'])=='17' for r in R_); dk=lambda R_:f"{med([ilk(r,65,'dk') for r in R_]):.0f}"
par=R.parcat().replace('| Bugün | Yayılmış hâli |','| Önce | Şimdi |')
KY={'sur':'**Tek kaybeden.** Sv 30–45 arasında 4 karakter önce toplam 9 kez yeniliyordu, şimdi 37 kez. Sv 20–29 arası aynı, Sv 46’dan sonra hiç yenilmiyor. Dördü de Sv 30’da Süvari Kılıcı’nda kalıyor; önceden ikisi Satır Balta kullanıyordu.',
 'yaran':'45 silahını dört karakterden üçü takıyor, önceden hiçbiri takmıyordu. Hiç yenilmiyor.','agu':'Dördü de 45 silahını takıyor. Hiç yenilmiyor.',
 'nisanci':'İkisi 45 yayını takıyor, Sv 42 civarında daha iyisini buluyor. Yenilgisi artmadı.','otaci':'45 silahını yalnız biri takıyor. Yenilgisi 6,0’dan 8,2’ye çıktı; artışın çoğu tek karakterden geliyor, şans olabilir.',
 'bozan':'İkisi 45 silahını takıyor. Yenilgisi aynı.','alaz':'Dördü de Vaha Asası’nı takıyor. Sv 40’ta %20 daha zayıf, yine de yalnız bir kez yenildi.','boran':'Dördü de Vaha Asası’nı takıyor. Hiç yenilmiyor.'}
m=f'''# Oyunun son hâli: 15 seti yayıldı, 17 silah nadirleşti

> 29 Aralık 2026. Bu iki karar artık **oyunda**. Akıncı Mızrağı eklenmedi, ilk bölge bosslarına dokunulmadı.

### Kısaca

- **45 silahı artık işe yarıyor.** Takan karakter 28’de {a['tak']}’dan {b['tak']}’ye çıktı.
- **17 güçlü silah gerçekten nadir.** Sv 45’te onlardan birini kullanan 32’de {t17(C)}’den {t17(Q)}’ye indi.
- **15 seti {R.t15(T)[0]}. dakika yerine {R.t15(A)[0]}. dakikada bitiyor,** Sv {R.t15(T)[1]} yerine Sv {R.t15(A)[1]}’da. İlk bölge zorlaşmadı: Sv 1–19’da karakter başına yenilgi {u(C,0,20)} → {u(Q,0,20)}.
- **Tek sorun Sur Bekçisi.** Sv 20–65 arasında karakter başına {u(sc,20,99)} yerine {u(sq,20,99)} kez yeniliyor; artışın hepsi Sv 30–45 arasında. Öteki yedi uzmanlıkta {u(o7(C),20,99)} → {u(o7(Q),20,99)}.
- **Sv 65’e varış neredeyse aynı:** {dk(C)} dakika yerine {dk(Q)} dakika.

### Nasıl ölçüldü

8 uzmanlık, her birinden 4 karakter, Sv 1’den 65’e; toplam 32 karakter, hepsi 65’e vardı. Ölçüm oyunun bugünkü kodundan derlendi, deneme anahtarı yok. “Önce” aynı 32 karakterin bu iki karardan önceki koşusudur. Evcil hayvan yok, Örs düşük riskli kullanılıyor. Yenilgi, karakter başına ortalamadır.

Uzmanlık başına yalnız 4 karakter var; Sur Bekçisi’nin yenilgisi, 45 silahı ve Sv 10 gücü dışındaki farklar şans olabilir. Sv 65’teki güç farkları da böyledir.

### Bütün sınıflar

{tablo()}

Ortalama güç farkı: '''+', '.join(f"Sv {k} {yz(G(Q,C,k))}" for k in(10,15,20,30,40,50,65))+f'''.

### 45 silahı ve 17 silah

{nadir().replace('%-','−%')}

### 15 setinin parçaları hangi seviyede geliyor

{par}

### Sınıf sınıf
'''
for y in Y: m+=f"\n#### {SIN[y]} · {AD[y]}\n\n{KY[y]}\n\n{kart(y)}\n"
m+='''
### Açık kalan

Sur Bekçisi Sv 30–45 arasında zorlanıyor. Araya mızrak ya da kalkan eklemek denendi; mızrağı kullanıcı istemedi, kalkan yetmedi. Sonra canavara özel bir saldırı (Omuz Darbesi) eklendi; sonucu omuz_darbesi.md dosyasında.
'''
open(S+'oynanis/oneri/1den65e_son_hal.md','w',encoding='utf-8').write(m)
if '--belge' in sys.argv:
    oku_=lambda p:open(p,encoding='utf-8').read(); yaz=lambda p,s:open(p,'w',encoding='utf-8').write(s)
    p=S+'devir/belge/11_OYNANIS.md'; s=oku_(p); s=re.sub(r'<!--sonhal-bas-->.*?<!--sonhal-son-->\n\n','',s,flags=re.S)
    k='<!--oneriler-bas-->'; assert s.count(k)==1; s=s.replace(k,'<!--sonhal-bas-->\n#'+m.rstrip()+'\n<!--sonhal-son-->\n\n'+k)
    e='> Yalnız test kopyasında denendi, oyunda hiçbir şey değişmedi. Oranları ve çarpanları ben seçtim, karar kullanıcının; kendiliğinden uygulama.'
    y_='> 28 Aralık denemesi, test kopyasında yapıldı. Kullanıcı 29 Aralık’ta karar verdi: 15 seti yayıldı ve 17 silah 100 kat nadir oldu, ikisi de oyunda. Boss güçlendirmesi uygulanmadı. Buradaki “Bugün”, bu kararlardan önceki oyundur; geçerli sonuçlar yukarıdaki “Oyunun son hâli” bölümündedir.'
    if y_ not in s: assert s.count(e)==1; s=s.replace(e,y_)
    e='### Öneri (onaylanmadı)'; y_='### O günkü öneri (ilk ikisi uygulandı, boss uygulanmadı)'
    if y_ not in s: assert s.count(e)==1; s=s.replace(e,y_)
    e='Buradaki sorunların hiçbiri düzeltilmedi ve düzeltme kararı verilmedi.'; y_='15 setinin yayılması ve 17 silahın nadirleşmesi dışında buradaki sorunların hiçbiri düzeltilmedi ve düzeltme kararı verilmedi.'
    if y_ not in s: assert s.count(e)==1; s=s.replace(e,y_)
    e='**Astra için not:** 28 Aralık 2026 denemesi. Yalnız bugünkü oyunun nasıl davrandığını gösterir.'; y_='**Astra için not:** 28 ve 29 Aralık 2026 denemeleri. Yalnız oyunun nasıl davrandığını gösterir.'
    if y_ not in s: assert s.count(e)==1; s=s.replace(e,y_)
    yaz(p,s)
