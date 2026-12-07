#!/usr/bin/env python3
"""B2 H1 istatistiksel doğrulayıcılar, defter özetleyici ve katkı eşliği birim testleri."""
import json
import math
from pathlib import Path
import random
import shutil
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'test/pve'))
sys.path.insert(0, str(ROOT / 'tools/kabul/h1'))

import b2_ekonomi
import b2_h1_gates
import b2_h1_ledger_ozet
import h1_dogrula

UNITS = b2_h1_gates.UNITS
MILLI = b2_h1_gates.MILLI


def _sha(path):
    return b2_ekonomi.sha(path)


def _node():
    return shutil.which('node') or '/opt/nvm/current/bin/node'


def _write_synthetic_raid(base, block_means, battles_per_snap=8):
    econ = base / 'economy'
    raids = base / 'raids'
    econ.mkdir(parents=True, exist_ok=True)
    raids.mkdir(parents=True, exist_ok=True)
    jobs = []
    seeds = [805000001 + i * 2000000 for i in range(len(block_means))]
    for s_idx, seed in enumerate(seeds):
        for path in b2_ekonomi.PATHS:
            for tier in range(4):
                for side in range(2):
                    jobs.append([path, tier, side, seed])
    econ_manifest = {'jobs': jobs}
    (econ / 'manifest.json').write_bytes(json.dumps(econ_manifest).encode())
    econ_sha = _sha(econ / 'manifest.json')
    (raids / 'manifest.json').write_bytes(json.dumps({
        'economy_manifest_sha256': econ_sha,
        'battles_per_snapshot': battles_per_snap,
    }).encode())

    # 18 raid gününde günlük ödeme: 3 * sum(pay_milli[1..18]) / 1000 = kişisel Köz
    for s_idx, (seed, target_mean) in enumerate(zip(seeds, block_means)):
        total_milli = round(target_mean * 1000 / 3)
        q, rem = divmod(total_milli, 18)
        day_millis = [q + (1 if d < rem else 0) for d in range(18)]
        for path in b2_ekonomi.PATHS:
            for tier in range(4):
                for side in range(2):
                    label = f'{seed}-{path}-{tier}-{side}'
                    fdir = raids / label
                    fdir.mkdir(parents=True, exist_ok=True)
                    rows = []
                    for day_idx, day in enumerate(range(1, 19)):
                        pm = day_millis[day_idx]
                        bu = pm * MILLI
                        battles = [{
                            'ok': 1, 'D': 10000, 'H': 0, 'A': 0, 'M': 0, 'C': 0,
                            'acts': 10, 'eff': 10, 'bHp': 100000,
                            'pay': pm, 'payUnits': bu, 'eski': 0,
                        } for _ in range(battles_per_snap)]
                        rows.append(json.dumps({
                            'day': day, 'dosya': f'snap_{label}.jsonl',
                            'path': path, 'tier': tier, 'savas': battles,
                        }))
                    raw = fdir / 'raw.jsonl'
                    raw.write_text('\n'.join(rows) + '\n')
                    (fdir / 'proof.json').write_text(json.dumps({'raw_sha256': _sha(raw)}))
    return raids, econ


def _write_synthetic_gear(path, r7_mult_by_level):
    lines = []
    for L, mult in r7_mult_by_level.items():
        for p in b2_ekonomi.PATHS:
            role_bias = 1.0 if p != 'alaz' else 1.05
            for gear, gm in (('standard4', 0.8), ('rare5', 1.0), ('rare7', mult)):
                for k in range(2):
                    pay_milli = round(1000 * gm * role_bias)
                    lines.append(json.dumps({
                        'L': L, 'path': p, 'gear': gear, 'k': k,
                        'ok': 1, 'pay': pay_milli, 'payUnits': pay_milli * MILLI,
                    }))
    path.write_text('\n'.join(lines) + '\n')


def _write_synthetic_equal(path, alaz_mult=1.0):
    lines = []
    for L in (30, 50, 65):
        for stratum in ('standard4', 'rare7'):
            for p in b2_ekonomi.PATHS:
                mult = alaz_mult if p == 'alaz' else 1.0
                for tier in range(4):
                    for faction in ('sancak', 'ocak'):
                        for k in range(8):
                            lines.append(json.dumps({
                                'level': L, 'stratum': stratum, 'path': p,
                                'tier': tier, 'faction': faction, 'k': k,
                                'valid': True,
                                'payUnits': round(100 * mult * UNITS),
                                'cost': {'a': 100 * L, 's': 10, 'dust': 5},
                            }))
    path.write_text('\n'.join(lines) + '\n')


def _make_daily_rows(scenario, tier, days=365, seed=991300001, race='sancak', route=False):
    rows = []
    income = {k: 0 for k in b2_h1_ledger_ozet.SOURCE_NAMES}
    spent = {'ember': 0, 'stones': 0, 'akce': 0, 'charms': 0, 'attempts': 0, 'level_loss': 0}
    personal_units = 0
    first = None
    reached = {}
    for d in range(1, days + 1):
        at = 1796083200000 + d * 86400000
        events = []
        if d == 30 and not route:
            income['monthly'] += 2
            ev = {'source': 'monthly', 'count': 2, 'at': at}
            events.append(ev)
            if first is None:
                first = {'at': at, 'source': 'monthly'}
        if d % 7 == 0 and not route:
            # Sadece ortak katkı birimi
            gain_u = 1024000 if d % 28 == 0 else 256000
            personal_units += gain_u
            whole_before = income['personal']
            whole_after = personal_units // 1024000
            delta = whole_after - whole_before
            if delta > 0:
                income['personal'] += delta
                events.append({'source': 'personal', 'count': delta, 'at': at})
                if first is None:
                    first = {'at': at, 'source': 'personal'}
        if scenario != 'low' and d == 14 and not route:
            events.append({'source': 'raid_week', 'at': at, 'week': 1, 'barrier': 2, 'target': 100, 'human_damage': 80})
            income['raid_mail'] += 2
            events.append({'source': 'raid_mail', 'count': 2, 'at': at, 'barrier': 2})
        if scenario != 'low' and d == 28 and not route:
            income['nobet'] += 1
            events.append({'source': 'nobet', 'count': 1, 'at': at})
        if d in (54, 57, 60):
            events.append({'source': 'akin_attempt', 'at': at, 'level': 65, 'score': 550})
            income['akin'] += 1
            events.append({'source': 'akin', 'count': 1, 'at': at})
            if first is None:
                first = {'at': at, 'source': 'akin'}
        if d == 64 and not route:
            spent['ember'] += 1
            spent['stones'] += 2
            spent['akce'] += 5000
            spent['attempts'] += 1
            reached['7'] = at
            events.append({
                'source': 'anvil', 'at': at, 'result': 'ok', 'from': 6, 'to': 7,
                'spent': {'ember': 1, 'stones': 2, 'akce': 5000, 'charm': 0},
            })
        bal = sum(income.values()) - spent['ember']
        rows.append({
            'day': d, 'at': at, 'path': 'sur', 'tier': tier, 'race': race,
            'level': 65 if d >= 40 else 30, 'scenario': scenario, 'seed': seed,
            'rules': {'population': 40, 'attendees': 0},
            'source': dict(income), 'spent': dict(spent), 'balance': bal,
            'personalUnits': personal_units, 'fracUnits': personal_units % 1024000,
            'first': first, 'reached': dict(reached),
            'supply': {'akce': 10000, 'stones': [0, 0, 0], 'charms': 0},
            'monthlyProgress': {}, 'depth': 0, 'features': {}, 'events': events,
        })
    return rows


class TestB2H1Gates(unittest.TestCase):
    def test_t_crit_precision_and_domain(self):
        self.assertAlmostEqual(b2_h1_gates.t_crit(15), 2.131449545559323, delta=1e-12)
        self.assertAlmostEqual(b2_h1_gates.t_crit(7), 2.3646242515927844, delta=1e-12)
        self.assertAlmostEqual(b2_h1_gates.t_crit(1), 1.0 / math.tan(math.pi * 0.025), delta=1e-12)
        self.assertAlmostEqual(b2_h1_gates.t_crit(2), math.sqrt(2.0) * 0.95 / math.sqrt(1 - 0.95 ** 2), delta=1e-12)
        # Bağımsız CDF kontrolü: df=30 için P(|T|>t) = 0.05
        tc30 = b2_h1_gates.t_crit(30)
        p_two_tail = b2_h1_gates._betainc(15.0, 0.5, 30.0 / (30.0 + tc30 * tc30))
        self.assertAlmostEqual(p_two_tail, 0.05, delta=1e-11)
        with self.assertRaises(ValueError):
            b2_h1_gates.t_crit(0)

    def test_raid_gate1_cases(self):
        with tempfile.TemporaryDirectory() as td:
            base = Path(td)
            # 1) Geçen 16x64
            means_ok = [0.299 + (0.002 if i % 2 else -0.002) for i in range(16)]
            r1, e1 = _write_synthetic_raid(base / 'ok', means_ok)
            res_ok = b2_h1_gates.raid(r1, e1, samples=16)
            self.assertEqual(res_ok['n_trajectories'], 1024)
            self.assertTrue(res_ok['gate1'])

            # 2) Ortalama 0.30 ama GA95 bant dışına taşıyor -> RET
            means_wide = [0.27 if i < 8 else 0.33 for i in range(16)]
            r2, e2 = _write_synthetic_raid(base / 'wide', means_wide)
            res_wide = b2_h1_gates.raid(r2, e2, samples=16)
            self.assertAlmostEqual(res_wide['personal_mean'], 0.30, delta=0.001)
            self.assertFalse(res_wide['gate1'])

            # 3) Ortalama bant dışı -> RET
            means_high = [0.33] * 16
            r3, e3 = _write_synthetic_raid(base / 'high', means_high)
            self.assertFalse(b2_h1_gates.raid(r3, e3, samples=16)['gate1'])

            # 4) Eksik blok -> AssertionError
            with self.assertRaises(AssertionError):
                b2_h1_gates.raid(r1, e1, samples=15)

    def test_equipment_and_exact_role_budget(self):
        with tempfile.TemporaryDirectory() as td:
            d = Path(td)
            _write_synthetic_gear(d / 'g_ok.jsonl', {30: 1.22, 50: 1.22, 65: 1.22})
            ok = b2_h1_gates.equipment(d / 'g_ok.jsonl')
            self.assertTrue(ok['gear_pass'])
            self.assertTrue(ok['role_pass'])

            _write_synthetic_gear(d / 'g_bad.jsonl', {30: 1.22, 50: 1.22, 65: 1.45})
            bad = b2_h1_gates.equipment(d / 'g_bad.jsonl')
            self.assertFalse(bad['gear_pass'])

            _write_synthetic_gear(d / 'g_role_bad.jsonl', {30: 1.22, 50: 1.22, 65: 1.22})
            # Tek rolü (alaz) 2.2x şişir -> role_ratio > 1.50
            rows_rb = [json.loads(l) for l in (d / 'g_role_bad.jsonl').read_text().splitlines()]
            for row in rows_rb:
                if row['path'] == 'alaz':
                    row['pay'] *= 2
                    row['payUnits'] *= 2
            (d / 'g_role_bad.jsonl').write_text('\n'.join(json.dumps(r) for r in rows_rb) + '\n')
            self.assertFalse(b2_h1_gates.equipment(d / 'g_role_bad.jsonl')['role_pass'])

            # Sıfır payda görünürlüğü (Sv65 rare5 == 0 iken zero_denominator_draws > 0 ve durum belirsiz olur)
            rows_z = [json.loads(l) for l in (d / 'g_ok.jsonl').read_text().splitlines()]
            for row in rows_z:
                if row['L'] == 65 and row['gear'] == 'rare5':
                    row['pay'] = 0
                    row['payUnits'] = 0
            (d / 'g_zero.jsonl').write_text('\n'.join(json.dumps(r) for r in rows_z) + '\n')
            gz = b2_h1_gates.equipment(d / 'g_zero.jsonl')
            self.assertGreater(gz['rare7_over_rare5'][65]['zero_denominator_draws'], 0)
            self.assertEqual(gz['rare7_over_rare5'][65]['status'], 'belirsiz')
            self.assertFalse(gz['gear_pass'])

            _write_synthetic_equal(d / 'eq_ok.jsonl', alaz_mult=1.2)
            self.assertTrue(b2_h1_gates.exact_role_budget(d / 'eq_ok.jsonl')['role_pass'])

            _write_synthetic_equal(d / 'eq_bad.jsonl', alaz_mult=1.8)
            self.assertFalse(b2_h1_gates.exact_role_budget(d / 'eq_bad.jsonl')['role_pass'])

            # Eşitsiz bütçe reddi -> AssertionError
            rows_eb = [json.loads(l) for l in (d / 'eq_ok.jsonl').read_text().splitlines()]
            rows_eb[0]['cost']['a'] += 1
            (d / 'eq_unequal.jsonl').write_text('\n'.join(json.dumps(r) for r in rows_eb) + '\n')
            with self.assertRaises(AssertionError):
                b2_h1_gates.exact_role_budget(d / 'eq_unequal.jsonl')

    def test_cli_gate_output_and_args(self):
        with tempfile.TemporaryDirectory() as td:
            d = Path(td)
            _write_synthetic_gear(d / 'g.jsonl', {30: 1.22, 50: 1.22, 65: 1.22})
            _write_synthetic_equal(d / 'e.jsonl', alaz_mult=1.1)
            r_dir, e_dir = _write_synthetic_raid(d / 'pair', [0.30] * 16)
            (e_dir / 'summary.json').write_text(json.dumps({
                'failures': 0,
                'groups': [
                    {'tier': t, 'target': tgt, 'reached': 16 * 16, 'days_mean': float(tgt)}
                    for t, tgt in enumerate((40, 36, 32, 28))
                ],
            }))
            out = subprocess.check_output(
                [sys.executable, str(ROOT / 'test/pve/b2_h1_gates.py'),
                 '--gear', str(d / 'g.jsonl'), '--equal', str(d / 'e.jsonl'),
                 '--raids', str(r_dir), '--economy', str(e_dir), '--samples', '16'],
                text=True,
            )
            parsed = json.loads(out)
            self.assertTrue(parsed['gear']['gear_pass'])
            self.assertTrue(parsed['equal_budget']['role_pass'])
            self.assertTrue(parsed['personal']['gate1'])
            self.assertTrue(parsed['xp']['pass'])

            # XP hedef dışı (±1 dışında) -> pass False
            (e_dir / 'summary.json').write_text(json.dumps({
                'failures': 0,
                'groups': [
                    {'tier': t, 'target': tgt, 'reached': 16 * 16, 'days_mean': float(tgt + (2 if t == 0 else 0))}
                    for t, tgt in enumerate((40, 36, 32, 28))
                ],
            }))
            out_bad_xp = subprocess.check_output(
                [sys.executable, str(ROOT / 'test/pve/b2_h1_gates.py'),
                 '--raids', str(r_dir), '--economy', str(e_dir), '--samples', '16'],
                text=True,
            )
            self.assertFalse(json.loads(out_bad_xp)['xp']['pass'])

            # --raids tek başına reddedilmeli
            err = subprocess.run(
                [sys.executable, str(ROOT / 'test/pve/b2_h1_gates.py'), '--raids', str(r_dir)],
                capture_output=True, text=True,
            )
            self.assertNotEqual(err.returncode, 0)


class TestB2H1LedgerOzet(unittest.TestCase):
    def test_positive_and_tamper_detection(self):
        with tempfile.TemporaryDirectory() as td:
            d = Path(td)
            # 12 profil (365g) + 16 Normal rota (65g) pozitif
            for s in b2_h1_ledger_ozet.SCENARIOS:
                for t in range(4):
                    raw = d / f'{s}-{t}.jsonl'
                    rows = _make_daily_rows(s, t, days=365)
                    raw.write_text('\n'.join(json.dumps(r) for r in rows) + '\n')
                    summ, _ = b2_h1_ledger_ozet.analyze(raw, s, t)
                    self.assertEqual(set(summ), {65, 180, 365})

            for i, seed in enumerate(b2_h1_ledger_ozet.ROUTE_SEEDS):
                race = 'ocak' if i % 2 else 'sancak'
                rpath = d / f'route-{seed}.jsonl'
                rrows = _make_daily_rows('low', 0, days=65, seed=seed, race=race, route=True)
                rpath.write_text('\n'.join(json.dumps(r) for r in rrows) + '\n')
                (d / f'route-{seed}.receipt.json').write_text(json.dumps({
                    'seedOffset': seed,
                    'rows': [{'paid': 0, 'bronzeDays': 0}],
                }))

            nr = b2_h1_ledger_ozet.normal_route(d)
            self.assertTrue(nr['gate'])
            self.assertEqual(nr['received_one_from_akin_before_any_ember_spend'], 16)

            # Negatif 1: bakiye uyuşmazlığı
            rows = _make_daily_rows('middle', 0, days=65)
            rows[10]['balance'] += 1
            p1 = d / 'bad_bal.jsonl'
            p1.write_text('\n'.join(json.dumps(r) for r in rows) + '\n')
            with self.assertRaises(AssertionError):
                b2_h1_ledger_ozet.analyze(p1, 'middle', 0, (65,))

            # Negatif 2: negatif bakiye
            rows = _make_daily_rows('middle', 0, days=65)
            rows[5]['spent']['ember'] = 99
            rows[5]['balance'] = -99
            p2 = d / 'bad_neg.jsonl'
            p2.write_text('\n'.join(json.dumps(r) for r in rows) + '\n')
            with self.assertRaises(AssertionError):
                b2_h1_ledger_ozet.analyze(p2, 'middle', 0, (65,))

            # Negatif 3: geçersiz raid_mail (3)
            rows = _make_daily_rows('middle', 0, days=65)
            rows[13]['events'].append({'source': 'raid_mail', 'count': 3, 'at': 1, 'barrier': 1})
            rows[13]['source']['raid_mail'] += 3
            p3 = d / 'bad_mail.jsonl'
            p3.write_text('\n'.join(json.dumps(r) for r in rows) + '\n')
            with self.assertRaises(AssertionError):
                b2_h1_ledger_ozet.analyze(p3, 'middle', 0, (65,))

            # Negatif 4: low sunucuda raid_mail sızıntısı
            rows = _make_daily_rows('low', 0, days=65)
            rows[13]['source']['raid_mail'] = 2
            rows[13]['events'].append({'source': 'raid_mail', 'count': 2, 'at': 1, 'barrier': 1})
            for k in range(13, 65):
                rows[k]['source']['raid_mail'] = 2
                rows[k]['balance'] += 2
            p4 = d / 'bad_low_mail.jsonl'
            p4.write_text('\n'.join(json.dumps(r) for r in rows) + '\n')
            with self.assertRaises(AssertionError):
                b2_h1_ledger_ozet.analyze(p4, 'low', 0, (65,))

            # Negatif 5: low sunucuda nobet sızıntısı
            rows = _make_daily_rows('low', 0, days=65)
            for k in range(20, 65):
                if k == 20:
                    rows[k]['events'].append({'source': 'nobet', 'count': 1, 'at': 1})
                rows[k]['source']['nobet'] = 1
                rows[k]['balance'] += 1
            p5 = d / 'bad_low_nobet.jsonl'
            p5.write_text('\n'.join(json.dumps(r) for r in rows) + '\n')
            with self.assertRaises(AssertionError):
                b2_h1_ledger_ozet.analyze(p5, 'low', 0, (65,))

            # Negatif 6: eksik gün
            rows = _make_daily_rows('low', 0, days=65)
            del rows[10]
            p6 = d / 'bad_day.jsonl'
            p6.write_text('\n'.join(json.dumps(r) for r in rows) + '\n')
            with self.assertRaises(AssertionError):
                b2_h1_ledger_ozet.analyze(p6, 'low', 0, (65,))

            # Negatif 7: monoton olmayan personalUnits
            rows = _make_daily_rows('middle', 0, days=65)
            rows[40]['personalUnits'] = 100
            rows[40]['fracUnits'] = 100
            p7 = d / 'bad_mono.jsonl'
            p7.write_text('\n'.join(json.dumps(r) for r in rows) + '\n')
            with self.assertRaises(AssertionError):
                b2_h1_ledger_ozet.analyze(p7, 'middle', 0, (65,))

            # Negatif 8: Normal rotada önceden ödeme/harcama ihlali
            s0 = b2_h1_ledger_ozet.ROUTE_SEEDS[0]
            (d / f'route-{s0}.receipt.json').write_text(json.dumps({
                'seedOffset': s0, 'rows': [{'paid': 50, 'bronzeDays': 0}],
            }))
            with self.assertRaises(AssertionError):
                b2_h1_ledger_ozet.normal_route(d)


class TestH1DogrulaParite(unittest.TestCase):
    def test_koz_pay_units_exact_parity_with_node(self):
        cikar = json.loads(subprocess.check_output(
            [_node(), str(ROOT / 'tools/kabul/h1/cikar.mjs'), str(ROOT / 'oyun-son')],
            text=True,
        ))
        K = cikar['katki']
        milli = cikar['birim']['milli']

        rng = random.Random(20261207)
        cases = [
            {'D': 0, 'H': 0, 'A': 0, 'M': 0, 'C': 0, 'acts': 0, 'eff': 0, 'bHp': 100000},
            {'D': 20000, 'H': 0, 'A': 0, 'M': 0, 'C': 0, 'acts': 2, 'eff': 2, 'bHp': 100000},
            {'D': 20000, 'H': 0, 'A': 0, 'M': 0, 'C': 0, 'acts': 5, 'eff': 2, 'bHp': 100000},
            {'D': round(K['minSc'] * 100000) - 1, 'H': 0, 'A': 0, 'M': 0, 'C': 0, 'acts': 5, 'eff': 5, 'bHp': 100000},
            {'D': round(K['minSc'] * 100000), 'H': 0, 'A': 0, 'M': 0, 'C': 0, 'acts': 5, 'eff': 3, 'bHp': 100000},
            {'D': 100000, 'H': 200000, 'A': 200000, 'M': 200000, 'C': 200000, 'acts': 40, 'eff': 40, 'bHp': 100000},
        ]
        for _ in range(60):
            acts = rng.randint(1, 50)
            cases.append({
                'D': rng.randint(0, 120000),
                'H': rng.randint(0, 60000),
                'A': rng.randint(0, 60000),
                'M': rng.randint(0, 60000),
                'C': rng.randint(0, 60000),
                'acts': acts,
                'eff': rng.randint(0, acts),
                'bHp': rng.choice([50000, 100000, 250000]),
            })

        script = (
            "import { kozPay } from './oyun-son/shared/katki.js';"
            "const cases = JSON.parse(process.argv[1]);"
            "console.log(JSON.stringify(cases.map(r => [r.ok ? 1 : 0, r.payUnits]).map((_, i) => {"
            "const z = kozPay(cases[i]); return [z.ok ? 1 : 0, z.payUnits]; })));"
        )
        node_out = json.loads(subprocess.check_output(
            [_node(), '--experimental-default-type=module', '-e', script, json.dumps(cases)],
            cwd=ROOT, text=True,
        ))
        self.assertEqual(len(node_out), len(cases))
        for idx, (case, expected) in enumerate(zip(cases, node_out)):
            got = list(h1_dogrula.koz_pay_units(case, K, milli))
            self.assertEqual(got, expected, f'case {idx}: {case}')

    def test_t_carpani(self):
        self.assertAlmostEqual(h1_dogrula.t_carpani(16), h1_dogrula.T975_15, delta=1e-12)
        for n in (2, 3, 4, 8, 31):
            val = h1_dogrula.t_carpani(n)
            self.assertTrue(val > 1.9 and math.isfinite(val))
        with self.assertRaises(ValueError):
            h1_dogrula.t_carpani(1)


class TestRunnerCLIs(unittest.TestCase):
    def test_help_and_negative_flags(self):
        for rel in ('test/pve/b2_ekonomi.py', 'test/pve/b2_koz_kos.py', 'test/pve/b2_h1_ledger_run.py'):
            r_help = subprocess.run([sys.executable, str(ROOT / rel), '--help'], capture_output=True, text=True)
            self.assertEqual(r_help.returncode, 0, rel)
        bad_cmds = [
            [sys.executable, str(ROOT / 'test/pve/b2_ekonomi.py'), '/tmp/x', '--calibration-seed', '1', '--max-jobs', '-1'],
            [sys.executable, str(ROOT / 'test/pve/b2_koz_kos.py'), '/tmp/e', '/tmp/o', '--calibration-seed', '1', '--time-budget', '-1'],
            [sys.executable, str(ROOT / 'test/pve/b2_h1_ledger_run.py'), '/tmp/o', '/tmp/h', '--jobs', '-1'],
        ]
        for cmd in bad_cmds:
            r = subprocess.run(cmd, capture_output=True, text=True)
            self.assertNotEqual(r.returncode, 0, cmd)


if __name__ == '__main__':
    unittest.main()
