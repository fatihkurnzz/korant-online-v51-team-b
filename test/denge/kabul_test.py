import copy
import hashlib
import itertools
import json
import math
from pathlib import Path
import random
import shutil
import subprocess
import sys
import tempfile
import threading
import unittest

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
if str(HERE) not in sys.path:
    sys.path.insert(0, str(HERE))

import kabul  # noqa: E402
import r28_ozet  # noqa: E402

KS1_SPEC = json.loads((HERE / 'KS1_KABUL_TANIMI.json').read_text(encoding='utf-8'))
ROLES = kabul.ROLES
PROFILES = kabul.PROFILES
STRATA = kabul.STRATA
PAIRS = list(itertools.combinations(ROLES, 2))


def make_synthetic_r29_level_data(level=12, seed=485000000, n=2, nt=2):
    """Geçerli REV04 katman bazlı min-regret R29 JSON yükü oluşturur."""
    builds = [(r, p) for r in ROLES for p in PROFILES]
    dim = len(builds)
    matches = []
    H = {st: [[0] * dim for _ in range(dim)] for st in STRATA}
    M = {st: [[None] * dim for _ in range(dim)] for st in STRATA}
    for i in range(dim):
        for j in range(i + 1, dim):
            if builds[i][0] == builds[j][0]:
                continue
            for st in STRATA:
                # standard4 -> offense(2) baskın; rare7 -> alt(1) baskın
                pref = 2 if st == 'standard4' else 1
                winner = 'i' if (i % 3 == pref and j % 3 != pref) else ('j' if (j % 3 == pref and i % 3 != pref) else 'D')
                for m in range(nt):
                    wseed = (0x7654321 + (seed + level * 100000 + m) * 9173
                             + (len(builds[i][1]) * 31 + len(builds[j][1])) * 7919) % 2**32
                    for swap in (False, True):
                        for fs in (False, True):
                            matches.append({
                                'i': i, 'j': j, 'stratum': st, 'n': m,
                                'swap': swap, 'fs': fs, 'seed': wseed, 'winner': winner, 'turns': 12,
                            })
                            pts = 1 if winner == 'D' else (2 if winner == 'i' else 0)
                            H[st][i][j] += pts
                            H[st][j][i] += 2 - pts
    denom_per_pair = 2 * 4 * nt
    for st in STRATA:
        for i in range(dim):
            for j in range(dim):
                if builds[i][0] != builds[j][0]:
                    M[st][i][j] = H[st][i][j] / denom_per_pair

    sel_std = kabul.min_regret_select(H['standard4'], denom_per_pair)
    sel_rare = kabul.min_regret_select(H['rare7'], denom_per_pair)
    secimler = {str(level): {'standard4': sel_std['selected'], 'rare7': sel_rare['selected']}}
    pismanlik = {str(level): {
        'standard4': {k: sel_std[k] for k in ('maxRegretInt', 'sumRegretInt', 'comboLexIndex', 'denom', 'denomPerPair')},
        'rare7': {k: sel_rare[k] for k in ('maxRegretInt', 'sumRegretInt', 'comboLexIndex', 'denom', 'denomPerPair')},
    }}
    rows = [
        {'L': level, 'a': a, 'b': b, 'stratum': st, 'n': m, 'swap': swap,
         'fs': fs, 'turns': 20, 'first': 'A', 'actual': 'D'}
        for (a, b), st, m, swap, fs in itertools.product(PAIRS, STRATA, range(n), (False, True), (False, True))
    ]
    return {
        'revision': 'R29-meta-v2/REV04',
        'tieRepresentation': kabul.TIE_REPRESENTATION,
        'engine': 91,
        'affixScheme': kabul.AFFIX_SCHEME,
        'off': seed,
        'N': n,
        'NT': nt,
        'battles': len(rows) + len(matches),
        'rows': rows,
        'secimler': secimler,
        'pismanlik': pismanlik,
        'turnuvalar': {str(level): {'B': [list(b) for b in builds], 'M': M, 'H': H, 'matches': matches}},
        'tohumDogrulama': {str(level): {'reuseAcrossSeeds': 0, 'fixtureSeeds': 2 * (n + nt)}},
    }


def make_cell_rows(lv, a, b, st, w_a, draws, *, total_per_seed=4, n_seeds=200, first_wins=None):
    """800 savaşlık (veya n_seeds*4) eşleşme hücresi üretir. first_wins=None -> dengeli %50."""
    n_tot = n_seeds * total_per_seed
    assert w_a + draws <= n_tot
    rows = []
    idx = 0
    for n_idx in range(n_seeds):
        for v in range(total_per_seed):
            swap = bool(v & 1)
            fs = bool(v & 2)
            # Determine actual winner
            if idx < w_a:
                actual = 'a'
            elif idx < w_a + draws:
                actual = 'D'
            else:
                actual = 'b'
            # Set 'first' side so overall first-move win count matches target cleanly
            if first_wins is None or actual == 'D':
                # Alternate A/B evenly by parity to maintain 50% baseline
                first = 'A' if (idx & 1) == 0 else 'B'
            else:
                want_first_win = idx < first_wins
                # actual winner on side 'A' if (actual=='a' and not swap) or (actual=='b' and swap)
                winner_seat = 'A' if ((actual == 'a') != swap) else 'B'
                first = winner_seat if want_first_win else ('B' if winner_seat == 'A' else 'A')
            rows.append({
                'L': lv, 'a': a, 'b': b, 'stratum': st,
                'n': n_idx, 'swap': swap, 'fs': fs,
                'actual': actual, 'first': first, 'turns': 15,
            })
            idx += 1
    return rows


class WatchdogTest(unittest.TestCase):
    def run_js(self, script, stall):
        with tempfile.TemporaryDirectory() as tmp:
            raw, log = Path(tmp) / 'raw.json', Path(tmp) / 'watch.log'
            code = supervise_alias(
                [shutil.which('node'), '-e', script], {}, raw, log, stall, threading.Event(),
            )
            return code, log.read_text()

    def test_idle_process(self):
        code, log = self.run_js('setInterval(() => {}, 50)', 1)
        self.assertEqual(code, 124)
        self.assertIn('ASKI', log)

    def test_cpu_loop_with_unchanged_progress(self):
        code, log = self.run_js(
            'console.error("DENGE_ILERLEME 64"); for (;;) { console.error("DENGE_ILERLEME 64"); }',
            1,
        )
        self.assertEqual(code, 124)
        self.assertIn('savaş=64', log)

    def test_progress_extends_watchdog(self):
        code, log = self.run_js(
            'let count=0; const t=setInterval(() => {'
            'console.error("DENGE_ILERLEME "+(++count)); if(count===10) clearInterval(t);}, 200);',
            1,
        )
        self.assertEqual(code, 0, log)
        self.assertNotIn('ASKI', log)


supervise_alias = kabul.supervise


class CoverageTest(unittest.TestCase):
    def setUp(self):
        self.rows = [
            {'L': 12, 'a': a, 'b': b, 'stratum': stratum, 'n': 0, 'swap': swap,
             'fs': folk, 'turns': 45, 'first': 'A', 'actual': 'D'}
            for (a, b), stratum, swap, folk in itertools.product(
                itertools.combinations(ROLES, 2), STRATA, (False, True), (False, True),
            )
        ]
        self.raw = {'engine': 91, 'affixScheme': kabul.AFFIX_SCHEME, 'off': 982000000, 'N': 1, 'actual': 224,
                    'rows': self.rows, 'fixtureSeeds': 2, 'reuseAcrossSeeds': 0}

    def test_complete_grid(self):
        self.assertEqual(kabul.validate(self.raw, 'r28', 12, 982000000, 1, 1), 224)

    def test_duplicate_cannot_replace_missing_result(self):
        self.rows[-1] = self.rows[0]
        with self.assertRaisesRegex(ValueError, 'Yinelenen'):
            kabul.validate(self.raw, 'r28', 12, 982000000, 1, 1)

    def test_reused_seed(self):
        self.raw['reuseAcrossSeeds'] = 1
        with self.assertRaises(ValueError):
            kabul.validate(self.raw, 'r28', 12, 982000000, 1, 1)

    def test_obsolete_affix_scheme(self):
        del self.raw['affixScheme']
        with self.assertRaisesRegex(ValueError, 'Koşu kimliği'):
            kabul.validate(self.raw, 'r28', 12, 982000000, 1, 1)

    def test_turn_cap(self):
        self.rows[0]['turns'] = 46
        with self.assertRaisesRegex(ValueError, 'Geçersiz'):
            kabul.validate(self.raw, 'r28', 12, 982000000, 1, 1)


class SelectorEquivalenceTest(unittest.TestCase):
    """JS tools/denge/r29_secici.mjs ve Python kabul.min_regret_select tam eşdeğerlik testi (20 matris)."""

    def test_js_python_exact_equivalence_20_matrices(self):
        rng = random.Random(20261208)
        node = shutil.which('node')
        dim = 24
        denom = 320
        for case_idx in range(20):
            H = [[0] * dim for _ in range(dim)]
            if case_idx == 0:
                # Tam eşitlik
                for i in range(dim):
                    for j in range(dim):
                        if i // 3 != j // 3:
                            H[i][j] = denom // 2
            elif case_idx == 1:
                # 2'li bağ kırımı testi (yalnız son 2 profil eşit)
                for i in range(dim):
                    for j in range(dim):
                        if i // 3 != j // 3:
                            H[i][j] = denom // 2
                H[2][6] = 240
                H[6][2] = 80
                H[4][6] = 240
                H[6][4] = 80
                H[5][6] = 240
                H[6][5] = 80
            else:
                # Yarı rastgele + sıfır-toplamlı oyunlar (döngüler ve tekil denge karışık)
                for r1 in range(8):
                    for r2 in range(r1 + 1, 8):
                        for p1 in range(3):
                            for p2 in range(3):
                                v = rng.randint(20, denom - 20)
                                H[3 * r1 + p1][3 * r2 + p2] = v
                                H[3 * r2 + p2][3 * r1 + p1] = denom - v

            py_res = kabul.min_regret_select(H, denom)
            js_out = subprocess.check_output(
                [node, str(ROOT / 'tools/denge/r29_secici.mjs')],
                input=json.dumps({'H': H, 'denomPerPair': denom}),
                text=True,
            )
            js_res = json.loads(js_out)
            self.assertEqual(py_res['selected'], js_res['selected'], f'case {case_idx}')
            self.assertEqual(py_res['comboLexIndex'], js_res['comboLexIndex'], f'case {case_idx}')
            self.assertEqual(py_res['maxRegretInt'], js_res['maxRegretInt'], f'case {case_idx}')
            self.assertEqual(py_res['sumRegretInt'], js_res['sumRegretInt'], f'case {case_idx}')
            self.assertEqual(py_res['tiedOptimaCount'], js_res['tiedOptimaCount'], f'case {case_idx}')


class R29ValidationTest(unittest.TestCase):
    def test_valid_per_stratum_r29_passes(self):
        data = make_synthetic_r29_level_data(level=59, seed=485000000, n=2, nt=2)
        self.assertEqual(kabul.validate(data, 'r29', 59, 485000000, 2, 2), 2 * 56 * 4)

    def test_wrong_tie_representation_rejected(self):
        data = make_synthetic_r29_level_data()
        data['tieRepresentation'] = 'float_rounded'
        with self.assertRaisesRegex(ValueError, 'bağ temsili'):
            kabul.validate(data, 'r29', 12, 485000000, 2, 2)

    def test_tampered_selection_rejected(self):
        data = make_synthetic_r29_level_data()
        data['secimler']['12']['standard4']['sur'] = 'default'
        with self.assertRaisesRegex(ValueError, 'min-regret'):
            kabul.validate(data, 'r29', 12, 485000000, 2, 2)

    def test_tampered_matrix_or_H_rejected(self):
        data = make_synthetic_r29_level_data()
        data['turnuvalar']['12']['M']['standard4'][0][3] = 0.0
        with self.assertRaisesRegex(ValueError, 'ara matrisi'):
            kabul.validate(data, 'r29', 12, 485000000, 2, 2)

        data2 = make_synthetic_r29_level_data()
        data2['turnuvalar']['12']['H']['rare7'][0][3] = 999
        with self.assertRaisesRegex(ValueError, 'yarım-puan'):
            kabul.validate(data2, 'r29', 12, 485000000, 2, 2)

    def test_bad_tournament_seed_rejected(self):
        data = make_synthetic_r29_level_data()
        data['turnuvalar']['12']['matches'][0]['seed'] ^= 1
        with self.assertRaisesRegex(ValueError, 'tohum'):
            kabul.validate(data, 'r29', 12, 485000000, 2, 2)


class KS1AcceptanceTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        centers = {r: KS1_SPEC['specialist']['roles'][r]['center'] for r in ROLES}
        cls.base_cells = {}
        for lv in range(12, 66):
            for a, b in PAIRS:
                # Exact neutral score around role center differences: (50 + ca - cb) out of 100 -> *8 out of 800
                w_a = 400 + 8 * (centers[a] - centers[b])
                for st in STRATA:
                    cls.base_cells[(lv, a, b, st)] = make_cell_rows(lv, a, b, st, w_a, 0)

    def build_rows(self, overrides=None):
        overrides = overrides or {}
        rows = []
        for key, cell in self.base_cells.items():
            if key in overrides:
                val = overrides[key]
                if val is not None:
                    rows.extend(val)
            else:
                rows.extend(cell)
        return rows

    def test_clean_grid_passes(self):
        res = r28_ozet.evaluate_ks1(self.build_rows(), KS1_SPEC)
        self.assertEqual(res['status'], 'PASS', res['ihlaller'])
        self.assertEqual(res['toplam_savas'], 54 * 56 * 800)
        self.assertEqual(res['ks1_ozet']['esleme_birincil_dis'], 0)
        self.assertEqual(res['ks1_ozet']['uzmanlik_tekil_birincil_dis'], 0)

    def test_missing_level_or_cell_returns_blocked(self):
        res_lv = r28_ozet.evaluate_ks1(self.build_rows({(65, a, b, st): None for a, b in PAIRS for st in STRATA}), KS1_SPEC)
        self.assertEqual(res_lv['status'], 'BLOCKED')
        res_cell = r28_ozet.evaluate_ks1(self.build_rows({(12, 'sur', 'yaran', 'standard4'): None}), KS1_SPEC)
        self.assertEqual(res_cell['status'], 'BLOCKED')

    def test_exact_unrounded_pair_boundaries_and_counts(self):
        # 23.0% (w=184, d=0 -> 184/800=23.0) ve 77.0% (w=616) PASS;
        ov = {
            (12, 'alaz', 'boran', 'standard4'): make_cell_rows(12, 'alaz', 'boran', 'standard4', 184, 0),
            (13, 'alaz', 'boran', 'rare7'): make_cell_rows(13, 'alaz', 'boran', 'rare7', 616, 0),
        }
        res_inc = r28_ozet.evaluate_ks1(self.build_rows(ov), KS1_SPEC)
        self.assertEqual(res_inc['status'], 'PASS', res_inc['ihlaller'])

        # 30 adet tam 20.0% / 80.0% birincil dışı (her seviyede en fazla 1, ardışık yok) -> PASS
        ov30 = {}
        for k in range(30):
            lv = 12 + k
            p_a, p_b = ('sur', 'agu') if k % 2 == 0 else ('alaz', 'boran')
            w = 160 if k % 2 == 0 else 640  # tam 20.0% ve 80.0%
            ov30[(lv, p_a, p_b, 'standard4')] = make_cell_rows(lv, p_a, p_b, 'standard4', w, 0)
        res30 = r28_ozet.evaluate_ks1(self.build_rows(ov30), KS1_SPEC)
        self.assertEqual(res30['ks1_ozet']['esleme_birincil_dis'], 30)
        self.assertEqual(res30['status'], 'PASS', res30['ihlaller'])

        # 31. birincil dışı (w=183, d=1 -> 22.9375%) -> FAIL
        ov30[(45, 'nisanci', 'boran', 'rare7')] = make_cell_rows(45, 'nisanci', 'boran', 'rare7', 183, 1)
        res31 = r28_ozet.evaluate_ks1(self.build_rows(ov30), KS1_SPEC)
        self.assertEqual(res31['ks1_ozet']['esleme_birincil_dis'], 31)
        self.assertEqual(res31['status'], 'FAIL')

    def test_pair_absolute_wall_and_per_level_cap(self):
        # 19.9375% (<20) -> FAIL mutlak duvar
        res_abs = r28_ozet.evaluate_ks1(self.build_rows({
            (20, 'alaz', 'boran', 'standard4'): make_cell_rows(20, 'alaz', 'boran', 'standard4', 159, 1),
        }), KS1_SPEC)
        self.assertEqual(res_abs['status'], 'FAIL')
        self.assertEqual(res_abs['ks1_ozet']['esleme_mutlak_dis'], 1)

        # Tek seviyede 2 ihlal PASS, 3 ihlal FAIL
        ov2 = {
            (25, 'sur', 'yaran', 'standard4'): make_cell_rows(25, 'sur', 'yaran', 'standard4', 180, 0),
            (25, 'agu', 'nisanci', 'rare7'): make_cell_rows(25, 'agu', 'nisanci', 'rare7', 620, 0),
        }
        self.assertEqual(r28_ozet.evaluate_ks1(self.build_rows(ov2), KS1_SPEC)['status'], 'PASS')
        ov2[(25, 'alaz', 'boran', 'standard4')] = make_cell_rows(25, 'alaz', 'boran', 'standard4', 180, 0)
        self.assertEqual(r28_ozet.evaluate_ks1(self.build_rows(ov2), KS1_SPEC)['status'], 'FAIL')

    def test_pair_consecutive_direction_agnostic(self):
        # L20=22%, L21=78%, L22=22% aynı çift-katman: yön önemsiz 3 ardışık -> FAIL
        ov_bad = {
            (20, 'alaz', 'boran', 'standard4'): make_cell_rows(20, 'alaz', 'boran', 'standard4', 176, 0),
            (21, 'alaz', 'boran', 'standard4'): make_cell_rows(21, 'alaz', 'boran', 'standard4', 624, 0),
            (22, 'alaz', 'boran', 'standard4'): make_cell_rows(22, 'alaz', 'boran', 'standard4', 176, 0),
        }
        res_bad = r28_ozet.evaluate_ks1(self.build_rows(ov_bad), KS1_SPEC)
        self.assertEqual(res_bad['status'], 'FAIL')
        self.assertEqual(res_bad['ks1_ozet']['esleme_ardisik_ihlal'], 1)

        # L20=22%, L21=78%, L23=22% -> en çok 2 ardışık -> PASS
        ov_ok = {
            (20, 'alaz', 'boran', 'standard4'): make_cell_rows(20, 'alaz', 'boran', 'standard4', 176, 0),
            (21, 'alaz', 'boran', 'standard4'): make_cell_rows(21, 'alaz', 'boran', 'standard4', 624, 0),
            (23, 'alaz', 'boran', 'standard4'): make_cell_rows(23, 'alaz', 'boran', 'standard4', 176, 0),
        }
        self.assertEqual(r28_ozet.evaluate_ks1(self.build_rows(ov_ok), KS1_SPEC)['status'], 'PASS')

    def test_specialist_unique_cells_multi_violation_absolute_consecutive_and_macro(self):
        # boran: birincil [45,59] w>=38 d<=12; mutlak [43,61] w>=36 d<=14; makro [47,57]
        # Bir seviyede boran için 14 hücrede w=288 (36%), d=112 (14%) -> skor=43% (tam mutlak sınır!),
        # hem skor(<45), hem zafer(<38), hem beraberlik(>12) birincili aşar ama TEKİL 1 hücre sayılır!
        def make_boran_level(lv, w_cell, d_cell):
            d = {}
            for a, b in PAIRS:
                if b == 'boran':
                    for st in STRATA:
                        # b=='boran' -> w_a = 800 - w_cell - d_cell
                        d[(lv, a, 'boran', st)] = make_cell_rows(lv, a, 'boran', st, 800 - w_cell - d_cell, d_cell)
            return d

        # 8 farklı seviyede (3'er ardışık olmadan) bu çoklu-ihlalli hücreler -> tam 8 tekil -> PASS
        ov8 = {}
        for lv in (12, 14, 16, 18, 20, 22, 24, 26):
            ov8.update(make_boran_level(lv, 288, 112))  # 36% zafer, 14% ber, %43 skor (tam mutlak sınır)
        res8 = r28_ozet.evaluate_ks1(self.build_rows(ov8), KS1_SPEC)
        self.assertEqual(res8['ks1_ozet']['uzmanlik_tekil_birincil_dis'], 8)
        self.assertEqual(res8['ks1_ozet']['uzmanlik_mutlak_dis'], 0)
        self.assertEqual(res8['status'], 'PASS', res8['ihlaller'])

        # 9. seviye (L28) -> tekil = 9 -> FAIL
        ov9 = {**ov8, **make_boran_level(28, 359, 0)}  # 44.875% < 45%
        res9 = r28_ozet.evaluate_ks1(self.build_rows(ov9), KS1_SPEC)
        self.assertEqual(res9['ks1_ozet']['uzmanlik_tekil_birincil_dis'], 9)
        self.assertEqual(res9['status'], 'FAIL')

        # Ardışık 3 seviye boran birincil dışı (yön önemsiz: <45, >59, d>12) -> FAIL
        ov_consec = {}
        ov_consec.update(make_boran_level(30, 359, 0))   # skor < 45
        ov_consec.update(make_boran_level(31, 473, 0))   # skor > 59
        ov_consec.update(make_boran_level(32, 336, 104)) # ber = 13% > 12 (mutlak <=14 içinde, tekil ihlal!)
        res_consec = r28_ozet.evaluate_ks1(self.build_rows(ov_consec), KS1_SPEC)
        self.assertEqual(res_consec['status'], 'FAIL')
        self.assertEqual(res_consec['ks1_ozet']['uzmanlik_ardisik_ihlal'], 1)

        # Mutlak duvar ihlali (beraberlik > 14 -> d=113 out of 800 = 14.125%) -> FAIL
        res_wall = r28_ozet.evaluate_ks1(self.build_rows(make_boran_level(40, 352, 113)), KS1_SPEC)
        self.assertEqual(res_wall['status'], 'FAIL')
        self.assertEqual(res_wall['ks1_ozet']['uzmanlik_mutlak_dis'], 1)

        # 54-seviye makro ihlali: boran tüm 54 seviyede 46.9375% (<47 makro alt sınırı, ama >=45 birincil!)
        # 375.5/800 per cell -> w=375, d=1 -> skor = 46.9375% (birincil %100 geçer, ama makro < 47!)
        ov_macro = {}
        for lv in range(12, 66):
            ov_macro.update(make_boran_level(lv, 375, 1))
        res_macro = r28_ozet.evaluate_ks1(self.build_rows(ov_macro), KS1_SPEC)
        self.assertEqual(res_macro['ks1_ozet']['uzmanlik_tekil_birincil_dis'], 0)
        self.assertEqual(res_macro['ks1_ozet']['makro_ihlal'], 1)
        self.assertEqual(res_macro['status'], 'FAIL')

    def test_overall_draw_and_first_move_unrounded_boundaries(self):
        # 1 seviyedeki tüm 56 hücrede d=120/800 (%15.0 tam) -> PASS (not: sadece otaci d_max=32 >= 15 veya draw_max<=12 olanlarda test? Wait!)
        # Dikkat: alaz & boran'ın primary_draw_max = 12%! Dolayısıyla genel beraberlik %15 test ederken alaz/boran dışı çiftlerde d yüksek tut!
        # L12'de 56*800 = 44800 savaş var. Alaz ve boran içeren 26 hücrede d=0, kalan 30 hücrede (30*800 = 24000) her birinde d=224 -> 6720/44800 = 15.0% exact!
        # Not: otaci (27.5% <=32), bozan (d <=22 -> 10 hücrede d=160, kalan sur/yaran/agu/nisanci...):
        # Kalan çiftler sur/yaran/agu/nisanci/otaci/bozan (6 rol -> 15 çift * 2 katman = 30 hücre).
        # Eğer sur/otaci vb. her hücrede d=224 -> %28 beraberlik, o zaman yaran/agu/nisanci/bozan draw_max(17/22) aşılır -> başka hücreler üzerinden dağıtmaktansa sadece 1 hücrede d=6720 olmaz.
        # Basit yol: evaluate_ks1'in L12 için genel beraberlik kontrolünü direkt izole test et,
        # ama burada sadece genel beraberlik sınırını kontrol etmek için tüm rolleri kendi draw_max sınırının altında tutabiliriz miyiz?
        # Max izinli beraberlik toplamı L12'de: sum(role_draw_max * 11200) / 2 = (27+17+17+17+32+22+12+12)*56 = 156*56 = 8736 / 44800 = 19.5%!
        # Demek ki dengeli dağıtılırsa her rol primary_draw_max altında kalırken genel beraberlik tam %15.0 (6720/44800) olabilir!
        ov15 = {}
        # Sadece 6 çift = 12 hücreye (alaz/boran YOK, bozan YOK) değil: sur-otaci(240), sur-agu(216)...
        # Hatta daha kolay: her role tam draw bütçesi ver: alaz=0, boran=0, kalan sur-yaran/sur-agu/sur-nisanci/sur-otaci/yaran-otaci/agu-otaci/nisanci-otaci/otaci-bozan...
        # Toplam 6720 = 14 hücre * 480 değil, her hücrede d <= 800!
        # Bak: 12 hücrede w=260, d=280 -> %35 ber (yaran/agu/nisanci ortalama altta kalır!).
        # Hemen dağıtım bulalım:
        # (sur, otaci) std&rare (2 hücre): d=720 each -> 1440 (sur +1440, otaci +1440)
        # (sur, yaran), (sur, agu), (sur, nisanci) (6 hücre): d=240 each -> 1440 (sur +1440, yaran/agu/nis +480)
        # (otaci, yaran), (otaci, agu), (otaci, nisanci) (6 hücre): d=240 each -> 1440 (otaci +1440, yaran/agu/nis +480)
        # (bozan, otaci) (2 hücre): d=400 each -> 800 (bozan +800, otaci +800)
        # (bozan, sur) (2 hücre): d=0 -> total so far 1440+1440+1440+800 = 5120
        # (yaran, bozan), (agu, bozan), (nisanci, bozan) (6 hücre): d=266 each? Wait 6*266=1596 (+4 = 1600 -> 4 hücre d=266, 2 hücre d=268 -> bozan +1600, total=6720!)
        # Rollere düşen ber% (11200'de): sur 2880(25.7%<=27), otaci 3680-> Wait otaci 1440+1440+800=3680 (32.8%>32). Azalt: (sur,otaci) d=640 (1280), +160 (sur,bozan) -> bozan 800+1600+160=2560 (22.8%>22).
        # Hesap: (sur, yaran/agu/nis/otaci/boz) ... Python ile anında dengeli d bulalım? Hayır sabit küçük dağıtım yeterli:
        # Hedef 6720 = sum(d_pair): sur(<=3024), otaci(<=3584), yaran/agu/nis(<=1904), bozan(<=2464), alaz/boran(<=1344)
        # Kişi başı toplam d (hedef toplam 2*6720 = 13440):
        # alaz=1344, boran=1344, sur=2400, otaci=2400, bozan=2000, yaran=1344, agu=1344, nisanci=1264 -> toplam = 13440!!
        # Tüm rollere eşit ~%15-16? Yo sadece 240/800 (%30) koymaya gerek yok, çoğu hücreye d=120 (%15) koysak alaz/boran %12'yi geçer:
        # alaz & boran için kendi 26 hücresinde d=96 (96/800=%12 -> toplam 1344/11200=%12!), kalan 30 hücrede toplam d = 6720 - 26*96? (alaz-boran çift sayılıyor: 13+13-2 = 26 -> 26*96 = 2496, kaldı 4224 -> 30 hücrede ort d = 140.8!):
        # 26 alaz/boran hücresinde d=96 (alaz ve boran exact %12.0 <= 12!), kalan 30 hücreden 24'ünde d=140, 6'sında d=144 -> 26*96 + 24*140 + 6*144 = 2496 + 3360 + 864 = 6720!
        # Her sur/yaran/agu/nisanci/otaci/bozan rolü en çok 12*96? Yok: 2 alaz + 2 boran = 4 hücre*96=384, kalan 10 hücre*144=1440 -> toplam 1824 / 11200 = %16.28 <= %17 (HERKES KENDİ SINIRININ ALTINDA)!
        # Zafer payı: win_tot = 100*(w)/n; w = w_base - d//2! Herkesin w'si kendi center - ~8% >= win_min!
        centers = {r: KS1_SPEC['specialist']['roles'][r]['center'] for r in ROLES}
        ov_draw15 = {}
        non_ab_cells = [(a, b, st) for (a, b) in PAIRS for st in STRATA if 'alaz' not in (a, b) and 'boran' not in (a, b)]
        for idx, (a, b, st) in enumerate([(a, b, st) for (a, b) in PAIRS for st in STRATA]):
            d = 96 if ('alaz' in (a, b) or 'boran' in (a, b)) else (144 if non_ab_cells.index((a, b, st)) < 6 else 140)
            w_a = (400 + 8 * (centers[a] - centers[b])) - d // 2
            ov_draw15[(12, a, b, st)] = make_cell_rows(12, a, b, st, w_a, d)
        res15 = r28_ozet.evaluate_ks1(self.build_rows(ov_draw15), KS1_SPEC)
        self.assertEqual(res15['status'], 'PASS', res15['ihlaller'])
        self.assertEqual(res15['seviyeler']['12']['genel_beraberlik'], 15.0)

        # 1 fazla beraberlik (6721 / 44800 = 15.00223% > 15 yuvarlamasız!) -> FAIL
        a0, b0, st0 = non_ab_cells[-1]
        w0 = (400 + 8 * (centers[a0] - centers[b0])) - 140 // 2
        ov_draw15_over = dict(ov_draw15)
        ov_draw15_over[(12, a0, b0, st0)] = make_cell_rows(12, a0, b0, st0, w0, 141)
        res15_over = r28_ozet.evaluate_ks1(self.build_rows(ov_draw15_over), KS1_SPEC)
        self.assertEqual(res15_over['status'], 'FAIL')
        self.assertTrue(any(v[1] == 'genel_beraberlik' for v in res15_over['ihlaller']))

        # İlk hamle kapsayıcı sınırlar [45.0, 55.0]: L12'de tam 56*360=20160 (%45.0) PASS, 20159 (%44.9977) FAIL; tam %55.0 PASS, +1 FAIL
        ov_fm45 = {
            (12, a, b, st): make_cell_rows(12, a, b, st, 400 + 8 * (centers[a] - centers[b]), 0, first_wins=360)
            for (a, b) in PAIRS for st in STRATA
        }
        res_fm45 = r28_ozet.evaluate_ks1(self.build_rows(ov_fm45), KS1_SPEC)
        self.assertEqual(res_fm45['status'], 'PASS', res_fm45['ihlaller'])
        self.assertEqual(res_fm45['seviyeler']['12']['ilk_hamle_skor'], 45.0)

        ov_fm_low = dict(ov_fm45)
        a_f, b_f = PAIRS[0]
        ov_fm_low[(12, a_f, b_f, 'standard4')] = make_cell_rows(
            12, a_f, b_f, 'standard4', 400 + 8 * (centers[a_f] - centers[b_f]), 0, first_wins=359,
        )
        res_fm_low = r28_ozet.evaluate_ks1(self.build_rows(ov_fm_low), KS1_SPEC)
        self.assertEqual(res_fm_low['status'], 'FAIL')
        self.assertTrue(any(v[1] == 'ilk_hamle_skor' for v in res_fm_low['ihlaller']))

        ov_fm55 = {
            (12, a, b, st): make_cell_rows(12, a, b, st, 400 + 8 * (centers[a] - centers[b]), 0, first_wins=440)
            for (a, b) in PAIRS for st in STRATA
        }
        self.assertEqual(r28_ozet.evaluate_ks1(self.build_rows(ov_fm55), KS1_SPEC)['status'], 'PASS')
        ov_fm55[(12, a_f, b_f, 'standard4')] = make_cell_rows(
            12, a_f, b_f, 'standard4', 400 + 8 * (centers[a_f] - centers[b_f]), 0, first_wins=441,
        )
        self.assertEqual(r28_ozet.evaluate_ks1(self.build_rows(ov_fm55), KS1_SPEC)['status'], 'FAIL')


class ClusterStatsTest(unittest.TestCase):
    def test_t_crit_95_known_values(self):
        expected = {
            1: 12.706204736432095,
            5: 2.5705818366147395,
            15: 2.131449545559323,
            199: 1.971956544249395,
            10000: 1.9602012396985413,
        }
        for df, ref in expected.items():
            val = r28_ozet.t_crit_95(df)
            self.assertLess(abs(val - ref), 1e-6, f'df={df}: {val} != {ref}')
        with self.assertRaises(ValueError):
            r28_ozet.t_crit_95(0)

    def test_cluster_se_inflates_for_intra_seed_correlation(self):
        # 200 tohum, her birinde 4 özdeş savaş (100 tohum %100, 100 tohum %0)
        seed_means = [100.0] * 100 + [0.0] * 100
        stats = r28_ozet.cluster_stats(seed_means)
        battle_level = [100.0] * 400 + [0.0] * 400
        naive_var = sum((x - 50.0) ** 2 for x in battle_level) / (len(battle_level) - 1)
        naive_se = math.sqrt(naive_var / len(battle_level))
        self.assertGreater(stats['se'] / naive_se, 1.99)
        self.assertEqual(stats['df'], 199)
        self.assertEqual(r28_ozet.cluster_stats([50.0])['se'], None)
        self.assertEqual(r28_ozet.cluster_stats([50.0])['ga95'], None)


class LedgerTest(unittest.TestCase):
    def test_single_measurement_no_reroll_and_stop_on_pass(self):
        with tempfile.TemporaryDirectory() as tmp:
            ledger_path = Path(tmp) / 'ledger.json'
            h1 = hashlib.sha256(b'candidate1').hexdigest()
            h2 = hashlib.sha256(b'candidate2').hexdigest()
            h3 = hashlib.sha256(b'candidate3').hexdigest()

            # İlk tam doğrulama başlıyor
            kabul.check_and_register_ledger(ledger_path, 'man-1', h1, 'cand1', 'both', 481000000, 485000000, 2)
            # Aynı manifest ile çökme devamı serbest
            kabul.check_and_register_ledger(ledger_path, 'man-1', h1, 'cand1', 'both', 481000000, 485000000, 2)
            kabul.finalize_ledger(ledger_path, 'man-1', 'FAIL', {'r28': 1, 'r29': 1})

            # Aynı aday yeni tohum (reroll) -> yasak
            with self.assertRaisesRegex(ValueError, 'reroll'):
                kabul.check_and_register_ledger(ledger_path, 'man-1b', h1, 'cand1', 'both', 481000100, 485000100, 2)

            # İkinci farklı aday serbest -> FAIL
            kabul.check_and_register_ledger(ledger_path, 'man-2', h2, 'cand2', 'both', 482000000, 486000000, 2)
            kabul.finalize_ledger(ledger_path, 'man-2', 'FAIL', {'r28': 0, 'r29': 1})

            # Üçüncü aday -> azami 2 aşıldı
            with self.assertRaisesRegex(ValueError, 'azami'):
                kabul.check_and_register_ledger(ledger_path, 'man-3', h3, 'cand3', 'both', 483000000, 487000000, 2)

            # Aday 2'nin yerine geçen senaryoda PASS sonrası yeni aday kesin durdurulur
            ledger_pass = Path(tmp) / 'ledger_pass.json'
            kabul.check_and_register_ledger(ledger_pass, 'man-p1', h1, 'cand1', 'both', 481000000, 485000000, 2)
            kabul.finalize_ledger(ledger_pass, 'man-p1', 'PASS', {'r28': 0, 'r29': 0})
            with self.assertRaisesRegex(ValueError, 'PASS zaten sağlandı'):
                kabul.check_and_register_ledger(ledger_pass, 'man-p2', h2, 'cand2', 'both', 482000000, 486000000, 2)


if __name__ == '__main__':
    unittest.main()
