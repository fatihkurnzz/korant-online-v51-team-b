#!/usr/bin/env python3
# unity/kabul/.jeton_ham.json (jeton_cikar.js, tarayıcıdan hesaplanmış stil + kazanan kuralın dosya:satırı)
#   → unity/tools/tasarim_jetonlari.json (bileşen → durum → parça → özellik; her değerin kaynağı)
#   → unity/KorantKesit/Assets/_Korant/UI/Sprites/{Ortak,Elentha,Kragmir}/ (yalnız kullanılan görseller)
#   → unity/KorantKesit/Assets/_Korant/UI/dokuz_dilim.json (UiIceAktarim.cs'nin okuduğu sprite kenar payları)
# Kullanım (depo kökünden): python3 unity/kabul/jeton_uret.py   (önce: node unity/kabul/jeton_cikar.js; node unity/kabul/svg_png.js)
import json, os, re, shutil, hashlib, datetime

KOK = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
UNITY = os.path.join(KOK, 'unity')
HAM = json.load(open(os.path.join(UNITY, 'kabul', '.jeton_ham.json'), encoding='utf-8'))
SPR_KOK = os.path.join(UNITY, 'KorantKesit', 'Assets', '_Korant', 'UI', 'Sprites')
SPR_ASSET = 'Assets/_Korant/UI/Sprites'
HALKLAR = ['Elentha', 'Kragmir']

# ---------- 1. Sprite adları ----------
def sprite_hedef(cikti):
    """unity/cikti göreli yolu → (klasör, dosya adı). Elentha/Kragmir eşleri aynı dosya adını alır."""
    ad = os.path.basename(cikti)
    if cikti.startswith('../kabul/gomulu/'):
        return None
    m = re.match(r'gorsel/bin/p35/(v1[356])-(sancak|ocak|ortak)/(.+)\.png$', cikti)
    if m:
        paket, halk, isim = m.groups()
        kl = {'sancak': 'Elentha', 'ocak': 'Kragmir', 'ortak': 'Ortak'}[halk]
        if isim == 'baskent-pencere-arkasi':
            kl += '/Arka'  # 2340×1080 tam ekran: atlasa girmez (UiIceAktarim.cs Arka/ klasörünü atlasa almaz)
        return kl, f'{paket}_{isim}'.replace('-', '_') + '.png'
    m = re.match(r'gorsel/bin/ik/kd-(sancak|ocak|ortak)/(.+?)(-sancak|-ocak)?\.png$', cikti)
    if m:
        halk, isim, _ = m.groups()
        return {'sancak': 'Elentha', 'ocak': 'Kragmir', 'ortak': 'Ortak'}[halk], 'kd_' + isim.replace('-', '_') + '.png'
    m = re.match(r'gorsel/webp/ik/p24/k_(sancak|ocak)_card_frame(_\d)?\.png$', cikti)
    if m:
        return {'sancak': 'Elentha', 'ocak': 'Kragmir'}[m.group(1)], 'p24_kart_cerceve.png'
    if cikti == 'gorsel/js/amblem-glif-png/amblem.amblem-ocak.png':
        return 'Kragmir', 'amblem.png'
    if cikti.startswith('gorsel/webp/p35/'):
        return 'Ortak', 'p35_' + ad.replace('-', '_')
    raise SystemExit('sprite adı kuralı yok: ' + cikti)

spritelar = {}  # ham kaynak anahtarı → kayıt
for anahtar, s in HAM['spritelar'].items():
    c = s['cikti']
    halk = 'Elentha' if any('(Elentha)' in k for k in s['kullanan']) else 'Kragmir'
    if c and c.startswith('../kabul/gomulu/'):
        png = c.replace('.svg', '.png')
        kl, ad = halk, 'modal_baslik_simge.png'
        kaynak_dosya = os.path.join(UNITY, png[3:])
        boyut = [128, 128]
        not_ = 'CSS içine gömülü SVG (data: URL); svg_png.js ile 128×128 PNG\'ye çevrildi (görüntü 4× kaynak çözünürlüğü)'
    else:
        kl, ad = sprite_hedef(c)
        kaynak_dosya = os.path.join(UNITY, 'cikti', c)
        boyut = s['boyut']
        not_ = None
    spritelar[anahtar] = {
        'unity': f'{SPR_ASSET}/{kl}/{ad}', 'klasor': kl, 'dosya': ad, 'boyut_px': boyut,
        'web_kaynak': anahtar, 'cikti': c, 'kullanan': s['kullanan'], '_dosya': kaynak_dosya,
        **({'not': not_} if not_ else {}),
    }

# ---------- 2. Değer sadeleştirme ----------
BLOB = re.compile(r'url\("?(blob:[^")]+|data:[^")]+)"?\)')

def deger_temizle(css, sprite_cikti):
    """blob:/data: adreslerini Unity sprite yoluyla değiştir."""
    if not isinstance(css, str):
        return css
    if sprite_cikti:
        hedef = next((v['unity'] for v in spritelar.values() if v['cikti'] == sprite_cikti or v['cikti'].replace('.svg', '.png') == sprite_cikti), None)
        if hedef:
            css = BLOB.sub(f'sprite({hedef})', css, count=1)
    return BLOB.sub('url(…)', css)

def px(v):
    m = re.fullmatch(r'(-?[\d.]+)px', v.strip()) if isinstance(v, str) else None
    return float(m.group(1)) if m else None

def u(v):
    p = px(v)
    return None if p is None else round(p * 2, 2)

KENAR = ['top', 'right', 'bottom', 'left']

def ozellik_sadelestir(oge):
    """Tarayıcının açık (longhand) özelliklerini Unity'ye yakın gruplara toplar."""
    o = dict(oge)
    cik = {}
    dilim = o.pop('_unity_dilim', None)
    # anlamsız uzun yazımlar
    for k in list(o):
        if k.startswith('border-') and k.endswith('-style'):
            o.pop(k)
        if k.startswith('border-') and k.endswith('-color') and o[k].get('hex') == '#00000000':
            o.pop(k)
    if '-webkit-text-fill-color' in o and 'color' in o and o['-webkit-text-fill-color'].get('css') == o['color'].get('css'):
        o.pop('-webkit-text-fill-color')
    # dört kenarlı gruplar
    for grup, adlar in [('border-width', [f'border-{k}-width' for k in KENAR]), ('padding', [f'padding-{k}' for k in KENAR]),
                        ('margin', [f'margin-{k}' for k in KENAR]), ('konum(top,right,bottom,left)', KENAR),
                        ('border-color', [f'border-{k}-color' for k in KENAR])]:
        var = [o.get(a) for a in adlar]
        if not any(var):
            continue
        css = [v['css'] if v else None for v in var]
        kaynaklar = sorted({v['kaynak'] for v in var if v})
        e = {'css': css if len(set(css)) > 1 else css[0], 'kaynak': kaynaklar[0] if len(kaynaklar) == 1 else kaynaklar}
        if grup == 'border-width':
            # Chromium zoom'lu kapta kenar kalınlığını cihaz pikseline yuvarlar; bildirilen değer esas alınır
            bild = next((v.get('bildirim') for v in var if v and v.get('bildirim')), None)
            if bild:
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
        e = {kk: vv for kk, vv in v.items() if kk in ('css', 'hex', 'unity', 'kaynak', 'bildirim', 'onemli', 'degiskenler')}
        if v.get('sprite'):
            e['css'] = deger_temizle(v['css'], v['sprite'])
            hedef = next((s['unity'] for s in spritelar.values() if s['cikti'] == v['sprite']), None)
            e['sprite'] = hedef
        elif isinstance(e.get('css'), str) and ('blob:' in e['css'] or 'data:' in e['css']):
            e['css'] = deger_temizle(e['css'], None)
        if 'bildirim' in e and isinstance(e['bildirim'], str):
            e['bildirim'] = BLOB.sub('url(…)', e['bildirim'])
        if 'unity' not in e and isinstance(e.get('css'), str) and u(e['css']) is not None and k not in ('z-index',):
            e['unity'] = u(e['css'])
        cik[k] = e
    return cik, dilim

def parca_donustur(p):
    oge = p.get('oge', {})
    out = {'web_secici': p.get('secici')}
    kutu = p.get('kutu_px', {})
    if kutu:
        ilk = list(kutu.values())
        if all(x == ilk[0] for x in ilk):
            out['boyut_px'] = [ilk[0]['g'], ilk[0]['y']]
            out['boyut_unity'] = [ilk[0]['g'] * 2, ilk[0]['y'] * 2]
        else:
            out['boyut_px'] = {h: [k['g'], k['y']] for h, k in kutu.items()}
            out['boyut_unity'] = {h: [k['g'] * 2, k['y'] * 2] for h, k in kutu.items()}
    dilim = None
    for kat in ['ortak'] + HALKLAR:
        if kat in oge:
            ozel, d = ozellik_sadelestir(oge[kat])
            if ozel:
                out[kat] = ozel
            if d:
                dilim = dilim or {}
                dilim[kat] = d
    if dilim:
        # iki halkta aynıysa tek kayıt
        vals = list(dilim.values())
        out['dokuz_dilim'] = vals[0] if all(v == vals[0] for v in vals) else dilim
    for ps in ('::before', '::after'):
        if ps in p:
            out[ps] = parca_donustur(p[ps])
    return out

def duz(parca):
    """fark hesabı için parça → {halk.özellik: css} düzleştirme"""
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
    degisen = sorted({ad(k) for k in set(a) | set(b) if a.get(k) != b.get(k)})
    return degisen

# ---------- 3. Bileşen kataloğu (web işaretlemesi → Unity bileşeni) ----------
UI_CORE = 'oyun-son/js/ui-core.js'
KATALOG = {
    'pencere': ('Pencere (tam ekran panel): #win.win.full > .scrim + .frame', f'{UI_CORE}:292-304 drawWin'),
    'pencere.baslik': ('Pencere başlığı: .frame > header > h2 (kemer + tepelik/amblem)', f'{UI_CORE}:304'),
    'pencere.kaynak': ('Başlık sağındaki kaynak hapı (.wres): akçe vb.', f'{UI_CORE}:304 + oyun-son/js/kaplama-parts.js headIcon'),
    'pencere.kapat': ('Pencere kapatma düğmesi: header > button.x', f'{UI_CORE}:304'),
    'pencere.sayfa': ('İçerik alanı (iç kart): .wbody > section.page#page', f'{UI_CORE}:304'),
    'sekme.serit': ('Sekme şeridi: .wbody > nav.tabs (sol dikey)', f'{UI_CORE}:275 tabsHtml'),
    'sekme': ('Sekme düğmesi: nav.tabs > button[data-a=tab] (.on = seçili, disabled = kilitli)', f'{UI_CORE}:275 tabsHtml'),
    'baslik.bolum': ('Bölüm başlığı: .page h3 (ayraç süslü)', 'oyun-son/js/ui-*.js (sayfa içerikleri)'),
    'liste': ('Liste satırı: .row (med + .grow + düğme)', 'oyun-son/js/ui-ayarlar.js:94 vb.; med: ' + f'{UI_CORE}:118'),
    'liste.cip': ('Satır içi çip: .row .chip', 'oyun-son/js/ui-*.js'),
    'liste.dugme': ('Satır sağındaki küçük düğme: .row .btn.sm', 'oyun-son/js/ui-*.js'),
    'liste.dugme_onay': ('Satır sağındaki küçük onay düğmesi: .row .btn.sm.green', 'oyun-son/js/ui-*.js'),
    'ipucu': ('İpucu kutusu: .hint (kilit ipucu: ri("lock") + metin)', 'oyun-son/js/ui-*.js'),
    'dugme.ikincil': ('Düğme, ikincil rol: .btn', 'oyun-son/css/duzen.css:506-523 (html.roller)'),
    'dugme.birincil': ('Düğme, birincil rol: .btn.red', 'oyun-son/css/duzen.css:506-523 (html.roller)'),
    'dugme.onay': ('Düğme, onay: .btn.green', 'oyun-son/css/duzen.css:506-523'),
    'dugme.tehlike': ('Düğme, tehlike: .btn.red.tehlike', 'oyun-son/css/duzen.css:506-523'),
    'dugme.kucuk': ('Küçük düğme: .btn.sm', 'oyun-son/css/duzen.css:506-523'),
    'kart': ('Kart: .k-card', 'oyun-son/js/ui-hub.js:138'),
    'kart2': ('Kart (çerçeveli): .k-card2', 'oyun-son/js/ui-*.js'),
    'rozet.cip': ('Çip/rozet: .chip (.up = iyi)', 'oyun-son/js/ui-*.js'),
    'rozet.nadirlik': ('Nadirlik etiketi: .rar.gN', f'{UI_CORE}:128 rarTag'),
    'rozet.sayi': ('Sayı rozeti: .badge', 'oyun-son/js/ui-hub.js:493'),
    'modal': ('Modal kutu: #modal > .box', f'{UI_CORE}:242 showModal, :255 confirmBox'),
    'modal.kapat': ('Modal kapatma: .box > button.x.mx', f'{UI_CORE}:242'),
    'modal.baslik': ('Modal başlığı: .box > h2 (::before halk simgesi)', f'{UI_CORE}:255'),
    'modal.icerik': ('Modal içeriği: .box > .in (p + .mbtns)', f'{UI_CORE}:255'),
}
DURUM_ACIKLAMA = {
    'normal': 'varsayılan', 'secili': '.on (sekme seçili)', 'basili': ':active (CDP forcePseudoState; dokunmatik basılı)',
    'kilitli': 'disabled + opacity:.5 (ui-core tabsHtml t.off) / kilitli içerik', 'devre_disi': '[disabled] düğme',
    'iyi': '.up', 'normal2': 'ikinci örnek satır (nadirlik etiketli)', 'g0': 'nadirlik 0 (Standart)', 'g1': 'nadirlik 1 (Nadir)', 'g2': 'nadirlik 2 (Eşsiz)',
}

bilesenler = {}
for ad, durumlar in HAM['bilesenler'].items():
    acik, kaynak = KATALOG.get(ad, ('', ''))
    b = {'aciklama': acik, 'isaretleme_kaynagi': kaynak, 'durumlar': {}}
    for dur, parcalar in durumlar.items():
        b['durumlar'][dur] = {'aciklama': DURUM_ACIKLAMA.get(dur, dur), 'parcalar': {pn: parca_donustur(p) for pn, p in parcalar.items()}}
    if 'normal' in b['durumlar']:
        for dur, x in b['durumlar'].items():
            if dur == 'normal':
                continue
            x['normalden_fark'] = {pn: fark(b['durumlar']['normal']['parcalar'].get(pn, {}), p) for pn, p in x['parcalar'].items()}
            x['normalden_fark'] = {k: v for k, v in x['normalden_fark'].items() if v}
    bilesenler[ad] = b

# ---------- 4. Değişkenler: halk teması ----------
def degisken_temiz(v):
    d = v.get('deger')
    if isinstance(d, str) and ('blob:' in d or 'data:' in d):
        d = BLOB.sub('url(…çalışma anı görseli…)', d)
    return {'deger': d, 'kaynak': v.get('kaynak')}

dE, dK = HAM['degiskenler'].get('Elentha', {}), HAM['degiskenler'].get('Kragmir', {})
ortak_deg, halk_deg = {}, {'Elentha': {}, 'Kragmir': {}}
for k in sorted(set(dE) | set(dK)):
    a, b = dE.get(k), dK.get(k)
    if a and b and degisken_temiz(a) == degisken_temiz(b):
        if a.get('deger') is not None:
            ortak_deg[k] = degisken_temiz(a)
    else:
        if a:
            halk_deg['Elentha'][k] = degisken_temiz(a)
        if b:
            halk_deg['Kragmir'][k] = degisken_temiz(b)

# ---------- 5. Sprite kopyalama + dokuz dilim kaydı ----------
os.makedirs(SPR_KOK, exist_ok=True)
toplam = 0
dilim_kayit = {}
for s in spritelar.values():
    hedef = os.path.join(SPR_KOK, s['klasor'], s['dosya'])
    os.makedirs(os.path.dirname(hedef), exist_ok=True)
    shutil.copyfile(s.pop('_dosya'), hedef)
    s['bayt'] = os.path.getsize(hedef)
    toplam += s['bayt']
# sprite → border: jetonlardaki border-image dilimlerinden (aynı sprite birden çok dilimle kullanılırsa ilk normal durum)
def dilim_tara(ad, dur, pn, parca):
    for kat in ['ortak'] + HALKLAR:
        src = (parca.get(kat) or {}).get('border-image-source')
        if not src or not src.get('sprite'):
            continue
        dl = parca.get('dokuz_dilim')
        if isinstance(dl, dict) and 'unity_border_LBRT' not in dl:
            dl = dl.get(kat) or next(iter(dl.values()))
        if not dl:
            continue
        yol = src['sprite']
        onceki = dilim_kayit.get(yol)
        if onceki and onceki['border_LBRT'] != dl['unity_border_LBRT']:
            # Unity'de bir sprite'ın tek border'ı olur: aynı doku başka dilimle kullanılıyorsa ayrı kopya (…_dilimN.png)
            yol = yol[:-4] + '_dilim' + '_'.join(str(x) for x in sorted(set(dl['dilim_ust_sag_alt_sol']))) + '.png'
            if yol not in dilim_kayit:
                kopya = next(v for v in spritelar.values() if v['unity'] == src['sprite'])
                yeni = dict(kopya, unity=yol, dosya=os.path.basename(yol), kullanan=[f'{ad}@{dur}.{pn}'], not_kopya=f'{kopya["dosya"]} ile aynı doku; farklı dokuz dilim kenarı için ayrı dosya')
                hedef = os.path.join(SPR_KOK, yeni['klasor'], yeni['dosya']); shutil.copyfile(os.path.join(SPR_KOK, kopya['klasor'], kopya['dosya']), hedef)
                spritelar['kopya:' + yol] = yeni
            eski = src['sprite']; src['sprite'] = yol
            src['css'] = src['css'].replace(eski, yol) if isinstance(src.get('css'), str) else src.get('css')
        k = dilim_kayit.setdefault(yol, {'border_LBRT': dl['unity_border_LBRT'], 'css_dilim_ust_sag_alt_sol': dl['dilim_ust_sag_alt_sol'], 'kullanim': []})
        k['kullanim'].append({'bilesen': f'{ad}@{dur}.{pn}', 'cizim_kalinligi_px': dl['cizim_kalinligi_px'], 'ppu_carpani': dl['ppu_carpani'], 'dolgu': dl['dolgu']})
for ad, b in bilesenler.items():
    for dur, x in b['durumlar'].items():
        for pn, p in x['parcalar'].items():
            dilim_tara(ad, dur, pn, p)
            for ps in ('::before', '::after'):
                if ps in p:
                    dilim_tara(ad, dur, pn + ps, p[ps])
toplam = 0
for s in spritelar.values():
    s['bayt'] = os.path.getsize(os.path.join(SPR_KOK, s['klasor'], s['dosya'])); toplam += s['bayt']
    if s['unity'] in dilim_kayit:
        s['border_LBRT'] = dilim_kayit[s['unity']]['border_LBRT']

dokuz = {
    '_aciklama': 'UiIceAktarim.cs bu dosyayı okur: anahtar = Assets yolu, border_LBRT = Sprite border (sol, alt, sağ, üst; doku pikseli). '
                 'Kaynak: web border-image-slice değerleri (unity/tools/tasarim_jetonlari.json, kaynak dosya:satır orada). '
                 'Üretici: unity/kabul/jeton_uret.py. unity/tools/dokuz_dilim.json (varlik_cikar.mjs) ile aynı biçim değil; o dosya da okunur (cikti yoluyla eşlenir).',
    'spritelar': {k: v for k, v in sorted(dilim_kayit.items())},
}
json.dump(dokuz, open(os.path.join(UNITY, 'KorantKesit', 'Assets', '_Korant', 'UI', 'dokuz_dilim.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# ---------- 6. Tahminler ve genel jetonlar ----------
TAHMIN = '(tahmin)'
genel = {
    'birim': {'css_px_unity': 2, 'aciklama': '1 CSS px = 2 Unity birimi; referans tuval 1760×812 (= 880×406 CSS px), CanvasScaler Match=1 (yükseklik). Kaynak: unity/GECIS_REHBERI.md',
              'arayuz_olcegi': {'deger': 1, 'kaynak': 'oyun-son/js/a11y.js:7,34 (--uis varsayılan 1); oyun-son/css/temel.css:417 #win,#modal zoom: var(--uis,.95)',
                                'not': 'Kullanıcı ayarı (Erişilebilirlik > arayüz ölçeği) değiştirirse #win/#modal zoom alır; Unity: pencere kökünde localScale.'},
              'buyuk_ekran_olcegi': {'deger': '--wz = max(1, min(h/660, w/1180, 1.6))', 'kaynak': 'oyun-son/js/orient.js:67; oyun-son/css/kul-demir.css:670',
                                     'not': 'Telefonda (880×406, 667×375) 1; büyük ekranda pencere çerçevesine zoom.'}},
    'tema': {
        'mekanizma': 'html[data-faction="sancak"] = Elentha, html[data-faction="ocak"] = Kragmir. Halk seçimi: oyun-son/js/ui-ses.js:104-105 setRace, oyun-son/js/ui-hub.js:155. '
                     'Görseller halk paketlerinden gelir: p35-v13.js/p35-v15.js/p35-v16.js (.bin → blob → kökte --v13-*/--v15-*/--v16-*), ui-kaplama.js kdPaket (--kdg-*) ve p24Kit (--k-*, html.k24). '
                     'CSS seçicileri [data-faction] ile aynı değişkeni halka göre farklı sprite\'a bağlar; bileşen yapısı iki halkta aynıdır.',
        'unity_onerisi': 'Halk teması = bir ScriptableObject (Elentha/Kragmir) içinde aynı anahtarlı sprite + renk tablosu; bileşenler anahtarla okur. Sprite dosya adları iki halk klasöründe aynıdır. ' + TAHMIN,
        'ortak_degiskenler': ortak_deg,
        'halk_degiskenleri': halk_deg,
    },
    'yazi_tipleri': {
        'Inter': {'gercek_dosya': 'Source Serif 4', 'agirliklar': {'400': 'source-serif-4-*-400', '600': 'source-serif-4-*-600', '800': 'source-serif-4-*-700 (800 istenir, 700 dosyası yüklenir)'},
                  'kaynak': 'oyun-son/css/fonts.css:8-13 (@font-face; Inter adı Source Serif 4 dosyalarına bağlı)'},
        'Cinzel': {'agirliklar': {'700': 'cinzel-*-700', '800': 'en yakın: 900 dosyası (tarayıcı 800 için 900 seçer)', '900': 'cinzel-*-900'}, 'kaynak': 'oyun-son/css/fonts.css:4-7', 'not': '--display: Cinzel, Georgia, serif (oyun-son/kaynak.html:14)'},
        'K11 Sans': {'gercek_dosya': 'Roboto 500', 'kaynak': 'oyun-son/css/v51-hud11.css:7-8', 'not': 'yalnız HUD (k11hud); pencere bileşenlerinde kullanılmaz'},
        'govde': {'font-family': 'Inter, system-ui, sans-serif', 'font-size': '14px (28 birim)', 'kaynak': 'oyun-son/kaynak.html:23'},
    },
    'dokunma_alani': {'min_px': 44, 'min_unity': 88, 'kaynak': 'unity/GECIS_REHBERI.md (44px→88 birim); oyun-son/css/duzen.css:506-523 (.btn min-height 40px, .btn.sm 32px — görsel yükseklik); '
                      'oyun-son/css/p35-kit.css (F-006 dokunma alanı)', 'unity_onerisi': 'Görsel yüksekliği 38px (.btn.sm) / 47px (.btn) olan düğmelerde dokunma alanını en az 88 birime büyüten görünmez Image (raycastTarget) ' + TAHMIN},
    'durum_mekanizmalari': {
        'basili': 'Web\'de ayrı basılı sprite YOK: :active kuralları vitrinde (CDP forcePseudoState) ölçüldü; fark listesi her durumda normalden_fark alanında. Düğme: translateY(1px) + brightness(1.2) (oyun-son/css/p24-ekranlar.css:68); sekme: translateX(1px) (oyun-son/kaynak.html:1765). Unity karşılığı: basılıyken içerik 2 birim kaydırma + renk çarpanı >1 için ek parlak katman ya da malzeme ' + TAHMIN,
        'devre_disi': 'filter: grayscale(.8) brightness(.7) (oyun-son/css/p24-ekranlar.css:69) — ayrı sprite yok. Unity: gri tonlama malzemesi (UI/Default + grayscale) veya renk çarpanı ~#B3B3B3 ile yaklaşık ' + TAHMIN,
        'kilitli': 'Sekme: disabled + style="opacity:.5" (oyun-son/js/ui-core.js:275). İçerik: chip "Kilitli · Sv. X" + disabled düğme + .hint ri("lock").',
        'secili': 'Sekme .on → ayrı sprite (sekme-aktif) ve renk; bkz. sekme@secili.',
    },
    'pisirilmis_efektler': {
        'aciklama': 'Gradyanlar ve gölgeler (box-shadow, text-shadow, radial-gradient) Unity uGUI\'de birebir yok. text-shadow → TMP Underlay (offset/softness) veya Shadow bileşeni; '
                    'box-shadow ve gradyan katmanları → ayrı Image + önceden pişirilmiş PNG gerekir. Bu teslimde ayrı pişmiş görsel ÜRETİLMEDİ; değerler jetonlarda css olarak duruyor ' + TAHMIN,
    },
}

cikti = {
    '_aciklama': 'Korant tasarım jetonları (web → Unity). Değerler oyun-son/ CSS\'inin tarayıcıda (Chromium, Playwright) hesaplanmış sonuçlarıdır; '
                 'her özellikte kaynak = kazanan CSS bildiriminin dosya:satırı (satır içi stiller oyun-son/kaynak.html satırıyla; çalışma anı değişkenleri yükleyici JS adıyla). '
                 'css = hesaplanmış değer (dört kenarlı gruplarda null = başlangıç değeri 0/auto); unity = ×2 birim; onemli = !important; bildirim = yazıldığı biçim. Sprite yolları Assets/_Korant/UI/Sprites altında. '
                 '"(tahmin)" ile işaretli her şey ölçülmemiş öneridir.',
    'uretim': datetime.datetime.now(datetime.timezone.utc).replace(microsecond=0).isoformat(),
    'uretici': 'unity/kabul/vitrin.html + unity/kabul/jeton_cikar.js → unity/kabul/jeton_uret.py',
    'olcum': {'goruntu_alani_css_px': [880, 406], 'kok_siniflari': 'p23 giris2 short gfx-low lang-tr p35 roller sehir2 amblemli glifli v13 v13ek v15 v15-ortak v15-halk v16 v16-kit k11 k24 sahneli fxui (canlı başkentten alındı)',
              'referans_goruntuler': 'unity/kabul/web/*.png, yerleşim unity/kabul/vitrin_duzeni.json'},
    'genel': genel,
    'bilesenler': bilesenler,
    'spritelar': {v['unity']: {k: vv for k, vv in v.items() if k != 'unity'} for v in spritelar.values()},
    'uyarilar': HAM.get('uyarilar', []),
}
yol = os.path.join(UNITY, 'tools', 'tasarim_jetonlari.json')
json.dump(cikti, open(yol, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('yazıldı', os.path.relpath(yol, KOK), os.path.getsize(yol), 'bayt;', len(bilesenler), 'bileşen;',
      sum(len(b['durumlar']) for b in bilesenler.values()), 'durum;', len(spritelar), 'sprite,', round(toplam / 1048576, 2), 'MB')
