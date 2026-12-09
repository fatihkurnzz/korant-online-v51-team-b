#!/usr/bin/env python3
"""tools/hud11/ayar/<halk>.json (ayar.py çıktısı) → oyun-son/css/v51-hud11-yazi.css (OTOMATİK). python3 -I tools/hud11/yazi_css.py"""
import json, os
D = os.path.dirname(os.path.abspath(__file__)); o = ['/* OTOMATİK ÜRETİLİR (tools/hud11/yazi_css.py ← tools/hud11/ayar/*.json; ayar.py canlı ölçüm sonucu) — elle düzenleme.',
     '   Her yazının boyutu / eni / konumu / kalınlığı / harf aralığı: referans kutusundaki yerel SSIM\'i en yükselten değer (referans pikseli). */']
f = lambda v: ('%.2f' % v).rstrip('0').rstrip('.')
for irk in ('sancak', 'ocak'):
    y = os.path.join(D, 'ayar', irk + '.json')
    if not os.path.exists(y): continue
    for k, d in json.load(open(y))['yazi'].items():
        if k.startswith('et-'): sec, X, Y = f'html.k11[data-sehir2="1"][data-hub2d="{irk}"][data-faction] #game #hud #blabels .blabel.s2.s2y.s2-{k[3:]}:not(.me) .s2n', '--x', '--y'
        elif k == 'sohbet': sec, X, Y = f'html.k11.sehir2[data-sehir2][data-faction="{irk}"]:not(#_):not(#__) #game #chatbar .cb-msgs > :last-child', '--x', '--y'
        elif k.startswith('sekme'): sec, X, Y = f'html.k11.sehir2[data-sehir2][data-faction="{irk}"]:not(#_):not(#__) #game #chatbar .cb-tabs button:nth-child({k[5:]})', '--tx', '--ty'
        else: sec, X, Y = f'html.k11[data-faction="{irk}"] .k11hud .k11t.k11-{k}', '--x', '--y'
        o.append(f"{sec} {{ --fs: {f(d['fs'])}; --sx: {f(d['sx'])}; {X}: {f(d['x'])}; {Y}: {f(d['y'])}; --fw: {int(d['fw'])}; --ls: {f(d['ls'])}; }}")
open(os.path.join(D, '..', '..', 'oyun-son', 'css', 'v51-hud11-yazi.css'), 'w', encoding='utf-8').write('\n'.join(o) + '\n'); print(len(o) - 2, 'kural')
