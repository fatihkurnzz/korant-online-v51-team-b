#!/usr/bin/env python3
"""
Step 4.2: Full Natural Browser FTUE (DOGAL_CANLI) across 2 factions x 4 classes (8 fresh characters)
against unmodified sunucu.mjs (via clock_server.mjs) + PostgreSQL 16 + real Google Chrome.
Also logs live #tutlayer guide targets, k11 HUD target mismatches, and Step 6 (equip) soft-lock behavior.
"""
import csv
import json
import os
import socket
import subprocess
import sys
import time
import urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright

REPO = Path('/home/antigravity/fatihkurnzz/korant-online-v51-team-b')
RUNTIME = Path('/tmp/korant_runtime')
OUT_DIR = REPO / 'docs/NEON_CANLI_URUN_ON_DENETIM_2026-12-13/kanit' / os.environ.get('FTUE_OUT', '02_ftue_devam')  # devir: Neon ozgun 02_ftue/ korunur
OUT_DIR.mkdir(parents=True, exist_ok=True)
BETIK_DIR = REPO / 'docs/NEON_CANLI_URUN_ON_DENETIM_2026-12-13/betik'
DB_URL = 'postgres://korant_audit:korant_audit@127.0.0.1:5432/korant_neon_audit'
PORT = 18082
CTRL_PORT = 18092
BASE_URL = f'http://127.0.0.1:{PORT}/'
FTUE_TIMEOUT_S = int(os.environ.get('FTUE_TIMEOUT_S', '360'))

CHARACTERS = [
    ('sancak', 'warrior', 'ftue_sancak_1', 'AuditPass1', 'ElSavas'),
    ('sancak', 'rogue',   'ftue_sancak_1', 'AuditPass1', 'ElSuikast'),
    ('sancak', 'mage',    'ftue_sancak_1', 'AuditPass1', 'ElBuyucu'),
    ('sancak', 'priest',  'ftue_sancak_2', 'AuditPass1', 'ElSifaci'),
    ('ocak',   'warrior', 'ftue_ocak_1',   'AuditPass1', 'KrSavas'),
    ('ocak',   'rogue',   'ftue_ocak_1',   'AuditPass1', 'KrSuikast'),
    ('ocak',   'mage',    'ftue_ocak_1',   'AuditPass1', 'KrBuyucu'),
    ('ocak',   'priest',  'ftue_ocak_2',   'AuditPass1', 'KrSifaci'),
]


def wait_port(host, port, timeout=15.0):
    t0 = time.time()
    while time.time() - t0 < timeout:
        try:
            with socket.create_connection((host, port), timeout=1.0):
                return True
        except OSError:
            time.sleep(0.2)
    return False


def post_json(url, data=None):
    req = urllib.request.Request(
        url,
        data=json.dumps(data or {}).encode('utf-8'),
        headers={'Content-Type': 'application/json'},
        method='POST',
    )
    with urllib.request.urlopen(req, timeout=5) as r:
        return json.loads(r.read().decode('utf-8'))


def click_if_visible(page, selector, timeout=1500, force=False, err_list=None):
    loc = page.locator(selector)
    n = loc.count()
    for i in range(n):
        el = loc.nth(i)
        try:
            if el.is_visible():
                el.click(timeout=timeout, force=force)
                return True
        except Exception as exc:
            if err_list is not None:
                err_list.append(f"{selector}: {str(exc).splitlines()[0]}")
            continue
    return False


def run_one_character(browser, idx, race, cls, user, passwd, char_name, is_new_acct):
    ctx = browser.new_context(
        viewport={'width': 880, 'height': 406},
        has_touch=True,
        is_mobile=True,
        locale='tr-TR',
        service_workers='block',
    )
    page = ctx.new_page()
    console_errs = []
    page_errs = []
    http_errs = []
    steps_log = []
    anomalies = []

    page.on('console', lambda m: console_errs.append({'type': m.type, 'text': m.text, 'url': (m.location or {}).get('url', '')}) if m.type == 'error' and 'favicon.ico' not in (m.location or {}).get('url', '') else None)
    page.on('pageerror', lambda e: page_errs.append(str(e)))
    page.on('response', lambda r: http_errs.append({'url': r.url, 'status': r.status}) if r.status >= 400 and 'favicon.ico' not in r.url else None)

    t0 = time.time()
    result = {
        'index': idx,
        'race': race,
        'cls': cls,
        'user': user,
        'char_name': char_name,
        'kind': 'DOGAL_CANLI',
        'steps_reached': [],
        'anomalies': anomalies,
        'equip_softlock_observed': False,
        'worm_defeated': False,
        'rescue_card_seen': False,
        'tut_end': False,
        'reload_persisted': False,
        'relogin_persisted': False,
    }

    try:
        page.goto(BASE_URL, wait_until='domcontentloaded')
        page.locator('#loading .sv-go, #loading .ld-go').wait_for(state='visible', timeout=15000)
        page.locator('#loading .sv-go, #loading .ld-go').click()
        page.locator('#giris').wait_for(state='visible', timeout=15000)

        if is_new_acct:
            page.locator('#giris [data-m="register"]').click()
            page.locator('#giris input[name="user"]').fill(user)
            page.locator('#giris input[name="pass"]').fill(passwd)
            page.locator('#giris input[name="pass2"]').fill(passwd)
            page.locator('#giris button.gr-go').click()
        else:
            page.locator('#giris input[name="user"]').fill(user)
            page.locator('#giris input[name="pass"]').fill(passwd)
            page.locator('#giris button.gr-go').click()

        page.locator('#olz, #tksel').wait_for(state='visible', timeout=15000)
        if page.locator('#tksel').is_visible():
            page.locator('#tksel [data-a="charCreate"]').first.click()
            page.locator('#olz').wait_for(state='visible', timeout=10000)

        page.locator(f'#olz [data-o="race"][data-v="{race}"]').click()
        page.locator(f'#olz [data-o="cls"][data-v="{cls}"]').click()
        page.locator('#olzname').fill(char_name)
        page.locator('#olzgo').click()
        page.locator('#tksel').wait_for(state='visible', timeout=15000)
        page.locator('#tkenter').click()

        # Skip fragman if shown
        for _ in range(25):
            if page.locator('#fragman .fskip').count() > 0 and page.locator('#fragman .fskip').is_visible():
                click_if_visible(page, '#fragman .fskip')
                break
            if page.locator('#p26orman').count() > 0 and page.locator('#p26orman').is_visible():
                break
            page.wait_for_timeout(200)

        seen_steps = set()
        seen_anomalies = set()
        equip_softlock_handled = False
        last_step = None
        stuck_counter = 0
        last_click_errs = []

        for tick in range(900):
            if time.time() - t0 > FTUE_TIMEOUT_S:
                anomalies.append({'type': 'TIMEOUT', 'tick': tick, 'last_step': last_step})
                break

            st = page.evaluate('''() => {
                const elVis = s => { const e = document.querySelector(s); return !!e && !e.hidden && e.getClientRects().length > 0; };
                const tutNext = document.querySelector('#tut [data-t="next"]');
                const tutCardBtn = document.querySelector('#tut [data-t="rescue"], #tut [data-t="close"]');
                const winTitle = !document.getElementById('win')?.hidden ? document.querySelector('#win header h2')?.innerText?.trim() : null;
                const modalVis = !document.getElementById('modal')?.hidden;
                const orman = document.getElementById('p26orman');
                const ormanOn = !!orman && !orman.hidden && !orman.classList.contains('yukleniyor');
                const battleOn = !document.getElementById('battleUI')?.hidden;
                const holeEl = document.querySelector('#tut .thole');
                const blkEls = [...document.querySelectorAll('#tut .tblk')].filter(b => b.style.display !== 'none' && b.getBoundingClientRect().width > 0);
                const k11On = document.documentElement.classList.contains('k11');
                const h21On = document.documentElement.classList.contains('h21');
                const hudVis = !document.getElementById('hud')?.hidden;
                const tutVis = !document.getElementById('tut')?.hidden;
                const tutProg = tutVis ? (document.querySelector('#tut .tprog small')?.innerText?.trim() || null) : null;
                const tutTxt = tutVis ? (document.querySelector('#tut .ttxt')?.innerText?.trim() || null) : null;
                const bwhoTxt = battleOn ? (document.getElementById('bwho')?.innerText?.trim() || null) : null;
                return {
                    ormanOn,
                    ormanScene: orman?.dataset?.s || null,
                    battleOn,
                    modalVis,
                    winTitle,
                    hudVis,
                    tutVis,
                    k11On,
                    h21On,
                    tutProg,
                    tutTxt,
                    bwhoTxt,
                    tutNextVis: elVis('#tut [data-t="next"]'),
                    tutNextText: tutNext?.innerText?.trim() || null,
                    tutCardVis: elVis('#tut [data-t="rescue"], #tut [data-t="close"]'),
                    tutCardAttr: tutCardBtn?.dataset?.t || null,
                    holeVis: !!holeEl && !holeEl.hidden,
                    blkCount: blkEls.length,
                    hasS2Savas: elVis('.s2-savas'),
                    hasK11Savas: elVis('.k11h-savas'),
                    hasK11Party: elVis('.k11h-nav[data-a="party"]'),
                    hasK11Quests: elVis('.k11h-nav[data-a="quests"]'),
                    hasS2Party: elVis('.s2-dock [data-a="party"], .dock [data-a="party"]'),
                    hasDsWr: elVis('.ds[data-s="wr"]'),
                    hasKxSlotWr: elVis('.kx-slot[data-s="wr"]'),
                    inCarsi: document.documentElement.dataset.place === 'carsi',
                };
            }''')

            txt_sig = (st['tutTxt'] or '')[:40]
            cur_sig = f"{st['ormanScene']}|{st['tutProg']}|{txt_sig}|{st['tutCardAttr']}|{st['winTitle']}|{st['battleOn']}|{st['modalVis']}|{st['tutNextVis']}"
            if cur_sig != last_step:
                steps_log.append({'tick': tick, 't': round(time.time() - t0, 2), **st})
                last_step = cur_sig
                stuck_counter = 0
            else:
                stuck_counter += 1

            if stuck_counter in (4, 12) and st['battleOn']:
                bdbg = page.evaluate('''() => {
                    const hitAt = s => {
                        const el = document.querySelector(s);
                        if (!el) return null;
                        const r = el.getBoundingClientRect();
                        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
                        const top = document.elementFromPoint(cx, cy);
                        return {
                            sel: s,
                            rect: r.toJSON(),
                            topTag: top?.tagName || null,
                            topId: top?.id || null,
                            topClass: top?.className || null,
                            parentId: top?.parentElement?.id || null,
                            insideTarget: el.contains(top),
                        };
                    };
                    const perde = document.getElementById('p26perde');
                    const tut = document.getElementById('tut');
                    const tbub = tut?.querySelector('.tbub');
                    const tdim = tut?.querySelector('.tdim');
                    const otip = document.querySelector('.oto-tip');
                    return {
                        bspeed: document.getElementById('bspeed')?.innerText || '',
                        bautoCls: document.getElementById('bauto')?.className || '',
                        hits: {
                            bspeed: hitAt('#bspeed'),
                            bauto: hitAt('#bauto'),
                            basicSkill: hitAt('#skills .skill.basic:not([disabled])'),
                            targetHud: hitAt('#overlay .hud.targetable'),
                        },
                        layers: {
                            perde: perde ? { className: perde.className, rect: perde.getBoundingClientRect().toJSON() } : null,
                            tut: tut ? {
                                hidden: tut.hidden,
                                tbubClass: tbub?.className || null,
                                tbubRect: tbub ? tbub.getBoundingClientRect().toJSON() : null,
                                tblkRects: [...tut.querySelectorAll('.tblk')].filter(b => b.style.display !== 'none' && b.getBoundingClientRect().width > 0).map(b => b.getBoundingClientRect().toJSON()),
                                tdimClass: tdim?.className || null,
                            } : null,
                            modalHidden: document.getElementById('modal')?.hidden,
                            winHidden: document.getElementById('win')?.hidden,
                            otoTipRect: otip ? otip.getBoundingClientRect().toJSON() : null,
                        },
                        skills: [...document.querySelectorAll('#skills .skill')].map(x => ({
                            cls: x.className,
                            disabled: x.disabled,
                            pot: x.dataset?.pot || null,
                            vis: !x.hidden && x.getClientRects().length > 0,
                        })),
                        overlayTargetable: [...document.querySelectorAll('#overlay .hud.targetable')].map(x => ({cls: x.className, rect: x.getBoundingClientRect().toJSON()})),
                        bwho: document.getElementById('bwho')?.innerText || '',
                    };
                }''')
                bdbg['last_click_errs'] = list(last_click_errs)
                steps_log.append({'tick': tick, 't': round(time.time() - t0, 2), 'battle_debug': bdbg})
                if stuck_counter == 4 and idx == 0:
                    page.screenshot(path=str(OUT_DIR / 'debug_battle_stuck.jpg'), type='jpeg', quality=80)

            last_click_errs.clear()

            if st['tutProg']:
                seen_steps.add(st['tutProg'])

            # Check k11 tutorial hole anomaly when on hub without window/modal/battle
            if st['hudVis'] and not st['ormanOn'] and not st['battleOn'] and not st['modalVis'] and not st['winTitle'] and not st['tutNextVis'] and not st['tutCardVis']:
                if st['k11On'] and not st['holeVis'] and st['tutTxt']:
                    key = f"missing_hole|{st['tutProg']}|{st['tutTxt'][:40]}"
                    if key not in seen_anomalies:
                        seen_anomalies.add(key)
                        anomalies.append({
                            'type': 'K11_TUT_TARGET_MISSING',
                            'tutProg': st['tutProg'],
                            'tutTxt': st['tutTxt'],
                            'hasK11Savas': st['hasK11Savas'],
                            'hasK11Party': st['hasK11Party'],
                            'hasK11Quests': st['hasK11Quests'],
                        })

            # 1. Rescue / Completion Cards in #tut
            if st['tutCardVis']:
                attr = st['tutCardAttr']
                if attr == 'rescue':
                    result['rescue_card_seen'] = True
                    result['worm_defeated'] = True
                if click_if_visible(page, f'#tut [data-t="{attr}"]'):
                    if attr == 'close':
                        page.wait_for_timeout(500)
                        click_if_visible(page, '#modal [data-a="closeModal"], #modal .mx')
                        result['tut_end'] = True
                        break
                    page.wait_for_timeout(400)
                continue

            # 2. #p26orman (story & battle 1 & ganimet)
            if st['ormanOn'] and not st['battleOn'] and not st['modalVis']:
                if click_if_visible(page, '#p26orman [data-o="next"]:not([disabled])'):
                    page.wait_for_timeout(350)
                    continue

            # 3. #battleUI
            if st['battleOn'] and not st['modalVis']:
                def click_center_if_unobstructed(sel):
                    info = page.evaluate('''(s) => {
                        for (const el of document.querySelectorAll(s)) {
                            const r = el.getBoundingClientRect();
                            if (r.width <= 0 || r.height <= 0 || el.hidden || el.disabled) continue;
                            const cs = getComputedStyle(el);
                            if (cs.visibility === 'hidden' || cs.display === 'none') continue;
                            const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
                            const top = document.elementFromPoint(cx, cy);
                            if (top && (el === top || el.contains(top))) return { x: cx, y: cy };
                        }
                        return null;
                    }''', sel)
                    if info:
                        page.mouse.click(info['x'], info['y'])
                        return True
                    return False

                txt_lo = (st['tutTxt'] or '').lower()
                bwho_lo = (st['bwhoTxt'] or '').lower()
                if (
                    'önce bir iksir iç' in bwho_lo
                    or (('iksir' in txt_lo) and ('azaldı' in txt_lo or 'içmeden' in txt_lo))
                    or (
                        page.locator('#skills .skill.basic:not([disabled]), #skills .skill.act:not([disabled])').count() == 0
                        and page.locator('#skills [data-pot]:not([disabled])').count() > 0
                    )
                ):
                    if click_center_if_unobstructed('#skills [data-pot="hp"]:not([disabled])') or click_center_if_unobstructed('#skills [data-pot="mp"]:not([disabled])'):
                        page.wait_for_timeout(250)
                        continue
                if 'oto’yu kapat' in txt_lo or "oto'yu kapat" in txt_lo:
                    if click_center_if_unobstructed('#bauto.on:not([disabled])'):
                        page.wait_for_timeout(150)
                bspeed = page.locator('#bspeed:not(.off)')
                if bspeed.count() > 0 and bspeed.is_visible() and bspeed.inner_text().strip() in ('1x', '2x'):
                    click_center_if_unobstructed('#bspeed:not(.off)')
                    page.wait_for_timeout(80)
                prog = st['tutProg'] or ''
                in_manual_step = ('Adım 1/' in prog) or ('Adım 2/' in prog)
                bauto = page.locator('#bauto:not([disabled])')
                if not in_manual_step and 'oto’yu kapat' not in txt_lo and bauto.count() > 0 and bauto.is_visible() and 'on' not in (bauto.get_attribute('class') or ''):
                    click_center_if_unobstructed('#bauto:not([disabled])')
                    page.wait_for_timeout(150)

                want_act = ('ilk yetenek' in txt_lo or 'bir yetenek' in txt_lo or 'yetenek yuvasına dokun' in txt_lo or ('yetenek' in txt_lo and 'şimdilik soldaki' not in txt_lo and 'seviye atladıkça' not in txt_lo))
                acted = False
                if want_act:
                    acted = click_center_if_unobstructed('#skills .skill.act:not([disabled])')
                if not acted:
                    acted = click_center_if_unobstructed('#skills .skill.basic:not([disabled])') or click_center_if_unobstructed('#skills .skill.act:not([disabled])')

                if acted:
                    page.wait_for_timeout(80)
                    if not click_center_if_unobstructed('#overlay .hud.targetable'):
                        click_center_if_unobstructed('#skills .skill.sel:not([disabled])')
                    page.wait_for_timeout(200)
                    continue
                if click_center_if_unobstructed('#overlay .hud.targetable'):
                    page.wait_for_timeout(200)
                    continue
                page.wait_for_timeout(220)
                continue

            # 4. #modal or #page VS prep / win dialogs
            if click_if_visible(page, '#modal [data-a="vsStart"], #page [data-a="vsStart"]'):
                page.wait_for_timeout(500)
                continue

            if st['modalVis']:
                if click_if_visible(page, '#modal [data-a="hub"]'):
                    page.wait_for_timeout(450)
                    continue
                if click_if_visible(page, '#modal [data-a="npcWorm"]'):
                    page.wait_for_timeout(400)
                    continue
                if click_if_visible(page, '#modal [data-a="svGo"]'):
                    page.wait_for_timeout(400)
                    continue
                if click_if_visible(page, '#modal [data-a="gateCarsi"]'):
                    page.wait_for_timeout(450)
                    continue
                if click_if_visible(page, '#modal [data-a="kxEquip"]'):
                    page.wait_for_timeout(450)
                    continue
                if click_if_visible(page, '#modal button[data-a="dlgNext"]'):  # devir eki: NPC diyalogu kapatilmadan ilerletilir
                    page.wait_for_timeout(450)
                    continue
                if click_if_visible(page, '#modal [data-a="closeModal"], #modal .mx'):
                    page.wait_for_timeout(350)
                    continue

            # 5. #tut "Devam" / "Yemin Pazarı'na git" / "Bitir" button
            if st['tutNextVis']:
                if click_if_visible(page, '#tut [data-t="next"]:not([disabled])'):
                    page.wait_for_timeout(150)
                    click_if_visible(page, '#tut [data-t="next"]:not([disabled])')
                    page.wait_for_timeout(400)
                    continue

            # 6. Window actions (#win open)
            if st['winTitle'] == 'Kapı':
                clicked_stage = False
                for sid in ['1-5', '1-4', '1-3', '1-2', '1-1']:
                    sel = f'#page [data-a="stage"][data-id="{sid}"]:not([disabled])'
                    if st['tutTxt'] and sid.replace('-', '.') in st['tutTxt']:
                        if click_if_visible(page, sel):
                            clicked_stage = True
                            break
                if not clicked_stage:
                    stages = page.locator('#page [data-a="stage"]:not([disabled])')
                    for i in range(stages.count() - 1, -1, -1):
                        if stages.nth(i).is_visible():
                            stages.nth(i).click(timeout=1500)
                            clicked_stage = True
                            break
                if not clicked_stage:
                    click_if_visible(page, '#win .tabs [data-id="zones"]')
                page.wait_for_timeout(350)
                continue

            if st['winTitle'] == 'Tüccar Halvor':
                if click_if_visible(page, '#page [data-a="npcBuy"]:not([disabled])'):
                    page.wait_for_timeout(450)
                    continue

            if st['winTitle'] == 'Karakter':
                if st['tutTxt'] and 'yetenek' in st['tutTxt'].lower():
                    if click_if_visible(page, '#win .tabs [data-id="skill"]'):
                        page.wait_for_timeout(400)
                        continue
                # Step 6 (equip): test REAL pointer click & elementFromPoint on .kx-slot[data-s="wr"] and [data-a="kxPick"]!
                if st['tutProg'] and 'Adım 6/' in st['tutProg']:
                    target_sel = '#page [data-a="kxPick"]' if page.locator('#page [data-a="kxPick"]').count() > 0 else '#page .kx-slot[data-s="wr"]'
                    pick = page.locator(target_sel).first
                    if pick.count() > 0 and pick.is_visible():
                        hit_info = page.evaluate('''(sel) => {
                            const el = document.querySelector(sel);
                            if (!el) return null;
                            const r = el.getBoundingClientRect();
                            const top = document.elementFromPoint(r.left + r.width/2, r.top + r.height/2);
                            const eqTab = document.querySelector('.tabs [data-id="eq"]');
                            return {
                                sel,
                                topTag: top?.tagName,
                                topClass: top?.className,
                                topParentId: top?.parentElement?.id,
                                sameOrChild: el.contains(top),
                                eqTabText: eqTab?.innerText || null,
                            };
                        }''', target_sel)
                        if not st['hasDsWr'] and st['hasKxSlotWr'] and not result['equip_softlock_observed']:
                            anomalies.append({
                                'type': 'EQUIP_STEP_STALE_SELECTOR',
                                'tutProg': st['tutProg'],
                                'tutTxt': st['tutTxt'],
                                'hasDsWr': st['hasDsWr'],
                                'hasKxSlotWr': st['hasKxSlotWr'],
                                'blkCount': st['blkCount'],
                                'hit_info': hit_info,
                            })
                        try:
                            pick.click(timeout=1500)
                            page.wait_for_timeout(350)
                            continue
                        except Exception as click_err:
                            if not result['equip_softlock_observed']:
                                result['equip_softlock_observed'] = True
                                anomalies.append({
                                    'type': 'EQUIP_POINTER_INTERCEPTED_SOFTLOCK',
                                    'tutProg': st['tutProg'],
                                    'hit_info': hit_info,
                                    'error': str(click_err).splitlines()[0],
                                })
                            if idx == 0:
                                page.screenshot(path=str(OUT_DIR / 'ftue_equip_softlock_sancak.jpg'), type='jpeg', quality=80)
                            elif race == 'ocak' and not (OUT_DIR / 'ftue_equip_softlock_ocak.jpg').exists():
                                page.screenshot(path=str(OUT_DIR / 'ftue_equip_softlock_ocak.jpg'), type='jpeg', quality=80)
                            if not equip_softlock_handled:
                                equip_softlock_handled = True
                                page.goto(BASE_URL + '?tut=0', wait_until='domcontentloaded')
                                page.locator('#loading .sv-go, #loading .ld-go').first.wait_for(state='visible', timeout=15000)
                                page.locator('#loading .sv-go, #loading .ld-go').first.click()
                                page.locator('#tkenter').wait_for(state='visible', timeout=15000)
                                page.locator('#tkenter').click()
                                page.locator('#hud').wait_for(state='visible', timeout=15000)
                                page.wait_for_timeout(400)
                                click_if_visible(page, '#hud [data-a="party"]')
                                page.locator('#page .kx-slot[data-s="wr"]').wait_for(state='visible', timeout=10000)
                                click_if_visible(page, '#page [data-a="kxF"][data-id="weapon"]')
                                page.wait_for_timeout(250)
                                # devir duzeltmesi: ogretici adimi yalniz satin alinan silah (tut.f.buyId) kusaninca kapanir;
                                # PG durumundan buyId okunur ve once o esya denenir (KURTARMALI etiketi korunur).
                                buy_id = None
                                try:
                                    _q = subprocess.run(['env', 'PGPASSWORD=korant_audit', 'psql', '-h', '127.0.0.1', '-U', 'korant_audit', '-d', 'korant_neon_audit', '-tAc',
                                                         f"select (state::jsonb)->'tut'->'f'->>'buyId' from dd_players where name_key = lower('{char_name}')"],
                                                        capture_output=True, text=True, timeout=10)
                                    buy_id = (_q.stdout.strip() or None)
                                except Exception:
                                    buy_id = None
                                result['recovery_buy_id'] = buy_id
                                picks = page.locator(f'#page [data-a="kxPick"][data-id="{buy_id}"]') if buy_id and page.locator(f'#page [data-a="kxPick"][data-id="{buy_id}"]').count() else page.locator('#page [data-a="kxPick"]')
                                result['recovery_pick_by_buy_id'] = bool(buy_id) and picks.count() > 0 and picks.first.get_attribute('data-id') == buy_id
                                equipped_ok = False
                                for pi in range(picks.count() - 1, -1, -1):
                                    picks.nth(pi).click()
                                    page.wait_for_timeout(250)
                                    eq_btn = page.locator('#modal [data-a="kxEquip"]')
                                    if eq_btn.count() > 0 and eq_btn.is_visible():
                                        with page.expect_response(lambda r: '/api/act' in r.url and r.request.method == 'POST', timeout=10000) as resp_info:
                                            eq_btn.click()
                                        resp = resp_info.value
                                        assert resp.status == 200, f'item.equip HTTP {resp.status}'
                                        equipped_ok = True
                                        break
                                    click_if_visible(page, '#modal [data-a="closeModal"], #modal .mx')
                                    page.wait_for_timeout(150)
                                assert equipped_ok, 'Failed to equip weapon in ?tut=0 recovery'
                                page.wait_for_timeout(300)
                                page.goto(BASE_URL, wait_until='domcontentloaded')
                                page.locator('#loading .sv-go, #loading .ld-go').first.wait_for(state='visible', timeout=15000)
                                page.locator('#loading .sv-go, #loading .ld-go').first.click()
                                page.locator('#tkenter').wait_for(state='visible', timeout=15000)
                                page.locator('#tkenter').click()
                                page.locator('#hud').wait_for(state='visible', timeout=15000)
                                continue
                            break

            if st['winTitle'] in ('Görevler', 'Günlük Görevler'):
                if click_if_visible(page, '#page [data-a="gift"]:not([disabled])'):
                    page.wait_for_timeout(450)
                    continue
                if click_if_visible(page, '#win .tabs [data-id="daily"]'):
                    page.wait_for_timeout(400)
                    continue

            if st['winTitle']:
                click_if_visible(page, '#win [data-a="closeWin"]')
                page.wait_for_timeout(350)
                continue

            # devir eki: NPC diyalog modali (Bran) -> once 'Goreve cik', yoksa 'Ileri'
            if st['modalVis'] and not st['battleOn']:
                if click_if_visible(page, '#modal [data-a="npcWorm"]'):
                    page.wait_for_timeout(500)
                    continue
                if click_if_visible(page, '#modal button[data-a="dlgNext"]'):
                    page.wait_for_timeout(450)
                    continue

            # 7. Hub / Carsi scene clicks
            if st['hudVis'] and not st['ormanOn']:
                prog = st['tutProg'] or ''
                if 'Adım 5/' in prog:
                    if not st['inCarsi']:
                        if click_if_visible(page, '.blabel[data-id="portal"], .blabel[data-id="carsi"], .lrail .travel'):
                            page.wait_for_timeout(400)
                            continue
                    if click_if_visible(page, '.blabel[data-id="merchant"], .blabel[data-id="tuccar"]'):
                        page.wait_for_timeout(450)
                        continue
                if 'Adım 6/' in prog:
                    if click_if_visible(page, '#hud [data-a="party"]'):
                        page.wait_for_timeout(450)
                        continue
                if 'Adım 7/' in prog or 'Adım 8/' in prog:
                    if not st['inCarsi']:
                        if click_if_visible(page, '.blabel[data-id="portal"], .blabel[data-id="carsi"], .lrail .travel'):
                            page.wait_for_timeout(400)
                            continue
                    if click_if_visible(page, '.blabel[data-id="child"]'):
                        page.wait_for_timeout(450)
                        continue
                if 'Adım 10/' in prog:
                    if click_if_visible(page, '#hud [data-a="party"]'):
                        page.wait_for_timeout(450)
                        continue
                if 'Adım 11/' in prog:
                    if click_if_visible(page, '#hud [data-a="quests"]'):
                        page.wait_for_timeout(450)
                        continue
                if 'Adım 2/' in prog or 'Adım 3/' in prog:
                    if click_if_visible(page, '#hud [data-a="savas"], .blabel[data-id="gate"]'):
                        page.wait_for_timeout(450)
                        continue

            if stuck_counter > 120:
                anomalies.append({'type': 'STUCK', 'tick': tick, 'state': st})
                break
            page.wait_for_timeout(300)

        # Verify page reload persistence after tutorial completion
        if result['tut_end']:
            page.reload(wait_until='domcontentloaded')
            page.locator('#loading .sv-go, #loading .ld-go').first.wait_for(state='visible', timeout=15000)
            page.locator('#loading .sv-go, #loading .ld-go').first.click()
            page.locator('#tksel').wait_for(state='visible', timeout=15000)
            page.locator('#tkenter').click()
            page.locator('#hud').wait_for(state='visible', timeout=15000)
            page.wait_for_timeout(500)
            tut_still_gone = page.evaluate('document.getElementById("tut")?.hidden !== false')
            result['reload_persisted'] = tut_still_gone

            if idx in (0, 4):
                page.evaluate('localStorage.removeItem("dd_token_v1")')
                page.reload(wait_until='domcontentloaded')
                page.locator('#loading .sv-go, #loading .ld-go').first.wait_for(state='visible', timeout=15000)
                page.locator('#loading .sv-go, #loading .ld-go').first.click()
                page.locator('#giris').wait_for(state='visible', timeout=15000)
                page.locator('#giris input[name="user"]').fill(user)
                page.locator('#giris input[name="pass"]').fill(passwd)
                page.locator('#giris button.gr-go').click()
                page.locator('#tksel').wait_for(state='visible', timeout=15000)
                page.locator('#tkenter').click()
                page.locator('#hud').wait_for(state='visible', timeout=15000)
                page.wait_for_timeout(500)
                result['relogin_persisted'] = page.evaluate('document.getElementById("tut")?.hidden !== false')

        result['steps_reached'] = sorted(seen_steps)
        result['console_errors'] = console_errs
        result['page_errors'] = page_errs
        result['http_errors'] = http_errs
        result['elapsed_s'] = round(time.time() - t0, 2)
    finally:
        (OUT_DIR / f'trace_{idx}_{race}_{cls}.json').write_text(json.dumps(steps_log, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
        ctx.close()

    return result


def main():
    if wait_port('127.0.0.1', PORT, timeout=0.3) or wait_port('127.0.0.1', CTRL_PORT, timeout=0.3):
        raise RuntimeError(f'Port {PORT} or {CTRL_PORT} already in use before startup')

    # Clean DB before FTUE suite
    subprocess.run([
        'env', 'PGPASSWORD=korant_audit',
        'psql', '-h', '127.0.0.1', '-U', 'korant_audit', '-d', 'korant_neon_audit',
        '-c', 'TRUNCATE dd_players, dd_docs RESTART IDENTITY;'
    ], check=True)

    srv_log = (OUT_DIR / 'sunucu_ftue.log').open('w', encoding='utf-8')
    env = os.environ.copy()
    env['DATABASE_URL'] = DB_URL
    env['PORT'] = str(PORT)
    env['CTRL_PORT'] = str(CTRL_PORT)
    env['DD_BOTS'] = '0'
    env['DD_API_RPS'] = '100'
    env['DD_API_BURST'] = '300'
    srv = subprocess.Popen(
        ['node', str(BETIK_DIR / 'clock_server.mjs')],
        cwd=str(RUNTIME / 'sunucu'),
        env=env,
        stdout=srv_log,
        stderr=subprocess.STDOUT,
        text=True,
    )
    results = []
    limit = int(os.environ.get('FTUE_LIMIT', str(len(CHARACTERS))))
    try:
        if not wait_port('127.0.0.1', PORT, timeout=15.0) or srv.poll() is not None:
            raise RuntimeError('clock_server failed to start cleanly')

        seen_accts = set()
        with sync_playwright() as p:
            browser = p.chromium.launch(
                executable_path='/usr/bin/google-chrome',
                headless=True,
                args=['--no-sandbox', '--disable-dev-shm-usage'],
            )
            for idx, (race, cls, user, passwd, cname) in enumerate(CHARACTERS[:limit]):
                is_new = user not in seen_accts
                seen_accts.add(user)
                res = run_one_character(browser, idx, race, cls, user, passwd, cname, is_new)
                results.append(res)
                print(json.dumps({k: res[k] for k in ['index', 'race', 'cls', 'char_name', 'equip_softlock_observed', 'worm_defeated', 'rescue_card_seen', 'tut_end', 'reload_persisted', 'elapsed_s']}, ensure_ascii=False), flush=True)
            browser.close()
    finally:
        srv.terminate()
        try:
            srv.wait(timeout=5)
        except subprocess.TimeoutExpired:
            srv.kill()
        srv_log.close()

    (OUT_DIR / 'ftue_8_karakter.jsonl').write_text('\n'.join(json.dumps(r, ensure_ascii=False) for r in results) + '\n', encoding='utf-8')
    print('FTUE_SUMMARY:', len(results), 'tut_end:', sum(1 for r in results if r['tut_end']), 'equip_softlock:', sum(1 for r in results if r['equip_softlock_observed']))


if __name__ == '__main__':
    main()
