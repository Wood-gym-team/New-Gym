# Paso 1 (cuerpo de Italo): lee su modelo .glb y le pone esqueleto, pesos y puños cerrados -> italo_base.npz
# Uso: python3 italo.py <ruta>/"muscular human 3d model.glb"     Necesita: pip install bpy numpy scipy
import json, math, os, struct, sys, numpy as np, bpy, bmesh
from mathutils import Matrix, Vector
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
GLB=os.path.abspath(sys.argv[1]); os.chdir(os.path.dirname(os.path.abspath(__file__))); A=np.array; nz=lambda v:v/np.linalg.norm(v)
# ---- lee solo posiciones y caras; suelda vértices repetidos; queda en metros, z arriba, mirando a -y
b=open(GLB,'rb').read(); n,_=struct.unpack('<II',b[12:20]); g=json.loads(b[20:20+n]); d=b[20+n+8:]
def acc(i):
    a=g['accessors'][i]; v=g['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); k={'SCALAR':1,'VEC3':3}[a['type']]; t={5126:np.float32,5123:np.uint16,5125:np.uint32}[a['componentType']]
    st=v.get('byteStride') or 0; sz=np.dtype(t).itemsize*k
    if st and st!=sz: return np.array([np.frombuffer(d,t,k,o+j*st) for j in range(a['count'])])
    return np.frombuffer(d,t,a['count']*k,o).reshape(-1,k)
p=g['meshes'][0]['primitives'][0]; P=acc(p['attributes']['POSITION']).astype(float); T=acc(p['indices']).reshape(-1,3).astype(int)
P=np.stack([P[:,0],-P[:,2],P[:,1]],1)
u,inv=np.unique(np.round(P,5),axis=0,return_inverse=True); inv=inv.ravel(); T=inv[T]; T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]
P=u*1.75; n=len(P)
# ---- dedos de la mano izquierda, por distancia sobre la piel: de la punta hasta donde se juntan
e=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]); L=np.linalg.norm(P[e[:,0]]-P[e[:,1]],axis=1)
G=coo_matrix((np.r_[L,L],(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(n,n)).tocsr(); G.data=np.minimum(G.data,.2)
m=P-np.array([.389,-.003,.925]); aro=np.nonzero((np.linalg.norm(m,axis=1)<.055)&(np.abs(P[:,2]-.925)<.012))[0]
g=dijkstra(G,indices=aro,min_only=True); mano=(P[:,0]>.32)&(P[:,2]<.925)
# de la punta a la palma: cada dedo termina donde se junta con otro
par={};mx={};mem={};fin={}
def f(x):
    while par[x]!=x: x=par[x]
    return x
for v in sorted(np.nonzero(mano)[0],key=lambda v:-g[v]):
    par[v]=v; mx[v]=v; mem[v]=[v]
    for w in G.indices[G.indptr[v]:G.indptr[v+1]]:
        if w in par:
            a,b=f(v),f(w)
            if a==b: continue
            for r in(a,b):
                if g[mx[r]]-g[v]>.025 and min(g[mx[a]],g[mx[b]])-g[v]>.025 and mx[r] not in fin: fin[mx[r]]=(g[v],np.array(mem[r]))
            if g[mx[a]]<g[mx[b]]: a,b=b,a
            par[b]=a; mem[a]=mem[a]+mem.pop(b)
assert len(fin)==5,'no se encontraron los cinco dedos'
ORD=sorted(fin,key=lambda x:P[x][1])
# ---- articulaciones (lado izquierdo, +x; el derecho es su espejo)
c={'pelvis':((0,.03,.93),(0,.035,1.02)),'spine_01':((0,.035,1.02),(0,.03,1.11)),'spine_02':((0,.03,1.11),(0,.03,1.21)),'spine_03':((0,.03,1.21),(0,.05,1.45)),'neck_01':((0,.05,1.47),(0,.025,1.565)),'head':((0,.025,1.565),(0,.02,1.75))}
l={'clavicle':((.03,.03,1.425),(.215,.045,1.385)),'upperarm':((.225,.045,1.385),(.300,.060,1.128)),'lowerarm':((.300,.060,1.128),(.389,-.002,.925)),'hand':((.389,-.002,.925),(.415,-.026,.845)),
 'thigh':((.105,.030,.905),(.125,.018,.530)),'calf':((.125,.018,.530),(.145,.055,.100)),'foot':((.145,.055,.100),(.178,-.075,.030)),'ball':((.178,-.075,.030),(.195,-.150,.022)),
 'index_01':((.406,-.060,.845),(.399,-.070,.803)),'index_02':((.399,-.070,.803),(.384,-.072,.780)),'index_03':((.384,-.072,.780),(.364,-.071,.757)),
 'middle_01':((.426,-.036,.848),(.419,-.040,.797)),'middle_02':((.419,-.040,.797),(.404,-.044,.763)),'middle_03':((.404,-.044,.763),(.381,-.046,.737)),
 'ring_01':((.424,-.012,.842),(.421,-.018,.790)),'ring_02':((.421,-.018,.790),(.406,-.020,.766)),'ring_03':((.406,-.020,.766),(.387,-.020,.745)),
 'pinky_01':((.411,.012,.836),(.407,.009,.797)),'pinky_02':((.407,.009,.797),(.395,.010,.781)),'pinky_03':((.395,.010,.781),(.376,.005,.767)),
 'thumb_01':((.372,-.030,.885),(.356,-.043,.843)),'thumb_02':((.356,-.043,.843),(.352,-.051,.822)),'thumb_03':((.352,-.051,.822),(.350,-.055,.803))}
J={}
for k,(a,b) in c.items(): J[k+'.head'],J[k+'.tail']=A(a,float),A(b,float)
for k,(a,b) in l.items():
    for s,m in(('l',A([1,1,1.])),('r',A([-1,1,1.]))): J[f'{k}_{s}.head'],J[f'{k}_{s}.tail']=A(a)*m,A(b)*m
B=[k[:-5] for k in J if k.endswith('.head')]; ix={b:i for i,b in enumerate(B)}; DED=('index','middle','ring','pinky','thumb')
bpy.ops.wm.read_factory_settings(use_empty=True)
def objeto(nm,v,f):
    me=bpy.data.meshes.new(nm); me.from_pydata([tuple(map(float,x)) for x in v],[],[list(map(int,x)) for x in f]); me.update(); o=bpy.data.objects.new(nm,me); bpy.context.collection.objects.link(o); return o
o=objeto('c',P,T); ar=bpy.data.armatures.new('a'); ao=bpy.data.objects.new('a',ar); bpy.context.collection.objects.link(ao); bpy.context.view_layer.objects.active=ao; bpy.ops.object.mode_set(mode='EDIT')
for b in B:
    if b.split('_')[0] in DED: continue
    e=ar.edit_bones.new(b); e.head,e.tail=J[b+'.head'],J[b+'.tail']
bpy.ops.object.mode_set(mode='OBJECT'); o.select_set(True); ao.select_set(True); bpy.context.view_layer.objects.active=ao; bpy.ops.object.parent_set(type='ARMATURE_AUTO')
w=np.zeros((len(P),len(B))); gn={g.index:g.name for g in o.vertex_groups}
for v in o.data.vertices:
    for g in v.groups:
        if gn[g.group] in ix: w[v.index,ix[gn[g.group]]]=g.weight
print('sin peso',(w.sum(1)<.01).sum())
# simetriza y normaliza
esp=cKDTree(P).query(P*[-1,1,1])[1]; bo=[ix[b[:-2]+('_r' if b.endswith('_l') else '_l')] if b[-2:] in('_l','_r') else i for i,b in enumerate(B)]
w=(w+w[esp][:,bo])/2; w/=np.maximum(w.sum(1,keepdims=True),1e-9)
w[(P[:,2]>1.62)]=0; w[(P[:,2]>1.62),ix['head']]=1
# ---- dedos
ptas=ORD; orden=[]
for i,t in enumerate(ptas): 
    q=P[t]; orden.append(min(DED,key=lambda f:np.linalg.norm(J[f+'_03_l.tail']-q)))
seg={f:[J[f'{f}_0{k}_l.head'] for k in(1,2,3)]+[J[f'{f}_03_l.tail']] for f in DED}
def param(p,pl):
    best=(9,0)
    acc=0
    for a,b in zip(pl[:-1],pl[1:]):
        L=np.linalg.norm(b-a); t=float((p-a)@(b-a)/L/L); 
        if a is not pl[0]: t=max(t,0)
        t=min(t,1) if b is not pl[-1] else t
        r=np.linalg.norm(p-(a+(b-a)*t)); 
        if r<best[0]: best=(r,acc+t*L)
        acc+=L
    return best
due={}
for i,f in enumerate(orden):
    for v in fin[ORD[i]][1]: due[int(v)]=f
for v in np.nonzero((P[:,0]>.33)&(P[:,2]<.875))[0]:
    if v in due: continue
    r=sorted((param(P[v],seg[f])[0],f) for f in DED); f=r[0][1]
    if f=='thumb' and P[v][0]>.375: f=[x for x in r if x[1]!='thumb'][0][1]
    due[int(v)]=f
sm=lambda x:x*x*(3-2*x)
for v,f in due.items():
    r,s=param(P[v],seg[f]); Ls=np.cumsum([0]+[np.linalg.norm(b-a) for a,b in zip(seg[f][:-1],seg[f][1:])]); an=.007
    k=[sm(float(np.clip((s-(Ls[j]+(.004 if j==0 else 0))+an)/(2*an),0,1))) for j in range(3)]
    pes=[1-k[0],k[0]-k[0]*k[1],k[0]*k[1]*(1-k[2]),k[0]*k[1]*k[2]]
    for u,sd in((v,'l'),(int(esp[v]),'r')):
        w[u]=0; w[u,ix['hand_'+sd]]=pes[0]
        for j in range(3): w[u,ix[f'{f}_0{j+1}_{sd}']]=pes[j+1]
# ---- puño
def R(ax,g): return A(Matrix.Rotation(math.radians(g),3,Vector(ax)))
def dobla(f,k,s,ax,g):
    r=R(ax,g); h=J[f'{f}_0{k}_{s}.head'].copy(); q=w[:,[ix[f'{f}_0{m}_{s}'] for m in range(k,4)]].sum(1)[:,None]; P[:]=P+q*((P-h)@r.T-(P-h))
    for m in range(k,4):
        for e in('head','tail'): J[f'{f}_0{m}_{s}.{e}']=(J[f'{f}_0{m}_{s}.{e}']-h)@r.T+h
# mano abierta, para apoyarse: cada dedo se estira hasta quedar en el plano de la palma
P0=P.copy(); J0={k:v.copy() for k,v in J.items()}; abierta={}
for s in'lr':
    me=J[f'middle_01_{s}.head']-J[f'hand_{s}.head']; kn=J[f'pinky_01_{s}.head']-J[f'index_01_{s}.head']; pn=nz(np.cross(kn,me)); cc=J[f'middle_03_{s}.tail']-J[f'middle_01_{s}.head']; pn=pn if pn@cc>0 else -pn; me=nz(me-pn*(me@pn))
    for f in DED:
        for k in(1,2,3):
            d=nz(J[f'{f}_0{k}_{s}.tail']-J[f'{f}_0{k}_{s}.head']); q=d-pn*(d@pn); ax=nz(np.cross(d,q)); dobla(f,k,s,ax,math.degrees(math.acos(min(1,d@nz(q))))*(.95 if f!='thumb' else .6))
    man=P[w[:,[i for i,b in enumerate(B) if b.endswith('_'+s) and b.split('_')[0] in DED+('hand',)]].sum(1)>.6]; m=(J[f'middle_01_{s}.head']+J[f'hand_{s}.head'])/2; abierta[s]=dict(centro=(m+pn*np.sort((man-m)@pn)[-12]).tolist(),dedos=me.tolist(),eje=nz(kn-me*(kn@me)-pn*(kn@pn)).tolist())
Pab=P.copy(); P[:]=P0; J.update(J0)
agarre={}
G4={'index':(52,62,40),'middle':(50,62,42),'ring':(52,62,42),'pinky':(55,60,42)}
for s in'lr':
    kn=nz(J[f'pinky_01_{s}.head']-J[f'index_01_{s}.head']); a=J[f'middle_01_{s}.tail']-J[f'middle_01_{s}.head']; cc=J[f'middle_03_{s}.tail']-J[f'middle_03_{s}.head']; sg=np.sign(np.cross(a,cc)@kn)
    for f,g in G4.items():
        for k in(3,2,1): dobla(f,k,s,kn*sg,g[k-1])
    dedo=nz(a); palma=nz(np.cross(kn*sg,dedo)); 
    dobla('thumb',3,s,kn*sg,-35); dobla('thumb',2,s,kn*sg,-30); dobla('thumb',1,s,kn*sg,16)
    cen=np.mean([J[f'{f}_0{k}_{s}.{e}'] for f in G4 for k,e in((1,'head'),(2,'head'),(3,'head'),(3,'tail'))],0)
    agarre[s]=dict(centro=cen.tolist(),eje=kn.tolist(),palma=palma.tolist(),dedo=dedo.tolist(),abierta=abierta[s])
    h=[ix[f'{f}_0{k}_{s}'] for f in DED for k in(1,2,3)]; w[:,ix['hand_'+s]]+=w[:,h].sum(1); w[:,h]=0
np.savez_compressed('italo_base.npz',P0=P0,Pab=Pab,P=P,T=T,w=w,B=A(B),J=json.dumps({k:v.tolist() for k,v in J.items()}),agarre=json.dumps(agarre))
