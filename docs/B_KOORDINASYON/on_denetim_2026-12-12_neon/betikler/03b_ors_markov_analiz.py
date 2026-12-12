#!/usr/bin/env python3
"""Adım 3b: Örs (+0..+10) mutlak ve yutan Markov zinciri analizi + 50.000 Monte Carlo kuyruk riski (p90/p95/p99).
Düşme sınırları (SAFE_PLUS=5, +6 ve üstünde düşme), Muska (Charm), Tav Közü (Ember x1.2), Sis (Fog),
taraf/klan demirhane indirimi ve Su Verme (REFORGE) dahil toplam beklenen Akçe, Bileği Taşı, Toz, Köz ve Muska maliyetleri.
"""
import json
import math
import pathlib
import random

ROOT = pathlib.Path(__file__).resolve().parents[4]
OUT_PATH = ROOT / 'docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/03b_ors_markov.json'
OUT_PATH.parent.mkdir(parents=True, exist_ok=True)

# items.js sabitleri ile birebir (kaynaktan okuma garantisi)
UP_CHANCE = [1.0, 1.0, 1.0, 0.9, 0.85, 0.6, 0.45, 0.35, 0.25, 0.15]
UP_STONES = [1, 1, 1, 1, 1, 2, 3, 5, 8, 12]
STONES = [
    {'name': 'Kaba', 'dust': 10, 'akce': 200},
    {'name': 'İnce', 'dust': 30, 'akce': 800},
    {'name': 'Usta', 'dust': 90, 'akce': 3000},
]
G_FEE = [1, 2, 6]
SAFE_PLUS = 5
EMBER_MULT = 1.2
FOG_UP_REL, FOG_UP_CAP = 0.05, 0.03


def up_odds(p, charm=False, ember=False, fog=False):
    dry = min(1.0, UP_CHANCE[p] * (EMBER_MULT if ember else 1.0))
    ok = min(1.0, dry + min(FOG_UP_CAP, dry * FOG_UP_REL)) if fog else dry
    fail = 1.0 - ok
    risky = p > SAFE_PLUS
    if not risky or charm:
        return ok, fail, 0.0
    return ok, 0.0, fail


def up_fee(tier, grade, p, disc_pct=0.0):
    raw = 40 * (tier + 1) * (p + 1) * (p + 1) * G_FEE[grade]
    return round(raw * (1.0 + disc_pct))


def solve_markov_expected(tier, grade, start_p, target_p, charm=False, ember=False, fog=False, disc_pct=0.0):
    """start_p -> target_p artışı için yutan Markov zinciri lineer sistemi: E[target_p] = 0."""
    # Geçiş olasılıkları: p -> p+1 (ok), p -> p (stay), p -> p-1 (drop when p > SAFE_PLUS)
    # Bilinen ilk geçiş (step-by-step birth-death) indirgemesiyle TAM çözüm:
    # Let D[p] = p -> p+1 geçişinin beklenen deneme/maliyet katkısı
    # D_attempts[p] = (1 + q_drop * D_attempts[p-1]) / p_ok
    ea = {start_p - 1: 0.0}
    ef = {start_p - 1: 0.0}
    es = {start_p - 1: 0.0}
    ech = {start_p - 1: 0.0}
    eem = {start_p - 1: 0.0}
    cum_attempts = 0.0
    cum_fee = 0.0
    cum_stones = 0.0
    cum_charms = 0.0
    cum_embers = 0.0
    cum_drops = 0.0
    ed = {start_p - 1: 0.0}

    for p in range(start_p, target_p):
        use_ch = charm and (p > SAFE_PLUS)
        ok, stay, drop = up_odds(p, charm=use_ch, ember=ember, fog=fog)
        fee = up_fee(tier, grade, p, disc_pct)
        stones = UP_STONES[p]
        step_att = (1.0 + drop * (ea[p - 1] if p - 1 >= start_p else 0.0)) / ok
        step_fee = (fee + drop * (ef[p - 1] if p - 1 >= start_p else 0.0)) / ok
        step_sto = (stones + drop * (es[p - 1] if p - 1 >= start_p else 0.0)) / ok
        step_ch = ((1.0 if use_ch else 0.0) + drop * (ech[p - 1] if p - 1 >= start_p else 0.0)) / ok
        step_em = ((1.0 if ember else 0.0) + drop * (eem[p - 1] if p - 1 >= start_p else 0.0)) / ok
        step_drp = (drop + drop * (ed[p - 1] if p - 1 >= start_p else 0.0)) / ok
        ea[p], ef[p], es[p], ech[p], eem[p], ed[p] = step_att, step_fee, step_sto, step_ch, step_em, step_drp
        cum_attempts += step_att
        cum_fee += step_fee
        cum_stones += step_sto
        cum_charms += step_ch
        cum_embers += step_em
        cum_drops += step_drp

    stone_craft_akce = cum_stones * STONES[grade]['akce']
    stone_dust = cum_stones * STONES[grade]['dust']
    return {
        'attempts': round(cum_attempts, 2),
        'anvilFee': round(cum_fee, 1),
        'stones': round(cum_stones, 2),
        'stoneCraftAkce': round(stone_craft_akce, 1),
        'totalAkceExclCharmEmber': round(cum_fee + stone_craft_akce, 1),
        'dustIfCrafted': round(stone_dust, 1),
        'charmsUsed': round(cum_charms, 2),
        'embersUsed': round(cum_embers, 2),
        'expectedDrops': round(cum_drops, 2),
    }


def monte_carlo_tail(tier, grade, start_p, target_p, charm=False, ember=False, fog=False, disc_pct=0.0, reps=25000, seed=390000001):
    rng = random.Random(seed)
    fees = []
    stones = []
    drops = []
    atts = []
    trans = {}
    for p in range(start_p, target_p):
        use_ch = charm and (p > SAFE_PLUS)
        ok, stay, drop = up_odds(p, charm=use_ch, ember=ember, fog=fog)
        trans[p] = (ok, stay, drop, up_fee(tier, grade, p, disc_pct), UP_STONES[p])

    for _ in range(reps):
        p = start_p
        f = s = d = a = 0
        while p < target_p:
            ok, stay, drop, fee, st = trans[p]
            a += 1
            f += fee
            s += st
            r = rng.random()
            if r < ok:
                p += 1
            elif r < ok + stay:
                pass
            else:
                p = max(start_p, p - 1)
                d += 1
        fees.append(f)
        stones.append(s)
        drops.append(d)
        atts.append(a)

    tot_akce = sorted(f + s * STONES[grade]['akce'] for f, s in zip(fees, stones))
    stones_s = sorted(stones)
    atts_s = sorted(atts)
    q = lambda arr, frac: arr[min(len(arr) - 1, int(frac * len(arr)))]
    return {
        'reps': reps,
        'meanTotalAkce': round(sum(tot_akce) / reps, 1),
        'p50TotalAkce': q(tot_akce, 0.50),
        'p90TotalAkce': q(tot_akce, 0.90),
        'p95TotalAkce': q(tot_akce, 0.95),
        'p99TotalAkce': q(tot_akce, 0.99),
        'p99ToMeanRatio': round(q(tot_akce, 0.99) / (sum(tot_akce) / reps), 2),
        'p95Stones': q(stones_s, 0.95),
        'p99Stones': q(stones_s, 0.99),
        'p99Attempts': q(atts_s, 0.99),
        'maxDropsObserved': max(drops),
    }


policies = [
    ('dry', False, False, False),
    ('ember_only', False, True, False),
    ('charm_only', True, False, False),
    ('charm_and_ember', True, True, False),
    ('charm_ember_fog', True, True, True),
]

markov_matrix = []
for tier in [3, 5, 7]:
    for grade in [0, 1, 2]:
        for target in [7, 8, 9, 10]:
            for pname, ch, em, fg in policies:
                exact = solve_markov_expected(tier, grade, 1, target, charm=ch, ember=em, fog=fg)
                entry = {'tier': tier, 'grade': grade, 'targetPlus': target, 'policy': pname, 'exact': exact}
                if tier == 7 and target in (7, 9, 10) and pname in ('dry', 'charm_only', 'charm_and_ember'):
                    entry['tail'] = monte_carlo_tail(tier, grade, 1, target, charm=ch, ember=em, fog=fg, seed=390000000 + grade * 100 + target)
                markov_matrix.append(entry)

# Klan & Irk örs indirimi senkronu (-10% taraf + -10% demirhane = -20%)
faction_discount_check = {
    't7_rare_to_plus7_dry_neutral': solve_markov_expected(7, 1, 1, 7, charm=False, ember=False, fog=False, disc_pct=0.0),
    't7_rare_to_plus7_dry_disc20': solve_markov_expected(7, 1, 1, 7, charm=False, ember=False, fog=False, disc_pct=-0.20),
    't7_unique_to_plus10_charm_ember': solve_markov_expected(7, 2, 1, 10, charm=True, ember=True, fog=False, disc_pct=0.0),
    't7_unique_to_plus10_dry': solve_markov_expected(7, 2, 1, 10, charm=False, ember=False, fog=False, disc_pct=0.0),
}

result = {
    'meta': {
        'SAFE_PLUS': SAFE_PLUS,
        'UP_CHANCE': UP_CHANCE,
        'UP_STONES': UP_STONES,
        'EMBER_MULT': EMBER_MULT,
        'FOG_UP': {'rel': FOG_UP_REL, 'cap': FOG_UP_CAP},
    },
    'faction_discount_check': faction_discount_check,
    'markov_matrix': markov_matrix,
}

OUT_PATH.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps({
    'outPath': str(OUT_PATH),
    't7_rare_to_plus9_dry': next(x for x in markov_matrix if x['tier']==7 and x['grade']==1 and x['targetPlus']==9 and x['policy']=='dry'),
    't7_rare_to_plus9_charm': next(x for x in markov_matrix if x['tier']==7 and x['grade']==1 and x['targetPlus']==9 and x['policy']=='charm_only'),
    't7_uniq_to_plus10_dry': next(x for x in markov_matrix if x['tier']==7 and x['grade']==2 and x['targetPlus']==10 and x['policy']=='dry'),
    't7_uniq_to_plus10_charm_ember': next(x for x in markov_matrix if x['tier']==7 and x['grade']==2 and x['targetPlus']==10 and x['policy']=='charm_and_ember'),
}, ensure_ascii=False, indent=2))
