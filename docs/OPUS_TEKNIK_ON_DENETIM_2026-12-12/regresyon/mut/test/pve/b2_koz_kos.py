#!/usr/bin/env python3
"""Run paired old/new Köz over validated developer economy checkpoints."""
import argparse
from concurrent.futures import FIRST_COMPLETED, ThreadPoolExecutor, wait
import fcntl
import json
import math
import os
import re
from pathlib import Path
import shutil
import signal
import subprocess
import sys
import tempfile
import threading
import time

from b2_ekonomi import HERE, ROOT, save, sha

DURAKLATILDI = 4


def read(path):
    return json.loads(path.read_text())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('economy', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--calibration-seed', type=int, required=True)
    parser.add_argument('--jobs', type=int, default=2, help='paralel işçi (0 = otomatik CPU)')
    parser.add_argument('--battles-per-snapshot', type=int, default=64)
    parser.add_argument('--max-jobs', type=int, default=0, help='bu çağrıda yeni koşulacak en çok yörünge (0 = sınırsız)')
    parser.add_argument('--time-budget', type=float, default=0.0, help='yumuşak süre bütçesi, sn (0 = sınırsız)')
    parser.add_argument('--follow-economy', action='store_true',
                        help='Ekonomi koşusu aktifken doğrulanmış oyuncuları sırayla işle')
    args = parser.parse_args()
    if not 1 <= args.battles_per_snapshot <= 1024:
        parser.error('--battles-per-snapshot 1–1024 olmalı')
    if args.jobs < 0 or args.max_jobs < 0 or not math.isfinite(args.time_budget) or args.time_budget < 0:
        parser.error('--jobs/--max-jobs/--time-budget sonlu ve negatif olmayan değerler olmalı')
    if not 0 <= args.calibration_seed < 2**32:
        parser.error('--calibration-seed uint32 olmalı')
    workers = min(os.cpu_count() or 2, 8) if args.jobs == 0 else args.jobs
    economy = args.economy.resolve()
    output = args.output.resolve()
    output.mkdir(parents=True, exist_ok=True)
    econ_manifest = economy/'manifest.json'
    econ_identity = sha(econ_manifest)
    econ = read(econ_manifest)
    code = HERE/'koz_gercek.mjs'
    node = shutil.which('node')
    if not node:
        parser.error('Node.js gerekli')
    labels = [f'{seed}-{path}-{tier}-{swapped}' for path, tier, swapped, seed in econ['jobs']]
    if not labels or len(set(labels)) != len(labels) or any(re.fullmatch(r'[0-9]+-(sur|yaran|agu|nisanci|otaci|bozan|alaz|boran)-[0-3]-[01]', label) is None for label in labels):
        raise ValueError('Ekonomi manifestinde boş/geçersiz/yinelenen oyuncu var')

    def source_snapshot(label):
        path = economy/f'{label}.json'
        while args.follow_economy and not path.is_file():
            with (economy/'run.lock').open('rb') as lock:
                try:
                    fcntl.flock(lock, fcntl.LOCK_SH | fcntl.LOCK_NB)
                except BlockingIOError:
                    active = True
                else:
                    active = False
            if not active:
                break
            time.sleep(2)
        checkpoint = read(path)
        name, = [name for name in checkpoint['files'] if name.endswith('/snapshots.jsonl')]
        original = economy/name
        digest = checkpoint['files'][name]
        if checkpoint['manifest'] != econ_identity or sha(original) != digest:
            raise ValueError(f'Doğrulanamayan ekonomi girdisi: {label}')
        return original, digest

    files = [Path(__file__), code, HERE/'ortak.mjs', HERE/'PLANS_R33.json', HERE/'b2_ekonomi.py',
             HERE/'b2_koz_ozet.py', *[file for file in (ROOT/'oyun-son/shared').rglob('*') if file.is_file()]]
    manifest = {
        'classification': 'developer calibration only', 'economy_manifest_sha256': econ_identity,
        'commit': subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True).strip(),
        'node': subprocess.check_output([node, '--version'], text=True).strip(),
        'seed': args.calibration_seed, 'horizon': 65, 'battles_per_snapshot': args.battles_per_snapshot,
        'inputs': {str(file.relative_to(ROOT)): sha(file) for file in sorted(files)},
        'trajectory_labels': labels, 'raid_seed_scheme': 'traj-day-repeat-uint32-v1',
    }
    # Normalize tuples before comparing against the JSON on disk.
    manifest = json.loads(json.dumps(manifest))

    def run(task):
        seed_index, label = task
        folder = output/label
        folder.mkdir(exist_ok=True)
        for stale in folder.glob('.attempt-*'):
            if stale.is_dir():
                shutil.rmtree(stale)
        original, original_sha = source_snapshot(label)
        snapshot = folder/f'snap_{label}.jsonl'
        with original.open() as source:
            projected = ''.join(line for line in source if json.loads(line)['day'] <= manifest['horizon'])
        if snapshot.exists():
            if snapshot.read_text() != projected:
                raise ValueError(f'Bozuk Köz girdi kaydı: {label}')
        else:
            snapshot.with_suffix('.tmp').write_text(projected)
            snapshot.with_suffix('.tmp').replace(snapshot)

        raw = folder/'raw.jsonl'
        proof = folder/'proof.json'
        snap_sha = sha(snapshot)
        if proof.exists():
            prior = read(proof)
            if (raw.is_file() and (folder/'stderr.txt').is_file()
                    and prior['raw_sha256'] == sha(raw) and prior['snapshot_sha256'] == snap_sha
                    and prior['source_sha256'] == original_sha
                    and prior['stderr_sha256'] == sha(folder/'stderr.txt')):
                return raw
            raise ValueError(f'Bozuk Köz kayıt noktası: {label}')

        attempt = Path(tempfile.mkdtemp(prefix='.attempt-', dir=folder))
        stage_in = attempt/'in'
        stage_in.mkdir()
        (stage_in/snapshot.name).write_bytes(snapshot.read_bytes())
        attempt_raw = attempt/'raw.jsonl'
        attempt_err = attempt/'stderr.txt'
        command = [node, '--experimental-default-type=module', str(code),
                   str(ROOT/'oyun-son'), str(stage_in), str(attempt_raw)]
        env = {'PATH': os.defpath, 'TZ': 'UTC', 'LC_ALL': 'C.UTF-8',
               'OFF': str(args.calibration_seed), 'N': str(manifest['battles_per_snapshot']),
               'SEED_INDEX': str(seed_index)}
        with attempt_err.open('wb') as log:
            rc = subprocess.run(command, cwd=ROOT, env=env, stderr=log).returncode
        if rc or not attempt_raw.exists():
            raise ValueError(f'Köz koşusu tamamlanamadı: {label}, çıkış {rc}')
        with attempt_raw.open() as stream:
            records = [json.loads(line) for line in stream]
        if not records or len({r['day'] for r in records}) != len(records) or any(
            r['dosya'] != snapshot.name or not 1 <= r['day'] <= 65
            or len(r['savas']) != args.battles_per_snapshot
            or any(
                battle.get('seed') !=
                (args.calibration_seed + ((seed_index * 128 + r['day'] - 1) * 1024 + k)
                 * 0x9e3779b1) % 2**32
                for k, battle in enumerate(r['savas'])
            )
            for r in records
        ):
            raise ValueError(f'Geçersiz Köz ham sonucu: {label}')
        attempt_raw.replace(raw)
        attempt_err.replace(folder/'stderr.txt')
        shutil.rmtree(attempt)
        save(proof, {'command': command, 'cwd': str(ROOT),
                     'logical_command': [node, '--experimental-default-type=module', str(code),
                                         str(ROOT/'oyun-son'), str(folder), str(raw)],
                     'env': env, 'exit': rc, 'snapshot_sha256': snap_sha,
                     'source_sha256': original_sha, 'raw_sha256': sha(raw), 'stderr_sha256': sha(folder/'stderr.txt')})
        print(f'{label}: {len(records)} gün, {len(records) * args.battles_per_snapshot} savaş', flush=True)
        return raw

    with (output/'run.lock').open('a') as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            parser.error('Bu çıktı dizininde koşu zaten çalışıyor')
        path = output/'manifest.json'
        if path.exists() and read(path) != manifest:
            parser.error('Girdiler değişti. Ayrı çıktı dizini kullan.')
        save(path, manifest)
        tasks = list(enumerate(labels))
        hazir = [t for t in tasks if (output/t[1]/'proof.json').exists()]
        kalan_isler = [t for t in tasks if not (output/t[1]/'proof.json').exists()]
        raw_map = {}
        stop_ev = threading.Event()
        t0 = time.monotonic()

        def on_sig(_signum, _frame):
            stop_ev.set()

        old_sig = {}
        for sig in (signal.SIGINT, signal.SIGTERM):
            try:
                old_sig[sig] = signal.getsignal(sig)
                signal.signal(sig, on_sig)
            except ValueError:
                pass
        try:
            with ThreadPoolExecutor(max_workers=workers) as pool:
                if hazir:
                    for t, res in zip(hazir, pool.map(run, hazir)):
                        raw_map[t[0]] = res
                if kalan_isler:
                    aktif = {}
                    idx = 0
                    started = 0
                    while idx < len(kalan_isler) or aktif:
                        while len(aktif) < workers and idx < len(kalan_isler):
                            if stop_ev.is_set():
                                break
                            if args.max_jobs and started >= args.max_jobs:
                                stop_ev.set()
                                break
                            if args.time_budget and (time.monotonic() - t0) >= args.time_budget:
                                stop_ev.set()
                                break
                            t = kalan_isler[idx]
                            idx += 1
                            started += 1
                            aktif[pool.submit(run, t)] = t
                        if not aktif:
                            break
                        done, _ = wait(aktif, return_when=FIRST_COMPLETED)
                        for fut in done:
                            t = aktif.pop(fut)
                            raw_map[t[0]] = fut.result()
        finally:
            for sig, prev in old_sig.items():
                try:
                    signal.signal(sig, prev)
                except ValueError:
                    pass
        if len(raw_map) < len(tasks):
            return DURAKLATILDI
        raw_files = [raw_map[i] for i in range(len(tasks))]
        command = [sys.executable, str(HERE/'b2_koz_ozet.py'), 'trajectories', *map(str, raw_files),
                   '--bootstrap-seed', str(args.calibration_seed + 1)]
        summary = json.loads(subprocess.check_output(command))
        save(output/'summary.json', summary)
        print(json.dumps(summary['results'], ensure_ascii=False))
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
