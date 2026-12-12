#!/usr/bin/env python3
"""Adım 2c (T3 bağımsız özet & yeniden skorlama):
108 T3 .json.gz ham dosyasını (r28-L12..65 ve r29-L12..65) doğrudan
test/denge/r28_ozet.py::evaluate_ks1 + KS1_KABUL_TANIMI.json ve R29 min-regret
turnuva kurallarıyla sıfırdan skorlar, NT=40 ve küme 95% GA'ları doğrular.
R28 ham sonucu (55,00892857 / 55) korunur ve kullanıcı +0,009 istisnası kaydedilir.
"""
import collections
import glob
import gzip
import hashlib
import json
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[4]
sys.path.insert(0, str(ROOT / 'test/denge'))
import r28_ozet  # noqa: E402

T3_DIR = ROOT / 'docs/B_KOORDINASYON/rev04_r2829/ek2/T3'
HAM_DIR = T3_DIR / 'ham'
OUT_PATH = ROOT / 'docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/savas/02c_t3_ozet.json'
OUT_PATH.parent.mkdir(parents=True, exist_ok=True)

SPEC = json.loads((ROOT / 'test/denge/KS1_KABUL_TANIMI.json').read_text(encoding='utf-8'))
MANIFEST = json.loads((T3_DIR / 'manifest.json').read_text(encoding='utf-8'))
ORIG_ANALIZ = json.loads((T3_DIR / 'analiz.json').read_text(encoding='utf-8'))


def score_r28():
    files = sorted(HAM_DIR.glob('r28-L*.json.gz'))
    all_rows = []
    per_level_meta = {}
    for p in files:
        with gzip.open(p, 'rt', encoding='utf-8') as f:
            d = json.load(f)
        rows = d['rows']
        lv = rows[0]['L'] if rows else None
        per_level_meta[str(lv)] = {
            'file': p.name,
            'engine': d.get('engine'),
            'off': d.get('off'),
            'N': d.get('N'),
            'affixScheme': d.get('affixScheme'),
            'rowCount': len(rows),
        }
        all_rows.extend(rows)
        del d
    ks1 = r28_ozet.evaluate_ks1(all_rows, SPEC)
    del all_rows

    # En kötü 10 eşleme ve uzmanlık + Sv36 ham ilk-hamle detayı
    worst_pairs = []
    worst_specs = []
    level_summaries = {}
    for lv_s, lv_data in ks1['seviyeler'].items():
        level_summaries[lv_s] = {
            'savas': lv_data['savas'],
            'beraberlik': round(lv_data['genel_beraberlik'], 4),
            'ilk_hamle': round(lv_data['ilk_hamle_skor'], 6),
            'ilk_hamle_ga95': [round(x, 4) for x in lv_data['ilk_hamle_ga95']],
            'ilk_hamle_gecti': lv_data['ilk_hamle_gecti'],
            'elentha': round(lv_data['elentha_skor'], 4),
            'sert_ihlal': lv_data['sert_ihlal'],
            'tercih_ihlal': lv_data['tercih_ihlal'],
        }
        for role, sdata in lv_data['uzmanlik'].items():
            if not sdata['gecti'] or abs(sdata['skor'] - 50.0) >= 6.0:
                worst_specs.append({
                    'L': int(lv_s), 'role': role, 'skor': round(sdata['skor'], 4),
                    'ga95': [round(x, 3) for x in sdata['ga95']] if sdata['ga95'] else None,
                    'hedef': sdata['hedef'], 'gecti': sdata['gecti'],
                })
        for pcell in lv_data['eslemeler']:
            if not pcell['sert'] or not pcell['tercih'] or pcell['skor'] >= 64.0 or pcell['skor'] <= 36.0:
                worst_pairs.append({
                    'L': int(lv_s), 'pair': f"{pcell['a']}-{pcell['b']}/{pcell['katman']}",
                    'skor': round(pcell['skor'], 4), 'beraberlik': round(pcell['ber'], 4),
                    'sert': pcell['sert'], 'tercih': pcell['tercih'],
                })

    worst_pairs.sort(key=lambda x: -abs(x['skor'] - 50.0))
    return {
        'fileCount': len(files),
        'status': ks1['status'],
        'blocked_reasons': ks1['blocked_reasons'],
        'toplam_savas': ks1['toplam_savas'],
        'ks1_ozet': ks1['ks1_ozet'],
        'ihlaller': ks1['ihlaller'],
        'makro': {k: {mk: (round(mv, 5) if isinstance(mv, float) else [round(x, 4) for x in mv] if isinstance(mv, list) and mk == 'ga95' else mv) for mk, mv in v.items()} for k, v in ks1['makro'].items()},
        'sv36_ilk_hamle_detay': level_summaries.get('36'),
        'ilk_hamle_ihlalli_seviyeler': [k for k, v in level_summaries.items() if not v['ilk_hamle_gecti']],
        'worst_specs_outside_or_extreme': worst_specs[:20],
        'worst_pairs_top25': worst_pairs[:25],
        'level_summaries': level_summaries,
        'sample_meta_L12_L36_L65': {k: per_level_meta[k] for k in ('12', '36', '65') if k in per_level_meta},
    }


def score_r29():
    files = sorted(HAM_DIR.glob('r29-L*.json.gz'))
    all_rows = []
    r29_meta = {
        'fileCount': len(files),
        'H_parity_mismatches': [],
        'selector_ties_levels': [],
        'regret_max_by_level': {},
        'dominance_summary': collections.defaultdict(list),
        'profile_selection_counts': collections.defaultdict(lambda: collections.Counter()),
        'nt_values': set(),
        'n_values': set(),
        'tie_reps': set(),
        'sample_selector_js_checks': {},
    }
    sample_levels_js = {'12', '36', '65'}

    for p in files:
        with gzip.open(p, 'rt', encoding='utf-8') as f:
            d = json.load(f)
        rows = d['rows']
        lv_s = str(rows[0]['L'])
        r29_meta['nt_values'].add(d.get('NT'))
        r29_meta['n_values'].add(d.get('N'))
        r29_meta['tie_reps'].add(d.get('tieRepresentation'))
        all_rows.extend(rows)

        t_lv = d['turnuvalar'][lv_s]
        B = t_lv['B']
        dim = len(B)
        # matches'ten H matrislerini sıfırdan kurup turnuvalar.H ile karşılaştır
        H_rebuilt = {st: [[0] * dim for _ in range(dim)] for st in ('standard4', 'rare7')}
        for m in t_lv['matches']:
            pts = 1 if m['winner'] == 'D' else (2 if m['winner'] == 'i' else 0)
            H_rebuilt[m['stratum']][m['i']][m['j']] += pts
            H_rebuilt[m['stratum']][m['j']][m['i']] += 2 - pts
        for st in ('standard4', 'rare7'):
            if H_rebuilt[st] != t_lv['H'][st]:
                r29_meta['H_parity_mismatches'].append({'L': int(lv_s), 'stratum': st})

        # Kararlılık, bağ (tiedOptimaCount), seçimler, pişmanlık, baskınlık
        kar = d.get('kararlilik', {}).get(lv_s, {})
        ties = {}
        for st in ('standard4', 'rare7'):
            tc = kar.get(st, {}).get('full', {}).get('tiedOptimaCount')
            ties[st] = tc
            if tc and tc > 1:
                r29_meta['selector_ties_levels'].append({'L': int(lv_s), 'stratum': st, 'tiedOptimaCount': tc})

        sec = d['secimler'][lv_s]
        for st in ('standard4', 'rare7'):
            for role, prof in sec[st].items():
                r29_meta['profile_selection_counts'][f'{st}:{role}'][prof] += 1

        pis = d.get('pismanlik', {}).get(lv_s, {})
        r29_meta['regret_max_by_level'][lv_s] = {
            st: pis.get(st, {}).get('maxRegretPct') for st in ('standard4', 'rare7')
        }
        bask = d.get('baskinlik', {}).get(lv_s, {})
        for st in ('standard4', 'rare7'):
            for role, bval in bask.get(st, {}).items():
                if isinstance(bval, dict) and 'selectedMinusWorst' in bval:
                    r29_meta['dominance_summary'][f'{st}:{role}'].append(bval['selectedMinusWorst'])

        # Seçilen düzeylerde JS r29_secici.mjs ile bağımsız yeniden çözüm
        if lv_s in sample_levels_js:
            payload = {
                'H_std': t_lv['H']['standard4'],
                'H_rare': t_lv['H']['rare7'],
                'denom': 2 * 4 * d['NT'],
                'saved_sec': sec,
            }
            js_code = (
                "import { selectMinRegretFromHalfPoints } from './tools/denge/r29_secici.mjs';"
                "const d = JSON.parse(process.argv[1]);"
                "const s1 = selectMinRegretFromHalfPoints(d.H_std, d.denom);"
                "const s2 = selectMinRegretFromHalfPoints(d.H_rare, d.denom);"
                "console.log(JSON.stringify({stdMatch: JSON.stringify(s1.selected)===JSON.stringify(d.saved_sec.standard4), rareMatch: JSON.stringify(s2.selected)===JSON.stringify(d.saved_sec.rare7), stdTies: s1.tiedOptimaCount, rareTies: s2.tiedOptimaCount, stdMaxRegPct: +(100*s1.maxRegretInt/s1.denom).toFixed(4), rareMaxRegPct: +(100*s2.maxRegretInt/s2.denom).toFixed(4)}));"
            )
            res = subprocess.run(
                ['node', '--input-type=module', '-e', js_code, json.dumps(payload)],
                cwd=ROOT, capture_output=True, text=True, check=True,
            )
            r29_meta['sample_selector_js_checks'][lv_s] = json.loads(res.stdout)

        del d

    ks1 = r28_ozet.evaluate_ks1(all_rows, SPEC)
    del all_rows

    dom_stats = {}
    for k, vals in sorted(r29_meta['dominance_summary'].items()):
        dom_stats[k] = {
            'mean': round(sum(vals) / len(vals), 3),
            'min': round(min(vals), 3),
            'max': round(max(vals), 3),
        }

    worst_pairs = []
    for lv_s, lv_data in ks1['seviyeler'].items():
        for pcell in lv_data['eslemeler']:
            if not pcell['sert'] or not pcell['tercih'] or pcell['skor'] >= 64.0 or pcell['skor'] <= 36.0:
                worst_pairs.append({
                    'L': int(lv_s), 'pair': f"{pcell['a']}-{pcell['b']}/{pcell['katman']}",
                    'skor': round(pcell['skor'], 4), 'sert': pcell['sert'], 'tercih': pcell['tercih'],
                })
    worst_pairs.sort(key=lambda x: -abs(x['skor'] - 50.0))

    return {
        'fileCount': r29_meta['fileCount'],
        'NT': sorted(r29_meta['nt_values']),
        'N': sorted(r29_meta['n_values']),
        'tieRepresentations': sorted(r29_meta['tie_reps']),
        'H_parity_mismatches': r29_meta['H_parity_mismatches'],
        'sample_selector_js_checks': r29_meta['sample_selector_js_checks'],
        'selector_ties_levels': r29_meta['selector_ties_levels'],
        'status': ks1['status'],
        'blocked_reasons': ks1['blocked_reasons'],
        'toplam_savas': ks1['toplam_savas'],
        'ks1_ozet': ks1['ks1_ozet'],
        'ihlaller': ks1['ihlaller'],
        'makro': {k: {mk: (round(mv, 5) if isinstance(mv, float) else [round(x, 4) for x in mv] if isinstance(mv, list) and mk == 'ga95' else mv) for mk, mv in v.items()} for k, v in ks1['makro'].items()},
        'profile_selection_counts': {k: dict(v) for k, v in sorted(r29_meta['profile_selection_counts'].items())},
        'dominance_selected_minus_worst': dom_stats,
        'worst_pairs_top25': worst_pairs[:25],
    }


def main():
    r28 = score_r28()
    r29 = score_r29()
    result = {
        't3_manifest_commit': MANIFEST.get('commit'),
        't3_revision': MANIFEST.get('revision'),
        't3_input_file_count': len(MANIFEST.get('inputs', {})),
        'r28': r28,
        'r29': r29,
        'parity_vs_saved_t3_analiz': {
            'r28_status_match': r28['status'] == ORIG_ANALIZ['durumlar']['r28'],
            'r29_status_match': r29['status'] == ORIG_ANALIZ['durumlar']['r29'],
            'r28_ks1_match': r28['ks1_ozet'] == ORIG_ANALIZ['protokoller']['r28']['ks1_ozet'],
            'r29_ks1_match': r29['ks1_ozet'] == ORIG_ANALIZ['protokoller']['r29']['ks1_ozet'],
        },
        'r28_user_exception_note': 'R28 ham olcumu (Sv36 ilk_hamle_skor = 55.008929 > 55.0 ust sinir) ham haliyle korunmustur; kullanicinin +0.009 istisnasi gecerli olup yeni R28 kalibrasyonu baslatilmamistir.',
    }
    OUT_PATH.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding='utf-8')
    print(json.dumps({
        'outPath': str(OUT_PATH),
        't3_commit': result['t3_manifest_commit'],
        'parity': result['parity_vs_saved_t3_analiz'],
        'r28_status': r28['status'],
        'r28_ihlaller': r28['ihlaller'],
        'r28_sv36_ilk_hamle': r28['sv36_ilk_hamle_detay'],
        'r29_status': r29['status'],
        'r29_H_mismatches': len(r29['H_parity_mismatches']),
        'r29_js_checks': r29['sample_selector_js_checks'],
        'r29_ties': len(r29['selector_ties_levels']),
    }, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
