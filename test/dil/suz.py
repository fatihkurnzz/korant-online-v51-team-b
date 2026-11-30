# F-004: dil.js çıktılarını (iki halk) birleştirir; Türkçe kalan her metinden izinli özel adları çıkarır ve geriye
# Türkçe harf kalanları "şüpheli" olarak yazar. Kullanım: python3 test/dil/suz.py <dil_sancak.json> <dil_ocak.json> [--hepsi]
# Özel adlar (kural: Türkçe kalır, kusur değildir): para (Akçe, Yakut), unvan/yer/kişi/boss/eşya adları, rütbe adları,
# sunucu Ares, Korant Online, Elentha, Kragmir, Vahran, dil seçicideki "Türkçe", yapay oyuncu adları ve sohbet satırları.
# --json <dosya>: kalan her metni gerekçesiyle yazar (test/dil/F004_KALAN.json biçimi).
import json, re, sys
ADLAR = ['Akçe', 'Yakut', 'Başbuğu', 'Başbuğ', 'Otağ', 'Elentha', 'Kragmir', 'Vahran', 'Demirdiş', 'Tepegöz', 'Türkçe',
         'Kragmir Dağ Salonları', 'Elentha Ak Kuleleri', 'Ak Kuleler', 'Yerkıran', 'Vahran Ovası', 'Kül Geçidi',
         'Kızıl Bahar Meydanı', 'Sisli Çukur', 'Yalın', 'Onbaşı', 'Çavuş', 'Yüzbaşı', 'Binbaşı', 'Korant Online',
         'Dağ Salonlar']  # son: 200 karakterde kesilmiş "Kragmir Dağ Salonları"
OYUNCU_ICINDE = re.compile(r'\b[A-ZÇĞİÖŞÜ][a-zçğıöşü]+[A-ZÇĞİÖŞÜ][a-zçğıöşü]+\b')
AD = re.compile('|'.join(sorted(map(re.escape, ADLAR), key=len, reverse=True)))
OYUNCU = re.compile(r'^[A-ZÇĞİÖŞÜ][a-zçğıöşü]+[A-ZÇĞİÖŞÜ][a-zçğıöşü]+$')  # yapay oyuncu adı: KızılErdem, TunçŞahin
TR = re.compile('[çğıöşüÇĞİÖŞÜ]')
dosyalar = [a for i, a in enumerate(sys.argv[1:], 1) if not a.startswith('--') and sys.argv[i - 1] != '--json']
hepsi, nerede = [], {}
for f in dosyalar:
    d = json.load(open(f, encoding='utf8'))
    for e in d['ekran']:
        for t in e['tr']:
            if t not in nerede: hepsi.append(t); nerede[t] = []
            nerede[t].append(d['race'] + ':' + e['e'])
supheli, neden = [], {}
for t in hepsi:
    g = t.split(': ', 1)[1] if t.startswith('@') else t
    ekr = {x.split(':')[1] for x in nerede[t]}
    if OYUNCU.match(g): neden[t] = 'yapay oyuncu adı (özel ad)'; continue
    if not TR.search(AD.sub('', g)): neden[t] = 'özel ad(lar) Türkçe kalır: ' + ', '.join(sorted(set(AD.findall(g)))); continue
    if not TR.search(AD.sub('', OYUNCU_ICINDE.sub('', g))): neden[t] = 'cümle çevrili; Türkçe harf yalnız yapay oyuncu adında'; continue
    if ekr <= {'chatOpen', 'chatMenu'}: neden[t] = 'yapay oyuncunun sohbet satırı: oyuncu metni, sohbet çevrilmez (i18n.js SKIP_SEL)'; continue
    if g.startswith('“') and ekr <= {'otag', 'otagMenu'}: neden[t] = 'Başbuğ adayının kendi sözü: oyuncu metni (.cslo, i18n.js SKIP_SEL; denemede yapay aday)'; continue
    supheli.append(t)
print(json.dumps({'toplam': len(hepsi), 'supheli': len(supheli)}, ensure_ascii=False))
for t in (hepsi if '--hepsi' in sys.argv else supheli): print(t, '   <-', ' '.join(sorted(set(nerede[t])))[:120], '' if t in supheli else ' [' + neden[t] + ']')
if '--json' in sys.argv:
    out = [{'metin': t, 'neden': neden.get(t, 'ŞÜPHELİ: gözden geçir'), 'ekran': sorted(set(nerede[t]))} for t in hepsi]
    open(sys.argv[sys.argv.index('--json') + 1], 'w', encoding='utf8').write(json.dumps(out, ensure_ascii=False, indent=1) + '\n')
