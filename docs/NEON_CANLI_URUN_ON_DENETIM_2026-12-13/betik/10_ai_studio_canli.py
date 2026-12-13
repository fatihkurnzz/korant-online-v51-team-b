#!/usr/bin/env python3
"""10 — AI Studio degerlendirmesinde final canli denetime birakilan maddeler (devir eki, 13.12).

Kaynak: team-b/integration docs/B_KOORDINASYON/AI_STUDIO_ICERIK_TESLIM_DEGERLENDIRMESI_2026-12-13.md
('Canli TR/EN DOM, gercek sunucu uretimli posta, Tepegoz kosulu final ilgili denetcilerde acik').

- AIS-ESY-10: gercek sunucu uretimli pazar satis postasi. Satici/alici PG fikstur (Lv25 + bir takas edilebilir esya),
  mesru test saati (+4 gun, hesap yasi pazar kapisi icin) ile HTTP market.sell / market.buy; satici postasi
  gercek tarayicida TR ve EN okunur.
- AIS-PVE-01/02 + AIS-DIL-06: Ansiklopedi > Yaratiklar boss kayitlari TR ve EN DOM metni.
- AIS-ETK-01: Ansiklopedi > Rehber icindeki Gok Yarigi hak sayisi metni, TR ve EN.
- AIS-ESY-01: Ansiklopedi > Esyalar ornek metni TR ve EN.
- AIS-PVE-04 Tepegoz: 07 kosucusu HTTP ile kapsar (kanit/07_*); burada tekrarlanmaz.

Port 18077/18078. Diger kosucularla PARALEL CALISTIRILMAZ (TRUNCATE).
"""
import json, os, re, subprocess, importlib.util
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('k02b', HERE / '02b_uzmanlik_dil_viewport_ais.py')
K = importlib.util.module_from_spec(spec); spec.loader.exec_module(K)
PORT, CTRL = 18077, 18078
BASE = f'http://127.0.0.1:{PORT}/'
OUT = HERE.parent / 'kanit/10_ai_studio_canli'
OUT.mkdir(parents=True, exist_ok=True)


def vis(page, sel):
    return page.locator(sel + ':visible').first


def tik(page, sel, t=8000):
    vis(page, sel).click(timeout=t)


def gir(page, user):
    page.goto(BASE, wait_until='domcontentloaded')
    page.locator('#loading .sv-go, #loading .ld-go').first.click(timeout=15000)
    page.locator('#giris input[name="user"]').fill(user)
    page.locator('#giris input[name="pass"]').fill('AuditPass1')
    page.locator('#giris button.gr-go').click()
    page.locator('#tkenter').click(timeout=15000)
    page.locator('#hud').wait_for(state='visible', timeout=15000)
    page.wait_for_timeout(800)
    bos = 0
    for _ in range(30):  # bilgi pencereleri gec acilabilir: 2 sn bos gecene kadar bekle-kapat
        m = page.locator('#modal [data-a="closeModal"]:visible')
        if m.count():
            m.last.click(timeout=3000); page.wait_for_timeout(400); bos = 0
        else:
            bos += 1
            if bos >= 8:
                break
            page.wait_for_timeout(250)


def dil(page, lang):
    tik(page, '[data-a="drawer"]'); page.wait_for_timeout(500)
    tik(page, '#modal [data-a="settings"]'); page.wait_for_timeout(600)
    tik(page, '#win .tabs [data-id="dil"]'); page.wait_for_timeout(400)
    tik(page, f'#page [data-a="ayLang"][data-l="{lang}"]'); page.wait_for_timeout(700)
    tik(page, '#win header button[data-a="closeWin"]'); page.wait_for_timeout(400)
    return page.evaluate('document.documentElement.lang')


def kapat(page):
    if page.locator('#win header button[data-a="closeWin"]:visible').count():
        tik(page, '#win header button[data-a="closeWin"]'); page.wait_for_timeout(300)


def api(tok, typ, **kw):
    return K.post_json(f'{BASE}api/act', {'type': typ, **kw}, token=tok)


def main():
    K.psql_query('TRUNCATE dd_players, dd_docs RESTART IDENTITY;')
    env = dict(os.environ, DATABASE_URL=K.DB_URL, PORT=str(PORT), CTRL_PORT=str(CTRL), DD_BOTS='0', DD_API_RPS='150', DD_API_BURST='400')
    srv = subprocess.Popen(['node', str(HERE / 'clock_server.mjs')], cwd=str(K.RUNTIME / 'sunucu'), env=env,
                           stdout=(OUT / 'sunucu_10.log').open('w'), stderr=subprocess.STDOUT)
    rep = {'urun_sha': 'bd6491aca9c1eabffa1282868ceeeb4df7bd1720', 'sonuclar': {}, 'kosucu_hatalari': {}}
    R = rep['sonuclar']
    try:
        assert K.wait_port('127.0.0.1', PORT, 15.0), 'sunucu acilmadi'
        toks = {}
        for user, cname in [('ais_satici_u', 'AisSatici'), ('ais_alici_u', 'AisAlici')]:
            K.post_json(f'http://127.0.0.1:{CTRL}/__auth/reset_throttle')
            tok = K.post_json(f'{BASE}api/auth/register', {'user': user, 'pass': 'AuditPass1'})['token']
            K.post_json(f'{BASE}api/char', {'type': 'char.create', 'name': cname, 'race': 'sancak', 'cls': 'warrior', 'gender': 'f'}, token=tok)
            toks[cname] = tok

            def up(st, cname=cname):
                st['lvl'] = 25; st['akce'] = 200000; st['energy'] = 120
                st['tut'] = {'s': 12, 'f': {'pot': 1, 'bar': 1, 'buy': 1, 'worm': 1, 'q': 1}, 'end': True}
                if cname == 'AisSatici':
                    st['items'] = list(st.get('items') or []) + [{'id': 901, 'b': 'w:sword:0', 'g': 1, 'p': 0}]
                    st['nextItem'] = max(int(st.get('nextItem') or 0), 902)
            K.update_player_state(cname.lower(), up)

        # --- AIS-ESY-10: gercek sunucu uretimli satis postasi ---
        try:
            ilk = api(toks['AisSatici'], 'market.sell', id=901, price=5000)
            K.post_json(f'http://127.0.0.1:{CTRL}/__clock/set', {'advanceMs': 4 * 86400000})
            sat = api(toks['AisSatici'], 'market.sell', id=901, price=5000)
            fiyat_denemesi = None
            if sat.get('code') == 'bad-price':  # devir duzeltmesi: urunun fiyat bandi (guard.js priceBounds) mesajdan okunur
                sayilar = re.findall(r'(\d+)\s*-\s*(\d+)', sat.get('message') or '')
                if sayilar:
                    fiyat_denemesi = int(sayilar[0][0])
                    sat = api(toks['AisSatici'], 'market.sell', id=901, price=fiyat_denemesi)
            lst = api(toks['AisAlici'], 'market.list')
            ilanlar = ((lst.get('result') or {}).get('listings') or [])
            lid = ilanlar[0].get('id') if ilanlar else None
            al = api(toks['AisAlici'], 'market.buy', id=lid) if lid else {'ok': False, 'not': 'ilan yok'}
            mail = api(toks['AisSatici'], 'mail.list')
            R['AIS_ESY_10_http'] = {'kind': 'FIKSTUR_HTTP_PG + MESRU_TEST_SAATI(+4g)',
                                    'ilk_satis_yasi_reddi': {k: ilk.get(k) for k in ('ok', 'code', 'msg') if k in ilk},
                                    'satis': {k: sat.get(k) for k in ('ok', 'code', 'msg', 'message') if k in sat}, 'bant_alt_fiyat': fiyat_denemesi, 'ilan_sayisi': len(ilanlar),
                                    'alis': {k: al.get(k) for k in ('ok', 'code', 'msg', 'not') if k in al},
                                    'satici_posta_http': ((mail.get('result') or {}).get('mail') or [])[:3]}
        except Exception as e:
            rep['kosucu_hatalari']['AIS_ESY_10_http'] = str(e).splitlines()[0][:300]

        with sync_playwright() as p:
            b = p.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True, args=['--no-sandbox', '--disable-dev-shm-usage'])
            for lang in ['tr', 'en']:
                ctx = b.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR' if lang == 'tr' else 'en-US', service_workers='block')
                pg = ctx.new_page(); pe = []; pg.on('pageerror', lambda e: pe.append(str(e)))
                row = {'kind': 'CANLI_TARAYICI (hesap FIKSTUR)', 'lang': lang}
                try:
                    gir(pg, 'ais_satici_u')
                    row['html_lang'] = dil(pg, lang)
                    # posta
                    try:
                        if pg.locator('[data-a="mail"]:visible').count():
                            tik(pg, '[data-a="mail"]')
                        else:
                            tik(pg, '[data-a="k11Kume"][data-k="sag"]'); pg.wait_for_timeout(400); tik(pg, '#modal [data-a="mail"]')
                        pg.locator('#win').wait_for(state='visible', timeout=6000); pg.wait_for_timeout(900)
                        # NEON-CANLI-F04: Kisayollar modali Posta'nin ustunde kalir; kaydedilip kapatilir
                        row['kisayollar_modali_ustte_kaldi_F04'] = pg.locator('#modal:visible').count() > 0
                        if row['kisayollar_modali_ustte_kaldi_F04']:
                            pg.screenshot(path=str(OUT / f'F04_posta_ustu_modal_{lang}.jpg'), type='jpeg', quality=75)
                            pg.locator('#modal [data-a="closeModal"]:visible').first.click(timeout=3000); pg.wait_for_timeout(500)
                        row['posta_metni'] = pg.locator('#page').inner_text()[:600]
                        # satis postasi varsa listeden secilir (ilk posta zaten sag panelde acik)
                        acil = pg.locator('#page [data-a="mailOpen"]:visible, #page [data-a="mailRead"]:visible, #page [data-a="mailSel"]:visible')
                        if acil.count() > 1:
                            acil.first.click(timeout=4000); pg.wait_for_timeout(600)
                            row['posta_ayrinti'] = (pg.locator('#modal').inner_text() if pg.locator('#modal:visible').count() else pg.locator('#page').inner_text())[:500]
                        pg.screenshot(path=str(OUT / f'posta_{lang}.jpg'), type='jpeg', quality=75)
                        kapat(pg)
                    except Exception as e:
                        row['posta_hata'] = str(e).splitlines()[0][:250]
                    # ansiklopedi
                    tik(pg, '[data-a="codex"]'); pg.locator('#win').wait_for(state='visible', timeout=6000); pg.wait_for_timeout(800)
                    row['codex_sekmeler'] = pg.evaluate("() => [...document.querySelectorAll('#win .tabs [data-id]')].map(e => e.dataset.id + ':' + e.innerText.replace(/\\n/g, ' '))")
                    if pg.locator('#win .tabs [data-id="mobs"]').count():  # devir duzeltmesi: varsayilan sekme Rehber; Canavarlar'a gecilir
                        tik(pg, '#win .tabs [data-id="mobs"]'); pg.wait_for_timeout(800)
                        row['canavar_filtreleri'] = pg.evaluate("() => [...document.querySelectorAll('#page [data-a]')].slice(0,40).map(e => e.dataset.a + ':' + (e.dataset.id||e.dataset.f||e.dataset.k||'') + ':' + e.innerText.replace(/\\n/g,' ').slice(0,30))")
                    yar = pg.locator('#page').inner_text()
                    row['yaratiklar_ilk_metin'] = yar[:900]
                    boss_sec = pg.locator('#page [data-a="cxBoss"], #page [data-f="boss"], #page [data-k="boss"]')
                    if boss_sec.count():
                        boss_sec.first.click(timeout=4000); pg.wait_for_timeout(600)
                        row['bosslar_metin'] = pg.locator('#page').inner_text()[:1200]
                    pg.screenshot(path=str(OUT / f'codex_yaratik_{lang}.jpg'), type='jpeg', quality=75)
                    if pg.locator('#win .tabs [data-id="items"]').count():
                        tik(pg, '#win .tabs [data-id="items"]'); pg.wait_for_timeout(700)
                        row['esyalar_ornek'] = pg.locator('#page').inner_text()[:600]
                        pg.screenshot(path=str(OUT / f'codex_esya_{lang}.jpg'), type='jpeg', quality=75)
                    if pg.locator('#win .tabs [data-id="rehber"]').count():
                        tik(pg, '#win .tabs [data-id="rehber"]'); pg.wait_for_timeout(700)
                        konular = pg.evaluate("() => [...document.querySelectorAll('#page [data-a=\"rhSel\"], #page [data-a=\"rehber\"]')].map(e => (e.dataset.id||'') + ':' + e.innerText.replace(/\\n/g,' '))")
                        row['rehber_konulari'] = konular
                        hedef = next((k.split(':')[0] for k in konular if re.search(r'zindan|dungeon|yar[ıi]k|rift', k, re.I)), None)
                        if hedef:
                            tik(pg, f'#page [data-id="{hedef}"]'); pg.wait_for_timeout(700)
                        metin = pg.locator('#page').inner_text()
                        row['rehber_konu'] = hedef
                        row['rehber_yarik_satirlari'] = [l for l in metin.splitlines() if re.search(r'yar[ıi]k|rift|hak|tries|attempt', l, re.I)][:12]
                        pg.screenshot(path=str(OUT / f'rehber_{lang}.jpg'), type='jpeg', quality=75)
                except Exception as e:
                    rep['kosucu_hatalari'][f'tarayici_{lang}'] = str(e).splitlines()[0][:300]
                    try:
                        pg.screenshot(path=str(OUT / f'HATA_{lang}.jpg'), type='jpeg', quality=75)
                    except Exception:
                        pass
                row['page_errors'] = pe
                R[f'tarayici_{lang}'] = row
                ctx.close()
            b.close()
    finally:
        srv.terminate()
        try:
            srv.wait(timeout=5)
        except subprocess.TimeoutExpired:
            srv.kill()
        (OUT / 'ai_studio_canli.json').write_text(json.dumps(rep, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps({'esy10': R.get('AIS_ESY_10_http', {}).get('alis'), 'hatalar': rep['kosucu_hatalari']}, ensure_ascii=False))


if __name__ == '__main__':
    main()
