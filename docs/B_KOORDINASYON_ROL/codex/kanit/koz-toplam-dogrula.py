#!/usr/bin/env python3
"""Verify the independent developer Köz expansion and its checkpoint chain."""
import argparse
from datetime import datetime, timedelta, timezone
from hashlib import file_digest
import json
from pathlib import Path

HOUR_MS = 3600 * 1000


def read(path):
    return json.loads(path.read_bytes())


def rows(path):
    return [json.loads(line) for line in path.read_bytes().splitlines()]


def sha(path):
    with path.open('rb') as file:
        return file_digest(file, 'sha256').hexdigest()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('economy', type=Path)
    parser.add_argument('raid', type=Path)
    parser.add_argument('--partial', action='store_true')
    args = parser.parse_args()
    econ_path = args.economy/'manifest.json'
    manifest = read(args.raid/'manifest.json')
    assert manifest['economy_manifest_sha256'] == sha(econ_path)
    labels = [f'{seed}-{path}-{tier}-{side}' for path, tier, side, seed in read(econ_path)['jobs']]
    assert manifest['trajectory_labels'] == labels
    assert len(labels) == len(set(labels)) == 256
    assert manifest['battles_per_snapshot'] == 64 and manifest['horizon'] == 65
    assert manifest['seed'] == 999300001
    assert manifest['raid_seed_scheme'] == 'traj-day-repeat-uint32-v1'
    economy_done = raid_days = wins = 0
    validated = []
    seeds = set()
    for index, label in enumerate(labels):
        eco_file = args.economy/f'{label}.json'
        checkpoint = args.raid/label/'proof.json'
        if args.partial and not eco_file.is_file() and not checkpoint.is_file():
            continue
        eco = read(eco_file)
        assert eco['manifest'] == manifest['economy_manifest_sha256']
        for source, checksum in eco['files'].items():
            assert sha(args.economy/source) == checksum
        economy_done += 1
        if args.partial and not checkpoint.is_file():
            continue
        meta = read(checkpoint)
        source, = [name for name in eco['files'] if name.endswith('/snapshots.jsonl')]
        assert meta['source_sha256'] == eco['files'][source]
        folder = checkpoint.parent
        raw = folder/'raw.jsonl'
        assert meta['raw_sha256'] == sha(raw)
        assert meta['stderr_sha256'] == sha(folder/'stderr.txt') and meta['exit'] == 0
        projected = folder/f'snap_{label}.jsonl'
        if projected.exists():
            assert meta['snapshot_sha256'] == sha(projected)
        assert meta['env']['SEED_INDEX'] == str(index) and meta['env']['OFF'] == str(manifest['seed'])
        days = {
            item['day'] for item in rows(args.economy/source) if item['day'] <= 65
            and datetime.fromtimestamp((item['at'] + HOUR_MS) / 1000,
                                       timezone(timedelta(hours=3))).weekday() >= 5
            and item['p']['lvl'] >= 15
        }
        recorded = rows(raw)
        assert {row['day'] for row in recorded} == days and len(recorded) == len(days)
        for row in recorded:
            assert row['dosya'] == projected.name
            assert len(row['savas']) == 64
            for offset, battle in enumerate(row['savas']):
                expected = (manifest['seed'] + ((index*128 + row['day'] - 1)*1024 + offset)
                            * 0x9e3779b1) % 2**32
                assert battle['seed'] == expected and expected not in seeds
                assert battle['eski'] in (0, 1)
                assert battle['pay'] >= 0
                wins += battle['eski']
                seeds.add(expected)
        raid_days += len(days)
        validated.append(label)
    print(json.dumps({'economy_checkpoints': economy_done, 'raid_checkpoints': len(validated),
                      'raid_days': raid_days, 'unique_battle_seeds': len(seeds),
                      'old_reward_events': wins, 'verified_labels': validated}, indent=2))


if __name__ == '__main__':
    main()
