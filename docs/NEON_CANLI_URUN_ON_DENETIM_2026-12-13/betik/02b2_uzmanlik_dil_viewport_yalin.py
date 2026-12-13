#!/usr/bin/env python3
"""
02b2 (devir, 13.12): 02b'nin yalin yeniden yazimi. 02b uc denemede koşucu seciciler/akış nedeniyle
uzmanlik ve dil/viewport bolumlerini tamamlayamadi (kanit/02_ftue/uzmanlik_dil_viewport_ais.json korunur).
Bu koşucu canli probla dogrulanan akisi kullanir:
- 8 uzmanlik: FIKSTUR_CANLI (Sv25 PG fikstur hesabi), gercek Chromium tiklamasi ile yol secimi + yol degistirme, PG'de path dogrulamasi
- 2 halk x TR/EN x 880x406/667x375/412x915: dil degistirme UI uzerinden, hub/karakter/gorevler/klan/rehber/kapi ekranlarinda
  islevsel erisim + 44x44 dokunma hedefi ve 11px metin sayimi (estetik/SSIM yok)
Her adim ayri try/except; basarisiz adim gercek nedeni ve ekran goruntusuyle kaydedilir, PASS uydurulmaz.
Fikstur: izole test DB; urun kodu degismez; TRUNCATE yalniz korant_neon_audit.
"""
import importlib.util, json, os, subprocess, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('k02b', HERE / '02b_uzmanlik_dil_viewport_ais.py')
K = importlib.util.module_from_spec(spec); spec.loader.exec_module(K)

OUT = K.REPO / 'docs/NEON_CANLI_URUN_ON_DENETIM_2026-12-13/kanit/02b2_uzmanlik_dil'
OUT.mkdir(parents=True, exist_ok=True)
PORT, CTRL = K.PORT, K.CTRL_PORT
BASE = f'http://127.0.0.1:{PORT}/'


def vis(page, sel):
    return page.locator(sel + ':visible').first


def tik(page, sel, t=8000):
    vis(page, sel).click(timeout=t)


def gir(page, user):
    page.goto(BASE, wait_until='domcontentloaded')
    page.locator('#loading .sv-go, #loading .ld-go').first.click(timeout=15000)
    page.locator('#giris input[name="user"]').fill(user)
    page.locator('#giris input[name="pass"]').fill('AuditPass1')
    # dik (dondurulmus) kipte odak oyunun kendi klavyesini acar (ui-klavye.js, tasarim geregi); giris dugmesini ortmesin diye odak birakilir
    page.evaluate("() => document.activeElement && document.activeElement.blur()"); page.wait_for_timeout(300)
    if page.locator('.vk-k[data-k="close"]:visible, .vk-k[data-k="x"]:visible').count():
        page.locator('.vk-k[data-k="close"]:visible, .vk-k[data-k="x"]:visible').first.click()
    page.locator('#giris button.gr-go').click()
    page.locator('#tkenter').click(timeout=15000)
    page.locator('#hud').wait_for(state='visible', timeout=15000)
    page.wait_for_timeout(1200)
    kapatilan = []
    for _ in range(4):
        m = page.locator('#modal [data-a="closeModal"]:visible')
        if m.count():
            kapatilan.append(page.evaluate("() => document.querySelector('#modal h2')?.innerText || ''"))
            m.last.click(timeout=3000); page.wait_for_timeout(400)
        else:
            break
    return kapatilan


def pg_path(cname):
    st = json.loads(K.psql_query(f"SELECT state FROM dd_players WHERE name_key = '{cname.lower()}';"))
    return st['heroes']['h0'].get('path'), st.get('akce')


def main():
    K.psql_query('TRUNCATE dd_players, dd_docs RESTART IDENTITY;')
    env = dict(os.environ, DATABASE_URL=K.DB_URL, PORT=str(PORT), CTRL_PORT=str(CTRL), DD_BOTS='0', DD_API_RPS='150', DD_API_BURST='400')
    srv = subprocess.Popen(['node', str(K.BETIK_DIR / 'clock_server.mjs')], cwd=str(K.RUNTIME / 'sunucu'), env=env,
                           stdout=(OUT / 'sunucu.log').open('w'), stderr=subprocess.STDOUT)
    rep = {'kind': 'FIKSTUR_CANLI', 'urun_sha': 'bd6491aca9c1eabffa1282868ceeeb4df7bd1720', 'uzmanlik': [], 'dil_viewport': [], 'hatalar': []}
    try:
        assert K.wait_port('127.0.0.1', PORT, 15.0), 'sunucu acilmadi'
        for race, cls, user, cname, _ in K.SPECS_BY_CLS:
            K.post_json(f'http://127.0.0.1:{CTRL}/__auth/reset_throttle')
            tok = K.post_json(f'{BASE}api/auth/register', {'user': user, 'pass': 'AuditPass1'})['token']
            K.post_json(f'{BASE}api/char', {'type': 'char.create', 'name': cname, 'race': race, 'cls': cls, 'gender': 'f'}, token=tok)
            def up(st):
                st['lvl'] = 25; st['akce'] = 100000; st['energy'] = 120
                st['tut'] = {'s': 12, 'f': {'pot': 1, 'bar': 1, 'buy': 1, 'worm': 1, 'q': 1}, 'end': True}
                st['stages'] = {'1-1': 3, '1-2': 3, '1-3': 3, '1-4': 3, '1-5': 3, '2-1': 3}
            K.update_player_state(cname.lower(), up)

        with sync_playwright() as p:
            b = p.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True, args=['--no-sandbox', '--disable-dev-shm-usage'])
            # A: 8 uzmanlik
            for race, cls, user, cname, (sp1, sp2) in K.SPECS_BY_CLS:
                ctx = b.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR', service_workers='block')
                page = ctx.new_page(); pe = []; page.on('pageerror', lambda e: pe.append(str(e)))
                row = {'race': race, 'cls': cls, 'char': cname, 'sp1': sp1, 'sp2': sp2}
                adim = 'giris'
                try:
                    row['ilk_giris_bilgi_pencereleri'] = gir(page, user)
                    adim = 'karakter'; tik(page, '[data-a="party"]'); page.wait_for_timeout(600)
                    adim = 'yetenek_sekmesi'; tik(page, '#win .tabs [data-id="skill"]'); page.wait_for_timeout(500)
                    if page.locator('[data-a="skv"][data-id="path"]:visible').count():
                        tik(page, '[data-a="skv"][data-id="path"]'); page.wait_for_timeout(400)
                    adim = 'sp1_sec'; tik(page, f'[data-a="pathPick"][data-k="{sp1}"]'); page.wait_for_timeout(500)
                    adim = 'sp1_onay'; tik(page, f'#modal [data-a="pathGo"][data-k="{sp1}"]'); page.wait_for_timeout(900)
                    row['sp1_pg'], ak1 = pg_path(cname); row['sp1_ok'] = row['sp1_pg'] == sp1
                    row['sp1_baslik'] = page.locator('#page .yhead').first.inner_text().split('\n')[0] if page.locator('#page .yhead').count() else None
                    adim = 'yol_degistir'; tik(page, '[data-a="pathChange"]'); page.wait_for_timeout(500)
                    adim = 'sp2_sec'; tik(page, f'[data-a="pathPick"][data-k="{sp2}"]'); page.wait_for_timeout(500)
                    row['sp2_bedel_metni'] = page.locator('#modal .ykv').first.inner_text().replace('\n', ' ') if page.locator('#modal .ykv').count() else None
                    adim = 'sp2_onay'; tik(page, f'#modal [data-a="pathGo"][data-k="{sp2}"]'); page.wait_for_timeout(900)
                    row['sp2_pg'], ak2 = pg_path(cname); row['sp2_ok'] = row['sp2_pg'] == sp2
                    row['akce_once_sonra'] = [ak1, ak2]
                    row['sp2_baslik'] = page.locator('#page .yhead').first.inner_text().split('\n')[0] if page.locator('#page .yhead').count() else None
                    page.screenshot(path=str(OUT / f'uzmanlik_{cname}.jpg'), type='jpeg', quality=70)
                except Exception as e:
                    row['hata_adimi'] = adim; row['hata'] = str(e).splitlines()[0][:300]
                    page.screenshot(path=str(OUT / f'uzmanlik_HATA_{cname}.jpg'), type='jpeg', quality=70)
                row['page_errors'] = pe
                rep['uzmanlik'].append(row); ctx.close()
                print(json.dumps({k: row.get(k) for k in ('char', 'sp1_ok', 'sp2_ok', 'hata_adimi')}, ensure_ascii=False), flush=True)

            # B: 2 halk x 3 viewport x TR/EN
            for race, user in [('sancak', 'spec_war_u'), ('ocak', 'spec_pri_u')]:
                for vw, vh in K.VIEWPORTS:
                    for lang in ['tr', 'en']:
                        ctx = b.new_context(viewport={'width': vw, 'height': vh}, has_touch=True, is_mobile=True, locale='tr-TR' if lang == 'tr' else 'en-US', service_workers='block')
                        page = ctx.new_page(); pe = []; ce = []
                        page.on('pageerror', lambda e: pe.append(str(e)))
                        page.on('console', lambda m: ce.append(m.text) if m.type == 'error' and 'favicon' not in (m.location or {}).get('url', '') else None)
                        row = {'race': race, 'viewport': f'{vw}x{vh}', 'lang': lang, 'ekranlar': {}, 'adim_hatalari': {}}
                        try:
                            gir(page, user)
                            tik(page, '[data-a="drawer"]'); page.wait_for_timeout(500)
                            tik(page, '#modal [data-a="settings"]'); page.wait_for_timeout(600)
                            tik(page, '#win .tabs [data-id="dil"]'); page.wait_for_timeout(400)
                            tik(page, f'#page [data-a="ayLang"][data-l="{lang}"]'); page.wait_for_timeout(600)
                            row['html_lang'] = page.evaluate('document.documentElement.lang')
                            tik(page, '#win header button[data-a="closeWin"]'); page.wait_for_timeout(400)
                        except Exception as e:
                            row['adim_hatalari']['dil_degistir'] = str(e).splitlines()[0][:250]
                            page.screenshot(path=str(OUT / f'dil_HATA_{race}_{vw}_{lang}.jpg'), type='jpeg', quality=70)
                        row['ekranlar']['hub'] = K.measure_dom_usability(page)
                        for ad, sel in [('karakter', '[data-a="party"]'), ('gorevler', '[data-a="quests"]'), ('klan', '[data-a="clan"]'), ('codex', '[data-a="codex"]')]:
                            try:
                                tik(page, sel); page.locator('#win').wait_for(state='visible', timeout=6000); page.wait_for_timeout(450)
                                m = K.measure_dom_usability(page); m['baslik'] = page.evaluate("() => document.querySelector('#win header h2')?.innerText")
                                row['ekranlar'][ad] = m
                                tik(page, '#win header button[data-a="closeWin"]'); page.wait_for_timeout(300)
                            except Exception as e:
                                row['adim_hatalari'][ad] = str(e).splitlines()[0][:250]
                                page.screenshot(path=str(OUT / f'ekran_HATA_{ad}_{race}_{vw}_{lang}.jpg'), type='jpeg', quality=70)
                                try:
                                    page.keyboard.press('Escape'); tik(page, '#win header button[data-a="closeWin"]', 2000)
                                except Exception:
                                    pass
                        try:
                            tik(page, '[data-a="savas"]'); page.wait_for_timeout(500)
                            tik(page, '#modal [data-a="svGo"]'); page.locator('#win').wait_for(state='visible', timeout=6000); page.wait_for_timeout(450)
                            row['ekranlar']['kapi'] = K.measure_dom_usability(page)
                            tik(page, '#win .tabs [data-id="dungeons"]'); page.wait_for_timeout(450)
                            row['ekranlar']['kapi_zindan'] = K.measure_dom_usability(page)
                            if vw == 880:
                                row['zindan_metni'] = page.locator('#page').inner_text()[:500]
                                tik(page, '#win .tabs [data-id="events"]'); page.wait_for_timeout(450)
                                row['etkinlik_metni'] = page.locator('#page').inner_text()[:500]
                            page.screenshot(path=str(OUT / f'kapi_{race}_{vw}_{lang}.jpg'), type='jpeg', quality=60)
                        except Exception as e:
                            row['adim_hatalari']['kapi'] = str(e).splitlines()[0][:250]
                        row['page_errors'] = pe; row['console_errors'] = ce
                        rep['dil_viewport'].append(row); ctx.close()
                        print(json.dumps({'r': race, 'vp': row['viewport'], 'l': lang, 'lang': row.get('html_lang'), 'ekran': list(row['ekranlar']), 'hata': list(row['adim_hatalari']), 'pe': len(pe)}, ensure_ascii=False), flush=True)
            b.close()
    finally:
        srv.terminate()
        try:
            srv.wait(5)
        except Exception:
            srv.kill()
        (OUT / 'uzmanlik_dil_viewport_yalin.json').write_text(json.dumps(rep, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()
