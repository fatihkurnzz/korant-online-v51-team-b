import re, subprocess, sys, os, json, pathlib
S = pathlib.Path(sys.argv[1]); repo = sys.argv[2]
for f in ['1.00','0.95','0.94','0.93','0.92','0.91','0.90']:
    d = S / ('f' + f.replace('.', ''))
    if d.exists(): continue
    d.mkdir()
    subprocess.run(f'git -C {repo} archive HEAD oyun-son/shared | tar -x -C {d} --strip-components=1', shell=True, check=True)
    c = (d / 'shared/content.js').read_text()
    m = re.search(r'export const XP_CURVE_R21 = \[([^\]]*)\];', c)
    v = [int(x) for x in m.group(1).split(',')]
    fv = float(f)
    nv = [x if (i <= 20 or i >= 65) else round(x * fv) for i, x in enumerate(v)]
    c = c.replace(m.group(0), 'export const XP_CURVE_R21 = [' + ', '.join(map(str, nv)) + '];')
    (d / 'shared/content.js').write_text(c)
    print(f, nv[21], nv[64])
