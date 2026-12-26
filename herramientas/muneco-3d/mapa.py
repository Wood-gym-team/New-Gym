# El muñeco de músculos de la app: el cuerpo de Italo de pie, de frente y de espalda, y aparte qué músculo es cada píxel.
# Uso (después de italo.py y ropa.py): python3 mapa.py [calidad]     Deja mapa-muscular-3d.webp y mapa-muscular-3d-zonas.png en app/
import os, sys, tempfile
from escena import *
from PIL import Image
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
APP=os.path.join(AQUI,'..','..','app'); MU=int(sys.argv[1]) if len(sys.argv)>1 else 40
b=np.load(AQUI+'/italo_base.npz'); V=b['P0']; T=b['T']     # el cuerpo como lo hizo Italo, con las manos sueltas y sin short: así se ve cada músculo
# mismo encuadre que el muñeco dibujado de antes (píxeles por metro, centro de cada figura, coronilla): los recortes de la app siguen sirviendo
W,H,E=1426,1103,600; FRENTE,ESPALDA=409,1018; Y0,ZT=20,float(V[:,2].max())
# ---- zonas. El orden es el de `regiones` en app/muneco.js; en la imagen, cada una vale (posición+1)*12
ZONAS=['cuerpo','pecho','hombro','lat','post','bi','tri','ante','abs','obl','trap','espalda','lumbar','cuad','adu','isq','pant']; NUM={n:i+1 for i,n in enumerate(ZONAS)}
# semillas: (zona, píxeles desde el centro, y). Cada una crece hasta los surcos del modelo; la otra mitad es su espejo.
# `cuerpo` se queda siempre en madera: cabeza, manos, rodillas, pies, serrato y tibial (DECISIONES.md, Mapa de calor muscular)
S_F=[('pecho',60,265),('pecho',10,302),('hombro',141,253),('hombro',165,275),('hombro',120,225),('bi',147,345),('tri',190,335),('ante',185,455),('ante',219,440),('ante',165,440),('ante',232,487),('abs',25,335),('abs',28,375),('abs',28,415),('abs',20,480),
 ('obl',69,440),('obl',62,405),('trap',75,190),('cuad',65,577),('cuad',110,650),('cuad',40,670),('cuad',93,500),('cuad',44,497),('cuad',50,700),('adu',14,582),('adu',22,560),('pant',60,868),('pant',70,830),
 ('cuerpo',0,80),('cuerpo',0,185),('cuerpo',28,170),('cuerpo',62,97),('cuerpo',235,560),('cuerpo',258,575),('cuerpo',212,560),('cuerpo',242,528),('cuerpo',76,755),('cuerpo',85,850),('cuerpo',105,830),('cuerpo',100,900),('cuerpo',120,850),('cuerpo',85,1030),('cuerpo',85,960),('cuerpo',92,330),('cuerpo',95,365),('cuerpo',90,395),('cuerpo',75,340)]
S_E=[('post',120,240),('lat',165,250),('lat',172,275),('tri',150,330),('tri',180,350),('ante',205,425),('ante',233,487),('trap',30,198),('trap',10,300),('trap',10,330),('trap',70,195),('trap',30,140),('espalda',70,330),('espalda',95,320),('espalda',30,380),('espalda',75,265),('espalda',60,290),
 ('lumbar',25,430),('lumbar',45,455),('lumbar',12,470),('isq',55,530),('isq',30,510),('isq',80,500),('isq',65,640),('isq',45,700),('isq',80,740),('isq',50,755),('cuad',108,640),('cuad',112,600),('cuad',112,670),('adu',12,600),('adu',18,620),('pant',85,850),('pant',55,850),('pant',70,800),('pant',85,900),('pant',65,900),('pant',90,935),
 ('cuerpo',0,70),('cuerpo',42,130),('cuerpo',62,97),('cuerpo',240,560),('cuerpo',222,560),('cuerpo',255,590),('cuerpo',246,528),('cuerpo',85,1000),('cuerpo',100,1050),('cuerpo',75,772),('cuerpo',76,950),('cuerpo',107,950),('obl',76,440),('cuerpo',88,470)]
def alturas():
    # qué tan cerca de la cámara está cada píxel (-9 = fuera del cuerpo)
    h=np.full((H,W),-9.)
    for cx,s in((FRENTE,1),(ESPALDA,-1)):
        X=cx+V[:,0]*s*E; Y=Y0+(ZT-V[:,2])*E; Z=-V[:,1]*s
        for t in T:
            x,y,z=X[t],Y[t],Z[t]; D=(x[1]-x[0])*(y[2]-y[0])-(x[2]-x[0])*(y[1]-y[0])
            if abs(D)<1e-9: continue
            x0,y0=int(x.min()),int(y.min()); r=(slice(y0,int(np.ceil(y.max()))+1),slice(x0,int(np.ceil(x.max()))+1)); yy,xx=np.mgrid[r]; px,py=xx+.5,yy+.5
            l1=((px-x[0])*(y[2]-y[0])-(x[2]-x[0])*(py-y[0]))/D; l2=((x[1]-x[0])*(py-y[0])-(px-x[0])*(y[1]-y[0]))/D; l0=1-l1-l2; q=l0*z[0]+l1*z[1]+l2*z[2]
            h[r]=np.where((l0>=-1e-6)&(l1>=-1e-6)&(l2>=-1e-6)&(q>h[r]),q,h[r])
    return h
def surcos(h,s):
    # surco = más hundido que lo que lo rodea
    g=lambda k: nd.gaussian_filter(np.where(s,h,0),k)/np.maximum(nd.gaussian_filter(s.astype(float),k),1e-6)
    return np.where(s,np.clip(np.maximum((g(3)-h)/3,(g(6)-h)/6)*E,0,1.2),0)
def crece(cx,semillas,cr,s,M=290):
    # cada píxel va a la semilla más cercana, y cruzar un surco cuesta mucho
    a,z=(slice(None),slice(cx,cx+M)),(slice(None),slice(cx-M+1,cx+1)); c=(cr[a]+cr[z][:,::-1])/2; m=s[a]|s[z][:,::-1]; n=int(m.sum()); num=np.full(m.shape,-1); num[m]=np.arange(n)
    cost=.02+np.clip(nd.gaussian_filter(c,.8)-.06,0,1); I=[];K=[];C=[]
    for dy,dx in((0,1),(1,0),(1,1),(1,-1)):
        p=(slice(0,H-dy),slice(max(0,-dx),M-max(0,dx))); q=(slice(dy,H),slice(max(0,dx),M-max(0,-dx))); k=(num[p]>=0)&(num[q]>=0); I.append(num[p][k]);K.append(num[q][k]);C.append((cost[p]+cost[q])[k]/2*math.hypot(dy,dx))
    I,K,C=map(np.concatenate,(I,K,C)); G=coo_matrix((np.r_[C,C],(np.r_[I,K],np.r_[K,I])),(n,n)).tocsr(); de={}; yy,xx=np.ogrid[:H,:M]
    for nm,dx,y in semillas:
        i=num[((xx-dx)**2+(yy-y)**2<=16)&m]; assert len(i),f'semilla fuera del cuerpo: {nm} {dx} {y}'
        for j in i: de[int(j)]=NUM[nm]
    _,_,f=dijkstra(G,indices=list(de),min_only=True,return_predecessors=True); e=np.array([de[int(i)] if i>=0 else 0 for i in f]); r=np.zeros(m.shape,int); r[m]=e
    o=np.zeros(s.shape,int); o[a]=r; o[z]=np.where(o[z]>0,o[z],r[:,::-1]); return o
def zonas(cr,s):
    r=crece(FRENTE,S_F,cr,s)+crece(ESPALDA,S_E,cr,s); yy,xx=np.mgrid[:H,:W]; dx=np.abs(xx-ESPALDA); at=xx>(FRENTE+ESPALDA)//2
    # el trapecio de abajo se angosta hasta la última vértebra dorsal (T12); en la malla no hay surco que lo diga
    r[at&(r==NUM['trap'])&(yy>222)&(dx>np.interp(yy,[222,270,362],[62,40,0]))]=NUM['espalda']
    nums=np.unique(r[r>0]); o=nums[np.stack([nd.gaussian_filter((r==i).astype(float),3) for i in nums]).argmax(0)]; o[~s]=0; return o
def dibuja(az,cx,f):
    limpia(); m=madera('madera','#F4990F'); m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.55
    o=malla('m',V,T,[m],reposo=V); o.data.shade_smooth(); o.data.set_sharp_from_angle(angle=math.radians(26)); luces_camara((0,0,.88),5,az,0,muestras=MU); sc=bpy.context.scene
    for l in[x for x in bpy.data.objects if x.type=='LIGHT']: bpy.data.objects.remove(l)
    # luz pareja de los dos lados: el color tiene que decir la carga, no la sombra
    a=math.radians(az); c0=Vector((0,0,.95))
    for ang,alt,di,tam,pot,col in((-12,2.3,2.6,1.3,128,(1,.95,.86)),(0,.0,3.4,2.4,20,(1,.90,.78)),(118,1.0,2.6,1.2,24,(1,.90,.76)),(-118,1.0,2.6,1.2,24,(1,.90,.76))):
        L=bpy.data.lights.new('l','AREA'); L.energy=pot; L.size=tam; L.color=col; q=a+math.radians(ang); x=bpy.data.objects.new('l',L); bpy.context.collection.objects.link(x); x.location=c0+Vector((math.sin(q)*di,-math.cos(q)*di,alt)); x.rotation_euler=(c0-x.location).to_track_quat('-Z','Y').to_euler()
    c=sc.camera.data; c.type='ORTHO'; c.sensor_fit='HORIZONTAL'; c.ortho_scale=W/E; d=(W/2-cx)/E; sc.camera.location=(math.cos(a)*d+math.sin(a)*5,math.sin(a)*d-math.cos(a)*5,ZT-(H/2-Y0)/E); sc.render.resolution_x,sc.render.resolution_y=W,H; pinta(f)
if __name__=='__main__':
    h=alturas(); s=h>-9; cr=surcos(h,s); z=zonas(cr,s); Image.fromarray(np.uint8(z*12)).save(APP+'/mapa-muscular-3d-zonas.png',optimize=True)
    with tempfile.TemporaryDirectory() as t:
        dibuja(0,FRENTE,t+'/f.png'); dibuja(180,ESPALDA,t+'/e.png'); im=Image.open(t+'/f.png').convert('RGBA'); im.alpha_composite(Image.open(t+'/e.png').convert('RGBA'))
    p=A3(im,float); p[...,:3]*=(1-.5*np.clip(nd.gaussian_filter(np.where(nd.binary_erosion(s,iterations=5),cr,0),.7),0,1))[...,None]     # los surcos un poco más hondos, para que se lean en chico
    Image.fromarray(np.uint8(p.clip(0,255))).save(APP+'/mapa-muscular-3d.webp',quality=86,method=6)
