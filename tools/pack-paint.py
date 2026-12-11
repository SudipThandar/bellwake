"""Build browser atlases and hit-anchor metadata from the concept cutouts."""
from PIL import Image
from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]
src=root/'raw-art';dst=root/'dist/paint'
meta={}
for key in ('courier','menagerie','dragon','ledge','early','late','run','wardens'):
    im=Image.open(src/(key+'.png')).convert('RGBA')
    w,h=im.size
    quads=[(0,0,w//2,h//2),(w//2,0,w,h//2),(0,h//2,w//2,h),(w//2,h//2,w,h)]
    if key=='courier':
        quads[2]=(0,h//2,int(w*.43),h);quads[3]=(int(w*.43),h//2,w,h)
        rects=quads
    elif key=='menagerie':
        edges=[0,int(w*.33),int(w*.69),w];rects=[(edges[i],0,edges[i+1],h) for i in range(3)]
    elif key=='run':
        edges=[0]+[round(w*i/2172) for i in (374,729,1080,1450,1820)]+[w];rects=[(edges[i],0,edges[i+1],h) for i in range(6)]
    elif key=='wardens':rects=[(0,0,w//2,h),(w//2,0,w,h)]
    elif key=='ledge':rects=quads
    elif key=='dragon':rects=[(0,0,w,h)]
    else:rects=[]
    boxes=[]
    for x,y,x2,y2 in rects:
        a=im.getchannel('A').crop((x,y,x2,y2))
        b=a.point(lambda v:255 if v>56 else 0).getbbox()
        if not b:raise RuntimeError((key,'empty frame',x,y))
        a,b0,c,d=b;boxes.append([x+a,y+b0,c-a,d-b0])
    if rects:
        if im.getchannel('A').getextrema()[0]>10:raise RuntimeError((key,'not transparent'))
        # High-quality WebP retains real alpha; all individual frames are sampled by the browser.
        im.save(dst/(key+'.webp'),quality=89,method=6)
        meta[key]=boxes
    else:
        im.convert('RGB').save(dst/(key+'.webp'),quality=88,method=6)
    print(key,(w,h),boxes)
(dst/'atlases.js').write_text("'use strict';\nconst PAINT_RECTS="+json.dumps(meta,separators=(',',':'))+";\n")
