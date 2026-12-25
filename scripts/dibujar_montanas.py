#!/usr/bin/env python3
"""Dibuja un paisaje para los fondos con imagen: montañas nevadas al anochecer y un bosque de pinos (Franco 2026-12-24).
Todavía no está en la app: queda listo para cuando se agreguen fondos con imagen (ver Pendientes en BITACORA.md y dibujar_fondos.py, que dibuja los que ya se usan).

Todo sale de este cálculo, sin fotos de nadie: no hay derechos ni licencias que cuidar.
Uso: python3 scripts/dibujar_fondo.py [semilla=5] [lugar=1500]   (necesita numpy y Pillow; tarda unos 10 s)
Deja app/fondos/montanas.webp. Si lo cambias, mide el contraste: hay títulos escritos directo sobre el paisaje.
"""
import os, sys
import numpy as np
from PIL import Image, ImageEnhance
SALIDA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'app', 'fondos', 'montanas.webp')
rng=np.random.default_rng(int(sys.argv[1]) if len(sys.argv)>1 else 5)
W,H=1080,2340
def ruido(n,p):  # Perlin que se repite, n×n con p celdas
    a=rng.uniform(0,2*np.pi,(p,p));gx,gy=np.cos(a),np.sin(a);t=np.arange(n)*p/n;i=t.astype(int);f=t-i;s=f*f*f*(f*(f*6-15)+10);j=(i+1)%p
    def d(iy,ix,fy,fx): return gx[np.ix_(iy,ix)]*fx[None,:]+gy[np.ix_(iy,ix)]*fy[:,None]
    a0=d(i,i,f,f);a1=d(i,j,f,f-1);b0=d(j,i,f-1,f);b1=d(j,j,f-1,f-1)
    x0=a0+(a1-a0)*s[None,:];x1=b0+(b1-b0)*s[None,:];return (x0+(x1-x0)*s[:,None])*1.5
N=2048;h=np.zeros((N,N));w=np.ones((N,N));amp=1.
for p in (4,8,16,32,64,128,256,512):
    r=np.clip(1-np.abs(ruido(N,p)),0,1)**2.2*w;h+=r*amp;w=np.clip(r*1.5,0,1);amp*=.47
h=(h-h.min())/(h.max()-h.min());h=.78*h**1.22+.05*h
h=(h-h.min())/(h.max()-h.min())
fino=sum(ruido(N,p)*a for p,a in ((256,.5),(512,.32)))
gy,gx=np.gradient(h*300+fino*.55);nz=1/np.sqrt(gx*gx+gy*gy+1);nx,ny=-gx*nz,-gy*nz
def bil(m,x,y):
    x=x%N;y=y%N;i=x.astype(int);j=y.astype(int);u=x-i;v=y-j;i1=(i+1)%N;j1=(j+1)%N
    return (m[j,i]*(1-u)+m[j,i1]*u)*(1-v)+(m[j1,i]*(1-u)+m[j1,i1]*u)*v
# cámara que mira hacia adelante; por columna, la primera montaña que tapa cada fila
hor=H*.40;foc=W*1.15;pasos=1500;z=60*np.exp(np.linspace(0,np.log(1500/60),pasos));cx,cy=float(sys.argv[2]) if len(sys.argv)>2 else 1500.,300.
col=(np.arange(W)-W/2)/foc;X=cx+z[:,None]*col[None,:];Y=np.broadcast_to(cy+z[:,None],X.shape)
sub=np.clip((z-120)/420,0,1)[:,None]
alt=bil(h,X,Y)*300*(.26+.74*sub);fila=hor-(alt-118)*foc/z[:,None]
M=np.minimum.accumulate(fila,0);filas=np.arange(H);k=np.full((H,W),pasos)
for c in range(W): k[:,c]=np.searchsorted(-M[:,c],-filas,side='left')
cielo=k>=pasos;kk=np.minimum(k,pasos-1);cc=np.broadcast_to(np.arange(W),(H,W))
A,Bx,By,Bz=[bil(m,X,Y) for m in (h,nx,ny,nz)]
A,Bx,By,Bz=[m[kk,cc] for m in (A,Bx,By,Bz)];Z=z[kk]
sol=np.array([-.78,-.10,.42]);sol/=np.linalg.norm(sol);luz=np.clip(Bx*sol[0]+By*sol[1]+Bz*sol[2],0,1)
nieve=np.clip((A-.16)*4,0,1)*np.clip((Bz-.36)*2.6,0,1)
C=lambda s:np.array([int(s[i:i+2],16)/255 for i in (0,2,4)])
roca=C('28333f')[None,None]*(.45+.55*luz[...,None])+C('b98a5e')[None,None]*.24*luz[...,None]**1.4
nev=C('5f7a99')[None,None]*(.42+.30*Bz[...,None])+C('ffd9ae')[None,None]*.60*luz[...,None]**1.2
t=roca*(1-nieve[...,None])+nev*nieve[...,None]
# cielo: azul profundo arriba, tibio cerca del horizonte, nubes finas
y=(filas/hor).clip(0,1.25)[:,None,None];ci=C('14243a')*(1-y)+C('41607f')*y;tib=np.exp(-((y-1.0)/.30)**2);ci=ci*(1-.62*tib)+C('d99a63')*.62*tib;ci=np.broadcast_to(ci,(H,W,3)).copy()
nb=sum(ruido(N,p)*a for p,a in ((3,.55),(6,.3),(12,.17),(24,.1),(48,.06),(96,.03)))
nb=bil(nb,cc*.55+90,filas[:,None]*1.9+cc*.12);nub=np.clip((nb-.02)*2.6,0,1)*np.clip(1.25-np.abs(y[...,0]-.55)*1.5,0,1)
ci=ci*(1-.55*nub[...,None])+(C('8fa3ba')*(1-tib)+C('ffc48e')*tib)*.55*nub[...,None]
bruma=1-np.exp(-(np.maximum(Z-130,0)/620)**1.2);bc=C('5b7391')*(1-.30*tib)+C('d8a070')*.30*tib
t=t*(1-bruma[...,None])+bc*bruma[...,None]
img=np.where(cielo[...,None],ci,t)
# bosque: hileras de pinos, más oscuras y más grandes hacia adelante
def pinos(img,base,alto,sep,color):
    x=-20.
    base0=base
    while x<W+20:
        b=base0+np.sin(x*.006+base0)*28+rng.normal(0,8);a=alto*rng.uniform(.62,1.18);hw=a*rng.uniform(.15,.21);y0=int(b-a);n=int(H-y0)
        ys=np.arange(max(y0,0),H);r=(ys-y0)/a
        capas=(r*rng.integers(8,12)+rng.random())%1
        an=np.where(r<1,hw*(r**.85)*(.52+.62*capas)+1.0,hw*1.35+(r-1)*a*.9)
        for yy,q in zip(ys,an):
            ql=q*rng.uniform(.80,1.12);qr=q*rng.uniform(.80,1.12);l=int(max(x-ql,0));rr=int(min(x+qr,W-1))
            if rr>l:
                s=np.linspace(-1,1,rr-l) if rr-l>1 else np.array([0.]);lz=(.80+.35*np.clip(-s,0,1))[:,None]*(1+.10*rng.standard_normal((rr-l,1)))
                img[yy,l:rr]=color*lz
        x+=sep*rng.uniform(.55,1.35)
    return img
for base,alto,sep,c in ((H*.665,95,17,'3a4d60'),(H*.715,150,27,'2a3b4a'),(H*.79,240,44,'1c2a35'),(H*.90,380,74,'111b23')):
    img=pinos(img,base,alto,sep,C(c))
    if base<H*.88:
        g=np.exp(-(((filas-(base+40))/(alto*.75))**2))[:,None,None]*.30;img=img*(1-g)+C('6d8399')*g*.85+img*g*.15
# color final: un poco más claro y azul, con los blancos apagados para que un título escrito sobre la nieve se lea
im=ImageEnhance.Color(Image.fromarray((np.clip(img,0,1)*255).astype('uint8')).resize((900,1950),Image.LANCZOS)).enhance(1.15)
a=np.clip((np.asarray(im)/255.)**.80*np.array([.95,1.,1.06]),0,1);y=(a*[.2126,.7152,.0722]).sum(-1,keepdims=True)
lim,techo=.26,.47;y2=np.where(y>lim,lim+(techo-lim)*(1-np.exp(-(y-lim)/(techo-lim))),y);a=a*y2/np.maximum(y,1e-4)
os.makedirs(os.path.dirname(SALIDA),exist_ok=True)
Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).save(SALIDA,quality=74,method=6);print(os.path.getsize(SALIDA)//1024,'KB')
