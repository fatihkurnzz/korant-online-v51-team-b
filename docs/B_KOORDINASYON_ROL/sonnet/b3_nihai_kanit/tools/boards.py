from pathlib import Path
import json
from PIL import Image,ImageDraw,ImageFont
base=Path('/workspace/korant-b3-denetim/docs/B_KOORDINASYON_ROL/sonnet/b3_devir_kanit')
new=Path('/tmp/b3out')
raw=Path('/tmp/b3raw')
boards=new/'boards'
boards.mkdir(exist_ok=True)
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',18)
rows=[]
for screen,descs,mode in [('009',('Bagimsiz_Canta','sancak','Elentha'),'canta'),
                          ('010',('Bagimsiz_Canta','ocak','Kragmir'),'canta'),
                          ('019',('Buyuk_Ors','sancak','Elentha'),'ors'),
                          ('020',('Buyuk_Ors','ocak','Kragmir'),'ors'),
                          ('089',('Savas_Sonucu_Zafer','sancak','Elentha'),'result'),
                          ('090',('Savas_Sonucu_Zafer','ocak','Kragmir'),'result')]:
    title,race,faction=descs
    src=base/'referans_p35_orijinal'/f'{title}_{faction}.jpg'
    for state in (['win','loss'] if mode=='result' else [mode]+(['notice'] if mode=='canta' else [])):
        canvas=Image.new('RGB',(1440,1080),'#17181d')
        draw=ImageDraw.Draw(canvas)
        draw.text((16,10),f'P35-{screen} | {faction} | {state.upper()}',fill='white',font=font)
        ref=Image.open(src);ref.thumbnail((690,391))
        canvas.paste(ref,(375,40));draw.text((375,40+ref.height+6),'P35 1536 × 864 özgün JPG • zafer referansı' if mode=='result' else 'P35 1536 × 864 özgün JPG',fill='white',font=font)
        for index,(size,lang) in enumerate((s,l) for l in ['tr','en'] for s in ['880x406','667x375','412x915']):
            x=16+(index%3)*480;y=462+(index//3)*300
            cid=f'{state}-{race}-{size}-{lang}'
            path=None; origin=''
            if mode=='result' or state=='notice':
                file='notice-live.png' if state=='notice' else 'result.png'
                roots=[(new/'live','Sonnet / güncel'),(new/'delta','Sonnet / güncel'),
                       (raw,'Neon / 3092e1c'),(raw/'codex','Codex / a739719')]
                for root,label in roots:
                    if (root/cid/file).is_file():
                        path=root/cid/file; origin=label; break
            else:
                if state=='canta':
                    path=base/'vis_probu'/f'{state}_{race}_{size}_{lang}.png';origin='Sonnet / devir'
                else:
                    path=new/'vis-final'/f'{state}_{race}_{size}_{lang}.png';origin='Sonnet / güncel'
                if not path.is_file(): path=None
            row={'id':'P35-'+screen,'state':state,'size':size,'language':lang,'origin':origin,'path':str(path) if path else None}
            rows.append(row)
            draw.text((x,y),f'{size} {lang.upper()} | {origin or "Kanıt eksik"}',fill='white',font=font)
            if not path: continue
            im=Image.open(path).convert('RGB')
            if im.height>im.width: im=im.rotate(90,expand=True)
            im.thumbnail((450,258))
            canvas.paste(im,(x,y+28))
        canvas.save(boards/f'P35-{screen}_{state}.jpg',quality=92)
(new/'visual-evidence-index.json').write_text(json.dumps(rows,indent=2,ensure_ascii=False)+'\n')
