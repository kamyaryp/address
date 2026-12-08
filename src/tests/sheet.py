import json,sys
from PIL import Image,ImageDraw
name=sys.argv[1]; cols=int(sys.argv[2]) if len(sys.argv)>2 else 9
S=json.load(open(f'film/{name}.json'))
S=[x[:2] for x in S]; ims=[Image.open(f) for f,_ in S]; w,h=ims[0].size; sc=.32 if w>800 else .5
tw,th=int(w*sc),int(h*sc); rows=(len(ims)+cols-1)//cols
out=Image.new('RGB',(cols*tw,rows*(th+18)),'white'); d=ImageDraw.Draw(out)
for i,(im,(f,t)) in enumerate(zip(ims,S)):
    x,y=(i%cols)*tw,(i//cols)*(th+18); out.paste(im.convert('RGB').resize((tw,th)),(x,y+18)); d.text((x+4,y+3),f'{i}: {t:.0f}ms',fill='black')
out.save(f'film/{name}_sheet.png'); print(out.size)
