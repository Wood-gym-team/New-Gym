# El muñeco de Inicio que se gira con el dedo: el cuerpo de Italo de pie, con qué músculo es cada parte.
# Uso (después de italo.py y ropa.py): python3 mapa.py     Deja app/muneco-3d-datos.js, que dibuja app/muneco-3d.js
# Va la forma del cuerpo y nada más: ni su archivo original ni el esqueleto. Italo autorizó publicarla (dicho por Franco, 2026-12-26).
import base64, os
from escena import *
from mathutils.bvhtree import BVHTree
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
from scipy.spatial import cKDTree
APP=os.path.join(AQUI,'..','..','app')
b=np.load(AQUI+'/italo_base.npz'); V=b['P0']; T=b['T']     # el cuerpo como lo hizo Italo, con las manos sueltas y sin short: así se ve cada músculo
# para separar los músculos se miran el frente y la espalda, uno al lado del otro (píxeles por metro, centro de cada figura, coronilla)
W,H,E=1426,1103,600; FRENTE,ESPALDA=409,1018; Y0,ZT=20,float(V[:,2].max())
# ---- zonas. El orden es el de ZONAS en app/muneco-3d.js
ZONAS=['cuerpo','pecho','hombro','post','bi','tri','ante','abs','obl','trap','espalda','lumbar','cuad','adu','isq','pant']; NUM={n:i+1 for i,n in enumerate(ZONAS)}
# semillas: (zona, píxeles desde el centro, y). Cada una crece hasta los surcos del modelo; la otra mitad es su espejo.
# `cuerpo` se queda siempre en madera: cabeza, manos, rodillas, pies, serrato y tibial (DECISIONES.md, Mapa de calor muscular). `hombro` es el de adelante y el del lado
S_F=[('pecho',60,265),('pecho',10,302),('hombro',141,253),('hombro',165,275),('hombro',120,225),('bi',147,345),('tri',190,335),('ante',185,455),('ante',219,440),('ante',165,440),('ante',232,487),('abs',25,335),('abs',28,375),('abs',28,415),('abs',20,480),
 ('obl',69,440),('obl',62,405),('trap',75,190),('cuad',65,577),('cuad',110,650),('cuad',40,670),('cuad',93,500),('cuad',44,497),('cuad',50,700),('adu',14,582),('adu',22,560),('pant',60,868),('pant',70,830),
 ('cuerpo',0,80),('cuerpo',0,185),('cuerpo',28,170),('cuerpo',62,97),('cuerpo',235,560),('cuerpo',258,575),('cuerpo',212,560),('cuerpo',242,528),('cuerpo',76,755),('cuerpo',85,850),('cuerpo',105,830),('cuerpo',100,900),('cuerpo',120,850),('cuerpo',85,1030),('cuerpo',85,960),('cuerpo',92,330),('cuerpo',95,365),('cuerpo',90,395),('cuerpo',75,340)]
S_E=[('post',120,240),('hombro',165,250),('hombro',172,275),('tri',150,330),('tri',180,350),('ante',205,425),('ante',233,487),('trap',30,198),('trap',10,300),('trap',10,330),('trap',70,195),('trap',30,140),('espalda',70,330),('espalda',95,320),('espalda',30,380),('espalda',75,265),('espalda',60,290),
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
def de_plano(cr,s):
    r=crece(FRENTE,S_F,cr,s)+crece(ESPALDA,S_E,cr,s); yy,xx=np.mgrid[:H,:W]; dx=np.abs(xx-ESPALDA); at=xx>(FRENTE+ESPALDA)//2
    # el trapecio de abajo se angosta hasta la última vértebra dorsal (T12); en la malla no hay surco que lo diga
    r[at&(r==NUM['trap'])&(yy>222)&(dx>np.interp(yy,[222,270,362],[62,40,0]))]=NUM['espalda']
    nums=np.unique(r[r>0]); o=nums[np.stack([nd.gaussian_filter((r==i).astype(float),3) for i in nums]).argmax(0)]; o[~s]=0; return o
# ---- de las dos vistas al cuerpo entero: cada cara se divide en 16 y cada punto guarda cuánto es de cada zona
N4=[(i,j,4-i-j) for i in range(5) for j in range(5-i)]; IJ=np.full((5,5),-1)
for k_,(i_,j_,_) in enumerate(N4): IJ[i_,j_]=k_
def cuerpo_entero(h,z):
    p=np.stack([(V[T]*(A3(w)/4)[None,:,None]).sum(1) for w in N4],1).reshape(-1,3); _,pri,inv=np.unique(np.round(p,6),axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); P=p[pri]; SUB=inv.reshape(len(T),len(N4)); n=len(P)
    f=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); NV=np.zeros_like(V); [np.add.at(NV,T[:,k],f) for k in range(3)]; NV/=np.linalg.norm(NV,axis=1,keepdims=True)
    # qué tan hundido está cada punto de la malla respecto de sus vecinos
    e=np.unique(np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1),axis=0); e=np.r_[e,e[:,::-1]]; d=V[e[:,1]]-V[e[:,0]]; g=(d*NV[e[:,0]]).sum(1)/np.linalg.norm(d,axis=1); hu=np.bincount(e[:,0],g,len(V))/np.bincount(e[:,0],minlength=len(V))
    pasa=lambda x: np.stack([(x[T]*(A3(w)/4).reshape(1,3,*[1]*(x.ndim-1))).sum(1) for w in N4],1).reshape(-1,*x.shape[1:])[pri]
    hu=np.clip(pasa(hu),0,1); nor=pasa(NV)
    # lo que se ve de frente o de espalda ya tiene zona; el costado lo toma de lo más cercano, sin cruzar surcos
    eti=np.zeros(n,int)
    for cx,s in((FRENTE,1),(ESPALDA,-1)):
        x=np.clip((cx+P[:,0]*s*E).astype(int),0,W-1); y=np.clip((Y0+(ZT-P[:,2])*E).astype(int),0,H-1); ve=(-nor[:,1]*s>.42)&(-P[:,1]*s>h[y,x]-.004); eti[ve]=z[y,x][ve]
    tr=np.concatenate([SUB[:,[IJ[i+1,j],IJ[i,j+1],IJ[i,j]]] for i in range(4) for j in range(4-i)]+[SUB[:,[IJ[i,j+1],IJ[i+1,j],IJ[i+1,j+1]]] for i in range(3) for j in range(3-i)])
    e=np.unique(np.sort(np.concatenate([tr[:,[0,1]],tr[:,[1,2]],tr[:,[2,0]]]),1),axis=0); a,c=e.T; lar=np.linalg.norm(P[a]-P[c],axis=1)*(1+25*np.maximum(hu[a],hu[c])); G=coo_matrix((np.r_[lar,lar],(np.r_[a,c],np.r_[c,a])),(n,n)).tocsr()
    sem=np.nonzero(eti)[0]; _,_,fu=dijkstra(G,indices=sem,min_only=True,return_predecessors=True); eti=np.where(fu>=0,eti[np.maximum(fu,0)],1)
    esp=cKDTree(P).query(P*[-1,1,1])[1]; w=np.eye(len(ZONAS)+1)[eti]; w=(w+w[esp])/2; A=coo_matrix((np.ones(2*len(a)),(np.r_[a,c],np.r_[c,a])),(n,n)).tocsr(); gr=A3(A.sum(1)).ravel()[:,None]
    for _ in range(12): w=.5*w+.5*(A@w)/gr       # bordes suaves
    # de vuelta a los puntos de la malla original
    o=np.zeros((len(V),w.shape[1])); k=[IJ[4,0],IJ[0,4],IJ[0,0]]
    for c in range(3): o[T[:,c]]=w[SUB[:,k[c]]]
    return o[:,1:]
def sombra_propia(radio,n=96):
    # cuánto cielo ve cada punto: los surcos y los pliegues quedan más oscuros
    f=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); N=np.zeros_like(V); [np.add.at(N,T[:,k],f) for k in range(3)]; N/=np.linalg.norm(N,axis=1,keepdims=True); bv=BVHTree.FromPolygons([tuple(p) for p in V],[tuple(map(int,t)) for t in T])
    i=np.arange(n)+.5; ph=np.arccos(1-2*i/n); th=math.pi*(1+5**.5)*i; D=np.c_[np.cos(th)*np.sin(ph),np.sin(th)*np.sin(ph),np.cos(ph)]; o=np.zeros(len(V))
    for v in range(len(V)):
        c=D@N[v]; q=np.nonzero(c>.05)[0]; p=Vector(V[v]+N[v]*.0015); o[v]=sum(c[k] for k in q if bv.ray_cast(p,Vector(D[k]),radio)[0] is None)/c[q].sum()
    return o
if __name__=='__main__':
    h=alturas(); s=h>-9; w=cuerpo_entero(h,de_plano(surcos(h,s),s))
    # cada punto guarda sus dos zonas más fuertes y cuánto pesa la primera: de ahí sale el borde entre músculos
    o=np.argsort(-w,1)[:,:2]; a=np.take_along_axis(w,o,1); pz=a[:,0]/a.sum(1); so=sombra_propia(.06)*.6+sombra_propia(.5)*.4
    # posiciones en décimas de milímetro
    pos=np.round(V*10000).astype('<i2'); t=T.astype('<u2'); assert len(V)<65536
    puntos=np.c_[o,np.round(pz*255),np.round(so.clip(0,1)*255)].astype('u1'); b64=lambda x: base64.b64encode(x.tobytes()).decode()
    with open(APP+'/muneco-3d-datos.js','w') as f: f.write('// GENERADO por herramientas/muneco-3d/mapa.py: no editar a mano\nwindow.MUNECO3D_DATOS = '+json.dumps(dict(pos=b64(pos),caras=b64(t),puntos=b64(puntos)))+';\n')
    print('puntos',len(V),'caras',len(T),'sombra',so.min().round(2),np.median(so).round(2),so.max().round(2))
