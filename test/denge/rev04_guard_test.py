import copy, hashlib, json, tempfile, unittest, subprocess, sys
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch
import kabul, r28_ozet

class Guards(unittest.TestCase):
    def test_out_of_range_seed_index_cannot_replace_missing(self):
        spec=copy.deepcopy(json.loads(kabul.KS1.read_text()))
        spec['scope']['levels']=[12]
        spec['scope']['measurement_seed_pairs']=1
        spec['pair']['min_primary_count']=56
        spec['specialist']['min_primary_count']=8
        import itertools
        rows=[]
        for a,b in itertools.combinations(kabul.ROLES,2):
            for st in kabul.STRATA:
                for swap,fs in itertools.product((False,True),repeat=2):
                    rows.append(dict(L=12,a=a,b=b,stratum=st,n=0,swap=swap,fs=fs,actual='a' if swap else 'b',first='A',turns=10))
        self.assertFalse(r28_ozet.evaluate_ks1(rows,spec)['blocked_reasons'])
        rows[0]['n']=1
        r=r28_ozet.evaluate_ks1(rows,spec)
        self.assertEqual(r['status'],'BLOCKED')
        self.assertEqual(r['gecersiz_veya_yinelenen'],1)
    def test_developer_range_derived_boundary(self):
        self.assertTrue(kabul.developer_ranges_ok(300000000,843499600,200,40))
        self.assertFalse(kabul.developer_ranges_ok(300000000,843499601,200,40))
        self.assertFalse(kabul.developer_ranges_ok(899999601,500000000,200,40))
        self.assertFalse(kabul.developer_ranges_ok(299999999,500000000,200,40))
    def test_incomplete_protocol_cannot_pass(self):
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp); raw=p/'raw.json';raw.write_text('{"rows":[]}')
            opts=SimpleNamespace(output=p,pilot=None,protocol='both')
            with patch.object(r28_ozet,'evaluate_ks1',return_value={'status':'PASS','ihlal_sayisi':0,'seviyeler':{}}):
                self.assertEqual(kabul.summarize({('r28',12):raw},opts),2)
            self.assertEqual(json.loads((p/'sonuc.json').read_text())['durum'],'BLOCKED')
    def test_interrupted_same_manifest_resume_only(self):
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp)/'ledger.json'; h=hashlib.sha256(b'candidate').hexdigest()
            args=(p,'m1',h,'c1','both',480000000,485000000,2)
            kabul.check_and_register_ledger(*args)
            kabul.finalize_ledger(p,'m1','BLOCKED',resumable=True)
            with self.assertRaises(ValueError):kabul.check_and_register_ledger(p,'m2',h,'c1','both',480000001,485000000,2)
            kabul.check_and_register_ledger(*args)
            kabul.finalize_ledger(p,'m1','FAIL')
            with self.assertRaises(ValueError):kabul.check_and_register_ledger(*args)
    def test_explicit_seeds_and_full_ledger_required(self):
        with tempfile.TemporaryDirectory() as tmp:
            cmd=[sys.executable,str(Path(kabul.__file__)),tmp]
            a=subprocess.run(cmd+['--dev-open-seeds'],capture_output=True,text=True)
            self.assertEqual(a.returncode,2);self.assertIn('--r28-seed',a.stderr)
            a=subprocess.run(cmd+['--dev-open-seeds','--r28-seed','480000000','--r29-seed','485000000'],capture_output=True,text=True)
            self.assertEqual(a.returncode,2);self.assertIn('--ledger',a.stderr)
if __name__=='__main__': unittest.main(verbosity=2)
