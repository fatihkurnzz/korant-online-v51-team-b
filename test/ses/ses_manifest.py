# Korant ses denetimi (Faz 3 / g_ses) — ENVANTER + ÖLÇÜM + BAĞLANTI + LİSANS birleştirici.
# Kullanım:
#   python3 -I test/ses/ses_manifest.py <oyun-son> <baglanti.json> <cikti_klasoru> [kaynak_kok] [girdiler_klasoru]
#     baglanti.json : test/ses/ses_baglanti.mjs çıktısı
#     kaynak_kok    : teslim paketlerinin açılmış hâli (varsayılan /home/claude/korant_work/ses)
#     girdiler      : teslim zip'leri (varsayılan /home/claude/korant_src/TUM/GIRDILER)
# Çıktı: <cikti>/SES_MANIFEST.json (+ lisans_kayitlari/ kopyaları, doğrulanmış)
# BU BİR ÖLÇÜMDÜR; DİNLEME KABULÜ DEĞİLDİR. Oyun dosyalarına yazmaz.
import sys, os, json, re, subprocess, hashlib, tempfile, wave, zipfile, glob, shutil, datetime
import numpy as np
from scipy.signal import lfilter, correlate

OYUN, BAGLANTI, CIKTI = [os.path.abspath(a) for a in sys.argv[1:4]]
KAYNAK = sys.argv[4] if len(sys.argv) > 4 else '/home/claude/korant_work/ses'
GIRDI = sys.argv[5] if len(sys.argv) > 5 else '/home/claude/korant_src/TUM/GIRDILER'
DEPO = os.path.dirname(OYUN)
B = json.load(open(BAGLANTI, encoding='utf-8'))
os.makedirs(CIKTI, exist_ok=True)
FF = ['ffmpeg', '-hide_banner', '-nostdin', '-loglevel', 'error']
SR = 48000
TMP = tempfile.mkdtemp(prefix='sesman_')
sha_dosya = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
rel = lambda p: os.path.relpath(p, DEPO)
db = lambda v: round(20 * np.log10(v), 2) if v and v > 0 else None
ses_uz = ('.ogg', '.m4a', '.mp3', '.wav', '.flac', '.opus', '.aac')

# ---------------------------------------------------------------- ölçüm yardımcıları
def probe(p):
    j = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-show_format', '-show_streams', '-of', 'json', p]))
    a = next(s for s in j['streams'] if s['codec_type'] == 'audio'); f = j['format']
    return {'kodek': a['codec_name'], 'profil': a.get('profile'), 'ornekleme_hz': int(a['sample_rate']), 'kanal': int(a['channels']),
            'sure_sn': round(float(f['duration']), 4), 'bit_hizi_bps': int(f.get('bit_rate') or 0), 'kap': f['format_name'],
            'etiketler': {k: v for k, v in {**f.get('tags', {}), **a.get('tags', {})}.items() if k.lower() not in ('major_brand', 'minor_version', 'compatible_brands')}}

def coz(p, editlist=True):
    ch = probe(p)['kanal']
    on = [] if editlist else ['-ignore_editlist', '1']
    ham = subprocess.check_output(FF + on + ['-i', p, '-f', 'f32le', '-ac', str(ch), '-ar', str(SR), '-'])
    return np.frombuffer(ham, dtype='<f4').reshape(-1, ch).copy()

def wav_yaz(x, yol):
    with wave.open(yol, 'wb') as W:
        W.setnchannels(x.shape[1]); W.setsampwidth(2); W.setframerate(SR)
        W.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())

def ebur(p, dual=False):
    af = 'ebur128=peak=true' + (':dualmono=true' if dual else '')
    r = subprocess.run(FF[:-2] + ['-loglevel', 'info', '-i', p, '-af', af, '-f', 'null', '-'], capture_output=True, text=True)
    s = r.stderr[r.stderr.rfind('Summary:'):]
    g = lambda k: (lambda m: float(m.group(1)) if m else None)(re.search(k + r':\s+(-?[\d.]+)', s))
    return {'lufs': g('I'), 'lra': g('LRA'), 'tp_dbtp': g('Peak')}

def kw(sr=SR):
    import math
    G, Q, fc = 3.999843853973347, 0.7071752369554196, 1681.974450955533
    A = 10 ** (G / 40); w = 2 * math.pi * fc / sr; al = math.sin(w) / (2 * Q); c = math.cos(w)
    b1 = [A * ((A + 1) + (A - 1) * c + 2 * math.sqrt(A) * al), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - 2 * math.sqrt(A) * al)]
    a1 = [(A + 1) - (A - 1) * c + 2 * math.sqrt(A) * al, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - 2 * math.sqrt(A) * al]
    Q2, fc2 = 0.5003270373238773, 38.13547087602444
    w = 2 * math.pi * fc2 / sr; al = math.sin(w) / (2 * Q2); c = math.cos(w)
    return (b1, a1), ([(1 + c) / 2, -(1 + c), (1 + c) / 2], [1 + al, -2 * c, 1 - al])
KWC = kw()
def kfilt(x):
    (b1, a1), (b2, a2) = KWC
    return lfilter(b2, a2, lfilter(b1, a1, x, axis=0), axis=0).astype(np.float64)
def lufs_kapisiz(x, dual=False):
    y = kfilt(x); ms = float(np.sum(np.mean(y ** 2, axis=0)))
    if dual and x.shape[1] == 1: ms *= 2
    return round(-0.691 + 10 * np.log10(ms), 2) if ms > 0 else None
def mmax(x, dual=False):
    y = kfilt(x); w = int(0.4 * SR)
    if len(y) < w: y = np.vstack([y, np.zeros((w - len(y), y.shape[1]))])
    p = np.sum(y ** 2, axis=1); c = np.concatenate([[0], np.cumsum(p)]); ms = (c[w:] - c[:-w]) / w
    if dual and x.shape[1] == 1: ms = ms * 2
    m = float(ms.max()); return round(-0.691 + 10 * np.log10(m), 2) if m > 0 else None

def dikis(x, ms=50):
    k = int(SR * ms / 1000); son, ilk = x[-k:], x[:k]
    r = lambda a: float(np.sqrt(np.mean(a.astype(np.float64) ** 2))) or 1e-12
    sicr = float(np.max(np.abs(x[0] - x[-1])))
    yerel = float(np.percentile(np.abs(np.diff(np.concatenate([son, ilk]), axis=0)), 99))
    oran = sicr / yerel if yerel > 0 else None
    fark = abs(20 * np.log10(r(son) / r(ilk)))
    return {'rms_fark_db': round(fark, 2), 'sicrama': round(sicr, 5), 'yerel_p99': round(yerel, 5), 'sicrama_orani': round(oran, 2) if oran else None,
            'tik_supheli': bool(sicr > 0.02 and oran and oran > 2.0), 'duzey_basamagi': bool(fark > 3)}


def f0_medyan(x):
    """Kaba temel frekans tahmini (özilinti, 40 ms çerçeve, 70-400 Hz). Cinsiyet KANITI DEĞİLDİR; yalnız ölçüm ipucu."""
    m = x.mean(axis=1); h = int(SR * 0.04); st = int(SR * 0.02); v = []
    esik = 0.1 * float(np.max(np.abs(m)) or 1)
    for i in range(0, len(m) - h, st):
        c = m[i:i + h] - m[i:i + h].mean()
        if float(np.sqrt(np.mean(c ** 2))) < esik * 0.5: continue
        r = correlate(c, c, mode='full')[h - 1:]
        lo, hi = int(SR / 400), int(SR / 70)
        k = int(np.argmax(r[lo:hi])) + lo
        if r[k] > 0.45 * r[0]: v.append(SR / k)
    return round(float(np.median(v)), 1) if len(v) >= 5 else None

# ---------------------------------------------------------------- 1) ENVANTER
def envanter():
    A = os.path.join(OYUN, 'audio'); L = []
    for k, _, fs in os.walk(OYUN):
        for f in fs:
            if f.lower().endswith(ses_uz): L.append(os.path.join(k, f))
    return sorted(L)
tum = envanter()
cal = [p for p in tum if p.startswith(os.path.join(OYUN, 'audio') + os.sep)]
dis = [p for p in tum if p not in cal]
F = {}
for p in cal:
    r = rel(os.path.join(OYUN, os.path.relpath(p, OYUN))); yol = os.path.relpath(p, OYUN)
    F[yol] = {'yol': yol, 'boyut': os.path.getsize(p), 'sha256': sha_dosya(p), **probe(p)}
print('envanter', len(F), flush=True)

# ---------------------------------------------------------------- 2) KİMLİK → DOSYA BAĞI
vm = lambda i: f'audio/v51/muzik/{i}'
muzik_idler = [m['id'] for m in B['muzik']]; amb_idler = [a['id'] for a in B['amb']]
baglar = {}  # yol -> [kimlik...]
def bagla(yol, kim): baglar.setdefault(yol, []).append(kim)
eksik = []  # kimlik var, dosya yok
def var(yol):
    if yol not in F: eksik.append(yol); return False
    return True
for i in muzik_idler:
    for uz in ('.ogg', '.m4a'):
        if var(vm(i) + uz): bagla(vm(i) + uz, 'muzik:' + i)
for i in amb_idler:
    for uz in ('.ogg', '.m4a'):
        if var(f'audio/v51/amb/{i}{uz}'): bagla(f'audio/v51/amb/{i}{uz}', 'amb:' + i)
for dosya, kim in [('sfx', 'sfx_sprite'), ('npc-elentha', 'npc_sprite:elentha'), ('npc-kragmir', 'npc_sprite:kragmir')]:
    for uz in ('.ogg', '.m4a'):
        if var(f'audio/v51/{dosya}{uz}'): bagla(f'audio/v51/{dosya}{uz}', kim)
ESKI = {'intro': 'mus.intro', 'kizil-goz': 'mus.fragman', 'arka-plan': 'mus.tema', 'boss': 'mus.boss'}
for ad, loop in ESKI.items():
    for uz in ('.ogg', '.mp3'):
        if var(f'audio/{ad}{uz}'): bagla(f'audio/{ad}{uz}', 'eski_muzik:' + loop)
yetim = sorted(set(F) - set(baglar))
# kod başvuruları: js/ içinde 'audio/…' metni (dosya adı ya da kök) — kimlik tablosunun dışında kalan başvuru var mı
metin = ''.join(open(os.path.join(OYUN, 'js', f), encoding='utf-8', errors='ignore').read() for f in os.listdir(os.path.join(OYUN, 'js')) if f.endswith('.js') and f != 'ses-v51-harita.js')
sw = [open(os.path.join(OYUN, f), encoding='utf-8', errors='ignore').read() for f in ('sw.js', 'index.html', 'manifest.webmanifest') if os.path.exists(os.path.join(OYUN, f))]
kod_basvuru = sorted(set(re.findall(r"audio/[A-Za-z0-9_\-/]+", metin)))
sw_ses = sorted(set(re.findall(r"audio/[A-Za-z0-9_\-/.]+", ''.join(sw))))

# ---------------------------------------------------------------- 3) DOSYA ÖLÇÜMÜ
DONGU_MUZIK = {f'audio/v51/muzik/{i}' for i in muzik_idler if i.startswith('m')} | {'audio/kizil-goz', 'audio/arka-plan', 'audio/boss', 'audio/intro'}
for yol, d in sorted(F.items()):
    p = os.path.join(OYUN, yol); x = coz(p); e = ebur(p)
    d.update({'lufs': e['lufs'], 'lra': e['lra'], 'tp_dbtp': e['tp_dbtp'], 'ornek_tepe_dbfs': db(float(np.max(np.abs(x)))),
              'rms_dbfs': db(float(np.sqrt(np.mean(x.astype(np.float64) ** 2)))), 'cozulen_ornek': int(x.shape[0]), 'cozulen_sure_sn': round(x.shape[0] / SR, 4)})
    kok = os.path.splitext(yol)[0]
    if kok.startswith('audio/v51/amb/') or kok in DONGU_MUZIK:
        d['dikis_ham'] = dikis(x)
    if yol.endswith('.m4a'):
        y = coz(p, editlist=False); d['m4a_editlistsiz_fazla_ornek'] = int(y.shape[0] - x.shape[0])
    print('olc', yol, d['lufs'], d['tp_dbtp'], flush=True)

# ---------------------------------------------------------------- 4) SPRITE PARÇALARI
def kes(x, b, du): return x[int(round(b * SR)):int(round((b + du) * SR))]
PARCA = {'sfx': {}, 'npc': {}}
def parca_olc(x, b, du, dual):
    p = kes(x, b, du); w = os.path.join(TMP, 'p.wav'); wav_yaz(p, w); e = ebur(w, dual); k = int(SR * 0.005)
    return {'bas': b, 'sure': du, 'lufs_kapisiz': lufs_kapisiz(p, dual), 'mmax': mmax(p, dual), 'tp_dbtp': e['tp_dbtp'], 'tepe_dbfs': db(float(np.max(np.abs(p)))),
            'ilk5ms_tepe_db': db(float(np.max(np.abs(p[:k])))), 'son5ms_tepe_db': db(float(np.max(np.abs(p[-k:])))), 'n': int(len(p))}, p
parca_pcm = {}
for dosya, tablo, anahtar, dual in [('sfx', B['sfx_nokta'], 'sfx', False), ('npc-elentha', B['npc_nokta']['elentha'], 'npc', True), ('npc-kragmir', B['npc_nokta']['kragmir'], 'npc', True)]:
    for uz in ('.ogg', '.m4a'):
        yol = f'audio/v51/{dosya}{uz}'; x = coz(os.path.join(OYUN, yol)); toplam = x.shape[0] / SR
        for kim, v in tablo.items():
            b, du = v; o, p = parca_olc(x, b, du, dual); o['disari_tasar'] = bool(b + du > toplam + 0.001)
            PARCA[anahtar].setdefault(kim, {})[uz[1:]] = o
            if uz == '.ogg': parca_pcm[kim] = p
    print('parca', dosya, flush=True)

# sprite içi örtüşme / boşluk (ogg süresine göre)
def sprite_kontrol(tablo, dosya):
    s = sorted(tablo.items(), key=lambda kv: kv[1][0]); ort = []
    for (a, (b1, d1)), (c, (b2, d2)) in zip(s, s[1:]):
        if b1 + d1 > b2 + 1e-6: ort.append([a, c, round(b1 + d1 - b2, 4)])
    return {'dosya': dosya, 'parca': len(tablo), 'ortusen': ort, 'son_bitis_sn': round(max(b + d for b, d in tablo.values()), 4), 'dosya_sure_sn': F[f'audio/v51/{dosya}.ogg']['sure_sn']}
SPRITE_K = [sprite_kontrol(B['sfx_nokta'], 'sfx'), sprite_kontrol(B['npc_nokta']['elentha'], 'npc-elentha'), sprite_kontrol(B['npc_nokta']['kragmir'], 'npc-kragmir')]

# yinelenen: dosya karması, çözülmüş PCM karması, sprite parçaları arası ilinti
dup_sha = {}
for y, d in F.items(): dup_sha.setdefault(d['sha256'], []).append(y)
dup_sha = [v for v in dup_sha.values() if len(v) > 1]
def pcm_karma(x): return hashlib.sha256(np.round(x * 32767).astype('<i2').tobytes()).hexdigest()
pcm_g = {}
for y in sorted(F):
    if y.endswith('.ogg') and not y.startswith('audio/v51/sfx') and 'npc-' not in y:
        pcm_g.setdefault(pcm_karma(coz(os.path.join(OYUN, y))), []).append(y)
dup_pcm = [v for v in pcm_g.values() if len(v) > 1]
def norm_xc(a, b):
    a = a.mean(axis=1) if a.ndim > 1 else a; b = b.mean(axis=1) if b.ndim > 1 else b
    a = a - a.mean(); b = b - b.mean(); na, nb = np.linalg.norm(a), np.linalg.norm(b)
    if na == 0 or nb == 0: return 0.0
    c = correlate(a, b, mode='full', method='fft'); m = len(b) - 1
    lo, hi = max(0, m - 2400), min(len(c), m + 2400 + 1)
    return float(np.max(np.abs(c[lo:hi])) / (na * nb))
ben_sfx = []
ids = list(B['sfx_nokta'])
for i in range(len(ids)):
    for j in range(i + 1, len(ids)):
        s = norm_xc(parca_pcm[ids[i]], parca_pcm[ids[j]])
        if s > 0.9: ben_sfx.append([ids[i], ids[j], round(s, 3)])
ben_npc = []
nid = list(B['npc_metin'])
for i in range(len(nid)):
    for j in range(i + 1, len(nid)):
        s = norm_xc(parca_pcm[nid[i]], parca_pcm[nid[j]])
        if s > 0.9: ben_npc.append([nid[i], nid[j], round(s, 3)])
# müzik: ilk 20 sn, 8 kHz, tek kanal — ogg'ler arası ilinti (aynı ezginin iki adla bulunup bulunmadığı)
kisa = {}
for i in muzik_idler + ['intro', 'kizil-goz', 'arka-plan', 'boss']:
    y = f'audio/v51/muzik/{i}.ogg' if i in muzik_idler else f'audio/{i}.ogg'
    x = coz(os.path.join(OYUN, y))[: SR * 20].mean(axis=1)[::6]
    kisa[i] = x
ben_muz = []
ki = list(kisa)
for i in range(len(ki)):
    for j in range(i + 1, len(ki)):
        s = norm_xc(kisa[ki[i]][:, None], kisa[ki[j]][:, None])
        if s > 0.5: ben_muz.append([ki[i], ki[j], round(s, 3)])

# ---------------------------------------------------------------- 5) TUTARLILIK (harita ↔ gerçek)
sure_fark = []
for i, s in B['muzik_sure'].items():
    for uz in ('.ogg', '.m4a'):
        g = F[vm(i) + uz]['sure_sn']
        if abs(g - s) > 0.05: sure_fark.append([vm(i) + uz, s, g])
for i, s in B['amb_sure'].items():
    for uz in ('.ogg', '.m4a'):
        g = F[f'audio/v51/amb/{i}{uz}']['sure_sn']
        if abs(g - s) > 0.05: sure_fark.append([f'audio/v51/amb/{i}{uz}', s, g])
parca_disari = [[k, uz, v['bas'], v['sure']] for tur in PARCA.values() for k, d in tur.items() for uz, v in d.items() if v['disari_tasar']]
parca_hizasiz = []  # ogg ve m4a parça düzeyi farkı > 2 LU
for tur in PARCA.values():
    for k, d in tur.items():
        if abs((d['ogg']['lufs_kapisiz'] or 0) - (d['m4a']['lufs_kapisiz'] or 0)) > 1.5: parca_hizasiz.append([k, d['ogg']['lufs_kapisiz'], d['m4a']['lufs_kapisiz']])

# ---------------------------------------------------------------- 6) DÜZEY AYKIRILARI
def med(v): v = sorted(v); n = len(v); return v[n // 2] if n % 2 else (v[n // 2 - 1] + v[n // 2]) / 2
FGB = {'ui': 0.55, 'battle': 0.75}
etkin = {'muzik_dongu': [], 'kisa_ezgi': [], 'ortam': [], 'sfx': [], 'npc': []}
for m in B['muzik']:
    d = F[vm(m['id']) + '.ogg']
    if m['tur'] == 'dongu': etkin['muzik_dongu'].append({'id': m['id'], 'olcu': d['lufs'], 'olcu2': None, 'kazanc': m['g']})
    else: etkin['kisa_ezgi'].append({'id': m['id'], 'olcu': d['lufs'], 'olcu2': None, 'kazanc': m['fg']})
for a in B['amb']:
    d = F[f"audio/v51/amb/{a['id']}.ogg"]; g = (a['g'][0] or 1) * (a['fg'][0] or 1)
    etkin['ortam'].append({'id': a['id'], 'olcu': d['lufs'], 'olcu2': None, 'kazanc': round(g, 3)})
for s in B['sfx']:
    if not s['ad']: continue
    p = PARCA['sfx'][s['id']]['ogg']; g = s['fg'][0] / FGB[s['bus'][0]]
    etkin['sfx'].append({'id': s['id'], 'olcu': p['lufs_kapisiz'], 'olcu2': p['mmax'], 'kazanc': round(g, 3)})
for k in B['npc_metin']:
    p = PARCA['npc'][k]['ogg']; etkin['npc'].append({'id': k, 'olcu': p['lufs_kapisiz'], 'olcu2': p['mmax'], 'kazanc': 0.95})
AYKIRI = {}
for g, L in etkin.items():
    for r in L:
        lg = 20 * np.log10(r['kazanc']); r['etkin'] = round(r['olcu'] + lg, 2); r['etkin2'] = round(r['olcu2'] + lg, 2) if r['olcu2'] is not None else None
    m1 = med([r['etkin'] for r in L]); m2 = med([r['etkin2'] for r in L]) if L[0]['etkin2'] is not None else None
    for r in L:
        r['sapma'] = round(r['etkin'] - m1, 2); r['sapma2'] = round(r['etkin2'] - m2, 2) if m2 is not None else None
    AYKIRI[g] = {'n': len(L), 'ortanca_etkin': round(m1, 2), 'ortanca_etkin2': round(m2, 2) if m2 is not None else None,
                 'aralik': [min(r['sapma'] for r in L), max(r['sapma'] for r in L)],
                 'ham_aralik_lufs': [min(r['olcu'] for r in L), max(r['olcu'] for r in L)],
                 'esik_3lu_disi_iki_olcu': [r['id'] for r in L if abs(r['sapma']) > 3 and (r['sapma2'] is None or abs(r['sapma2']) > 3)],
                 'esik_3lu_disi_tek_olcu': [[r['id'], r['sapma'], r['sapma2']] for r in L if (abs(r['sapma']) > 3) != (r['sapma2'] is not None and abs(r['sapma2']) > 3) or (r['sapma2'] is None and abs(r['sapma']) > 3)],
                 'ayrinti': L}
tepe_yuksek = [[y, d['tp_dbtp'], d['ornek_tepe_dbfs']] for y, d in sorted(F.items()) if (d['tp_dbtp'] is not None and d['tp_dbtp'] > -1.0) or (d['ornek_tepe_dbfs'] is not None and d['ornek_tepe_dbfs'] > -0.5)]
parca_tp = [[k, uz, v['tp_dbtp']] for tur in PARCA.values() for k, d in tur.items() for uz, v in d.items() if v['tp_dbtp'] is not None and v['tp_dbtp'] > -1.0]
# Kesik kenar göstergesi: parçanın SON 5 ms'inde tepe > −30 dBFS (sönmeden kesilmiş olabilir); NPC için başlangıç da (konuşma ortasından başlamış olabilir).
# SFX başlangıcının yüksek olması vuruş sesi için olağandır, listeye alınmaz.
kesik_baslangic = [[k, 'sfx', v['ogg']['ilk5ms_tepe_db'], v['ogg']['son5ms_tepe_db']] for k, v in PARCA['sfx'].items() if (v['ogg']['son5ms_tepe_db'] or -99) > -30] + \
                  [[k, 'npc', v['ogg']['ilk5ms_tepe_db'], v['ogg']['son5ms_tepe_db']] for k, v in PARCA['npc'].items() if (v['ogg']['ilk5ms_tepe_db'] or -99) > -30 or (v['ogg']['son5ms_tepe_db'] or -99) > -30]
dikis_supheli = [[y, d['dikis_ham']['sicrama'], d['dikis_ham']['sicrama_orani'], d['dikis_ham']['rms_fark_db']] for y, d in sorted(F.items()) if d.get('dikis_ham') and (d['dikis_ham']['tik_supheli'] or d['dikis_ham']['duzey_basamagi'])]

# ---------------------------------------------------------------- 7) AÇILIŞ MÜZİĞİ / MASTER
oku_md = open(os.path.join(DEPO, 'masters', 'OKU.md'), encoding='utf-8').read()
master = os.path.join(DEPO, 'masters', 'audio', 'intro_ozgun_master_128k.mp3'); girdi_m = os.path.join(GIRDI, 'FABLE_ORIJINAL_ACILIS.mp3')
ES = '9fabfbc0d7abb89784b7a3df1a0718b09742a9f261d2cf49fa35669181e63a5d'
mx = coz(master); intro = {}
for uz in ('.mp3', '.ogg'):
    ix = coz(os.path.join(OYUN, 'audio', 'intro' + uz)); n = min(len(ix), len(mx))
    # OKU.md: kopya = master × −1,5 dB. Kazancı çıkarıp kalan farkı ölç (kodlayıcı gürültüsü dışında 0'a yakın olmalı)
    g = 10 ** (-1.5 / 20); rez = ix[:n] - mx[:n] * g; sn = 10 * np.log10(float(np.sum((mx[:n] * g) ** 2)) / max(float(np.sum(rez ** 2)), 1e-20))
    intro[uz[1:]] = {'ilinti': round(norm_xc(ix[:n], mx[:n]), 5), 'kodlama_sinyal_gurultu_db': round(sn, 1), 'sure_fark_ms': round((len(ix) - len(mx)) / SR * 1000, 1)}
sh_intro = {u: sha_dosya(os.path.join(OYUN, 'audio', 'intro' + u)) for u in ('.mp3', '.ogg')}
git = lambda *a: subprocess.run(['git', '-C', DEPO] + list(a), capture_output=True, text=True).stdout.strip()
git_intro = [l.split(' ', 1) for l in git('log', '--format=%h %ad %s', '--date=short', '--', 'oyun-son/audio/intro.mp3', 'oyun-son/audio/intro.ogg', 'masters').splitlines()]
git_master_degisim = git('log', '--format=%h', '--', 'masters/audio/intro_ozgun_master_128k.mp3').splitlines()
ACILIS = {
    'master_yol': rel(master), 'master_var': os.path.exists(master), 'master_sha256': sha_dosya(master), 'beklenen_sha256': ES,
    'master_sha_esit': sha_dosya(master) == ES, 'OKU_md_ayni_karmayi_anar': ES[:8] in oku_md and ES[-6:] in oku_md,
    'girdi_ozgun_yol': GIRDI + '/FABLE_ORIJINAL_ACILIS.mp3', 'girdi_ozgun_sha256': sha_dosya(girdi_m) if os.path.exists(girdi_m) else None,
    'girdi_ile_master_ayni': os.path.exists(girdi_m) and sha_dosya(girdi_m) == sha_dosya(master), 'master_probe': probe(master),
    'master_lufs_tp': ebur(master), 'master_git_kayitlari': git_master_degisim,
    'oyun_intro_sha256': sh_intro,
    'oyun_intro_sha_beklenen': {'mp3': '8750d50eba50b5a0f83a2689635bb93351b3262852e4a1770f912e8b90d9816e', 'ogg': 'cbdad9132daae824a075cf78a378953496f279021defffddb8729b46b1f834f9'},
    'oyun_intro_sha_esit': sh_intro['.mp3'] == '8750d50eba50b5a0f83a2689635bb93351b3262852e4a1770f912e8b90d9816e' and sh_intro['.ogg'] == 'cbdad9132daae824a075cf78a378953496f279021defffddb8729b46b1f834f9',
    'oyun_intro_git': git_intro,
    'oyun_intro_ilk_teslim_sha256_mp3': 'e4faf0703861fc3428ce82d62a425b45f0bc03efe86baba0aee2710156cb64ce (SES_VE_LISANS_MANIFESTI.json intro_original_audit.oyun_son_intro_mp3; git 6284692 ANA_TABAN)',
    'oyun_intro_master_ile_iliski': intro,
}

# ---------------------------------------------------------------- 8) KAYNAK / LİSANS KAYITLARI
def j(p): return json.load(open(p, encoding='utf-8'))
LM = {k: os.path.join(KAYNAK, k, 'LICENSE_MANIFEST.json') for k in ('mogg', 'mm4a', 'as', 'npc', 'npc_neon')}
zip_karma = {}
for z in sorted(glob.glob(os.path.join(GIRDI, '*.zip'))):
    try:
        with zipfile.ZipFile(z) as Z:
            for n in Z.namelist():
                if n.endswith('LICENSE_MANIFEST.json') or n.endswith('SES_VE_LISANS_MANIFESTI.json') or n.endswith('NPC_SESLENDIRME_SENARYO_VE_KAYIT_PLANI.json') or n.endswith('MUSIC_QA_REPORT.json'):
                    zip_karma.setdefault(hashlib.sha256(Z.read(n)).hexdigest(), []).append(os.path.basename(z) + '!' + n)
    except zipfile.BadZipFile: pass
KOP = os.path.join(CIKTI, 'lisans_kayitlari'); os.makedirs(KOP, exist_ok=True)
KAYIT = {}
def kayit_al(ad, yol, zip_ici=None):
    if zip_ici:
        z, n = zip_ici
        with zipfile.ZipFile(os.path.join(GIRDI, z)) as Z: veri = Z.read(n)
        hedef = os.path.join(KOP, ad); open(hedef, 'wb').write(veri)
        KAYIT[ad] = {'kopya': rel(hedef), 'sha256': hashlib.sha256(veri).hexdigest(), 'zip_kaynak': z + '!' + n, 'zip_ile_ayni': True}
        return hedef
    s = sha_dosya(yol); hedef = os.path.join(KOP, ad); shutil.copyfile(yol, hedef)
    KAYIT[ad] = {'kopya': rel(hedef), 'sha256': s, 'calisma_kopyasi': yol, 'zip_konumlari': zip_karma.get(s, []), 'zip_ile_ayni': bool(zip_karma.get(s))}
    return hedef
kayit_al('muzik_ogg_LICENSE_MANIFEST.json', LM['mogg']); kayit_al('muzik_m4a_LICENSE_MANIFEST.json', LM['mm4a'])
kayit_al('ortam_sfx_LICENSE_MANIFEST.json', LM['as']); kayit_al('npc_LICENSE_MANIFEST.json', LM['npc'])
kayit_al('ortam_sfx_NPC_SESLENDIRME_SENARYO_VE_KAYIT_PLANI.json', os.path.join(KAYNAK, 'as', 'NPC_SESLENDIRME_SENARYO_VE_KAYIT_PLANI.json'))
kayit_al('muzik_QA_REPORT_ogg.json', os.path.join(KAYNAK, 'mogg', 'MUSIC_QA_REPORT.json'))
neon_zip = 'KORANT_V51_NEON_BIRLESIK_TESLIM.zip'; neon_ic = '03_MANIFESTLER_VE_KABUL_KANITLARI/SES_VE_LISANS_MANIFESTI.json'
kayit_al('NEON_SES_VE_LISANS_MANIFESTI.json', None, (neon_zip, neon_ic))
NEON = j(os.path.join(KOP, 'NEON_SES_VE_LISANS_MANIFESTI.json'))
MOGG, MM4A, AS, NPCM = j(LM['mogg']), j(LM['mm4a']), j(LM['as']), j(LM['npc'])
npc_ayni = sha_dosya(LM['npc']) == sha_dosya(LM['npc_neon'])

def ara(L, anahtar, kim): return next((e for e in L if e.get(anahtar) == kim), None)
# çalışma zamanı dosyası ↔ teslim dosyası (karma) ve sprite parçası ↔ teslim dosyası (PCM ilintisi)
def src_ses(klasor, ad, uz):
    h = glob.glob(os.path.join(KAYNAK, klasor, 'audio', '**', ad + uz), recursive=True); return h[0] if h else None
PROV = {}
HR = j(os.path.join(OYUN, '_tasarim', 'v51-teknik', 'ses_hazirla_raporu.json'))
def norm_xc_uzun(a, b, n=SR * 30):
    return round(norm_xc(a[:n], b[:n]), 4)
for i in muzik_idler:
    for uz, M, kl, hk in (('.ogg', MOGG, 'mogg', 'kaynak_ogg_sha256'), ('.m4a', MM4A, 'mm4a', 'kaynak_m4a_sha256')):
        e = ara(M['included_files'], 'id', i); yol = vm(i) + uz; rs = F[yol]['sha256']; s = src_ses(kl, i, uz)
        ilinti = norm_xc_uzun(coz(os.path.join(OYUN, yol)), coz(s)) if s else None
        PROV[yol] = {'manifest_sha256': e.get('sha256') if e else None, 'hazirla_raporu_kaynak_sha256': HR['muzik'][i].get(hk),
                     'rapor_manifest_ayni': bool(e and HR['muzik'][i].get(hk) == e.get('sha256')), 'calisma_sha_esit': bool(e and e.get('sha256') == rs),
                     'teslim_dosyasi_sha_esit_manifest': bool(s and e and sha_dosya(s) == e.get('sha256')), 'teslim_pcm_ilintisi_ilk30sn': ilinti, 'teslim_dosyasi': s,
                     'not': 'çalışma zamanı kopyası teslimden yeniden kodlanmış (Opus 32k / AAC 64k; F-013) ya da akış kopyası (m02/m09 .m4a)' if not (e and e.get('sha256') == rs) else 'teslim dosyasıyla bayt bayt aynı'}
for a in amb_idler:
    e = ara(AS['ambient_loops'], 'id', a)
    for uz, k in (('.ogg', 'ogg_sha256'), ('.m4a', 'm4a_sha256')):
        yol = f'audio/v51/amb/{a}{uz}'; PROV[yol] = {'manifest_sha256': e.get(k) if e else None, 'calisma_sha_esit': bool(e and e.get(k) == F[yol]['sha256'])}
def parca_kaynak(kim, tur):
    """Sprite parçasını teslim dosyasıyla PCM ilintisiyle eşleştir. Döner: {kaynak_klasor: ilinti}"""
    out = {}
    if tur == 'sfx':
        s = src_ses('as', kim, '.ogg');
        if s: out['as'] = round(norm_xc(parca_pcm[kim], coz(s)), 4)
    else:
        for kl in ('npc', 'npc_neon'):
            s = src_ses(kl, kim, '.ogg')
            if s: out[kl] = round(norm_xc(parca_pcm[kim], coz(s)), 4)
    return out
PARCA_PROV = {}
for kim in B['sfx_nokta']: PARCA_PROV[kim] = parca_kaynak(kim, 'sfx')
for kim in B['npc_metin']: PARCA_PROV[kim] = parca_kaynak(kim, 'npc')
# Teslim paketlerinin kendi bütünlüğü: manifestteki karma ↔ açılmış teslim dosyası
TESLIM_BUT = {}
def but(kl, M, liste, ogg='ogg_file', ogh='ogg_sha256', mf='m4a_file', mh='m4a_sha256'):
    kus = []; n = 0
    for e in liste:
        for f, h in ((ogg, ogh), (mf, mh)):
            if f in e and h in e:
                n += 1; p = os.path.join(KAYNAK, kl, e[f])
                if not os.path.exists(p): kus.append([e['id'] if 'id' in e else e[f], 'dosya yok'])
                elif sha_dosya(p) != e[h]: kus.append([e.get('id', e[f]), f, 'karma farklı'])
    return {'kontrol_edilen': n, 'uyumsuz': kus}
TESLIM_BUT['as_ortam'] = but('as', AS, AS['ambient_loops']); TESLIM_BUT['as_sfx'] = but('as', AS, AS['sfx_one_shots'])
TESLIM_BUT['npc'] = but('npc', NPCM, NPCM['lines']); TESLIM_BUT['npc_neon'] = but('npc_neon', NPCM, NPCM['lines'])
mb = {'kontrol_edilen': 0, 'uyumsuz': []}
for kl, M, uz in (('mogg', MOGG, 'ogg'), ('mm4a', MM4A, 'm4a')):
    for e in M['included_files']:
        mb['kontrol_edilen'] += 1; p = os.path.join(KAYNAK, kl, e['file'])
        if not os.path.exists(p): mb['uyumsuz'].append([e['id'], uz, 'dosya yok'])
        elif sha_dosya(p) != e['sha256']: mb['uyumsuz'].append([e['id'], uz, 'karma farklı'])
TESLIM_BUT['muzik'] = mb
print('lisans kaynakları okundu', flush=True)

# Sonuç — varlık başına lisans durumu
ACE = 'ACE-Step 1.5 XL (MIT; github.com/ace-step/ACE-Step-1.5)'
NOT_UF = ('Kayıt, paketi teslim eden tarafın kendi beyanıdır; üretim istemi/tohum/günlüğü ve kullanım hakkı sözleşmesi pakette yok; bağımsız doğrulanmadı. '
          'Hukuki değerlendirme değildir.')
def lic_muzik(i):
    return {'durum': 'KISMI', 'kaynak': 'ACE-Step 1.5 XL ile üretildiği beyan edilmiş (paket LICENSE_MANIFEST.json)', 'hak': 'Beyan: "MIT License (Commercial Use Permitted)" — modelin lisansı; üretilen çıktının kullanım hakkına dair ayrı kayıt yok',
            'kanit': ['docs/fable/ses/lisans_kayitlari/muzik_ogg_LICENSE_MANIFEST.json', 'docs/fable/ses/lisans_kayitlari/muzik_m4a_LICENSE_MANIFEST.json', 'docs/fable/ses/lisans_kayitlari/NEON_SES_VE_LISANS_MANIFESTI.json (licenses.music)'],
            'eksik': 'üretim istemi/tohum/günlük yok; model sürümü/ağırlık kaynağı doğrulanmadı; ses içinde söz/vokal varsa telif/benzerlik taraması yok' + ('; m01 için FLAC master teslim girdisinde var, depoda yok' if i.startswith('m01') else '')}
def lic_amb_sfx(i):
    return {'durum': 'BELGELI', 'guven': 'ureticiBeyani', 'kaynak': '"100% Original Procedural DSP & Foley Synthesis (Korant Online V51 Audio Engine V2)"; paid_tools_used=false', 'hak': '"CC0 / Commercial Game Use Permitted Without Attribution"',
            'kanit': ['docs/fable/ses/lisans_kayitlari/ortam_sfx_LICENSE_MANIFEST.json', 'docs/fable/ses/lisans_kayitlari/NEON_SES_VE_LISANS_MANIFESTI.json (licenses.sfx_amb)'],
            'eksik': NOT_UF + ' Üretici betiği (V51 Audio Engine V2) teslim girdilerinde ve depoda yok.'}
def lic_npc(k):
    e = ara(NPCM['lines'], 'id', k)
    return {'durum': 'LISANS_BELIRSIZ', 'kaynak': f"Paket beyanı: model ACE-Step 1.5 XL; ham kayıt adı '{e.get('source_recording') if e else None}' (ham MP3'ler teslimde yok, kökeni/seslendireni belirtilmemiş)",
            'hak': 'Beyan: "MIT License (Commercial Use Permitted, $0)" — modelin lisansı; ses/ses benzerliği hakkı yok. Beyan kanıt sayılmadı: çelişkili ve girdisi (2 ham MP3) belgesiz',
            'kanit': ['docs/fable/ses/lisans_kayitlari/npc_LICENSE_MANIFEST.json', 'docs/fable/ses/lisans_kayitlari/ortam_sfx_LICENSE_MANIFEST.json (not_produced_pending_items: aynı 36 replik "URETILMEDI" — ÇELİŞKİ)'],
            'risk': 'YUKSEK',
            'eksik': 'Aynı gün teslim edilen 70 parçalık paket 36 repliği "URETILMEDI — harici seslendirme veya onaylı TTS gerektirir" diye kaydediyor; sonraki paket aynı 36 replik için ACE-Step + ham MP3 diyor ve ham MP3 yok. Çelişkili kayıt; seslendiren/model ses hakkı ve ses benzerliği beyanı yok. Manifest "dinlenerek doğrulandı" diyor, öbür manifest dinleme yapılamadığını söylüyor.'}
LIC = {}
LIC['mus.intro'] = {'durum': 'KISMI', 'kaynak': 'Kullanıcının teslim ettiği özgün açılış kaydı (FABLE_ORIJINAL_ACILIS.mp3 = masters/audio/intro_ozgun_master_128k.mp3, SHA-256 9fabfbc0…e63a5d); oyundaki intro.* bundan yeniden kodlandı (masters/OKU.md, git 076329b)',
                    'hak': 'Beyan yok: besteyi/kaydı kimin ürettiği ve hangi hakla kullanıldığı kayıtlı değil (OKU.md "beste/kayıt değiştirilmez" der; lisans/sahiplik metni yok)',
                    'kanit': ['masters/OKU.md', 'docs/v51-son/00_TESLIM_V51_SON_OPUS.md (satır 63: "Özgün kayıt (A01, 128 kbps) kullanıcı arşivinde")', 'docs/fable/ses/lisans_kayitlari/NEON_SES_VE_LISANS_MANIFESTI.json (intro_original_audit)'],
                    'eksik': 'bestecinin/üreticinin kimliği, üretim aracı, kullanım hakkı belgesi; "kullanıcı onayladı" hukuki izin değildir'}
LIC['mus.fragman'] = {'durum': 'KISMI', 'kaynak': 'Kullanıcının verdiği parça (js/sfx.js: "Under the Crimson Eye"); dosya etiketleri: title="Under the Crimson Eye", album="Chronicles of the Divided Realm", genre="Cinematic Dark Folk"',
                      'hak': 'Beyan yok (sanatçı/yazar/üretim aracı etiketlerde yok; lisans metni yok)', 'kanit': ['oyun-son/js/sfx.js (kizil-goz yorumu)', 'oyun-son/audio/kizil-goz.mp3 (ID3/MP4 etiketleri)', 'CLAUDE.md:236'],
                      'eksik': 'kaynak/üretici, hak belgesi, master kayıt (depoda ve teslim girdilerinde yok)'}
for n, ad in (('mus.tema', 'arka-plan'), ('mus.boss', 'boss')):
    LIC[n] = {'durum': 'LISANS_BELIRSIZ', 'kaynak': 'Kayıt yok: dosya "dış sürümle" gelmiş (CLAUDE.md:102; KORANT_V51_TESLIM_01of04.zip içinde oyun-son/audio/%s.*); kaynağı/üreticisi hiçbir belgede geçmiyor' % ad,
              'hak': 'Kayıt yok', 'kanit': ['KORANT_V51_TESLIM_01of04.zip!oyun-son/audio/%s.*' % ad, 'CLAUDE.md:102'], 'eksik': 'her şey; aynı zamanda yalnız dosyalar kapalıyken (?v51ses=0) çalan yedek parçadır'}
ID_LIC = {}
for m in B['muzik']: ID_LIC['muzik:' + m['id']] = lic_muzik(m['id'])
for a in amb_idler: ID_LIC['amb:' + a] = lic_amb_sfx(a)
for s in B['sfx']: ID_LIC['sfx:' + s['id']] = lic_amb_sfx(s['id'])
for k in B['npc_metin']: ID_LIC['npc:' + k] = lic_npc(k)
for n, ad in (('mus.intro', 'intro'), ('mus.fragman', 'kizil-goz'), ('mus.tema', 'arka-plan'), ('mus.boss', 'boss')): ID_LIC['eski:' + ad] = LIC[n]

# ---------------------------------------------------------------- 9) MANİFEST
def dosya_lisans(yol, kims):
    d = []
    for k in kims:
        t, _, i = k.partition(':')
        if t == 'muzik': d.append(ID_LIC['muzik:' + i])
        elif t == 'amb': d.append(ID_LIC['amb:' + i])
        elif t == 'sfx_sprite': d += [ID_LIC['sfx:' + s] for s in B['sfx_nokta']]
        elif t == 'npc_sprite': d += [ID_LIC['npc:' + n] for n in B['npc_nokta'][i]]
        elif t == 'eski_muzik': d.append(ID_LIC['eski:' + os.path.basename(yol).rsplit('.', 1)[0]])
    sira = {'LISANS_BELIRSIZ': 0, 'KISMI': 1, 'BELGELI': 2}
    return min((x['durum'] for x in d), key=lambda s: sira[s]) if d else 'LISANS_BELIRSIZ'
tur_of = lambda yol: ('eski_muzik' if yol.count('/') == 1 else 'muzik_v51' if '/muzik/' in yol else 'ortam' if '/amb/' in yol else 'sfx_sprite' if yol.startswith('audio/v51/sfx') else 'npc_sprite')
DOSYALAR = []
for yol, d in sorted(F.items()):
    d = dict(d); d['tur'] = tur_of(yol); d['bagli_kimlikler'] = baglar.get(yol, []); d['bagli'] = bool(baglar.get(yol)); d['teslim_baglantisi'] = PROV.get(yol)
    d['lisans_durumu'] = dosya_lisans(yol, d['bagli_kimlikler']); DOSYALAR.append(d)

def sfx_kayit(s):
    p = PARCA['sfx'][s['id']]; d = ID_LIC['sfx:' + s['id']]
    return {**s, 'parca_ogg': p['ogg'], 'parca_m4a': p['m4a'], 'teslim_ilintisi': PARCA_PROV[s['id']], 'lisans': d['durum'], 'lisans_ayrinti': d}
def npc_kayit(k, h):
    p = PARCA['npc'][k]; e = ara(NPCM['lines'], 'id', k)
    return {'id': k, 'halk': h, 'metin': B['npc_metin'][k], 'f0_medyan_hz_kaba': f0_medyan(parca_pcm[k]), 'nokta': B['npc_nokta'][h][k], 'parca_ogg': p['ogg'], 'parca_m4a': p['m4a'], 'teslim_ham_kayit_adi': e.get('source_recording') if e else None,
            'teslim_ilintisi': PARCA_PROV[k], 'lisans': ID_LIC['npc:' + k]['durum'], 'lisans_ayrinti': ID_LIC['npc:' + k]}
KIM = {
    'muzik': [{**m, 'dosya_ogg': vm(m['id']) + '.ogg', 'dosya_m4a': vm(m['id']) + '.m4a', 'lufs_ogg': F[vm(m['id']) + '.ogg']['lufs'], 'tp_ogg': F[vm(m['id']) + '.ogg']['tp_dbtp'], 'gercek_sure_sn': F[vm(m['id']) + '.ogg']['sure_sn'],
               'lisans': ID_LIC['muzik:' + m['id']]['durum'], 'lisans_ayrinti': ID_LIC['muzik:' + m['id']]} for m in B['muzik']],
    'ortam': [{**a, 'dosya_ogg': f"audio/v51/amb/{a['id']}.ogg", 'dosya_m4a': f"audio/v51/amb/{a['id']}.m4a", 'lufs_ogg': F[f"audio/v51/amb/{a['id']}.ogg"]['lufs'], 'tp_ogg': F[f"audio/v51/amb/{a['id']}.ogg"]['tp_dbtp'],
               'dikis_ham_ogg': F[f"audio/v51/amb/{a['id']}.ogg"]['dikis_ham'], 'lisans': ID_LIC['amb:' + a['id']]['durum'], 'lisans_ayrinti': ID_LIC['amb:' + a['id']]} for a in B['amb']],
    'sfx': [sfx_kayit(s) for s in B['sfx']],
    'npc': [npc_kayit(k, h) for h in ('elentha', 'kragmir') for k in B['npc_nokta'][h]],
    'eski_muzik': [{'ad': ad, 'dongu': loop, **B['eski_muzik'][loop], 'dosyalar': [f'audio/{ad}.ogg', f'audio/{ad}.mp3'], 'lufs': {u: F[f'audio/{ad}{u}']['lufs'] for u in ('.ogg', '.mp3')}, 'lisans': ID_LIC['eski:' + ad]['durum'], 'lisans_ayrinti': ID_LIC['eski:' + ad]}
                   for ad, loop in ESKI.items()],
}
SAYI = {
    'dosya_toplam_calisma_zamani': len(F), 'dosya_dagilim': {t: sum(1 for d in DOSYALAR if d['tur'] == t) for t in ('eski_muzik', 'muzik_v51', 'ortam', 'sfx_sprite', 'npc_sprite')},
    'ses_disi_oyun_son_ses_dosyalari': [rel(p) for p in dis],
    'bildirilen': {'muzik': 18, 'ortam_ve_savas_sesi': 70, 'npc': 36},
    'gercek': {'muzik_v51': len(B['muzik']), 'muzik_v51_dongu': B['harita']['muzik_dongu'], 'muzik_v51_kisa_ezgi': B['harita']['muzik_kisa'], 'eski_muzik_kimlik': 4, 'muzik_toplam_kimlik': len(B['muzik']) + 4,
               'ortam': B['harita']['amb'], 'sfx': B['harita']['sfx'], 'ortam_ve_sfx': B['harita']['amb'] + B['harita']['sfx'], 'npc_replik': B['harita']['npc'], 'npc_metinli': B['harita']['npc_metin']},
    'sfx_kodla_baglanan_dosya_kimligi': B['harita']['sfx'] - len(B['kontrol']['sfx_baglantisiz']), 'sfx_baglantisiz': B['kontrol']['sfx_baglantisiz'], 'sfx_kod_ad_sayisi': B['esleme_kayit_sayisi'],
}
LSAY = {}
for k, v in KIM.items():
    for r in v: LSAY.setdefault(k, {}).setdefault(r['lisans'], 0); LSAY[k][r['lisans']] += 1
LTOP = {}
for k, v in LSAY.items():
    for s, n in v.items(): LTOP[s] = LTOP.get(s, 0) + n
LDOSYA = {}
for d in DOSYALAR: LDOSYA[d['lisans_durumu']] = LDOSYA.get(d['lisans_durumu'], 0) + 1

CIK = {
    '_aciklama': 'Korant Online ses varlık manifesti (Faz 3 / g_ses). ÖLÇÜMDÜR; DİNLEME KABULÜ DEĞİLDİR. Lisans durumu hukuki değerlendirme değildir: yalnız yazılı kayıtların varlığını gösterir. Yeniden üretim: bash test/ses/yeniden_uret.sh',
    'uretim': {'tarih_utc': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'), 'dal': git('branch', '--show-current'), 'ust_kayit': git('rev-parse', '--short', 'HEAD'), 'araclar': {'ffmpeg': subprocess.run(['ffmpeg', '-version'], capture_output=True, text=True).stdout.split('\n')[0], 'numpy': np.__version__}},
    'sayilar': SAYI, 'lisans_ozeti': {'varlik_basina_kimlik': LTOP, 'tura_gore': LSAY, 'dosya_basina': LDOSYA,
                                       'tanim': {'BELGELI': 'kaynak + hak beyanı ikisi de yazılı kayıtta ve dosyaya bağlı (karma/PCM ilintisi); güven: üretici beyanı', 'KISMI': 'yazılı kayıt var ve çelişkisiz, ama eksik (yalnız model lisansı / yalnız teslim kaynağı; üretim günlüğü ya da çıktı hakkı yok)', 'LISANS_BELIRSIZ': 'kayıt yok, ya da kayıt çelişkili / belgesiz girdiye dayanıyor (beyan kanıt sayılmadı)'}},
    'eksik_kimlik_dosyasi': sorted(set(eksik)), 'yetim_dosya': yetim, 'yinelenen': {'ayni_sha256': dup_sha, 'ayni_cozulmus_pcm_ogg': dup_pcm, 'sfx_parca_ilintisi_gt_0.9': ben_sfx, 'npc_parca_ilintisi_gt_0.9': ben_npc, 'muzik_ilk20sn_ilintisi_gt_0.5': ben_muz,
                                                                  'ayni_parcayi_kullanan_kod_adlari': {s['id']: s['ad'] for s in B['sfx'] if len(s['ad']) > 1}},
    'tutarlilik': {'harita_sure_farki_gt_50ms': sure_fark, 'sprite_parca_dosya_disi': parca_disari, 'sprite_ortusme_ve_sinir': SPRITE_K, 'parca_ogg_m4a_duzey_farki_gt_1.5LU': parca_hizasiz,
                   'kod_hedefi_olmayan_esleme': {k: B['kontrol'][k] for k in ('sfx_esleme_hedef_yok', 'amb_esleme_hedef_yok', 'tek_muzik_hedef_yok')},
                   'ses_kaydi_olmayip_kodda_gecen_audio_yollari': [x for x in kod_basvuru if not any(y.startswith(x) for y in F) and x not in ('audio/v51', 'audio/v51/', 'audio/v51/muzik', 'audio/v51/amb')],
                   'sw_index_ses_basvurulari': sw_ses, 'v51_mod_muzik_olmayan_kip_anahtarlari': B['kontrol']['v51_mod_muzik_olmayan_kip']},
    'olcum': {'duzey_aykiri': AYKIRI, 'tepe_yuksek_dosya_(tp>-1_ya_da_ornek>-0.5)': tepe_yuksek, 'tepe_yuksek_parca_(tp>-1)': parca_tp, 'sprite_parca_kesik_kenar_(son5ms>-30dBFS)': kesik_baslangic, 'dongu_dikisi_supheli_ham': dikis_supheli},
    'acilis_muzigi': ACILIS,
    'teslim_butunlugu': TESLIM_BUT, 'lisans_kayit_dosyalari': KAYIT, 'lisans_kayitlari_arasi': {'npc_ve_npc_neon_manifest_ayni': npc_ayni},
    'baglanti': {k: B[k] for k in ('sahne', 'modlar', 'yetenek_sayisi', 'yetenek_ozet', 'yetenek_sfx', 'hareket_sfx', 'durum_sfx', 'tick_sfx', 'eylem_sfx', 'bina_sfx', 'anvil_sfx', 'sentez_yalniz_adlar', 'dosyali_adlar', 'npc_bina_kisi', 'npc_islem_kisi', 'npc_kurallar', 'kod', 'kazanc_duzeltme', 'eski_muzik', 'esleme_kayit_sayisi', 'kontrol') if k in B},
    'kimlikler': KIM, 'dosyalar': DOSYALAR, 'parca_teslim_ilintisi': PARCA_PROV,
    'neon_manifest_notlari': NEON.get('open_audio_verification_notes'),
}
json.dump(CIK, open(os.path.join(CIKTI, 'SES_MANIFEST.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
shutil.rmtree(TMP, ignore_errors=True)
print('SES_MANIFEST.json yazıldı:', json.dumps(SAYI['gercek'], ensure_ascii=False), json.dumps(LTOP))
