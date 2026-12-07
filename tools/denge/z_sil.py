#!/usr/bin/env python3
"""meydan-denge.js'teki MEYDAN_KURULUM.K satırlarından z ve z2 alanlarını siler (yalnız verilen seviyeler ya da hepsi).
  python3 -I tools/denge/z_sil.py <girdi.js> <cikti.js> [--seviye 12,30]"""
import json, re, sys
a = sys.argv[1:]; sv = None
if '--seviye' in a: i = a.index('--seviye'); sv = {int(x) for x in a[i + 1].split(',')}; a = a[:i] + a[i + 2:]
s = open(a[0]).read(); k0 = s.index('export const MEYDAN_KURULUM = { K: {'); k1 = s.index('}, wq:', k0)
def f(m):
    if sv is not None and int(m.group(1)) not in sv: return m.group(0)
    r = json.loads(m.group(2)); r.pop('z', None); r.pop('z2', None)
    return '\n  ' + m.group(1) + ': ' + json.dumps(r, separators=(',', ':')) + m.group(3)
s = s[:k0] + re.sub(r'\n  (\d+): (\{.*?\})(,?)(?=\n)', f, s[k0:k1]) + s[k1:]
open(a[1], 'w').write(s)
