#!/usr/bin/env python3
"""Compare Wave 1 measurements from the packaged baseline and candidate."""
import argparse
from collections import Counter
import json
from pathlib import Path


def load(path):
    with path.open() as source:
        return json.load(source)


def key(case):
    viewport = 'x'.join(str(d) for d in case['viewport'])
    return '/'.join((case['faction'], viewport, case['language'], case['screen'], case['state']))


def measurements(directory, summary):
    result = {}
    for case in summary['cases']:
        path = directory / case['record']
        data = load(path)
        assert case['candidate'] == data['identity']['candidate']
        assert case['inputSha'] == data['identity']['inputSha']
        assert case['ok'] == data['ok']
        identifier = key(case)
        assert identifier not in result
        result[identifier] = case, data
    return result


def numbers(record):
    controls = {}
    for screen, dom in record['dom'].items():
        for target in dom['targets']:
            name = screen + '/' + target['selector']
            controls.setdefault(name, []).append(target['css'])
    return {name: [min(min(size) for size in sizes), max(min(size) for size in sizes)]
            for name, sizes in sorted(controls.items())}


def paired(base, candidate):
    previous, old_evidence = base
    current, new_evidence = candidate
    old_checks = {r['name']: r['ok'] for r in old_evidence['checks']}
    new_checks = {r['name']: r['ok'] for r in new_evidence['checks']}
    return {
        'before': previous['ok'], 'after': current['ok'],
        'oldRecord': previous['record'], 'newRecord': current['record'],
        'cleared': sorted(k for k, ok in old_checks.items() if not ok and new_checks.get(k) is True),
        'newFailures': sorted(k for k, ok in new_checks.items() if not ok and old_checks.get(k) is True),
        'remaining': sorted(k for k, ok in new_checks.items() if not ok and old_checks.get(k) is False),
        'unmeasuredInCandidate': sorted(k for k, ok in old_checks.items() if not ok and k not in new_checks),
        'unmeasuredInBaseline': sorted(k for k, ok in new_checks.items() if not ok and k not in old_checks),
        'touchPx': {'before': numbers(old_evidence), 'after': numbers(new_evidence)},
        'battleOutcomeExpected': {
            'before': next((c['ok'] for c in old_evidence['checks'] if c['name'] == 'battle/outcome'), None),
            'after': next((c['ok'] for c in new_evidence['checks'] if c['name'] == 'battle/outcome'), None),
        },
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('base_summary', type=Path)
    parser.add_argument('base_raw', type=Path)
    parser.add_argument('candidate_summary', type=Path)
    parser.add_argument('candidate_raw', type=Path)
    parser.add_argument('--allow-touch-watcher-change', action='store_true',
                        help='Permit the documented transport change in dalga1-akis.mjs')
    args = parser.parse_args()
    base, candidate = load(args.base_summary), load(args.candidate_summary)
    before = measurements(args.base_raw, base)
    after = measurements(args.candidate_raw, candidate)
    matches = {name: paired(before[name], after[name]) for name in sorted(before.keys() & after.keys())}
    a, b = base['metadata'], candidate['metadata']
    shared = {'dalga1-akis.mjs', 'dalga1-olcum.mjs', 'dalga1-fikstur.mjs',
              '../ilerleme.js', '../../../tools/kabul/ekran_checkpoint.mjs'}
    changed = sorted(f for f in shared if a['runner'][f] != b['runner'][f])
    assert not changed or (args.allow_touch_watcher_change and changed == ['dalga1-akis.mjs']), 'Measurement logic changed'
    assert all(a[field] == b[field] for field in ('entry', 'browser', 'playwright', 'mode', 'node'))
    assets = {path: sha for _, record in after.values()
              for path, sha in record['assetHashes'].items() if path.startswith('/img/p35/b3/')}
    report = {
        'baseline': a['candidate'],
        'candidate': b['candidate'],
        'publicationSha': b['publicationSha'],
        'paired': len(matches),
        'changedMeasurementInputs': {f: {'baseline': a['runner'][f], 'candidate': b['runner'][f]} for f in changed},
        'baselineOnly': sorted(before.keys() - after.keys()),
        'candidateOnly': sorted(after.keys() - before.keys()),
        'candidateAssetsLoaded': assets,
        'beforeFailureCounts': Counter(k for case, _ in before.values() for k in case['failed']),
        'afterFailureCounts': Counter(k for case, _ in after.values() for k in case['failed']),
        'cases': matches,
    }
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
