#!/usr/bin/env python3
"""Verify preserved NI-2(a) battle and item evidence independently of JS seeding."""
import argparse
from collections import Counter
import hashlib
import itertools
import json
from pathlib import Path

from kabul import AFFIX_SCHEME, validate


def affix_seed(level, sample, slot):
    for attempt in itertools.count():
        raw = json.dumps([AFFIX_SCHEME, level, sample, slot, attempt], separators=(',', ':'))
        word = int.from_bytes(hashlib.sha256(raw.encode()).digest()[:4], 'big')
        if word < 4294967294:
            return word % 2147483647


def verify_fixtures(data, allowed_samples):
    samples = set()
    identities = set()
    seeds = set()
    paired = {}
    counts = Counter()
    for row in data['affixFixtures']:
        level, sample, path, profile, stratum, faction = (
            row[key] for key in ('level', 'sample', 'path', 'profile', 'stratum', 'faction')
        )
        identity = (level, sample, path, profile, stratum, faction)
        assert identity not in identities and sample in allowed_samples
        identities.add(identity)
        slots = {item['slot'] for item in row['items']}
        assert len(slots) == len(row['items']) and slots
        for item in row['items']:
            stats = item['subs']
            counts[len(stats)] += 1
            assert len(stats) == (0 if stratum == 'standard4' else 2)
            assert len({stat['k'] for stat in stats}) == len(stats)
            if not stats:
                assert 'x' not in item
                continue
            x = affix_seed(level, sample, item['slot'])
            assert item['x'] == x
            samples.add(sample)
            seeds.add(x)
            key = (level, sample, item['slot'], item['b'], item['g'], item['p'])
            assert paired.setdefault(key, stats) == stats
    assert samples == allowed_samples and len(seeds) > len(samples)
    return {'fixtures': len(identities), 'standard_items': counts[0],
            'rare_items': counts[2], 'distinct_affix_seeds': len(seeds)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory', type=Path)
    args = parser.parse_args()

    def read(name):
        return json.loads((args.directory / name).read_bytes())

    r28 = read('r28.json')
    r29 = read('r29.json')
    assert (args.directory/'r28.json').read_bytes() == (args.directory/'r28-repeat.json').read_bytes()
    r28_count = validate(r28, 'r28', 55, 981300001, 8, 10)
    r29_count = validate(r29, 'r29', 55, 983300001, 8, 10)
    r28_evidence = verify_fixtures(r28, set(range(981300001, 981300017)))
    selection = 983300001 + 5500000
    measurement = selection + 50000000
    r29_evidence = verify_fixtures(r29, set(range(selection, selection + 20))
                                   | set(range(measurement, measurement + 16)))
    fixed = read('fixtures.json')
    assert fixed['plans'] == 2592 and fixed['fixtures'] == 5184 and fixed['checks'] == 112023
    assert fixed['affixScheme'] == AFFIX_SCHEME
    print(json.dumps({
        'r28_measured': r28_count, 'r29_measured': r29_count,
        'r29_selection': len(r29['turnuvalar']['55']['matches']),
        'r28_byte_identical_replay': True, 'r28_affix_evidence': r28_evidence,
        'r29_affix_evidence': r29_evidence, 'all_levels_fixture_validation': fixed,
    }, indent=2))


if __name__ == '__main__':
    main()
