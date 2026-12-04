#!/usr/bin/env python3
"""Empirical Sv65 upper bound for every nondecreasing concave payout of the frozen score."""
import argparse
from bisect import bisect_right
from itertools import accumulate
import json
from pathlib import Path


def score(row):
    assert row['ok']
    b = row['bHp']
    support = min(.15, sum(min(cap, row[c] / b)
                           for c, cap in [('H',.1), ('A',.1), ('M',.1), ('C',.05)]))
    return row['D'] / b + support - .03


def hinge_means(values, knots):
    values = sorted(values)
    prefix = [0., *accumulate(values)]
    for knot in knots:
        i = bisect_right(values, knot)
        yield (prefix[i] + (len(values) - i) * knot) / len(values)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('gear', type=Path)
    parser.add_argument('raids', type=Path)
    args = parser.parse_args()
    with args.gear.open() as raw:
        gear = [json.loads(line) for line in raw]
    rare5, rare7 = ([score(row) for row in gear if row['L'] == 65 and row['gear'] == tier]
                    for tier in ('rare5','rare7'))
    raids = []
    for file in sorted(args.raids.glob('*/raw.jsonl')):
        with file.open() as raw:
            for line in raw:
                raids.extend(score(row) for row in json.loads(line)['savas'])
    assert len(rare5) == len(rare7) == 2048 and len(raids) == 73728
    assert min(rare5 + rare7 + raids) > 0
    knots = sorted(set(rare5 + rare7 + raids))
    means = list(zip(*(hinge_means(values, knots) for values in (rare5, rare7, raids)), strict=True))
    ratio_cap = max(1, max(strong / weak for weak, strong, raid in means))
    weak_relative_to_raid = min(1, min(weak / raid for weak, strong, raid in means))
    # Gate 1 requires its point estimate inside the CI band. Each trajectory has
    # 18 raid days with 3 credits/day and equal battle weights.
    weak_raw_floor = weak_relative_to_raid * (.285 * 1024000 / 54 - .5)
    rounded_ratio_cap = (ratio_cap * weak_raw_floor + .5) / (weak_raw_floor - .5)
    print(json.dumps({'classification':'empirical, fixed score and frozen developer fixtures',
                      'rare5':len(rare5),'rare7':len(rare7),'raid_battles':len(raids),
                      'knots_checked':len(knots),'unrounded_ratio_upper':ratio_cap,
                      'rare5_vs_raid_lower':weak_relative_to_raid,'rounded_ratio_upper_if_gate1':rounded_ratio_cap},
                     indent=2))


if __name__ == '__main__':
    main()
