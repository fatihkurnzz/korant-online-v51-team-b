import json, subprocess, time, os, sys, socket
from playwright.sync_api import sync_playwright
OUT=sys.argv[1]; os.makedirs(OUT, exist_ok=True)
B='/home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/NEON_CANLI_URUN_ON_DENETIM_2026-12-13/betik/clock_server.mjs'
env=dict(os.environ, DATABASE_URL='postgres://korant_audit:korant_audit@127.0.0.1:5432/korant_neon_audit', PORT='18082', CTRL_PORT='18092', DD_BOTS='0')
srv=subprocess.Popen(['node',B],cwd='/tmp/korant_runtime/sunucu',env=env,stdout=open(OUT+'/sunucu.log','w'),stderr=subprocess.STDOUT)
for _ in range(75):
    try: socket.create_connection(('127.0.0.1',18082),1).close(); break
    except OSError: time.sleep(0.2)
res={}
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox'])
    c=b.new_context(viewport={'width':880,'height':406},has_touch=True,is_mobile=True,locale='tr-TR',service_workers='block')
    pg=c.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    pg.goto('http://127.0.0.1:18082/'); pg.locator('#loading .sv-go, #loading .ld-go').first.click()
    pg.locator('#giris input[name="user"]').fill('ftue_sancak_1'); pg.locator('#giris input[name="pass"]').fill('AuditPass1'); pg.locator('#giris button.gr-go').click()
    pg.locator('#tkenter').click(); pg.locator('#hud').wait_for(state='visible',timeout=15000); pg.wait_for_timeout(3000)
    probe='''() => { const v=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
      return {labels:[...document.querySelectorAll('.blabel')].map(e=>({id:e.dataset.id,vis:v(e),txt:e.innerText.trim()})),
       tut:document.querySelector('#tut .tbub')?.innerText, hole:!document.querySelector('#tut .thole')?.hidden,
       carsiBtn:[...document.querySelectorAll('.lrail .travel,[data-a="goCarsi"]')].map(e=>({a:e.dataset.a,vis:v(e),t:e.innerText.trim()})),
       scene:document.documentElement.dataset.scene||null, hub2d:!!document.querySelector('#hub2d, .hub2d'),
       blk:[...document.querySelectorAll('#tut .tblk')].map(e=>e.style.cssText)} }'''
    res['basla']=pg.evaluate(probe); pg.screenshot(path=OUT+'/bran_1.jpg',type='jpeg',quality=80)
    for sel in ['.blabel[data-id="portal"]']:
        pg.locator(sel).first.click(force=True); pg.wait_for_timeout(1500)
    res['pazar_modal']=pg.evaluate("() => [...document.querySelectorAll('#modal [data-a]')].map(e=>[e.dataset.a,e.innerText.trim().slice(0,30)])")
    l=pg.locator('#modal [data-a="gateCarsi"]')
    if l.count(): l.first.click(); pg.wait_for_timeout(3000)
    samp=[]
    for i in range(16):
        samp.append(pg.evaluate("""() => { const e=document.querySelector('.blabel[data-id="child"]'); const r=e&&e.getBoundingClientRect();
          return {child:!!e, vis: !!e && e.getClientRects().length>0, cls:e?.className, r: r?[Math.round(r.x),Math.round(r.y),Math.round(r.width)]:null,
            tut: document.querySelector('#tut .tbub')?.innerText.split('\\n').pop(), win: document.getElementById('win')?.hidden===false ? document.querySelector('#win header h2')?.innerText : null,
            modal: document.getElementById('modal')?.hidden===false, hole: document.querySelector('#tut .thole')?.style.cssText,
            ids:[...document.querySelectorAll('.blabel')].filter(x=>x.getClientRects().length).map(x=>x.dataset.id).join(',')} }"""))
        pg.wait_for_timeout(250)
    res['carsi_ornek']=samp; pg.screenshot(path=OUT+'/bran_carsi.jpg',type='jpeg',quality=80)
    c2=pg.locator('.blabel[data-id="child"]')
    if c2.count():
        try:
            c2.first.click(timeout=3000); res['child_click']='ok'
        except Exception as e:
            res['child_click']=str(e).splitlines()[0]
        pg.wait_for_timeout(1500)
        res['after_child']=pg.evaluate("() => ({modal:[...document.querySelectorAll('#modal [data-a]')].map(e=>e.dataset.a), tut:document.querySelector('#tut .tbub')?.innerText})")
        pg.screenshot(path=OUT+'/bran_tik.jpg',type='jpeg',quality=80)
        seq=[]
        for i in range(8):
            st=pg.evaluate("() => ({a:[...document.querySelectorAll('#modal [data-a]')].filter(e=>e.getClientRects().length).map(e=>e.dataset.a+':'+e.innerText.trim().slice(0,24)), tut:(document.querySelector('#tut .tbub')?.innerText||'').split('\\n').pop(), blk:[...document.querySelectorAll('#tut .tblk')].filter(e=>e.style.display!=='none'&&e.style.width).length})")
            seq.append(st)
            if any(x.startswith('npcWorm') for x in st['a']): pg.screenshot(path=OUT+'/bran_gorev.jpg',type='jpeg',quality=80); break
            n=pg.locator('#modal [data-a="dlgNext"]:visible')
            if not n.count(): break
            n.last.click(); pg.wait_for_timeout(700)
        res['dialog_seq']=seq
    res['pageerrors']=errs
    b.close()
finally:
  srv.terminate(); srv.wait(5)
json.dump(res,open(OUT+'/bran_probe.json','w'),ensure_ascii=False,indent=1); 
