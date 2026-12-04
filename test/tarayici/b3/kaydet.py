#!/usr/bin/env python3
"""Save verified B3 case checkpoints without changing or starting any test."""
import argparse
import gzip
import hashlib
from itertools import product
import json
from pathlib import Path
import tarfile


def sha(file):
    with file.open('rb') as source:
        return hashlib.file_digest(source, 'sha256').hexdigest()


def tar_info(info):
    info.uid = info.gid = info.mtime = 0
    info.uname = info.gname = ''
    return info


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('raw', type=Path)
    parser.add_argument('publication', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    raw, output = args.raw.resolve(), args.output.resolve()
    assert not output.is_relative_to(raw)
    output.mkdir(parents=True, exist_ok=True)
    source = (args.publication / 'SOURCE_SHA').read_text().strip()
    publication = sha(args.publication / 'PUBLICATION.sha256')
    scopes = ('bag', 'anvil', 'win', 'loss', 'win-continue', 'bag-notice', 'rollback-query', 'rollback-storage')
    contexts = {f'{faction}-{size}-{lang}': set() for faction, size, lang in
                product(('sancak', 'ocak'), ('880x406', '667x375', '412x915'), ('tr', 'en'))}
    files = set()
    passed = 0
    for checkpoint in sorted(raw.glob('*/checkpoints/*.json')):
        proof = json.loads(checkpoint.read_text())
        origin = checkpoint.parent.parent
        assert proof['id']['candidate'] == source
        state = proof['id']['state']
        assert state in scopes and state not in contexts[origin.name]
        contexts[origin.name].add(state)
        for name, expected in proof['artifacts'].items():
            path = (origin / name).resolve()
            assert path.is_relative_to(origin) and sha(path) == expected
            files.add(path)
        record, = (origin / name for name in proof['artifacts'] if name.endswith('/measurement.json'))
        evidence = json.loads(record.read_text())
        assert evidence['identity'] == proof['id'] and evidence['metadata']['publicationSha'] == publication
        passed += evidence['ok']
        files.add(checkpoint)
    measured = sum(map(len, contexts.values()))
    report = {'candidate': source, 'publicationManifestSha256': publication, 'measured': measured, 'passed': passed,
              'completedContexts': [tag for tag, done in contexts.items() if len(done) == len(scopes)],
              'missingStates': {tag: [scope for scope in scopes if scope not in done]
                                for tag, done in contexts.items() if len(done) < len(scopes)}}
    summary = output / 'durum.json'
    summary.write_text(json.dumps(report, indent=2, ensure_ascii=False) + '\n')
    archive = output / 'ham-checkpoint.tar.gz'
    with (archive.open('wb') as output_file,
          gzip.GzipFile(filename='', fileobj=output_file, mode='wb', compresslevel=4, mtime=0) as stream,
          tarfile.open(fileobj=stream, mode='w|') as bundle):
        for path in sorted(files):
            bundle.add(path, arcname=str(path.relative_to(raw)), filter=tar_info)
    (output / 'SHA256SUMS').write_text(''.join(f'{sha(p)}  {p.name}\n' for p in (summary, archive)))
    print(f'{measured}/{len(contexts) * len(scopes)}, passed={passed}')


if __name__ == '__main__':
    main()
