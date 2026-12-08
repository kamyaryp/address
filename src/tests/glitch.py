# flags single-frame flashes: a frame that differs a lot from BOTH neighbours while the neighbours are similar
import json,sys
from PIL import Image, ImageChops, ImageStat
for name in sys.argv[1:]:
    S=json.load(open(f'film/{name}.json'))
    ims=[Image.open(x[0]).convert('L').resize((130,221)) for x in S]
    d=lambda a,b: ImageStat.Stat(ImageChops.difference(a,b)).mean[0]
    bad=[]
    for i in range(1,len(ims)-1):
        a,b,n=d(ims[i-1],ims[i]),d(ims[i],ims[i+1]),d(ims[i-1],ims[i+1])
        if min(a,b)>4 and n<min(a,b)*.5: bad.append((i,round(S[i][1]),round(a,1),round(b,1),round(n,1)))
    print(name,'flashes:',bad)
