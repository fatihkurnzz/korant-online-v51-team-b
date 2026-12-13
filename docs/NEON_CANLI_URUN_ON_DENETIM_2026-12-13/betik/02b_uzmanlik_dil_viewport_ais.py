#!/usr/bin/env python3
"""
Step 4.2b & 4.3:
- All 8 specializations (FIKSTUR_CANLI: Lv15 PG-seeded accounts, real Chrome clicks + PG persistence)
- 2 factions x TR/EN x 3 mobile viewports (880x406, 667x375, 412x915) usability checks
- AI Studio §20 live-open items in real Chromium + HTTP + PG (AIS-DIL-01/02/03, AIS-ETK-01, AIS-ESY-01, AIS-PVE-01/02, AIS-ESY-10, AIS-GOR-03)
"""
import json
import os
import re
import socket
import subprocess
import sys
import time
import urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright

REPO = Path('/home/antigravity/fatihkurnzz/korant-online-v51-team-b')
RUNTIME = Path('/tmp/korant_runtime')
OUT_DIR = REPO / 'docs/NEON_CANLI_URUN_ON_DENETIM_2026-12-13/kanit/02_ftue'
OUT_DIR.mkdir(parents=True, exist_ok=True)
BETIK_DIR = REPO / 'docs/NEON_CANLI_URUN_ON_DENETIM_2026-12-13/betik'
DB_URL = 'postgres://korant_audit:korant_audit@127.0.0.1:5432/korant_neon_audit'
PORT = 18083
CTRL_PORT = 18093
BASE_URL = f'http://127.0.0.1:{PORT}/'

SPECS_BY_CLS = [
    ('sancak', 'warrior', 'spec_war_u', 'SpecWar', ['sur', 'yaran']),
    ('sancak', 'rogue',   'spec_rog_u', 'SpecRog', ['agu', 'nisanci']),
    ('ocak',   'priest',  'spec_pri_u', 'SpecPri', ['otaci', 'bozan']),
    ('ocak',   'mage',    'spec_mag_u', 'SpecMag', ['alaz', 'boran']),
]

VIEWPORTS = [(880, 406), (667, 375), (412, 915)]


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
    with urllib.request.urlopen(req, timeout=8) as r:
        return json.loads(r.read().decode('utf-8'))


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
    page.wait_for_timeout(500)
    # devir eki: fikstur hesabinda ilk giriste acilan tek seferlik bilgi pencereleri (or. 'OTO savas' -> Anladim) kapatilir
    for _ in range(4):
        m = page.locator('#modal:not([hidden]) [data-a="closeModal"]')
        if m.count() and m.last.is_visible():
            m.last.click(timeout=3000)
            page.wait_for_timeout(350)
        else:
            break


YEDEK_TIK = []
def tikla(page, sel, etiket, timeout=8000):
    # devir eki: once gercek isaretci tiklamasi; olmazsa hata ayrintisi kaydedilir (yedek DOM tiklamasi kullanilmaz)
    loc = page.locator(sel + ':visible').first
    loc.scroll_into_view_if_needed(timeout=timeout)
    try:
        loc.click(timeout=timeout)
    except Exception as e:
        info = page.evaluate('''s => { const e=[...document.querySelectorAll(s)].find(x=>x.getClientRects().length); if(!e) return 'yok'; const r=e.getBoundingClientRect(); const h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2); return {r:[r.x,r.y,r.width,r.height].map(Math.round), hit:h?(h.tagName+'.'+h.className):null} }''', sel)
        raise RuntimeError(f'{etiket} tiklanamadi: {str(e).splitlines()[0]} | {info}')


def measure_dom_usability(page):
    return page.evaluate('''() => {
        const vw = window.innerWidth, vh = window.innerHeight;
        const rot = document.documentElement.classList.contains('rot');
        const sw = document.documentElement.scrollWidth, cw = document.documentElement.clientWidth;
        const winEl = document.getElementById('win');
        const modalEl = document.getElementById('modal');
        const root = (!modalEl?.hidden && modalEl) || (!winEl?.hidden && winEl) || document.getElementById('hud');
        let smallTargets = [], smallFonts = [];
        if (root) {
            for (const el of root.querySelectorAll('button, a, [data-a], input, select')) {
                if (el.disabled || el.offsetParent === null) continue;
                const r = el.getBoundingClientRect();
                if (r.width === 0 || r.height === 0) continue;
                if (r.width < 44 || r.height < 44) {
                    smallTargets.push({ tag: el.tagName, cls: el.className, a: el.dataset?.a || '', w: Math.round(r.width), h: Math.round(r.height), txt: (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 30) });
                }
            }
            const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
            for (let n; (n = w.nextNode());) {
                if (!n.data.trim()) continue;
                const p = n.parentElement;
                if (!p || p.offsetParent === null) continue;
                const fs = parseFloat(getComputedStyle(p).fontSize);
                if (fs < 11) {
                    smallFonts.push({ fs: Math.round(fs * 10) / 10, txt: n.data.trim().slice(0, 35) });
                }
            }
        }
        return {
            vw, vh, rot, sw, cw,
            overflowX: sw > cw + 1,
            smallTargetCount: smallTargets.length,
            smallTargetsSample: smallTargets.slice(0, 8),
            smallFontCount: smallFonts.length,
            smallFontsSample: smallFonts.slice(0, 8),
            textLen: (root?.innerText || '').trim().length,
        };
    }''')


def click_vis(page, selector, timeout=5000):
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


def main():
    if wait_port('127.0.0.1', PORT, timeout=0.3) or wait_port('127.0.0.1', CTRL_PORT, timeout=0.3):
        raise RuntimeError(f'Port {PORT} or {CTRL_PORT} already in use')
    psql_query('TRUNCATE dd_players, dd_docs RESTART IDENTITY;')
    srv_log = (OUT_DIR / 'sunucu_02b.log').open('w', encoding='utf-8')
    env = os.environ.copy()
    env['DATABASE_URL'] = DB_URL
    env['PORT'] = str(PORT)
    env['CTRL_PORT'] = str(CTRL_PORT)
    env['DD_BOTS'] = '0'
    env['DD_API_RPS'] = '150'
    env['DD_API_BURST'] = '400'
    srv = subprocess.Popen(['node', str(BETIK_DIR / 'clock_server.mjs')], cwd=str(RUNTIME / 'sunucu'), env=env, stdout=srv_log, stderr=subprocess.STDOUT, text=True)

    report = {
        'kind': 'FIKSTUR_CANLI',
        'specs_8': [],
        'viewport_tr_en': [],
        'ai_studio_live': {},
    }

    try:
        if not wait_port('127.0.0.1', PORT, timeout=15.0) or srv.poll() is not None:
            raise RuntimeError('clock_server failed cleanly')

        # 1. Seed accounts via real HTTP API + PG state upgrade
        tokens = {}
        pids = {}
        for race, cls, user, cname, _ in SPECS_BY_CLS:
            post_json(f'http://127.0.0.1:{CTRL_PORT}/__auth/reset_throttle')
            reg = post_json(f'http://127.0.0.1:{PORT}/api/auth/register', {'user': user, 'pass': 'AuditPass1'})
            tok = reg['token']
            tokens[user] = tok
            post_json(f'http://127.0.0.1:{PORT}/api/char', {'type': 'char.create', 'name': cname, 'race': race, 'cls': cls, 'gender': 'f'}, token=tok)
            nk = cname.lower()
            def upgrade_lv25(st):
                st['lvl'] = 25
                st['akce'] = 100000
                st['yakut'] = 500
                st['energy'] = 120
                st['tut'] = {'s': 12, 'f': {'pot': 1, 'bar': 1, 'buy': 1, 'worm': 1, 'q': 1}, 'end': True}
                st['stages'] = {'1-1': 3, '1-2': 3, '1-3': 3, '1-4': 3, '1-5': 3, '2-1': 3}
                st['items'] = [
                    {'id': 101, 'b': 'w:sword:2', 'g': 1, 'p': 2},
                    {'id': 102, 'b': 'a:warrior:1:chest', 'g': 1, 'p': 0},
                ]
                st['nextItem'] = 105
            pids[user] = update_player_state(nk, upgrade_lv25)

        # Also create 1 fresh Lv2 char (`m03` active) for AIS-GOR-03 & AIS-ESY-10 mail seller/buyer
        post_json(f'http://127.0.0.1:{CTRL_PORT}/__auth/reset_throttle')
        reg_m03 = post_json(f'http://127.0.0.1:{PORT}/api/auth/register', {'user': 'ais_test_u', 'pass': 'AuditPass1'})
        tok_m03 = reg_m03['token']
        post_json(f'http://127.0.0.1:{PORT}/api/char', {'type': 'char.create', 'name': 'AisTest', 'race': 'sancak', 'cls': 'warrior', 'gender': 'f'}, token=tok_m03)
        def prep_m03(st):
            st['lvl'] = 2
            st['akce'] = 50000
            st['stats']['wins'] = 1
            st['mq'] = {'done': {'m01': True}}
            st['tut'] = {'s': 12, 'f': {'pot': 1, 'bar': 1, 'buy': 1, 'worm': 1, 'q': 1}, 'end': True}
            st['items'] = [{'id': 201, 'b': 'w:sword:0', 'g': 1, 'p': 0}]
            st['nextItem'] = 205
        update_player_state('aistest', prep_m03)

        # Trigger a real market listing & sale over HTTP+PG so spec_war_u gets a real server-generated sale mail!
        # devir duzeltmesi: market.list yaniti 'listings' dondurur; hata yaniti ham kaydedilir, kalan kapsam surer
        def _safe(url, body, token):
            try:
                return post_json(url, body, token=token)
            except Exception as exc:
                return {'ok': False, 'exc': str(exc)[:300]}
        msell = _safe(f'http://127.0.0.1:{PORT}/api/act', {'type': 'market.sell', 'id': 101, 'price': 500}, tokens['spec_war_u'])
        if not (msell.get('ok')):
            # fiyat sinirina takildiysa sinirin icindeki bir fiyatla tekrar dene (reddi de kanit olarak tut)
            report['ai_studio_live']['market_sell_ilk_red'] = msell
            msell = _safe(f'http://127.0.0.1:{PORT}/api/act', {'type': 'market.sell', 'id': 101, 'price': 5000}, tokens['spec_war_u'])
        mlist = _safe(f'http://127.0.0.1:{PORT}/api/act', {'type': 'market.list'}, tokens['spec_rog_u'])
        lst = ((mlist.get('result') or {}).get('listings') or [])
        listing_id = lst[0]['id'] if lst else None
        mbuy = _safe(f'http://127.0.0.1:{PORT}/api/act', {'type': 'market.buy', 'id': listing_id}, tokens['spec_rog_u']) if listing_id else {'ok': False, 'not': 'ilan yok'}
        report['ai_studio_live']['market_http'] = {'sell': msell, 'list_n': len(lst), 'buy': mbuy}

        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True, args=['--no-sandbox', '--disable-dev-shm-usage'])

            # Part A: All 8 specializations in real Chrome
            for race, cls, user, cname, (sp1, sp2) in SPECS_BY_CLS:
                ctx = None
                errs = []
                try:
                    ctx = browser.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR', service_workers='block')
                    page = ctx.new_page()
                    errs = []
                    page.on('pageerror', lambda e: errs.append(str(e)))
                    browser_login_enter(page, user)

                    click_vis(page, '[data-a="party"]')
                    page.locator('#win .tabs [data-id="skill"]').wait_for(state='visible', timeout=8000)
                    page.locator('#win .tabs [data-id="skill"]').click()
                    page.wait_for_timeout(300)
                    if page.locator('[data-a="skv"][data-id="path"]').count() > 0 and page.locator('[data-a="skv"][data-id="path"]').is_visible():
                        page.locator('[data-a="skv"][data-id="path"]').click()
                        page.wait_for_timeout(300)

                    # Pick sp1
                    tikla(page, f'[data-a="pathPick"][data-k="{sp1}"]', 'pathPick sp1')
                    page.locator(f'#modal [data-a="pathGo"][data-k="{sp1}"]').wait_for(state='visible', timeout=5000)
                    try:
                        tikla(page, f'#modal [data-a="pathGo"][data-k="{sp1}"]', 'pathGo sp1')
                    except Exception as _e:
                        raise RuntimeError('pathGo sp1 tiklanamadi: ' + str(_e).splitlines()[0])
                    page.wait_for_timeout(500)
                    sp1_dom = page.locator('#page .yhead').inner_text() if page.locator('#page .yhead').count() > 0 else page.locator('#page').inner_text()[:200]
                    sp1_pg = json.loads(psql_query(f"SELECT state FROM dd_players WHERE name_key = '{cname.lower()}';"))['heroes']['h0'].get('path')

                    # Switch to sp2 (devir: yol gorunumu yeniden acilir)
                    if not page.locator('[data-a="pathChange"]').is_visible() and page.locator('[data-a="skv"][data-id="path"]').count() > 0:
                        page.locator('[data-a="skv"][data-id="path"]').first.click()
                        page.wait_for_timeout(400)
                    page.locator('[data-a="pathChange"]').first.click(timeout=8000)
                    page.locator(f'[data-a="pathPick"][data-k="{sp2}"]').wait_for(state='visible', timeout=5000)
                    tikla(page, f'[data-a="pathPick"][data-k="{sp2}"]', 'pathPick sp2')
                    page.locator(f'#modal [data-a="pathGo"][data-k="{sp2}"]').wait_for(state='visible', timeout=5000)
                    try:
                        tikla(page, f'#modal [data-a="pathGo"][data-k="{sp2}"]', 'pathGo sp2')
                    except Exception as _e:
                        raise RuntimeError('pathGo sp2 tiklanamadi: ' + str(_e).splitlines()[0])
                    page.wait_for_timeout(500)
                    sp2_dom = page.locator('#page .yhead').inner_text() if page.locator('#page .yhead').count() > 0 else page.locator('#page').inner_text()[:200]
                    sp2_pg = json.loads(psql_query(f"SELECT state FROM dd_players WHERE name_key = '{cname.lower()}';"))['heroes']['h0'].get('path')

                    report['specs_8'].append({
                        'race': race, 'cls': cls, 'char': cname,
                        'sp1': sp1, 'sp1_pg': sp1_pg, 'sp1_ok': sp1_pg == sp1, 'sp1_head': sp1_dom.splitlines()[0] if sp1_dom else '',
                        'sp2': sp2, 'sp2_pg': sp2_pg, 'sp2_ok': sp2_pg == sp2, 'sp2_head': sp2_dom.splitlines()[0] if sp2_dom else '',
                        'page_errors': errs,
                    })
                    ctx.close()
                except Exception as exc:
                    shot = OUT_DIR / f'uzmanlik_hata_{cname}.jpg'
                    try:
                        page.screenshot(path=str(shot), type='jpeg', quality=75)
                    except Exception:
                        pass
                    report['specs_8'].append({'race': race, 'cls': cls, 'char': cname, 'sp1': sp1, 'sp2': sp2, 'sp1_ok': False, 'sp2_ok': False,
                                              'hata': str(exc).splitlines()[0][:300], 'ekran': shot.name, 'page_errors': errs, 'durum': 'KOSUCU_ADIMI_TAMAMLANAMADI'})
                    try:
                        ctx.close()
                    except Exception:
                        pass

            # Part B: 2 Factions x TR/EN x 3 Viewports + AI Studio §20 Live Checks
            for race, user in [('sancak', 'spec_war_u'), ('ocak', 'spec_pri_u')]:
                for vw, vh in VIEWPORTS:
                    for lang in ['tr', 'en']:
                        try:
                            ctx = browser.new_context(viewport={'width': vw, 'height': vh}, has_touch=True, is_mobile=True, locale='tr-TR' if lang == 'tr' else 'en-US', service_workers='block')
                            page = ctx.new_page()
                            p_errs = []
                            c_errs = []
                            page.on('pageerror', lambda e: p_errs.append(str(e)))
                            page.on('console', lambda m: c_errs.append(m.text) if m.type == 'error' and 'favicon.ico' not in (m.location or {}).get('url', '') else None)

                            browser_login_enter(page, user)
                            # Switch language via UI Settings -> Dil tab
                            click_vis(page, '[data-a="drawer"]')
                            tikla(page, '#modal [data-a="settings"]', '\'#modal [data-a="settings"]\'')
                            tikla(page, '#win .tabs [data-id="dil"]', '\'#win .tabs [data-id="dil"]\'')
                            tikla(page, f'#page [data-a="ayLang"][data-l="{lang}"]', 'f\'#page [data-a="ayLang"][data-l="{lang}')
                            page.wait_for_timeout(450)
                            tikla(page, '#win [data-a="closeWin"]', '\'#win [data-a="closeWin"]\'')
                            page.wait_for_timeout(300)

                            screens_metrics = {}
                            screens_metrics['hub'] = measure_dom_usability(page)

                            routes = [
                                ('karakter', lambda: click_vis(page, '[data-a="party"]')),
                                ('gorevler', lambda: click_vis(page, '[data-a="quests"]')),
                                ('klan',     lambda: click_vis(page, '[data-a="clan"]')),
                            ]
                            for rname, opener in routes:
                                opener()
                                page.locator('#win').wait_for(state='visible', timeout=6000)
                                page.wait_for_timeout(350)
                                screens_metrics[rname] = measure_dom_usability(page)
                                tikla(page, '#win [data-a="closeWin"]', '\'#win [data-a="closeWin"]\'')
                                page.wait_for_timeout(200)

                            # Drawer -> Codex/Rehber + Kapı Dungeons & Events
                            click_vis(page, '[data-a="drawer"]')
                            click_vis(page, '#modal [data-a="codexMenu"], #modal [data-a="codex"]')
                            page.locator('#win').wait_for(state='visible', timeout=6000)
                            page.wait_for_timeout(350)
                            screens_metrics['rehber'] = measure_dom_usability(page)
                            if race == 'sancak' and vw == 880:
                                tikla(page, '#page [data-a="rhSel"][data-id="zindan"]', '\'#page [data-a="rhSel"][data-id="zindan"')
                                page.wait_for_timeout(250)
                                zindan_txt = page.locator('#page .rh-page').inner_text()
                                tikla(page, '#page [data-a="rhSel"][data-id="esya"]', '\'#page [data-a="rhSel"][data-id="esya"]\'')
                                page.wait_for_timeout(250)
                                esya_txt = page.locator('#page .rh-page').inner_text()
                                report['ai_studio_live'][f'rehber_{lang}'] = {
                                    'AIS-ETK-01_rift_line': [l for l in zindan_txt.splitlines() if 'yarık' in l.lower() or 'rift' in l.lower() or '3' in l or '5' in l][:4],
                                    'AIS-ESY-01_esya_sample': esya_txt[:450],
                                }
                            tikla(page, '#win [data-a="closeWin"]', '\'#win [data-a="closeWin"]\'')
                            page.wait_for_timeout(200)

                            # Kapı -> Dungeons & Events (AIS-PVE-01/02)
                            click_vis(page, '[data-a="savas"]')
                            tikla(page, '#modal [data-a="svGo"]', '\'#modal [data-a="svGo"]\'')
                            page.locator('#win').wait_for(state='visible', timeout=6000)
                            page.wait_for_timeout(350)
                            screens_metrics['kapi_zones'] = measure_dom_usability(page)
                            tikla(page, '#win .tabs [data-id="dungeons"]', '\'#win .tabs [data-id="dungeons"]\'')
                            page.wait_for_timeout(350)
                            screens_metrics['kapi_dungeons'] = measure_dom_usability(page)
                            if race == 'sancak' and vw == 880:
                                dng_txt = page.locator('#page').inner_text()
                                tikla(page, '#win .tabs [data-id="events"]', '\'#win .tabs [data-id="events"]\'')
                                page.wait_for_timeout(450)
                                ev_txt = page.locator('#page').inner_text()
                                report['ai_studio_live'][f'kapi_{lang}'] = {
                                    'dungeons_sample': dng_txt[:400],
                                    'events_sample': ev_txt[:400],
                                }
                            tikla(page, '#win [data-a="closeWin"]', '\'#win [data-a="closeWin"]\'')
                            page.wait_for_timeout(200)

                            # Posta (check AIS-ESY-10 on spec_war_u)
                            if race == 'sancak' and vw == 880:
                                # Handle k11 collapsed cluster if k11h-posta is inside k11h-sag
                                if not any(page.locator('[data-a="mail"]').nth(i).is_visible() for i in range(page.locator('[data-a="mail"]').count())):
                                    click_vis(page, '[data-a="k11Kume"][data-k="sag"]')
                                    tikla(page, '#modal [data-a="mail"]', '\'#modal [data-a="mail"]\'')
                                else:
                                    click_vis(page, '[data-a="mail"]')
                                page.locator('#win').wait_for(state='visible', timeout=6000)
                                page.wait_for_timeout(400)
                                mail_txt = page.locator('#page').inner_text()
                                report['ai_studio_live'][f'mail_{lang}'] = mail_txt[:400]
                                tikla(page, '#win [data-a="closeWin"]', '\'#win [data-a="closeWin"]\'')

                            report['viewport_tr_en'].append({
                                'race': race, 'viewport': f'{vw}x{vh}', 'lang': lang,
                                'overflow_screens': [k for k, m in screens_metrics.items() if m['overflowX']],
                                'small_target_screens': {k: m['smallTargetCount'] for k, m in screens_metrics.items() if m['smallTargetCount'] > 0},
                                'small_font_screens': {k: m['smallFontCount'] for k, m in screens_metrics.items() if m['smallFontCount'] > 0},
                                'page_errors': p_errs,
                                'console_errors': c_errs,
                            })
                            ctx.close()

                        except Exception as exc:
                            report.setdefault('kosucu_hatalari', []).append({'bolum': 'B_dil_viewport', 'ctx': str(locals().get('lang')) + ' ' + str(locals().get('vw')) + 'x' + str(locals().get('vh')) + ' ' + str(locals().get('race')), 'hata': str(exc).splitlines()[0][:300]})
                            try:
                                ctx.close()
                            except Exception:
                                pass
            # Part C: AIS-GOR-03 m03 live check in TR & EN
            try:
                for lang in ['tr', 'en']:
                    ctx = browser.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR' if lang == 'tr' else 'en-US', service_workers='block')
                    page = ctx.new_page()
                    browser_login_enter(page, 'ais_test_u')
                    if lang == 'en':
                        click_vis(page, '[data-a="drawer"]')
                        tikla(page, '#modal [data-a="settings"]', '\'#modal [data-a="settings"]\'')
                        tikla(page, '#win .tabs [data-id="dil"]', '\'#win .tabs [data-id="dil"]\'')
                        tikla(page, '#page [data-a="ayLang"][data-l="en"]', '\'#page [data-a="ayLang"][data-l="en"]\'')
                        page.wait_for_timeout(350)
                        tikla(page, '#win [data-a="closeWin"]', '\'#win [data-a="closeWin"]\'')
                    click_vis(page, '[data-a="quests"]')
                    page.locator('#win').wait_for(state='visible', timeout=6000)
                    tikla(page, '#win .tabs [data-id="main"]', '\'#win .tabs [data-id="main"]\'')
                    page.wait_for_timeout(350)
                    mq_txt = page.locator('#page').inner_text()
                    report['ai_studio_live'][f'AIS-GOR-03_{lang}'] = [l for l in mq_txt.splitlines() if 'yetenek' in l.lower() or 'skill' in l.lower() or 'stat' in l.lower() or 'puan' in l.lower()][:6]
                    ctx.close()

            except Exception as exc:
                report.setdefault('kosucu_hatalari', []).append({'bolum': 'C_AIS_GOR_03', 'ctx': str(locals().get('lang')) + ' ' + str(locals().get('vw')) + 'x' + str(locals().get('vh')) + ' ' + str(locals().get('race')), 'hata': str(exc).splitlines()[0][:300]})
                try:
                    ctx.close()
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

    (OUT_DIR / 'uzmanlik_dil_viewport_ais.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print('SPECS_OK:', sum(1 for x in report['specs_8'] if x['sp1_ok'] and x['sp2_ok']), '/ 4 classes (8 specs)')
    print('VP_LANG_RUNS:', len(report['viewport_tr_en']), 'overflow_total:', sum(len(x['overflow_screens']) for x in report['viewport_tr_en']))


if __name__ == '__main__':
    main()
