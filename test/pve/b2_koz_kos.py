#!/usr/bin/env python3
"""Run paired old/new Köz over validated developer economy checkpoints."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import fcntl
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import time

from b2_ekonomi import HERE, ROOT, save, sha


def read(path):
    return json.loads(path.read_text())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('economy', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--calibration-seed', type=int, required=True)
    parser.add_argument('--jobs', type=int, default=2)
    parser.add_argument('--battles-per-snapshot', type=int, default=64)
    parser.add_argument('--follow-economy', action='store_true',
                        help='Ekonomi koşusu aktifken doğrulanmış oyuncuları sırayla işle')
    args = parser.parse_args()
    if not 1 <= args.battles_per_snapshot <= 1024:
        parser.error('--battles-per-snapshot 1–1024 olmalı')
    if args.jobs < 1:
        parser.error('--jobs pozitif olmalı')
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
    if len(set(labels)) != len(labels):
        raise ValueError('Ekonomi manifestinde yinelenen oyuncu var')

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

    files = [Path(__file__), code, HERE/'ortak.mjs', HERE/'b2_koz_ozet.py',
             *[file for file in (ROOT/'oyun-son/shared').rglob('*') if file.is_file()]]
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
            if (prior['raw_sha256'] == sha(raw) and prior['snapshot_sha256'] == snap_sha
                    and prior['source_sha256'] == original_sha
                    and prior['stderr_sha256'] == sha(folder/'stderr.txt')):
                return raw
            raise ValueError(f'Bozuk Köz kayıt noktası: {label}')

        command = [node, '--experimental-default-type=module', str(code),
                   str(ROOT/'oyun-son'), str(folder), str(raw)]
        env = {'PATH': os.defpath, 'TZ': 'UTC', 'LC_ALL': 'C.UTF-8',
               'OFF': str(args.calibration_seed), 'N': str(manifest['battles_per_snapshot']),
               'SEED_INDEX': str(seed_index)}
        with (folder/'stderr.txt').open('ab') as log:
            rc = subprocess.run(command, cwd=ROOT, env=env, stderr=log).returncode
        if rc or not raw.exists():
            raise ValueError(f'Köz koşusu tamamlanamadı: {label}, çıkış {rc}')
        with raw.open() as stream:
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
        save(proof, {'command': command, 'env': env, 'exit': rc, 'snapshot_sha256': snap_sha,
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
        with ThreadPoolExecutor(max_workers=args.jobs) as pool:
            raw_files = list(pool.map(run, enumerate(labels)))
        command = [sys.executable, str(HERE/'b2_koz_ozet.py'), 'trajectories', *map(str, raw_files),
                   '--bootstrap-seed', str(args.calibration_seed + 1)]
        summary = json.loads(subprocess.check_output(command))
        save(output/'summary.json', summary)
        print(json.dumps(summary['results'], ensure_ascii=False))


if __name__ == '__main__':
    main()
