#!/usr/bin/env python3
"""Package one H1 developer block with verified economy and raid checkpoints."""
import argparse
import io
import json
from pathlib import Path
import tarfile

from b2_ekonomi import sha


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('economy',type=Path)
    p.add_argument('raid',type=Path)
    p.add_argument('seed',type=int)
    p.add_argument('out',type=Path)
    a=p.parse_args()
    manifest=a.economy/'manifest.json'
    raid_manifest=a.raid/'manifest.json'
    old_hash=sha(manifest)
    audit=json.loads(raid_manifest.read_bytes())
    assert audit['economy_manifest_sha256']==old_hash
    jobs=json.loads(manifest.read_bytes())['jobs']
    labels=[f'{seed}-{path}-{tier}-{side}' for path,tier,side,seed in jobs if seed==a.seed]
    assert len(labels)==len(set(labels))==64
    payload={'ekonomi/manifest.json':manifest,'baskin/manifest.json':raid_manifest}
    for label in labels:
        econ=a.economy/(label+'.json')
        economy_proof=json.loads(econ.read_bytes())
        assert economy_proof['manifest']==old_hash
        payload[f'ekonomi/{label}.json']=econ
        for file,digest in economy_proof['files'].items():
            source=a.economy/file
            assert sha(source)==digest
            payload[f'ekonomi/{file}']=source
        folder=a.raid/label
        check=folder/'proof.json'
        raid_proof=json.loads(check.read_bytes())
        assert raid_proof['exit']==0
        payload[f'baskin/{label}/proof.json']=check
        for file,key in (('raw.jsonl','raw_sha256'),('stderr.txt','stderr_sha256')):
            assert sha(folder/file)==raid_proof[key]
            payload[f'baskin/{label}/{file}']=folder/file
    checks=''.join(f'{sha(path)}  {name}\n' for name,path in sorted(payload.items())).encode()
    temporary=a.out.with_suffix('.tmp')
    with tarfile.open(temporary,'w:gz',compresslevel=5) as t:
        for name,path in sorted(payload.items()):
            t.add(path,arcname=name)
        info=tarfile.TarInfo(f'MANIFEST-{a.seed}.sha256')
        info.size=len(checks)
        t.addfile(info,io.BytesIO(checks))
    temporary.replace(a.out)


if __name__=='__main__':
    main()
