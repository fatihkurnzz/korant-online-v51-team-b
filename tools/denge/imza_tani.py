#!/usr/bin/env python3
"""D-2 teşhis: dondurulmuş R29 koşucusunun fikstür kurucusuyla (build) her seviye × uzmanlık × profil × katman için kurulum imzası
(q, c, silah), kit ve statları döker. Koşucu kaynağı DEĞİŞTİRİLMEZ: `// B1-03:` satırına kadar olan bölüm (aynı build) okunup
geçici bir türev dosyaya tanı kuyruğu eklenir. Ölçüm değil, statik teşhistir.
  python3 tools/denge/imza_tani.py <oyun-son kökü> <çıktı.json> [--seviye 40,46] [--n 4]
"""
import argparse, hashlib, json, os, subprocess, tempfile
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / 'tools/denge/meydan_kalibre.mjs'
KUYRUK = r'''
const _lv=(process.env.TANI_SEVIYE||'').split(',').filter(Boolean).map(Number),_n=Number(process.env.TANI_N||4),_out=[];
const _sig=u=>{const sk=(u.skills||[]).map(k=>SKILLS[k]).filter(Boolean);return {q:Math.log(Math.max(1,u.atk||0,u.mag||0)/Math.max(1,u.maxHp||1)),c:sk.length?sk.filter(S=>S.fx.some(f=>f.k==='heal'||f.k==='st'||f.k==='strip'||f.k==='cleanse'||f.k==='shield')).length/sk.length:0,h:sk.length?sk.filter(S=>S.fx.some(f=>f.k==='heal')&&!S.fx.some(f=>f.k==='dmg'||f.k==='det')).length/sk.length:0,a:sk.length?sk.filter(S=>S.fx.some(f=>f.k==='dmg'||f.k==='det')).length/sk.length:0,w:u.wty||u.wt||''};};
for(const L of _lv)for(const path of paths)for(const pr of ['default','alt','offense'])for(const st of strata)for(let m=0;m<_n;m++){profile=pr;const p=build(path,L,st,off+2*m,(m&1)?'ocak':'sancak');const u=heroUnit(p,'h0');_out.push({L,path,pr,st:st.id,m,...(_sig(u)),act:p.heroes.h0.act,pts:p.heroes.h0.pts,atk:u.atk,mag:u.mag,hp:u.maxHp,def:u.def});}
(await import('node:fs')).writeFileSync(process.env.TANI_CIKTI,JSON.stringify({engine:ENGINE_V,off,rows:_out}));process.exit(0);
'''
def main():
    a = argparse.ArgumentParser(); a.add_argument('kok'); a.add_argument('cikti'); a.add_argument('--seviye', default='40,46,58,63,64'); a.add_argument('--n', type=int, default=4); a.add_argument('--off', type=int, default=640000000)
    o = a.parse_args()
    s = SRC.read_text(); i = s.index('// B1-03:')
    with tempfile.NamedTemporaryFile('w', suffix='.mjs', dir=ROOT / 'tools/denge', delete=False) as f:
        f.write(s[:i] + KUYRUK); tmp = f.name
    try:
        env = dict(os.environ, LEVEL='', TANI_SEVIYE=o.seviye, TANI_N=str(o.n), OFF=str(o.off), DENGE_KABUL='1', LC_ALL='C.UTF-8', TZ='UTC')
        env.pop('LEVEL'); env['TANI_CIKTI'] = str(Path(o.cikti).resolve())
        r = subprocess.run(['node', tmp, str(Path(o.kok).resolve())], cwd=ROOT / 'test/denge', env=env, capture_output=True, text=True)
        if r.returncode: raise SystemExit(r.stderr[-3000:])
        d = json.loads(Path(o.cikti).read_text()); d['kosucu_sha256'] = hashlib.sha256(SRC.read_bytes()).hexdigest()
        Path(o.cikti).write_text(json.dumps(d))
    finally: os.unlink(tmp)
main()
