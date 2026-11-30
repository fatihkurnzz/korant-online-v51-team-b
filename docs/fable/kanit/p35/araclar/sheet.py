import sys,glob,os
from PIL import Image,ImageDraw
files=sorted(glob.glob(sys.argv[1]))
out=sys.argv[2]; per=int(sys.argv[3]) if len(sys.argv)>3 else 12
W,H=640,360;cols=3
for s in range(0,len(files),per):
    ch=files[s:s+per]; rows=(len(ch)+cols-1)//cols
    im=Image.new('RGB',(W*cols,(H+22)*rows),'white');d=ImageDraw.Draw(im)
    for i,f in enumerate(ch):
        t=Image.open(f).convert('RGB').resize((W,H));x=(i%cols)*W;y=(i//cols)*(H+22)
        im.paste(t,(x,y+22));d.text((x+4,y+4),os.path.basename(f),fill='black')
    im.save(f'{out}_{s//per}.jpg',quality=80)
