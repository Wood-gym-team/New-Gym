# El muñeco de Inicio que se gira con el dedo: el cuerpo de Italo de pie, con qué músculo es cada parte.
# Uso (después de italo.py y ropa.py): python3 mapa.py     Deja app/muneco-3d-datos.js, que dibuja app/muneco-3d.js
#      (después de mujer.py y ropa.py mujer): python3 mapa.py mujer     Deja app/muneco-3d-mujer.js: la misma malla y las mismas zonas, con la forma de ella
# Va la forma del cuerpo y nada más: ni su archivo original ni el esqueleto. Italo autorizó publicarla (dicho por Franco, 2026-12-26).
import base64, os, sys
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
def normales(P,T):
    f=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); N=np.zeros_like(P); [np.add.at(N,T[:,k],f) for k in range(3)]; return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
def sombra_propia(radio,n=96,V=V,T=T):
    # cuánto cielo ve cada punto: los surcos y los pliegues quedan más oscuros
    N=normales(V,T); bv=BVHTree.FromPolygons([tuple(p) for p in V],[tuple(map(int,t)) for t in T])
    i=np.arange(n)+.5; ph=np.arccos(1-2*i/n); th=math.pi*(1+5**.5)*i; D=np.c_[np.cos(th)*np.sin(ph),np.sin(th)*np.sin(ph),np.cos(ph)]; o=np.zeros(len(V))
    for v in range(len(V)):
        c=D@N[v]; q=np.nonzero(c>.05)[0]; p=Vector(V[v]+N[v]*.0015); o[v]=sum(c[k] for k in q if bv.ray_cast(p,Vector(D[k]),radio)[0] is None)/max(c[q].sum(),1e-9)
    return o
# ---- la versión mujer. mujer.py parte cada cara en 4 y deja primero los puntos de siempre: con esos basta, y las caras y los músculos ya están en la de él.
# La piel que tapa la ropa se saca, y encima van las prendas de las animaciones (short, top, zapatillas y pelo) con menos caras: a este tamaño no se nota
PRENDAS=[('short',(1,2),1400),('top',(1,2),1700),('zapatilla',(3,),900),('suela',(4,),384),('pelo',(6,),1000)]
def aligera(P,T,caras):
    me=bpy.data.meshes.new('p'); me.from_pydata([tuple(p) for p in P],[],T.tolist()); o=bpy.data.objects.new('p',me); bpy.context.collection.objects.link(o)
    d=o.modifiers.new('d','DECIMATE'); d.ratio=min(1,caras/len(T)); o.modifiers.new('t','TRIANGULATE'); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    return A3([v.co for v in me.vertices]),A3([p.vertices[:] for p in me.polygons],int)
def de_ella():
    m=np.load(AQUI+'/mujer.npz'); b=np.load(AQUI+'/mujer_base.npz'); P=b['P0'][:len(V)].copy(); X,F,pz,mu=m['V'],m['T'],m['pieza'],m['mus']; alto=X[F].mean(1)[:,2]; N=normales(P,T)
    queda=set(map(tuple,F[pz==0].tolist())); tapa=~A3([tuple(t) in queda for t in b['T'].tolist()],bool).reshape(-1,4).any(1)      # caras de la malla de él que en ella quedan enteras bajo la ropa
    puntos=[P]; caras=[T[~tapa]]; prendas=[]; ropa=[]; n=len(P)
    for nombre,piezas,cuantas in PRENDAS:
        s=np.isin(pz,piezas)&((alto<1.1) if nombre=='short' else (alto>1.1) if nombre=='top' else True); i,k=np.unique(F[s],return_inverse=True); k=k.reshape(-1,3); Q=X[i]
        # cuánto se tiñe cada punto: el short con el glúteo y el top con el pecho, como en las animaciones. Lo demás de la tela no cambia
        zona={'short':'isq','top':'pecho'}.get(nombre); q=np.isin(mu[s],('gluteo','gluteo_medio') if nombre=='short' else ('pecho',)).astype(float); veces=np.maximum(np.bincount(k.ravel(),minlength=len(i)),1)
        en=lambda c: np.bincount(k.ravel(),np.repeat(c,3),len(i))/veces
        w=en(q); de=en(pz[s].astype(float))
        for _ in range(4): w=en(w[k].mean(1))
        H,FH=aligera(Q,k,cuantas); c=cKDTree(Q).query(H)[1]
        prendas.append(np.c_[np.full(len(H),NUM[zona]-1 if zona else 0),np.round(de[c]*40),np.round((w[c] if zona else np.ones(len(H)))*255)]); puntos.append(H); ropa.append(FH+n); n+=len(H)
        if zona is None: continue
        # la piel que queda bajo la tela se hunde un poco, para que no se asome entre las caras más grandes
        e=np.sort(np.concatenate([k[:,[0,1]],k[:,[1,2]],k[:,[2,0]]]),1); u,c=np.unique(e,axis=0,return_counts=True); o=Q[u[c==1]]; orilla=cKDTree(np.concatenate([o[:,0]+(o[:,1]-o[:,0])*x for x in np.linspace(0,1,9)])); bv=BVHTree.FromPolygons([tuple(p) for p in Q],k.tolist())
        for v in range(len(P)):
            q,nq,_,d=bv.find_nearest(Vector(P[v]),.03)
            if q is not None and orilla.query(A3(q))[0]>.008 and float(A3(nq)@N[v])>.2: P[v]=A3(q)-A3(nq)*.007
    P[~np.isin(np.arange(len(P)),caras[0])]=0      # los que ninguna cara usa (van igual, para no correr los números)
    G=np.concatenate(puntos); ropa=np.concatenate(ropa); prendas=np.concatenate(prendas); K=np.r_[caras[0],ropa]; so=sombra_propia(.06,V=G,T=K)*.6+sombra_propia(.5,V=G,T=K)*.4; so=np.round(np.nan_to_num(so,nan=1).clip(0,1)*255)
    b64=lambda x: base64.b64encode(x.tobytes()).decode(); r=dict(pos=b64(np.round(G*10000).astype('<i2')),tapa=b64(np.packbits(tapa,bitorder='little')),sombra=b64(so[:len(P)].astype('u1')),prendas=b64(np.c_[prendas,so[len(P):]].astype('u1')),ropa=b64(ropa.astype('<u2')))
    t='// GENERADO por herramientas/muneco-3d/mapa.py mujer: no editar a mano\nwindow.MUNECO3D_MUJER = '+json.dumps(r)+';\n'
    with open(APP+'/muneco-3d-mujer.js','w') as g: g.write(t)
    # el celular guarda ese archivo para siempre: la marca cambia con lo que trae, así lo vuelve a pedir si se rearma
    import hashlib,re; js=APP+'/muneco-3d.js'; a=open(js,encoding='utf8').read(); a,k=re.subn(r"(muneco-3d-mujer\.js\?v=)\w+",r'\g<1>'+hashlib.sha1(t.encode()).hexdigest()[:8],a); assert k==1,k; open(js,'w',encoding='utf8').write(a)
    print('piel',len(P),'· tapadas',int(tapa.sum()),'caras · ropa',len(G)-len(P),'puntos',len(ropa),'caras · sombra',so.min(),np.median(so),so.max(),'·',len(t)//1000,'KB')
if __name__=='__main__' and 'mujer' in sys.argv: de_ella()
elif __name__=='__main__':
    h=alturas(); s=h>-9; w=cuerpo_entero(h,de_plano(surcos(h,s),s))
    # cada punto guarda sus dos zonas más fuertes y cuánto pesa la primera: de ahí sale el borde entre músculos
    o=np.argsort(-w,1)[:,:2]; a=np.take_along_axis(w,o,1); pz=a[:,0]/a.sum(1); so=sombra_propia(.06)*.6+sombra_propia(.5)*.4
    # posiciones en décimas de milímetro
    pos=np.round(V*10000).astype('<i2'); t=T.astype('<u2'); assert len(V)<65536
    puntos=np.c_[o,np.round(pz*255),np.round(so.clip(0,1)*255)].astype('u1'); b64=lambda x: base64.b64encode(x.tobytes()).decode()
    with open(APP+'/muneco-3d-datos.js','w') as f: f.write('// GENERADO por herramientas/muneco-3d/mapa.py: no editar a mano\nwindow.MUNECO3D_DATOS = '+json.dumps(dict(pos=b64(pos),caras=b64(t),puntos=b64(puntos)))+';\n')
    print('puntos',len(V),'caras',len(T),'sombra',so.min().round(2),np.median(so).round(2),so.max().round(2))
