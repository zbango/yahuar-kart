"""Original seeded landscape, road surface and cutout vegetation for Yahuar Kart II."""
import numpy as np, math, random
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter, map_coordinates
from pathlib import Path
Path('art').mkdir(exist_ok=True)
np.random.seed(77)
random.seed(77)
def noise(h,w,rows,cols):
    lattice=np.random.randn(rows,cols).astype('f')
    return map_coordinates(lattice,np.mgrid[0:rows:complex(h),0:cols:complex(w)].astype('f'),order=1,mode='grid-wrap')
def save(x,name):
    Image.fromarray(np.clip(x,0,255).astype('uint8')).save('art/'+name+'.jpg',quality=93)
def skyline():
    w,h=4096,832
    pic=np.zeros((h,w,4),dtype=np.uint8)
    angle=np.linspace(0,math.tau,w,dtype='f')
    for j in range(4):
        a=angle*2+j
        heights=([.29,.21,.135,.072][j]+.052*np.sin(a*2)+.037*np.cos(3*a+1)+.03*np.sin(5*a))
        heights+=.24*np.exp(-((angle-(.79+j*.23))/.16)**2) if j==0 else 0
        heights=np.maximum(.028,heights)
        H=390
        z=np.linspace(1,0,H,dtype='f')[:,None]
        terrain=heights*(1-z**1.5)
        for k in range(8):
            n=noise(H,w,3*2**k,26*2**k)
            terrain+=.047*(.53**k)*(1-np.abs(n))*np.sin(z*2.8+.17)
        terrain+=.012*np.sin(37*angle+4*z)
        dz,dx=np.gradient(terrain)
        face=np.clip((dx*600*np.sin(angle-.37)-dz*610*.55+.35)/(1+abs(dx)*450+abs(dz)*300),-.5,1)
        fleck=noise(H,w,54,880)*4+np.random.randn(H,w)*2
        color=np.array([[148,136,145],[120,112,119],[87,90,92],[62,72,67]])[j]
        rgb=color+face[:,:,None]*[63,49,21]+fleck[:,:,None]
        rgb+=z[:,:,None]*[38,32,26]
        last=np.full(w,h)
        for t in range(H):
            line=np.clip(h-1-(terrain[t]*1250).astype(int),0,h-1)
            for l in range(15):
                take=(last>line+l)
                if not take.any():break
                pic[line[take]+l,take,:3]=np.clip(rgb[t,take],0,255)
                pic[line[take]+l,take,3]=255
            last=np.minimum(line,last)
    pic[-6:,:,:]=[100,103,98,255]
    Image.fromarray(pic).resize((3072,624),Image.Resampling.LANCZOS).save('art/ridge.png')
def road():
    h,w=2048,1024
    y,x=np.mgrid[0:h,0:w]
    r=np.random.randn(h,w)
    b=100+17*r+14*noise(h,w,570,300)+8*noise(h,w,90,50)+8*noise(h,w,17,7)
    for i in [218,336,680,781]:
        b-=np.exp(-((x-i-11*np.sin(y*.003))/44)**2)*random.uniform(14,28)
    b+=np.clip((abs(x-512)-415)*.28,0,22)
    patch=noise(h,w,13,7)+noise(h,w,56,28)*.36+noise(h,w,220,110)*.12
    im=Image.fromarray(np.stack([np.clip(b,0,255),np.clip(127+patch*62,0,255),np.clip(124+17*r,0,255)],axis=-1).astype('uint8'))
    d=ImageDraw.Draw(im)
    for i in range(32):
        px=random.randrange(w);py=random.randrange(h)
        for j in range(random.randint(3,27)):
            tx=px+random.randint(-8,13);ty=py+random.randint(-2,21)
            d.line((px,py,tx,ty),(47,68,130),random.choice([1,2]));px,py=tx,ty
    im.save('art/road.jpg',quality=94,subsampling=0)
    save(125+sum(37*(.64**i)*noise(512,1024,5*2**i,6*2**i) for i in range(7)),'grain')
def tree(index):
    im=Image.new('RGBA',(1024,1536));d=ImageDraw.Draw(im)
    def shoot(x,y,a,length,w,n):
        for t in range(4):
            a+=random.uniform(-.17,.17)
            X=x+math.sin(a)*length/4;Y=y-math.cos(a)*length/4
            d.line((x,y,X,Y),(54,42,35),max(1,int(w)))
            if w>3:d.line((x+w*.34,y,X+w*.34,Y),(133,113,79),int(w*.22))
            x,y=X,Y
        if n:
            for off in [-.83,.01,.83]:
                shoot(x,y,a*.7+off*random.uniform(.53,1.35),length*random.uniform(.54,.82),w*.58,n-1)
        else:
            for _ in range(114):
                cx=random.gauss(x,30);cy=random.gauss(y,26)
                l=random.uniform(.48,1.48)
                c=(int(l*86),int(l*96),int(l*48))
                d.ellipse((cx,cy,cx+random.randrange(4,14),cy+random.randrange(6,23)),c)
    shoot(512,1540,0,400,48,5)
    im.resize((512,768),Image.Resampling.LANCZOS).save(f'art/tree{index}.png')
def grass():
    im=Image.new('RGBA',(512,256));d=ImageDraw.Draw(im)
    for i in range(480):
        x=random.uniform(25,490);y=random.uniform(10,198)
        f=random.uniform(.48,1.32)
        d.polygon([(x-4,257),(x+random.uniform(-65,65),y),(x+4,257)],fill=(int(160*f),int(149*f),int(73*f)))
    im.resize((256,128)).save('art/grass.png')
skyline();road();tree(0);tree(1);grass()
