#!/usr/bin/env python3
"""Adım 3d (Bölüm 1): b6/h1_n64 (H1 N=64, 16x64, ham.tar.gz.part00..03) SHA256 & t(15) GA doğrulaması,
d1_s1_3 K1-K4 & H2 özetlerinin 838032c7 ile etkin girdi karması karşılaştırması.
"""
import hashlib
import json
import math
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[4]
H1_DIR = ROOT / 'docs/B_KOORDINASYON/kanit_fable/b6/h1_n64'
K124_DIR = ROOT / 'docs/B_KOORDINASYON/kanit_fable/b6/d1_s1_3'
OUT_PATH = ROOT / 'docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/03d_h1_n64_ve_k1k4_dogrulama.json'
OUT_PATH.parent.mkdir(parents=True, exist_ok=True)


def sha256_file(path: pathlib.Path) -> str:
    h = hashlib.sha256()
    with path.open('rb') as f:
        for chunk in iter(lambda: f.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


# 1. h1_n64 SHA256SUMS doğrulaması (ham.tar.gz.part00..03 dahil)
sha_checks = []
for line in (H1_DIR / 'SHA256SUMS').read_text(encoding='utf-8').splitlines():
    line = line.strip()
    if not line:
        continue
    expected, rel = line.split(None, 1)
    p = H1_DIR / rel
    actual = sha256_file(p) if p.is_file() else None
    sha_checks.append({'file': rel, 'exists': p.is_file(), 'match': actual == expected, 'expected': expected, 'actual': actual})

# 2. analiz.json ve dogrulayici_analiz.json eşitliği ve Student-t(15) %95 GA yeniden hesabı
analiz = json.loads((H1_DIR / 'analiz.json').read_text(encoding='utf-8'))
dogrulayici = json.loads((H1_DIR / 'dogrulayici_analiz.json').read_text(encoding='utf-8'))
bloks = analiz['kapi1']['blok_ortalamalari']
n = len(bloks)
mean_b = sum(bloks) / n
sd_b = math.sqrt(sum((x - mean_b) ** 2 for x in bloks) / (n - 1))
se_b = sd_b / math.sqrt(n)
T_CRIT_15 = 2.131449545559323  # Student-t df=15 iki kuyruk %95
ci_low = mean_b - T_CRIT_15 * se_b
ci_high = mean_b + T_CRIT_15 * se_b

# 3. 838032c7 ile H1/N64 kosucu dosyaları ve d1_s1_3 oyun-son/shared SHA karşılaştırması
aday_manifest = json.loads((H1_DIR / 'aday_manifest.json').read_text(encoding='utf-8'))
runner_drift = []
for rel, old_sha in aday_manifest['kosucu'].items():
    cur_sha = sha256_file(ROOT / rel) if (ROOT / rel).is_file() else None
    runner_drift.append({'file': rel, 'h1_n64_sha256': old_sha, 'head_838032c7_sha256': cur_sha, 'equal': cur_sha == old_sha})

shared_drift = []
shared_same = 0
for line in (K124_DIR / 'kok_shared_SHA256SUMS').read_text(encoding='utf-8').splitlines():
    line = line.strip()
    if not line:
        continue
    old_sha, fname = line.split(None, 1)
    p = ROOT / 'oyun-son/shared' / fname
    cur_sha = sha256_file(p) if p.is_file() else None
    eq = cur_sha == old_sha
    if eq:
        shared_same += 1
    else:
        shared_drift.append({'file': f'oyun-son/shared/{fname}', 'old_sha256': old_sha, 'head_838032c7_sha256': cur_sha})

# 4. K1-K4 özetleri
k124 = json.loads((K124_DIR / 'dogrulama/ozet_k124.json').read_text(encoding='utf-8'))
a2 = k124['A2']
k1_summary = {lvl: {'oran': v['oran'], 'ga95': v['ga95'], 'bant': v['bant']} for lvl, v in a2['K1'].items()}
k2_summary = a2['K2']

res = {
    'h1_n64_sha256_total': len(sha_checks),
    'h1_n64_sha256_all_match': all(x['match'] for x in sha_checks),
    'h1_n64_part_files': [x for x in sha_checks if 'part' in x['file']],
    'analiz_equals_dogrulayici': analiz == dogrulayici,
    'kapi1_recomputed_t15': {
        'n_blok': n,
        'mean': mean_b,
        'sd': sd_b,
        'ci95': [ci_low, ci_high],
        'reported_mean': analiz['kapi1']['ortalama'],
        'reported_sd': analiz['kapi1']['sd'],
        'reported_ci95': analiz['kapi1']['ga95'],
        'bant': analiz['kapi1']['bant'],
        'in_band': analiz['kapi1']['bant'][0] <= ci_low and ci_high <= analiz['kapi1']['bant'][1],
    },
    'h1_n64_xp_tiers': analiz['xp'],
    'h1_n64_runner_drift_vs_838032c7': runner_drift,
    'd1_s1_3_shared_same_count': shared_same,
    'd1_s1_3_shared_changed': shared_drift,
    'k1_k4_d1_s1_3_A2': {
        'K1': k1_summary,
        'K1_gecti': a2['K1_gecti'],
        'K1_sv65_eski_bant_1_15': a2['K1_sv65_eski_bant_1_15'],
        'K2': k2_summary,
        'K2_gecti': a2['K2_gecti'],
        'K4a': a2['K4a'],
        'K4b': a2['K4b'],
        'K4c': a2['K4c'],
        'K4d': a2['K4d'],
        'K124_GECTI': a2['K124_GECTI'],
        'HEPSI_GECTI': a2['HEPSI_GECTI'],
    },
}

OUT_PATH.write_text(json.dumps(res, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps({
    'outPath': str(OUT_PATH),
    'shaTotal': res['h1_n64_sha256_total'],
    'shaAllMatch': res['h1_n64_sha256_all_match'],
    'analizEq': res['analiz_equals_dogrulayici'],
    'kapi1_mean': round(mean_b, 6),
    'kapi1_ci95': [round(ci_low, 6), round(ci_high, 6)],
    'sharedSame': shared_same,
    'sharedChangedCount': len(shared_drift),
    'sharedChangedFiles': [x['file'] for x in shared_drift],
    'K1_sv65_old_1_15': a2['K1_sv65_eski_bant_1_15'],
    'K124_GECTI': a2['K124_GECTI'],
}, ensure_ascii=False, indent=2))
