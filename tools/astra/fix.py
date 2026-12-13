from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,base64
g=Path(sys.argv[1])
def url(p):
 return 'data:image/webp;base64,'+base64.b64encode(p.read_bytes()).decode()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=b.new_page()
 page.add_script_tag(content=Path(__file__).with_name('alpha.js').read_text())
 for size in (768,512):
  name='hero_sancak_priest_m_full_%s_clean.webp'%size
  data=page.evaluate('args=>restore(...args)',[url(next(g.glob('VARLIKLAR/PART03/01*/'+name))),url(next(g.glob('REFERANS/*/hero*'))),size])
  (Path(sys.argv[2])/name).write_bytes(base64.b64decode(data.split(',')[1]))
 b.close()
