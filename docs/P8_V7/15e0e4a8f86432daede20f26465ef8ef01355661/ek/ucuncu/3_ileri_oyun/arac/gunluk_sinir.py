# Komut günlüğünden (komutlar.jsonl) günlük ortak sefer hakkı sınırını doğrular: her TSİ gününde başarılı çiftlik girişleri (battle.start stage/depth/kule)
# ve ilk farm-daily-cap reddi. Yalnız okur.
import json, sys, collections
gun = lambda t: (t + 3*3600*1000)//86400000
ok = collections.Counter(); ret = {}; sira = collections.defaultdict(list)
for l in open(sys.argv[1]):
    k = json.loads(l); g = k.get('g') or {}
    if k['tip'] != 'dunya' or g.get('type') != 'battle.start': continue
    farm = 'stage' in g or g.get('mode') in ('depth', 'kule')
    if not farm: continue
    d = gun(k['t'])
    if k['ok']: ok[d] += 1; sira[d].append(('ok', k['k']))
    elif k.get('kod') == 'farm-daily-cap':
        ret.setdefault(d, (ok[d], k['k'])); sira[d].append(('cap', k['k']))
    else: sira[d].append((k.get('kod'), k['k']))
gunler = sorted(set(ok) | set(ret))
capli = [d for d in gunler if d in ret]
ihlal = [d for d in gunler if ok[d] > 100 or (d in ret and ret[d][0] != 100)]
# Reddedilen girişten sonra aynı gün başarılı giriş var mı (sınır aşımı)?
sonra = [d for d in capli if any(s == 'ok' and kk > ret[d][1] for s, kk in sira[d])]
print(json.dumps({'gun_sayisi': len(gunler), 'sinira_ulasan_gun': len(capli), 'en_cok_basarili': max(ok.values()) if ok else 0,
  'ret_aninda_basarili_sayisi': sorted({ret[d][0] for d in capli}), 'ihlal_gun': ihlal, 'retten_sonra_ayni_gun_basarili': sonra,
  'ornek': [{'gun': d, 'basarili': ok[d], 'ilk_ret_komut': ret[d][1]} for d in capli[:3]]}, ensure_ascii=False))
