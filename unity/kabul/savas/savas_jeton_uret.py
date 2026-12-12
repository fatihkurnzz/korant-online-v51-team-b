#!/usr/bin/env python3
# Savaş HUD jetonları (F1 jeton_uret.py ile aynı biçim):
#   unity/kabul/savas/.jeton_ham.json (savas_jeton_cikar.js) + <DURUM_DIZIN>/gorsel/* + <DURUM_DIZIN>/durum_ikon/* (durum_ikon_cek.js)
#   → unity/tools/savas_jetonlari.json            (bileşen → durum → parça → özellik; kaynak dosya:satır; CSS px + Unity birimi)
#   → unity/KorantKesit/Assets/_Korant/UI/Sprites/Savas/{Ortak,Elentha,Kragmir,Beceri,Durum}/   (HUD görselleri)
#   → unity/KorantKesit/Assets/_Korant/UI/dokuz_dilim.json  (YALNIZ EKLEME: mevcut girdiler korunur)
# Kullanım (depo kökünden): python3 unity/kabul/savas/savas_jeton_uret.py
import datetime, glob, hashlib, io, json, os, re, shutil, sys, tempfile

from PIL import Image

KOK = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
UNITY = os.path.join(KOK, 'unity')
OYUN = os.path.join(KOK, 'oyun-son')
DURUM = os.environ.get('DURUM_DIZIN') or os.path.join(tempfile.gettempdir(), 'korant_savas_durum')
HAM = json.load(open(os.path.join(UNITY, 'kabul', 'savas', '.jeton_ham.json'), encoding='utf-8'))
SPR_KOK = os.path.join(UNITY, 'KorantKesit', 'Assets', '_Korant', 'UI', 'Sprites', 'Savas')
SPR_ASSET = 'Assets/_Korant/UI/Sprites/Savas'
DOKUZ = os.path.join(UNITY, 'KorantKesit', 'Assets', '_Korant', 'UI', 'dokuz_dilim.json')
HALKLAR = ['Elentha', 'Kragmir']
TAHMIN = '(tahmin)'
C = 'oyun-son/js/combat.js'

# ---------------------------------------------------------------- 1. HUD görselleri (CSS + <img>)
def ad_temizle(s):
    s = s.lower()
    for a, b in (('ç', 'c'), ('ğ', 'g'), ('ı', 'i'), ('ö', 'o'), ('ş', 's'), ('ü', 'u')):
        s = s.replace(a, b)
    s = re.sub(r'(^|[-_/.@])(sancak|ocak|elentha|kragmir|ortak)(?=$|[-_/.@])', r'\1', s)
    s = re.sub(r'[^a-z0-9]+', '_', s).strip('_')
    return re.sub(r'_+', '_', s)

def kullanim_anahtari(k):
    # 'oyuncu_karti@normal.kart (Elentha) background-image' → 'oyuncu_karti@normal.kart background-image'
    return re.sub(r' \((Elentha|Kragmir)\)', '', k)

PORTRE = re.compile(r'(portre_resim|sira_seridi.*portre|parti_rayi.*portre) <img src>')
gorseller = HAM['gorseller']
# içerik görselleri (birim portreleri, ödül eşya ikonları) HUD kromu değildir: kopyalanmaz, yalnız kaynağı raporlanır
def icerik_mi(g):
    def tek(k):
        k = kullanim_anahtari(k)
        return bool(PORTRE.search(k)) or 'odul_satiri_ikon' in k or (k.startswith('beceri@') and k.endswith('ikon_resim <img src>'))
    return all(tek(k) for k in g['kullanan'])

# kullanım anahtarı → {halk: gorsel}
kullanim = {}
for anahtar, g in gorseller.items():
    if icerik_mi(g):
        continue
    for k in g['kullanan']:
        h = 'Elentha' if '(Elentha)' in k else 'Kragmir'
        kullanim.setdefault(kullanim_anahtari(k), {})[h] = anahtar

def gorsel_adi(g):
    if g.get('varlik_anahtar'):
        return ad_temizle(g['varlik_anahtar'].replace('gorsel/', ''))
    ilk = kullanim_anahtari(g['kullanan'][0])
    m = re.match(r'(\S+?)@(\S+?)\.(\S+) (.+)$', ilk)
    if m:
        return ad_temizle(f'{m.group(1)}_{m.group(3)}_{m.group(4).replace("<img src>", "resim")}')
    m = re.match(r'değişken --(\S+)', ilk)
    if m:
        return ad_temizle(m.group(1))
    return 'gorsel_' + g.get('sha1', 'x')

atama = {}  # gorsel anahtarı → (klasör, dosya)
for kk, hs in sorted(kullanim.items()):
    e, k = hs.get('Elentha'), hs.get('Kragmir')
    if e and k and e == k:
        atama.setdefault(e, ('Ortak', gorsel_adi(gorseller[e]) + '.png'))
    else:
        ad = None
        for h, a in (('Elentha', e), ('Kragmir', k)):
            if a and a not in atama:
                ad = ad or gorsel_adi(gorseller[a])
                atama[a] = (h, ad + '.png')
# çakışan adlar: farklı içerik aynı klasör/ad → sha eki
goruldu = {}
for a, (kl, ad) in list(atama.items()):
    anahtar = (kl, ad)
    if anahtar in goruldu and goruldu[anahtar] != gorseller[a].get('sha1'):
        atama[a] = (kl, ad[:-4] + '_' + gorseller[a].get('sha1', '')[:6] + '.png')
    goruldu[(kl, atama[a][1])] = gorseller[a].get('sha1')

def piksel_ozeti(im):
    im = im.convert('RGBA')
    return hashlib.sha1(im.tobytes() + repr(im.size).encode()).hexdigest()

# F1'in (tasarim jetonları) zaten içeri aldığı aynı pikselli sprite'lar yeniden kopyalanmaz: F1 yolu kullanılır
SPR_UST = os.path.dirname(SPR_KOK)
ASSETS = os.path.join(UNITY, 'KorantKesit')
F1_DIZIN = {}
for f in sorted(glob.glob(os.path.join(SPR_UST, '**', '*.png'), recursive=True)):
    if f.startswith(SPR_KOK + os.sep):
        continue
    with Image.open(f) as im:
        F1_DIZIN.setdefault(piksel_ozeti(im), f)

spritelar = {}
uretilen = set()
kopya_ozet = {}
os.makedirs(SPR_KOK, exist_ok=True)
# aynı pikseller iki halkta da kullanılıyorsa (farklı web adresinden gelse bile) Ortak klasörüne
def _kaynak(g):
    kp = os.path.join(UNITY, 'cikti', g['cikti']) if g.get('cikti') else None
    return kp if kp and os.path.exists(kp) else (g.get('dosya') if g.get('dosya') and os.path.exists(g['dosya']) else None)
_oz = {}
for a, (kl, ad) in atama.items():
    kd = _kaynak(gorseller[a])
    if kd:
        with Image.open(kd) as im:
            _oz[a] = piksel_ozeti(im)
_klasorler = {}
for a, (kl, ad) in atama.items():
    if a in _oz:
        _klasorler.setdefault(_oz[a], set()).add(kl)
for a, (kl, ad) in list(atama.items()):
    ks = _klasorler.get(_oz.get(a), set())
    if kl != 'Ortak' and ('Ortak' in ks or {'Elentha', 'Kragmir'} <= ks):
        atama[a] = ('Ortak', ad)
# gerçek bileşen kullanımı olanlar önce (yalnız CSS değişkeninde görülen aynı görsel onların dosyasını paylaşsın)
for a, (kl, ad) in sorted(atama.items(), key=lambda x: all(k.startswith('değişken') for k in gorseller[x[0]]['kullanan'])):
    g = gorseller[a]
    kaynak_png = os.path.join(UNITY, 'cikti', g['cikti']) if g.get('cikti') else None
    if kaynak_png and os.path.exists(kaynak_png):
        kaynak_dosya, yol = kaynak_png, 'unity/cikti/' + g['cikti']
    elif g.get('dosya') and os.path.exists(g['dosya']):
        kaynak_dosya, yol = g['dosya'], 'sayfadan alınan bayt (' + g.get('mime', '?') + ') → PNG'
    else:
        print('UYARI: görsel baytı yok', a, file=sys.stderr); continue
    with Image.open(kaynak_dosya) as im:
        oz, boy = piksel_ozeti(im), list(im.size)
    ortak = {'klasor': kl, 'boyut_px': boy, 'web_kaynak': a, 'varlik_anahtar': g.get('varlik_anahtar'), 'cikti': yol, 'kullanan': g['kullanan']}
    if oz in F1_DIZIN:
        f = F1_DIZIN[oz]
        spritelar[a] = dict(ortak, unity=os.path.relpath(f, ASSETS).replace(os.sep, '/'), dosya=os.path.basename(f), bayt=os.path.getsize(f),
                            f1_ortak=True, not_='F1 (tasarım jetonları) ile aynı piksel; yeniden kopyalanmadı, F1 sprite\'ı kullanılır')
        continue
    if oz in kopya_ozet:
        o = spritelar[kopya_ozet[oz]]
        spritelar[a] = dict(ortak, unity=o['unity'], klasor=o['klasor'], dosya=o['dosya'], bayt=o['bayt'], not_=f'{o["dosya"]} ile aynı piksel (farklı web adresi)')
        continue
    hedef = os.path.join(SPR_KOK, kl, ad)
    if os.path.normpath(hedef) in uretilen:  # aynı ad, farklı piksel
        ad = ad[:-4] + '_' + oz[:6] + '.png'; hedef = os.path.join(SPR_KOK, kl, ad)
    os.makedirs(os.path.dirname(hedef), exist_ok=True)
    if kaynak_dosya.endswith('.png'):
        shutil.copyfile(kaynak_dosya, hedef)
    else:
        Image.open(kaynak_dosya).save(hedef, 'PNG')
    uretilen.add(os.path.normpath(hedef)); kopya_ozet[oz] = a
    spritelar[a] = dict(ortak, unity=f'{SPR_ASSET}/{kl}/{ad}', dosya=ad, bayt=os.path.getsize(hedef))

def sprite_yolu(anahtar):
    s = spritelar.get(anahtar)
    return s['unity'] if s else None

# ---------------------------------------------------------------- 2. değer sadeleştirme (F1 jeton_uret.py ile aynı kurallar)
BLOB = re.compile(r'url\("?(blob:[^")]+|data:[^")]+)"?\)')
KENAR = ['top', 'right', 'bottom', 'left']

def px(v):
    m = re.fullmatch(r'(-?[\d.]+)px', v.strip()) if isinstance(v, str) else None
    return float(m.group(1)) if m else None

def u(v):
    p = px(v)
    return None if p is None else round(p * 2, 2)

def ozellik_sadelestir(oge):
    o = dict(oge); cik = {}
    dilim = o.pop('_unity_dilim', None)
    for k in list(o):
        if k.startswith('border-') and k.endswith('-style'):
            o.pop(k)
        elif k.startswith('border-') and k.endswith('-color') and o[k].get('hex') == '#00000000':
            o.pop(k)
    if '-webkit-text-fill-color' in o and 'color' in o and o['-webkit-text-fill-color'].get('css') == o['color'].get('css'):
        o.pop('-webkit-text-fill-color')
    if o.get('transition-duration', {}).get('css') in (None, '0s'):
        for k in ('transition-property', 'transition-timing-function', 'transition-delay'):
            o.pop(k, None)
    if 'animation-name' not in o:
        for k in [k for k in o if k.startswith('animation-')]:
            o.pop(k)
    for grup, adlar in [('border-width', [f'border-{k}-width' for k in KENAR]), ('padding', [f'padding-{k}' for k in KENAR]),
                        ('margin', [f'margin-{k}' for k in KENAR]), ('konum(top,right,bottom,left)', KENAR),
                        ('border-color', [f'border-{k}-color' for k in KENAR]),
                        ('border-radius', ['border-top-left-radius', 'border-top-right-radius', 'border-bottom-right-radius', 'border-bottom-left-radius'])]:
        var = [o.get(a) for a in adlar]
        if not any(var):
            continue
        css = [v['css'] if v else None for v in var]
        kaynaklar = sorted({v['kaynak'] for v in var if v})
        e = {'css': css if len(set(css)) > 1 else css[0], 'kaynak': kaynaklar[0] if len(kaynaklar) == 1 else kaynaklar}
        bild = next((v.get('bildirim') for v in var if v and v.get('bildirim')), None)
        if bild and grup == 'border-width':
            e['bildirim'] = bild
        uu = [u(c) if c else None for c in css]
        if any(x is not None for x in uu):
            e['unity'] = uu if len(set(uu)) > 1 else uu[0]
        if any(v and v.get('onemli') for v in var):
            e['onemli'] = True
        cik[grup] = e
        for a in adlar:
            o.pop(a, None)
    for k, v in o.items():
        e = {kk: vv for kk, vv in v.items() if kk in ('css', 'hex', 'unity', 'kaynak', 'bildirim', 'onemli', 'degiskenler', 'kalitim')}
        if v.get('gorsel'):
            yol = sprite_yolu(v['gorsel'])
            e['sprite'] = yol or ('(içerik görseli, kopyalanmadı) ' + v['gorsel'])
            if isinstance(e.get('css'), str):
                e['css'] = BLOB.sub(f'sprite({yol})' if yol else 'url(…)', e['css'], count=1)
        if isinstance(e.get('css'), str):
            e['css'] = BLOB.sub('url(…)', e['css'])
        if isinstance(e.get('bildirim'), str):
            e['bildirim'] = BLOB.sub('url(…)', e['bildirim'])
        if 'unity' not in e and isinstance(e.get('css'), str) and u(e['css']) is not None and k not in ('z-index',):
            e['unity'] = u(e['css'])
        cik[k] = e
    return cik, dilim

def parca_donustur(p):
    out = {'web_secici': p.get('secici')}
    for alan in ('kutu_px', 'konum_px', 'metin', 'img_src'):
        d = {h: v for h, v in (p.get(alan) or {}).items() if v}
        if not d:
            continue
        vals = list(d.values())
        tek = vals[0] if len(vals) == len(d) and all(x == vals[0] for x in vals) and len(d) == 2 else None
        if alan == 'kutu_px':
            if tek:
                out['boyut_px'] = [tek['g'], tek['y']]; out['boyut_unity'] = [round(tek['g'] * 2, 2), round(tek['y'] * 2, 2)]
            else:
                out['boyut_px'] = {h: [k['g'], k['y']] for h, k in d.items()}; out['boyut_unity'] = {h: [round(k['g'] * 2, 2), round(k['y'] * 2, 2)] for h, k in d.items()}
        elif alan == 'konum_px':
            out['konum_px_880x406'] = tek if tek else d
        elif alan == 'img_src':
            yol = {h: (sprite_yolu(v) or ('(içerik görseli) ' + v)) for h, v in d.items()}
            out['img'] = tek and yol['Elentha'] if tek else yol
        else:
            out['metin'] = tek if tek else d
    if p.get('yalniz'):
        out['yalniz'] = p['yalniz']
    dilim = None
    oge = p.get('oge', {})
    for kat in ['ortak'] + HALKLAR:
        if kat in oge:
            ozel, d = ozellik_sadelestir(oge[kat])
            if ozel:
                out[kat] = ozel
            if d:
                dilim = dilim or {}; dilim[kat] = d
    if dilim:
        vals = list(dilim.values())
        out['dokuz_dilim'] = vals[0] if all(v == vals[0] for v in vals) else dilim
    for ps in ('::before', '::after'):
        if ps in p:
            out[ps] = parca_donustur({'oge': p[ps], 'secici': (p.get('secici') or '') + ps})
    return out

def duz(parca):
    r = {}
    for kat in ['ortak'] + HALKLAR:
        for k, v in (parca.get(kat) or {}).items():
            r[f'{kat}.{k}'] = json.dumps(v.get('css'), ensure_ascii=False)
    for ps in ('::before', '::after'):
        if ps in parca:
            for k, v in duz(parca[ps]).items():
                r[ps + '.' + k] = v
    return r

def fark(normal, diger):
    a, b = duz(normal), duz(diger)
    ad = lambda k: k.split('.', 1)[1] if k.startswith(('ortak.', 'Elentha.', 'Kragmir.')) else k
    return sorted({ad(k) for k in set(a) | set(b) if a.get(k) != b.get(k)})

# ---------------------------------------------------------------- 3. bileşen kataloğu
H = 'oyun-son/kaynak.html'; UB = 'oyun-son/js/ui-battle.js'
KATALOG = {
    'oyuncu_karti': ('Oyuncu kahraman kartı (sol üst): portre + seviye rozeti + ad + can/mana çubukları ve sayıları (#ystat)', f'{C}:512-524 (stat.innerHTML, syncStat)'),
    'hedef_karti': ('Hedef çerçevesi (sağ üst): boss > sıradaki düşman > son hedef > ilk düşman; ad, can çubuğu + "can / en çok", Sv., portre (#btgt)', f'{C}:555-567 syncSide'),
    'dalga': ('Dalga göstergesi (üst orta): "Dalga n / N" + noktalar (#bwave)', f'{C}:469-473 setTitle'),
    'ust_baslik': ('Savaş başlığı (#btop > #btitle) — HUD11 düzeninde gizli olabilir', f'{H}:2306; {C}:470'),
    'sira_seridi': ('Sıra şeridi: sıradaki 7 hamle portresi (#border > .bo)', f'{C}:481-498 renderOrder'),
    'parti_rayi': ('Parti rayı (sol): tarafımızın birimleri, portre + seviye + can (#bparty > .bp); tek kahramanda gizlenebilir', f'{C}:547-554 syncSide'),
    'kontrol': ('Savaş kontrolleri: çıkış (#bexit), hız 1x/2x/3x (#bspeed), Oto İksir (#bapot), Otomatik (#bauto)', f'{H}:2309-2310; {C}:984-991'),
    'bilgi_satiri': ('Bilgi satırı: "<ad> — <beceri>" · açıklama · yönerge (#bwho); süreli kipte ⏱ sayaç', f'{C}:621-628 askPlayer.draw; 68 lockMsg; 989-990'),
    'beceri_cubugu': ('Beceri çubuğu (alt orta): temel + 5 yuva + iksirler, uç süsleri (#skills > .yrow)', f'{C}:569-592 drawBar'),
    'beceri': ('Beceri düğmesi (button.skill): ikon, bekleme sayısı (em), mana bedeli (i.mpc), kilit seviyesi (i.lv), ad (small)', f'{C}:573-583'),
    'iksir': ('İksir düğmesi (button.skill.pot.hp|mp): ikon, kalan (i.pn), bekleme (em)', f'{C}:584-588'),
    'birincil': ('Birincil Saldır/Kullan düğmesi (#bprim) — işaretlemede hidden; HUD11\'de görünmez', f'{H}:2313; {C}:982'),
    'bas_ustu': ('Baş üstü gösterge (#overlay > .hud): seviye rozeti, can (+iz), mana, sıra dolumu, durum simgeleri; boss/kaptanda ad', f'{C}:363-371 place; 430-460 güncelleme; 422-427 syncStatus'),
    'sayi': ('Uçan sayı/yazı (#overlay > .float): hasar, kritik, zayıf, şifa, durum, ıska, süreli hasar …', 'oyun-son/js/engine3d.js:296-318 floatText; ' + f'{C}:655-703 applyFx, 890-907, 922-930'),
    'duyuru': ('Duyuru bandı (#overlay > .banner.A|B): beceri adı, dalga, evre, boss uyarısı', f'{C}:275-282 showBanner'),
    'acilis_karti': ('Açılış kartı (.bopen): "n dalga" / başlık / "Savaş başlıyor"', f'{C}:286-301 openCard'),
    'bitis_karti': ('Bitiş kartı (.bend.win|lose|draw): Zafer / Yenilgi / Beraberlik + alt yazı, ışınlar', f'{C}:302-306 endCard'),
    'boss_karti': ('Boss ad kartı (.bosscard): unvan, ad, Sv./zayıflık/evre', f'{C}:309-323 bossCard'),
    'boss_cubugu': ('Boss can çubuğu (#bboss, üst orta): ad, "Evre n / N", yüzde, evre eşik çizgileri', f'{C}:533-545 syncBoss'),
    'vinyet': ('Savaş vinyeti (#bvig)', f'{H}:2305'),
    'usta_vinyet': ('Usta yetenek kenar karartması (.mvig.A|B, 1,4 sn)', f'{C}:763'),
    'parlama': ('Ekran parlaması (.flash.p26-faz, 450 ms) — özel yetenek / evre', f'{C}:137 flashScreen'),
    'oto_ipucu': ('OTO ipucu balonu (.oto-tip, ilk 3 savaş, 3 sn)', f'{C}:51-62 otoHint'),
    'buff_rozeti': ('Han/Zafer güçlendirme rozeti (#p28brz)', f'{C}:504-507'),
    'sonuc': ('Sonuç paneli (#modal > .box.p25bres.p25r.zafer|yenilgi): arma, başlık, yıldızlar, ödül kartları (Akçe/Deneyim/Eşya), ek satırlar, düğmeler', f'{UB}:330-386 showResult'),
}

bilesenler = {}
for ad, durumlar in HAM['bilesenler'].items():
    acik, kaynak = KATALOG.get(ad, ('', ''))
    b = {'aciklama': acik, 'isaretleme_kaynagi': kaynak, 'durumlar': {}}
    for dur, x in durumlar.items():
        d = {k: v for k, v in x.items() if k != 'parcalar'}
        if d.get('ornek_html'):
            d['ornek_html'] = d['ornek_html'].replace(' data-sj', '')
        d['parcalar'] = {pn: parca_donustur(p) for pn, p in x['parcalar'].items()}
        b['durumlar'][dur] = d
    temel = next((k for k in ('normal', 'temel', 'hasar', 'oyuncu_aktif', 'zafer', 'can', 'oyuncu') if k in b['durumlar']), next(iter(b['durumlar']), None))
    if temel:
        b['temel_durum'] = temel
        for dur, x in b['durumlar'].items():
            if dur == temel:
                continue
            nf = {pn: fark(b['durumlar'][temel]['parcalar'].get(pn, {}), p) for pn, p in x['parcalar'].items()}
            x['temelden_fark'] = {k: v for k, v in nf.items() if v}
    bilesenler[ad] = b

# ---------------------------------------------------------------- 4. dokuz dilim (yalnız ekleme)
dokuz = json.load(open(DOKUZ, encoding='utf-8'))
# Sprites/Savas/ girdileri bu betiğin kendi eklemeleridir: her çalıştırmada yeniden üretilir; diğer girdilere dokunulmaz
mevcut = {k: v for k, v in dokuz.get('spritelar', {}).items() if '/Sprites/Savas/' not in k}
eklenen = {}
def dilim_tara(ad, dur, pn, parca):
    for kat in ['ortak'] + HALKLAR:
        src = (parca.get(kat) or {}).get('border-image-source')
        if not src or not src.get('sprite') or src['sprite'].startswith('('):
            continue
        dl = parca.get('dokuz_dilim')
        if isinstance(dl, dict) and 'unity_border_LBRT' not in dl:
            dl = dl.get(kat) or next(iter(dl.values()))
        if not dl:
            continue
        yol = src['sprite']
        onceki = eklenen.get(yol) or mevcut.get(yol)
        if onceki and onceki['border_LBRT'] != dl['unity_border_LBRT']:
            ana0 = next(s for s in spritelar.values() if s['unity'] == yol)
            taban = yol if yol.startswith(SPR_ASSET + '/') else f'{SPR_ASSET}/{ana0["klasor"]}/{os.path.basename(yol)}'
            yeni = taban[:-4] + '_dilim' + '_'.join(str(x) for x in sorted(set(dl['dilim_ust_sag_alt_sol']))) + '.png'
            if not os.path.exists(os.path.join(KOK, 'unity', 'KorantKesit', yeni)):
                shutil.copyfile(os.path.join(KOK, 'unity', 'KorantKesit', yol), os.path.join(KOK, 'unity', 'KorantKesit', yeni))
                ana = next(s for s in spritelar.values() if s['unity'] == yol)
                spritelar['kopya:' + yeni] = dict(ana, unity=yeni, dosya=os.path.basename(yeni), f1_ortak=False, not_kopya=f'{ana["dosya"]} ile aynı doku; farklı dokuz dilim kenarı için ayrı dosya')
            uretilen.add(os.path.normpath(os.path.join(KOK, 'unity', 'KorantKesit', yeni)))
            src['css'] = src['css'].replace(yol, yeni) if isinstance(src.get('css'), str) else src.get('css')
            src['sprite'] = yol = yeni
        if yol in mevcut:
            continue  # mevcut girdiye dokunulmaz
        k = eklenen.setdefault(yol, {'border_LBRT': dl['unity_border_LBRT'], 'css_dilim_ust_sag_alt_sol': dl['dilim_ust_sag_alt_sol'], 'kullanim': []})
        kul = {'bilesen': f'{ad}@{dur}.{pn}', 'cizim_kalinligi_px': dl['cizim_kalinligi_px'], 'ppu_carpani': dl['ppu_carpani'], 'dolgu': dl['dolgu']}
        if kul not in k['kullanim']:
            k['kullanim'].append(kul)
for ad, b in bilesenler.items():
    for dur, x in b['durumlar'].items():
        for pn, p in x['parcalar'].items():
            dilim_tara(ad, dur, pn, p)
            for ps in ('::before', '::after'):
                if ps in p:
                    dilim_tara(ad, dur, pn + ps, p[ps])
for yol, v in eklenen.items():
    mevcut[yol] = v
dokuz['spritelar'] = dict(sorted(mevcut.items()))
if eklenen and 'savas' not in dokuz.get('_aciklama', ''):
    dokuz['_aciklama'] = dokuz.get('_aciklama', '') + ' Sprites/Savas/ girdileri unity/kabul/savas/savas_jeton_uret.py ile EKLENDİ (savaş HUD; kaynak unity/tools/savas_jetonlari.json).'
json.dump(dokuz, open(DOKUZ, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for s in spritelar.values():
    if s['unity'] in mevcut:
        s['border_LBRT'] = mevcut[s['unity']]['border_LBRT']

# ---------------------------------------------------------------- 5. beceri ikonları (REV04 yetenek.bin + G6 yedeği)
dizin = open(os.path.join(OYUN, 'js', 'rev04-dizin.js'), encoding='utf-8').read()
_r4 = dizin.index('{', dizin.index('export const R4'))
R4 = json.loads(dizin[_r4:dizin.index('\n', _r4) if '\n' in dizin[_r4:] else len(dizin)].rstrip().rstrip(';'))
ham_bin = open(os.path.join(OYUN, 'img', 'r4', 'yetenek.bin'), 'rb').read()
BECERI = os.path.join(SPR_KOK, 'Beceri'); os.makedirs(BECERI, exist_ok=True)
beceri_ikon = {}
for anahtar, o, n in R4['p']['yetenek']['v']:
    sid = anahtar.split(':', 1)[1]
    im = Image.open(io.BytesIO(ham_bin[o:o + n])); hedef = os.path.join(BECERI, sid + '.png'); im.save(hedef, 'PNG')
    beceri_ikon[sid] = {'unity': f'{SPR_ASSET}/Beceri/{sid}.png', 'boyut_px': list(im.size), 'kaynak': f'oyun-son/img/r4/yetenek.bin@{o}+{n} ({anahtar}; rev04-dizin.js)', 'oncelik': 1}
skills_js = open(os.path.join(OYUN, 'shared', 'skills.js'), encoding='utf-8').read()
liste = json.load(open(os.path.join(UNITY, 'tools', 'varlik_listesi.json'), encoding='utf-8'))['varliklar']
g6 = {v['anahtar'].rsplit('/', 1)[1]: v for v in liste if v['anahtar'].startswith('ik/gorsel-y-')}
eksik = []
try:
    import subprocess
    tum = json.loads(subprocess.check_output(['node', '-e', "import('./shared/skills.js').then(m=>console.log(JSON.stringify(Object.keys(m.SKILLS))))"], cwd=OYUN))
except Exception as e:
    tum = []; print('UYARI: skills.js okunamadı', e, file=sys.stderr)
for sid in tum:
    if sid in beceri_ikon:
        continue
    v = g6.get(sid)
    if v and os.path.exists(os.path.join(UNITY, 'cikti', v['cikti'])):
        shutil.copyfile(os.path.join(UNITY, 'cikti', v['cikti']), os.path.join(BECERI, sid + '.png'))
        beceri_ikon[sid] = {'unity': f'{SPR_ASSET}/Beceri/{sid}.png', 'boyut_px': [v['genislik'], v['yukseklik']], 'kaynak': v['kaynak'] + ' (G6 yedeği; REV04 ikonu yok)', 'oncelik': 2}
    else:
        eksik.append(sid)

# ---------------------------------------------------------------- 6. durum simgeleri (durum_ikon_cek.js)
DURUM_DIR = os.path.join(SPR_KOK, 'Durum'); os.makedirs(DURUM_DIR, exist_ok=True)
durum_ikon = {}
dj = os.path.join(DURUM, 'durum_ikon', 'durum_ikon.json')
if os.path.exists(dj):
    for k, v in json.load(open(dj, encoding='utf-8')).items():
        shutil.copyfile(os.path.join(DURUM, 'durum_ikon', k + '.png'), os.path.join(DURUM_DIR, k + '.png'))
        with Image.open(os.path.join(DURUM_DIR, k + '.png')) as im:
            v['boyut_px'] = list(im.size)
        v['unity'] = f'{SPR_ASSET}/Durum/{k}.png'; durum_ikon[k] = v
else:
    print('UYARI: durum simgeleri yok (önce node unity/kabul/savas/durum_ikon_cek.js)', file=sys.stderr)

# ---------------------------------------------------------------- 7. değişkenler
def degisken_temiz(v):
    d = v.get('deger')
    if isinstance(d, str) and ('blob:' in d or 'data:' in d):
        d = BLOB.sub(f'sprite({sprite_yolu(v["gorsel"])})' if v.get('gorsel') and sprite_yolu(v['gorsel']) else 'url(…çalışma anı görseli…)', d)
    return {'deger': d, 'kaynak': v.get('kaynak')}
dE, dK = HAM['degiskenler'].get('Elentha', {}), HAM['degiskenler'].get('Kragmir', {})
ortak_deg, halk_deg = {}, {'Elentha': {}, 'Kragmir': {}}
for k in sorted(set(dE) | set(dK)):
    a, b = dE.get(k), dK.get(k)
    if a and b and degisken_temiz(a) == degisken_temiz(b):
        if a.get('deger') is not None:
            ortak_deg[k] = degisken_temiz(a)
    else:
        if a: halk_deg['Elentha'][k] = degisken_temiz(a)
        if b: halk_deg['Kragmir'][k] = degisken_temiz(b)

# ---------------------------------------------------------------- 8. animasyonlar (CSS keyframes + JS ile sürülenler)
keyframes = HAM.get('keyframes', {})
ANIM_JS = {
    'ucan_sayi': {'kaynak': 'oyun-son/js/engine3d.js:296-318 (floatText, updateFloaters)',
                  'omur_sn': 1.1, 'saat': 'GERÇEK zaman (realDt; savaş hızı 2x/3x etkilemez)',
                  'yukselme_px': 'y = max(baş_izdüşümü.y − 70·k + satır·21, ekran_yük·0,2 + 12 + satır·21), k = 1 − ömür/1,1 (doğrusal); 70 px = 140 birim',
                  'yatay_kayma_px': 'x = baş.x + dx·k, dx ∈ [−15, +15] rastgele (Math.random()−0,5)·30',
                  'olcek': 'k < 0,15 iken 0,6 + 4k (0,6 → 1,2), sonra 1,0 (k=0,15\'te 1,2\'den 1,0\'a SIÇRAR; web\'de böyle)',
                  'opaklik': 'ömür < 0,3 sn iken ömür/0,3 (son 0,3 sn doğrusal solma)',
                  'satir_yigma': 'aynı noktada (uzaklık² < 0,5 dünya birimi) son 0,3 sn içinde doğan sayı varsa satır+1 → 21 px (42 birim) aşağı',
                  'cizim': 'translate(x, y) translate(−50%, −50%) scale(s); kök #overlay',
                  'unity_onerisi': 'Havuzlu TMP öğesi; tween: konum (doğrusal), ölçek (0–0,165 sn: 0,6→1,2, sonra 1), alfa (0,8–1,1 sn: 1→0). Saat Time.unscaledDeltaTime ' + TAHMIN},
    'bas_ustu_cubuk': {'kaynak': f'{C}:430-460 (setUpdater), 198-247 hudAyir',
                       'konum': 'her kare: baş izdüşümü (headTo) → translate(x, y) translate(−50%, −100%); x ekran içinde [hw/2+4, W−hw/2−4]',
                       'cakisma': 'hudAyir: ekranda alttaki birim yerinde kalır, üst üste binen çubuk (en az 7–8 px boşlukla) yukarı/aşağı itilir; boss çubuğu (#bboss) ve üst HUD panelleri (#ystat, #btgt, #bwave, #bctl) engel sayılır',
                       'can_genislik': 'yüzde, 0,1 hassasiyet; low sınıfı can < %30', 'gorunen_can': 'a.shown: olay oynarken vuruş anında f.hp\'ye atlar (tween yok, CSS transition varsa o çalışır)',
                       'opaklik': 'ölü ve can 0 → 0'},
    'oyuncu_karti': {'kaynak': f'{C}:518-524 syncStat', 'not': 'can/mana genişlik %; yazı "sayiB(can) / sayiB(en çok)" (tr-TR binlik nokta); low sınıfı can < %30; yalnız değişince yazılır'},
    'acilis_karti': {'kaynak': f'{C}:286-301', 'sure_ms': '2100 / savaş hızı (1x: 2100, 2x: 1050, 3x: 700)', 'not': 'kart ve iki çizgi (i.l, i.r) aynı süreyle CSS animasyonu; süre style.animationDuration ile yazılır'},
    'duyuru_bandi': {'kaynak': f'{C}:275-282', 'sure_ms': 1500, 'saat': 'gerçek zaman (setTimeout)'},
    'bitis_karti': {'kaynak': f'{C}:302-306, 970-975', 'sure_ms': 2600, 'not': 'sonuç paneli oyun saatiyle 1,6 sn sonra (3x: 0,53 sn) açılır; kart CSS animasyonu gerçek zamanlı'},
    'boss_karti': {'kaynak': f'{C}:309-323', 'cikis_ms': 2300, 'silinme_ms': 2900},
    'usta_vinyet': {'kaynak': f'{C}:763', 'sure_ms': 1400}, 'parlama': {'kaynak': f'{C}:137', 'sure_ms': 450},
    'oto_ipucu': {'kaynak': f'{C}:51-62', 'sure_ms': 3000, 'not': 'ilk 3 savaş (dd_oto_hint), dokununca kapanır; #bauto.tut-pulse'},
    'yavas_cekim': {'kaynak': f'{C}:135 slowmo', 'not': 'özel yetenek vuruşunda oyun saati ×0,25 (usta 0,45 sn, normal 0,25 sn gerçek zaman)'},
    'savas_hizi': {'kaynak': f'{C}:984-990', 'not': 'clock.scale = 1|2|3 (yalnız PvE/tek oyunculu; ui.fast=false iken #bspeed.off); erişilebilirlik yavaşlatması A11Y.speed<1'},
    'boyali_vfx': {'kaynak': f'{C}:140-160 vfx26, 166-181 vfxR4', 'sure_ms': '700 (P26) / 900 (REV04)', 'not': 'sahne efektidir, HUD değil (3B efekt sistemine taşınır); yalnizhud çekimlerinde gizlendi'},
}

# ---------------------------------------------------------------- 9. çıktı
def dizin_boyut(d):
    return sum(os.path.getsize(f) for f in glob.glob(os.path.join(d, '**', '*.png'), recursive=True))
kok_sinif = 'bilinmiyor'
try:
    dz = json.load(open(os.path.join(UNITY, 'kabul', 'savas', 'savas_duzeni.json'), encoding='utf-8'))
    kok_sinif = dz['anlar']['sira']['Elentha']['880x406']['kok_sinif']
except Exception:
    pass
genel = {
    'birim': {'css_px_unity': 2, 'aciklama': '1 CSS px = 2 Unity birimi; referans tuval 1760×812 (880×406 CSS px), Match=1 (yükseklik). Kaynak: unity/GECIS_REHBERI.md; ortak kurallar unity/tools/tasarim_jetonlari.json genel.*'},
    'tema': {'mekanizma': 'F1 ile aynı: html[data-faction="sancak"|"ocak"]; görseller halk paketlerinden (--v13-*, --v15-*, --v16-*, --kdg-*, --k-*). Savaş HUD\'unda çoğu çerçeve iki halkta aynı yapıda, sprite farklı.',
             'ortak_degiskenler': ortak_deg, 'halk_degiskenleri': halk_deg},
    'yazi_tipleri': 'unity/tools/tasarim_jetonlari.json genel.yazi_tipleri (Cinzel 700/900, Inter = Source Serif 4, K11 Sans = Roboto 500). --display = Cinzel.',
    'katman_sirasi': {'aciklama': 'Web DOM sırası (alttan üste): #stage (3B tuval + boyalı arka plan) → #overlay (.hud baş üstü, .float, .banner, .bopen, .bend, .bosscard, .mvig, VFX resimleri) → #battleUI (#bvig, #btop, #bwave, #border, #bctl, #bctl2, #bwho, #skills, #ystat, #bparty, #btgt, #bboss, #p28brz) → .flash (body) → #modal (sonuç). Kaynak: oyun-son/kaynak.html:2300-2316, 128-129',
                      'unity_onerisi': 'Tuval 1 (Screen Space – Camera, 3B üstü): dünya bağlı göstergeler (bas_ustu, sayi) — sık değişir, ayrı tuval. Tuval 2: sabit HUD (#battleUI). Tuval 3: duyuru/kartlar. Tuval 4: sonuç modalı (Overlay). ' + TAHMIN},
    'olcekleme': {
        'aciklama': 'Savaş HUD\'u TEK bir ölçek kuralına uymaz; üç rejim var. Jeton değerleri 880×406 (geniş) ölçümüdür; 667×375 dikdörtgenleri unity/kabul/savas/savas_duzeni.json içinde.',
        'g_olcekli': {'kural': '--g = 1,25 × min(yükseklik/1080, genişlik/2340) (oyun-son/css/v31-savas-hud.css:110; temel tanım :12). Ölçüler 2340×1080 maket pikselinde × --g.',
                      'ogeler': ['oyuncu_karti (#ystat)', 'hedef_karti (#btgt)', 'dalga (#bwave)', 'parti_rayi (#bparty)', 'cikis (#bexit)', 'beceri_cubugu konumu (#skills left)', 'bilgi_satiri konumu (#bwho left)', 'boss_cubugu'],
                      'olcum': '880×406: --g = 0,470 (kart 239,6×59,2 px); 667×375: --g = 0,356 (kart 181,7×44,9 px) → en-boy oranı 2340/1080 = 2,167\'den darsa GENİŞLİĞE bağlanır',
                      'unity': 'Bu öğeler için Match=1 yeterli değil: ölçek = min(1, (ekranEn/ekranBoy) / 2,1667) ek çarpanı uygulanmalı (880×406 referansı tam sınırda, çarpan 1; 667×375\'te 0,821).'},
        'dar_ekran_basamagi': {'kural': 'html.narrow = görünüm genişliği < 760 px (oyun-son/js/orient.js:63); kurallar oyun-son/css/b3-g2.css:222-231',
                               'farklar': {'beceri yuvası': '50 → 44 px (ikon 44 → 40, aralık 7 → 4, çubuk dolgusu 7/10 → 5/7)', 'kontrol düğmeleri (#bctl2)': '56 → 50 px, aralık → 6, sağ/alt 8 → 6/5', 'beceri_cubugu konumu': 'left = (100% − 172px)/2', 'kart çubuk yazıları': '11 px', 'duyuru (.banner b)': '20 px, dolgu 5/40/6'},
                               'unity': 'Ekran genişliği (CSS px eşdeğeri) < 760 iken ayrı düzen ön ayarı.'},
        'sabit_px': {'ogeler': ['bas_ustu (.hud 88×22)', 'sayi (.float 23 px)', 'bitis_karti / acilis_karti / boss_karti yazıları', 'kontrol.sol (#bctl 44×44)'],
                     'unity': 'CSS px × 2 birim (Match=1 ile yüksekliğe göre ölçeklenir; web\'de ölçeklenmez — 667×375\'te web\'e göre %8 büyük kalır, kabul edilebilir fark (tahmin))'},
    },
    'dokunma_alani': {'min_px': 44, 'min_unity': 88, 'kaynak': 'unity/GECIS_REHBERI.md', 'not': 'Beceri yuvaları 50×50 px (dar ekranda 44×44), kontrol düğmeleri 56×56 px (dar ekranda 50×50) (bkz. savas_duzeni.json); baş üstü .hud de dokunulabilir (tapUnit) ama hedef seçiminin asıl yolu 3B birime dokunmak (combat.js:597-608 onTap, 70 px yakınlık).'},
    'animasyonlar_js': ANIM_JS,
    'pisirilmis_efektler': 'F1 ile aynı: box-shadow/text-shadow/gradyan değerleri css olarak duruyor; ayrı pişmiş görsel ÜRETİLMEDİ ' + TAHMIN,
}
# önceki çalıştırmalardan kalan, bu çalıştırmada üretilmeyen HUD görsellerini sil (yalnız Savas/{Ortak,Elentha,Kragmir})
silinen = []
for kl in ('Ortak', 'Elentha', 'Kragmir'):
    for f in glob.glob(os.path.join(SPR_KOK, kl, '*.png')):
        if os.path.normpath(f) not in uretilen:
            os.remove(f); silinen.append(os.path.basename(f))
            if os.path.exists(f + '.meta'):
                os.remove(f + '.meta')
if silinen:
    print('eski görsel silindi:', len(silinen))
toplam_hud = sum(os.path.getsize(f) for f in uretilen if os.path.exists(f))
f1_ortak = sorted({s['unity'] for s in spritelar.values() if s.get('f1_ortak')})
SPR_CIKTI = {}  # Unity yolu → girdi; aynı dosyaya düşen web kaynakları birleştirilir
for v in spritelar.values():
    e = SPR_CIKTI.get(v['unity'])
    if e is None:
        SPR_CIKTI[v['unity']] = {k: vv for k, vv in v.items() if k != 'unity'}
        continue
    e['kullanan'] = sorted(set(e['kullanan']) | set(v['kullanan']))
    ek = e.setdefault('diger_web_kaynaklari', [])
    if v['web_kaynak'] != e['web_kaynak'] and v['web_kaynak'] not in ek:
        ek.append(v['web_kaynak'])
SPR_CIKTI = dict(sorted(SPR_CIKTI.items()))
cikti = {
    '_aciklama': 'Korant SAVAŞ HUD tasarım jetonları (web → Unity), F1 tasarim_jetonlari.json ile aynı biçim: bileşen → durumlar → parçalar → (ortak|Elentha|Kragmir) → özellik {css, unity (×2), hex, kaynak dosya:satır, bildirim, onemli}. '
                 'Değerler GERÇEK yerel savaşta (oyun-son/kaynak.html, DD_LOCAL, aşama 1-1) belirli anlarda dondurulmuş sayfadan Chromium ile hesaplandı. '
                 '"sentetik": true durumlar oyunun kendi işaretleme şablonu (combat.js satırı ornek_html/isaretleme_kaynagi alanında) sayfaya eklenerek ölçüldü: CSS gerçek, veri uydurma. '
                 'temelden_fark: temel duruma göre değişen özellikler. "(tahmin)" ile işaretli her şey ölçülmemiş öneridir.',
    'uretim': datetime.datetime.now(datetime.timezone.utc).replace(microsecond=0).isoformat(),
    'uretici': 'unity/kabul/savas/savas_jeton_cikar.js (+ durum_ikon_cek.js) → unity/kabul/savas/savas_jeton_uret.py',
    'olcum': {'goruntu_alani_css_px': [880, 406], 'kok_siniflari': kok_sinif, 'gfx_kademe': 'mid (dd_gfx; başsız Chromium kendiliğinden low seçer)',
              'referans_goruntuler': 'unity/kabul/savas/web/*.png, yerleşim unity/kabul/savas/savas_duzeni.json'},
    'genel': genel,
    'bilesenler': bilesenler,
    'keyframes': keyframes,
    'spritelar': SPR_CIKTI,
    'icerik_gorselleri': {'aciklama': 'Birim portreleri ve ödül eşya ikonları HUD kromu değil, içeriktir: kopyalanmadı. Kahraman yüzü: js/karakter-png.js yuzUrl (charLookFor) / REV04 kahraman.bin; yaratık portresi: savas-birim2d.js portre (b2d-* 2B pozlardan; ALINMAZ — 3B portre üretimi gerekir); eşya: js/item-icons.js / REV04 esya.bin.',
                          'goruldu': {a: g['kullanan'][:3] for a, g in gorseller.items() if icerik_mi(g)}},
    'beceri_ikonlari': {'aciklama': f'skillIcon (oyun-son/js/skill-icons.js:224) önceliği: 1) REV04 yetenek.bin (img/r4, 128×128) 2) G6 gorsel-y-<aile>.bin (112×112) 3) game-icons SVG yolu. {len(beceri_ikon)} ikon kopyalandı; ikonsuz: {eksik}. CSS: .skill > span > img.yico-png(.yico-r4) (bkz. bilesenler.beceri)', 'ikonlar': beceri_ikon},
    'durum_ikonlari': {'aciklama': 'content.js STATUS[].icon karakterleri; .hud .sts > i (iyi) / i.bad (kötü). Oyunun CSS\'iyle 4× çizilmiş PNG (TMP Sprite Asset kaynağı). Emoji görünüşü yazı tipine bağlı (Noto Color Emoji).', 'ikonlar': durum_ikon},
    'boyut': {'hud_sprite_bayt': toplam_hud, 'beceri_bayt': dizin_boyut(BECERI), 'durum_bayt': dizin_boyut(DURUM_DIR), 'savas_klasoru_bayt': dizin_boyut(SPR_KOK)},
    'dokuz_dilim_eklenen': sorted(eklenen),
    'f1_spritelari_yeniden_kullanilan': f1_ortak,
    'uyarilar': HAM.get('uyarilar', []),
}
yol = os.path.join(UNITY, 'tools', 'savas_jetonlari.json')
json.dump(cikti, open(yol, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('yazıldı', os.path.relpath(yol, KOK), os.path.getsize(yol), 'bayt;', len(bilesenler), 'bileşen;', sum(len(b['durumlar']) for b in bilesenler.values()), 'durum;',
      len(spritelar), 'HUD görsel kullanımı;', len(uretilen), 'yeni dosya (', round(toplam_hud / 1048576, 2), 'MB);', len(f1_ortak), 'F1 sprite yeniden kullanıldı;', len(beceri_ikon), 'beceri ikonu;', len(durum_ikon), 'durum ikonu; Savas/ toplam', round(dizin_boyut(SPR_KOK) / 1048576, 2), 'MB;',
      len(eklenen), 'dokuz dilim eklendi')
