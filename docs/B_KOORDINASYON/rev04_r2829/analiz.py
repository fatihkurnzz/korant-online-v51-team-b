"""T kosusu tanısal özeti: KS1 sonucu, seviye başı uzmanlık skorları, R29 seçimleri/pişmanlık/kararlılık, Boran ve rahip eğilimi."""
import json, sys, glob, os
d = sys.argv[1]
s = json.load(open(os.path.join(d, 'sonuc.json')))
out = {'durum': s['durum'], 'durumlar': s.get('durumlar'), 'ihlaller': s.get('ihlaller'), 'protokoller': {}}
for k, p in s.get('protokoller', {}).items():
    q = {'ks1_ozet': p['ks1_ozet'], 'makro': p['makro'], 'ihlal_listesi': p['ihlaller'],
         'blocked_reasons': p.get('blocked_reasons'), 'toplam_savas': p['toplam_savas']}
    lv = p['seviyeler']
    q['uzmanlik_seviye'] = {r: [round(lv[L]['uzmanlik'][r]['skor'], 2) for L in sorted(lv, key=int)] for r in next(iter(lv.values()))['uzmanlik']}
    q['ilk_hamle'] = [round(lv[L]['ilk_hamle_skor'], 2) for L in sorted(lv, key=int)]
    q['beraberlik_max'] = max(lv[L]['genel_beraberlik'] for L in lv)
    q['ilk_hamle_aralik'] = [min(q['ilk_hamle']), max(q['ilk_hamle'])]
    if k == 'r29':
        q['secim'] = {L: lv[L].get('secimler') for L in sorted(lv, key=int)}
        q['pismanlik_max'] = {L: {st: v['maxRegretInt'] / v['denom'] * 100 for st, v in lv[L].get('pismanlik', {}).items()} for L in sorted(lv, key=int)}
        q['kararlilik_bolunmus_uyum'] = {L: {st: v['splitHalf']['agreementRate'] for st, v in lv[L].get('kararlilik', {}).items()} for L in sorted(lv, key=int)}
    out['protokoller'][k] = q
json.dump(out, sys.stdout, ensure_ascii=False, indent=1)
