import csv
import hashlib
import json
from pathlib import Path

out=Path('/tmp/b3out')
raw=Path('/tmp/b3raw')
index=json.loads((out/'visual-evidence-index.json').read_text())

def content(path): return json.loads(path.read_text())

def publication_location(pathstr):
    if not pathstr: return ''
    path=Path(pathstr)
    if path.is_relative_to(out):
        return 'b3_nihai_kanit/'+str(path.relative_to(out)).replace('vis-final/','dom/',1)
    if path.is_relative_to(raw/'codex'):
        member=path.relative_to(raw/'codex')
        archive=('retry-pilot-checkpoint' if member.parts[0]=='notice-sancak-667x375-tr'
                 else 'pilot-checkpoint' if member.parts[0] in {'query-ocak-667x375-tr','anvil-ocak-667x375-en'}
                 else 'final-checkpoint')
        return f'7a9b13a:docs/B_KOORDINASYON_ROL/codex/b3-son-hedefli/{archive}.tar.gz!{member}'
    if path.is_relative_to(raw):
        return ('bc7ed84:docs/B_KOORDINASYON_ROL/neon/b3_dalga1_kanit/v5_devir_delta/'
                f'neon_devir_29_ham_kanit.tar.gz!{path.relative_to(raw)}')
    return 'b3_devir_kanit/'+str(path).split('/b3_devir_kanit/',1)[1]

def target_rect(button):
    r,b=button['rect'],button['bounds']
    return [
        max(0,min(r['right'],b['right'])-max(r['left'],b['left'])),
        max(0,min(r['bottom'],b['bottom'])-max(r['top'],b['top'])),
    ]

def score(row):
    state, size, lang, id_=[row[k] for k in ('state','size','language','id')]
    if not row['path']: return ['']*6+['BLOCKED','Canlı kare açık']
    if state=='canta':
        type_=7 if lang=='en' else 10 if size=='667x375' else 13
        points=[25,15,12,type_,10]
        reason='Izgara ve ayrıntı önceliği ters. Başkent kadrajı örtülü. Düz pencere ve komut kabuğu.'
        if type_<13: reason+=' Eylem adları dar alanda taşıyor.'
    elif state=='ors':
        points=[20 if size=='412x915' else 25,10,12,10,10]
        reason='Malzeme ve geçiş aynı alana sıkışıyor. Kadraj karanlık ocak iç mekânına kayıyor. Küçük koşul ve fiyat metni.'
        if size=='412x915': reason+=' Üst kaynak sayaçları kesiliyor.'
    elif state=='notice':
        points=[25,15,12,13,10]
        reason='Çanta ve canlı bildirim görülüyor. Panel akışı, sahne ve çerçeve referanstan ayrışıyor.'
    else:
        points=[30,15,12,13,10]
        reason='Eylem şeridi panel içinde. Zafer odağı ve ışık küçülmüş. Kare bordür ile küçük ikincil açıklamalar.'
        if state=='loss': reason='Doğru yenilgi durumu ve gri arma. Sonuç ailesinde panel içi eylemler, düz çevre, daha küçük yazılar.'
        path=Path(row['path']).with_name('measurement.json')
        if path.is_file():
            buttons=content(path).get('dom',{}).get('result-actions',[[]])[0]
            if any(min(target_rect(b))<43.99 for b in buttons):
                points[0]-=5
                reason+=' Ekran sınırında etkili hedef alanı 44 CSS px altında.'
    return points+[sum(points),'REJECT',reason]

with (out/'gorsel-matris.csv').open('w',newline='') as f:
    writer=csv.writer(f,lineterminator="\n")
    writer.writerow(['P35','Durum','Viewport','Dil','Kanıt','Ham kare','SHA-256','Yerleşim /35','Sahne /20','Malzeme /20','Tipografi /15','Halk /10','Toplam /100','Öneri','Gözlem'])
    for r in index:
        digest=hashlib.sha256(Path(r['path']).read_bytes()).hexdigest() if r['path'] else ''
        writer.writerow([r['id'],r['state'],r['size'],r['language'],r['origin'],publication_location(r['path']),digest,*score(r)])

fields=['Ekran','Halk','Viewport','Dil','Durum','Tam kutu <44','Kısmi hedef','Metin kırpılması','EN sızıntı',
        'Bağlı eylem','Bağsız eylem','Scroll yükseklik','Scroll görünüm','Negatif kontrol','Ölçüm']
with (out/'teknik-dom-matris.csv').open('w',newline='') as f:
    writer=csv.writer(f,lineterminator="\n")
    writer.writerow(fields)
    for path in sorted((out/'vis-final').glob('vis_*.json')):
        d=content(path)
        for state, ids in [('canta',('P35-009','P35-010')),('ors',('P35-019','P35-020'))]:
            s=d['screens'][state]
            neg=s.get('negativeControl')
            negpass=neg and neg['inside']['browserHit'] and neg['inside']['padHit'] and not neg['border']['browserHit'] and not neg['border']['padHit'] and neg['border']['borderHit']
            bag=s if state=='canta' else None
            writer.writerow([ids[d['race']=='ocak'],d['race'],f"{d['W']}x{d['H']}",d['lang'],state,
                len(s['smallTargets']),len(s['clippedTargets']),'; '.join(sorted({x['value'] for x in s['textClipped']})),
                '; '.join(s['leak']),len(d['screens']['bound']['actions']) if bag else '',
                sum(a['action'] in ('bagGo','bagOne') for a in bag['actions']) if bag else '',
                d['screens']['cantaScroll']['sh'] if bag else '',d['screens']['cantaScroll']['ch'] if bag else '',
                'PASS' if negpass else 'FAIL' if neg else '',f'dom/{path.name}'])

rows=[]
for root in (out/'live',out/'delta'):
    for path in sorted(root.glob('*/measurement.json')):
        d=content(path)
        checks={c['name']:c for c in d['checks']}
        terminal=checks.get('terminal-stage-and-reward')
        if not terminal or not terminal['ok']: continue
        a=terminal['actual']
        buttons=d['dom'].get('result-actions',[[]])[0]
        rows.append(dict(context=path.parent.name,pass_=terminal['ok'],lastStage=a['lastStage'],battle=a['battle'],
            deltaGold=a['after']['gold']-a['before']['gold'],deltaXP=a['after']['xp']-a['before']['xp'],
            deltaLevel=a['after']['level']-a['before']['level'],gainedItems=a['earned'],
            progressSamples=len(d.get('battleProgress',[])),
            breakdown=d.get('dom',{}).get('breakdown',[[{}]])[0][0].get('text',''),
            failedChecks=[c['name'] for c in d['checks'] if not c['ok']],
            buttons=[dict(text=b['text'],w=b['rect']['width'],h=b['rect']['height'],onScreen=target_rect(b),hit=b['hit']) for b in buttons],
            raw=f'{root.name}/{path.parent.name}/measurement.json'))
(out/'terminal-summary.json').write_text(json.dumps(rows,indent=2,ensure_ascii=False)+'\n')
