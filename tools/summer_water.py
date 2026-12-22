"""Cuts the water out of the summer cover photo so the cover can make it fall (app/behaviour/motion.js, "water").

    python3 tools/summer_water.py     # about half a minute; needs opencv-contrib-python-headless and Pillow

Writes public/photos/summer/1-hydrangea-basin-water.webp: one small sheet holding the strip behind the water
with the frozen water painted out, the same for the pool, and each drop cut out of the photo. The photo itself
is not touched. Prints where each piece sits: copy that into WATER in motion.js if it changes.
"""
import json, os
import cv2, numpy as np
from PIL import Image
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PHOTO=ROOT+'/public/photos/summer/1-hydrangea-basin.jpg'
OUT=PHOTO.replace('.jpg','-water.webp')
im=cv2.imread(PHOTO)
X0,Y0,X1,Y1=640,600,900,1330
c=im[Y0:Y1,X0:X1].copy(); m=np.zeros(c.shape[:2],np.uint8)
def e(x,y,rx,ry): cv2.ellipse(m,(int(x-X0),int(y-Y0)),(rx,ry),0,0,360,255,-1)
def z1(pts): cv2.fillPoly(m,[np.array([[x/4+690-X0,y/4+620-Y0] for x,y in pts],np.int32)],255)
z1([(258,205),(345,205),(345,330),(372,370),(362,470),(338,530),(362,590),(345,680),(345,850),(345,980),(290,1005),(240,960),(248,860),(262,700),(232,630),(256,540),(258,500),(236,400),(240,340),(262,320)])
e(763.5,878,7,8)
D=[(765,929,20,22),(765,950,9,12),(764,1004,18,20),(763,1044,15,10),(765,1074,11,13),(752,1067,9,8),(763,1112,17,19),(773,1130,11,11),(766,1136,12,7),(768,1158,17,20),(762,1246,18,22),(756,1271,8,7)]
for x,y,rx,ry in D: e(x,y,rx,ry)

clean=np.zeros_like(c)
cache=os.environ.get('CLEAN')          # a saved copy of the painted-out part, to skip the slow step
if cache and os.path.exists(cache): clean=cv2.imread(cache)
else:
    cv2.xphoto.inpaint(c,255-m,clean,cv2.xphoto.INPAINT_FSR_BEST)
    if cache: cv2.imwrite(cache,clean)
clean[m==0]=c[m==0]
# a little grain, like the rest of the photo
g=cv2.GaussianBlur(np.random.default_rng(1).normal(0,5,c.shape[:2]).astype(np.float32),(0,0),0.7)
clean=np.where(m[...,None]>0,np.clip(clean+g[...,None],0,255),clean).astype(np.uint8)

diff=np.abs(cv2.GaussianBlur(c,(0,0),.7).astype(int)-cv2.GaussianBlur(clean,(0,0),.7).astype(int)).max(2)
glass=((diff>13)&(m>0)).astype(np.uint8)*255
glass=cv2.morphologyEx(glass,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
glass=cv2.morphologyEx(glass,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3)))
def cut(img,alpha,x0,y0,x1,y1):
    s=np.s_[y0-Y0:y1-Y0,x0-X0:x1-X0]
    return Image.fromarray(np.dstack([cv2.cvtColor(img[s],cv2.COLOR_BGR2RGB),alpha[s]]))
def piece(x0,y0,x1,y1,soft=0,oval=False):
    a=np.zeros_like(glass); a[y0-Y0:y1-Y0,x0-X0:x1-X0]=255
    if oval: a[:]=0; cv2.ellipse(a,(int((x0+x1)/2-X0),int((y0+y1)/2-Y0)),(int((x1-x0)/2),int((y1-y0)/2)),0,0,360,255,-1)
    else: a=cv2.bitwise_and(a,glass)
    n,l,st,_=cv2.connectedComponentsWithStats(a)
    if n>1: a=np.where(l==1+st[1:,4].argmax(),255,0).astype(np.uint8)
    k,_=cv2.findContours(a,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); cv2.drawContours(a,k,-1,255,-1)
    a=cv2.GaussianBlur(a,(0,0),.9).astype(float)
    if soft:
        y=np.arange(a.shape[0])+Y0; a*=np.clip(np.minimum((y-y0+1)/soft,(y1-y)/soft),0,1)[:,None]
    return cut(c,a.astype(np.uint8),x0-2,y0-2,x1+2,y1+2)
strip=cv2.GaussianBlur(cv2.dilate(m,np.ones((5,5),np.uint8)),(0,0),1.6)
full=np.full_like(m,255)
tiles={'strip':(cut(clean,strip,735,664,797,1290),(735,664)),'pool':(cut(clean,full,640,1150,880,1320),(640,1150)),
 'a':(piece(750,672,782,712,7),0),'b':(piece(748,702,784,758,8),0),'c':(piece(748,748,782,794,7),0),'d':(piece(750,788,778,866,9),0),
 'e':(piece(752,914,780,946,oval=True),0),'f':(piece(751,990,778,1019,oval=True),0),'g':(piece(751,1100,777,1126,oval=True),0),
 'h':(piece(757,1143,781,1174,oval=True),0),'i':(piece(767,1124,780,1137,oval=True),0),'j':(piece(765,1064,775,1082,oval=True),0)}
W=320; sheet=Image.new('RGBA',(W,630)); where={}; x,y,row=64,176,0
for k,(t,at) in tiles.items():
    if k=='strip': q=(0,0)
    elif k=='pool': q=(70,0)
    else:
        if x+t.width>W: x=64; y+=row+4; row=0
        q=(x+4,y); x+=t.width+8; row=max(row,t.height)
    sheet.paste(t,q); where[k]=[*q,*t.size,*(at or [])]
sheet=sheet.crop((0,0,W,630))
sheet.save(OUT,quality=86,alpha_quality=95,method=6,exact=False)
print(json.dumps(where),os.path.getsize(OUT))
if os.environ.get('LOOK'):
    b=Image.new('RGBA',sheet.size,(150,90,110,255)); b.alpha_composite(sheet); b.convert('RGB').resize((960,1890)).save(os.environ['LOOK'])
