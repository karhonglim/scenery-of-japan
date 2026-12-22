"""Paints the frozen water out of part of the summer cover photo, so the cover can draw water that moves
(app/behaviour/water.js) with the flowers seen through it.

    python3 tools/summer_water.py     # about half a minute; needs opencv-contrib-python-headless and Pillow

Writes public/photos/summer/1-hydrangea-basin-water.webp. The photo itself is not touched. The part it covers is
X0, Y0, X1, Y1 below, which must match BOX in water.js; the column beside it holds the water's own light.
"""
import os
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

# what light really does inside this water, taken from the photo: the stream pulled straight (32 x 192)
# and four drops as discs (32 x 32 each), in a column to the right of the picture
sheet=np.full((Y1-Y0,X1-X0+40,3),150,np.uint8); sheet[:,:X1-X0]=clean
rows=np.array([(676,765,8),(696,765,8.5),(704,765.5,10),(716,765.5,12.5),(728,766,11),(738,765,10),(752,764.5,8.5),(762,766,9),(774,765,11),(786,764.5,11),(796,765,8),(815,764.5,8.5),(840,764,8.5),(858,763,9),(866,763,8.5)],float)
yy=np.linspace(676,866,192); mid=np.interp(yy,rows[:,0],rows[:,1]); half=np.interp(yy,rows[:,0],rows[:,2])*.9
u=np.linspace(-1,1,32)
def pick(mx,my): return cv2.remap(c,(mx-X0).astype(np.float32),(my-Y0).astype(np.float32),cv2.INTER_CUBIC)
sheet[4:196,X1-X0+4:X1-X0+36]=pick(mid[:,None]+half[:,None]*u,np.repeat(yy[:,None],32,1))
for i,(x,y,rx,ry) in enumerate([(765.5,928,12.5,14),(764,1004,12.5,13.5),(763.5,1112.5,11.5,12),(768.5,1158,11.5,14)]):
    sheet[204+36*i:236+36*i,X1-X0+4:X1-X0+36]=pick(np.repeat(x+rx*.94*u[None],32,0),np.repeat(y+ry*.94*u[:,None],32,1))
Image.fromarray(cv2.cvtColor(sheet,cv2.COLOR_BGR2RGB)).save(OUT,quality=88,method=6)
print(OUT,os.path.getsize(OUT))
