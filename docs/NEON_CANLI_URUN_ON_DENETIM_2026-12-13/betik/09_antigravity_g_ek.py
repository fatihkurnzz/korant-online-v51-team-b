#!/usr/bin/env python3
"""09 — Antigravity ACIK_VE_BLOCKED_ISLER.md'de 03/04/07 kapsami disinda kalan etkin G durumlari (devir eki, 13.12).

- B01-klMember (G:TEK_UYELI_KLANDA_BASKA_UYE_YOK): iki gercek hesap, HTTP ile klan kur + katil (FIKSTUR kurulum),
  sonra kurucu tarayicida Klan > Uyeler > Yonet dugmesine gercek tiklama; modal icerigi. Islem uygulanmaz (yalniz acilis).
- B01-havKos (G:CANLI_AKISTA_TETIKLENEMEDI): Lv25 fikstur hesap, Savas > Kapi > en yuksek acik asama VS ekrani,
  Hizli Av dugmesi durumu; uygunsa gercek tiklama, sonuc modali ve PG xp/akce once-sonra.
- G-Y01_02 (kayit yazilamadi): yerel kip (?local=1) + istemci ortaminda localStorage.setItem kota hatasi enjeksiyonu
  (yalniz test tarayicisinda add_init_script; urun kodu degismez). Toast metni aranir. Etiket: ORTAM_HATA_ENJEKSIYONU.

Port 18089/18099. Diger kosucularla PARALEL CALISTIRILMAZ (TRUNCATE).
"""
import json, os, subprocess, sys, importlib.util
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('k02b', HERE / '02b_uzmanlik_dil_viewport_ais.py')
K = importlib.util.module_from_spec(spec); spec.loader.exec_module(K)

PORT, CTRL = 18089, 18099
BASE = f'http://127.0.0.1:{PORT}/'
OUT = HERE.parent / 'kanit/09_antigravity_g_ek'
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


def api(tok, typ, **kw):
    return K.post_json(f'{BASE}api/act', {'type': typ, **kw}, token=tok)


def pg_state(cname):
    return json.loads(K.psql_query(f"SELECT state FROM dd_players WHERE name_key = '{cname.lower()}';"))


def main():
    K.psql_query('TRUNCATE dd_players, dd_docs RESTART IDENTITY;')
    env = dict(os.environ, DATABASE_URL=K.DB_URL, PORT=str(PORT), CTRL_PORT=str(CTRL), DD_BOTS='0', DD_API_RPS='150', DD_API_BURST='400')
    srv = subprocess.Popen(['node', str(HERE / 'clock_server.mjs')], cwd=str(K.RUNTIME / 'sunucu'), env=env,
                           stdout=(OUT / 'sunucu_09.log').open('w'), stderr=subprocess.STDOUT)
    rep = {'urun_sha': 'bd6491aca9c1eabffa1282868ceeeb4df7bd1720', 'sonuclar': {}, 'kosucu_hatalari': {}}
    R = rep['sonuclar']
    try:
        assert K.wait_port('127.0.0.1', PORT, 15.0), 'sunucu acilmadi'
        toks = {}
        for user, cname in [('g9_lider_u', 'GdokuzLider'), ('g9_uye_u', 'GdokuzUye')]:
            K.post_json(f'http://127.0.0.1:{CTRL}/__auth/reset_throttle')
            tok = K.post_json(f'{BASE}api/auth/register', {'user': user, 'pass': 'AuditPass1'})['token']
            K.post_json(f'{BASE}api/char', {'type': 'char.create', 'name': cname, 'race': 'sancak', 'cls': 'warrior', 'gender': 'f'}, token=tok)
            toks[cname] = tok

            def up(st):
                st['lvl'] = 25; st['akce'] = 200000; st['energy'] = 120
                st['tut'] = {'s': 12, 'f': {'pot': 1, 'bar': 1, 'buy': 1, 'worm': 1, 'q': 1}, 'end': True}
                st['stages'] = {'1-1': 3, '1-2': 3, '1-3': 3}
            K.update_player_state(cname.lower(), up)

        # --- klan kurulumu (HTTP, FIKSTUR) ---
        kur = api(toks['GdokuzLider'], 'clan.create', name='GdokuzKlan')
        cid = (kur.get('result') or {}).get('id') or pg_state('GdokuzLider').get('clan')
        katil = api(toks['GdokuzUye'], 'clan.join', id=cid)
        R['klan_kurulum_http'] = {'kind': 'FIKSTUR_HTTP', 'create': {k: kur.get(k) for k in ('ok', 'code', 'msg') if k in kur},
                                  'clan_id': cid, 'join': {k: katil.get(k) for k in ('ok', 'code', 'msg') if k in katil},
                                  'uye_pg_clan': pg_state('GdokuzUye').get('clan')}

        with sync_playwright() as p:
            b = p.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True, args=['--no-sandbox', '--disable-dev-shm-usage'])

            # --- B01-klMember ---
            try:
                ctx = b.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR', service_workers='block')
                pg = ctx.new_page(); pe = []; pg.on('pageerror', lambda e: pe.append(str(e)))
                gir(pg, 'g9_lider_u')
                tik(pg, '[data-a="clan"]'); pg.locator('#win').wait_for(state='visible', timeout=6000); pg.wait_for_timeout(600)
                sekmeler = pg.evaluate("() => [...document.querySelectorAll('#win .tabs [data-id]')].map(e => e.dataset.id)")
                uye_sekme = next((s for s in sekmeler if s in ('members', 'uyeler', 'mem', 'uye')), None)
                if uye_sekme:
                    tik(pg, f'#win .tabs [data-id="{uye_sekme}"]'); pg.wait_for_timeout(600)
                yonet = pg.locator('#page [data-a="klMember"]:visible')
                row = {'kind': 'FIKSTUR_CANLI_TARAYICI', 'sekmeler': sekmeler, 'uye_sekmesi': uye_sekme, 'yonet_dugme_sayisi': yonet.count()}
                if yonet.count():
                    yonet.first.click(timeout=5000); pg.wait_for_timeout(600)
                    row['modal_metni'] = pg.locator('#modal').inner_text()[:400] if pg.locator('#modal:visible').count() else None
                    row['modal_eylemleri'] = pg.evaluate("() => [...document.querySelectorAll('#modal [data-a]')].map(e => e.dataset.a)")
                    pg.screenshot(path=str(OUT / 'klMember_modal.jpg'), type='jpeg', quality=75)
                else:
                    pg.screenshot(path=str(OUT / 'klMember_yok.jpg'), type='jpeg', quality=75)
                row['page_errors'] = pe
                R['B01_klMember'] = row
                ctx.close()
            except Exception as e:
                rep['kosucu_hatalari']['B01_klMember'] = str(e).splitlines()[0][:300]

            # --- B01-havKos ---
            try:
                ctx = b.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR', service_workers='block')
                pg = ctx.new_page(); pe = []; pg.on('pageerror', lambda e: pe.append(str(e)))
                gir(pg, 'g9_uye_u')
                once = pg_state('GdokuzUye')
                tik(pg, '[data-a="savas"]'); pg.wait_for_timeout(500)
                tik(pg, '#modal [data-a="svGo"]'); pg.locator('#win').wait_for(state='visible', timeout=6000); pg.wait_for_timeout(600)
                acik = pg.evaluate("() => [...document.querySelectorAll('#page [data-a=\"stage\"]')].filter(e => !e.disabled && !e.classList.contains('kilit') && !e.classList.contains('lock')).map(e => e.dataset.id)")
                row = {'kind': 'FIKSTUR_CANLI_TARAYICI', 'acik_asama_dugmeleri': acik}
                hedef = None
                for sid in reversed(acik or []):
                    tik(pg, f'#page [data-a="stage"][data-id="{sid}"]'); pg.wait_for_timeout(2800)
                    if pg.locator('[data-a="havKos"]:visible, .vs2-hav:visible').count():
                        hedef = sid; break
                    if pg.locator('#win header button[data-a="vsBack"]:visible, #win header .x.bk:visible').count():
                        tik(pg, '#win header .x.bk'); pg.wait_for_timeout(500)
                row['hav_asama'] = hedef
                if hedef:
                    pg.wait_for_timeout(2500)
                    d = pg.locator('[data-a="havKos"]:visible')
                    row['havKos_var'] = d.count() > 0
                    row['dugme_metni'] = vis(pg, '.vs2-hav').inner_text().replace('\n', ' ') if pg.locator('.vs2-hav:visible').count() else None
                    row['havKos_etkin'] = d.count() > 0 and d.first.is_enabled()
                    pg.screenshot(path=str(OUT / 'havKos_vs.jpg'), type='jpeg', quality=75)
                    if row['havKos_etkin']:
                        d.first.click(timeout=5000)
                        pg.locator('#modal:visible').wait_for(timeout=15000); pg.wait_for_timeout(600)
                        row['sonuc_modali'] = pg.locator('#modal').inner_text()[:400]
                        pg.screenshot(path=str(OUT / 'havKos_sonuc.jpg'), type='jpeg', quality=75)
                        sonra = pg_state('GdokuzUye')
                        row['pg_once_sonra'] = {'xp': [once.get('xp'), sonra.get('xp')], 'akce': [once.get('akce'), sonra.get('akce')], 'energy': [once.get('energy'), sonra.get('energy')], 'lvl': [once.get('lvl'), sonra.get('lvl')]}
                row['page_errors'] = pe
                R['B01_havKos'] = row
                ctx.close()
            except Exception as e:
                rep['kosucu_hatalari']['B01_havKos'] = str(e).splitlines()[0][:300]
                try:
                    pg.screenshot(path=str(OUT / 'havKos_HATA.jpg'), type='jpeg', quality=75)
                except Exception:
                    pass

            # --- G-Y01_02 kayit yazilamadi (yerel kip, ortam hata enjeksiyonu) ---
            try:
                ctx = b.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR', service_workers='block')
                ctx.add_init_script("""(() => { const o = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) {
                    if (String(k).startsWith('dd_local_world')) { const e = new Error('kota'); e.name = 'QuotaExceededError'; throw e; }
                    return o.call(this, k, v); }; })();""")
                pg = ctx.new_page(); pe = []; pg.on('pageerror', lambda e: pe.append(str(e)))
                metinler = []
                pg.expose_function('__toastKaydi', lambda t: metinler.append(t))
                pg.goto(BASE + '?local=1', wait_until='domcontentloaded')
                pg.evaluate("""() => new MutationObserver(() => { const t = document.body.innerText; if (t.includes('Kayıt yazılamadı')) window.__toastKaydi(t.slice(t.indexOf('Kayıt yazılamadı'), t.indexOf('Kayıt yazılamadı') + 140)); })
                    .observe(document.body, { childList: true, subtree: true, characterData: true })""")
                pg.locator('#loading .sv-go, #loading .ld-go').first.click(timeout=15000)
                pg.wait_for_timeout(1500)
                adimlar = []
                # yerel kipte karakter olusturma ekranina kadar dogal ilerle
                for _ in range(6):
                    if pg.locator('#olz:visible').count():
                        pg.locator('#olzname').fill('KotaTest'); pg.locator('#olzgo').click(); adimlar.append('olustur'); pg.wait_for_timeout(2500); break
                    if pg.locator('#tksel [data-a="charCreate"]:visible').count():
                        tik(pg, '#tksel [data-a="charCreate"]'); adimlar.append('charCreate'); pg.wait_for_timeout(1200); continue
                    pg.wait_for_timeout(800)
                pg.wait_for_timeout(3000)
                pg.screenshot(path=str(OUT / 'kota_kayit_yazilamadi.jpg'), type='jpeg', quality=75)
                R['G_Y01_02_kayit_yazilamadi'] = {'kind': 'ORTAM_HATA_ENJEKSIYONU_YEREL_KIP', 'adimlar': adimlar, 'uyari_goruldu': bool(metinler),
                                                  'uyari_ornek': metinler[:1], 'page_errors': pe,
                                                  'not': 'localStorage.setItem dd_local_world* icin QuotaExceededError firlatildi (yalniz test tarayicisi); urun kodu degismedi'}
                ctx.close()
            except Exception as e:
                rep['kosucu_hatalari']['G_Y01_02'] = str(e).splitlines()[0][:300]
            # --- DEV-F-006: eski oturum orman sahnesinde; gercek islem yapabiliyor mu? (HTTP durum + PG) ---
            try:
                K.post_json(f'http://127.0.0.1:{CTRL}/__auth/reset_throttle')
                tok = K.post_json(f'{BASE}api/auth/register', {'user': 'g9_orman_u', 'pass': 'AuditPass1'})['token']
                K.post_json(f'{BASE}api/char', {'type': 'char.create', 'name': 'GdokuzOrman', 'race': 'sancak', 'cls': 'warrior', 'gender': 'f'}, token=tok)
                c1 = b.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR', service_workers='block')
                p1 = c1.new_page(); yanit = []
                p1.on('response', lambda r: yanit.append({'url': r.url.split('/api/')[-1][:40], 'st': r.status}) if '/api/' in r.url else None)
                p1.goto(BASE, wait_until='domcontentloaded')
                p1.locator('#loading .sv-go, #loading .ld-go').first.click(timeout=15000)
                p1.locator('#giris input[name="user"]').fill('g9_orman_u'); p1.locator('#giris input[name="pass"]').fill('AuditPass1')
                p1.locator('#giris button.gr-go').click(); p1.locator('#tkenter').click(timeout=15000)
                for _ in range(40):
                    if p1.locator('#fragman .fskip:visible').count():
                        p1.locator('#fragman .fskip').click();
                    if p1.locator('#p26orman [data-o="next"]:visible').count():
                        break
                    p1.wait_for_timeout(300)
                once = pg_state('GdokuzOrman').get('tut')
                c2 = b.new_context(viewport={'width': 880, 'height': 406}, has_touch=True, is_mobile=True, locale='tr-TR', service_workers='block')
                p2 = c2.new_page()
                p2.goto(BASE, wait_until='domcontentloaded')
                p2.locator('#loading .sv-go, #loading .ld-go').first.click(timeout=15000)
                p2.locator('#giris input[name="user"]').fill('g9_orman_u'); p2.locator('#giris input[name="pass"]').fill('AuditPass1')
                p2.locator('#giris button.gr-go').click(); p2.locator('#tkenter').click(timeout=15000); p2.wait_for_timeout(2500)
                yanit.clear()
                # eski oturum: once ileri (sunucuya tut.next gider), sonra atla + Evet
                for _ in range(4):
                    if p1.locator('#p26orman [data-o="next"]:visible:not([disabled])').count():
                        try:
                            p1.locator('#p26orman [data-o="next"]').click(timeout=1500)
                        except Exception:
                            pass
                    p1.wait_for_timeout(500)
                gv_var = p1.locator('#gvlock.gv-session').count() > 0
                atla = {}
                try:
                    p1.locator('#p26orman [data-o="skip"]').click(timeout=2000); p1.wait_for_timeout(400)
                    atla['onay_acildi'] = p1.locator('#p26orman .p26o-onay:visible').count() > 0
                    p1.locator('#p26orman [data-o="skipYes"]').click(timeout=2000); p1.wait_for_timeout(2500)
                    atla['evet_tiklandi'] = True
                except Exception as e:
                    atla['hata'] = str(e).splitlines()[0][:200]
                sonra = pg_state('GdokuzOrman').get('tut')
                ust = p1.evaluate("() => { const g = document.getElementById('gvlock'); const t = document.elementFromPoint(440, 203); return {gvVar: !!g, gvGorunur: !!g && g.getClientRects().length > 0, merkezGvIcinde: !!g && g.contains(t), merkezId: t && (t.id || t.className)} }")
                p1.screenshot(path=str(OUT / 'devf006_eski_oturum_atla_sonrasi.jpg'), type='jpeg', quality=75)
                R['DEV_F_006_sunucu'] = {'kind': 'DOGAL_CANLI_IKI_ISTEMCI_HTTP_PG', 'gvlock_session_dom': gv_var, 'atla': atla,
                                         'eski_oturum_api_yanitlari': yanit[:20], 'pg_tut_once': once, 'pg_tut_sonra': sonra,
                                         'pg_degismedi': once == sonra, 'ust_katman': ust}
                c2.close(); c1.close()
            except Exception as e:
                rep['kosucu_hatalari']['DEV_F_006_sunucu'] = str(e).splitlines()[0][:300]
            b.close()
    finally:
        srv.terminate()
        try:
            srv.wait(timeout=5)
        except subprocess.TimeoutExpired:
            srv.kill()
        (OUT / 'antigravity_g_ek.json').write_text(json.dumps(rep, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps({k: {kk: vv for kk, vv in (v.items() if isinstance(v, dict) else []) if kk in ('yonet_dugme_sayisi', 'havKos_etkin', 'hav_asama', 'uyari_goruldu', 'join')} for k, v in R.items()}, ensure_ascii=False))
    print('hatalar', rep['kosucu_hatalari'])


if __name__ == '__main__':
    main()
