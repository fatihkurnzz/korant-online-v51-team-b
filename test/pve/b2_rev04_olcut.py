"""Approved REV04 Köz/H1 thresholds; no fallback to historical policy."""
import hashlib
import json
import math
from pathlib import Path

POLICY = Path(__file__).resolve().parents[1] / 'denge' / 'KS1_KABUL_TANIMI.json'
# Exact approved common definition on integration @ 13a3596. A policy revision
# requires an explicit coordinated re-pin; no local weakening or fallback.
POLICY_SHA256 = '9a3398ee0564ce8bbe57712583a7843e6338b225bff050ff2a671981883273af'


def load_policy():
    raw = POLICY.read_bytes()
    if hashlib.sha256(raw).hexdigest() != POLICY_SHA256:
        raise ValueError('REV04 KS1 tanımı onaylı kaynakla eşleşmiyor')
    doc = json.loads(raw)
    if doc['revision'] != 'REV04/KS1':
        raise ValueError('Geçersiz REV04 sürümü')
    return doc


def finite_nonnegative(value):
    return type(value) in (int, float) and math.isfinite(value) and value >= 0


def ci_verdict(ci, band):
    if (not isinstance(ci, (list, tuple)) or len(ci) != 2
            or not all(finite_nonnegative(x) for x in ci) or ci[0] > ci[1]):
        return 'BLOCKED'
    return 'PASS' if band[0] <= ci[0] <= ci[1] <= band[1] else 'FAIL'
