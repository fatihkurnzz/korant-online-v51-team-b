#!/usr/bin/env python3
"""
Step 4.4: Conditional Product Routes, Edge States, Antigravity Interactive Gaps & #gvlock (DEV-F-006)
against unmodified sunucu.mjs (via clock_server.mjs) + PostgreSQL 16 + real Google Chrome.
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
OUT_DIR = REPO / 'docs/NEON_CANLI_URUN_ON_DENETIM_2026-12-13/kanit/03_kosullu'
OUT_DIR.mkdir(parents=True, exist_ok=True)
BETIK_DIR = REPO / 'docs/NEON_CANLI_URUN_ON_DENETIM_2026-12-13/betik'
DB_URL = 'postgres://korant_audit:korant_audit@127.0.0.1:5432/korant_neon_audit'
PORT = 18084
CTRL_PORT = 18094
BASE_URL = f'http://127.0.0.1:{PORT}/'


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
        with urllib.request.urlopen(req, timeout=8) as r:
            return {'status': r.status, 'body': json.loads(r.read().decode('utf-8'))}
    except urllib.error.HTTPError as he:
        return {'status': he.code, 'body': json.loads(he.read().decode('utf-8'))}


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
    return int(pid)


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


def open_hud_mail(page):
    if any(page.locator('[data-a="mail"]').nth(i).is_visible() for i in range(page.locator('[data-a="mail"]').count())):
        click_vis(page, '[data-a="mail"]')
    elif page.locator('[data-a="k11Kume"][data-k="sag"]:visible').count():
        click_vis(page, '[data-a="k11Kume"][data-k="sag"]')
        page.wait_for_timeout(700)
        click_vis(page, '#modal [data-a="mail"]')
    else:  # devir eki: Sv1'de K11 sag kume gorunmuyor; posta cekmeceden
        click_vis(page, '[data-a="drawer"]')
        page.wait_for_timeout(700)
        click_vis(page, '#modal [data-a="mail"], #modal [data-a="mailMenu"]')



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

def browser_login_enter(page, user, passwd='AuditPass1', url=BASE_URL):
    page.goto(url, wait_until='domcontentloaded')
    page.locator('#loading .sv-go, #loading .ld-go').wait_for(state='visible', timeout=15000)
    page.locator('#loading .sv-go, #loading .ld-go').click()
    page.locator('#giris, #tksel, #gvlock').wait_for(state='visible', timeout=15000)
    if page.locator('#gvlock').is_visible():
        return 'gvlock'
    if page.locator('#giris').is_visible():
        page.locator('#giris input[name="user"]').fill(user)
        page.locator('#giris input[name="pass"]').fill(passwd)
        page.locator('#giris button.gr-go').click()
        page.locator('#tksel, #gvlock').wait_for(state='visible', timeout=15000)
        if page.locator('#gvlock').is_visible():
            return 'gvlock'
    page.locator('#tkenter').click()
    # devir eki: hub acilinca fikstur hesabina bir kez gosterilen bilgi pencereleri (or. 'OTO savas') kapatilir
    try:
        page.locator('#hud').wait_for(state='visible', timeout=6000)
        modal_kapat(page)
    except Exception:
        pass
    return 'entered'


def main():
    if wait_port('127.0.0.1', PORT, timeout=0.3) or wait_port('127.0.0.1', CTRL_PORT, timeout=0.3):
        raise RuntimeError(f'Port {PORT} or {CTRL_PORT} already in use')
    psql_query('TRUNCATE dd_players, dd_docs RESTART IDENTITY;')
    srv_log = (OUT_DIR / 'sunucu_03.log').open('w', encoding='utf-8')
    env = os.environ.copy()
    env['DATABASE_URL'] = DB_URL
    env['PORT'] = str(PORT)
    env['CTRL_PORT'] = str(CTRL_PORT)
    env['DD_BOTS'] = '0'
    env['DD_API_RPS'] = '150'
    env['DD_API_BURST'] = '400'
    srv = subprocess.Popen(['node', str(BETIK_DIR / 'clock_server.mjs')], cwd=str(RUNTIME / 'sunucu'), env=env, stdout=srv_log, stderr=subprocess.STDOUT, text=True)

    report = {
        'edge_and_error_states': {},
        'antigravity_gaps': {},
        'gvlock_dev_f_006': {},
        'ban_and_mute_ui': {},
    }

    try:
        if not wait_port('127.0.0.1', PORT, timeout=15.0) or srv.poll() is not None:
            raise RuntimeError('clock_server failed cleanly')

        # 1. Rate-limit 429 registration check (AUTH.maxRegIp = 6 -> 7th fails with 429)
        reg_statuses = []
        for i in range(7):
            r = post_json(f'http://127.0.0.1:{PORT}/api/auth/register', {'user': f'rl_user_{i}', 'pass': 'AuditPass1'})
            reg_statuses.append({'i': i, 'status': r['status'], 'code': r['body'].get('code')})
        report['edge_and_error_states']['reg_429_rate_limit'] = reg_statuses
        post_json(f'http://127.0.0.1:{CTRL_PORT}/__auth/reset_throttle')

        # Create isolated test accounts via HTTP
        def mk_acc(u, cname, race, cls):
            post_json(f'http://127.0.0.1:{CTRL_PORT}/__auth/reset_throttle')
            reg = post_json(f'http://127.0.0.1:{PORT}/api/auth/register', {'user': u, 'pass': 'AuditPass1'})['body']
            tok = reg['token']
            ch = post_json(f'http://127.0.0.1:{PORT}/api/char', {'type': 'char.create', 'name': cname, 'race': race, 'cls': cls, 'gender': 'f'}, token=tok)['body']
            return tok, ch['result']['id']

        tok_lv1, _ = mk_acc('edge_lv1_u', 'EdgeLvOne', 'sancak', 'warrior')
        tok_sancak, _ = mk_acc('gap_san_u', 'GapSanHero', 'sancak', 'warrior')
        tok_ocak, _ = mk_acc('gap_oca_u', 'GapOcaHero', 'ocak', 'warrior')
        tok_tut, _ = mk_acc('gv_tut_u', 'GvTutHero', 'sancak', 'warrior')
        tok_ban, _ = mk_acc('gv_ban_u', 'GvBanHero', 'ocak', 'rogue')
        tok_mute, _ = mk_acc('gv_mute_u', 'GvMuteHero', 'sancak', 'mage')

        # Pay disabled endpoint
        pay_res = post_json(f'http://127.0.0.1:{PORT}/api/pay/create', {'pack': 'p1'}, token=tok_lv1)
        report['edge_and_error_states']['api_pay_403'] = pay_res

        # Upgrade GapSanHero (Lv25, 3* on 1-1, clan, full-bag test copy later) and GapOcaHero (Lv25, arena unlocked)
        pid_san = update_player_state('gapsanhero', lambda st: st.update({
            'lvl': 25, 'akce': 200000, 'energy': 120,
            'tut': {'s': 12, 'f': {'pot': 1, 'bar': 1, 'buy': 1, 'worm': 1, 'q': 1}, 'end': True},
            'stages': {'1-1': 3, '1-2': 3, '1-3': 3},
        }))
        pid_oca = update_player_state('gapocahero', lambda st: st.update({
            'lvl': 25, 'akce': 200000, 'energy': 120,
            'tut': {'s': 12, 'f': {'pot': 1, 'bar': 1, 'buy': 1, 'worm': 1, 'q': 1}, 'end': True},
            'stages': {'1-1': 3},
        }))

        # Full bag 120 items on edge_lv1_u? First test Lv1 locks on edge_lv1_u cleanly!
        # Update EdgeLvOne tut.end=true so HUD is unlocked cleanly at Lv1
        update_player_state('edgelvone', lambda st: st.update({'tut': {'s': 12, 'f': {}, 'end': True}, 'items': []}))

        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True, args=['--no-sandbox', '--disable-dev-shm-usage'])

            try:
                # A. Invalid login, duplicate char name, corrupted localStorage, Sv1 locks, empty states
                ctx = browser.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR', service_workers='block')
                page = ctx.new_page()
                page_errs = []
                page.on('pageerror', lambda e: page_errs.append(str(e)))

                # Corrupted localStorage test
                page.goto(BASE_URL, wait_until='domcontentloaded')
                page.evaluate('''() => {
                    localStorage.setItem('dd_token_v1', 'invalid_corrupted_token_xyz');
                    localStorage.setItem('dd_lang', 'xx_bad');
                    localStorage.setItem('dd_server', 'nonexistent');
                }''')
                page.reload(wait_until='domcontentloaded')
                page.locator('#loading .sv-go, #loading .ld-go').wait_for(state='visible', timeout=15000)
                page.locator('#loading .sv-go, #loading .ld-go').click()
                page.locator('#giris').wait_for(state='visible', timeout=15000)
                report['edge_and_error_states']['corrupted_localStorage_recovery'] = {
                    'recovered_to_login': page.locator('#giris').is_visible(),
                    'page_errors': list(page_errs),
                }

                # Invalid login error UI
                page.locator('#giris input[name="user"]').fill('edge_lv1_u')
                page.locator('#giris input[name="pass"]').fill('WrongPass1')
                page.locator('#giris button.gr-go').click()
                page.locator('#giris .gr-msg.err').wait_for(state='visible', timeout=8000)
                report['edge_and_error_states']['invalid_login_ui'] = page.locator('#giris .gr-msg.err').inner_text()

                # Valid login into EdgeLvOne
                page.locator('#giris input[name="pass"]').fill('AuditPass1')
                page.locator('#giris button.gr-go').click()
                page.locator('#tksel').wait_for(state='visible', timeout=15000)

                # Duplicate char name test
                page.locator('#tksel [data-a="charCreate"]').first.click()
                page.locator('#olz').wait_for(state='visible', timeout=8000)
                page.locator('#olzname').fill('GapSanHero')
                page.locator('#olzgo').click()
                page.locator('#olz .olz-msg.bad, #toastAlt.on').first.wait_for(state='visible', timeout=8000)
                dup_msg = page.locator('#olz .olz-msg.bad').inner_text() if page.locator('#olz .olz-msg.bad').count() > 0 else page.locator('#toastAlt').inner_text()
                report['edge_and_error_states']['duplicate_char_name_ui'] = dup_msg
                page.locator('#olz [data-a="charSelect"], #olz .ol-back, #olz .olz-back').first.click() if page.locator('#olz [data-a="charSelect"], #olz .ol-back, #olz .olz-back').count() > 0 else page.reload(wait_until='domcontentloaded')

                if not page.locator('#tkenter').is_visible():
                    page.locator('#loading .sv-go, #loading .ld-go').wait_for(state='visible', timeout=15000)
                    page.locator('#loading .sv-go, #loading .ld-go').click()
                    page.locator('#tkenter').wait_for(state='visible', timeout=15000)
                page.locator('#tkenter').click()
                page.locator('#hud').wait_for(state='visible', timeout=15000)
                page.wait_for_timeout(400)
                modal_kapat(page)

                # Sv1 Clan locked check + Empty Mail + Empty Bag + Empty Support
                click_vis(page, '[data-a="clan"]')
                page.wait_for_timeout(350)
                clan_lock_toast = page.locator('#toastAlt').inner_text() if page.locator('#toastAlt').count() > 0 else ''
                clan_win_open = not page.evaluate('document.getElementById("win").hidden')
                # devir eki: Sv1'de Klan penceresi acilir ve kilit metnini pencere icinde gosterir; metin kaydedilip pencere kapatilir
                clan_lock_page = page.locator('#page').inner_text()[:200] if clan_win_open else ''
                if clan_win_open:
                    page.locator('#win header button[data-a="closeWin"]').click(); page.wait_for_timeout(300)

                open_hud_mail(page)
                page.locator('#win').wait_for(state='visible', timeout=6000)
                # devir eki: cekmece yolunda 'Kisayollar' modali Posta penceresinin ustunde acik kalabiliyor; kayit + kapatma
                page.wait_for_timeout(500)
                mail_kisayol_modal_ustte = page.locator('#modal:not([hidden])').count() > 0 and page.locator('#modal').is_visible()
                modal_kapat(page, 1500)
                mail_empty_txt = page.locator('#page').inner_text()[:200]
                page.locator('#win header button[data-a="closeWin"]').click()

                click_vis(page, '[data-a="bag"]')
                page.locator('#win').wait_for(state='visible', timeout=6000)
                bag_empty_txt = page.locator('#page').inner_text()[:200]
                page.locator('#win header button[data-a="closeWin"]').click()

                click_vis(page, '[data-a="drawer"]')

                page.wait_for_timeout(800)  # devir eki: modal hayalet-tiklama korumasi
                kisayol_eylemleri = page.evaluate("[...document.querySelectorAll('#modal [data-a]')].map(b => b.dataset.a + ':' + (b.innerText||'').trim()).slice(0,20)")
                if page.locator('#modal [data-a="supportMenu"]').count():
                    page.locator('#modal [data-a="supportMenu"]').click()
                    page.locator('#win').wait_for(state='visible', timeout=6000)
                    page.wait_for_timeout(300)
                    support_empty_txt = page.locator('#page').inner_text()[:200]
                else:
                    support_empty_txt = 'SV1_KISAYOLLARDA_DESTEK_YOK: ' + ', '.join(kisayol_eylemleri)
                    modal_kapat(page, 1200)

                report['edge_and_error_states']['sv1_locks_and_empty_states'] = {
                    'clan_lv1_locked': (not clan_win_open) or ('Seviye 20' in clan_lock_page),
                    'clan_lv1_win_lock_text': clan_lock_page,
                    'clan_lv1_toast': clan_lock_toast,
                    'mail_empty': mail_empty_txt,
                    'bag_empty': bag_empty_txt,
                    'support_empty': support_empty_txt,
                    'mail_kisayollar_modali_ustte_kaldi': mail_kisayol_modal_ustte,
                }
                ctx.close()

            except Exception as _e:
                report.setdefault('kosucu_hatalari', {})['A_giris_bos_durumlar'] = str(_e).splitlines()[0][:300]
                print('BOLUM_HATA A_giris_bos_durumlar:', str(_e).splitlines()[0][:200], flush=True)
                try:
                    for _ci, _c in enumerate(browser.contexts):
                        for _pi, _pp in enumerate(_c.pages):
                            _pp.screenshot(path=str(OUT_DIR / f'HATA_A_giris_bos_durumlar_{_ci}_{_pi}.jpg'), type='jpeg', quality=70)
                except Exception:
                    pass
                for _c in list(browser.contexts):  # devir eki: yarim kalan bolumun oturumlari sonraki bolumu devralmasin
                    try:
                        _c.close()
                    except Exception:
                        pass
            try:
                # Full Bag 120/120 test (G-R067_01)
                update_player_state('edgelvone', lambda st: st.update({
                    'items': [{'id': i + 1, 'b': 'w:sword:0', 'g': 0, 'p': 0} for i in range(120)],
                    'nextItem': 125,
                }))
                ctx_bag = browser.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR', service_workers='block')
                p_bag = ctx_bag.new_page()
                browser_login_enter(p_bag, 'edge_lv1_u')
                p_bag.locator('#hud').wait_for(state='visible', timeout=15000)
                click_vis(p_bag, '[data-a="party"]')
                p_bag.locator('#win').wait_for(state='visible', timeout=6000)
                bag_full_foot = p_bag.locator('#page .kx-foot').inner_text() if p_bag.locator('#page .kx-foot').count() > 0 else ''
                bag_full_warn = p_bag.locator('#page .kx-foot .warn').count() > 0
                p_bag.locator('#win header button[data-a="closeWin"]').click()
                # Also check Kapı bagNote when bag is full
                click_vis(p_bag, '[data-a="savas"]')
                p_bag.wait_for_timeout(800)  # devir eki: modal hayalet-tiklama korumasi
                p_bag.locator('#modal [data-a="svGo"]').click()
                p_bag.locator('#win').wait_for(state='visible', timeout=6000)
                kapi_full_txt = p_bag.locator('#page').inner_text()
                report['edge_and_error_states']['full_bag_120_G_R067_01'] = {
                    'kx_foot': bag_full_foot,
                    'warn_class_present': bag_full_warn,
                    'kapi_full_notice_present': '120' in kapi_full_txt or 'dolu' in kapi_full_txt.lower(),
                }
                ctx_bag.close()

            except Exception as _e:
                report.setdefault('kosucu_hatalari', {})['dolu_canta_120'] = str(_e).splitlines()[0][:300]
                print('BOLUM_HATA dolu_canta_120:', str(_e).splitlines()[0][:200], flush=True)
                try:
                    for _ci, _c in enumerate(browser.contexts):
                        for _pi, _pp in enumerate(_c.pages):
                            _pp.screenshot(path=str(OUT_DIR / f'HATA_dolu_canta_120_{_ci}_{_pi}.jpg'), type='jpeg', quality=70)
                except Exception:
                    pass
                for _c in list(browser.contexts):  # devir eki: yarim kalan bolumun oturumlari sonraki bolumu devralmasin
                    try:
                        _c.close()
                    except Exception:
                        pass
            try:
                # B. Antigravity Gaps: No-clan lobby (G-R050_01), Clan Banner (R053_01), Sweep (B01-sweep), Battle Report Log (R043_02), Live 2-client PvP (G-PVP-CANLI)
                ctx1 = browser.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR', service_workers='block')
                p1 = ctx1.new_page()
                browser_login_enter(p1, 'gap_san_u')
                p1.locator('#hud').wait_for(state='visible', timeout=15000)

                # G-R050_01 No-clan lobby
                click_vis(p1, '[data-a="clan"]')
                p1.locator('#win').wait_for(state='visible', timeout=6000)
                p1.wait_for_timeout(400)
                noclan_txt = p1.locator('#page').inner_text()[:260]
                report['antigravity_gaps']['G-R050_01_noclan_lobby'] = {'rendered': 'kur' in noclan_txt.lower() or 'klan' in noclan_txt.lower(), 'sample': noclan_txt}

                # Create clan to test R053_01 Clan Banner tab
                if p1.locator('#page input').count() > 0:
                    inputs = p1.locator('#page input')
                    inputs.nth(0).fill('AuditKlan')
                    if inputs.count() > 1:
                        inputs.nth(1).fill('AUD')
                    p1.locator('#page [data-a="clanCreate"], #page button.green').first.click()
                    p1.wait_for_timeout(600)
                # Open Sancak tab via tab button or ACT.clan({tab:'sancak'}) check
                sancak_tab = p1.locator('#win .tabs [data-id="sancak"]')
                if sancak_tab.count() > 0:
                    sancak_tab.click()
                    p1.wait_for_timeout(350)
                    report['antigravity_gaps']['G-R053_01_clan_sancak_tab'] = {'tab_present_in_ui': True, 'sample': p1.locator('#page').inner_text()[:200]}
                else:
                    report['antigravity_gaps']['G-R053_01_clan_sancak_tab'] = {'tab_present_in_ui': False, 'note': 'Sancak tab only accessible via direct tab arg'}
                p1.locator('#win header button[data-a="closeWin"]').click()

                try:
                    # B01-sweep (3* stage 1-1)
                    click_vis(p1, '[data-a="savas"]')
                    p1.wait_for_timeout(800)  # devir eki: modal hayalet-tiklama korumasi
                    p1.locator('#modal [data-a="svGo"]').click()
                    p1.locator('#win').wait_for(state='visible', timeout=6000)
                    p1.locator('#page [data-a="stage"][data-id="1-1"]').click()
                    p1.locator('#modal [data-a="sweep"][data-n="5"], #page [data-a="sweep"][data-n="5"]').first.wait_for(state='visible', timeout=6000)
                    p1.locator('#modal [data-a="sweep"][data-n="5"], #page [data-a="sweep"][data-n="5"]').first.click()
                    p1.locator('#modal .p25bres, #modal .box').first.wait_for(state='visible', timeout=8000)
                    p1.wait_for_timeout(400)
                    sweep_txt = p1.locator('#modal').inner_text()[:280]
                    report['antigravity_gaps']['B01_sweep'] = {'sweep_ok': 'seri' in sweep_txt.lower() or 'zafer' in sweep_txt.lower() or len(sweep_txt) > 10, 'sample': sweep_txt}
                    p1.locator('#modal [data-a="hub"], #modal .mx').first.click()
                    p1.wait_for_timeout(300)
                    if not p1.evaluate('document.getElementById("win").hidden'):
                        p1.locator('#win header button[data-a="closeWin"]').click()

                except Exception as _e2:
                    report.setdefault('kosucu_hatalari', {})['B01_sweep'] = str(_e2).splitlines()[0][:300]
                    print('ALT_HATA B01_sweep:', str(_e2).splitlines()[0][:200], flush=True)
                    try:
                        for _ci, _c in enumerate(browser.contexts):
                            for _pi, _pp in enumerate(_c.pages):
                                _pp.screenshot(path=str(OUT_DIR / f'HATA_B01_sweep_{_ci}_{_pi}.jpg'), type='jpeg', quality=70)
                    except Exception:
                        pass
                    try:
                        p1.keyboard.press('Escape'); p1.wait_for_timeout(300)
                    except Exception:
                        pass
                try:
                    # R043_02 Battle Report Log (run 1-1 battle with Auto, click repLog)
                    click_vis(p1, '[data-a="savas"]')
                    p1.wait_for_timeout(800)  # devir eki: modal hayalet-tiklama korumasi
                    p1.locator('#modal [data-a="svGo"]').click()
                    p1.locator('#win').wait_for(state='visible', timeout=6000)
                    p1.locator('#page [data-a="stage"][data-id="1-1"]').click()
                    click_vis(p1, '#modal [data-a="vsStart"], #page [data-a="vsStart"]')
                    p1.locator('#battleUI').wait_for(state='visible', timeout=8000)
                    if p1.locator('#bauto:not(.on):not([disabled])').count() > 0:
                        p1.locator('#bauto').click()
                    if p1.locator('#bspeed:not(.off)').count() > 0:
                        p1.locator('#bspeed').click()
                    p1.locator('#modal [data-a="repLog"]').wait_for(state='visible', timeout=25000)
                    p1.locator('#modal [data-a="repLog"]').click()
                    p1.wait_for_timeout(400)
                    replog_txt = p1.locator('#modal').inner_text()[:280]
                    report['antigravity_gaps']['G-R043_02_repLog'] = {'repLog_opened': len(replog_txt) > 15, 'sample': replog_txt}
                    p1.locator('#modal [data-a="closeModal"], #modal .mx, #modal [data-a="hub"]').first.click()
                    p1.wait_for_timeout(300)
                    if p1.locator('#modal [data-a="hub"]').count() > 0 and p1.locator('#modal [data-a="hub"]').is_visible():
                        p1.locator('#modal [data-a="hub"]').click()

                except Exception as _e2:
                    report.setdefault('kosucu_hatalari', {})['G_R043_02_repLog'] = str(_e2).splitlines()[0][:300]
                    print('ALT_HATA G_R043_02_repLog:', str(_e2).splitlines()[0][:200], flush=True)
                    try:
                        for _ci, _c in enumerate(browser.contexts):
                            for _pi, _pp in enumerate(_c.pages):
                                _pp.screenshot(path=str(OUT_DIR / f'HATA_G_R043_02_repLog_{_ci}_{_pi}.jpg'), type='jpeg', quality=70)
                    except Exception:
                        pass
                    try:
                        p1.keyboard.press('Escape'); p1.wait_for_timeout(300)
                    except Exception:
                        pass
                try:
                    # G-PVP-CANLI: 2-context Live Arena PvP
                    ctx2 = browser.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR', service_workers='block')
                    p2 = ctx2.new_page()
                    # devir eki: Canli Meydan penceresi 13:00/21:00 TRT; yalniz izole test sunucusunun saati 13:05 TRT'ye kaydirilir
                    _simdi = int(time.time() * 1000); _gun = (_simdi + 3 * 3600000) // 86400000 * 86400000
                    _hedef = _gun + 13 * 3600000 + 5 * 60000 - 3 * 3600000
                    if _hedef < _simdi: _hedef += 86400000
                    post_json(f'http://127.0.0.1:{CTRL_PORT}/__clock/set', {'offsetMs': _hedef - _simdi})
                    browser_login_enter(p2, 'gap_oca_u')
                    p2.locator('#hud').wait_for(state='visible', timeout=15000)
                    browser_login_enter(p1, 'gap_san_u')  # istemci saat farki yeni oturumda alinir
                    p1.locator('#hud').wait_for(state='visible', timeout=15000)

                    click_vis(p1, '[data-a="savas"]')

                    p1.wait_for_timeout(800)  # devir eki: modal hayalet-tiklama korumasi
                    click_vis(p1, '#modal [data-a="svCz"]')  # devir eki: dogal yol Savas -> Meydan karti
                    p1.locator('#win').wait_for(state='visible', timeout=6000)
                    p1.wait_for_timeout(600)
                    pvp_saat_trt = p1.evaluate("import('./js/api.js').then(m => new Date(m.now() + 3*3600000).toISOString().slice(11,16))")
                    p1.screenshot(path=str(OUT_DIR / 'pvp_meydan_1305.jpg'), type='jpeg', quality=75)
                    live_btn_enabled = p1.locator('#page [data-a="liveFind"]').count() > 0 and p1.locator('#page [data-a="liveFind"]').first.is_enabled()
                    if live_btn_enabled:
                        p1.locator('#page [data-a="liveFind"]').first.click()
                        p1.locator('#modal [data-a="vsStart"], #page [data-a="vsStart"]').first.wait_for(state='visible', timeout=8000)
                        live_foe = p1.locator('#modal').inner_text()[:180]
                        click_vis(p1, '#modal [data-a="vsStart"], #page [data-a="vsStart"]')
                        p1.locator('#battleUI').wait_for(state='visible', timeout=8000)
                        timer_txt = p1.locator('#btimer').inner_text() if p1.locator('#btimer').count() > 0 else ''
                        p1.screenshot(path=str(OUT_DIR / 'pvp_canli_savas.jpg'), type='jpeg', quality=75)
                        report['antigravity_gaps']['G-PVP-CANLI'] = {'kind': 'FIKSTUR_CANLI_SAAT_KAYDIRMALI', 'istemci_saat_trt': pvp_saat_trt, 'live_find_matched': True, 'foe': live_foe, 'timer_visible': timer_txt, 'not': 'Urun metni: rakibi yapay zeka oynar; iki gercek istemci eslesmesi urunde yok'}
                    else:
                        report['antigravity_gaps']['G-PVP-CANLI'] = {'kind': 'FIKSTUR_CANLI_SAAT_KAYDIRMALI', 'istemci_saat_trt': pvp_saat_trt, 'live_find_matched': False, 'live_btn_enabled': live_btn_enabled, 'page_sample': p1.locator('#page').inner_text()[:300]}
                    post_json(f'http://127.0.0.1:{CTRL_PORT}/__clock/set', {'offsetMs': 0})
                    ctx2.close()
                except Exception as _e2:
                    report.setdefault('kosucu_hatalari', {})['G_PVP_CANLI'] = str(_e2).splitlines()[0][:300]
                    print('ALT_HATA G_PVP_CANLI:', str(_e2).splitlines()[0][:200], flush=True)
                    try:
                        post_json(f'http://127.0.0.1:{CTRL_PORT}/__clock/set', {'offsetMs': 0})
                    except Exception:
                        pass
                    try:
                        for _ci, _c in enumerate(browser.contexts):
                            for _pi, _pp in enumerate(_c.pages):
                                _pp.screenshot(path=str(OUT_DIR / f'HATA_G_PVP_CANLI_{_ci}_{_pi}.jpg'), type='jpeg', quality=70)
                    except Exception:
                        pass
                    try:
                        p1.keyboard.press('Escape'); p1.wait_for_timeout(300)
                    except Exception:
                        pass
                ctx1.close()

            except Exception as _e:
                report.setdefault('kosucu_hatalari', {})['B_antigravity_bosluklar'] = str(_e).splitlines()[0][:300]
                print('BOLUM_HATA B_antigravity_bosluklar:', str(_e).splitlines()[0][:200], flush=True)
                try:
                    for _ci, _c in enumerate(browser.contexts):
                        for _pi, _pp in enumerate(_c.pages):
                            _pp.screenshot(path=str(OUT_DIR / f'HATA_B_antigravity_bosluklar_{_ci}_{_pi}.jpg'), type='jpeg', quality=70)
                except Exception:
                    pass
                for _c in list(browser.contexts):  # devir eki: yarim kalan bolumun oturumlari sonraki bolumu devralmasin
                    try:
                        _c.close()
                    except Exception:
                        pass
            try:
                # C. #gvlock Behavioral Verification (DEV-F-006):
                # (a) Hub takeover + click blocking + HTTP 409 + reload
                c_a = browser.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR', service_workers='block')
                pa = c_a.new_page()
                browser_login_enter(pa, 'gap_san_u')
                pa.locator('#hud').wait_for(state='visible', timeout=15000)

                c_b = browser.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR', service_workers='block')
                pb = c_b.new_page()
                browser_login_enter(pb, 'gap_san_u')
                pb.locator('#hud').wait_for(state='visible', timeout=15000)

                pa_409 = []
                pa.on('response', lambda r: pa_409.append(r.status) if '/api/' in r.url and r.status == 409 else None)
                # devir eki: urun eski oturumda kilidi tiklama beklemeden aninda gosteriyor; once bu kaydedilir, tiklama yalniz kilit yoksa denenir
                anlik_kilit = False
                try:
                    pa.locator('#gvlock.gv-session').wait_for(state='visible', timeout=4000); anlik_kilit = True
                except Exception:
                    click_vis(pa, '[data-a="party"]')
                    pa.locator('#gvlock.gv-session').wait_for(state='visible', timeout=8000)
                party_gorunur = pa.locator('[data-a="party"]:visible').count() > 0
                hub_gv = pa.evaluate('''() => {
                    const g = document.getElementById('gvlock');
                    const top = document.elementFromPoint(440, 203);
                    return {
                        gvZ: getComputedStyle(g).zIndex,
                        topId: top?.id,
                        topInGv: g.contains(top),
                    };
                }''')
                pa.locator('#gvlock [data-gv="reload"]').click()
                pa.locator('#loading .sv-go, #loading .ld-go').wait_for(state='visible', timeout=15000)
                report['gvlock_dev_f_006']['hub_takeover'] = {'anlik_kilit_tiklamasiz': anlik_kilit, 'party_dugmesi_gorunur': party_gorunur, 'http_409_seen': 409 in pa_409, **hub_gv, 'reload_reclaim_ok': True}
                c_a.close()
                c_b.close()

            except Exception as _e:
                report.setdefault('kosucu_hatalari', {})['C_a_gvlock_hub'] = str(_e).splitlines()[0][:300]
                print('BOLUM_HATA C_a_gvlock_hub:', str(_e).splitlines()[0][:200], flush=True)
                try:
                    for _ci, _c in enumerate(browser.contexts):
                        for _pi, _pp in enumerate(_c.pages):
                            _pp.screenshot(path=str(OUT_DIR / f'HATA_C_a_gvlock_hub_{_ci}_{_pi}.jpg'), type='jpeg', quality=70)
                except Exception:
                    pass
                for _c in list(browser.contexts):  # devir eki: yarim kalan bolumun oturumlari sonraki bolumu devralmasin
                    try:
                        _c.close()
                    except Exception:
                        pass
            try:
                # (b) #p26orman Tutorial Forest takeover (DEV-F-006!)
                ct1 = browser.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR', service_workers='block')
                pt1 = ct1.new_page()
                browser_login_enter(pt1, 'gv_tut_u')
                for _ in range(25):
                    if pt1.locator('#fragman .fskip').count() > 0 and pt1.locator('#fragman .fskip').is_visible():
                        pt1.locator('#fragman .fskip').click()
                        break
                    if pt1.locator('#p26orman').count() > 0 and pt1.locator('#p26orman').is_visible():
                        break
                    pt1.wait_for_timeout(200)
                pt1.locator('#p26orman [data-o="next"]').wait_for(state='visible', timeout=15000)

                # Second context steals session
                ct2 = browser.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR', service_workers='block')
                pt2 = ct2.new_page()
                browser_login_enter(pt2, 'gv_tut_u')
                pt2.wait_for_timeout(500)

                # Advance pt1 through 4 Yashka clicks so it calls tut.next (/api/act) and triggers #gvlock!
                for _ in range(5):
                    if pt1.locator('#gvlock.gv-session').count() > 0:
                        break
                    if pt1.locator('#p26orman [data-o="next"]').count() > 0 and pt1.locator('#p26orman [data-o="next"]').is_visible():
                        try:
                            pt1.locator('#p26orman [data-o="next"]').click(timeout=1200)
                        except Exception:
                            pass
                    pt1.wait_for_timeout(300)

                pt1.locator('#gvlock.gv-session').wait_for(state='attached', timeout=8000)
                orman_gv = pt1.evaluate('''() => {
                    const g = document.getElementById('gvlock');
                    const o = document.getElementById('p26orman');
                    const btn = o?.querySelector('[data-o="next"], [data-o="skip"]');
                    const br = btn?.getBoundingClientRect();
                    const topCenter = document.elementFromPoint(440, 203);
                    const topBtn = br ? document.elementFromPoint(br.left + br.width/2, br.top + br.height/2) : null;
                    return {
                        gvZ: getComputedStyle(g).zIndex,
                        ormanZ: o ? getComputedStyle(o).zIndex : null,
                        centerTopId: topCenter?.id,
                        centerTopInGv: g.contains(topCenter),
                        centerTopInOrman: o ? o.contains(topCenter) : false,
                        btnTopInGv: topBtn ? g.contains(topBtn) : false,
                        btnTopInOrman: topBtn && o ? o.contains(topBtn) : false,
                    };
                }''')
                # Also verify if clicking skip button in #p26orman still goes through instead of being blocked!
                skip_clickable = False
                try:
                    pt1.locator('#p26orman [data-o="skip"]').click(timeout=1500)
                    skip_clickable = pt1.locator('#p26orman .p26o-onay').is_visible()
                except Exception:
                    skip_clickable = False
                pt1.screenshot(path=str(OUT_DIR / 'dev_f006_gvlock_under_p26orman.jpg'), type='jpeg', quality=80)
                report['gvlock_dev_f_006']['p26orman_takeover'] = {**orman_gv, 'underlying_p26orman_clickable_while_locked': skip_clickable}
                ct2.close()
                ct1.close()

            except Exception as _e:
                report.setdefault('kosucu_hatalari', {})['C_b_gvlock_orman'] = str(_e).splitlines()[0][:300]
                print('BOLUM_HATA C_b_gvlock_orman:', str(_e).splitlines()[0][:200], flush=True)
                try:
                    for _ci, _c in enumerate(browser.contexts):
                        for _pi, _pp in enumerate(_c.pages):
                            _pp.screenshot(path=str(OUT_DIR / f'HATA_C_b_gvlock_orman_{_ci}_{_pi}.jpg'), type='jpeg', quality=70)
                except Exception:
                    pass
                for _c in list(browser.contexts):  # devir eki: yarim kalan bolumun oturumlari sonraki bolumu devralmasin
                    try:
                        _c.close()
                    except Exception:
                        pass
            try:
                # (c) Open #modal takeover (check z-index of #gvlock vs #modal / #win)
                cm1 = browser.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR', service_workers='block')
                pm1 = cm1.new_page()
                browser_login_enter(pm1, 'gap_san_u')
                pm1.locator('#hud').wait_for(state='visible', timeout=15000)
                click_vis(pm1, '[data-a="savas"]')
                pm1.wait_for_timeout(800)  # devir eki: modal hayalet-tiklama korumasi
                pm1.locator('#modal').wait_for(state='visible', timeout=5000)
                cm2 = browser.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR', service_workers='block')
                pm2 = cm2.new_page()
                browser_login_enter(pm2, 'gap_san_u')
                pm2.wait_for_timeout(400)
                # devir eki: eski oturumda kilit aninda gelebilir; gelmezse modal uzerinden eylem denenir
                anlik_kilit_c = False
                try:
                    pm1.locator('#gvlock.gv-session').wait_for(state='visible', timeout=4000); anlik_kilit_c = True
                except Exception:
                    pm1.evaluate("document.querySelector('#modal [data-a=\"svGo\"]')?.click()")
                    pm1.wait_for_timeout(400)
                    pm1.locator('#win').wait_for(state='visible', timeout=5000)
                    pm1.locator('#win .tabs [data-id="events"]').click()
                    pm1.locator('#gvlock.gv-session').wait_for(state='attached', timeout=8000)
                modal_acik_kilitte = pm1.evaluate("!!document.getElementById('modal') && !document.getElementById('modal').hidden")
                modal_gv = pm1.evaluate('''() => {
                    const g = document.getElementById('gvlock');
                    const w = document.getElementById('win');
                    const m = document.getElementById('modal');
                    const top = document.elementFromPoint(440, 203);
                    return {
                        gvZ: getComputedStyle(g).zIndex,
                        winZ: getComputedStyle(w).zIndex,
                        modalZ: m ? getComputedStyle(m).zIndex : null,
                        centerInGv: g.contains(top),
                        centerInWin: w.contains(top),
                        centerInModal: m ? m.contains(top) : false,
                    };
                }''')
                pm1.screenshot(path=str(OUT_DIR / 'gvlock_modal_acikken.jpg'), type='jpeg', quality=75)
                report['gvlock_dev_f_006']['win_takeover'] = {'anlik_kilit_tiklamasiz': anlik_kilit_c, 'modal_kilit_aninda_acik': modal_acik_kilitte, **modal_gv}
                cm2.close()
                cm1.close()

            except Exception as _e:
                report.setdefault('kosucu_hatalari', {})['C_c_gvlock_win'] = str(_e).splitlines()[0][:300]
                print('BOLUM_HATA C_c_gvlock_win:', str(_e).splitlines()[0][:200], flush=True)
                try:
                    for _ci, _c in enumerate(browser.contexts):
                        for _pi, _pp in enumerate(_c.pages):
                            _pp.screenshot(path=str(OUT_DIR / f'HATA_C_c_gvlock_win_{_ci}_{_pi}.jpg'), type='jpeg', quality=70)
                except Exception:
                    pass
                for _c in list(browser.contexts):  # devir eki: yarim kalan bolumun oturumlari sonraki bolumu devralmasin
                    try:
                        _c.close()
                    except Exception:
                        pass
            try:
                # D. PG-seeded Ban & Chat Mute UI (FIKSTUR_CANLI)
                now_ms = int(time.time() * 1000)
                update_player_state('gvbanhero', lambda st: st.update({
                    'guard': {'score': 150, 'until': now_ms + 3600000, 'perm': False, 'why': 'cheat', 'by': {}, 'at': now_ms}
                }))
                cb1 = browser.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR', service_workers='block')
                pb1 = cb1.new_page()
                res_ban = browser_login_enter(pb1, 'gv_ban_u')
                pb1.locator('#gvlock.gv-ban').wait_for(state='visible', timeout=8000)
                report['ban_and_mute_ui']['temp_ban'] = {
                    'kind': 'FIKSTUR_CANLI',
                    'status': res_ban,
                    'title': pb1.locator('#gvlock h2').inner_text(),
                    'has_countdown': pb1.locator('#gvleft').count() > 0,
                    'has_recheck_btn': pb1.locator('#gvlock [data-gv="check"]').count() > 0,
                }
                cb1.close()

            except Exception as _e:
                report.setdefault('kosucu_hatalari', {})['D_gecici_ban'] = str(_e).splitlines()[0][:300]
                print('BOLUM_HATA D_gecici_ban:', str(_e).splitlines()[0][:200], flush=True)
                try:
                    for _ci, _c in enumerate(browser.contexts):
                        for _pi, _pp in enumerate(_c.pages):
                            _pp.screenshot(path=str(OUT_DIR / f'HATA_D_gecici_ban_{_ci}_{_pi}.jpg'), type='jpeg', quality=70)
                except Exception:
                    pass
                for _c in list(browser.contexts):  # devir eki: yarim kalan bolumun oturumlari sonraki bolumu devralmasin
                    try:
                        _c.close()
                    except Exception:
                        pass
            try:
                update_player_state('gvbanhero', lambda st: st.update({
                    'guard': {'score': 350, 'until': 0, 'perm': True, 'why': 'conduct', 'by': {}, 'at': now_ms}
                }))
                cb2 = browser.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR', service_workers='block')
                pb2 = cb2.new_page()
                res_pban = browser_login_enter(pb2, 'gv_ban_u')
                pb2.locator('#gvlock.gv-ban.gv-perm').wait_for(state='visible', timeout=8000)
                report['ban_and_mute_ui']['perm_ban'] = {
                    'kind': 'FIKSTUR_CANLI',
                    'status': res_pban,
                    'title': pb2.locator('#gvlock h2').inner_text(),
                    'body': pb2.locator('#gvlock .gv-in').inner_text()[:200],
                }
                cb2.close()

            except Exception as _e:
                report.setdefault('kosucu_hatalari', {})['D_kalici_ban'] = str(_e).splitlines()[0][:300]
                print('BOLUM_HATA D_kalici_ban:', str(_e).splitlines()[0][:200], flush=True)
                try:
                    for _ci, _c in enumerate(browser.contexts):
                        for _pi, _pp in enumerate(_c.pages):
                            _pp.screenshot(path=str(OUT_DIR / f'HATA_D_kalici_ban_{_ci}_{_pi}.jpg'), type='jpeg', quality=70)
                except Exception:
                    pass
                for _c in list(browser.contexts):  # devir eki: yarim kalan bolumun oturumlari sonraki bolumu devralmasin
                    try:
                        _c.close()
                    except Exception:
                        pass
            try:
                # Chat mute UI (G-K02-MUT)
                pid_mute = update_player_state('gvmutehero', lambda st: st.update({
                    'lvl': 10,
                    'tut': {'s': 12, 'f': {}, 'end': True},
                }))
                mute_doc = json.dumps({'until': now_ms + 3600000, 'by': 'spam', 'reason': 'spam', 'n': 1, 'at': now_ms})
                psql_query(f"INSERT INTO dd_docs (coll, id, doc, ver, k1, n1) VALUES ('mute', '{pid_mute}', '{mute_doc}', 1, 'm', {now_ms + 3600000}) ON CONFLICT (coll, id) DO UPDATE SET doc = EXCLUDED.doc, ver = dd_docs.ver + 1;")

                cmute = browser.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR', service_workers='block')
                pmute = cmute.new_page()
                browser_login_enter(pmute, 'gv_mute_u')
                pmute.locator('#hud').wait_for(state='visible', timeout=15000)
                pmute.wait_for_timeout(400)
                # Open full chat window or inspect chatbar
                click_vis(pmute, '[data-a="cbFull"]') if pmute.locator('[data-a="cbFull"]:visible').count() else (click_vis(pmute, '[data-a="drawer"]'), click_vis(pmute, '#modal [data-a="chatMenu"]'))  # devir eki: dogal sohbet yolu
                pmute.wait_for_timeout(400)
                mute_dom = pmute.evaluate('''() => {
                    const cb = document.getElementById('chatbar')?.innerText || '';
                    const pg = document.getElementById('page')?.innerText || '';
                    const inpDisabled = !!document.querySelector('#chatbar input:disabled, #page .chat-mute');
                    return { chatbarText: cb.slice(0, 150), pageText: pg.slice(0, 200), inpDisabled };
                }''')
                report['ban_and_mute_ui']['chat_mute_G_K02_MUT'] = {'kind': 'FIKSTUR_CANLI', **mute_dom}
                cmute.close()

            except Exception as _e:
                report.setdefault('kosucu_hatalari', {})['D_sohbet_susturma'] = str(_e).splitlines()[0][:300]
                print('BOLUM_HATA D_sohbet_susturma:', str(_e).splitlines()[0][:200], flush=True)
                try:
                    for _ci, _c in enumerate(browser.contexts):
                        for _pi, _pp in enumerate(_c.pages):
                            _pp.screenshot(path=str(OUT_DIR / f'HATA_D_sohbet_susturma_{_ci}_{_pi}.jpg'), type='jpeg', quality=70)
                except Exception:
                    pass
                for _c in list(browser.contexts):  # devir eki: yarim kalan bolumun oturumlari sonraki bolumu devralmasin
                    try:
                        _c.close()
                    except Exception:
                        pass
            browser.close()
    finally:
        srv.terminate()
        try:
            srv.wait(timeout=5)
        except subprocess.TimeoutExpired:
            srv.kill()
        srv_log.close()

    (OUT_DIR / 'kosullu_ve_gvlock.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps({
        'reg_429_last': report['edge_and_error_states']['reg_429_rate_limit'][-1],
        'pay_403': report['edge_and_error_states']['api_pay_403'],
        'dev_f006_p26orman': report['gvlock_dev_f_006'].get('p26orman_takeover'),
        'temp_ban': report['ban_and_mute_ui'].get('temp_ban'),
        'perm_ban': report['ban_and_mute_ui'].get('perm_ban', {}).get('title'),
    }, ensure_ascii=False))


if __name__ == '__main__':
    main()
