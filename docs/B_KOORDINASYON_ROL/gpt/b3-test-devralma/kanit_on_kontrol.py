#!/usr/bin/env python3
"""B3 raw evidence preflight. Never issues an independent acceptance verdict."""
import argparse, hashlib, json, re, tempfile
from pathlib import Path

HEX = re.compile(r'^[0-9a-f]{64}$')
def digest(path): return hashlib.sha256(path.read_bytes()).hexdigest()
def fail(reason): raise ValueError(reason)
def read(path): return json.loads(path.read_text(encoding='utf-8'))

def inspect(directory, candidate, publication, source_tree=None, allow_pilot=False):
    cp = read(directory / 'checkpoint.json')
    files = cp.get('files', {})
    if not isinstance(files, dict) or not {'measurement.json','screen.png'} <= files.keys():
        fail('missing mandatory evidence')
    for name, expected in files.items():
        rel = Path(name)
        file = directory / rel
        if rel.is_absolute() or '..' in rel.parts or not file.resolve().is_relative_to(directory.resolve()):
            fail('path escape: '+name)
        if not isinstance(expected,str) or not HEX.fullmatch(expected) or not file.is_file() or digest(file)!=expected:
            fail('missing or corrupt file: '+name)
    actual = {p.relative_to(directory).as_posix() for p in directory.rglob('*') if p.is_file()}
    if actual != set(files) | {'checkpoint.json'}: fail('unlisted files')
    run = read(directory / 'measurement.json'); inp = run.get('input', {})
    key = cp.get('inputSha','')
    if not isinstance(key,str) or not HEX.fullmatch(key) or run.get('inputSha')!=key: fail('input identity mismatch')
    if inp.get('candidate')!=candidate or inp.get('publication')!=publication: fail('stale candidate/publication')
    if source_tree and inp.get('sourceTree')!=source_tree: fail('source tree mismatch')
    if cp.get('mode')!=inp.get('mode') or cp.get('status')!=run.get('status'): fail('checkpoint metadata mismatch')
    mode=inp.get('mode'); status=run.get('status')
    if mode not in ('PILOT','ADAY_OLCUMU'): fail('unknown mode')
    if mode=='PILOT' and not allow_pilot: fail('pilot cannot qualify as candidate evidence')
    if status not in ('CAPTURED','REVIEW','INCOMPLETE'): fail('unknown status')
    cell=inp.get('cell', {}); cellkey= (cell.get('history') or {}).get('yerel_fis_id') or '/'.join(str(cell.get(k,'')) for k in ('id','faction','size','language','state'))
    checks=run.get('checks',{}); issues=[k for k,v in checks.items() if (v is not False if k=='languageNeedsReview' else v is not True)]
    if not checks: issues.append('no checks')
    if run.get('exception'): issues.append('exception')
    if run.get('errors'): issues.append('browser errors')
    if run.get('av',{}).get('error'): issues.append('A/V capture error')
    if status!='CAPTURED': issues.append('status:'+status)
    if mode=='PILOT': issues.append('pilot only')
    return {'key':cellkey,'inputSha':key,'mode':mode,'status':status,'issues':issues,'verifiedFiles':len(files),'decision':'BEKLIYOR'}

def scan(root,candidate,publication,source_tree=None,allow_pilot=False):
    good=[]; rejected=[]
    for cp in sorted(root.rglob('checkpoint.json')):
        try: good.append({'directory':str(cp.parent),**inspect(cp.parent,candidate,publication,source_tree,allow_pilot)})
        except (ValueError,TypeError,OSError,KeyError) as e: rejected.append({'directory':str(cp.parent),'reason':str(e)})
    by_key={}
    for row in good: by_key.setdefault(row['key'],[]).append(row['inputSha'])
    return {'candidate':candidate,'publication':publication,'verified':good,'rejected':rejected,'distinctContexts':len(by_key),'multipleAttempts':{k:v for k,v in by_key.items() if len(v)>1},'independentAccepted':0}

def self_test():
    with tempfile.TemporaryDirectory() as t:
        d=Path(t); a='a'*40; b='b'*64; key='c'*64
        def setup(mode='ADAY_OLCUMU', status='CAPTURED', candidate=a, publication=b):
            (d/'screen.png').write_bytes(b'test-only')
            run={'input':{'candidate':candidate,'publication':publication,'mode':mode,'cell':{'id':'P35-009','faction':'sancak','size':'667x375','language':'en','state':'base'}},'inputSha':key,'status':status,'checks':{'hitArea44':True,'languageNeedsReview':False}}
            (d/'measurement.json').write_text(json.dumps(run))
            cp={'inputSha':key,'mode':mode,'status':status,'files':{n:digest(d/n) for n in ('screen.png','measurement.json')}}
            (d/'checkpoint.json').write_text(json.dumps(cp))
        def rejects(fn):
            try: fn()
            except ValueError: return
            raise AssertionError('should reject')
        setup(); assert inspect(d,a,b)['decision']=='BEKLIYOR'
        (d/'screen.png').write_bytes(b'tampered'); rejects(lambda:inspect(d,a,b))
        setup(candidate='d'*40); rejects(lambda:inspect(d,a,b))
        setup(publication='d'*64); rejects(lambda:inspect(d,a,b))
        setup(mode='PILOT'); rejects(lambda:inspect(d,a,b)); assert 'pilot only' in inspect(d,a,b,allow_pilot=True)['issues']
        setup(status='REVIEW'); assert 'status:REVIEW' in inspect(d,a,b)['issues']
        setup(); (d/'extra').write_text('x'); rejects(lambda:inspect(d,a,b)); (d/'extra').unlink()
        setup(); cp=read(d/'checkpoint.json'); cp['files']['../escape']='a'*64; (d/'checkpoint.json').write_text(json.dumps(cp)); rejects(lambda:inspect(d,a,b))
        setup(); assert scan(d,a,b)['distinctContexts']==1
    print('SELF_TEST PASS: valid, tamper, stale SHA, stale publication, pilot exclusion, review retention, extra file, path escape, recursive scan')

if __name__=='__main__':
    ap=argparse.ArgumentParser(); ap.add_argument('--self-test',action='store_true'); ap.add_argument('--raw',type=Path); ap.add_argument('--candidate'); ap.add_argument('--publication'); ap.add_argument('--source-tree'); ap.add_argument('--allow-pilot',action='store_true'); ap.add_argument('--out',type=Path)
    o=ap.parse_args()
    if o.self_test: self_test()
    else:
        if not (o.raw and o.raw.is_dir() and o.candidate and re.fullmatch('[0-9a-f]{40}',o.candidate) and o.publication and HEX.fullmatch(o.publication)): ap.error('raw directory, full candidate SHA and publication SHA256 required')
        result=scan(o.raw,o.candidate,o.publication,o.source_tree,o.allow_pilot)
        data=json.dumps(result,ensure_ascii=False,indent=2)+'\n'
        if o.out: o.out.write_text(data,encoding='utf-8')
        else: print(data,end='')
        raise SystemExit(1 if result['rejected'] or not result['verified'] else 0)
