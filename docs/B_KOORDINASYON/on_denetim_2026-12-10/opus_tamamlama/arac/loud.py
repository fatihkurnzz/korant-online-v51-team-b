# Her ses dosyası: süre, EBU R128 entegre ses yüksekliği (LUFS), LRA, gerçek tepe (dBTP), örnek tepe (dBFS), kırpılmış örnek (|x|>=0.999)
import subprocess, sys, re, os, array, json
kok = sys.argv[1]; out = []
fs_ = sorted(os.path.join(d, f) for d, _, F in os.walk(os.path.join(kok, 'audio')) for f in F if f.endswith(('.ogg', '.m4a', '.mp3')))
for f in fs_:
    rel = os.path.relpath(f, kok)
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True, stdin=subprocess.DEVNULL).stdout.strip() or 0)
    e = subprocess.run(['ffmpeg', '-nostdin', '-nostats', '-hide_banner', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    s = e[e.rfind('Summary:'):]
    g = lambda k: (re.search(k + r'\s*(-?[\d.]+|-inf)', s) or [None, None])[1]
    raw = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', f, '-f', 'f32le', '-'], capture_output=True).stdout
    x = array.array('f'); x.frombytes(raw[:len(raw) // 4 * 4])
    pk = max((abs(v) for v in x), default=0); clip = sum(1 for v in x if abs(v) >= 0.999)
    import math
    out.append(dict(dosya=rel, sure=round(d, 2), lufs=g('I:'), lra=g('LRA:'), tp_dbtp=g('Peak:'), ornek_tepe_dbfs=round(20 * math.log10(pk), 2) if pk else None, kirpik=clip))
    print(json.dumps(out[-1], ensure_ascii=False), flush=True)
json.dump(out, open(sys.argv[2], 'w'), ensure_ascii=False, indent=1)
