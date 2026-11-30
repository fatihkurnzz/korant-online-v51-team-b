# Korant ses denetimi — ölçüm aracı (Fable, 30.11). Dinleme değildir: yalnız sayısal ölçüm.
# Kullanım: python3 -I tools/ses/ses_olc.py <oyun-son> <kaynak_kok|-> <cikti_klasoru>
#   kaynak_kok: teslim girdilerinin açıldığı klasör (mogg/ mm4a/ as/ npc/ npc_neon/); '-' ise kaynak karşılaştırması atlanır.
# Ölçer (sırayla, tek ffmpeg süreci aynı anda — 2 çekirdek paylaşılıyor):
#   - her çalışma zamanı müzik/ortam dosyası ve SFX/NPC sprite parçası (harita noktalarıyla kesilir): ffmpeg ebur128=peak=true
#     (bütünleşik LUFS, gerçek tepe dBTP), örnek tepe, RMS, kapısız K-ağırlıklı yükseklik (kısa parçalar için; 0,4 sn altı
#     ebur128 bütünleşik değeri güvenilmez)
#   - döngü dikişi: son 50 ms / ilk 50 ms RMS farkı (dB), dikişteki örnek sıçraması ve çevresindeki olağan örnek farkı
#   - .ogg ve .m4a çözülmüş örnek sayısı (eşit süre); m4a'da edit list yok sayılınca baştaki fazla örnek (AAC ön dolgusu)
#   - sprite parçalarının .ogg/.m4a hizası (çapraz ilinti, örnek), parça dışına taşan enerji
#   - çözülmüş PCM boyu (48 kHz, float32 — Web Audio AudioBuffer bellekte böyle tutulur)
import sys, os, json, re, subprocess, tempfile, wave, struct, hashlib, glob
import numpy as np
from scipy.signal import lfilter

OYUN, KAYNAK, CIKTI = sys.argv[1:4]
os.makedirs(CIKTI, exist_ok=True)
FF = ['ffmpeg', '-hide_banner', '-nostdin', '-loglevel', 'error']
SR = 48000

def coz(yol, sr=SR, editlist=True):
    """Dosyayı float32 PCM'e açar (kanal sayısı korunur). Döner: (dizi [n, ch], sr)"""
    ch = int(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=channels', '-of', 'csv=p=0', yol]).decode().strip())
    on = ['-ignore_editlist', '1'] if not editlist else []
    ham = subprocess.check_output(FF + on + ['-i', yol, '-f', 'f32le', '-ac', str(ch), '-ar', str(sr), '-'])
    return np.frombuffer(ham, dtype='<f4').reshape(-1, ch).copy(), sr

def wav_yaz(x, sr, yol):
    with wave.open(yol, 'wb') as W:
        W.setnchannels(x.shape[1]); W.setsampwidth(2); W.setframerate(sr)
        W.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())

def ebur(yol, ikili_mono=False):
    """ffmpeg ebur128 özet: I (LUFS), LRA, TP (dBTP)"""
    af = 'ebur128=peak=true' + (':dualmono=true' if ikili_mono else '')
    p = subprocess.run(FF[:-2] + ['-loglevel', 'info', '-i', yol, '-af', af, '-f', 'null', '-'], capture_output=True, text=True)
    s = p.stderr[p.stderr.rfind('Summary:'):]
    g = lambda k: (lambda m: float(m.group(1)) if m else None)(re.search(k + r':\s+(-?[\d.]+|-inf)', s))
    return {'I': g('I'), 'LRA': g('LRA'), 'TP': g('Peak')}

def kw_katsayi(sr):
    import math
    G, Q, fc = 3.999843853973347, 0.7071752369554196, 1681.974450955533
    A = 10 ** (G / 40); w = 2 * math.pi * fc / sr; al = math.sin(w) / (2 * Q); c = math.cos(w)
    b1 = [A * ((A + 1) + (A - 1) * c + 2 * math.sqrt(A) * al), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - 2 * math.sqrt(A) * al)]
    a1 = [(A + 1) - (A - 1) * c + 2 * math.sqrt(A) * al, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - 2 * math.sqrt(A) * al]
    Q2, fc2 = 0.5003270373238773, 38.13547087602444
    w = 2 * math.pi * fc2 / sr; al = math.sin(w) / (2 * Q2); c = math.cos(w)
    b2 = [(1 + c) / 2, -(1 + c), (1 + c) / 2]; a2 = [1 + al, -2 * c, 1 - al]
    return (b1, a1), (b2, a2)

def kapisiz_lufs(x, sr, ikili_mono=False):
    (b1, a1), (b2, a2) = kw_katsayi(sr)
    y = lfilter(b2, a2, lfilter(b1, a1, x, axis=0), axis=0)
    ms = float(np.sum(np.mean(y.astype(np.float64) ** 2, axis=0)))
    if ikili_mono and x.shape[1] == 1: ms *= 2
    return round(-0.691 + 10 * np.log10(ms), 2) if ms > 0 else None

def mmax(x, sr, ikili_mono=False):
    """En yüksek anlık yükseklik (400 ms kayan pencere, K-ağırlıklı, kapısız; 400 ms'den kısa parça sıfırla tamamlanır)"""
    (b1, a1), (b2, a2) = kw_katsayi(sr); y = lfilter(b2, a2, lfilter(b1, a1, x, axis=0), axis=0).astype(np.float64)
    w = int(0.4 * sr)
    if len(y) < w: y = np.vstack([y, np.zeros((w - len(y), y.shape[1]))])
    p = np.sum(y ** 2, axis=1); c = np.concatenate([[0], np.cumsum(p)]); ms = (c[w:] - c[:-w]) / w
    if ikili_mono and x.shape[1] == 1: ms = ms * 2
    m = float(ms.max()); return round(-0.691 + 10 * np.log10(m), 2) if m > 0 else None

db = lambda v: round(20 * np.log10(v), 2) if v > 0 else None

def temel(x, sr):
    return {'n': int(x.shape[0]), 'kanal': int(x.shape[1]), 'sure': round(x.shape[0] / sr, 4), 'tepe_dbfs': db(float(np.max(np.abs(x)))),
            'rms_dbfs': db(float(np.sqrt(np.mean(x.astype(np.float64) ** 2)))), 'pcm_bayt_48k_f32': int(x.shape[0] * x.shape[1] * 4)}

def dikis(x, sr, ms=50):
    """Döngü dikişi: son ve ilk 50 ms RMS farkı; sıçrama = |ilk − son| (kanal en büyüğü); yerel = çevredeki örnek farklarının 99. yüzdeliği"""
    k = int(sr * ms / 1000); son, ilk = x[-k:], x[:k]
    r = lambda a: float(np.sqrt(np.mean(a.astype(np.float64) ** 2))) or 1e-12
    srm = float(np.max(np.abs(x[0] - x[-1])))
    yerel = float(np.percentile(np.abs(np.diff(np.concatenate([son, ilk]), axis=0)), 99))
    oran = srm / yerel if yerel > 0 else None
    return {'rms_son_db': db(r(son)), 'rms_ilk_db': db(r(ilk)), 'rms_fark_db': round(abs(20 * np.log10(r(son) / r(ilk))), 2),
            'sicrama': round(srm, 5), 'yerel_p99': round(yerel, 5), 'sicrama_orani': round(oran, 2) if oran else None,
            'tik_supheli': bool(srm > 0.02 and oran and oran > 2.0), 'duzey_supheli': bool(abs(20 * np.log10(r(son) / r(ilk))) > 3)}

def olc_dosya(yol, dongu=False):
    x, sr = coz(yol); e = ebur(yol); d = {'dosya': os.path.relpath(yol, OYUN), **temel(x, sr), **{'lufs': e['I'], 'lra': e['LRA'], 'tp_dbtp': e['TP'], 'mmax': mmax(x, sr)}}
    if dongu: d['dikis'] = dikis(x, sr)
    if yol.endswith('.m4a'):
        y, _ = coz(yol, editlist=False); d['m4a_editlistsiz_fazla_ornek'] = int(y.shape[0] - x.shape[0])
        # edit list yok sayılınca baştaki fazla örnekler: ilk 50 ms'deki enerji (sessiz ön dolgu mu)
        d['m4a_editlistsiz_ilk50_rms_db'] = db(float(np.sqrt(np.mean(y[:2400].astype(np.float64) ** 2))))
        if dongu: d['dikis_editlistsiz'] = dikis(y, sr)
    d['sha256'] = hashlib.sha256(open(yol, 'rb').read()).hexdigest()
    return d, x

def harita():
    s = open(os.path.join(OYUN, 'js', 'ses-v51-harita.js'), encoding='utf-8').read()
    al = lambda k: json.loads(re.search(r'export const ' + k + r' = (\{.*?\});\n', s, re.S).group(1))
    return al('MUZIK'), al('AMB'), al('SFX'), al('NPC')

def kes(x, sr, b, d, pay=0):
    i0, i1 = int(round(b * sr)), int(round((b + d) * sr))
    return x[max(0, i0 - pay):i1 + pay]

def hiza(a, b, en=4800):
    """b'nin a'ya göre kayması (örnek): mono toplamların çapraz ilintisi, ±en örnek içinde"""
    a = a.mean(axis=1); b = b.mean(axis=1); n = min(len(a), len(b))
    a, b = a[:n], b[:n]
    from scipy.signal import correlate
    c = correlate(a, b, mode='full', method='fft'); m = len(b) - 1
    lo, hi = max(0, m - en), min(len(c), m + en + 1)
    return int(np.argmax(c[lo:hi]) + lo - m)

def olc_parca(x, sr, b, d, ad, tmp, ikili_mono=False):
    p = kes(x, sr, b, d); w = os.path.join(tmp, 'p.wav'); wav_yaz(p, sr, w)
    e = ebur(w, ikili_mono)
    once = kes(x, sr, b - 0.25, 0.25) if b >= 0.25 else x[:0]; sonra = kes(x, sr, b + d, 0.25)
    r = lambda a: db(float(np.sqrt(np.mean(a.astype(np.float64) ** 2)))) if len(a) else None
    # parçanın başında/sonunda (ilk/son 5 ms) sinyal var mı: kesik başlangıç/bitiş göstergesi
    k = int(sr * 0.005)
    return {'ad': ad, 'bas': b, 'sure': d, **{k2: v for k2, v in temel(p, sr).items() if k2 != 'pcm_bayt_48k_f32'},
            'lufs_ebur': e['I'], 'tp_dbtp': e['TP'], 'lufs_kapisiz': kapisiz_lufs(p, sr, ikili_mono), 'mmax': mmax(p, sr, ikili_mono),
            'once_250ms_rms_db': r(once), 'sonra_250ms_rms_db': r(sonra), 'ilk5ms_tepe_db': db(float(np.max(np.abs(p[:k])))), 'son5ms_tepe_db': db(float(np.max(np.abs(p[-k:]))))}

sonuc = {'arac': 'tools/ses/ses_olc.py', 'sr': SR, 'muzik': [], 'amb': [], 'sfx': {}, 'npc': {}, 'kaynak': {}}
MUZIK, AMB, SFXH, NPCH = harita()
tmp = tempfile.mkdtemp()
A = os.path.join(OYUN, 'audio')
# 1) Müzik: eski 4 parça (ogg + mp3) + V51 18 parça (ogg + m4a). Döngüde çalanlar (url'li döngüler el.loop=true) dikiş ölçülür.
for f in sorted(glob.glob(os.path.join(A, '*.ogg')) + glob.glob(os.path.join(A, '*.mp3'))) + sorted(glob.glob(os.path.join(A, 'v51', 'muzik', '*.*'))):
    i = os.path.basename(f).rsplit('.', 1)[0]
    d, _ = olc_dosya(f, dongu=not i.startswith('s0'))
    d['id'] = i; sonuc['muzik'].append(d); print('muzik', d['dosya'], d['lufs'], d['tp_dbtp'], flush=True)
# 2) Ortam döngüleri (AudioBuffer loop=true)
for f in sorted(glob.glob(os.path.join(A, 'v51', 'amb', '*.*'))):
    d, _ = olc_dosya(f, dongu=True); d['id'] = os.path.basename(f).rsplit('.', 1)[0]; sonuc['amb'].append(d); print('amb', d['dosya'], d['lufs'], d['tp_dbtp'], flush=True)
# 3) Sprite parçaları
for ad, H, ikili in [('sfx', SFXH, False), ('npc-elentha', NPCH['elentha'], True), ('npc-kragmir', NPCH['kragmir'], True)]:
    X = {}
    for uz in ('.ogg', '.m4a'):
        yol = os.path.join(A, 'v51', ad + uz); x, sr = coz(yol); X[uz] = x
        y, _ = coz(yol, editlist=False) if uz == '.m4a' else (None, None)
        L = [olc_parca(x, sr, b, dd, i, tmp, ikili) for i, (b, dd) in H.items()]
        hedef = sonuc['sfx'] if ad == 'sfx' else sonuc['npc']
        hedef.setdefault(ad + uz, {'dosya': os.path.relpath(yol, OYUN), **temel(x, sr), 'parcalar': L,
                                   **({'m4a_editlistsiz_fazla_ornek': int(y.shape[0] - x.shape[0])} if y is not None else {})})
        print(ad + uz, len(L), flush=True)
    # .ogg ↔ .m4a hizası: her parça (±100 ms pencere)
    for i, (b, dd) in H.items():
        a = kes(X['.ogg'], SR, b, dd); m = kes(X['.m4a'], SR, b, dd)
        for p in (sonuc['sfx'] if ad == 'sfx' else sonuc['npc'])[ad + '.m4a']['parcalar']:
            if p['ad'] == i: p['ogg_gore_kayma_ornek'] = hiza(a, m)
# 4) Kaynak (teslim) dosyaları: sprite yeniden kodlamasının düzeye/tepeye etkisi
if KAYNAK != '-':
    for grup, desen in [('sfx', 'as/audio/sfx/ogg/*.ogg'), ('npc', 'npc/audio/npc/ogg/*.ogg'), ('npc_neon', 'npc_neon/audio/npc/ogg/*.ogg'), ('amb', 'as/audio/amb/ogg/*.ogg'), ('mogg', 'mogg/audio/*.ogg'), ('mm4a', 'mm4a/audio/*.m4a')]:
        R = {}
        for f in sorted(glob.glob(os.path.join(KAYNAK, desen))):
            i = os.path.basename(f).rsplit('.', 1)[0]
            if grup in ('amb', 'mogg', 'mm4a'): R[i] = {'sha256': hashlib.sha256(open(f, 'rb').read()).hexdigest()}
            if grup in ('sfx', 'npc', 'npc_neon', 'mogg'):
                x, sr = coz(f); e = ebur(f, grup.startswith('npc'))
                R.setdefault(i, {}).update({'sure': round(x.shape[0] / sr, 4), 'lufs_ebur': e['I'], 'tp_dbtp': e['TP'], 'lufs_kapisiz': kapisiz_lufs(x, sr, grup.startswith('npc')), 'tepe_dbfs': db(float(np.max(np.abs(x))))})
                if grup.startswith('npc'): R[i]['_pcm'] = x
                if grup == 'mogg': R[i]['dikis'] = dikis(x, sr)
        sonuc['kaynak'][grup] = R; print('kaynak', grup, len(R), flush=True)
    # NPC sprite hangi teslimden (npc / npc_neon)? Farklı olan replikler için sprite parçasıyla ilinti
    fark = [i for i in sonuc['kaynak']['npc'] if not np.array_equal(sonuc['kaynak']['npc'][i]['_pcm'], sonuc['kaynak']['npc_neon'].get(i, {}).get('_pcm', np.zeros((1, 1))))]
    kim = {}
    for i in fark:
        h = 'elentha' if '_elentha_' in i else 'kragmir'; b, dd = NPCH[h][i]; x, _ = coz(os.path.join(A, 'v51', f'npc-{h}.ogg')); p = kes(x, SR, b, dd)[:, 0]
        r = {}
        for g in ('npc', 'npc_neon'):
            q = sonuc['kaynak'][g][i]['_pcm'][:, 0]; n = min(len(p), len(q))
            r[g] = round(float(np.corrcoef(p[:n], q[:n])[0, 1]), 4) if n else None; r[g + '_sure'] = round(len(q) / SR, 4)
        kim[i] = {'sprite_sure': dd, **r}
    sonuc['npc_kaynak_esles'] = kim
    for g in ('npc', 'npc_neon'):
        for v in sonuc['kaynak'][g].values(): v.pop('_pcm', None)
json.dump(sonuc, open(os.path.join(CIKTI, 'olcum_ham.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('YAZILDI', os.path.join(CIKTI, 'olcum_ham.json'))
