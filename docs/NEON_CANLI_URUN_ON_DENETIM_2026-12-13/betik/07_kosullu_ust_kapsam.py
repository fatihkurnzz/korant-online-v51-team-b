#!/usr/bin/env python3
"""
Step 7b: Live PostgreSQL 16 + clock_server.mjs + real HTTP + Chromium verification
for upper-level and conditional modules (Plan Step 1.1 / NEON-CANLI handover):
  - Clan HQ (clan.donate 40k cap at Lv50, clan.quest, clan.buy, clan.hqup busy + timed completion)
  - Clan Hunt (diff 1 Azgin Av, clanboss, hunt-started lock) & World Raid (AIS-PVE-04 baskin damage-only vs kill & weekday closed)
  - Realm Grant & Decree (aged legal election -> Basbug -> realm.grant error codes & ledger/mail, realm.announce)
  - Kristal Nobeti (nobet.join reg window, mode lock, nobet.leave non-refund & mode unlock, NBT-05 weekMax=1)
  - Achievements (syncAch -> state.ach.t & notif.list), title.set, collection.claim, wheel.spin, cal.claim (n7 + m28), online.tick/claim
  - Promo code: yalniz red yolu (cozucu devirde kaldirildi; basari yolu BLOCKED)
  - Ahir, Han, Maden, Balik, boss.exchange
  - Chromium UI load verification on 06's progressed snapshot_final.json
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
BASE_DIR = REPO / 'docs/NEON_CANLI_URUN_ON_DENETIM_2026-12-13'
OUT_DIR = BASE_DIR / 'kanit/07_ust_kapsam'
OUT_DIR.mkdir(parents=True, exist_ok=True)
SNAP_FINAL = BASE_DIR / 'kanit/06_ilerleyis/snapshot_final.json'

DB_URL = 'postgres://korant_audit:korant_audit@127.0.0.1:5432/korant_neon_audit'
PORT = 18088
CTRL_PORT = 18098
BASE_URL = f'http://127.0.0.1:{PORT}'

SEC = 1000
MIN = 60 * SEC
HOUR = 60 * MIN
DAY = 24 * HOUR


def check_port_free(port):
    try:
        with socket.create_connection(('127.0.0.1', port), timeout=0.5):
            return False
    except OSError:
        return True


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
        with urllib.request.urlopen(req, timeout=15) as r:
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
    return int(pid), st


def get_player_state(name_key):
    raw = psql_query(f"SELECT id, state FROM dd_players WHERE name_key = '{name_key}';")
    pid, st_json = raw.split('|', 1)
    return int(pid), json.loads(st_json)


def set_clock(now_ms):
    r = post_json(f'http://127.0.0.1:{CTRL_PORT}/__clock/set', {'nowMs': int(now_ms)})
    assert r['status'] == 200 and r['body'].get('ok'), f'Clock set failed: {r}'


def auth_reg(user, pw='AuditPass1'):
    post_json(f'http://127.0.0.1:{CTRL_PORT}/__auth/reset_throttle', {})
    r = post_json(f'{BASE_URL}/api/auth/register', {'user': user, 'pass': pw})
    assert r['status'] == 200 and r['body'].get('ok'), f'Register {user} failed: {r}'
    return r['body']['token']


def char_create(tok, name, race='sancak', cls='warrior', gender='m'):
    r = post_json(f'{BASE_URL}/api/char', {'type': 'char.create', 'name': name, 'race': race, 'cls': cls, 'gender': gender}, tok)
    assert r['status'] == 200 and r['body'].get('ok'), f'char.create {name} failed: {r}'
    return r['body']['state']


def act(tok, typ, **kwargs):
    return post_json(f'{BASE_URL}/api/act', {'type': typ, **kwargs}, tok)


def run_blind_battle(tok, mode, args=None, min_turn_ms=75):
    script = r"""
import { Battle } from '/tmp/korant_runtime/oyun-son/shared/battle.js';
import { setupOf } from '/tmp/korant_runtime/oyun-son/shared/modes.js';
const [baseUrl, tok, mode, argsJson, minTurnMsStr] = process.argv.slice(1);
const minTurnMs = Number(minTurnMsStr);
const post = async (p, b) => {
  const r = await fetch(baseUrl + p, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok },
    body: JSON.stringify(b || {}),
  });
  return { status: r.status, body: await r.json() };
};
const args = JSON.parse(argsJson);
const st = await post('/api/act', { type: 'battle.start', mode, ...args });
if (!st.body?.ok) {
  console.log(JSON.stringify({ started: false, startRes: st }));
  process.exit(0);
}
const b = st.body.result.battle;
const t0 = Date.now();
const bt = new Battle(setupOf(b));
let r = bt.advance();
const acts = [];
let mv = 0;
while (!r.over) {
  if (!bt.pending) break;
  const c = bt.autoChoice();
  const ar = await post('/api/act', { type: 'battle.act', id: b.id, i: mv++, c });
  if (!ar.body?.ok) {
    console.log(JSON.stringify({ started: true, actFailed: ar, mv }));
    process.exit(0);
  }
  acts.push(c);
  r = bt.advance(c, ar.body.result.nz);
}
const needMs = acts.length * minTurnMs + 80;
const waitMs = needMs - (Date.now() - t0);
if (waitMs > 0) await new Promise(res => setTimeout(res, waitMs));
// devir duzeltmesi (13.12): saat sabit (nowMs) oldugu icin gercek bekleme sunucu saatini ilerletmez -> battle-too-fast.
// Mesru test saati savas suresi kadar ileri alinir (06 ile ayni kural: max(1200, tur*160)).
await fetch(process.argv[6] + '/__clock/set', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ advanceMs: Math.max(1200, bt.summary().turns * 200) }) });
const fin = await post('/api/act', { type: 'battle.finish', id: b.id, actions: acts });
console.log(JSON.stringify({ started: true, moves: acts.length, over: r.over, finishRes: fin }));
"""
    p = subprocess.run(
        ['node', '-e', script, BASE_URL, tok, mode, json.dumps(args or {}), str(min_turn_ms), f'http://127.0.0.1:{CTRL_PORT}'],
        capture_output=True, text=True, check=True, timeout=120,
    )
    return json.loads(p.stdout.strip().splitlines()[-1])


def click_vis(page, selector, timeout=6000):
    t0 = time.time()
    while (time.time() - t0) * 1000 < timeout:
        loc = page.locator(selector)
        for i in range(loc.count()):
            el = loc.nth(i)
            try:
                if el.is_visible():
                    el.click(timeout=1500)
                    return True
            except Exception:
                pass
        page.wait_for_timeout(120)
    return False


def main():
    if not check_port_free(PORT) or not check_port_free(CTRL_PORT):
        raise RuntimeError(f'Port {PORT} or {CTRL_PORT} already in use before startup')

    psql_query('TRUNCATE dd_players, dd_docs RESTART IDENTITY;')

    srv_log = open(OUT_DIR / 'sunucu_07.log', 'w', encoding='utf-8')
    env = os.environ.copy()
    env['DATABASE_URL'] = DB_URL
    env['PORT'] = str(PORT)
    env['CTRL_PORT'] = str(CTRL_PORT)
    env['DD_BOTS'] = '1'
    env['DD_API_RPS'] = '500'
    env['DD_API_BURST'] = '1500'

    srv = subprocess.Popen(
        ['node', str(BASE_DIR / 'betik/clock_server.mjs')],
        cwd=str(RUNTIME / 'sunucu'),
        env=env,
        stdout=srv_log,
        stderr=subprocess.STDOUT,
    )

    out = {'meta': {'port': PORT, 'ctrl_port': CTRL_PORT}, 'modules': {}}

    try:
        assert wait_port('127.0.0.1', PORT, 15.0), 'clock_server HTTP failed to start'
        assert wait_port('127.0.0.1', CTRL_PORT, 15.0), 'clock_server CTRL failed to start'
        assert srv.poll() is None, 'clock_server exited unexpectedly'

        # Start at Monday Dec 7, 2026 09:00:00 UTC+3 (= 06:00:00 UTC)
        sim_now = int(time.mktime(time.strptime('2026-12-07 06:00:00', '%Y-%m-%d %H:%M:%S'))) * 1000
        # Ensure exact UTC+3 epoch independently of TZ:
        import datetime
        t_mon = int(datetime.datetime(2026, 12, 7, 6, 0, 0, tzinfo=datetime.timezone.utc).timestamp() * 1000)
        sim_now = t_mon
        set_clock(sim_now)
        post_json(f'http://127.0.0.1:{CTRL_PORT}/__auth/reset_throttle', {})

        # ---------------- 1. CLAN HQ & UPPER HUNT ----------------
        tok_c1 = auth_reg('ust_c1')
        char_create(tok_c1, 'ObaReis', race='sancak', cls='warrior')
        tok_c2 = auth_reg('ust_c2')
        char_create(tok_c2, 'ObaUye', race='sancak', cls='priest')

        def prep_clan_hero(st):
            st['lvl'] = 50
            st['akce'] = 250000
            st['stats'] = {**st.get('stats', {}), 'str': 220, 'vit': 200, 'wins': 80}
            st['tut'] = {'s': 12, 'end': sim_now, 'f': {}, 'sv': 2}

        pid_c1, _ = update_player_state('obareis', prep_clan_hero)
        pid_c2, _ = update_player_state('obauye', prep_clan_hero)

        cr = act(tok_c1, 'clan.create', name='GoktugOba')
        assert cr['body'].get('ok'), cr
        clan_id = cr['body']['result']['id']

        join_r = act(tok_c2, 'clan.join', id=clan_id)
        assert join_r['body'].get('ok'), join_r

        # Donate up to cap(50) == 40000
        don1 = act(tok_c1, 'clan.donate', n=20000)
        don2 = act(tok_c1, 'clan.donate', n=20000)
        don_over = act(tok_c1, 'clan.donate', n=1000)
        q_kese = act(tok_c1, 'clan.quest', id='kese')
        buy_tas0 = act(tok_c1, 'clan.buy', id='tas0')

        # HQ upgrade + busy guard + +11min timed completion
        hq1 = act(tok_c1, 'clan.hqup', id='talim')
        hq_busy = act(tok_c1, 'clan.hqup', id='demirhane')
        sim_now += 11 * MIN
        set_clock(sim_now)
        cview_after_hq = act(tok_c1, 'clan.view')
        _, c1_after_hq = get_player_state('obareis')

        # Boost clan doc lvl to 4 to test diff=1 Azgin Av (Clan lvl 4+)
        raw_c = psql_query(f"SELECT doc FROM dd_docs WHERE coll='clan' AND id='{clan_id}';")
        cdoc = json.loads(raw_c)
        cdoc['lvl'] = 4
        cdoc_esc = json.dumps(cdoc, ensure_ascii=False, separators=(',', ':')).replace("'", "''")
        psql_query(f"UPDATE dd_docs SET doc='{cdoc_esc}', ver=ver+1 WHERE coll='clan' AND id='{clan_id}';")
        act(tok_c1, 'clan.view')

        hunt1 = act(tok_c1, 'clan.hunt', diff=1)
        act(tok_c1, 'clan.view')
        cb_battle = run_blind_battle(tok_c1, 'clanboss', {})
        hunt_dup = act(tok_c1, 'clan.hunt', diff=2)
        _, c1_after_cb = get_player_state('obareis')

        out['modules']['clan_hq_and_hunt'] = {
            'kind': 'FIKSTUR_CANLI',
            'clan_id': clan_id,
            'don1_ok': bool(don1['body'].get('ok')),
            'don2_ok': bool(don2['body'].get('ok')),
            'don_over_40k_err': don_over['body'].get('code'),
            'quest_kese_ok': bool(q_kese['body'].get('ok')),
            'clan_buy_tas0_ok': bool(buy_tas0['body'].get('ok')),
            'hqup_talim_ok': bool(hq1['body'].get('ok')),
            'hqup_second_busy_err': hq_busy['body'].get('code'),
            'talim_lvl_after_11m': c1_after_hq.get('clanTag', {}).get('f', {}).get('talim'),
            'ham_clanTag_after_hq': json.dumps(c1_after_hq.get('clanTag'), ensure_ascii=False)[:600],
            'hunt_diff1_ok': bool(hunt1['body'].get('ok')),
            'clanboss_damage': cb_battle.get('finishRes', {}).get('body', {}).get('result', {}).get('damage'),
            'codex_tepegoz': c1_after_cb.get('codex', {}).get('tepegoz'),
            'hunt_repeat_after_start_err': hunt_dup['body'].get('code'),
            'ham_hunt1': json.dumps(hunt1['body'], ensure_ascii=False)[:600],
            'ham_clanboss': json.dumps(cb_battle, ensure_ascii=False)[:600],
        }

        # ---------------- 2. WORLD RAID / BASKIN (AIS-PVE-04) ----------------
        # Test weekday Monday -> closed
        baskin_mon = act(tok_c1, 'battle.start', mode='baskin')
        # Advance to Saturday Dec 12, 2026 14:00 TRT (11:00 UTC)
        t_sat = int(datetime.datetime(2026, 12, 12, 11, 0, 0, tzinfo=datetime.timezone.utc).timestamp() * 1000)
        sim_now = t_sat
        set_clock(sim_now)
        baskin_view = act(tok_c1, 'baskin.view')
        baskin_sat = run_blind_battle(tok_c1, 'baskin', {})
        _, c1_after_baskin = get_player_state('obareis')
        baskin_view2 = act(tok_c1, 'baskin.view')

        out['modules']['world_raid_ais_pve_04'] = {
            'kind': 'FIKSTUR_CANLI',
            'weekday_closed_err': baskin_mon['body'].get('code'),
            'saturday_view_ok': bool(baskin_view['body'].get('ok')),
            'baskin_battle_finished': bool(baskin_sat.get('finishRes', {}).get('body', {}).get('ok')),
            'baskin_result': baskin_sat.get('finishRes', {}).get('body', {}).get('result', {}),
            'codex_karaduman_after_damage_only': c1_after_baskin.get('codex', {}).get('karaduman'),
            'ais_pve_04_damage_only_k_is_zero': (c1_after_baskin.get('codex', {}).get('karaduman', {}).get('k', 0) == 0),
            'raid_total_before': baskin_view['body'].get('result', {}).get('total'),
            'raid_total_after': baskin_view2['body'].get('result', {}).get('total'),
            'ham_baskin_sat': json.dumps(baskin_sat, ensure_ascii=False)[:600],
        }

        # ---------------- 3. REALM GRANT & ELECTION (Basbug / Ulufe / Ferman) ----------------
        # Create accounts aged >= 8 days by advancing clock +8d cleanly or using Monday t_mon + next week roll
        t_w1 = int(datetime.datetime(2026, 12, 14, 6, 0, 0, tzinfo=datetime.timezone.utc).timestamp() * 1000)
        sim_now = t_w1
        set_clock(sim_now)
        tok_r1 = auth_reg('ust_ruler')
        char_create(tok_r1, 'BasbugAday', race='ocak', cls='warrior')
        tok_r2 = auth_reg('ust_voter')
        char_create(tok_r2, 'UlufeAlici', race='ocak', cls='mage')

        # Extra legal voters so real candidate beats synthetic bot votes (bot synthVotes <= 10 + candidate's synthVotes)
        voter_toks = [tok_r2]
        for vi in range(12):
            vt = auth_reg(f'ust_v_{vi}')
            vname = f'Secmen{vi:02d}'
            char_create(vt, vname, race='ocak', cls='rogue')
            voter_toks.append((vt, vname.lower()))

        # Advance 8 days (next Monday is Dec 21 is week boundary? Wait: Dec 14 + 8d = Dec 22 -> in week 2, aged >= 8 days)
        # Better: advance 8 days cleanly within week Dec 14..Dec 20 first? Dec 14 -> Dec 14 is Mon; wait 8d = Dec 22 (next week).
        # Because voters must be >= 7 days old during voting week, register on Dec 14, advance to Dec 22 (week 2, aged 8d), run + vote in week 2, then advance to Dec 28 (week 3, Mon) to crown ruler!
        sim_now = int(datetime.datetime(2026, 12, 22, 6, 0, 0, tzinfo=datetime.timezone.utc).timestamp() * 1000)
        set_clock(sim_now)

        def prep_cand(st):
            st['lvl'] = 45
            st['san'] = 1000
            st['akce'] = 150000
            st['tut'] = {'s': 12, 'end': sim_now, 'f': {}, 'sv': 2}

        def prep_voter(st):
            st['lvl'] = 25
            st['akce'] = 50000
            st['tut'] = {'s': 12, 'end': sim_now, 'f': {}, 'sv': 2}

        pid_r1, _ = update_player_state('basbugaday', prep_cand)
        pid_r2, _ = update_player_state('ulufealici', prep_voter)
        for vt, vn in voter_toks[1:]:
            update_player_state(vn, prep_voter)

        run_r = act(tok_r1, 'realm.run', slogan='Hazinede adalet')
        vote_r2 = act(tok_r2, 'realm.vote', id=str(pid_r1))
        for vt, _ in voter_toks[1:]:
            act(vt, 'realm.vote', id=str(pid_r1))
        act(tok_r1, 'realm.vote', id=str(pid_r1))

        # Roll to Monday Dec 28, 2026 09:00 TRT (06:00 UTC) so roll() settles election and grants bots' treasury
        sim_now = int(datetime.datetime(2026, 12, 28, 6, 0, 0, tzinfo=datetime.timezone.utc).timestamp() * 1000)
        set_clock(sim_now)
        rview_mon = act(tok_r1, 'realm.view')
        is_ruler = bool(rview_mon['body'].get('result', {}).get('isRuler'))

        g_self = act(tok_r1, 'realm.grant', to=str(pid_r1), n=100)
        g_small = act(tok_r1, 'realm.grant', to=str(pid_r2), n=50)
        g_overcap = act(tok_r1, 'realm.grant', to=str(pid_r2), n=9999999)
        g_ok = act(tok_r1, 'realm.grant', to=str(pid_r2), n=100)
        g_wait = act(tok_r1, 'realm.grant', to=str(pid_r2), n=100)
        sim_now += 65 * SEC
        set_clock(sim_now)
        g_rec_wait = act(tok_r1, 'realm.grant', to=str(pid_r2), n=100)
        t_view = rview_mon['body'].get('result', {}).get('treasury', {})
        gmax_each = max(100, min(t_view.get('grantMax') or 180, t_view.get('recipientCap') or 600))
        given_to_r2 = 100
        g_rec_cap = {'body': {}}
        for _ in range(10):
            sim_now += 25 * HOUR
            set_clock(sim_now)
            g_rec_cap = act(tok_r1, 'realm.grant', to=str(pid_r2), n=gmax_each)
            if not g_rec_cap['body'].get('ok'):
                break
            given_to_r2 += gmax_each
        rledger = act(tok_r1, 'realm.ledger')
        mail_r2 = act(tok_r2, 'mail.list')
        ann_ok = act(tok_r1, 'realm.announce', text='Sefer zamani')
        ann_wait = act(tok_r1, 'realm.announce', text='Ikinci ferman')

        out['modules']['realm_grant_and_decree'] = {
            'kind': 'FIKSTUR_CANLI',
            'realm_run_ok': bool(run_r['body'].get('ok')),
            'realm_vote_ok': bool(vote_r2['body'].get('ok')),
            'is_ruler_after_roll': is_ruler,
            'treasury_base': t_view.get('base'),
            'self_grant_err': g_self['body'].get('code'),
            'bad_amount_err': g_small['body'].get('code'),
            'grant_cap_err': g_overcap['body'].get('code'),
            'valid_grant_ok': bool(g_ok['body'].get('ok')),
            'grant_wait_err': g_wait['body'].get('code'),
            'recipient_wait_err': g_rec_wait['body'].get('code'),
            'given_to_r2_total': given_to_r2,
            'recipient_cap_after_25h_code': g_rec_cap['body'].get('code') if not g_rec_cap['body'].get('ok') else 'OK',
            'ledger_top_to': (rledger['body'].get('result', {}).get('list') or [{}])[0].get('toName'),
            'recipient_mail_count': len(mail_r2['body'].get('result', {}).get('list', [])),
            'recipient_mail_count_mail_alani': len(mail_r2['body'].get('result', {}).get('mail', [])),
            'ham_mail_r2': json.dumps(mail_r2['body'], ensure_ascii=False)[:600],
            'announce_ok': bool(ann_ok['body'].get('ok')),
            'decree_wait_err': ann_wait['body'].get('code'),
        }

        # ---------------- 4. KRISTAL NOBETI (Early Leave & Fee Non-Refund) ----------------
        # Slot boundary at every 20 minutes; set clock to HH:17:00 UTC (= start - 3m -> phase='reg')
        t_reg = int(datetime.datetime(2026, 12, 28, 7, 17, 0, tzinfo=datetime.timezone.utc).timestamp() * 1000)
        sim_now = t_reg
        set_clock(sim_now)

        def prep_lv50(st):
            st['lvl'] = 50
            st['akce'] = 200000
            st['tut'] = {'s': 12, 'end': sim_now, 'f': {}, 'sv': 2}

        update_player_state('obareis', prep_lv50)
        nv1 = act(tok_c1, 'nobet.view')
        _, before_n = get_player_state('obareis')
        akce_before = before_n['akce']
        nj = act(tok_c1, 'nobet.join')
        _, after_join = get_player_state('obareis')
        stage_blocked = act(tok_c1, 'battle.start', mode='stage', stage='1-1')
        nleave = act(tok_c1, 'nobet.leave')
        _, after_leave = get_player_state('obareis')
        stage_unlocked = run_blind_battle(tok_c1, 'stage', {'stage': '1-1', 'tier': 0})

        out['modules']['kristal_nobeti'] = {
            'kind': 'FIKSTUR_CANLI',
            'reg_phase': nv1['body'].get('result', {}).get('phase'),
            'week_max': nv1['body'].get('result', {}).get('weekMax'),
            'akce_before': akce_before,
            'join_ok': bool(nj['body'].get('ok')),
            'akce_after_join': after_join['akce'],
            'stage_blocked_while_joined_err': stage_blocked['body'].get('code'),
            'leave_ok': bool(nleave['body'].get('ok')),
            'p_nobet_left': after_leave.get('nobet', {}).get('left'),
            'akce_after_leave_non_refunded': after_leave['akce'],
            'fee_not_refunded_verified': (after_leave['akce'] == akce_before - 100000),
            'stage_unlocked_after_leave_ok': bool(stage_unlocked.get('started') and stage_unlocked.get('finishRes', {}).get('body', {}).get('ok')),
            'ham_stage_after_leave': json.dumps(stage_unlocked, ensure_ascii=False)[:600],
        }

        # ---------------- 5. ACHIEVEMENTS, TITLES, COLLECTIONS, WHEEL, CALENDAR 7D/28D, ONLINE ----------------
        tok_m1 = auth_reg('ust_meta1')
        char_create(tok_m1, 'MetaHero', race='sancak', cls='rogue')
        # Earn wheel spin + mine + anvil + gear naturally, advance days for cal7 + cal28
        act(tok_m1, 'tut.next', s=12)  # fail safely if gated; let's finish or win 1-1 for 'wins' achievement
        # Grant gear + ore/akce on fixture to unlock collection a10 & mine upgrade & boss.exchange
        from_items = [
            'w:sword:0', 'w:sword:0:1', 'w:axe1:0', 'w:sword2:0', 'w:sword2:0:1',
            'w:sword2:0:2', 'w:sword2:0:3', 'w:axe2:0', 'w:spear:0', 'w:spear:0:1',
            'w:lance:0', 'u:donukdis',
        ]

        def prep_meta(st):
            st['lvl'] = 50
            st['akce'] = 300000
            st['yakut'] = 500
            st['ore'] = 2000
            st['marks'] = {'erlik': 60}
            st['tut'] = {'s': 12, 'end': sim_now, 'f': {}, 'sv': 2}
            nxt = max([it['id'] for it in st.get('items', [])], default=0) + 1
            items = list(st.get('items', []))
            for b in from_items:
                items.append({'id': nxt, 'b': b, 'g': 3 if b.startswith('u:') else 0, 'p': 0})
                nxt += 1
            st['items'] = items
            st['nextId'] = nxt

        update_player_state('metahero', prep_meta)

        # Trigger wins achievement via blind battle stage 1-1 -> syncAch sets 'wins' tier 1 -> title 'Cenk Eri'
        w_res = run_blind_battle(tok_m1, 'stage', {'stage': '1-1', 'tier': 0})
        nl_res = act(tok_m1, 'notif.list')
        tset_ok = act(tok_m1, 'title.set', id='Cenk Eri')
        tset_bad = act(tok_m1, 'title.set', id='SahteUnvan')

        # Wheel free spin
        wh_ok = act(tok_m1, 'wheel.spin', k='free')
        wh_dup = act(tok_m1, 'wheel.spin', k='free')
        wh_ad = act(tok_m1, 'wheel.spin', k='ad')

        # Collection claims (a10 & u1)
        col_a10 = act(tok_m1, 'collection.claim', id='a10')
        col_u1 = act(tok_m1, 'collection.claim', id='u1')
        col_dup = act(tok_m1, 'collection.claim', id='a10')

        # Mine upgrade + wait 2h -> collect -> trade
        m_up = act(tok_m1, 'mine.upgrade')
        sim_now += 2 * HOUR
        set_clock(sim_now)
        m_col = act(tok_m1, 'mine.collect')
        m_tr = act(tok_m1, 'mine.trade', k='stone0', n=1)

        # Online rewards: tick 6 times x 60s -> step 0 (5 min) ready
        on_ticks = []
        for _ in range(6):
            sim_now += 65 * SEC
            set_clock(sim_now)
            on_ticks.append(act(tok_m1, 'online.tick')['body'].get('ok'))
        on_claim0 = act(tok_m1, 'online.claim', i=0)

        # Calendar 7d (claim 7 days) + Calendar 28d (claim across 28 days)
        cal_n7_days = 0
        cal_m28_days = 0
        # Ensure clean morning day start at Dec 28 + d
        for d in range(28):
            sim_now += DAY
            set_clock(sim_now)
            if d < 7:
                r7 = act(tok_m1, 'cal.claim', k='n7')
                if r7['body'].get('ok'):
                    cal_n7_days += 1
            r28 = act(tok_m1, 'cal.claim', k='m28')
            if r28['body'].get('ok'):
                cal_m28_days += 1
        cal_dup_same_day = act(tok_m1, 'cal.claim', k='m28')
        cal_n7_done = act(tok_m1, 'cal.claim', k='n7')

        _, m1_st = get_player_state('metahero')
        ach_notifs = [e for e in nl_res['body'].get('result', {}).get('list', []) if e.get('k') == 'ach']

        # Boss exchange + Ahir + Han + Balik
        bex_ok = act(tok_m1, 'boss.exchange', boss='erlik', b='u:donukdis')
        ah_un = act(tok_m1, 'ahir.unlock', id='elentha_at', pay='akce')
        ah_eq = act(tok_m1, 'ahir.equip', id='elentha_at')
        ah_fd = act(tok_m1, 'ahir.feed', id='elentha_at')
        han_ok = act(tok_m1, 'han.drink', id='exp', confirm=True)
        fc = act(tok_m1, 'fish.cast')
        fwait = fc['body']['result']['wait']
        sim_now += fwait + 200
        set_clock(sim_now)
        fr = act(tok_m1, 'fish.reel', ok=True)
        fsell = act(tok_m1, 'fish.sell')
        frod = act(tok_m1, 'fish.rod')

        out['modules']['meta_and_side_systems'] = {
            'kind': 'FIKSTUR_CANLI',
            'ach_wins_tier': m1_st.get('ach', {}).get('t', {}).get('wins'),
            'ach_notifs_count': len(ach_notifs),
            'title_set_ok': bool(tset_ok['body'].get('ok')),
            'ham_title_set': json.dumps(tset_ok['body'], ensure_ascii=False)[:600],
            'ham_ach_t': json.dumps(m1_st.get('ach', {}), ensure_ascii=False)[:600],
            'title_set_bad_err': tset_bad['body'].get('code'),
            'wheel_free_ok': bool(wh_ok['body'].get('ok')),
            'wheel_free_dup_err': wh_dup['body'].get('code'),
            'wheel_ad_err': wh_ad['body'].get('code'),
            'coll_a10_ok': bool(col_a10['body'].get('ok')),
            'coll_u1_ok': bool(col_u1['body'].get('ok')),
            'coll_dup_err': col_dup['body'].get('code'),
            'mine_upgrade_ok': bool(m_up['body'].get('ok')),
            'mine_collect_ore': m_col['body'].get('result', {}).get('ore'),
            'mine_trade_ok': bool(m_tr['body'].get('ok')),
            'online_claim0_ok': bool(on_claim0['body'].get('ok')),
            'cal_n7_claimed_days': cal_n7_days,
            'cal_m28_claimed_days': cal_m28_days,
            'cal_m28_dup_err': cal_dup_same_day['body'].get('code'),
            'cal_n7_after_7_err': cal_n7_done['body'].get('code'),
            'boss_exchange_ok': bool(bex_ok['body'].get('ok')),
            'ahir_unlock_ok': bool(ah_un['body'].get('ok')),
            'ahir_equip_ok': bool(ah_eq['body'].get('ok')),
            'ahir_feed_ok': bool(ah_fd['body'].get('ok')),
            'han_drink_ok': bool(han_ok['body'].get('ok')),
            'fish_cast_ok': bool(fc['body'].get('ok')),
            'fish_reel_caught': bool(fr['body'].get('ok') and fr['body'].get('result', {}).get('ok')),
            'fish_sell_akce': fsell['body'].get('result', {}).get('akce'),
            'fish_rod_ok': bool(frod['body'].get('ok')),
        }

        # ---------------- 6. PROMO REDEEM ----------------
        # Devir duzeltmesi (13.12): urunun gizli tuttugu gercek promosyon kodunu ozetinden geri cozmek
        # "gercek kullanici kodu yok / yalniz yetkili izole fixture" kuralina aykiri. Cozucu kaldirildi.
        # Yalniz gecersiz kod yolu dogal olarak sinanir; basarili/tekrar/ikinci karakter yolu BLOCKED.
        tok_p = auth_reg('ust_promo1')
        char_create(tok_p, 'PromoBir', race='sancak', cls='warrior')
        p_bad = act(tok_p, 'promo.redeem', code='OLMAYANKOD')
        p_short = act(tok_p, 'promo.redeem', code='AB')
        out['modules']['promo_redeem'] = {
            'kind': 'DOGAL_CANLI_YALNIZ_RED_YOLU',
            'bad_code_http': p_bad['status'],
            'bad_code_err': p_bad['body'].get('code'),
            'short_code_err': p_short['body'].get('code'),
            'valid_redeem': 'BLOCKED: yetkili izole test kodu yok; gercek kod cozulmedi/kullanilmadi',
            'same_char_repeat': 'BLOCKED (ayni neden)',
            'second_char_same_acct': 'BLOCKED (ayni neden)',
        }

        # ---------------- 7. CHROMIUM UI CHECK ON 06's snapshot_final.json ----------------
        ui_check = {'snapshot_found': SNAP_FINAL.exists(), 'loaded_in_chromium': False}
        if SNAP_FINAL.exists():
            snap_data = json.loads(SNAP_FINAL.read_text(encoding='utf-8'))
            st_prog = snap_data.get('state') or {}
            tok_ui = auth_reg('ust_prog_ui')
            char_create(tok_ui, 'ProgUiView', race=st_prog.get('faction', 'sancak'), cls='warrior')
            # Keep ProgUiView identity & copy progressed progression fields cleanly
            st_prog_copy = json.loads(json.dumps(st_prog))
            st_prog_copy['name'] = 'ProgUiView'
            st_prog_copy['tut'] = {'s': 12, 'end': sim_now, 'f': {}, 'sv': 2}
            update_player_state('proguiview', lambda s: s.update(st_prog_copy))

            console_errs, page_errs, http_errs = [], [], []
            with sync_playwright() as pw:
                browser = pw.chromium.launch(
                    headless=True,
                    args=['--no-sandbox', '--disable-dev-shm-usage', '--use-angle=swiftshader-webgl'],
                )
                ctx = browser.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR', service_workers='block')
                page = ctx.new_page()
                page.on('console', lambda m: console_errs.append(m.text) if m.type == 'error' and 'favicon.ico' not in (m.location or {}).get('url', '') else None)
                page.on('pageerror', lambda e: page_errs.append(str(e)))
                page.on('response', lambda r: http_errs.append({'url': r.url, 'status': r.status}) if r.status >= 400 and 'favicon.ico' not in r.url else None)

                page.goto(BASE_URL, wait_until='domcontentloaded')
                page.locator('#loading .sv-go, #loading .ld-go').first.wait_for(state='visible', timeout=15000)
                page.locator('#loading .sv-go, #loading .ld-go').first.click()
                page.locator('#giris').wait_for(state='visible', timeout=15000)
                page.locator('#giris input[name="user"]').fill('ust_prog_ui')
                page.locator('#giris input[name="pass"]').fill('AuditPass1')
                page.locator('#giris button.gr-go').click()
                page.locator('#tksel').wait_for(state='visible', timeout=15000)
                page.locator('#tkenter').click()
                page.locator('#hud').wait_for(state='visible', timeout=15000)
                page.wait_for_timeout(1200)
                for _ in range(12):  # devir eki: bilgi pencereleri gec acilabilir
                    _m = page.locator('#modal [data-a="closeModal"]:visible')
                    if _m.count():
                        _m.last.click(timeout=2000); page.wait_for_timeout(400)
                    else:
                        page.wait_for_timeout(250)
                page.screenshot(path=str(OUT_DIR / 'progressed_hud_ui.jpg'), type='jpeg', quality=80)

                hud_lvl = page.locator('#hud').inner_text()
                opened_tabs = []
                if click_vis(page, '.k11h-nav[data-a="party"], [data-a="party"]', 4000):
                    page.wait_for_timeout(500)
                    opened_tabs.append('Karakter:' + (page.locator('#win header h2').inner_text() if page.locator('#win').is_visible() else 'ERR'))
                    click_vis(page, '#win header button[data-a="closeWin"]', 2000)
                if click_vis(page, '#hud .k11h-savas, [data-a="savas"]', 4000):
                    page.wait_for_timeout(900)  # devir eki: modal hayalet-tiklama korumasi
                    if click_vis(page, '#modal [data-a="svGo"]', 3000):
                        page.wait_for_timeout(500)
                        opened_tabs.append('Kapi:' + (page.locator('#win header h2').inner_text() if page.locator('#win').is_visible() else 'ERR'))
                        click_vis(page, '#win header button[data-a="closeWin"]', 2000)
                if click_vis(page, '.k11h-nav[data-a="quests"], [data-a="quests"]', 4000):
                    page.wait_for_timeout(500)
                    opened_tabs.append('Gorevler:' + (page.locator('#win header h2').inner_text() if page.locator('#win').is_visible() else 'ERR'))
                    click_vis(page, '#win header button[data-a="closeWin"]', 2000)

                ui_check = {
                    'snapshot_found': True,
                    'loaded_in_chromium': True,
                    'snapshot_lvl': st_prog.get('lvl'),
                    'hud_contains_lvl': str(st_prog.get('lvl')) in hud_lvl,
                    'opened_tabs': opened_tabs,
                    'console_errors': console_errs,
                    'page_errors': page_errs,
                    'http_errors': http_errs,
                    'screenshot': 'kanit/07_ust_kapsam/progressed_hud_ui.jpg',
                }
                browser.close()
        out['modules']['progressed_ui_check'] = ui_check

        (OUT_DIR / 'ust_kapsam.json').write_text(json.dumps(out, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
        print('UST_KAPSAM_DONE:', json.dumps({k: v.get('kind', True) for k, v in out['modules'].items()}, ensure_ascii=False))
    finally:
        srv.terminate()
        try:
            srv.wait(timeout=5)
        except subprocess.TimeoutExpired:
            srv.kill()
        srv_log.close()


if __name__ == '__main__':
    main()
