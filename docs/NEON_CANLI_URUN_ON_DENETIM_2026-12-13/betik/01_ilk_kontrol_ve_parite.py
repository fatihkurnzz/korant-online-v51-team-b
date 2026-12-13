#!/usr/bin/env python3
"""
Step 3: Mandatory First Gate (Real Chrome/Playwright + unmodified sunucu.mjs + PostgreSQL 16 + P8U-001 Parity & Negative Tests).
Never modifies product files. Writes raw evidence under docs/NEON_CANLI_URUN_ON_DENETIM_2026-12-13/kanit/01_ilk_kontrol/.
"""
import hashlib
import json
import os
import shutil
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright

REPO = Path('/home/antigravity/fatihkurnzz/korant-online-v51-team-b')
RUNTIME = Path('/tmp/korant_runtime')
OUT_DIR = REPO / 'docs/NEON_CANLI_URUN_ON_DENETIM_2026-12-13/kanit/01_ilk_kontrol'
OUT_DIR.mkdir(parents=True, exist_ok=True)
DB_URL = 'postgres://korant_audit:korant_audit@127.0.0.1:5432/korant_neon_audit'
PORT = 18081
BASE_URL = f'http://127.0.0.1:{PORT}/'


def sha256_file(p: Path) -> str:
    h = hashlib.sha256()
    with p.open('rb') as f:
        for chunk in iter(lambda: f.read(65536), b''):
            h.update(chunk)
    return h.hexdigest()


def run_cmd(cmd, cwd=None):
    p = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True)
    return {'rc': p.returncode, 'stdout': p.stdout, 'stderr': p.stderr}


def wait_port(host, port, timeout=15.0):
    t0 = time.time()
    while time.time() - t0 < timeout:
        try:
            with socket.create_connection((host, port), timeout=1.0):
                return True
        except OSError:
            time.sleep(0.2)
    return False


def main():
    report = {
        'pinned_product_sha': 'bd6491aca9c1eabffa1282868ceeeb4df7bd1720',
        'chrome_policies': {},
        'published_manifest': {},
        'paket_taze': {},
        'build_id': None,
        'negative_tests': {},
        'gate1_live_browser': {},
        'pg_check': {},
    }

    # 1. Chrome managed policy check (read-only)
    for pol_path in [
        '/etc/opt/chrome/policies/managed/antigravity-devbox-ca.json',
        '/etc/chromium/policies/managed/antigravity-devbox-ca.json',
    ]:
        p = Path(pol_path)
        if p.exists():
            txt = p.read_text(encoding='utf-8')
            data = json.loads(txt)
            report['chrome_policies'][pol_path] = {
                'exists': True,
                'sha256': sha256_file(p),
                'keys': list(data.keys()),
                'has_URLBlocklist': 'URLBlocklist' in data,
            }
        else:
            report['chrome_policies'][pol_path] = {'exists': False}

    # 2. Full published tree manifest (all files in oyun-son except _tasarim)
    oyun_son = RUNTIME / 'oyun-son'
    manifest_lines = []
    total_bytes = 0
    file_count = 0
    for root, dirs, files in os.walk(oyun_son):
        dirs[:] = sorted(d for d in dirs if not (Path(root) == oyun_son and d == '_tasarim'))
        for fn in sorted(files):
            fp = Path(root) / fn
            rel = fp.relative_to(oyun_son).as_posix()
            digest = sha256_file(fp)
            sz = fp.stat().st_size
            total_bytes += sz
            file_count += 1
            manifest_lines.append(f'{digest}  {sz}  {rel}')
    manifest_path = OUT_DIR / 'yayin_agaci_manifest.sha256'
    manifest_path.write_text('\n'.join(manifest_lines) + '\n', encoding='utf-8')
    report['published_manifest'] = {
        'file_count': file_count,
        'total_bytes': total_bytes,
        'manifest_sha256': sha256_file(manifest_path),
        'excluded_dir': '_tasarim',
    }

    # 3. paket_taze.mjs & buildId
    pt = run_cmd(['node', str(RUNTIME / 'test/statik/paket_taze.mjs'), str(oyun_son)], cwd=str(RUNTIME))
    report['paket_taze'] = {'rc': pt['rc'], 'parsed': json.loads(pt['stdout'])}
    bid = run_cmd([
        'node', '-e',
        f"import('{RUNTIME / 'sunucu/sunucu.mjs'}').then(m => console.log(m.buildId('{oyun_son}')))"
    ])
    build_id = bid['stdout'].strip()
    report['build_id'] = build_id

    # 4. Negative parity tests (P8U-001)
    neg_dir = Path('/tmp/korant_neg_test')
    if neg_dir.exists():
        shutil.rmtree(neg_dir)
    shutil.copytree(oyun_son, neg_dir / 'oyun-son')
    shutil.copytree(RUNTIME / 'tools', neg_dir / 'tools')
    # 4a. Mutate 1 byte in pk-oyun-*.js
    pk_oyun = sorted((neg_dir / 'oyun-son/js').glob('pk-oyun-*.js'))[0]
    orig_oyun = pk_oyun.read_bytes()
    pk_oyun.write_bytes(orig_oyun + b' ')
    pt_neg_js = run_cmd(['node', str(RUNTIME / 'test/statik/paket_taze.mjs'), str(neg_dir / 'oyun-son')], cwd=str(neg_dir))
    bid_neg_js = run_cmd([
        'node', '-e',
        f"import('{RUNTIME / 'sunucu/sunucu.mjs'}').then(m => console.log(m.buildId('{neg_dir / 'oyun-son'}')))"
    ])
    report['negative_tests']['mutated_js_bundle'] = {
        'target': pk_oyun.name,
        'paket_taze_rc': pt_neg_js['rc'],
        'paket_taze_out': json.loads(pt_neg_js['stdout']),
        'build_id_changed': bid_neg_js['stdout'].strip() != build_id,
        'new_build_id': bid_neg_js['stdout'].strip(),
    }
    pk_oyun.write_bytes(orig_oyun)

    # 4a-2. Mutate 1 byte in pk-stil-*.css
    pk_stil = sorted((neg_dir / 'oyun-son/css').glob('pk-stil-*.css'))[0]
    orig_stil = pk_stil.read_bytes()
    pk_stil.write_bytes(orig_stil + b' ')
    pt_neg_css = run_cmd(['node', str(RUNTIME / 'test/statik/paket_taze.mjs'), str(neg_dir / 'oyun-son')], cwd=str(neg_dir))
    bid_neg_css = run_cmd([
        'node', '-e',
        f"import('{RUNTIME / 'sunucu/sunucu.mjs'}').then(m => console.log(m.buildId('{neg_dir / 'oyun-son'}')))"
    ])
    report['negative_tests']['mutated_css_bundle'] = {
        'target': pk_stil.name,
        'paket_taze_rc': pt_neg_css['rc'],
        'build_id_changed': bid_neg_css['stdout'].strip() != build_id,
        'new_build_id': bid_neg_css['stdout'].strip(),
    }
    pk_stil.write_bytes(orig_stil)

    # 4a-3. Mutate 1 byte in a ?v= versioned asset (svg-veri.js)
    v_asset = neg_dir / 'oyun-son/js/svg-veri.js'
    v_asset.write_bytes(v_asset.read_bytes() + b' ')
    pt_neg_asset = run_cmd(['node', str(RUNTIME / 'test/statik/paket_taze.mjs'), str(neg_dir / 'oyun-son')], cwd=str(neg_dir))
    report['negative_tests']['mutated_versioned_asset'] = {
        'target': 'js/svg-veri.js',
        'paket_taze_rc': pt_neg_asset['rc'],
        'hata_count': len(json.loads(pt_neg_asset['stdout']).get('hata', [])),
    }

    # 4b. Unused port connection failure
    try:
        urllib.request.urlopen('http://127.0.0.1:18999/', timeout=2)
        report['negative_tests']['unused_port'] = {'failed_as_expected': False}
    except Exception as ex:
        report['negative_tests']['unused_port'] = {'failed_as_expected': True, 'error': str(ex)}

    # Clean PG database for Gate 1
    run_cmd([
        'env', 'PGPASSWORD=korant_audit',
        'psql', '-h', '127.0.0.1', '-U', 'korant_audit', '-d', 'korant_neon_audit',
        '-c', 'DROP TABLE IF EXISTS dd_players, dd_docs, dd_meta;'
    ])

    # 5. Start unmodified sunucu.mjs with PostgreSQL 16
    srv_log_path = OUT_DIR / 'sunucu_gate1.log'
    srv_log = srv_log_path.open('w', encoding='utf-8')
    env = os.environ.copy()
    env['DATABASE_URL'] = DB_URL
    env['PORT'] = str(PORT)
    env['DD_BOTS'] = '0'
    srv_proc = subprocess.Popen(
        ['node', str(RUNTIME / 'sunucu/sunucu.mjs')],
        cwd=str(RUNTIME / 'sunucu'),
        env=env,
        stdout=srv_log,
        stderr=subprocess.STDOUT,
        text=True,
    )
    try:
        if not wait_port('127.0.0.1', PORT, timeout=15.0):
            raise RuntimeError('Server did not open port in time')

        # 5a. Launch real Google Chrome via Playwright
        net_events = []
        console_events = []
        page_errors = []
        req_failed = []

        with sync_playwright() as p:
            browser = p.chromium.launch(
                executable_path='/usr/bin/google-chrome',
                headless=True,
                args=['--no-sandbox', '--disable-dev-shm-usage'],
            )
            ctx = browser.new_context(
                viewport={'width': 880, 'height': 406},
                has_touch=True,
                is_mobile=True,
                locale='tr-TR',
                service_workers='block',
            )
            page = ctx.new_page()
            page.on('console', lambda m: console_events.append({
                'type': m.type,
                'text': m.text,
                'location': m.location,
            }))
            page.on('pageerror', lambda e: page_errors.append(str(e)))
            page.on('requestfailed', lambda r: req_failed.append({'url': r.url, 'method': r.method, 'failure': r.failure}))
            page.on('response', lambda r: net_events.append({
                'url': r.url,
                'method': r.request.method,
                'status': r.status,
                'content_encoding': r.headers.get('content-encoding', ''),
                'content_type': r.headers.get('content-type', ''),
            }))

            page.goto(BASE_URL, wait_until='domcontentloaded')
            start_btn = page.locator('#loading .sv-go, #loading .ld-go')
            start_btn.wait_for(state='visible', timeout=15000)

            dd_local = page.evaluate('window.DD_LOCAL')
            dd_paket = page.evaluate('window.DD_PAKET')
            ua = page.evaluate('navigator.userAgent')
            vp = page.evaluate('({w: window.innerWidth, h: window.innerHeight, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth})')
            dom_before_click = page.evaluate('({hasLoading: !!document.getElementById("loading"), btnText: document.querySelector("#loading .sv-go, #loading .ld-go")?.innerText?.trim()})')

            # Real click on "Oyuna gir"
            start_btn.click()
            page.locator('#giris').wait_for(state='visible', timeout=15000)
            page.locator('#giris [data-m="register"]').click()
            page.locator('#giris input[name="user"]').fill('neon_gate_01')
            page.locator('#giris input[name="pass"]').fill('AuditPass1')
            page.locator('#giris input[name="pass2"]').fill('AuditPass1')
            page.locator('#giris button.gr-go').click()

            # Wait for #olz (character creation)
            page.locator('#olz, #tksel').wait_for(state='visible', timeout=15000)
            page.wait_for_timeout(1200)

            # Create character cleanly first so /api/act ping also works
            page.locator('#olzname').fill('GateBir')
            page.locator('#olzgo').click()
            page.locator('#tksel').wait_for(state='visible', timeout=15000)
            page.wait_for_timeout(800)

            dom_after_reg = page.evaluate('({hasGiris: !!document.getElementById("giris"), hasOlz: !!document.getElementById("olz"), hasTksel: !!document.getElementById("tksel"), bodyLen: document.body.innerText.length})')
            gate1_console_errors = [c for c in console_events if c['type'] == 'error' and 'favicon.ico' not in (c.get('location') or {}).get('url', '')]
            gate1_favicon_404 = [c for c in console_events if c['type'] == 'error' and 'favicon.ico' in (c.get('location') or {}).get('url', '')]
            gate1_page_errors = list(page_errors)
            gate1_failed_http = [n for n in net_events if n['status'] >= 400 and 'favicon.ico' not in n['url']]

            # 4c. Live Stale Build Negative Test (HTTP 409 + real Chromium #gvlock.gv-stale)
            token = page.evaluate('localStorage.getItem("dd_token_v1")')
            req_stale = urllib.request.Request(
                f'http://127.0.0.1:{PORT}/api/act',
                data=json.dumps({'type': 'ping'}).encode('utf-8'),
                headers={
                    'Content-Type': 'application/json',
                    'Authorization': f'Bearer {token}',
                    'X-DD-Build': 'stale0000000',
                },
                method='POST',
            )
            stale_http = {}
            try:
                urllib.request.urlopen(req_stale, timeout=5)
                stale_http = {'status': 200}
            except urllib.error.HTTPError as he:
                stale_http = {'status': he.code, 'body': json.loads(he.read().decode('utf-8'))}

            # Trigger stale in real browser by entering game with X-DD-Build: stale0000000 on /api/char
            def inject_stale(route):
                headers = dict(route.request.headers)
                headers['x-dd-build'] = 'stale0000000'
                route.continue_(headers=headers)

            page.route('**/api/char', inject_stale)
            page.locator('#tkenter').click()
            page.locator('#gvlock.gv-stale').wait_for(state='visible', timeout=8000)
            gv_rendered = True
            gv_text = page.locator('#gvlock').inner_text()

            report['negative_tests']['stale_build_409_and_gvlock'] = {
                'http_direct': stale_http,
                'browser_gvlock_rendered': gv_rendered,
                'gvlock_title': gv_text.splitlines()[0] if gv_text else '',
            }

            report['gate1_live_browser'] = {
                'url': BASE_URL,
                'viewport': vp,
                'user_agent': ua,
                'DD_LOCAL': dd_local,
                'DD_PAKET': dd_paket,
                'dom_before_click': dom_before_click,
                'dom_after_reg': dom_after_reg,
                'console_errors_excluding_favicon': gate1_console_errors,
                'favicon_404_count': len(gate1_favicon_404),
                'page_errors': gate1_page_errors,
                'failed_http': gate1_failed_http,
                'request_failed': req_failed,
            }
            ctx.close()
            browser.close()

        # Verify PG persistence directly
        pg_q = run_cmd([
            'env', 'PGPASSWORD=korant_audit',
            'psql', '-h', '127.0.0.1', '-U', 'korant_audit', '-d', 'korant_neon_audit',
            '-t', '-A', '-c', "SELECT coll, id, ver FROM dd_docs ORDER BY coll, id;"
        ])
        pg_p = run_cmd([
            'env', 'PGPASSWORD=korant_audit',
            'psql', '-h', '127.0.0.1', '-U', 'korant_audit', '-d', 'korant_neon_audit',
            '-t', '-A', '-c', "SELECT id, name_key, ver FROM dd_players ORDER BY id;"
        ])
        report['pg_check'] = {'rc': pg_q['rc'], 'docs_rows': pg_q['stdout'].strip().splitlines(), 'players_rows': pg_p['stdout'].strip().splitlines()}

    finally:
        srv_proc.terminate()
        try:
            srv_proc.wait(timeout=5)
        except subprocess.TimeoutExpired:
            srv_proc.kill()
        srv_log.close()

    (OUT_DIR / 'network_gate1.jsonl').write_text('\n'.join(json.dumps(x, ensure_ascii=False) for x in net_events) + '\n', encoding='utf-8')
    (OUT_DIR / 'console_gate1.jsonl').write_text('\n'.join(json.dumps(x, ensure_ascii=False) for x in console_events) + '\n', encoding='utf-8')
    (OUT_DIR / 'gate1_rapor.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

    ok = (
        report['paket_taze']['rc'] == 0
        and report['negative_tests']['mutated_js_bundle']['paket_taze_rc'] == 1
        and report['negative_tests']['mutated_js_bundle']['build_id_changed']
        and report['negative_tests']['mutated_css_bundle']['paket_taze_rc'] == 1
        and report['negative_tests']['mutated_css_bundle']['build_id_changed']
        and report['negative_tests']['mutated_versioned_asset']['paket_taze_rc'] == 1
        and report['negative_tests']['unused_port']['failed_as_expected']
        and report['negative_tests']['stale_build_409_and_gvlock']['http_direct'].get('status') == 409
        and report['negative_tests']['stale_build_409_and_gvlock']['browser_gvlock_rendered'] is True
        and report['gate1_live_browser']['DD_LOCAL'] is False
        and report['gate1_live_browser']['dom_after_reg']['hasTksel'] is True
        and len(report['gate1_live_browser']['console_errors_excluding_favicon']) == 0
        and len(report['gate1_live_browser']['page_errors']) == 0
        and len(report['pg_check']['docs_rows']) >= 3
        and len(report['pg_check']['players_rows']) >= 1
    )
    print(json.dumps({
        'gate1_ok': ok,
        'build_id': build_id,
        'file_count': file_count,
        'total_bytes': total_bytes,
        'pg_docs': len(report['pg_check']['docs_rows']),
        'pg_players': len(report['pg_check']['players_rows']),
        'stale_http_status': report['negative_tests']['stale_build_409_and_gvlock']['http_direct'].get('status'),
        'stale_gvlock': report['negative_tests']['stale_build_409_and_gvlock']['browser_gvlock_rendered'],
        'console_errors_excl_favicon': len(report['gate1_live_browser']['console_errors_excluding_favicon']),
        'favicon_404_count': report['gate1_live_browser']['favicon_404_count'],
    }, ensure_ascii=False))
    sys.exit(0 if ok else 1)


if __name__ == '__main__':
    main()
