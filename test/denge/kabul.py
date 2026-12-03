#!/usr/bin/env python3
"""B ekibi R28/R29 ölçümü ve doğrulanmış seviye kayıt noktaları."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
import fcntl
import hashlib
import itertools
import json
import os
from pathlib import Path
import re
import selectors
import shutil
import signal
import subprocess
import sys
import tempfile
import threading
import time

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
TARGETS = HERE / 'R28_HEDEFLERI.json'
META = HERE / 'R29_META_OLCUTU.json'
SCRIPTS = {
    'r28': HERE / 'r28_actual.mjs',
    'r29': ROOT / 'tools/denge/meydan_kalibre.mjs',
}
LEVELS = range(12, 66)
STRATA = ('standard4', 'rare7')
ROLES = tuple(json.loads(TARGETS.read_text())['roles'])
PROFILES = ('default', 'alt', 'offense')
PROGRESS = re.compile(rb'DENGE_ILERLEME ([0-9]+)')
AFFIX_SCHEME = 'ni2a/sha256-level-sample-slot/v1'
ENV = {'PATH': os.defpath, 'LC_ALL': 'C.UTF-8', 'TZ': 'UTC'}


def read(path):
    return json.loads(path.read_text())


def write(path, data):
    temporary = path.with_suffix('.tmp')
    temporary.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
    temporary.replace(path)


def digest(path):
    with path.open('rb') as file:
        return hashlib.file_digest(file, 'sha256').hexdigest()


def inputs():
    files = [
        Path(__file__), HERE / 'kabul_altyapi.mjs', HERE / 'r28_ozet.py',
        TARGETS, META, *SCRIPTS.values(),
        *(HERE / f'evidence/fixtures_{profile}.json' for profile in PROFILES),
        *(ROOT / 'oyun-son/shared').rglob('*.js'),
    ]
    return {str(file.relative_to(ROOT)): digest(file) for file in sorted(files)}


def supervise(command, env, raw, log, stall, cancelled, report=None):
    """Only completed battle counts renew the watchdog, even at high CPU usage."""
    with raw.open('wb') as output, log.open('wb') as error, selectors.DefaultSelector() as selector:
        with subprocess.Popen(
            command, cwd=HERE, env=env, stdin=subprocess.DEVNULL, stdout=output,
            stderr=subprocess.PIPE, start_new_session=True,
        ) as child:
            selector.register(child.stderr, selectors.EVENT_READ)
            last_progress = time.monotonic()
            last_report = last_progress - 15
            count, pending = -1, b''
            try:
                while selector.get_map() or child.poll() is None:
                    for key, _ in selector.select(timeout=min(0.5, stall)):
                        chunk = os.read(key.fd, 65536)
                        if not chunk:
                            selector.unregister(key.fd)
                            continue
                        error.write(chunk)
                        error.flush()
                        *lines, pending = (pending + chunk).split(b'\n')
                        for line in lines:
                            match = PROGRESS.fullmatch(line)
                            if match and int(match[1]) > count:
                                count, last_progress = int(match[1]), time.monotonic()
                                if report and last_progress - last_report >= 15:
                                    report(count)
                                    last_report = last_progress
                    elapsed = time.monotonic() - last_progress
                    if cancelled.is_set() or elapsed >= stall:
                        reason = 'KESINTI' if cancelled.is_set() else 'ASKI'
                        status = Path(f'/proc/{child.pid}/stat')
                        try:
                            details = status.read_text().strip()
                        except OSError:
                            details = ''
                        error.write(
                            f'\n{reason} pid={child.pid} savaş={count} '
                            f'ilerlemesiz_süre={elapsed:.2f}s proc_stat={details}\n'.encode()
                        )
                        return 130 if cancelled.is_set() else 124
                return child.wait()
            finally:
                if child.poll() is None:
                    try:
                        os.killpg(child.pid, signal.SIGKILL)
                    except ProcessLookupError:
                        pass


def validate_tournament(tournament, builds, level, seed, nt):
    pairs = {(i, j) for i, j in itertools.combinations(range(len(builds)), 2)
             if builds[i][0] != builds[j][0]}
    points = dict.fromkeys(pairs, 0)
    seen = set()
    for row in tournament['matches']:
        i, j = row['i'], row['j']
        match = (i, j)
        n = row['n']
        turns = row['turns']
        if (
            type(i) is not int or type(j) is not int or match not in pairs
            or row['stratum'] not in STRATA or type(n) is not int or not 0 <= n < nt
            or type(row['swap']) is not bool or type(row['fs']) is not bool
            or row['winner'] not in ('i', 'j', 'D')
            or type(turns) is not int or not 0 <= turns <= 45
        ):
            raise ValueError('Geçersiz R29 turnuva savaşı')
        key = (*match, row['stratum'], n, row['swap'], row['fs'])
        wanted = (0x7654321 + (seed + level * 100000 + n) * 9173
                  + (len(builds[i][1]) * 31 + len(builds[j][1])) * 7919) % 2**32
        if key in seen or row['seed'] != wanted:
            raise ValueError('Yinelenen R29 turnuva savaşı veya yanlış tohum')
        seen.add(key)
        points[match] += 1 if row['winner'] == 'D' else 2 * int(row['winner'] == 'i')
    cells = len(STRATA) * nt * 4
    if len(seen) != len(pairs) * cells:
        raise ValueError('Eksik R29 turnuva savaşı')
    matrix = [[None] * len(builds) for _ in builds]
    for (i, j), score in points.items():
        matrix[i][j] = score / (2 * cells)
        matrix[j][i] = (2 * cells - score) / (2 * cells)
    if tournament['M'] != matrix:
        raise ValueError('R29 ara matrisi ham savaşlarla uyuşmuyor')


def validate(data, kind, level, seed, n, nt):
    expected_pairs = set(itertools.combinations(ROLES, 2))
    expected_count = len(expected_pairs) * len(STRATA) * n * 4
    if (data['N'] != n or data['off'] != seed or not isinstance(data['engine'], int)
            or data.get('affixScheme') != AFFIX_SCHEME):
        raise ValueError('Koşu kimliği uyuşmuyor')
    identity = set()
    for row in data['rows']:
        pair = (row['a'], row['b'])
        index, turns = row['n'], row['turns']
        if (
            row['L'] != level or pair not in expected_pairs or row['stratum'] not in STRATA
            or type(index) is not int or not 0 <= index < n
            or type(row['swap']) is not bool or type(row['fs']) is not bool
            or row['actual'] not in ('a', 'b', 'D') or row['first'] not in ('A', 'B')
            or type(turns) is not int or not 0 <= turns <= 45
        ):
            raise ValueError(f'Geçersiz savaş satırı: {row}')
        key = (pair, row['stratum'], index, row['swap'], row['fs'])
        if key in identity:
            raise ValueError(f'Yinelenen savaş satırı: {key}')
        identity.add(key)
    if len(identity) != expected_count:
        raise ValueError(f'Savaş kapsamı: {len(identity)}/{expected_count}')
    if kind == 'r28':
        if (
            data['actual'] != expected_count or data['fixtureSeeds'] != 2 * n
            or data['reuseAcrossSeeds'] != 0
        ):
            raise ValueError('R28 gerçek savaş sayısı uyuşmuyor')
    else:
        selections = data['secimler'][str(level)]
        tournament = data['turnuvalar'][str(level)]
        audit = data['tohumDogrulama'][str(level)]
        builds = [(role, profile) for role in ROLES for profile in PROFILES]
        if (
            data['NT'] != nt or audit['reuseAcrossSeeds'] != 0
            or audit['fixtureSeeds'] != 2 * (n + nt) or data['battles'] != expected_count + len(expected_pairs) * 9 * 2 * nt * 4
            or set(selections) != set(ROLES) or not set(selections.values()) <= set(PROFILES)
            or [tuple(build) for build in tournament['B']] != builds
            or len(tournament['M']) != len(builds)
            or any(len(row) != len(builds) for row in tournament['M'])
        ):
            raise ValueError('R29 turnuva kapsamı uyuşmuyor')
        validate_tournament(tournament, builds, level, seed, nt)
    return expected_count


def checkpoint(options, command, manifest_id, cancelled, job):
    kind, level = job
    name = f'{kind}-L{level:02}'
    raw_path = options.output / f'{name}.json'
    proof_path = options.output / f'{name}.proof.json'
    try:
        proof = read(proof_path)
        if (
            proof['manifest'] == manifest_id and proof['raw_sha256'] == digest(raw_path)
            and proof['log_sha256'] == digest(options.output / proof['log'])
        ):
            print(f'{name}: kayıt noktasından', flush=True)
            return job, raw_path
    except (OSError, ValueError, KeyError):
        pass
    if cancelled.is_set():
        return job, None

    attempt = Path(tempfile.mkdtemp(prefix=f'{name}-', dir=options.output))
    raw, log = attempt / 'stdout.json', attempt / 'stderr.log'
    seed = options.r28_seed if kind == 'r28' else options.r29_seed
    env = {**ENV, 'LEVEL': str(level), 'N': str(options.n), 'OFF': str(seed), 'DENGE_KABUL': '1'}
    if kind == 'r29':
        env.update(OLCUM='1', NT=str(options.nt))
    started = datetime.now(timezone.utc).isoformat()
    tick = time.monotonic()
    args = [command, str(SCRIPTS[kind]), str(ROOT / 'oyun-son')]
    rc = supervise(args, env, raw, log, options.stall, cancelled,
                   lambda count: print(f'{name}: {count} savaş işlendi', flush=True))
    result = {
        'manifest': manifest_id, 'kind': kind, 'level': level, 'started': started,
        'seconds': round(time.monotonic() - tick, 3), 'exit': rc, 'command': args,
        'env': env, 'log': str(log.relative_to(options.output)), 'log_sha256': digest(log),
        'raw_sha256': digest(raw),
    }
    try:
        if rc != 0:
            raise ValueError(f'Proses çıkışı {rc}')
        data = read(raw)
        result['rows'] = validate(data, kind, level, seed, options.n, options.nt)
        result['engine'] = data['engine']
        for previous in (raw_path, proof_path):
            if previous.exists():
                previous.replace(attempt / ('previous-' + previous.name))
        raw.replace(raw_path)
        write(proof_path, result)
        print(f'{name}: {result["rows"]} savaş kaydedildi', flush=True)
        return job, raw_path
    except (OSError, ValueError, KeyError, TypeError) as error:
        result['error'] = str(error)
        write(attempt / 'failure.json', result)
        print(f'{name}: {error} ({attempt.name})', file=sys.stderr, flush=True)
        return job, None


def summarize(paths, options):
    results = {}
    for (kind, level), path in paths.items():
        summary = json.loads(subprocess.check_output(
            [sys.executable, str(HERE / 'r28_ozet.py'), str(TARGETS), str(path), '--json'],
            text=True,
        ))
        stats = summary['seviyeler'][str(level)]
        issues = summary['ihlaller']
        if kind == 'r29':
            data = read(path)
            stats.update(secimler=data['secimler'][str(level)], baskinlik=data['baskinlik'][str(level)])
            low, high = read(META)['hedefler']['ilk_hamle_skor']
            first_score = sum(
                0.5 if row['actual'] == 'D' else
                int(row['actual'] == ('a' if (row['first'] == 'A') != row['swap'] else 'b'))
                for row in data['rows']
            ) * 100 / len(data['rows'])
            if not low <= first_score <= high:
                issues.append([level, 'ilk_hamle_skor', '', first_score])
        protocol = results.setdefault(kind, {'seviyeler': {}, 'ihlaller': []})
        protocol['seviyeler'][str(level)] = stats
        protocol['ihlaller'].extend(issues)

    counts = {kind: len(data['ihlaller']) for kind, data in results.items()}
    verdict = 'pilot' if options.pilot is not None else 'failed' if any(counts.values()) else 'passed'
    write(options.output / 'sonuc.json', {'durum': verdict, 'ihlaller': counts, 'protokoller': results})
    print(f'{verdict}: {counts}', flush=True)
    return int(verdict == 'failed')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    parser.add_argument('--jobs', type=int, default=2)
    parser.add_argument('--stall', type=float, default=120, help='Savaş tamamlanmadığında bekleme süresi')
    parser.add_argument('--protocol', choices=('r28', 'r29', 'both'), default='both')
    parser.add_argument('--pilot', type=int, choices=LEVELS, help='Tek seviyede 2 tohum; kabul sonucu vermez')
    parser.add_argument('--r28-seed', type=int, default=982000000)
    parser.add_argument('--r29-seed', type=int, default=987000000)
    options = parser.parse_args()
    if options.jobs < 1 or not 0 < options.stall < float('inf'):
        parser.error('--jobs ve --stall pozitif olmalı')
    max_seed = 2**32 - 50000000 - max(LEVELS) * 100000 - 400
    if not all(900000000 <= seed <= max_seed for seed in (options.r28_seed, options.r29_seed)):
        parser.error(f'Kabul tohum tabanı 900000000 ve {max_seed} arasında olmalı')
    options.n, options.nt = (200, 10) if options.pilot is None else (2, 1)
    levels = list(LEVELS) if options.pilot is None else [options.pilot]
    protocols = list(SCRIPTS) if options.protocol == 'both' else [options.protocol]
    seed28 = set(range(options.r28_seed, options.r28_seed + 2 * options.n))
    for level in levels if options.protocol == 'both' else []:
        start = options.r29_seed + level * 100000
        if seed28.intersection(range(start, start + 2 * options.nt)) or seed28.intersection(
            range(start + 50000000, start + 50000000 + 2 * options.n)
        ):
            parser.error('R28 ve R29 tohum aralıkları çakışıyor')

    node = shutil.which('node')
    if node is None:
        parser.error('Node.js 22+ gerekli')
    version = subprocess.check_output([node, '--version'], text=True).strip()
    if int(version.split('.')[0].lstrip('v')) < 22:
        parser.error('Node.js 22+ gerekli')
    source = inputs()
    manifest = {
        'format': 1, 'node': version, 'node_sha256': digest(Path(node)),
        'python': sys.version.split()[0],
        'commit': subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True).strip(),
        'environ': ENV, 'inputs': source, 'levels': levels, 'protocols': protocols,
        'N': options.n, 'NT': options.nt, 'r28_seed': options.r28_seed, 'r29_seed': options.r29_seed,
        'mode': 'acceptance' if options.pilot is None else 'pilot', 'affix_scheme': AFFIX_SCHEME,
    }
    options.output = options.output.resolve()
    options.output.mkdir(parents=True, exist_ok=True)
    with (options.output / 'run.lock').open('a') as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            parser.error('Bu dizinde bir koşu zaten çalışıyor')
        invalid = options.output / 'invalid.json'
        if invalid.exists():
            parser.error('Önceki koşuda girdiler değişti; yeni çıktı dizini kullan')
        path = options.output / 'manifest.json'
        if path.exists() and read(path) != manifest:
            parser.error('Girdiler veya protokol değişti; yeni çıktı dizini kullan')
        write(path, manifest)
        manifest_id = digest(path)
        write(options.output / 'sonuc.json', {'durum': 'running', 'manifest': manifest_id})
        cancelled = threading.Event()
        for signum in (signal.SIGINT, signal.SIGTERM):
            signal.signal(signum, lambda *_: cancelled.set())
        jobs = [(kind, level) for level in levels for kind in protocols]
        with ThreadPoolExecutor(max_workers=options.jobs) as executor:
            completed = dict(executor.map(
                lambda job: checkpoint(options, node, manifest_id, cancelled, job), jobs,
            ))
        missing = [f'{kind}-L{level:02}' for (kind, level), path in completed.items() if path is None]
        changed = source != inputs()
        if changed:
            write(invalid, {'manifest': manifest_id, 'girdi_degisikligi': True})
        if missing or changed:
            write(options.output / 'sonuc.json', {
                'durum': 'incomplete', 'eksik': missing, 'girdi_degisikligi': changed,
            })
            return 2
        return summarize(completed, options)


if __name__ == '__main__':
    raise SystemExit(main())
