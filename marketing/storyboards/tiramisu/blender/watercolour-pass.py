# Watercolour post pass: wobbly edges, pigment pooling at edges, paper grain, pastel waves.
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
rng=np.random.default_rng(7)
def noise(h,w,scale,seed):
    r=np.random.default_rng(seed); n=r.random((h//scale+2,w//scale+2))
    return nd.zoom(n,scale,order=3)[:h,:w]
PAPER='/tmp/claude-0/s/253648078578/scratchpad/dl/paper/Paper001/Paper001_2K-JPG_Color.jpg'
def paper(h,w):
    # real watercolour paper scan (ambientCG Paper001, CC0), high-passed so only the tooth remains
    g=np.asarray(Image.open(PAPER).convert('L').resize((max(w,h)*2//2,)*2,Image.LANCZOS)).astype(float)[:h,:w]
    g=g-nd.gaussian_filter(g,20); g=g/ (g.std()+1e-6)
    f=noise(h,w,24,3); return g*.11+(f-f.mean())*.25
_cache={}
def statics(h,w):
    if (h,w) in _cache: return _cache[(h,w)]
    dx=(noise(h,w,40,11)-.5)*7+(noise(h,w,9,12)-.5)*2.5
    dy=(noise(h,w,40,13)-.5)*7+(noise(h,w,9,14)-.5)*2.5
    P=paper(h,w); blot=noise(h,w,90,15)
    # waves: three soft bands near the bottom (pink, orange, lilac) with a white line
    yy,xx=np.mgrid[0:h,0:w]; W=np.zeros((h,w,3)); A=np.zeros((h,w))
    cols=[(246,178,239),(255,194,122),(201,184,247)]
    for i,(c,base,amp,ph) in enumerate(zip(cols,[.835,.87,.905],[.016,.014,.012],[0,1.7,3.1])):
        edge=h*(base+amp*np.sin(xx/w*2*np.pi*1.3+ph)+.008*np.sin(xx/w*2*np.pi*3.7+ph*2))
        edge=edge+(noise(h,w,60,20+i)-.5)*10+(noise(h,w,8,40+i)-.5)*1.5
        m=np.clip((yy-edge)/2.5,0,1)*(.72+.28*noise(h,w,45,30+i))
        W=W*(1-m[...,None])+np.array(c)[None,None]*m[...,None]; A=np.maximum(A,m)
        line=np.exp(-((yy-edge-h*.012)/1.4)**2)*(.55)*(i==2)
        W=W*(1-line[...,None])+255*line[...,None]
    _cache[(h,w)]=(dx,dy,P,blot,W,A); return _cache[(h,w)]
def wc(src,dst):
    im=np.asarray(Image.open(src).convert('RGB')).astype(float); h,w,_=im.shape
    dx,dy,P,blot,W,A=statics(h,w)
    yy,xx=np.mgrid[0:h,0:w]
    out=np.stack([nd.map_coordinates(im[...,c],[yy+dy,xx+dx],order=1,mode='nearest') for c in range(3)],-1)
    bg=np.array([250,245,241.])
    # colour bleed: mix a blurred copy into the painted areas
    bl=np.asarray(Image.fromarray(out.astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.2))).astype(float)
    out=out*.62+bl*.38
    # pigment pooling: darken just inside edges of painted shapes
    paint=np.clip(np.abs(out-bg).sum(-1)/60,0,1)
    edge=np.clip(paint-nd.uniform_filter(paint,7),0,1)
    out=out*(1-edge[...,None]*.35)
    # uneven wash inside shapes
    out=out*(1+(blot[...,None]-.5)*.10*paint[...,None])
    # waves behind everything near the bottom (only where the render is background)
    Aw=A*(1-paint)
    out=out*(1-Aw[...,None])+W*Aw[...,None]
    # paper grain, stronger where there is pigment
    out=out+P[...,None]*(5+20*paint[...,None])+P[...,None]*12*Aw[...,None]
    Image.fromarray(np.clip(out,0,255).astype(np.uint8)).save(dst)
if __name__=='__main__':
    wc(sys.argv[1],sys.argv[2])
