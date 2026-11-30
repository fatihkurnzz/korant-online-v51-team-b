# Ölçüm özeti (Fable, 30.11): docs/fable/kanit/ses/olcum_ham.json → olcum_ozet.json (test/birim/ses_denetim.mjs okur) + tablo_*.md
# Kullanım: python3 -I tools/ses/ses_ozet.py <kanit_klasoru>
import sys, os, json, statistics as st
K = sys.argv[1]
J = json.load(open(os.path.join(K, 'olcum_ham.json'), encoding='utf-8'))
dos = []
ikiz = {}
for d in J['muzik'] + J['amb']:
    ikiz.setdefault(d['dosya'].rsplit('.', 1)[0], {})[d['dosya'].rsplit('.', 1)[1]] = d
for d in J['muzik'] + J['amb']:
    b, uz = d['dosya'].rsplit('.', 1); es = {'ogg': 'm4a', 'm4a': 'ogg'}.get(uz)
    e = ikiz[b].get(es) if es else None
    dos.append({'dosya': d['dosya'], 'sha256': d['sha256'], 'n': d['n'], 'sure': d['sure'], 'lufs': d['lufs'], 'tp_dbtp': d['tp_dbtp'], 'tepe_dbfs': d['tepe_dbfs'], 'mmax': d.get('mmax'),
                **({'ikiz': e['dosya'], 'ikiz_n': e['n']} if e else {})})
for k, v in list(J['sfx'].items()) + list(J['npc'].items()):
    import hashlib
    dos.append({'dosya': v['dosya'], 'sha256': hashlib.sha256(open(os.path.join(os.path.dirname(K), '..', '..', '..', 'oyun-son', v['dosya']), 'rb').read()).hexdigest(), 'n': v['n'], 'sure': v['sure'], 'tepe_dbfs': v['tepe_dbfs']})
ogg = lambda L, pre: [d for d in L if d['dosya'].endswith('.ogg') and os.path.basename(d['dosya']).startswith(pre)]
gr = {'muzik_v51': [{'id': d['id'], 'olcu': d['lufs']} for d in ogg(J['muzik'], 'm')],
      'kisa_ezgi': [{'id': d['id'], 'olcu': d['lufs']} for d in ogg(J['muzik'], 's0')],
      'ortam': [{'id': d['id'], 'olcu': d['lufs']} for d in ogg(J['amb'], 'amb_')],
      'sfx': [{'id': p['ad'], 'olcu': p['lufs_kapisiz'], 'olcu2': p['mmax']} for p in J['sfx']['sfx.ogg']['parcalar']],
      'npc_elentha': [{'id': p['ad'], 'olcu': p['lufs_ebur']} for p in J['npc']['npc-elentha.ogg']['parcalar']],
      'npc_kragmir': [{'id': p['ad'], 'olcu': p['lufs_ebur']} for p in J['npc']['npc-kragmir.ogg']['parcalar']]}
oz = {'aciklama': 'tools/ses/ses_olc.py ölçümünün özeti. olcu: müzik/ortam ebur128 bütünleşik LUFS; sfx kapısız K-ağırlıklı LUFS (parça süresince) ve olcu2 en yüksek anlık (400 ms); npc ebur128 ikili-mono LUFS. Hepsi .ogg (Opus) çözümünden.',
      'dosyalar': dos, 'gruplar': gr, 'ortanca': {k: st.median([x['olcu'] for x in v]) for k, v in gr.items()}}
oz['ortanca']['sfx_mmax'] = st.median([x['olcu2'] for x in gr['sfx']])
json.dump(oz, open(os.path.join(K, 'olcum_ozet.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# Markdown tabloları (rapor için)
f = lambda v: '—' if v is None else (f'{v:+.1f}' if isinstance(v, float) and v > 0 else f'{v}')
L = ['| Dosya | Süre (sn) | Örnek (48 kHz) | LUFS (I) | Gerçek tepe dBTP | Örnek tepe dBFS | Dikiş RMS farkı dB | Dikiş sıçraması | Sıçrama / olağan p99 | m4a: edit list yok sayılınca fazla örnek |', '|---|---|---|---|---|---|---|---|---|---|']
for d in J['muzik'] + J['amb']:
    s = d.get('dikis') or {}
    L.append(f"| {d['dosya'].replace('audio/', '')} | {d['sure']} | {d['n']} | {d['lufs']} | {d['tp_dbtp']} | {d['tepe_dbfs']} | {s.get('rms_fark_db', '—')} | {s.get('sicrama', '—')} | {s.get('sicrama_orani', '—')} | {d.get('m4a_editlistsiz_fazla_ornek', '—')} |")
open(os.path.join(K, 'tablo_dosyalar.md'), 'w', encoding='utf-8').write('\n'.join(L) + '\n')
L = ['| Parça | Bas (sn) | Süre (sn) | ogg kapısız LUFS | ogg anlık en yüksek | ogg ebur I | ogg dBTP | m4a kapısız LUFS | m4a dBTP | m4a kayma (örnek) | önce 250 ms dB | sonra 250 ms dB |', '|---|---|---|---|---|---|---|---|---|---|---|---|']
for grp, a, b in [('sfx', 'sfx.ogg', 'sfx.m4a'), ('npc', 'npc-elentha.ogg', 'npc-elentha.m4a'), ('npc', 'npc-kragmir.ogg', 'npc-kragmir.m4a')]:
    M = {p['ad']: p for p in J[grp][b]['parcalar']}
    for p in J[grp][a]['parcalar']:
        m = M[p['ad']]
        L.append(f"| {p['ad']} | {p['bas']} | {p['sure']} | {p['lufs_kapisiz']} | {p.get('mmax')} | {p['lufs_ebur']} | {p['tp_dbtp']} | {m['lufs_kapisiz']} | {m['tp_dbtp']} | {m.get('ogg_gore_kayma_ornek')} | {p['once_250ms_rms_db']} | {p['sonra_250ms_rms_db']} |")
open(os.path.join(K, 'tablo_parcalar.md'), 'w', encoding='utf-8').write('\n'.join(L) + '\n')
print('özet:', len(dos), 'dosya;', {k: len(v) for k, v in gr.items()}, oz['ortanca'])
