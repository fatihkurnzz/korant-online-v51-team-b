#!/usr/bin/env python3
"""Run or resume the H1 ledger profiles and the independent-of-drop Normal route."""
import argparse
from concurrent.futures import FIRST_COMPLETED, ThreadPoolExecutor, wait
import fcntl
import itertools
import json
import math
import re
import stat
import os
from pathlib import Path
import shutil
import signal
import subprocess
import tempfile
import threading
import time

from b2_ekonomi import HERE, ROOT, save, sha

LEDGER_SEED = 991300001
ROUTE_SEEDS = tuple(1431000001 + 2000000 * i for i in range(16))
DURAKLATILDI = 4


def regular_file(path):
    try:
        return stat.S_ISREG(path.lstat().st_mode)
    except FileNotFoundError:
        return False


def strict_json(text):
    def unique(pairs):
        obj = {}
        for key, value in pairs:
            if key in obj:
                raise ValueError(f'Tekrarlanan JSON alanı: {key}')
            obj[key] = value
        return obj
    def invalid_constant(value):
        raise ValueError(f'Geçersiz JSON sabiti: {value}')
    return json.loads(text, object_pairs_hook=unique, parse_constant=invalid_constant)


def check_outputs(output, job):
    label, server, tier, days, seed, swapped = job
    race = 'ocak' if swapped else 'sancak'
    rows = [strict_json(line) for line in (output / f'{label}.jsonl').read_text().splitlines()]
    if len(rows) != days or any(
        not isinstance(row, dict) or type(row.get('day')) is not int
        or row['day'] != i or row.get('scenario') != server
        or type(row.get('tier')) is not int or row['tier'] != tier
        or type(row.get('seed')) is not int or row['seed'] != seed
        or row.get('race') != race or row.get('path') != 'sur'
        for i, row in enumerate(rows, 1)
    ):
        raise ValueError(f'Hatalı defter gün/iş kimliği: {label}')
    receipt = strict_json((output / f'{label}.receipt.json').read_text())
    if (not isinstance(receipt, dict) or type(receipt.get('seedOffset')) is not int
        or receipt['seedOffset'] != seed or type(receipt.get('policyCap')) is not int or receipt['policyCap'] != 70
        or not isinstance(receipt.get('rows'), list) or len(receipt['rows']) != 1):
        raise ValueError(f'Hatalı defter makbuzu: {label}')
    row = receipt['rows'][0]
    if (not isinstance(row, dict) or row.get('race') != race or row.get('path') != 'sur'
        or type(row.get('tier')) is not int or row['tier'] != tier
        or not isinstance(row.get('days'), list)
        or any(not isinstance(d, dict) or type(d.get('day')) is not int or d['day'] != i
               for i, d in enumerate(row['days'], 1)) or len(row['days']) != days):
        raise ValueError(f'Hatalı makbuz iş kimliği: {label}')
    execution = strict_json((output / f'{label}.execution.json').read_text())
    expected = {'H1_SERVER': server, 'H1_ROUTE_ONLY': str(int(label.startswith('route-'))),
                'PATHS': 'sur', 'TIERS': str(tier), 'DAYS': str(days), 'POLICY_CAP': '70',
                'SEED_OFFSET': str(seed), 'SWAP_FACTION': str(swapped), 'TZ': 'UTC', 'LC_ALL': 'C.UTF-8'}
    if (not isinstance(execution, dict) or type(execution.get('exit')) is not int
        or execution['exit'] != 0 or not isinstance(execution.get('settings'), dict)
        or any(execution['settings'].get(k) != v for k, v in expected.items())
        or not isinstance(execution.get('command'), list)
        or not execution['command'] or not isinstance(execution['command'][0], str)
        or not execution['command'][0]
        or execution['command'][1:] != ['--experimental-default-type=module', 'test/pve/EKONOMI_65.mjs', 'oyun-son']):
        raise ValueError(f'Hatalı koşu kaydı: {label}')


def check_checkpoint(output, checkpoint, identity, job):
    label = job[0]
    if not regular_file(checkpoint):
        raise ValueError(f'Geçersiz kayıt noktası dosyası: {label}')
    proof = strict_json(checkpoint.read_text())
    expected = {f'{label}.{ext}' for ext in ('jsonl', 'receipt.json', 'stderr', 'execution.json')}
    if (not isinstance(proof, dict) or set(proof) != {'identity', 'job', 'files'}
        or proof['identity'] != identity or proof['job'] != list(job)
        or not isinstance(proof['files'], dict) or set(proof['files']) != expected):
        raise ValueError(f'Bozuk defter kayıt noktası kimliği/dosya kümesi: {label}')
    for name, digest in proof['files'].items():
        path = output / name
        if (not isinstance(digest, str) or re.fullmatch(r'[0-9a-f]{64}', digest) is None
            or not regular_file(path) or sha(path) != digest):
            raise ValueError(f'Bozuk defter kayıt noktası dosyası: {name}')
    check_outputs(output, job)


def run(output, humans, identity, node, job):
    label, server, tier, days, seed, swapped = job
    checkpoint = output / f'{label}.proof.json'
    if checkpoint.exists() or checkpoint.is_symlink():
        check_checkpoint(output, checkpoint, identity, job)
        print(f'{label}: doğrulanan kayıt noktası', flush=True)
        return True

    for stale in output.glob(f'{label}-*'):
        if stale.is_symlink():
            raise ValueError(f'Beklenmeyen geçici simgesel bağlantı: {stale.name}')
        if stale.is_dir():
            shutil.rmtree(stale)
    attempt = Path(tempfile.mkdtemp(prefix=f'{label}-', dir=output))
    ledger, receipt, stderr = (attempt / f'{label}.{ext}' for ext in ('jsonl', 'receipt.json', 'stderr'))
    command = [node, '--experimental-default-type=module', 'test/pve/EKONOMI_65.mjs', 'oyun-son']
    settings = {'H1_HUMANS': str(humans), 'H1_SERVER': server, 'H1_LEDGER': str(ledger),
                'H1_ROUTE_ONLY': str(int(label.startswith('route-'))),
                'PATHS': 'sur', 'TIERS': str(tier), 'DAYS': str(days), 'POLICY_CAP': '70',
                'SEED_OFFSET': str(seed), 'SWAP_FACTION': str(swapped), 'TZ': 'UTC', 'LC_ALL': 'C.UTF-8'}
    clean_env = {'PATH': os.defpath, **settings}
    with receipt.open('wb') as out, stderr.open('wb') as err:
        rc = subprocess.run(command, cwd=ROOT, env=clean_env, stdout=out, stderr=err).returncode
    execution = attempt / f'{label}.execution.json'
    save(execution, {'command': command, 'settings': settings, 'exit': rc})
    print(f'{label}: rc={rc}', flush=True)
    if rc:
        return False
    check_outputs(attempt, job)
    for file in (ledger, receipt, stderr, execution):
        file.replace(output / file.name)
    attempt.rmdir()
    save(checkpoint, {'identity': identity, 'job': job,
                      'files': {f.name: sha(output / f.name) for f in (ledger, receipt, stderr, execution)}})
    return True


def check_human_pool(humans, jobs):
    pool = strict_json(humans.read_text())
    if not isinstance(pool, dict) or pool.get('bots') is not False or not isinstance(pool.get('rows'), list):
        raise ValueError('Geçersiz insan katkı havuzu')
    rows = pool['rows']
    if any(j[1] in ('middle', 'high') for j in jobs) and len(rows) < 64:
        raise ValueError('Orta/yüksek profil için en az 64 katkı kaydı gerekli')
    seeds = set()
    for row in rows:
        if (not isinstance(row, dict) or row.get('path') not in ('sur','yaran','agu','nisanci','otaci','bozan','alaz','boran')
            or row.get('faction') not in ('ocak','sancak') or row.get('gear') not in ('standard4','rare7')
            or type(row.get('seed')) is not int or not 0 <= row['seed'] < 2**32 or row['seed'] in seeds
            or type(row.get('damage')) is not int or row['damage'] < 0):
            raise ValueError('Geçersiz/yinelenen insan katkı satırı')
        seeds.add(row['seed'])


# The producer's frozen public developer fixture, not live human accounts or holdout.
def population_rows(path):
    if not regular_file(path):
        raise ValueError('Katkı havuzu normal dosya olmalı')
    pool = strict_json(path.read_text())
    expected = list(itertools.product(('sur','yaran','agu','nisanci','otaci','bozan','alaz','boran'),
                                      ('ocak','sancak'), ('standard4','rare7'), range(4)))
    if (not isinstance(pool, dict) or set(pool) != {'bots','rows'} or pool['bots'] is not False
            or not isinstance(pool['rows'], list) or len(pool['rows']) != len(expected)):
        raise ValueError('Katkı üreticisinin 128 satırlık sözleşmesi karşılanmadı')
    for i, (row, (role, faction, gear, _)) in enumerate(zip(pool['rows'], expected)):
        seed = (1717000001 + i * 2 * 0x9e3779b1) % 2**32
        if (not isinstance(row, dict) or set(row) != {'path','faction','gear','seed','damage'}
                or (row['path'],row['faction'],row['gear']) != (role,faction,gear)
                or type(row['seed']) is not int or row['seed'] != seed
                or type(row['damage']) is not int or not 0 <= row['damage'] < 2**53):
            raise ValueError(f'Katkı üreticisi satır/kimlik uyuşmazlığı: {i}')
    return pool['rows']


def population_inputs():
    shared = ROOT / 'oyun-son/shared'
    if not shared.is_dir():
        raise ValueError('Aday shared kaynak ağacı yok')
    files = [p for p in shared.rglob('*') if p.is_file()]
    if not files:
        raise ValueError('Aday shared kaynak ağacı boş')
    files += [HERE/'b2_h1_population.mjs', HERE/'ortak.mjs', HERE/'PLANS_R33.json']
    if not files or any(not regular_file(p) for p in files):
        raise ValueError('Eksik veya normal olmayan katkı girdisi')
    return {str(p.relative_to(ROOT)): sha(p) for p in sorted(files)}


def population_paths(humans):
    return (humans.with_name(humans.name+'.proof.json'), humans.with_name(humans.name+'.stderr'))


def population_verify(humans, node):
    proof_path, stderr = population_paths(humans)
    population_rows(humans)
    if not regular_file(proof_path) or not regular_file(stderr):
        raise ValueError('Kaynak bağlı katkı makbuzu yok; yeni yol ile --prepare-humans kullan')
    proof = strict_json(proof_path.read_text())
    current = population_inputs()
    version = subprocess.check_output([node,'--version'],text=True).strip()
    if (not isinstance(proof, dict) or set(proof) != {'schema','classification','inputs','commit','node_version','command','cwd','env','exit','rows','seconds','pool_sha256','stderr_sha256'}
            or proof.get('schema') != 'korant-b2-population/1'
            or not isinstance(proof.get('commit'),str) or re.fullmatch(r'[0-9a-f]{40}',proof['commit']) is None
            or type(proof.get('seconds')) not in (int,float) or not math.isfinite(proof['seconds']) or proof['seconds'] < 0
            or proof.get('classification') != 'developer_fixture_only'
            or proof.get('inputs') != current or proof.get('node_version') != version
            or type(proof.get('exit')) is not int or proof['exit'] != 0
            or proof.get('pool_sha256') != sha(humans) or proof.get('stderr_sha256') != sha(stderr)
            or not isinstance(proof.get('command'), list) or len(proof['command']) != 4
            or not isinstance(proof['command'][0],str) or not proof['command'][0]
            or proof['command'][1:] != ['--experimental-default-type=module','test/pve/b2_h1_population.mjs','oyun-son']
            or proof.get('env') != {'PATH': os.defpath, 'TZ':'UTC','LC_ALL':'C.UTF-8'}
            or proof.get('rows') != 128 or not isinstance(proof.get('cwd'),str) or not proof['cwd']):
        raise ValueError('Katkı makbuzu veya etkin girdiler uyuşmuyor')
    return sha(proof_path)


def population_prepare(humans, node):
    humans.parent.mkdir(parents=True, exist_ok=True)
    proof_path, stderr = population_paths(humans)
    lockpath = humans.with_name(humans.name+'.lock')
    with lockpath.open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        if any(os.path.lexists(p) for p in (humans,proof_path,stderr)):
            population_verify(humans,node)  # no overwrite of existing or partial evidence
            print('POOL_ONLY: mevcut kaynak bağlı havuz doğrulandı', flush=True)
            return
        inputs = population_inputs()
        command = [node,'--experimental-default-type=module','test/pve/b2_h1_population.mjs','oyun-son']
        env = {'PATH':os.defpath,'TZ':'UTC','LC_ALL':'C.UTF-8'}
        version = subprocess.check_output([node,'--version'],text=True).strip()
        commit = subprocess.check_output(['git','rev-parse','HEAD'],cwd=ROOT,text=True).strip()
        with tempfile.TemporaryDirectory(prefix='.population-',dir=humans.parent) as tmp:
            raw, err = Path(tmp)/'pool.json', Path(tmp)/'stderr.txt'
            t0 = time.monotonic()
            with raw.open('wb') as out, err.open('wb') as log:
                rc = subprocess.run(command,cwd=ROOT,env=env,stdout=out,stderr=log).returncode
            if rc:
                raise ValueError(f'Katkı üreticisi RC={rc}: {err.read_text(errors="replace")[-2000:]}')
            population_rows(raw)
            if inputs != population_inputs():
                raise ValueError('Katkı üretimi sırasında etkin kaynak değişti')
            proof = {'schema':'korant-b2-population/1','classification':'developer_fixture_only',
                     'inputs':inputs,'commit':commit,'node_version':version,'command':command,
                     'cwd':str(ROOT),'env':env,'exit':rc,'rows':128,'seconds':time.monotonic()-t0,
                     'pool_sha256':sha(raw),'stderr_sha256':sha(err)}
            raw.replace(humans)
            err.replace(stderr)
            save(proof_path,proof)
        population_verify(humans,node)
        print('POOL_ONLY: 128 geliştirici katkı satırı ve kaynak makbuzu hazır',flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    parser.add_argument('humans', type=Path)
    parser.add_argument('--jobs', type=int, default=3, help='paralel işçi (0 = otomatik CPU)')
    parser.add_argument('--max-jobs', type=int, default=0, help='bu çağrıda yeni koşulacak en çok iş (0 = sınırsız)')
    parser.add_argument('--time-budget', type=float, default=0.0, help='yumuşak süre bütçesi, sn (0 = sınırsız)')
    parser.add_argument('--prepare-humans', action='store_true', help='yalnız adaydan gerçek geliştirici katkı havuzunu üret/doğrula; defter koşusu yapma')
    parser.add_argument('--only', help='yalnız teşhis: virgüllü etiket listesi (ör. low-0,route-1431000001)')
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--route-only', action='store_true')
    mode.add_argument('--profiles-only', action='store_true')
    args = parser.parse_args()
    if args.jobs < 0 or args.max_jobs < 0 or not math.isfinite(args.time_budget) or args.time_budget < 0:
        parser.error('--jobs/--max-jobs/--time-budget sonlu ve negatif olmayan değerler olmalı')
    node = shutil.which('node')
    if not node:
        parser.error('Node.js gerekli')
    workers = min(os.cpu_count() or 2, 8) if args.jobs == 0 else args.jobs
    output, humans = args.output.resolve(), args.humans.resolve()
    if args.prepare_humans:
        try:
            population_prepare(humans,node)
        except (OSError, ValueError, subprocess.CalledProcessError) as exc:
            parser.error(f'Katkı havuzu üretimi: {exc}')
        return 0
    output.mkdir(parents=True, exist_ok=True)
    profiles = [(f'{s}-{t}', s, t, 365, LEDGER_SEED, 0)
                for s, t in itertools.product(('low', 'middle', 'high'), range(4))]
    routes = [(f'route-{seed}', 'low', 0, 65, seed, i % 2) for i, seed in enumerate(ROUTE_SEEDS)]
    source = [*[p for p in ROOT.joinpath('oyun-son/shared').rglob('*') if p.is_file()],
              HERE / 'EKONOMI_65.mjs', HERE / 'b2_h1_ledger.mjs', HERE / 'ortak.mjs',
              HERE / 'PLANS_R33.json', HERE / 'b2_ekonomi.py', HERE / 'b2_h1_ledger_ozet.py',
              HERE / 'b2_h1_population.mjs',
              Path(__file__).resolve()]
    jobs = routes if args.route_only else profiles if args.profiles_only else profiles + routes
    if args.only is not None:
        istenen = [x.strip() for x in args.only.split(',') if x.strip()]
        if not istenen or len(istenen) != len(set(istenen)):
            parser.error('--only boş veya yinelenen etiket içeremez')
        mevcut_etiket = {j[0] for j in jobs}
        bilinmeyen = [x for x in istenen if x not in mevcut_etiket]
        if bilinmeyen:
            parser.error(f'Bilinmeyen etiket(ler): {bilinmeyen}')
        istenen_kume = set(istenen)
        jobs = [j for j in jobs if j[0] in istenen_kume]
    if not jobs:
        parser.error('Hiçbir iş seçilmedi')
    try:
        check_human_pool(humans, jobs)
        pool_proof = population_verify(humans,node) if any(j[1] in ('middle','high') for j in jobs) else None
    except (OSError, ValueError, subprocess.CalledProcessError) as exc:
        parser.error(f'İnsan havuzu: {exc}')
    manifest = {'jobs': [list(job) for job in jobs],
                'only': sorted(j[0] for j in jobs) if args.only else None,
                'human_pool_sha256': sha(humans),
                'human_pool_proof_sha256': pool_proof,
                'node': subprocess.check_output([node, '--version'], text=True).strip(),
                'inputs': {str(p.relative_to(ROOT)): sha(p) for p in sorted(source)}}
    record = output / 'manifest.json'
    with (output / 'run.lock').open('a') as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            parser.error('Bu çıktı dizininde koşu zaten çalışıyor')
        if record.exists() and json.loads(record.read_text()) != manifest:
            parser.error('Girdiler değişti. Farklı bir çıktı dizini kullan.')
        save(record, manifest)
        identity = sha(record)
        hazir = [j for j in jobs if os.path.lexists(output / f'{j[0]}.proof.json')]
        kalan_isler = [j for j in jobs if not os.path.lexists(output / f'{j[0]}.proof.json')]
        passed = []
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
                    passed.extend(pool.map(lambda job: run(output, humans, identity, node, job), hazir))
                if all(passed) and kalan_isler:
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
                            job = kalan_isler[idx]
                            idx += 1
                            started += 1
                            aktif[pool.submit(run, output, humans, identity, node, job)] = job
                        if not aktif:
                            break
                        done, _ = wait(aktif, return_when=FIRST_COMPLETED)
                        for fut in done:
                            aktif.pop(fut)
                            passed.append(fut.result())
        finally:
            for sig, prev in old_sig.items():
                try:
                    signal.signal(sig, prev)
                except ValueError:
                    pass
    if len(passed) < len(jobs) and all(passed) and stop_ev.is_set():
        return DURAKLATILDI
    return int(not (len(passed) == len(jobs) and all(passed)))


if __name__ == '__main__':
    raise SystemExit(main())
