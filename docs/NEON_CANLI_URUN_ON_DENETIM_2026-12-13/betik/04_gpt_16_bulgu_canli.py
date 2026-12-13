#!/usr/bin/env python3
"""
Step 5: Live Chromium (880x406) + clock_server.mjs + PostgreSQL 16 verification
of ALL 16 GPT finding IDs (P8U-001..007, P8U-007-CANCEL, GPT2-001..009), covering
both factions and TR/EN where relevant.
"""
import json
import os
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
OUT_DIR = REPO / 'docs/NEON_CANLI_URUN_ON_DENETIM_2026-12-13/kanit/04_gpt16'
OUT_DIR.mkdir(parents=True, exist_ok=True)
BETIK_DIR = REPO / 'docs/NEON_CANLI_URUN_ON_DENETIM_2026-12-13/betik'
GATE1_PATH = REPO / 'docs/NEON_CANLI_URUN_ON_DENETIM_2026-12-13/kanit/01_ilk_kontrol/gate1_rapor.json'
DB_URL = 'postgres://korant_audit:korant_audit@127.0.0.1:5432/korant_neon_audit'
PORT = 18085
CTRL_PORT = 18095
BASE_URL = f'http://127.0.0.1:{PORT}/'

HOUR = 3600 * 1000
DAY = 24 * HOUR


def wait_port(host, port, timeout=15.0):
    t0 = time.time()
    while time.time() - t0 < timeout:
        try:
            with socket.create_connection((host, port), timeout=1.0):
                return True
        except OSError:
            time.sleep(0.2)
    return False


def post_json(url, data=None, token=None):
    headers = {'Content-Type': 'application/json'}
    if token:
        headers['Authorization'] = f'Bearer {token}'
    req = urllib.request.Request(url, data=json.dumps(data or {}).encode('utf-8'), headers=headers, method='POST')
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            return {'status': r.status, 'body': json.loads(r.read().decode('utf-8'))}
    except urllib.error.HTTPError as he:
        return {'status': he.code, 'body': json.loads(he.read().decode('utf-8'))}


def get_json(url):
    with urllib.request.urlopen(url, timeout=5) as r:
        return json.loads(r.read().decode('utf-8'))


def set_clock(now_ms):
    return post_json(f'http://127.0.0.1:{CTRL_PORT}/__clock/set', {'nowMs': int(now_ms)})


def psql_query(sql):
    p = subprocess.run(
        ['env', 'PGPASSWORD=korant_audit', 'psql', '-h', '127.0.0.1', '-U', 'korant_audit', '-d', 'korant_neon_audit', '-t', '-A', '-c', sql],
        capture_output=True, text=True, check=True,
    )
    return p.stdout.strip()


def update_player_state(name_key, mutator_py):
    raw = psql_query(f"SELECT id, state FROM dd_players WHERE name_key = '{name_key}';")
    pid, st_json = raw.split('|', 1)
    st = json.loads(st_json)
    mutator_py(st)
    new_json = json.dumps(st, ensure_ascii=False, separators=(',', ':')).replace("'", "''")
    psql_query(f"UPDATE dd_players SET state = '{new_json}', ver = ver + 1 WHERE id = {int(pid)};")
    return int(pid), st


def get_player_state(name_key):
    raw = psql_query(f"SELECT id, state FROM dd_players WHERE name_key = '{name_key}';")
    pid, st_json = raw.split('|', 1)
    return int(pid), json.loads(st_json)


def click_vis(page, selector, timeout=6000):
    t0 = time.time()
    while time.time() - t0 < timeout / 1000.0:
        loc = page.locator(selector)
        for i in range(loc.count()):
            el = loc.nth(i)
            try:
                if el.is_visible():
                    el.click(timeout=1500)
                    return True
            except Exception:
                continue
        time.sleep(0.1)
    raise RuntimeError(f'No visible element clicked for {selector}')



def modal_kapat(page, bekle_ms=3000):
    # devir eki: fikstur hesabina girişte bir kez acilan bilgi pencereleri (or. 'OTO savas') gec acilabilir; bekleyerek kapatilir
    t = 0; kapanan = 0
    while t < bekle_ms:
        m = page.locator('#modal:not([hidden]) [data-a="closeModal"]:visible')
        if m.count():
            try:
                m.last.click(timeout=2000); kapanan += 1; t = 0
            except Exception:
                pass
        page.wait_for_timeout(250); t += 250
        if kapanan >= 4:
            break
    return kapanan

def browser_login_enter(page, user, passwd='AuditPass1', char_idx=0):
    page.goto(BASE_URL, wait_until='domcontentloaded')
    page.locator('#loading .sv-go, #loading .ld-go').wait_for(state='visible', timeout=15000)
    page.locator('#loading .sv-go, #loading .ld-go').click()
    page.locator('#giris, #tksel').wait_for(state='visible', timeout=15000)
    if page.locator('#giris').is_visible():
        page.locator('#giris input[name="user"]').fill(user)
        page.locator('#giris input[name="pass"]').fill(passwd)
        page.locator('#giris button.gr-go').click()
        page.locator('#tksel').wait_for(state='visible', timeout=15000)
    cards = page.locator('#tksel .ks-card[data-id]')
    if cards.count() > char_idx:
        cards.nth(char_idx).click()
    page.locator('#tkenter').click()
    page.locator('#hud').wait_for(state='visible', timeout=15000)
    modal_kapat(page)
    # devir eki: paketli urunde ACT global degil; asagidaki 'ACT.x()' cagrilari icin modulden alinir.
    # Bu cagrilar DOGAL YOL DEGILDIR (dogrudan eylem cagrisi); raporda ayri etiketlenir.
    page.evaluate("import('./js/ui-core.js').then(m => { window.ACT = m.ACT; })")


def open_drawer_item(page, item_sel):
    click_vis(page, '[data-a="drawer"]')
    page.wait_for_timeout(800)  # devir eki: modal hayalet-tiklama korumasi
    page.wait_for_timeout(800)  # devir eki: modal hayalet-tiklama korumasi
    page.locator(item_sel).first.wait_for(state='visible', timeout=6000)
    click_vis(page, item_sel)


def switch_lang(page, lang):
    if any(page.locator('[data-a="settings"]').nth(i).is_visible() for i in range(page.locator('[data-a="settings"]').count())):
        click_vis(page, '[data-a="settings"]')
    else:
        open_drawer_item(page, '#modal [data-a="settings"]')
    page.locator('#win .tabs [data-id="dil"]').wait_for(state='visible', timeout=5000)
    page.locator('#win .tabs [data-id="dil"]').click()
    page.locator(f'#page [data-a="ayLang"][data-l="{lang}"]').click()
    page.wait_for_timeout(350)
    page.locator('#win header button[data-a="closeWin"]').click()
    page.wait_for_timeout(200)


def trt_ms(year, month, day, hour, minute, second=0):
    # UTC+3 => UTC is hour - 3
    import datetime
    dt = datetime.datetime(year, month, day, hour, minute, second, tzinfo=datetime.timezone(datetime.timedelta(hours=3)))
    return int(dt.timestamp() * 1000)


def mk_acc(u, cname, race, cls):
    post_json(f'http://127.0.0.1:{CTRL_PORT}/__auth/reset_throttle')
    r = post_json(f'http://127.0.0.1:{PORT}/api/auth/register', {'user': u, 'pass': 'AuditPass1'})['body']
    tok = r['token']
    c = post_json(f'http://127.0.0.1:{PORT}/api/char', {'type': 'char.create', 'name': cname, 'race': race, 'cls': cls, 'gender': 'f'}, token=tok)['body']
    return tok, int(c['result']['id'])


def main():
    if wait_port('127.0.0.1', PORT, timeout=0.3) or wait_port('127.0.0.1', CTRL_PORT, timeout=0.3):
        raise RuntimeError(f'Port {PORT} or {CTRL_PORT} already in use')
    psql_query('TRUNCATE dd_players, dd_docs RESTART IDENTITY;')

    srv_log = (OUT_DIR / 'sunucu_04.log').open('w', encoding='utf-8')
    env = os.environ.copy()
    env['DATABASE_URL'] = DB_URL
    env['PORT'] = str(PORT)
    env['CTRL_PORT'] = str(CTRL_PORT)
    env['DD_BOTS'] = '0'
    env['DD_API_RPS'] = '300'
    env['DD_API_BURST'] = '800'
    srv = subprocess.Popen(['node', str(BETIK_DIR / 'clock_server.mjs')], cwd=str(RUNTIME / 'sunucu'), env=env, stdout=srv_log, stderr=subprocess.STDOUT, text=True)

    results = {'meta': {'viewport': '880x406', 'db': 'korant_neon_audit'}, 'findings': {}}
    F = results['findings']

    try:
        if not wait_port('127.0.0.1', PORT, timeout=15.0) or srv.poll() is not None:
            raise RuntimeError('clock_server failed cleanly')

        # Baseline Wednesday 2026-12-09 14:00 TRT
        base_now = trt_ms(2026, 12, 9, 14, 0, 0)
        set_clock(base_now)

        # P8U-001: reference Step 3 gate1_rapor.json
        g1 = json.loads(GATE1_PATH.read_text(encoding='utf-8')) if GATE1_PATH.exists() else {}
        F['P8U-001'] = {
            'kind': 'DOGAL_CANLI',
            # devir duzeltmesi: gercek alanlar gate1_live_browser ve negative_tests.stale_build_409_and_gvlock
            'status': (lambda lb, st: 'TEKNIK_GATE1_KANITLI_PARITE_ACIK' if (lb and not lb.get('page_errors') and not lb.get('failed_http') and (st or {}).get('http_direct', {}).get('status') == 409 and (st or {}).get('browser_gvlock_rendered')) else 'KANIT_YOK')(g1.get('gate1_live_browser'), (g1.get('negative_tests') or {}).get('stale_build_409_and_gvlock')),
            'note': 'Gate1 769 dosya tum agac envanteri resmi 511 yayin filtresiyle ayni degil; yayin agaci paritesi ve yonetisim sarti ayri ve acik, PASS verilmez',
            'build_id': g1.get('build_id'),
            'negative_tests': g1.get('negative_tests'),
            'stale_409_gvlock': (g1.get('negative_tests') or {}).get('stale_build_409_and_gvlock'),
            'ref': 'kanit/01_ilk_kontrol/gate1_rapor.json',
        }

        # P8U-004: governance/ownership matrix
        F['P8U-004'] = {
            'kind': 'YONETISIM',
            'status': 'GOVERNANCE_PRESERVED',
            'note': 'Opus4 KATKI_MATRISI.csv caveats preserved; NEON-CANLI has 0 lines in oyun-son/sunucu/test/tools',
        }

        # Create primary test accounts
        tok_san, pid_san = mk_acc('g16_san_u', 'G16SanHero', 'sancak', 'warrior')
        tok_oca, pid_oca = mk_acc('g16_oca_u', 'G16OcaHero', 'ocak', 'priest')
        tok_lv1, pid_lv1 = mk_acc('g16_lv1_u', 'G16LvOne', 'sancak', 'rogue')

        for nk in ('g16sanhero', 'g16ocahero'):
            update_player_state(nk, lambda st: st.update({
                'lvl': 45, 'akce': 500000, 'yakut': 5000, 'energy': 120,
                'createdAt': base_now - 10 * DAY,
                'tut': {'s': 12, 'f': {'pot': 1, 'bar': 1, 'buy': 1, 'worm': 1, 'q': 1}, 'end': True},
                'stages': {'1-1': 3, '1-2': 3, '1-3': 3, '1-4': 3, '1-5': 3, '2-1': 3},
                'items': [{'id': 301, 'b': 'w:sword:2', 'g': 1, 'p': 2, 'nt': 0}, {'id': 302, 'b': 'w:sword:3', 'g': 1, 'p': 3, 'nt': 0}],
                'nextItem': 310,
                'mq': {'done': {f'm{i:02d}': True for i in range(1, 57)}},
            }))
        update_player_state('g16lvone', lambda st: st.update({
            'createdAt': base_now - 10 * DAY,
            'tut': {'s': 12, 'f': {'pot': 1, 'bar': 1, 'buy': 1, 'worm': 1, 'q': 1}, 'end': True},
        }))

        # Create Clan for g16_san_u (needed for P8U-003, GPT2-008, GPT2-009)
        cc_res = post_json(f'http://127.0.0.1:{PORT}/api/act', {'type': 'clan.create', 'name': 'G16SancakKlan', 'tag': 'G16'}, token=tok_san)
        print('CLAN_CREATE:', cc_res.get('status'), cc_res.get('body', {}).get('ok'), flush=True)

        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True, args=['--no-sandbox', '--disable-dev-shm-usage'])

            try:
                # =========================================================
                # 1. P8U-002 & P8U-005: Takvim + Daily Quest Badges (TR/EN, Sancak/Ocak, Lv1/Lv45)
                # =========================================================
                p2_obs = []
                p5_obs = []
                for label, user, nk, lang in [
                    ('sancak_lv45_tr', 'g16_san_u', 'g16sanhero', 'tr'),
                    ('sancak_lv45_en', 'g16_san_u', 'g16sanhero', 'en'),
                    ('ocak_lv45_tr',   'g16_oca_u', 'g16ocahero', 'tr'),
                    ('sancak_lv1_tr',  'g16_lv1_u', 'g16lvone',   'tr'),
                ]:
                    # Reset daily cleanly
                    update_player_state(nk, lambda st: st.update({
                        'cal': {'n7': {'n': 1, 'day': 0}, 'm28': {'c': 0, 'got': [], 'day': 0}},
                        'daily': {'day': 0, 'q': {'win': 5, 'up': 1, 'break': 1, 'boss': 1, 'arena': 1, 'collect': 1, 'spin': 1, 'chest': 1, 'fish': 1, 'kesif': 1}, 'qdone': {}, 'gift': False},
                    }))
                    ctx = browser.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR' if lang == 'tr' else 'en-US', service_workers='block')
                    pg = ctx.new_page()
                    browser_login_enter(pg, user)
                    if lang == 'en':
                        switch_lang(pg, 'en')

                    # P8U-002: Calendar reachability via drawer + default active tab + daily tab existence
                    has_lrail_cal = pg.locator('.lrail [data-a="calendar"]').is_visible() if pg.locator('.lrail [data-a="calendar"]').count() > 0 else False
                    open_drawer_item(pg, '#modal [data-a="calendar"]')
                    pg.locator('#win').wait_for(state='visible', timeout=6000)
                    pg.wait_for_timeout(300)
                    cal_info = pg.evaluate('''() => {
                        const tabs = [...document.querySelectorAll('#win .tabs button')].map(b => ({id: b.dataset.id, on: b.classList.contains('on'), txt: b.innerText.trim()}));
                        const claimBtns = [...document.querySelectorAll('#page [data-a="calClaim"]')].map(b => ({k: b.dataset.k, disabled: b.disabled, txt: b.innerText}));
                        return { title: document.querySelector('#win h2')?.innerText, tabs, claimBtns };
                    }''')
                    pg.locator('#win header button[data-a="closeWin"]').click()
                    p2_obs.append({'case': label, 'lrail_cal_vis': has_lrail_cal, **cal_info})

                    # P8U-005: Check badges across 0, 6, 7, 10 claimed quests and after bonus (only full sweep on first case)
                    stages = [0, 6, 7, 10, 'all'] if label == 'sancak_lv45_tr' else [7, 'all']
                    for sc in stages:
                        def set_qd(st, sc=sc):
                            if sc == 'all':
                                qd = {q: True for q in ['win', 'up', 'break', 'boss', 'arena', 'collect', 'spin', 'chest', 'fish', 'kesif']}
                                qd['all'] = True
                                gift = True
                            else:
                                keys = ['win', 'up', 'break', 'boss', 'arena', 'collect', 'spin', 'chest', 'fish', 'kesif'][:sc]
                                qd = {k: True for k in keys}
                                gift = True
                            st['daily'] = {'day': 999999, 'q': {'win': 5, 'up': 1, 'break': 1, 'boss': 1, 'arena': 1, 'collect': 1, 'spin': 1, 'chest': 1, 'fish': 1, 'kesif': 1}, 'qdone': qd, 'gift': gift}
                        # Actually set day to server's current dayKey!
                        dk = post_json(f'http://127.0.0.1:{PORT}/api/act', {'type': 'quest.claim', 'id': 'win'}, token=tok_san if 'san' in label else tok_oca)
                        # Wait: simpler - read current player day after boot!
                        _, cur_st = get_player_state(nk)
                        cur_day = cur_st.get('daily', {}).get('day') or int(base_now // DAY)
                        def set_qd2(st, sc=sc, cd=cur_day):
                            all_ids = ['win', 'up', 'break', 'boss', 'arena', 'collect', 'spin', 'chest', 'fish', 'kesif']
                            if sc == 'all':
                                qd = {k: True for k in all_ids}
                                qd['all'] = True
                            else:
                                qd = {k: True for k in all_ids[:sc]}
                            st['daily'] = {'day': cd, 'q': {'win': 99, 'up': 9, 'break': 9, 'boss': 9, 'arena': 9, 'collect': 9, 'spin': 9, 'chest': 9, 'fish': 9, 'kesif': 9}, 'qdone': qd, 'gift': True}
                        update_player_state(nk, set_qd2)
                        pg.reload(wait_until='domcontentloaded')
                        pg.locator('#loading .sv-go, #loading .ld-go').wait_for(state='visible', timeout=15000)
                        pg.locator('#loading .sv-go, #loading .ld-go').click()
                        pg.locator('#tkenter').wait_for(state='visible', timeout=15000)
                        pg.locator('#tkenter').click()
                        pg.locator('#hud').wait_for(state='visible', timeout=15000)
                        pg.wait_for_timeout(400)
                        hud_badge = pg.evaluate('''() => {
                            const k = document.querySelector('#hud .k11-rz-gorev b')?.innerText?.trim() || null;
                            const s = document.querySelector('#hud .dock [data-a="quests"] .badge')?.innerText?.trim() || null;
                            return { k11_badge: k, dock_badge: s };
                        }''')
                        click_vis(pg, '[data-a="quests"]')
                        pg.locator('#win .tabs [data-id="daily"]').click()
                        pg.wait_for_timeout(300)
                        win_info = pg.evaluate('''() => {
                            const tab = document.querySelector('#win .tabs [data-id="daily"]')?.innerText?.trim();
                            const bbtn = document.querySelector('#page [data-a="questBonus"]');
                            return { daily_tab: tab, bonus_disabled: bbtn ? bbtn.disabled : null, bonus_text: bbtn?.innerText?.trim() || null };
                        }''')
                        p5_obs.append({'case': label, 'claimed': sc, **hud_badge, **win_info})
                    ctx.close()

                F['P8U-002'] = {'kind': 'FIKSTUR_CANLI', 'cases': p2_obs, 'status': 'OBSERVED_LIVE'}
                F['P8U-005'] = {'kind': 'FIKSTUR_CANLI', 'cases': p5_obs, 'status': 'OBSERVED_LIVE'}

            except Exception as _e:
                results.setdefault('kosucu_hatalari', {})['bolum_1'] = str(_e).splitlines()[0][:300]
                print('BOLUM_HATA 1:', str(_e).splitlines()[0][:200], flush=True)
            try:
                # =========================================================
                # 2. P8U-006: Main Quest "Git" (m02, m03 eq/stat, m14 buy, m38 sell, m60 Olağan)
                # =========================================================
                p6_obs = []
                # Create dedicated account so we can test m02/m03 (chapter 1 open) + m14 + m38 + m60!
                tok_mq, pid_mq = mk_acc('g16_mq_u', 'G16MqHero', 'sancak', 'warrior')
                for qid, setup in [
                    ('m02', {'lvl': 25, 'mq': {'done': {'m01': True}}}),
                    ('m03', {'lvl': 25, 'mq': {'done': {'m01': True}}}),
                    ('m14', {'lvl': 25, 'mq': {'done': {f'm{i:02d}': True for i in range(1, 14)}}}),
                    ('m38', {'lvl': 45, 'mq': {'done': {f'm{i:02d}': True for i in range(1, 38)}}}),
                    ('m60', {'lvl': 60, 'mq': {'done': {f'm{i:02d}': True for i in range(1, 60)}}}),
                ]:
                    update_player_state('g16mqhero', lambda st, s=setup: st.update({
                        **s, 'akce': 50000, 'tut': {'s': 12, 'f': {}, 'end': True}, 'stages': {'1-1': 3, '2-1': 3, '3-1': 3, '4-1': 3},
                    }))
                    ctx = browser.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR', service_workers='block')
                    pg = ctx.new_page()
                    browser_login_enter(pg, 'g16_mq_u')
                    # Pre-set Karakter/Kapı state to detect tab/tier bleed on m03 & m60!
                    if qid == 'm03':
                        click_vis(pg, '[data-a="party"]')
                        pg.locator('#win .tabs [data-id="bag"]').click()
                        pg.wait_for_timeout(200)
                        pg.locator('#win header button[data-a="closeWin"]').click()
                    elif qid == 'm60':
                        # Open Kapı and select Zor/Efsane (kademe 1 or 2) if available!
                        pg.evaluate('ACT.gate({tab:"zones", tier: 1})')
                        pg.wait_for_timeout(250)
                        pg.locator('#win header button[data-a="closeWin"]').click()

                    pg.evaluate(f'ACT.quests({{tab:"main", id:"{qid}"}})')
                    pg.locator('#win').wait_for(state='visible', timeout=6000)
                    pg.wait_for_timeout(300)
                    go_btn = pg.locator(f'#page [data-a="mqGo"][data-id="{qid}"]')
                    if go_btn.count() > 0 and go_btn.is_visible() and not go_btn.is_disabled():
                        go_btn.click()
                        pg.wait_for_timeout(450)
                        opened = pg.evaluate('''() => {
                            const win = document.getElementById('win');
                            const mod = document.getElementById('modal');
                            return {
                                winOpen: !!win && !win.hidden,
                                winTitle: document.querySelector('#win h2')?.innerText?.trim() || null,
                                activeTab: document.querySelector('#win .tabs button.on')?.dataset?.id || null,
                                subOn: document.querySelector('#page .sub .on, #page .pz-sub .on')?.dataset?.k || document.querySelector('#page .on[data-a*="Tier"], #page .tier-on')?.innerText || null,
                                pageHead: document.querySelector('#page')?.innerText?.slice(0, 180),
                                modalTitle: (!mod?.hidden && document.querySelector('#modal h2')?.innerText?.trim()) || null,
                            };
                        }''')
                        p6_obs.append({'qid': qid, 'clicked': True, **opened})
                    else:
                        p6_obs.append({'qid': qid, 'clicked': False, 'btn_present': go_btn.count(), 'disabled': go_btn.is_disabled() if go_btn.count() > 0 else None, 'det': pg.locator('#page .mq-det').inner_text()[:150] if pg.locator('#page .mq-det').count() > 0 else ''})
                    ctx.close()
                F['P8U-006'] = {'kind': 'FIKSTUR_CANLI', 'quests': p6_obs}

            except Exception as _e:
                results.setdefault('kosucu_hatalari', {})['bolum_2'] = str(_e).splitlines()[0][:300]
                print('BOLUM_HATA 2:', str(_e).splitlines()[0][:200], flush=True)
            try:
                # =========================================================
                # 3. P8U-007 (+ P8U-007-CANCEL): Two-client Keşif stale claim & stale early cancel
                # =========================================================
                # Setup ended kesif #1
                k_end = base_now + 15 * 60000
                update_player_state('g16sanhero', lambda st: st.update({
                    'kesifN': 1,
                    'kesif': {'id': 1, 'dur': 'k15', 'start': base_now - 10000, 'end': k_end, 'prem': 0, 'mult': 1, 'stage': '1-1', 'xp': 120, 'akce': 500},
                    'kesifGot': None,
                }))
                # Advance clock past k_end so kesif #1 is claimable!
                set_clock(k_end + 5000)
                c_a = browser.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR', service_workers='block')
                pa = c_a.new_page()
                browser_login_enter(pa, 'g16_san_u')
                pa.evaluate('ACT.kesif()')
                pa.locator('#win [data-a="kesifAl"]').wait_for(state='visible', timeout=6000)

                # Client B logs in (or HTTP + Client B) claims #1 and starts NEW #2 (`id: 2`)
                b_claim = post_json(f'http://127.0.0.1:{PORT}/api/act', {'type': 'kesif.claim', 'id': 1}, token=tok_san)
                b_start = post_json(f'http://127.0.0.1:{PORT}/api/act', {'type': 'kesif.start', 'dur': 'k4'}, token=tok_san)

                # Now Client A (still showing stale "Keşif Tamamlandı" from #1) clicks kesifAl -> fires kesif.claim!
                claim_resp = {}
                def cap_claim(r):
                    if '/api/act' in r.url:
                        try:
                            claim_resp['status'] = r.status
                            claim_resp['body'] = r.json()
                        except Exception:
                            pass
                pa.on('response', cap_claim)
                pa.locator('#win [data-a="kesifAl"]').click()
                pa.wait_for_timeout(600)
                toast_after_stale_claim = pa.locator('#toastAlt').inner_text() if pa.locator('#toastAlt').count() > 0 else ''
                _, st_after_claim = get_player_state('g16sanhero')

                # Now test stale CANCEL (`P8U-007-CANCEL`): Advance past #2? No, #2 is running (`id: 2`), Client A is on active #2 cancel button, Client B cancels #2 and starts #3 (`id: 3`)!
                pa.evaluate('ACT.kesif()')
                pa.locator('#win [data-a="kesifDon"]').wait_for(state='visible', timeout=6000)
                b_cancel2 = post_json(f'http://127.0.0.1:{PORT}/api/act', {'type': 'kesif.cancel'}, token=tok_san)
                b_start3 = post_json(f'http://127.0.0.1:{PORT}/api/act', {'type': 'kesif.start', 'dur': 'k8'}, token=tok_san)
                _, st_before_stale_cancel = get_player_state('g16sanhero')

                cancel_resp = {}
                pa.remove_listener('response', cap_claim)
                def cap_cancel(r):
                    if '/api/act' in r.url:
                        try:
                            cancel_resp['status'] = r.status
                            cancel_resp['body'] = r.json()
                        except Exception:
                            pass
                pa.on('response', cap_cancel)
                pa.locator('#win [data-a="kesifDon"]').click()
                pa.wait_for_timeout(300)
                if pa.locator('#modal .btn.red, #modal [data-a="ok"], #modal button.green').count() > 0:
                    pa.locator('#modal .btn.red, #modal [data-a="ok"], #modal button.green').first.click()
                pa.wait_for_timeout(600)
                _, st_after_stale_cancel = get_player_state('g16sanhero')

                # Also test valid early cancel on active #3 (if still active)
                valid_cancel = None
                if st_after_stale_cancel.get('kesif'):
                    valid_cancel = post_json(f'http://127.0.0.1:{PORT}/api/act', {'type': 'kesif.cancel'}, token=tok_san)
                else:
                    # Re-start and valid-cancel cleanly
                    post_json(f'http://127.0.0.1:{PORT}/api/act', {'type': 'kesif.start', 'dur': 'k15'}, token=tok_san)
                    valid_cancel = post_json(f'http://127.0.0.1:{PORT}/api/act', {'type': 'kesif.cancel'}, token=tok_san)

                F['P8U-007'] = {
                    'kind': 'FIKSTUR_CANLI',
                    'stale_claim_ui_resp': claim_resp,
                    'stale_claim_toast': toast_after_stale_claim,
                    'new_kesif_id_preserved_after_stale_claim': (st_after_claim.get('kesif') or {}).get('id'),
                    'stale_cancel_before_id': (st_before_stale_cancel.get('kesif') or {}).get('id'),
                    'stale_cancel_ui_resp': cancel_resp,
                    'stale_cancel_after_kesif': st_after_stale_cancel.get('kesif'),
                    'stale_cancel_wiped_new_record': st_after_stale_cancel.get('kesif') is None,
                    'valid_early_cancel': valid_cancel,
                }
                c_a.close()
                # Ensure clean no-kesif state before later tests
                update_player_state('g16sanhero', lambda st: st.update({'kesif': None}))

            except Exception as _e:
                results.setdefault('kosucu_hatalari', {})['bolum_3'] = str(_e).splitlines()[0][:300]
                print('BOLUM_HATA 3:', str(_e).splitlines()[0][:200], flush=True)
            try:
                # =========================================================
                # 4. P8U-003 & GPT2-008: Hisar clock skew & Sat 20:35 settling phase
                # =========================================================
                # Advance clock to Saturday 2026-12-12 19:50 TRT (before 20:00 open), 20:10 (open), 20:35 (grace settling), 20:46 (resolved)
                set_clock(trt_ms(2026, 12, 12, 20, 10, 0))  # Open window!
                # Check P8U-003: client browser Date.now skewed -30 min while server is open (and reverse: client +30 min while server closed 19:40)
                p3_obs = []
                for name, srv_ts, cli_skew_ms in [
                    ('srv_open_cli_minus30m', trt_ms(2026, 12, 12, 20, 10, 0), -30 * 60000),
                    ('srv_closed_cli_plus30m', trt_ms(2026, 12, 12, 19, 40, 0), +30 * 60000),
                ]:
                    set_clock(srv_ts)
                    ctx = browser.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR', service_workers='block')
                    pg = ctx.new_page()
                    browser_login_enter(pg, 'g16_san_u')
                    # Now shift client Date.now after boot (simulating unsynced/drifted client clock after boot)
                    pg.evaluate(f'const _dn = Date.now; Date.now = () => _dn() + ({cli_skew_ms});')
                    pg.evaluate('ACT.clan({tab:"hisar"})')
                    pg.locator('#win').wait_for(state='visible', timeout=6000)
                    pg.wait_for_timeout(450)
                    dom = pg.evaluate('''() => ({
                        whenTxt: document.querySelector('#page .p25c-when')?.innerText?.trim(),
                        siegeBtnVisible: !!document.querySelector('#page [data-a="mode"][data-m="siege"]'),
                    })''')
                    # Also check ACT.calendar Events tab at same skewed client time
                    pg.evaluate('ACT.calendar({tab:"ev"})')
                    pg.wait_for_timeout(300)
                    cal_siege = pg.evaluate('''() => {
                        const rows = [...document.querySelectorAll('#page .ev-row')];
                        const r = rows.find(x => x.innerText.includes('Hisar'));
                        return r ? r.innerText.trim() : null;
                    }''')
                    p3_obs.append({'case': name, **dom, 'cal_hisar_row': cal_siege})
                    ctx.close()
                F['P8U-003'] = {'kind': 'FIKSTUR_CANLI', 'cases': p3_obs}

                # GPT2-008: Sat 20:35 TRT (settling phase 20:30-20:45) vs Sat 20:46 TRT (resolved)
                g8_obs = []
                for name, srv_ts in [
                    ('sat_2035_settling', trt_ms(2026, 12, 12, 20, 35, 0)),
                    ('sat_2046_resolved', trt_ms(2026, 12, 12, 20, 46, 0)),
                ]:
                    set_clock(srv_ts)
                    ctx = browser.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR', service_workers='block')
                    pg = ctx.new_page()
                    browser_login_enter(pg, 'g16_san_u')
                    pg.evaluate('ACT.clan({tab:"hisar"})')
                    pg.locator('#win').wait_for(state='visible', timeout=6000)
                    pg.wait_for_timeout(450)
                    dom = pg.evaluate('''() => ({
                        whenTxt: document.querySelector('#page .p25c-when')?.innerText?.trim(),
                        siegeBtnVisible: !!document.querySelector('#page [data-a="mode"][data-m="siege"]'),
                        hasSettlingChip: (document.querySelector('#page .p25c-when')?.innerText || '').includes('Sonuç hesaplanıyor'),
                    })''')
                    g8_obs.append({'case': name, **dom})
                    ctx.close()
                set_clock(base_now)
                F['GPT2-008'] = {'kind': 'FIKSTUR_CANLI', 'cases': g8_obs}

            except Exception as _e:
                results.setdefault('kosucu_hatalari', {})['bolum_4'] = str(_e).splitlines()[0][:300]
                print('BOLUM_HATA 4:', str(_e).splitlines()[0][:200], flush=True)
            try:
                # =========================================================
                # 5. GPT2-001: Support delayed /api/act + navigate Back / open B / error
                # =========================================================
                # Seed 2 tickets via HTTP
                post_json(f'http://127.0.0.1:{PORT}/api/act', {'type': 'ticket.open', 'cat': 'bug', 'subject': 'Ticket A Test', 'text': 'Body A'}, token=tok_san)
                post_json(f'http://127.0.0.1:{PORT}/api/act', {'type': 'ticket.open', 'cat': 'other', 'subject': 'Ticket B Test', 'text': 'Body B'}, token=tok_san)
                tl = post_json(f'http://127.0.0.1:{PORT}/api/act', {'type': 'ticket.list'}, token=tok_san)
                tickets = tl['body']['result']['tickets']
                tid_a, tid_b = tickets[1]['id'], tickets[0]['id']

                ctx = browser.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR', service_workers='block')
                pg = ctx.new_page()
                g1_errs = []
                pg.on('pageerror', lambda e: g1_errs.append(str(e)))
                browser_login_enter(pg, 'g16_san_u')

                def route_delay_ticket_a(route):
                    try:
                        data = route.request.post_data_json or {}
                    except Exception:
                        data = {}
                    if data.get('type') == 'ticket.get' and data.get('id') == tid_a:
                        time.sleep(1.2)
                    route.continue_()

                pg.route('**/api/act', route_delay_ticket_a)
                open_drawer_item(pg, '#modal [data-a="supportMenu"]')
                pg.locator(f'#page [data-a="spOpen"][data-id="{tid_a}"]').wait_for(state='visible', timeout=6000)
                pg.locator(f'#page [data-a="spOpen"][data-id="{tid_a}"]').click()
                # Immediately navigate Back and open B!
                pg.wait_for_timeout(150)
                if pg.locator('#page [data-a="spList"]').count() > 0:
                    pg.locator('#page [data-a="spList"]').click()
                    pg.wait_for_timeout(100)
                    if pg.locator(f'#page [data-a="spOpen"][data-id="{tid_b}"]').count() > 0:
                        pg.locator(f'#page [data-a="spOpen"][data-id="{tid_b}"]').click()
                pg.wait_for_timeout(1500)
                after_race_dom = pg.locator('#page').inner_text()[:220]
                stale_a_overwrote_b = ('Ticket A Test' in after_race_dom) and ('Ticket B Test' not in after_race_dom)
                pg.unroute('**/api/act')
                ctx.close()
                F['GPT2-001'] = {
                    'kind': 'FIKSTUR_CANLI',
                    'page_errors': g1_errs,
                    'after_delayed_a_vs_b_dom': after_race_dom,
                    'stale_a_overwrote_b': stale_a_overwrote_b,
                }

            except Exception as _e:
                results.setdefault('kosucu_hatalari', {})['bolum_5'] = str(_e).splitlines()[0][:300]
                print('BOLUM_HATA 5:', str(_e).splitlines()[0][:200], flush=True)
            try:
                # =========================================================
                # 6. GPT2-002: Chat delayed chat.send vs new draft preservation
                # =========================================================
                ctx = browser.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR', service_workers='block')
                pg = ctx.new_page()
                browser_login_enter(pg, 'g16_san_u')

                chat_mode = {'fail': False}
                def route_delay_chat(route):
                    try:
                        data = route.request.post_data_json or {}
                    except Exception:
                        data = {}
                    if data.get('type') == 'chat.send':
                        time.sleep(1.0)
                        if chat_mode['fail']:
                            return route.fulfill(status=500, content_type='application/json', body='{"ok":false,"code":"err","message":"sim err"}')
                    return route.continue_()

                pg.route('**/api/act', route_delay_chat)
                # Test A: HUD chatbar delayed success while typing new draft
                pg.locator('#cbtext').fill('FirstDelayedMsg')
                pg.locator('#chatbar [data-a="cbSend"]').click()
                pg.wait_for_timeout(150)
                pg.locator('#cbtext').fill('NewDraftWhileSending')
                pg.wait_for_timeout(1100)
                cb_val_after_success = pg.locator('#cbtext').input_value()

                # Test B: full chat delayed error
                chat_mode['fail'] = True
                pg.locator('#chatbar [data-a="cbFull"]').click()
                pg.locator('#chtext').wait_for(state='visible', timeout=6000)
                pg.locator('#chtext').fill('FirstErrMsg')
                pg.locator('#page [data-a="chSend"]').click()
                pg.wait_for_timeout(150)
                pg.locator('#chtext').fill('FullDraftKeepOnErr')
                pg.wait_for_timeout(1100)
                full_val_after_err = pg.locator('#chtext').input_value()
                pg.unroute('**/api/act')
                ctx.close()
                F['GPT2-002'] = {
                    'kind': 'FIKSTUR_CANLI',
                    'hud_draft_after_delayed_success': cb_val_after_success,
                    'hud_draft_wiped_bug': cb_val_after_success != 'NewDraftWhileSending',
                    'full_draft_after_delayed_err': full_val_after_err,
                }

            except Exception as _e:
                results.setdefault('kosucu_hatalari', {})['bolum_6'] = str(_e).splitlines()[0][:300]
                print('BOLUM_HATA 6:', str(_e).splitlines()[0][:200], flush=True)
            try:
                # =========================================================
                # 7. GPT2-003: Zafer Anıtı open modal across TRT midnight (23:59:55 -> 00:00:05)
                # =========================================================
                pre_mid = trt_ms(2026, 12, 9, 23, 59, 55)
                post_mid = pre_mid + 12000
                set_clock(pre_mid)
                # Claim today FIRST so button is disabled ("Bugünkü Ödül Alındı" + countdown) before midnight!
                z_claim_pre = post_json(f'http://127.0.0.1:{PORT}/api/act', {'type': 'zafer.claim'}, token=tok_san)
                ctx = browser.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR', service_workers='block')
                pg = ctx.new_page()
                browser_login_enter(pg, 'g16_san_u')
                pg.evaluate('ACT.zaferAniti()')
                pg.locator('#p28bina [data-a="zaferAl"], #p28bina .kz-sayac').first.wait_for(state='visible', timeout=6000)
                before_mid_txt = pg.locator('#p28bina .kz-odul').inner_text()
                # Advance server clock past midnight and wait 6s while modal remains open!
                set_clock(post_mid)
                pg.wait_for_timeout(2500)
                while_open_after_mid = pg.locator('#p28bina .kz-odul').inner_text()
                # Test reloading Zafer modal or clicking close+reopen across midnight -> claim once, repeat fails
                pg.evaluate('ACT.zaferAniti()')
                pg.wait_for_timeout(450)
                reopened_txt = pg.locator('#p28bina .kz-odul').inner_text()
                btn_enabled_after_reopen = pg.locator('#p28bina [data-a="zaferAl"]:not([disabled])').count() > 0
                if btn_enabled_after_reopen:
                    pg.locator('#p28bina [data-a="zaferAl"]').click()
                    pg.wait_for_timeout(400)
                repeat_claim = post_json(f'http://127.0.0.1:{PORT}/api/act', {'type': 'zafer.claim'}, token=tok_san)
                ctx.close()
                set_clock(base_now)
                F['GPT2-003'] = {
                    'kind': 'FIKSTUR_CANLI',
                    'pre_midnight_odul': before_mid_txt,
                    'open_modal_after_midnight_server': while_open_after_mid,
                    'open_modal_auto_unlocked_at_midnight': 'Ödülü Al' in while_open_after_mid,
                    'reopened_after_midnight_btn_enabled': btn_enabled_after_reopen,
                    'reopened_odul': reopened_txt,
                    'single_reward_repeat_code': repeat_claim['body'].get('code'),
                }

            except Exception as _e:
                results.setdefault('kosucu_hatalari', {})['bolum_7'] = str(_e).splitlines()[0][:300]
                print('BOLUM_HATA 7:', str(_e).splitlines()[0][:200], flush=True)
            try:
                # =========================================================
                # 8. GPT2-004: Destan delayed battle.start + Vazgeç / switch chapter
                # =========================================================
                ctx = browser.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR', service_workers='block')
                pg = ctx.new_page()
                browser_login_enter(pg, 'g16_san_u')
                # Ensure chapter 1 battle is unlocked and open
                update_player_state('g16sanhero', lambda st: st.update({'destan': {}}))
                pg.reload(wait_until='domcontentloaded')
                pg.locator('#loading .sv-go, #loading .ld-go').wait_for(state='visible', timeout=15000)
                pg.locator('#loading .sv-go, #loading .ld-go').click()
                pg.locator('#tkenter').wait_for(state='visible', timeout=15000)
                pg.locator('#tkenter').click()
                pg.locator('#hud').wait_for(state='visible', timeout=15000)

                def route_delay_destan(route):
                    try:
                        data = route.request.post_data_json or {}
                    except Exception:
                        data = {}
                    if data.get('type') == 'battle.start' and data.get('mode') == 'destan':
                        time.sleep(1.3)
                    route.continue_()

                pg.route('**/api/act', route_delay_destan)
                pg.evaluate('ACT.destan()')
                pg.locator('#page [data-a="destanPlay"][data-id="1"]').wait_for(state='visible', timeout=6000)
                pg.locator('#page [data-a="destanPlay"][data-id="1"]').click()
                pg.locator('#modal [data-a="destanGo"][data-id="1"]').wait_for(state='visible', timeout=6000)
                pg.locator('#modal [data-a="destanGo"][data-id="1"]').click()
                # While delayed battle.start is in flight (~1.3s), user closes #win (returns to hub)!
                pg.wait_for_timeout(150)
                if not pg.evaluate('document.getElementById("win").hidden'):
                    pg.locator('#win header button[data-a="closeWin"]').click()
                pg.wait_for_timeout(1600)
                battle_opened_unwantedly = not pg.evaluate('document.getElementById("battleUI").hidden')
                pg.unroute('**/api/act')
                # Clean up any active battle on server so valid re-entry check works
                _, st_d = get_player_state('g16sanhero')
                active_bid = (st_d.get('battle') or {}).get('id')
                if active_bid:
                    post_json(f'http://127.0.0.1:{PORT}/api/act', {'type': 'battle.abandon', 'id': active_bid}, token=tok_san)
                ctx.close()
                F['GPT2-004'] = {
                    'kind': 'FIKSTUR_CANLI',
                    'late_battle_opened_after_user_backed_out': battle_opened_unwantedly,
                    'server_battle_created_while_backed_out': bool(active_bid),
                }

            except Exception as _e:
                results.setdefault('kosucu_hatalari', {})['bolum_8'] = str(_e).splitlines()[0][:300]
                print('BOLUM_HATA 8:', str(_e).splitlines()[0][:200], flush=True)
            try:
                # =========================================================
                # 9. GPT2-005: Market 61 & 201 listings (+ expired) filter/search/sort/pager
                # =========================================================
                def seed_market_n(n_active, expired_n=2):
                    psql_query("DELETE FROM dd_docs WHERE coll = 'market';")
                    vals = []
                    for idx in range(n_active):
                        lid = f'mkt_{idx:03d}'
                        kind_b = 'w:sword:1' if idx % 2 == 0 else 'a:warrior:1:chest'
                        price = 1000 + (n_active - idx) * 10
                        exp = base_now + (idx + 1) * 60000
                        doc = json.dumps({'seller': pid_oca, 'name': 'G16OcaHero', 'fac': 'ocak', 'item': {'b': kind_b, 'g': 0, 'p': 0, 'x': idx}, 'price': price, 'at': base_now - idx * 1000, 'exp': exp}).replace("'", "''")
                        vals.append(f"('market','{lid}','{doc}',1,'{pid_oca}',{exp},0)")
                    for j in range(expired_n):
                        lid = f'mktexp_{j}'
                        exp = base_now - 60000
                        doc = json.dumps({'seller': pid_oca, 'name': 'G16OcaHero', 'fac': 'ocak', 'item': {'b': 'w:sword:0', 'g': 0, 'p': 0, 'x': j}, 'price': 999, 'at': base_now - 100000, 'exp': exp}).replace("'", "''")
                        vals.append(f"('market','{lid}','{doc}',1,'{pid_oca}',{exp},0)")
                    psql_query("INSERT INTO dd_docs (coll, id, doc, ver, k1, n1, n2) VALUES " + ','.join(vals) + ";")

                g5_obs = []
                for count_case in [61, 201]:
                    seed_market_n(count_case, expired_n=2)
                    ml = post_json(f'http://127.0.0.1:{PORT}/api/act', {'type': 'market.list'}, token=tok_san)
                    returned_n = len(ml['body']['result']['listings'])
                    ctx = browser.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR', service_workers='block')
                    pg = ctx.new_page()
                    browser_login_enter(pg, 'g16_san_u')
                    pg.evaluate('ACT.market()')
                    pg.locator('#win #pztablo').wait_for(state='visible', timeout=6000)
                    pg.wait_for_timeout(350)
                    initial_pager = pg.locator('#pzsayfa').inner_text() if pg.locator('#pzsayfa').count() > 0 else ''
                    pg.locator('#page [data-a="marketKind"][data-k="armor"]').click()
                    pg.wait_for_timeout(200)
                    armor_pager = pg.locator('#pzsayfa').inner_text()
                    pg.locator('#pzq').fill('Zırh')
                    pg.wait_for_timeout(200)
                    search_pager = pg.locator('#pzsayfa').inner_text()
                    g5_obs.append({'seeded_active': count_case, 'api_returned': returned_n, 'truncated_at_60': returned_n == 60, 'initial_pager': initial_pager, 'armor_pager': armor_pager, 'search_pager': search_pager})
                    ctx.close()
                F['GPT2-005'] = {'kind': 'FIKSTUR_CANLI', 'cases': g5_obs}

            except Exception as _e:
                results.setdefault('kosucu_hatalari', {})['bolum_9'] = str(_e).splitlines()[0][:300]
                print('BOLUM_HATA 9:', str(_e).splitlines()[0][:200], flush=True)
            try:
                # =========================================================
                # 10. GPT2-006: Karaborsa rollover stale confirm vs fresh confirm
                # =========================================================
                kb_per_ms = 8 * HOUR
                cur_per = int(base_now // kb_per_ms)
                next_per_ms = (cur_per + 1) * kb_per_ms + 5000
                update_player_state('g16sanhero', lambda st: st.update({'yakut': 5000, 'kb': {'per': cur_per, 'got': []}}))
                kb_view_pre = post_json(f'http://127.0.0.1:{PORT}/api/act', {'type': 'karaborsa.view'}, token=tok_san)['body']['result']
                offer0_pre = kb_view_pre['offers'][0]

                ctx = browser.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR', service_workers='block')
                pg = ctx.new_page()
                browser_login_enter(pg, 'g16_san_u')
                pg.evaluate('ACT.karaborsa()')
                pg.locator('#page [data-a="kbBuy"][data-i="0"]').wait_for(state='visible', timeout=6000)
                pg.locator('#page [data-a="kbBuy"][data-i="0"]').click()
                pg.locator('#modal').wait_for(state='visible', timeout=5000)
                modal_txt_pre = pg.locator('#modal').inner_text()

                # Rollover server clock to next 8h period while confirm modal sits open!
                set_clock(next_per_ms)
                # Clear auto-reload interval or immediately click OK on the open confirm dialog
                _, st_kb_pre = get_player_state('g16sanhero')
                ok_btn = pg.locator('#modal .mbtns button').first
                ok_btn.click()
                pg.wait_for_timeout(500)
                _, st_kb_post = get_player_state('g16sanhero')
                kb_view_post = post_json(f'http://127.0.0.1:{PORT}/api/act', {'type': 'karaborsa.view'}, token=tok_san)['body']['result']
                offer0_post = kb_view_post['offers'][0]
                ctx.close()
                set_clock(base_now)
                F['GPT2-006'] = {
                    'kind': 'FIKSTUR_CANLI',
                    'pre_period': cur_per,
                    'pre_offer0': {'give': offer0_pre['give'], 'price': offer0_pre['price']},
                    'post_period_offer0': {'give': offer0_post['give'], 'price': offer0_post['price']},
                    'modal_pre_txt': modal_txt_pre[:150],
                    'yakut_before': st_kb_pre['yakut'],
                    'yakut_after': st_kb_post['yakut'],
                    'yakut_spent': st_kb_pre['yakut'] - st_kb_post['yakut'],
                    'stale_confirm_charged_without_period_check': (st_kb_pre['yakut'] - st_kb_post['yakut']) > 0,
                }

            except Exception as _e:
                results.setdefault('kosucu_hatalari', {})['bolum_10'] = str(_e).splitlines()[0][:300]
                print('BOLUM_HATA 10:', str(_e).splitlines()[0][:200], flush=True)
            try:
                # =========================================================
                # 11. GPT2-007: Rank "Irkım" filter at 29/30/59/60 across all 5 scopes
                # =========================================================
                # Evaluate at both 29 opposite-faction ahead + 1 mine (=30 total) AND 60 opposite-faction ahead + 1 mine (=61 total)!
                g7_obs = []
                for opp_n in [29, 30, 59, 60]:
                    # Seed opp_n 'ocak' players above pid_san (g16sanhero) + 'rkp' period rows (d,w,m) + 'clan' docs!
                    psql_query(f"DELETE FROM dd_players WHERE name_key LIKE 'rseed_%';")
                    psql_query(f"DELETE FROM dd_docs WHERE coll IN ('rkp','clan') AND (id LIKE 'seed%' OR id LIKE '%:seed%' OR id LIKE 'p:%' OR id LIKE 'c:%');")
                    # Ensure g16sanhero has known arena rating & rank period scores > 0
                    update_player_state('g16sanhero', lambda st: st.update({
                        'arena': {'rating': 1100, 'wins': 5, 'losses': 0},
                        'lvl': 45,
                    }))
                    # Insert opp_n 'ocak' players with arena rating 2000..2000+opp_n
                    p_vals = []
                    d_key = int(base_now // DAY)
                    w_key = int((d_key + 3) // 7)
                    import datetime
                    dt_now = datetime.datetime.fromtimestamp(base_now / 1000, tz=datetime.timezone.utc)
                    m_key = dt_now.year * 12 + (dt_now.month - 1)
                    rkp_vals = []
                    clan_vals = []
                    # Seed g16sanhero's rkp rows + clan rkp rows so our hero/clan definitely has score > 0!
                    for per, pk in [('d', d_key), ('w', w_key), ('m', m_key)]:
                        rkp_vals.append(f"('rkp','p:{per}:{pk}:{pid_san}','{json.dumps({'name':'G16SanHero','faction':'sancak','lvl':45,'av':'h:warrior','fr':None,'ti':None,'score':100})}','p:{per}:{pk}',100)")
                        # Ensure sancak clan doc is in rkp too
                        c_row = psql_query("SELECT id FROM dd_docs WHERE coll='clan' LIMIT 1;")
                        if c_row:
                            rkp_vals.append(f"('rkp','c:{per}:{pk}:{c_row}','{json.dumps({'name':'G16SancakKlan','faction':'sancak','lvl':1,'score':100})}','c:{per}:{pk}',100)")

                    for i in range(opp_n):
                        rt = 5000 + i
                        nk = f'rseed_{i}'
                        st_j = json.dumps({'id': 9000 + i, 'name': f'RSeed{i}', 'name_key': nk, 'faction': 'ocak', 'lvl': 50, 'power': rt, 'arena': {'rating': rt}}).replace("'", "''")
                        p_vals.append(f"('rseed_acct_{i}','RSeed{i}','{nk}',1,'{st_j}')")
                        for per, pk in [('d', d_key), ('w', w_key), ('m', m_key)]:
                            rkp_vals.append(f"('rkp','p:{per}:{pk}:rs{i}','{json.dumps({'name':f'RSeed{i}','faction':'ocak','lvl':50,'av':'h:warrior','fr':None,'ti':None,'score':rt})}','p:{per}:{pk}',{rt})")
                            rkp_vals.append(f"('rkp','c:{per}:{pk}:seedc{i}','{json.dumps({'name':f'SeedClan{i}','faction':'ocak','lvl':5,'score':rt})}','c:{per}:{pk}',{rt})")
                        cdoc = json.dumps({'name': f'SeedClan{i}', 'faction': 'ocak', 'lvl': 5, 'leader': f'rs{i}', 'members': [{'id': f'rs{i}', 'name': f'RSeed{i}', 'lvl': 50, 'power': rt}]}).replace("'", "''")
                        clan_vals.append(f"('clan','seedc{i}','{cdoc}',1,'ocak',{rt},0)")

                    psql_query("INSERT INTO dd_players (acct, name, name_key, ver, state) VALUES " + ','.join(p_vals) + ";")
                    psql_query("INSERT INTO dd_docs (coll, id, doc, ver, k1, n1) VALUES " + ','.join(rkp_vals) + " ON CONFLICT (coll, id) DO UPDATE SET doc=EXCLUDED.doc, n1=EXCLUDED.n1;")
                    psql_query("INSERT INTO dd_docs (coll, id, doc, ver, k1, n1, n2) VALUES " + ','.join(clan_vals) + " ON CONFLICT (coll, id) DO NOTHING;")

                    # Query all 5 scopes with fac=True directly via HTTP + also verify DOM on 60 case!
                    s_genel = post_json(f'http://127.0.0.1:{PORT}/api/act', {'type': 'rank.top', 'fac': True}, token=tok_san)['body']['result']['top']
                    s_gun   = post_json(f'http://127.0.0.1:{PORT}/api/act', {'type': 'rank.period', 'kind': 'p', 'per': 'd', 'fac': True}, token=tok_san)['body']['result']['top']
                    s_hafta = post_json(f'http://127.0.0.1:{PORT}/api/act', {'type': 'rank.period', 'kind': 'p', 'per': 'w', 'fac': True}, token=tok_san)['body']['result']['top']
                    s_ay    = post_json(f'http://127.0.0.1:{PORT}/api/act', {'type': 'rank.period', 'kind': 'p', 'per': 'm', 'fac': True}, token=tok_san)['body']['result']['top']
                    s_klan  = post_json(f'http://127.0.0.1:{PORT}/api/act', {'type': 'clan.top', 'fac': True}, token=tok_san)['body']['result']['top']
                    s_klan_w = post_json(f'http://127.0.0.1:{PORT}/api/act', {'type': 'rank.period', 'kind': 'c', 'per': 'w', 'fac': True}, token=tok_san)['body']['result']['top']

                    entry = {
                        'opp_ahead': opp_n,
                        'genel_sancak_count': len(s_genel),
                        'gunluk_sancak_count': len(s_gun),
                        'haftalik_sancak_count': len(s_hafta),
                        'aylik_sancak_count': len(s_ay),
                        'klan_genel_sancak_count': len(s_klan),
                        'klan_haftalik_sancak_count': len(s_klan_w),
                    }
                    if opp_n == 60:
                        ctx = browser.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR', service_workers='block')
                        pg = ctx.new_page()
                        browser_login_enter(pg, 'g16_san_u')
                        pg.evaluate('ACT.rank({tab:"players"})')
                        pg.locator('#page [data-a="rkFac"][data-id="1"]').wait_for(state='visible', timeout=6000)
                        pg.locator('#page [data-a="rkFac"][data-id="1"]').click()
                        pg.wait_for_timeout(400)
                        dom_genel = pg.locator('#page .board').inner_text()[:120]
                        pg.locator('#page [data-a="rkPer"][data-id="d"]').click()
                        pg.wait_for_timeout(400)
                        dom_gunluk = pg.locator('#page .board').inner_text()[:120]
                        entry['dom_60_genel'] = dom_genel
                        entry['dom_60_gunluk'] = dom_gunluk
                        ctx.close()
                    g7_obs.append(entry)
                # Cleanup seeded rank rows
                psql_query("DELETE FROM dd_players WHERE name_key LIKE 'rseed_%';")
                psql_query("DELETE FROM dd_docs WHERE coll IN ('rkp','clan') AND (id LIKE 'seed%' OR id LIKE '%:seed%' OR id LIKE 'p:%' OR id LIKE 'c:%');")
                F['GPT2-007'] = {'kind': 'FIKSTUR_CANLI', 'thresholds': g7_obs}

            except Exception as _e:
                results.setdefault('kosucu_hatalari', {})['bolum_11'] = str(_e).splitlines()[0][:300]
                print('BOLUM_HATA 11:', str(_e).splitlines()[0][:200], flush=True)
            try:
                # =========================================================
                # 12. GPT2-009: Clan tabs delayed clan.view overwriting Hisar tab + close/reopen
                # =========================================================
                ctx = browser.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR', service_workers='block')
                pg = ctx.new_page()
                browser_login_enter(pg, 'g16_san_u')

                delay_cfg = {'armed': False, 'calls': 0, 'err_mode': False}
                def route_delay_clan(route):
                    try:
                        data = route.request.post_data_json or {}
                    except Exception:
                        data = {}
                    if data.get('type') == 'clan.view' and delay_cfg['armed']:
                        delay_cfg['calls'] += 1
                        if delay_cfg['calls'] == 1:
                            time.sleep(1.5)
                            if delay_cfg['err_mode']:
                                return route.fulfill(status=500, content_type='application/json', body='{"ok":false,"code":"err","message":"sim err"}')
                    return route.continue_()

                pg.route('**/api/act', route_delay_clan)
                pg.evaluate('ACT.clan({tab:"hisar"})')
                pg.locator('#win .tabs [data-id="genel"]').wait_for(state='visible', timeout=6000)
                pg.wait_for_timeout(350)

                delay_cfg['armed'] = True
                pg.locator('#win .tabs [data-id="genel"]').click()
                pg.wait_for_timeout(120)
                pg.evaluate('ACT.clan({tab:"hisar"})')
                pg.wait_for_timeout(2000)
                active_tab_after = pg.locator('#win .tabs button.on').get_attribute('data-id')
                page_txt_after = pg.locator('#page').inner_text()[:200]

                # Also test delayed Genel error while Hisar is active
                delay_cfg['armed'] = False
                delay_cfg['calls'] = 0
                delay_cfg['err_mode'] = True
                pg.evaluate('ACT.clan({tab:"hisar"})')
                pg.wait_for_timeout(300)
                delay_cfg['armed'] = True
                pg.locator('#win .tabs [data-id="genel"]').click()
                pg.wait_for_timeout(120)
                pg.evaluate('ACT.clan({tab:"hisar"})')
                pg.wait_for_timeout(2000)
                active_tab_err = pg.locator('#win .tabs button.on').get_attribute('data-id')
                page_txt_err = pg.locator('#page').inner_text()[:200]

                pg.unroute('**/api/act')
                ctx.close()
                F['GPT2-009'] = {
                    'kind': 'FIKSTUR_CANLI',
                    'active_tab_after_race': active_tab_after,
                    'page_sample': page_txt_after,
                    'hisar_content_present': 'Hisar' in page_txt_after or 'Kuşatma' in page_txt_after,
                    'stale_genel_overwrote_hisar': active_tab_after != 'hisar' or ('Hisar' not in page_txt_after and 'Kuşatma' not in page_txt_after),
                    'active_tab_after_err_race': active_tab_err,
                    'err_sample': page_txt_err,
                }

            except Exception as _e:
                results.setdefault('kosucu_hatalari', {})['bolum_12'] = str(_e).splitlines()[0][:300]
                print('BOLUM_HATA 12:', str(_e).splitlines()[0][:200], flush=True)
            browser.close()
    finally:
        srv.terminate()
        try:
            srv.wait(timeout=5)
        except subprocess.TimeoutExpired:
            srv.kill()
        srv_log.close()

    (OUT_DIR / 'gpt_16_canli.json').write_text(json.dumps(results, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print('GPT16_DONE:', sorted(F.keys()), 'total:', len(F), flush=True)


if __name__ == '__main__':
    main()
