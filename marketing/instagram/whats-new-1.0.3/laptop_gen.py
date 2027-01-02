# Flat laptop illustration (front view, deck in slight perspective), proportions from the user's reference.
W=1000
L,R=150,850; lw=R-L; lidH=round(lw*0.70)
night='#1F1A33'; lilac='#C9B8F7'; purple='#A48CF4'; cream='#FFFDF8'; dark='#8E78E6'
sx,sy=L+22,28; sw=lw-44; sh=lidH-28-24; bar=30
dT=lidH; dB=dT+round(lidH*0.38); fe=30
def lerp(a,b,t): return a+(b-a)*t
def dl(y): return lerp(L-8,34,(y-dT)/(dB-dT))
def dr(y): return W-dl(y)
o=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {dB+fe+2}" width="{W}" height="{dB+fe+2}">',
   f'<defs><clipPath id="sc"><rect x="{sx}" y="{sy+bar}" width="{sw}" height="{sh-bar}"/></clipPath></defs>']
o.append(f'<rect x="{dl(dB)}" y="{dB-16}" width="{dr(dB)-dl(dB)}" height="{fe+16}" rx="{fe/2+6}" fill="{dark}"/>')
o.append(f'<path d="M{dl(dT)} {dT} L{dr(dT)} {dT} L{dr(dB)} {dB} L{dl(dB)} {dB} Z" fill="{lilac}" stroke="{lilac}" stroke-width="14" stroke-linejoin="round"/>')
ky0=dT+14; ky1=ky0+round((dB-dT)*0.50); rows=5; gy=5; gx=6
def kl(y): return lerp(L+30,L-6,(y-ky0)/(ky1-ky0))
def kr(y): return W-kl(y)
def quad(a,b,y0,y1):
    p=[(lerp(kl(y0),kr(y0),a)+gx/2,y0),(lerp(kl(y0),kr(y0),b)-gx/2,y0),(lerp(kl(y1),kr(y1),b)-gx/2,y1),(lerp(kl(y1),kr(y1),a)+gx/2,y1)]
    return '<path d="M'+' L'.join(f'{x:.1f} {y:.1f}' for x,y in p)+f' Z" fill="{night}" stroke="{night}" stroke-width="2" stroke-linejoin="round"/>'
layouts=[[1]*15,[1.5]+[1]*13+[1.5],[1.8]+[1]*12+[2.2],[2.4]+[1]*11+[2.6],None]
for r in range(rows):
    y0=lerp(ky0,ky1,r/rows); y1=lerp(ky0,ky1,(r+1)/rows)-gy
    ws=layouts[r]
    if ws is None:
        ws=[1,1,1,1.3,6.2,1.3,1,1,1,1]; tot=sum(ws); acc=0
        for i,w in enumerate(ws):
            a,b=acc/tot,(acc+w)/tot; acc+=w
            ym=(y0+y1)/2
            if i==8: o.append(quad(a,b,y0,ym-1.5)); o.append(quad(a,b,ym+1.5,y1))
            elif i in (7,9): o.append(quad(a,b,ym+1.5,y1))
            else: o.append(quad(a,b,y0,y1))
        continue
    tot=sum(ws); acc=0
    for w in ws:
        a,b=acc/tot,(acc+w)/tot; acc+=w; o.append(quad(a,b,y0,y1))
t0,t1=ky1+8,dB-10; tw0,tw1=lw*0.50/2,lw*0.53/2
o.append(f'<path d="M{W/2-tw0} {t0} L{W/2+tw0} {t0} L{W/2+tw1} {t1} L{W/2-tw1} {t1} Z" fill="{cream}" stroke="{cream}" stroke-width="10" stroke-linejoin="round"/>')
o.append(f'<rect x="{L}" y="0" width="{lw}" height="{lidH+4}" rx="22" fill="{night}"/>')
o.append(f'<rect x="{sx}" y="{sy}" width="{sw}" height="{sh}" rx="12" fill="{purple}"/>')
o.append(f'<path d="M{sx} {sy+12} Q{sx} {sy} {sx+12} {sy} L{sx+sw-12} {sy} Q{sx+sw} {sy} {sx+sw} {sy+12} L{sx+sw} {sy+bar} L{sx} {sy+bar} Z" fill="{lilac}"/>')
o.append(f'<rect x="{W/2-110}" y="{sy+7}" width="220" height="{bar-14}" rx="{(bar-14)/2}" fill="{cream}"/><text x="{W/2}" y="{sy+bar/2+4.5}" text-anchor="middle" font-family="P5" font-size="12" fill="#3b3346">daddolo.com</text>')
for i,c in enumerate(['#F2765C','#FFC27A','#D8F26E']): o.append(f'<circle cx="{sx+18+i*16}" cy="{sy+bar/2}" r="4.5" fill="{c}"/>')
o.append(f'<image href="raw/web_desktop.png" x="{sx}" y="{sy+bar}" width="{sw}" height="{sh-bar}" preserveAspectRatio="xMidYMin slice" clip-path="url(#sc)"/>')
cx=W/2
o.append(f'<circle cx="{cx-14}" cy="14" r="3" fill="{purple}"/><circle cx="{cx}" cy="14" r="5" fill="{purple}"/><circle cx="{cx+14}" cy="14" r="3" fill="{purple}"/>')
o.append('</svg>')
p='make-carousel.js'; s=open(p).read()
a=s.index('<div class="flatlap fit"'); a=s.index('<svg',a); b=s.index('</svg>',a)+6
open(p,'w').write(s[:a]+''.join(o)+s[b:])
