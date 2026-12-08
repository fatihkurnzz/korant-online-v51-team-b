#!/usr/bin/env python3
"""REV04 K1/K2 verifier boundaries and fail-closed tests (no game simulation)."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

import b2_rev04_olcut as policy
import b2_koz_ozet as summary
import b2_h1_gates as gates

U = gates.UNITS
PATHS = gates.PATHS


def gear_rows(mults=None):
    mults = mults or {30:115,50:115,65:108}
    for L,mult in mults.items():
        for role in PATHS:
            for gear, units in (('standard4', 80000), ('rare5',100000), ('rare7',mult*1000)):
                for k in range(2):
                    yield {'L':L,'path':role,'gear':gear,'k':k,'payUnits':units,'pay':units/1024,'cohort':0}


def equal_rows():
    for L in (30,50,65):
        for stratum in ('standard4','rare7'):
            for role in PATHS:
                for tier in range(4):
                    for faction in ('sancak','ocak'):
                        for k in range(8):
                            yield {'level':L,'stratum':stratum,'path':role,'tier':tier,'faction':faction,'k':k,
                                   'valid':True,'payUnits':100000,'cost':{'a':100*L+0.5,'s':10,'dust':5.25}}


class TestRev04Koz(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)

    def write(self,rows,name='data.jsonl'):
        f=self.root/name
        f.write_text(''.join(json.dumps(r)+'\n' for r in rows))
        return f

    def test_approved_policy(self):
        self.assertEqual(policy.load_policy()['revision'],'REV04/KS1')

    def test_missing_policy(self):
        with patch.object(policy,'POLICY',self.root/'missing.json'):
            with self.assertRaises(FileNotFoundError): summary.gear(gear_rows(),1,8)
            with self.assertRaises(FileNotFoundError): gates.exact_role_budget(self.write(equal_rows()))

    def test_corrupt_or_modified_policy(self):
        f=self.root/'policy.json'
        with patch.object(policy,'POLICY',f):
            for raw in ('{', '{}',policy.POLICY_SHA256):
                f.write_text(raw)
                with self.assertRaises(ValueError): policy.load_policy()
            d=json.loads(Path(__file__).resolve().parents[1].joinpath('denge/KS1_KABUL_TANIMI.json').read_text())
            d['economy']['gear_ratio_ci95_inclusive']['65'][0]=1.01
            f.write_text(json.dumps(d))
            with self.assertRaises(ValueError): policy.load_policy()

    def test_ci_bounds(self):
        for band in ((1.15,1.30),(1.08,1.30)):
            lo,hi=band
            self.assertEqual(policy.ci_verdict([lo,hi],band),'PASS')
            self.assertEqual(policy.ci_verdict([lo-0.000001,hi],band),'FAIL')
            self.assertEqual(policy.ci_verdict([lo,hi+0.000001],band),'FAIL')
            self.assertEqual(policy.ci_verdict([lo-0.01,lo+0.01],band),'FAIL')

    def test_invalid_ci(self):
        for ci in (None,[],[1.1],[1.2,1.1],[float('nan'),1.2],[1.1,float('inf')],[True,1.2],['1.1',1.2]):
            self.assertEqual(policy.ci_verdict(ci,(1.08,1.30)),'BLOCKED')

    def test_gear_lower_boundaries(self):
        r=gates.equipment(self.write(gear_rows()))
        self.assertTrue(r['gear_pass']); self.assertEqual(r['gear_status'],'PASS')
        self.assertTrue(r['role_pass'])
        self.assertEqual(r['rare7_over_rare5'][65]['ratio_ci95'],[1.08,1.08])

    def test_gear_upper_boundary(self):
        r=gates.equipment(self.write(gear_rows({30:130,50:130,65:130})))
        self.assertTrue(r['gear_pass'])

    def test_gear_below_each_level(self):
        for L in (30,50,65):
            mults={30:115,50:115,65:108};mults[L]-=1
            r=summary.gear(gear_rows(mults),1,16)
            self.assertEqual(r[L]['status'],'FAIL')
            self.assertTrue(all(v['status']=='PASS' for k,v in r.items() if k!=L))

    def test_gear_above_upper(self):
        r=summary.gear(gear_rows({30:131,50:131,65:131}),1,16)
        self.assertEqual({v['status'] for v in r.values()},{'FAIL'})

    def test_gear_zero_denominator(self):
        rows=list(gear_rows())
        for row in rows:
            if row['L']==65 and row['gear']=='rare5': row.update(pay=0,payUnits=0)
        r=gates.equipment(self.write(rows))
        self.assertFalse(r['gear_pass']);self.assertEqual(r['gear_status'],'BLOCKED')
        self.assertGreater(r['rare7_over_rare5'][65]['zero_denominator_draws'],0)

    def test_gear_incomplete_grid(self):
        rows=list(gear_rows()); rows.pop()
        with self.assertRaises(ValueError): gates.equipment(self.write(rows))

    def test_gear_wrong_level(self):
        rows=list(gear_rows());rows[0]['L']=64
        with self.assertRaises(ValueError): gates.equipment(self.write(rows))

    def test_gear_missing_level(self):
        with self.assertRaises(AssertionError): gates.equipment(self.write(gear_rows({30:120,50:120})))

    def test_gear_wrong_role(self):
        rows=list(gear_rows());rows[0]['path']='fake'
        with self.assertRaises(ValueError): gates.equipment(self.write(rows))

    def test_gear_duplicate(self):
        rows=list(gear_rows());rows.append(rows[0])
        with self.assertRaises(ValueError): gates.equipment(self.write(rows))

    def test_gear_bad_pay(self):
        for invalid in (float('nan'),float('inf'),-1,True,'1'):
            rows=list(gear_rows());rows[0]['pay']=invalid
            with self.assertRaises(ValueError): gates.equipment(self.write(rows))
            with self.assertRaises(ValueError): summary.gear(rows,1,8)

    def test_gear_bad_integer_units(self):
        for invalid in (float('nan'),float('inf'),-1,True,80000.0,2**53):
            rows=list(gear_rows());rows[0]['payUnits']=invalid
            with self.assertRaises(ValueError): gates.equipment(self.write(rows))

    def test_exact_equal_subgroup_boundary(self):
        rows=list(equal_rows())
        for r in rows:
            if r['level']==65 and r['stratum']=='rare7' and r['path']=='alaz':r['payUnits']=153000
        r=gates.exact_role_budget(self.write(rows));self.assertTrue(r['role_pass'])
        self.assertEqual(r['role_ratio_by_level_stratum']['65/rare7'],1.53)
        for row in rows:
            if row['level']==65 and row['stratum']=='rare7' and row['path']=='alaz':row['payUnits']+=1
        self.assertFalse(gates.exact_role_budget(self.write(rows))['role_pass'])

    def test_exact_equal_global_boundary(self):
        rows=list(equal_rows())
        for r in rows:
            if r['path']=='alaz':r['payUnits']=150000
        self.assertTrue(gates.exact_role_budget(self.write(rows))['role_pass'])
        for r in rows:
            if r['path']=='alaz':r['payUnits']+=1
        q=gates.exact_role_budget(self.write(rows));self.assertFalse(q['role_pass'])
        self.assertGreater(q['role_ratio'],1.5)
        self.assertTrue(all(v<=1.53 for v in q['role_ratio_by_level_stratum'].values()))

    def test_exact_equal_zero_denominator(self):
        rows=list(equal_rows())
        for r in rows:
            if r['path']=='alaz':r['payUnits']=0
        q=gates.exact_role_budget(self.write(rows));self.assertFalse(q['role_pass']);self.assertEqual(q['role_status'],'BLOCKED')

    def test_exact_equal_invalid_row(self):
        for key,value in (('payUnits',-1),('payUnits',float('nan')),('payUnits',True),('payUnits',float('inf')),('valid',False),('valid',1),('k',8),('level',64)):
            rows=list(equal_rows());rows[0][key]=value
            with self.assertRaises(AssertionError): gates.exact_role_budget(self.write(rows))

    def test_exact_equal_wrong_budget(self):
        rows=list(equal_rows());rows[0]['cost']['a']+=1
        with self.assertRaises(AssertionError):gates.exact_role_budget(self.write(rows))
        rows=list(equal_rows());rows[0]['cost']['a']=float('nan')
        with self.assertRaises(AssertionError):gates.exact_role_budget(self.write(rows))

    def test_exact_equal_missing_duplicate(self):
        rows=list(equal_rows());rows.pop()
        with self.assertRaises(AssertionError):gates.exact_role_budget(self.write(rows))
        rows=list(equal_rows());rows.append(rows[0])
        with self.assertRaises(AssertionError):gates.exact_role_budget(self.write(rows))

    def test_optimized_python_guard(self):
        rows=list(equal_rows());rows[0]['valid']=False
        r=subprocess.run([sys.executable,'-O',str(Path(gates.__file__)),'--equal',str(self.write(rows))],capture_output=True,text=True)
        self.assertNotEqual(r.returncode,0)

    def test_cli_gear_equal(self):
        r=subprocess.check_output([sys.executable,str(Path(gates.__file__)),'--gear',str(self.write(gear_rows(),'g.jsonl')),'--equal',str(self.write(equal_rows(),'e.jsonl'))],text=True)
        q=json.loads(r);self.assertTrue(q['gear']['gear_pass']);self.assertTrue(q['equal_budget']['role_pass'])
        self.assertEqual(q['gear']['policy_sha256'],policy.POLICY_SHA256)

    def test_original_h1_and_xp_cli(self):
        # Synthetic 16x64 blocks, 18 snapshots, eight diagnostic fights per
        # snapshot; this is the existing developer gate, NOT official N64.
        economy=self.root/'economy';raids=self.root/'raids'
        economy.mkdir();raids.mkdir()
        jobs=[[p,t,side,100+i] for i in range(16) for p in PATHS for t in range(4) for side in range(2)]
        em=economy/'manifest.json';em.write_text(json.dumps({'jobs':jobs}))
        (raids/'manifest.json').write_text(json.dumps({'economy_manifest_sha256':gates.sha(em),'battles_per_snapshot':8}))
        for p,t,side,seed in jobs:
            label=f'{seed}-{p}-{t}-{side}';folder=raids/label;folder.mkdir()
            raw=folder/'raw.jsonl'
            raw.write_text(''.join(json.dumps({'day':d,'dosya':f'snap_{label}.jsonl','path':p,'tier':t,
                   'savas':[{'pay':6 if d<=10 else 5,'payUnits':(6 if d<=10 else 5)*1024,'eski':0}]*8})+'\n' for d in range(1,19)))
            (folder/'proof.json').write_text(json.dumps({'raw_sha256':gates.sha(raw)}))
        xp={'failures':0,'groups':[{'tier':t,'reached':16*16,'days_mean':float(target)} for t,target in enumerate(gates.TARGETS)]}
        (economy/'summary.json').write_text(json.dumps(xp))
        cmd=[sys.executable,str(Path(gates.__file__)),'--raids',str(raids),'--economy',str(economy),'--samples','16']
        q=json.loads(subprocess.check_output(cmd,text=True));self.assertEqual(q['personal']['n_trajectories'],1024)
        self.assertTrue(q['personal']['gate1']);self.assertTrue(q['xp']['pass'])
        xp['groups'][0]['days_mean']=42
        (economy/'summary.json').write_text(json.dumps(xp))
        self.assertFalse(json.loads(subprocess.check_output(cmd,text=True))['xp']['pass'])

    def test_original_h1_t_values(self):
        self.assertAlmostEqual(gates.t_crit(15),2.131449545559323,delta=1e-12)
        self.assertAlmostEqual(gates.t_crit(7),2.3646242515927844,delta=1e-12)
        self.assertTrue(gates.in_band([.285,.315],.285,.315))
        self.assertFalse(gates.in_band([.284999,.315],.285,.315))

    def test_original_trajectory_diagnostic(self):
        rows=[{'dosya':'a','day':1,'savas':[{'eski':1,'pay':1000}]}]
        r=summary.trajectories(rows,1,16)
        self.assertEqual(r['status'],'kalibrasyon_aralik_icinde')
        self.assertEqual(r['ratio'],1)


if __name__=='__main__':unittest.main(verbosity=2)
