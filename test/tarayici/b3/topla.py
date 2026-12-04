#!/usr/bin/env python3
"""Verify and package the twelve Wave 1 Chromium context shards."""
import argparse
import gzip
import hashlib
import itertools
import json
from pathlib import Path
import tarfile


def digest(path):
    with path.open('rb') as source:
        return hashlib.file_digest(source, 'sha256').hexdigest()


def add(archive, source, name):
    def normalize(info):
        info.uid = info.gid = info.mtime = 0
        info.uname = info.gname = ''
        return info
    archive.add(source, arcname=name, filter=normalize)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('runs', type=Path)
    parser.add_argument('out', type=Path)
    parser.add_argument('--partial', action='store_true', help='Package only completed context shards')
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    runs = args.runs.resolve()
    out = args.out.resolve()
    assert not out.is_relative_to(runs), 'Choose a separate publication directory'
    expected_states = {'bag', 'anvil', 'win', 'loss', 'win-continue', 'bag-notice', 'rollback-query', 'rollback-storage'}
    all_cases, metadata, deltas = [], None, []
    scopes = itertools.product(('sancak', 'ocak'), ('880x406', '667x375', '412x915'), ('tr', 'en'))
    written, missing = [], []
    for faction, viewport, language in scopes:
        tag = f'{faction}-{viewport}-{language}'
        folder = runs / tag
        if args.partial and not (runs / f'{tag}.exit').is_file():
            missing.append(tag)
            continue
        summary = json.loads((folder / 'summary.json').read_bytes())
        if metadata is None:
            metadata = summary['metadata']
        assert summary['metadata'] == metadata, f'Different runner or candidate: {tag}'
        assert len(summary['cases']) == len(expected_states)
        assert {r['state'] for r in summary['cases']} == expected_states
        checks = [line.split('  ', 1) for line in (folder / 'SHA256SUMS').read_text().splitlines()]
        by_path = dict((name, hash_value) for hash_value, name in checks)
        assert len(checks) == len(by_path)
        for name, hash_value in by_path.items():
            file = (folder / name).resolve()
            assert file.is_relative_to(folder)
            assert digest(file) == hash_value, name
        records = [json.loads(p.read_text()) for p in (folder / 'checkpoints').glob('*.json')]
        for case in summary['cases']:
            checkpoint, = (r for r in records if r['id']['inputSha'] == case['inputSha'])
            assert case['record'] in checkpoint['artifacts']
            assert all(by_path[name] == expected for name, expected in checkpoint['artifacts'].items())
            assert case['faction'] == faction and case['language'] == language
            assert 'x'.join(str(n) for n in case['viewport']) == viewport
            measured = json.loads((folder / case['record']).read_bytes())
            assert measured['identity'] == checkpoint['id'] and measured['ok'] == case['ok']
            assert case['failed'] == [r['name'] for r in measured['checks'] if not r['ok']]
        archive_path = out / (tag + '.tar.gz')
        with (archive_path.open('wb') as target,
              gzip.GzipFile(filename='', fileobj=target, mode='wb', compresslevel=5, mtime=0) as stream,
              tarfile.open(fileobj=stream, mode='w|') as archive):
            for name in sorted([*by_path, 'SHA256SUMS']):
                add(archive, folder / name, f'{tag}/{name}')
            for suffix in ('stdout', 'stderr', 'exit'):
                file = runs / f'{tag}.{suffix}'
                add(archive, file, file.name)
        written.append(archive_path)
        all_cases.extend({**case, 'record': tag + '/' + case['record']} for case in summary['cases'])
        if 'delta' in summary:
            deltas.append(summary['delta'])
    if deltas:
        assert len(deltas) == 12 - len(missing)
        assert len({(d['baseline'], d['sameRunner']) for d in deltas}) == 1
    assert all_cases, 'No completed context shards'
    result = {
        'metadata': metadata, 'mainContexts': 12, 'mainMeasurements': 36, 'selected': len(all_cases),
        'passed': sum(r['ok'] for r in all_cases), 'missingContexts': missing, 'cases': all_cases,
    }
    if deltas:
        result['delta'] = {**deltas[0], 'cases': [case for d in deltas for case in d['cases']]}
    summary = out / 'summary.json'
    summary.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
    written.append(summary)
    (out / 'SHA256SUMS').write_text(''.join(f'{digest(p)}  {p.name}\n' for p in sorted(written)))


if __name__ == '__main__':
    main()
