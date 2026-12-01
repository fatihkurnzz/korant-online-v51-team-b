# Müzik/ortam dosyalarının başındaki ve sonundaki sessizlik (ms). Döngü dikişinde boşluk/duraklama göstergesi. ÖLÇÜMDÜR, dinleme DEĞİLDİR.
#   python3 -I test/ses/bas_son_sessizlik.py <oyun-son> <cikti.json>
# Eşik: |x| < 1e-3 (≈ −60 dBFS) art arda örnekler. Çözülmüş PCM (ffmpeg, edit list uygulanır).
import sys, os, json, subprocess, glob
import numpy as np
OYUN, CIKTI = os.path.abspath(sys.argv[1]), sys.argv[2]
def coz(p):
    ch = int(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=channels', '-of', 'csv=p=0', p]).decode().strip())
    return np.frombuffer(subprocess.check_output(['ffmpeg', '-hide_banner', '-nostdin', '-loglevel', 'error', '-i', p, '-f', 'f32le', '-ac', str(ch), '-ar', '48000', '-']), dtype='<f4').reshape(-1, ch)
R = {}
for p in sorted(glob.glob(OYUN + '/audio/*.*') + glob.glob(OYUN + '/audio/v51/muzik/*.*') + glob.glob(OYUN + '/audio/v51/amb/*.*')):
    x = np.abs(coz(p)).max(axis=1) if True else None
    ses = np.nonzero(x >= 1e-3)[0]
    R[os.path.relpath(p, OYUN)] = {'bas_sessiz_ms': round(float(ses[0]) / 48, 1) if len(ses) else None, 'son_sessiz_ms': round(float(len(x) - 1 - ses[-1]) / 48, 1) if len(ses) else None, 'sure_sn': round(len(x) / 48000, 3)}
json.dump(R, open(CIKTI, 'w'), ensure_ascii=False, indent=1)
yuksek = {k: v for k, v in R.items() if (v['bas_sessiz_ms'] or 0) > 20 or (v['son_sessiz_ms'] or 0) > 20}
print(len(R), 'dosya; baş/son sessizlik > 20 ms:', json.dumps(yuksek, ensure_ascii=False))
