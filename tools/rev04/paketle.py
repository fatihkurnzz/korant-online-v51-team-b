#!/usr/bin/env python3
# REV04 grafik paketleyicisi (fail-closed). Kullanım:
#   python3 -I tools/rev04/paketle.py            kanon tablolarından paketleri ÜRETİR (kaynak kökleri gerekir)
#   python3 -I tools/rev04/paketle.py --denetle  yalnız denetler: depo içindeki paketler manifestle bayt/karma eşit mi (kaynak gerekmez)
# Girdi : tools/rev04/kanon/*.json  — [{ "k": "<kategori>:<oyun kimliği[@halk]>", "paket": "<ad>", "kaynak": "<KOK>/<yol>",
#           "sha256": "<kaynak dosya karması>", "boyut": [g, y] | null, "kalite": 90, "kirp": [l,t,r,b] | null, "not": "",
#           "beyaz_temizle": true | yok }]  — beyaz_temizle: kapalı boşlukta kalmış SAF beyaz opak arka plan artıklarını saydam yapar
#           (yalnız gözle doğrulanmış kimliklerde açılır; özgün kaynak dosyası değişmez, yalnız yayın türevi).
#         Kaynak kökleri (TABAN / EK_URETIM / KAPANIS) REV04_KOK ortam değişkeninde (varsayılan: oturum çalışma alanı). Özgünler
#         depoya ve yayına GİRMEZ; her girdinin karması teslim listesiyle (docs/…/rev04/01_TUM_KAYNAK_DOSYA_SHA256.csv) ve kanon
#         satırıyla denetlenir.
# Çıktı : oyun-son/img/r4/<paket>.bin (parçalar art arda), oyun-son/js/rev04-dizin.js (ÜRETİLMİŞ; elle düzenleme),
#         tools/rev04/manifest.json (kaynak karması → oyun kimliği/yuva → boyut → paket/ofset/uzunluk → yayın karması → sürüm).
# Durdurur (çıkış 1): eksik kaynak, karma uyuşmazlığı, teslim listesinde olmayan dosya, yinelenen anahtar, WebP olmayan çıktı,
#         tanımsız kategori, bütçe aşımı (paket başına ve toplam).
import csv, hashlib, io, json, os, sys
from pathlib import Path
from PIL import Image

DEPO = Path(__file__).resolve().parents[2]
OYUN = DEPO / 'oyun-son'
KANON = DEPO / 'tools/rev04/kanon'
MANIFEST = DEPO / 'tools/rev04/manifest.json'
TESLIM = DEPO / 'docs/B_KOORDINASYON/kanit_fable/rev04/01_TUM_KAYNAK_DOSYA_SHA256.csv'
KOK = Path(os.environ.get('REV04_KOK', '/tmp/claude-0/s/333146627877/scratchpad/rev04/kok'))
ONBELLEK = Path(os.environ.get('REV04_ONBELLEK', str(KOK.parent / 'onbellek')))
KATEGORI = {'yetenek', 'simge', 'esya', 'zirh', 'taki', 'kahraman', 'yuz', 'npc', 'yoldas', 'rozet', 'yaratik', 'vfx', 'sahne', 'kit'}
PAKET_BUTCE = 6_000_000   # tek paket (tembel iner)
TOPLAM_BUTCE = 40_000_000  # bütün REV04 paketleri


def dur(m):
    print('REV04 PAKET HATASI:', m, file=sys.stderr)
    sys.exit(1)


def sha(b):
    return hashlib.sha256(b).hexdigest()


def webp_mi(b):
    return b[:4] == b'RIFF' and b[8:12] == b'WEBP'


def teslim_listesi():
    t = {}
    if not TESLIM.exists():
        dur(f'teslim karma listesi yok: {TESLIM}')
    for r in csv.DictReader(io.StringIO(TESLIM.read_text('utf-8-sig'))):
        t[r['kaynak_koku'] + '/' + r['dosya_yolu']] = r['sha256'].strip().lower()
    return t


def beyaz_temizle(im, esik=247, minpx=30, acik=0.15):
    """Kapalı beyaz arka plan artıkları: opak (alfa > 200) ve SAF beyaz (her kanal ≥ esik) bitişik adacıklardan, alanı ≥ max(minpx,
    tuvalin %0,012'si) olan ve 2 px çevresinin < %15'i saydam olanlar (figürün içinde kapalı kalmış boşluk: kol-gövde arası, zincir
    halkası, pelerin yırtığı) saydam yapılır. Dış saydam bölgeye açık beyazlar (duman, parıltı, kemik ucu) ve küçük/renkli
    parlamalar DOKUNULMADAN kalır. Kör eşik değildir; yine de yalnız föyde gözle doğrulanan kimliklerde açılır."""
    import numpy as np
    from scipy import ndimage as ndi
    a = np.array(im.convert('RGBA'))
    al = a[:, :, 3]
    w = (al > 200) & (a[:, :, :3].min(2) >= esik)
    lab, n = ndi.label(w, structure=np.ones((3, 3)))
    if not n:
        return im
    sz = ndi.sum(w, lab, range(1, n + 1))
    thr = max(minpx, 0.00012 * al.size)
    sil = np.zeros(al.shape, bool)
    for i, dl in enumerate(ndi.find_objects(lab)):
        if sz[i] < thr:
            continue
        ky = slice(max(0, dl[0].start - 3), dl[0].stop + 3)
        kx = slice(max(0, dl[1].start - 3), dl[1].stop + 3)
        m = lab[ky, kx] == i + 1
        halka = ndi.binary_dilation(m, iterations=2) & ~m
        if (al[ky, kx][halka] <= 16).mean() < acik:
            sil[ky, kx] |= m
    if not sil.any():
        return im
    a[sil] = (0, 0, 0, 0)
    return Image.fromarray(a, 'RGBA')


_TEMIZ = {}


def turet(b, e):
    """Kaynak baytlarından yayın baytları. boyut/kirp/beyaz_temizle yoksa ve kaynak WebP ise baytlar AYNEN kalır."""
    if not e.get('boyut') and not e.get('kirp') and not e.get('beyaz_temizle') and webp_mi(b):
        return b, None
    # Türev önbelleği (yalnız hız; depo dışı): aynı kaynak karması + aynı parametreler + aynı kodlayıcı sürümü → aynı baytlar
    anahtar = sha(json.dumps([sha(b), e.get('boyut'), e.get('kirp'), e.get('kalite', 90), bool(e.get('beyaz_temizle')), e.get('yontem', 6),
                              Image.__version__, 2]).encode())
    of = ONBELLEK / anahtar
    if of.is_file():
        y = of.read_bytes()
        if webp_mi(y):
            return y, list(Image.open(io.BytesIO(y)).size)
    im = Image.open(io.BytesIO(b))
    im.load()
    im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB')
    if e.get('beyaz_temizle'):
        h = sha(b)
        if h not in _TEMIZ:
            _TEMIZ[h] = beyaz_temizle(im)
        im = _TEMIZ[h]
    if e.get('kirp'):
        im = im.crop(tuple(e['kirp']))
    if e.get('boyut'):
        g, y = e['boyut']
        if (g, y) != im.size:
            if abs(g / y - im.width / im.height) > 0.02:
                dur(f"{e['k']}: boyut {g}x{y} kaynak oranını bozar ({im.width}x{im.height})")
            im = im.resize((g, y), Image.LANCZOS)
    o = io.BytesIO()
    im.save(o, 'WEBP', quality=int(e.get('kalite', 90)), method=int(e.get('yontem', 6)))
    try:
        ONBELLEK.mkdir(parents=True, exist_ok=True)
        gec = of.with_suffix('.%d' % os.getpid())
        gec.write_bytes(o.getvalue())
        gec.replace(of)
    except OSError:
        pass
    return o.getvalue(), list(im.size)


def kanon_oku():
    girdiler, gor = [], {}
    for f in sorted(KANON.glob('*.json')):
        for e in json.loads(f.read_text('utf8')):
            for a in ('k', 'paket', 'kaynak', 'sha256'):
                if not e.get(a):
                    dur(f'{f.name}: {a} alanı eksik: {e}')
            kat = e['k'].split(':', 1)[0]
            if kat not in KATEGORI:
                dur(f"{f.name}: tanımsız kategori: {e['k']}")
            if e['k'] in gor:
                dur(f"yinelenen anahtar {e['k']} ({gor[e['k']]} ve {f.name})")
            gor[e['k']] = f.name
            girdiler.append(e)
    if not girdiler:
        dur('kanon tablosu boş')
    return girdiler


def ciktilari_yaz(ciktilar):
    """Önce bütün geçici dosyaları yaz; ardından tek tek değiştir (kümenin tamamı atomik değildir)."""
    geciciler = []
    try:
        for hedef, b in ciktilar.items():
            hedef.parent.mkdir(parents=True, exist_ok=True)
            gec = hedef.with_name(f'.{hedef.name}.tmp-{os.getpid()}-{len(geciciler)}')
            with gec.open('xb') as f:
                geciciler.append((gec, hedef))
                f.write(b)
        for gec, hedef in geciciler:
            gec.replace(hedef)
    finally:
        for gec, _ in geciciler:
            try:
                gec.unlink(missing_ok=True)
            except OSError:
                pass


def uret():
    teslim = teslim_listesi()
    girdiler = kanon_oku()
    paketler = {}
    for e in girdiler:
        yol = KOK / e['kaynak']
        if not yol.is_file():
            dur(f"kaynak yok: {e['kaynak']} ({e['k']})")
        b = yol.read_bytes()
        h = sha(b)
        if h != e['sha256'].lower():
            dur(f"kaynak karması kanonla uyuşmuyor: {e['kaynak']} ({e['k']})")
        if teslim.get(e['kaynak']) != h:
            dur(f"kaynak teslim karma listesinde yok ya da farklı: {e['kaynak']}")
        y, boyut = turet(b, e)
        if not webp_mi(y):
            dur(f"çıktı WebP değil: {e['k']}")
        if boyut is None:
            boyut = list(Image.open(io.BytesIO(y)).size)
        paketler.setdefault(e['paket'], []).append((e, y, boyut))
    cik = OYUN / 'img/r4'
    # Ana kaynakların yeniden derlenmesi bağımsız Gemini seçkisini ezmesin.
    if MANIFEST.exists():
        extras = [r for r in json.loads(MANIFEST.read_bytes())['parcalar']
                  if r['kaynak'].startswith('Gemini/NB3/')]
        if extras:
            data = (cik / 'esya.bin').read_bytes()
            keys = {r['k'] for r in extras}
            if len(keys) != len(extras) or any(r['paket'] != 'esya' for r in extras):
                dur('NB3 dizini geçersiz')
            paketler['esya'] = [t for t in paketler['esya'] if t[0]['k'] not in keys]
            for r in extras:
                chunk = data[r['ofset']:r['ofset'] + r['uzunluk']]
                if sha(chunk) != r['yayin_sha256']:
                    dur('NB3 simgesi doğrulanamadı: ' + r['k'])
                paketler['esya'].append((dict(r, sha256=r['kaynak_sha256']), chunk, r['boyut']))
    # Bütün tamponlar, bütçeler ve metadata hazır olmadan geçerli çıktılara dokunma.
    ciktilar, rapor = {}, []
    dizin, man, toplam = {}, [], 0
    for p in sorted(paketler):
        l = sorted(paketler[p], key=lambda x: x[0]['k'])
        buf = b''.join(y for _, y, _ in l)
        if len(buf) > PAKET_BUTCE:
            dur(f'paket bütçesi aşıldı: {p} {len(buf)} > {PAKET_BUTCE}')
        toplam += len(buf)
        ph = sha(buf)
        ciktilar[cik / f'{p}.bin'] = buf
        o, v = 0, []
        for e, y, boyut in l:
            v.append([e['k'], o, len(y)])
            man.append({'k': e['k'], 'kaynak': e['kaynak'], 'kaynak_sha256': e['sha256'].lower(), 'boyut': boyut, 'paket': p,
                        'ofset': o, 'uzunluk': len(y), 'yayin_sha256': sha(y), 'bayt_ayni': y is not None and sha(y) == e['sha256'].lower()})
            o += len(y)
        dizin[p] = {'u': f'img/r4/{p}.bin?v={ph[:10]}', 'n': len(buf), 'h': ph, 'v': v}
        rapor.append(f'{p:16} {len(l):4} parça {len(buf):9} bayt')
    if toplam > TOPLAM_BUTCE:
        dur(f'toplam bütçe aşıldı: {toplam} > {TOPLAM_BUTCE}')
    surum = sha(json.dumps(dizin, sort_keys=True).encode())[:12]
    dizin_metni = (
        '// OTOMATİK ÜRETİLİR (tools/rev04/paketle.py) — elle düzenleme. p[paket] = { u: adres, n: bayt, h: sha256, v: [[anahtar, ofset, uzunluk]] }\n'
        + 'export const R4 = ' + json.dumps({'s': surum, 'p': dizin}, ensure_ascii=False, separators=(',', ':')) + ';\n')
    manifest_metni = json.dumps({'surum': surum, 'paketler': {p: {'bayt': d['n'], 'sha256': d['h']} for p, d in dizin.items()},
                                'parcalar': man}, ensure_ascii=False, indent=1) + '\n'
    ciktilar[MANIFEST] = manifest_metni.encode('utf8')
    ciktilar[OYUN / 'js/rev04-dizin.js'] = dizin_metni.encode('utf8')
    h = denetle(ciktilar)
    if h:
        dur('yazma öncesi denetim: ' + '; '.join(h))
    # Bu klasörde diğer derleyicilerin paketleri de var. Yalnız kendi çıktılarını yaz.
    # Geçici dosyaları hazırladıktan sonraki çok dosyalı değiştirme, I/O/süreç kesintisinde atomik değildir.
    ciktilari_yaz(ciktilar)
    for satir in rapor:
        print(satir)
    print(f'toplam {len(man)} parça, {len(dizin)} paket, {toplam} bayt, sürüm {surum}')


def ek_paketler():
    """Ayrı üreticilerin yayın kayıtlarını doğrudan oyun dizinlerinden oku."""
    def oku(ad, ayir=' = '):
        metin = (OYUN / 'js' / (ad + '.js')).read_text('utf8')
        return json.JSONDecoder().raw_decode(metin.split(ayir, 1)[1].lstrip())[0]

    for ad in ('ahir', 'astra', 'iskele'):
        yield ad, oku(ad + '-dizin')
    for ad in ('destan', 'sunum'):
        yield from oku(ad + '-dizin').items()
    for ad in ('vahran', 'nb6', 'sonuc'):
        yield ad, oku('rev04', 'const ' + ad + ' = ')
    kit = oku('kit-dizin')
    yield 'kit', {'h': kit['h'], 'n': sum(x[2] for x in kit['parts'])}


def denetle(hazir=None):
    """Hazır tamponlar ya da depodaki paketler manifest/dizinle tutarlı mı (kaynak gerekmez)."""
    var = (lambda f: f.is_file()) if hazir is None else (lambda f: f in hazir)
    oku = (lambda f: f.read_bytes()) if hazir is None else (lambda f: hazir[f])
    hata = []
    if not var(MANIFEST):
        return ['manifest yok']
    m = json.loads(oku(MANIFEST))
    dz = oku(OYUN / 'js/rev04-dizin.js').decode('utf8')
    R4 = json.loads(dz[dz.index('export const R4 = ') + 18:dz.rindex('}') + 1])
    if R4['s'] != m['surum']:
        hata.append('dizin sürümü manifestle uyuşmuyor')
    bufs = {}
    for p, d in m['paketler'].items():
        f = OYUN / f'img/r4/{p}.bin'
        if not var(f):
            hata.append(f'paket yok: {p}')
            continue
        b = oku(f)
        bufs[p] = b
        if len(b) != d['bayt'] or sha(b) != d['sha256']:
            hata.append(f'paket karması/boyu uyuşmuyor: {p}')
        if p not in R4['p'] or R4['p'][p]['h'] != d['sha256'] or R4['p'][p]['n'] != d['bayt']:
            hata.append(f'dizin kaydı uyuşmuyor: {p}')
    paket_yollari = (OYUN / 'img/r4').glob('*.bin') if hazir is None else (f for f in hazir if f.parent == OYUN / 'img/r4' and f.suffix == '.bin')
    bilinen = set(m['paketler'])
    if hazir is None:
        for ad, kayit in ek_paketler():
            yol = f'img/r4/{ad}.bin'
            if ad in bilinen or kayit.get('u', yol).split('?')[0] != yol:
                hata.append(f'ek dizin yolu uyuşmuyor: {ad}')
                continue
            bilinen.add(ad)
            dosya = OYUN / yol
            if not dosya.is_file() or dosya.stat().st_size != kayit['n'] or sha(dosya.read_bytes()) != kayit['h']:
                hata.append(f'ek paket eksik veya karması/boyu uyuşmuyor: {ad}')
            elif ad == 'nb6':
                kaynak = json.loads((DEPO / 'tools/astra/nb6.json').read_text('utf8'))
                veri = dosya.read_bytes()
                if sorted(kayit['v']) != sorted([k, x['offset'], x['size']] for k, x in kaynak.items()):
                    hata.append('NB6 parça dizini uyuşmuyor')
                for k, x in kaynak.items():
                    o = x['offset']
                    if sha(veri[o:o + x['size']]) != x['sha256']:
                        hata.append(f'NB6 görsel karması uyuşmuyor: {k}')
    for f in paket_yollari:
        if f.stem not in bilinen:
            hata.append(f'manifestte olmayan paket: {f.name}')
    gor = set()
    dizin_v = {p: {k: (o, n) for k, o, n in d['v']} for p, d in R4['p'].items()}
    for x in m['parcalar']:
        if x['k'] in gor:
            hata.append(f"yinelenen anahtar: {x['k']}")
        gor.add(x['k'])
        b = bufs.get(x['paket'])
        if b is None:
            continue
        if x['ofset'] < 0 or x['ofset'] + x['uzunluk'] > len(b):
            hata.append(f"geçersiz aralık: {x['k']}")
            continue
        y = b[x['ofset']:x['ofset'] + x['uzunluk']]
        if not webp_mi(y):
            hata.append(f"imza WebP değil: {x['k']}")
        if sha(y) != x['yayin_sha256']:
            hata.append(f"yayın karması uyuşmuyor: {x['k']}")
        if dizin_v.get(x['paket'], {}).get(x['k']) != (x['ofset'], x['uzunluk']):
            hata.append(f"dizin aralığı manifestle uyuşmuyor: {x['k']}")
    n_dizin = sum(len(d['v']) for d in R4['p'].values())
    if n_dizin != len(m['parcalar']):
        hata.append(f"dizin parça sayısı {n_dizin} ≠ manifest {len(m['parcalar'])}")
    return hata


if __name__ == '__main__':
    if '--denetle' in sys.argv:
        h = denetle()
        print(json.dumps({'hata': h}, ensure_ascii=False))
        sys.exit(1 if h else 0)
    uret()
    h = denetle()
    if h:
        dur('üretim sonrası denetim: ' + '; '.join(h))
