#!/usr/bin/env python3
"""Measure lower limits that any positive integer Köz base necessarily obeys."""
import argparse
import json
from pathlib import Path
from b2_koz_aday import cohort_interval
from b2_koz_ozet import reads, trajectories
from koz_ayar import K0, pay


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('files', nargs='+', type=Path)
    args = parser.parse_args()
    original = list(reads(args.files))
    results = {}
    for base in (1, 2):
        params = {**K0, 'base': base, 'bonusCap': 0}
        lower = [{**row, 'savas': [{**battle, 'pay': pay(battle, params)[0]}
                                   for battle in row['savas']]} for row in original]
        results[base] = {
            'paired_player': trajectories(lower, 999300002, 4000),
            'paired_progression_block': cohort_interval(lower, 999300002, 4000),
        }
    print(json.dumps(results,indent=2))


if __name__ == '__main__':
    main()
