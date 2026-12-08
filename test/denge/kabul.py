#!/usr/bin/env python3
"""B ekibi R28/R29 ölçümü ve doğrulanmış seviye kayıt noktaları (REV04 / KS1)."""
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
if str(HERE) not in sys.path:
    sys.path.insert(0, str(HERE))
import r28_ozet  # noqa: E402

ROOT = HERE.parents[1]
TARGETS = HERE / 'R28_HEDEFLERI.json'
META = HERE / 'R29_META_OLCUTU.json'
KS1 = HERE / 'KS1_KABUL_TANIMI.json'
META_V2 = HERE / 'R29_META_OLCUTU_v2.json'
SECICI = ROOT / 'tools/denge/r29_secici.mjs'
SCRIPTS = {
    'r28': HERE / 'r28_actual.mjs',
    'r29': ROOT / 'tools/denge/meydan_kalibre.mjs',
}
LEVELS = range(12, 66)
STRATA = ('standard4', 'rare7')
ROLES = tuple(json.loads(KS1.read_text())['scope']['specialists'])
PROFILES = tuple(json.loads(META_V2.read_text())['profiles'])
TIE_REPRESENTATION = 'exact_int_half_points_2W_plus_D_denom_7x2x4NT'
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
        TARGETS, META, KS1, META_V2, SECICI, *SCRIPTS.values(),
        *(HERE / f'evidence/fixtures_{profile}.json' for profile in PROFILES),
        *(ROOT / 'oyun-son/shared').rglob('*.js'),
    ]
    return {str(file.relative_to(ROOT)): digest(file) for file in sorted(files)}


def min_regret_select(H, denom_per_pair, roles=ROLES, profiles=PROFILES):
    """Exact integer exhaustive min-regret selector matching tools/denge/r29_secici.mjs."""
    role_count = len(roles)
    prof_count = len(profiles)
    dim = role_count * prof_count
    if denom_per_pair <= 0 or not isinstance(denom_per_pair, int):
        raise ValueError(f'denom_per_pair pozitif tam sayı olmalı: {denom_per_pair}')
    if len(H) != dim or any(len(row) != dim for row in H):
        raise ValueError(f'H matrisi {dim}x{dim} olmalı')
    for i in range(dim):
        for j in range(dim):
            v = H[i][j]
            if type(v) is not int or v < 0:
                raise ValueError(f'H[{i}][{j}] negatif olmayan tam sayı olmalı: {v}')
            if i // prof_count == j // prof_count and v != 0:
                raise ValueError(f'Aynı uzmanlık hücresi sıfır olmalı: [{i}][{j}]={v}')

    best_max = None
    best_sum = None
    best_idx = 0
    best_combo = None
    best_regs = None
    tied_optima = 0

    role_indices = range(role_count)
    prof_indices = range(prof_count)

    for idx, combo in enumerate(itertools.product(prof_indices, repeat=role_count)):
        max_reg = 0
        sum_reg = 0
        regs = [0] * role_count
        for r in role_indices:
            base_r = prof_count * r
            best_s = -1
            sel_s = 0
            for p in prof_indices:
                row = H[base_r + p]
                s = 0
                for o in role_indices:
                    if o != r:
                        s += row[prof_count * o + combo[o]]
                if s > best_s:
                    best_s = s
                if p == combo[r]:
                    sel_s = s
            reg = best_s - sel_s
            regs[r] = reg
            if reg > max_reg:
                max_reg = reg
            sum_reg += reg

        if best_max is None or max_reg < best_max or (max_reg == best_max and sum_reg < best_sum):
            best_max = max_reg
            best_sum = sum_reg
            best_idx = idx
            best_combo = combo
            best_regs = regs
            tied_optima = 1
        elif max_reg == best_max and sum_reg == best_sum:
            tied_optima += 1

    denom = (role_count - 1) * denom_per_pair
    selected = {roles[r]: profiles[best_combo[r]] for r in role_indices}
    return {
        'selected': selected,
        'comboIndices': list(best_combo),
        'comboLexIndex': best_idx,
        'maxRegretInt': best_max,
        'sumRegretInt': best_sum,
        'denom': denom,
        'denomPerPair': denom_per_pair,
        'maxRegretPct': 100.0 * best_max / denom,
        'sumRegretPct': 100.0 * best_sum / denom,
        'regretByRole': {roles[r]: 100.0 * best_regs[r] / denom for r in role_indices},
        'isExactNash': best_max == 0,
        'tiedOptimaCount': tied_optima,
        'tieRepresentation': TIE_REPRESENTATION,
    }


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
    dim = len(builds)
    half_points = {st: [[0] * dim for _ in range(dim)] for st in STRATA}
    seen = set()
    for row in tournament['matches']:
        i, j = row['i'], row['j']
        match = (i, j)
        st = row['stratum']
        n = row['n']
        turns = row['turns']
        if (
            type(i) is not int or type(j) is not int or match not in pairs
            or st not in STRATA or type(n) is not int or not 0 <= n < nt
            or type(row['swap']) is not bool or type(row['fs']) is not bool
            or row['winner'] not in ('i', 'j', 'D')
            or type(turns) is not int or not 0 <= turns <= 45
        ):
            raise ValueError('Geçersiz R29 turnuva savaşı')
        key = (*match, st, n, row['swap'], row['fs'])
        wanted = (0x7654321 + (seed + level * 100000 + n) * 9173
                  + (len(builds[i][1]) * 31 + len(builds[j][1])) * 7919) % 2**32
        if key in seen or row['seed'] != wanted:
            raise ValueError('Yinelenen R29 turnuva savaşı veya yanlış tohum')
        seen.add(key)
        pts = 1 if row['winner'] == 'D' else 2 * int(row['winner'] == 'i')
        half_points[st][i][j] += pts
        half_points[st][j][i] += 2 - pts

    cells_per_stratum = nt * 4
    expected_total = len(pairs) * len(STRATA) * cells_per_stratum
    if len(seen) != expected_total:
        raise ValueError('Eksik R29 turnuva savaşı')

    denom_per_pair = 2 * cells_per_stratum
    matrices = {st: [[None] * dim for _ in range(dim)] for st in STRATA}
    for st in STRATA:
        hst = half_points[st]
        mst = matrices[st]
        for i, j in pairs:
            mst[i][j] = hst[i][j] / denom_per_pair
            mst[j][i] = hst[j][i] / denom_per_pair

    if not isinstance(tournament.get('M'), dict) or set(tournament['M']) != set(STRATA):
        raise ValueError('R29 turnuva matrisi katman bazlı olmalı')
    if tournament['M'] != matrices:
        raise ValueError('R29 ara matrisi ham savaşlarla uyuşmuyor')
    if 'H' in tournament and tournament['H'] != half_points:
        raise ValueError('R29 yarım-puan matrisi ham savaşlarla uyuşmuyor')

    return {st: min_regret_select(half_points[st], denom_per_pair) for st in STRATA}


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
        if data.get('tieRepresentation') != TIE_REPRESENTATION:
            raise ValueError('R29 bağ temsili REV04 tanımıyla uyuşmuyor')
        selections = data['secimler'][str(level)]
        tournament = data['turnuvalar'][str(level)]
        audit = data['tohumDogrulama'][str(level)]
        builds = [(role, profile) for role in ROLES for profile in PROFILES]
        if (
            data['NT'] != nt or audit['reuseAcrossSeeds'] != 0
            or audit['fixtureSeeds'] != 2 * (n + nt)
            or data['battles'] != expected_count + len(expected_pairs) * 9 * 2 * nt * 4
            or not isinstance(selections, dict) or set(selections) != set(STRATA)
            or any(set(selections[st]) != set(ROLES) or not set(selections[st].values()) <= set(PROFILES) for st in STRATA)
            or [tuple(build) for build in tournament['B']] != builds
            or not isinstance(tournament.get('M'), dict) or set(tournament['M']) != set(STRATA)
            or any(len(tournament['M'][st]) != len(builds) or any(len(row) != len(builds) for row in tournament['M'][st]) for st in STRATA)
        ):
            raise ValueError('R29 turnuva kapsamı uyuşmuyor')
        expected_sel = validate_tournament(tournament, builds, level, seed, nt)
        for st in STRATA:
            if selections[st] != expected_sel[st]['selected']:
                raise ValueError(f'R29 {st} seçimi deterministik min-regret optimumu ile uyuşmuyor')
            if 'pismanlik' in data:
                pis = data['pismanlik'][str(level)][st]
                for key in ('maxRegretInt', 'sumRegretInt', 'comboLexIndex', 'denom', 'denomPerPair'):
                    if pis[key] != expected_sel[st][key]:
                        raise ValueError(f'R29 {st} pişmanlık alanı uyuşmuyor: {key}')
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


def _full_pass_inputs_hashes(entries):
    by_hash = {}
    for entry in entries:
        h = entry['inputs_hash']
        by_hash.setdefault(h, {})[entry['protocol']] = entry['status']
    passed = set()
    for h, pmap in by_hash.items():
        if pmap.get('both') == 'PASS' or (pmap.get('r28') == 'PASS' and pmap.get('r29') == 'PASS'):
            passed.add(h)
    return passed


def check_and_register_ledger(
    ledger_path, manifest_id, inputs_hash, candidate_id, protocol, r28_seed, r29_seed, max_validations=2,
):
    """Tek ölçüm / ikinci şans yasağı ve azami tam geliştirici doğrulaması defteri (REV04)."""
    if ledger_path.exists():
        ledger = read(ledger_path)
    else:
        ledger = {
            'revision': 'REV04/KS1',
            'max_full_developer_validations': max_validations,
            'entries': [],
        }

    entries = ledger.setdefault('entries', [])
    passed_hashes = _full_pass_inputs_hashes(entries)
    if any(h != inputs_hash for h in passed_hashes):
        raise ValueError('PASS zaten sağlandı; REV04 gereği geliştirme durdurulmalıdır')
    if inputs_hash in passed_hashes:
        raise ValueError('PASS zaten sağlandı; aynı aday için yeniden koşu yapılamaz')

    def _overlaps(p1, p2):
        return p1 == p2 or p1 == 'both' or p2 == 'both'

    for entry in entries:
        if entry['manifest_id'] == manifest_id:
            if entry['status'] == 'in_progress' or (entry['status'] == 'BLOCKED' and entry.get('resumable') is True):
                if entry['inputs_hash'] != inputs_hash or entry['candidate_id'] != candidate_id or entry['protocol'] != protocol or entry['r28_seed'] != r28_seed or entry['r29_seed'] != r29_seed:
                    raise ValueError('Devam eden ölçümün kimliği uyuşmuyor')
                entry['status'] = 'in_progress'
                entry.pop('resumable', None)
                write(ledger_path, ledger)
                return ledger
            raise ValueError('Aynı adaya ikinci ölçüm / reroll yasak (REV04)')
        if (entry['inputs_hash'] == inputs_hash or entry['candidate_id'] == candidate_id) and _overlaps(
            entry['protocol'], protocol
        ):
            raise ValueError('Aynı adaya ikinci ölçüm / reroll yasak (REV04)')

    known_hashes = {e['inputs_hash'] for e in entries}
    if inputs_hash not in known_hashes and len(known_hashes) >= max_validations:
        raise ValueError(f'REV04 azami tam geliştirici doğrulaması ({max_validations}) aşıldı')

    entries.append({
        'manifest_id': manifest_id,
        'candidate_id': candidate_id,
        'inputs_hash': inputs_hash,
        'protocol': protocol,
        'r28_seed': r28_seed,
        'r29_seed': r29_seed,
        'status': 'in_progress',
        'started': datetime.now(timezone.utc).isoformat(),
    })
    write(ledger_path, ledger)
    return ledger


def finalize_ledger(ledger_path, manifest_id, status, ihlaller=None, *, resumable=False):
    ledger = read(ledger_path)
    for entry in ledger['entries']:
        if entry['manifest_id'] == manifest_id:
            entry['status'] = status
            entry['resumable'] = bool(status == 'BLOCKED' and resumable)
            entry['finished'] = datetime.now(timezone.utc).isoformat()
            if ihlaller is not None:
                entry['ihlaller'] = ihlaller
            write(ledger_path, ledger)
            return ledger
    raise ValueError(f'Defterde manifest bulunamadı: {manifest_id}')


def summarize(paths, options):
    ks1_spec = read(KS1)
    by_kind = {}
    for (kind, level), path in sorted(paths.items()):
        by_kind.setdefault(kind, {})[level] = path

    results = {}
    for kind, level_paths in by_kind.items():
        all_rows = []
        raw_by_level = {}
        for level, path in sorted(level_paths.items()):
            data = read(path)
            all_rows.extend(data['rows'])
            raw_by_level[level] = data

        summary = r28_ozet.evaluate_ks1(
            all_rows, ks1_spec, incomplete_ok=(options.pilot is not None),
        )
        if kind == 'r29':
            for level, data in raw_by_level.items():
                lkey = str(level)
                if lkey in summary['seviyeler']:
                    summary['seviyeler'][lkey].update(
                        secimler=data['secimler'][lkey],
                        baskinlik=data['baskinlik'][lkey],
                        **({k: data[k][lkey]} for k in ('pismanlik', 'kararlilik') if k in data and lkey in data[k]),
                    )
        results[kind] = summary

    counts = {kind: data['ihlal_sayisi'] for kind, data in results.items()}
    statuses = {kind: data['status'] for kind, data in results.items()}
    if options.pilot is not None:
        verdict = 'pilot'
        rc = 0
    elif (set(results) != (set(SCRIPTS) if options.protocol == 'both' else {options.protocol})
          or any(st not in ('PASS', 'FAIL') for st in statuses.values())):
        verdict = 'BLOCKED'
        rc = 2
    elif any(st == 'FAIL' for st in statuses.values()):
        verdict = 'FAIL'
        rc = 1
    else:
        verdict = 'PASS'
        rc = 0

    write(options.output / 'sonuc.json', {
        'revizyon': 'REV04/KS1',
        'durum': verdict,
        'durumlar': statuses,
        'ihlaller': counts,
        'protokoller': results,
    })
    print(f'{verdict}: {counts}', flush=True)
    return rc


def developer_ranges_ok(r28, r29, n, nt):
    # All fixture-index ranges, including selection and measurement offsets,
    # must stay in the open developer domain (half-open intervals).
    return (300000000 <= r28 and r28 + 2*n <= 900000000
            and 300000000 <= r29
            and r29 + max(LEVELS)*100000 + 2*nt <= 900000000
            and r29 + 50000000 + max(LEVELS)*100000 + 2*n <= 900000000)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    parser.add_argument('--jobs', type=int, default=2)
    parser.add_argument('--stall', type=float, default=120, help='Savaş tamamlanmadığında bekleme süresi')
    parser.add_argument('--protocol', choices=('r28', 'r29', 'both'), default='both')
    parser.add_argument('--pilot', type=int, choices=LEVELS, help='Tek seviyede 2 tohum; kabul sonucu vermez')
    parser.add_argument('--r28-seed', type=int, required=True)
    parser.add_argument('--r29-seed', type=int, required=True)
    parser.add_argument('--dev-open-seeds', action='store_true',
                        help='Yalnız geliştirici açık koşuları için <900M tohum tabanına izin verir')
    parser.add_argument('--ledger', type=Path, help='Tek ölçüm / ikinci şans yasağı defteri (JSON)')
    parser.add_argument('--candidate-id', type=str, help='Defterde kaydedilecek aday kimliği')
    options = parser.parse_args()
    if options.jobs < 1 or not 0 < options.stall < float('inf'):
        parser.error('--jobs ve --stall pozitif olmalı')
    max_seed = 2**32 - 50000000 - max(LEVELS) * 100000 - 400
    if options.dev_open_seeds:
        if not all(0 <= seed < 900000000 for seed in (options.r28_seed, options.r29_seed)):
            parser.error('Geliştirici açık tohum tabanı [0, 900000000) aralığında olmalı')
    elif not all(900000000 <= seed <= max_seed for seed in (options.r28_seed, options.r29_seed)):
        parser.error(f'Kabul tohum tabanı 900000000 ve {max_seed} arasında olmalı')
    options.n, options.nt = (200, 40) if options.pilot is None else (2, 2)
    if options.dev_open_seeds:
        if not developer_ranges_ok(options.r28_seed, options.r29_seed, options.n, options.nt):
            parser.error('Türetilen geliştirici tohum aralığı 900M sınırını aşıyor veya 300M altı')
        if options.pilot is None and (not options.ledger or not options.candidate_id):
            parser.error('Tam açık geliştirici koşusunda --ledger ve --candidate-id zorunlu')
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
    inputs_hash = hashlib.sha256(json.dumps(source, sort_keys=True).encode()).hexdigest()
    commit = subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True).strip()
    manifest = {
        'format': 2, 'revision': 'REV04/KS1', 'node': version, 'node_sha256': digest(Path(node)),
        'python': sys.version.split()[0],
        'commit': commit,
        'environ': ENV, 'inputs': source, 'levels': levels, 'protocols': protocols,
        'N': options.n, 'NT': options.nt, 'r28_seed': options.r28_seed, 'r29_seed': options.r29_seed,
        'tie_representation': TIE_REPRESENTATION,
        'dev_open_seeds': options.dev_open_seeds,
        'mode': 'pilot' if options.pilot is not None else ('dev_open' if options.dev_open_seeds else 'acceptance'),
        'affix_scheme': AFFIX_SCHEME,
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
        if options.ledger and options.pilot is None:
            cand_id = options.candidate_id or f'{commit[:12]}:{inputs_hash[:12]}'
            max_val = read(KS1)['execution']['max_full_developer_validations']
            check_and_register_ledger(
                options.ledger, manifest_id, inputs_hash, cand_id, options.protocol,
                options.r28_seed, options.r29_seed, max_val,
            )
        write(options.output / 'sonuc.json', {'durum': 'running', 'manifest': manifest_id})
        cancelled = threading.Event()
        for signum in (signal.SIGINT, signal.SIGTERM):
            signal.signal(signum, lambda *_: cancelled.set())
        jobs = [(kind, level) for level in levels for kind in protocols]
        with ThreadPoolExecutor(max_workers=options.jobs) as executor:
            completed = dict(executor.map(
                lambda job: checkpoint(options, node, manifest_id, cancelled, job), jobs,
            ))
        missing = [f'{kind}-L{level:02}' for (kind, level), p in completed.items() if p is None]
        changed = source != inputs()
        if changed:
            write(invalid, {'manifest': manifest_id, 'girdi_degisikligi': True})
        if missing or changed:
            write(options.output / 'sonuc.json', {
                'revizyon': 'REV04/KS1',
                'durum': 'BLOCKED' if options.pilot is None else 'incomplete',
                'eksik': missing,
                'girdi_degisikligi': changed,
            })
            if options.ledger and options.pilot is None:
                finalize_ledger(options.ledger, manifest_id, 'BLOCKED', resumable=bool(missing and not changed))
            return 2
        rc = summarize(completed, options)
        if options.ledger and options.pilot is None:
            res = read(options.output / 'sonuc.json')
            finalize_ledger(options.ledger, manifest_id, res['durum'], res.get('ihlaller'))
        return rc


if __name__ == '__main__':
    raise SystemExit(main())
