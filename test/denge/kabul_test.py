import itertools
from pathlib import Path
import shutil
import tempfile
import threading
import unittest

from kabul import AFFIX_SCHEME, ROLES, STRATA, supervise, validate


class WatchdogTest(unittest.TestCase):
    def run_js(self, script, stall):
        with tempfile.TemporaryDirectory() as tmp:
            raw, log = Path(tmp) / 'raw.json', Path(tmp) / 'watch.log'
            code = supervise(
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


class CoverageTest(unittest.TestCase):
    def setUp(self):
        self.rows = [
            {'L': 12, 'a': a, 'b': b, 'stratum': stratum, 'n': 0, 'swap': swap,
             'fs': folk, 'turns': 45, 'first': 'A', 'actual': 'D'}
            for (a, b), stratum, swap, folk in itertools.product(
                itertools.combinations(ROLES, 2), STRATA, (False, True), (False, True),
            )
        ]
        self.raw = {'engine': 91, 'affixScheme': AFFIX_SCHEME, 'off': 982000000, 'N': 1, 'actual': 224, 'rows': self.rows,
                    'fixtureSeeds': 2, 'reuseAcrossSeeds': 0}

    def test_complete_grid(self):
        self.assertEqual(validate(self.raw, 'r28', 12, 982000000, 1, 1), 224)

    def test_duplicate_cannot_replace_missing_result(self):
        self.rows[-1] = self.rows[0]
        with self.assertRaisesRegex(ValueError, 'Yinelenen'):
            validate(self.raw, 'r28', 12, 982000000, 1, 1)

    def test_reused_seed(self):
        self.raw['reuseAcrossSeeds'] = 1
        with self.assertRaises(ValueError):
            validate(self.raw, 'r28', 12, 982000000, 1, 1)

    def test_obsolete_affix_scheme(self):
        del self.raw['affixScheme']
        with self.assertRaisesRegex(ValueError, 'Koşu kimliği'):
            validate(self.raw, 'r28', 12, 982000000, 1, 1)

    def test_turn_cap(self):
        self.rows[0]['turns'] = 46
        with self.assertRaisesRegex(ValueError, 'Geçersiz'):
            validate(self.raw, 'r28', 12, 982000000, 1, 1)


if __name__ == '__main__':
    unittest.main()
