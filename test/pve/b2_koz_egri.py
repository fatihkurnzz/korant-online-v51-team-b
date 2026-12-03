#!/usr/bin/env python3
"""Explore fixed-point score curves against the disclosed developer archive."""
import argparse
import itertools
import json
import math
from pathlib import Path

import numpy as np
from scipy.optimize import Bounds, LinearConstraint, linprog, milp

from b2_koz_kok import read
from koz2_ayar import puan

# Values are thousandths of an Ember, sampled every 0.005 score points.
STEP = .005
KNOTS = np.arange(0, 1.15 + STEP / 2, STEP)
MIN_PAY = 1 / 1024


def weights(rows):
    # Linear interpolation at unrounded replay scores, including server validity gates.
    stats = np.array([puan(row) for row in rows if row['bHp'] > 0])
    values = np.minimum(stats[stats[:, 1] == 1, 0] / STEP, len(KNOTS) - 1)
    lower = np.floor(values).astype(int)
    frac = values - lower
    return (np.bincount(lower, 1-frac, minlength=len(KNOTS))
            + np.bincount(np.minimum(lower+1, len(KNOTS)-1), frac, minlength=len(KNOTS)))


def archive(raid, gear):
    groups = {}
    for file in sorted(raid.glob('*/raw.jsonl')):
        seed = file.parent.name.split('-')[0]
        groups.setdefault(seed, []).extend(b for row in read(file) for b in row['savas'])
    old = np.array([sum(b['eski'] for b in rows) for rows in groups.values()])
    assert old.tolist() == [519,21,68,91]
    traces = np.array([weights(rows) / (1000 * count) for rows, count in zip(groups.values(),old)])
    equipment = list(read(gear))
    levels = np.array([[weights([r for r in equipment if r['L'] == level and r['gear'] == g])
                        for g in ('rare5','rare7')] for level in (30,50,65)])
    return list(groups), old, traces, levels


def support_constraints(traces, levels, onset, ratio_points):
    n = len(KNOTS)
    edge = np.diff(np.eye(n), axis=0)
    matrix = [np.column_stack((-edge, np.zeros(n - 1)))]
    limits = [np.zeros(n - 1)]
    if onset is not None:
        i = round(onset / STEP)
        convexity = np.diff(edge[i:], axis=0)
        matrix.append(np.column_stack((convexity, np.zeros(len(convexity)))))
        limits.append(np.zeros(len(convexity)))
    if ratio_points:
        for rare5, rare7 in levels:
            matrix.append(np.array([np.r_[1.15*rare5-rare7,0],np.r_[rare7-1.30*rare5,0]]))
            limits.append(np.zeros(2))
    # Minimax relative error. Each block is a whole 64-player draw.
    matrix.extend([np.column_stack((traces, -np.ones(len(traces)))),
                   np.column_stack((-traces, -np.ones(len(traces))))])
    limits.extend([np.ones(len(traces)), -np.ones(len(traces))])
    return np.vstack(matrix), np.concatenate(limits)


def fit(traces, levels, onset=None, cap=1000, ratio_points=True):
    n = len(KNOTS)
    matrix, limits = support_constraints(traces, levels, onset, ratio_points)
    # One fixed-point unit is 1/1024 of the old minimum integer payout.
    i = round(onset / STEP) if onset is not None else 0
    bounds = [(MIN_PAY,MIN_PAY)] * (i+1) + [(MIN_PAY,cap)] * (n-i-1) + [(0,None)]
    result = linprog(np.r_[np.zeros(n), 1], A_ub=matrix, b_ub=limits, bounds=bounds, method='highs')
    if result.status == 2:
        return None, math.inf
    if not result.success:
        raise RuntimeError(result.message)
    return result.x[:-1], result.fun


def summarize(pay, traces, levels, old):
    ratios = traces @ pay
    # Exact distribution for four equally sampled progression blocks. Factions stay paired.
    samples = sorted((sum(old[i]*ratios[i] for i in draw)/sum(old[i] for i in draw))
                     for draw in itertools.product(range(4), repeat=4))
    ci = [samples[math.floor(.025*(len(samples)-1))], samples[math.ceil(.975*(len(samples)-1))]]
    return {'point':float(old @ ratios / old.sum()), 'blocks':ratios.tolist(),
            'block_ci95':ci, 'gear_points': [float(rare7@pay/(rare5@pay)) for rare5,rare7 in levels]}


def percentile_fit(traces, levels, old, cap=1000):
    """Most favorable exact interval on the grid, even allowing increased marginal return."""
    n = len(KNOTS)
    combinations = list(itertools.combinations_with_replacement(range(4),4))
    multiplicities = np.array([
        math.factorial(4)//math.prod(math.factorial(draw.count(i)) for i in range(4))
        for draw in combinations
    ])
    assert multiplicities.sum() == 256
    scenarios = np.array([
        sum(old[i]*traces[i] for i in draw) / sum(old[i] for i in draw)
        for draw in combinations
    ])
    size = len(scenarios)
    eye = np.eye(size)
    big = np.maximum(1, cap*scenarios.sum(axis=1)-1)
    low = np.column_stack((-scenarios, -np.ones(size), -eye, np.zeros_like(eye)))
    high = np.column_stack((scenarios,-np.ones(size),np.zeros_like(eye),-eye*big[:,None]))
    others, ends = support_constraints(traces,levels,None,True)
    others, ends = others[:-8], ends[:-8]  # Use the same monotonicity and gear constraints.
    extras = np.array([np.r_[np.zeros(n+1),multiplicities,np.zeros(size)],
                       np.r_[np.zeros(n+1+size),multiplicities]])
    A = np.vstack((np.column_stack((others,np.zeros((len(others),2*size)))),low,high,extras))
    upper = np.r_[ends,-np.ones(size),np.ones(size),6,6]
    bounds = Bounds(np.r_[np.full(n,MIN_PAY),0,np.zeros(2*size)],
                    np.r_[np.full(n,cap),np.inf,np.ones(2*size)])
    result = milp(np.r_[np.zeros(n),1,np.zeros(2*size)],
                  integrality=np.r_[np.zeros(n+1),np.ones(2*size)],
                  bounds=bounds, constraints=LinearConstraint(A,-np.inf,upper),
                  options={'mip_rel_gap':0})
    if not result.success:
        raise RuntimeError(result.message)
    return {'optimized_halfwidth':float(result.fun), 'curve_milli_ember':result.x[:n].tolist(),
            **summarize(result.x[:n],traces,levels,old)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('raid', type=Path)
    parser.add_argument('gear', type=Path)
    args = parser.parse_args()
    labels, old, traces, levels = archive(args.raid, args.gear)
    result = {'classification':'archival developer analysis', 'progression_blocks':labels}
    for cap in (92,1000):
        choices = []
        for onset in [i * STEP for i in range(7,122)]:
            pay, loss = fit(traces, levels, onset, cap)
            choices.append((loss,onset,pay))
        loss,onset,pay = min(choices,key=lambda x:x[0])
        if pay is None:
            result[f'concave_{cap}'] = {'feasible':False}
            continue
        result[f'concave_{cap}'] = {'onset':onset,'minimax_error':loss, 'infeasible_onsets':sum(c[2] is None for c in choices),
                                    'curve_milli_ember':pay.tolist(), **summarize(pay,traces,levels,old)}
    for gear_gate in (True,False):
        name = 'gear' if gear_gate else 'no_gear'
        pay,loss = fit(traces,levels,cap=1000,ratio_points=gear_gate)
        result[f'monotone_relaxed_{name}'] = {
            'minimax_error':loss, **summarize(pay,traces,levels,old),
            'curve_milli_ember':pay.tolist(),
        }
    result['leave_one_progression_block_out'] = {}
    for i,label in enumerate(labels):
        pay,loss = fit(np.delete(traces,i,axis=0),levels,cap=1000)
        result['leave_one_progression_block_out'][label] = {
            'training_minimax_error':loss,'reserved_block_ratio':float(traces[i] @ pay)}
    result['exact_block_percentile_relaxation'] = percentile_fit(traces,levels,old)
    print(json.dumps(result,indent=2))


if __name__ == '__main__':
    main()
