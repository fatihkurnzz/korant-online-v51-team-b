#!/usr/bin/env python3
"""B2 developer economy trajectories with one checked checkpoint per player."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import fcntl
import hashlib
import itertools
import json
import os
from pathlib import Path
import shutil
import statistics
import subprocess
import tempfile

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
PATHS = ('sur', 'agu', 'otaci', 'alaz', 'yaran', 'nisanci', 'bozan', 'boran')
TARGETS = (40, 36, 32, 28)
DAYS = 70


def sha(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def save(path, data):
    tmp = path.with_suffix('.tmp')
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
    tmp.replace(path)


def run_job(output, node, identity, job):
    path, tier, swapped, seed = job
    label = f'{seed}-{path}-{tier}-{swapped}'
    checkpoint = output / f'{label}.json'
    if checkpoint.is_file():
        data = json.loads(checkpoint.read_text())
        if data['manifest'] == identity and all(
            sha(output / name) == digest for name, digest in data['files'].items()
        ):
            return data['row']
        raise ValueError(f'Bozuk kayıt noktası: {label}')

    attempt = Path(tempfile.mkdtemp(prefix=label + '-', dir=output))
    report, snapshots, logs = [attempt / name for name in ('result.json', 'snapshots.jsonl', 'stderr.txt')]
    env = {
        'PATH': os.defpath, 'LC_ALL': 'C.UTF-8', 'TZ': 'UTC', 'PATHS': path,
        'TIERS': str(tier), 'SWAP_FACTION': str(swapped), 'SEED_OFFSET': str(seed),
        'POLICY_CAP': '70', 'DAYS': str(DAYS), 'SNAP': str(snapshots),
    }
    command = [node, '--experimental-default-type=module', str(HERE/'EKONOMI_65.mjs'), str(ROOT/'oyun-son')]
    with report.open('wb') as result, logs.open('wb') as error:
        rc = subprocess.run(command, cwd=ROOT, env=env, stdout=result, stderr=error).returncode
    save(attempt/'execution.json', {'command': command, 'env': env, 'exit': rc})
    if rc:
        return None
    raw = json.loads(report.read_text())
    if len(raw['rows']) != 1 or raw['seedOffset'] != seed or raw['policyCap'] != 70:
        raise ValueError(f'Koşu kimliği uyuşmuyor: {label}')
    row = raw['rows'][0]
    with snapshots.open() as stream:
        days = [json.loads(line) for line in stream]
    if (
        row['path'] != path or row['tier'] != tier
        or [day['day'] for day in days] != list(range(1, DAYS + 1))
        or any(day['p']['faction'] != row['race'] or day['seedOffset'] != seed for day in days)
    ):
        raise ValueError(f'Eksik veya yanlış yörünge: {label}')
    files = {str(entry.relative_to(output)): sha(entry) for entry in attempt.iterdir()}
    save(checkpoint, {'manifest': identity, 'files': files, 'row': row})
    print(f'{label}: {row["race"]} Sv65={row["first65"]}', flush=True)
    return row


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    parser.add_argument('--calibration-seed', type=int, action='append', required=True)
    parser.add_argument('--jobs', type=int, default=2)
    args = parser.parse_args()
    if args.jobs < 1 or len(set(args.calibration_seed)) != len(args.calibration_seed):
        parser.error('İşçi sayısı pozitif ve kalibrasyon tohumları benzersiz olmalı.')
    node = shutil.which('node')
    if not node:
        parser.error('Node.js 22 gerekli.')
    output = args.output.resolve()
    output.mkdir(parents=True, exist_ok=True)
    jobs = list(itertools.product(PATHS, range(4), range(2), sorted(args.calibration_seed)))
    files = [Path(__file__), HERE/'EKONOMI_65.mjs',
             *[p for p in (ROOT/'oyun-son/shared').rglob('*') if p.is_file()]]
    manifest = {
        'classification': 'developer calibration only', 'jobs': [list(j) for j in jobs],
        'commit': subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True).strip(),
        'node': subprocess.check_output([node, '--version'], text=True).strip(),
        'inputs': {str(p.relative_to(ROOT)): sha(p) for p in sorted(files)},
    }
    with (output/'run.lock').open('a') as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            parser.error('Bu çıktı dizininde koşu zaten çalışıyor.')
        record = output/'manifest.json'
        if record.exists() and json.loads(record.read_text()) != manifest:
            parser.error('Girdiler değişti. Farklı bir çıktı dizini kullan.')
        save(record, manifest)
        identity = sha(record)
        with ThreadPoolExecutor(max_workers=args.jobs) as pool:
            rows = list(pool.map(lambda job: run_job(output, node, identity, job), jobs))
        groups = []
        for tier, target in enumerate(TARGETS):
            group = [row for row in rows if row is not None and row['tier'] == tier]
            days = [row['first65'] for row in group if row['first65'] is not None]
            mean = statistics.mean(days) if days else None
            groups.append(dict(tier=tier, target=target, completed=len(group), reached=len(days),
                               days_mean=mean, goal_in_observed_mean=mean is not None
                               and len(group) == len(days) == len(jobs)//4 and abs(mean-target) <= 1))
        save(output/'summary.json', {'groups': groups, 'failures': rows.count(None)})
        return 2 if None in rows else 0


if __name__ == '__main__':
    raise SystemExit(main())
