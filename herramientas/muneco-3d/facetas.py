# Paso 2: de crudo.npz al muñeco facetado (muneco.npz): puños cerrados, cabeza lisa, pocas caras y sus músculos con nombre
import json, os, numpy as np, bpy, bmesh, sys
from mathutils import Matrix, Vector
os.chdir(os.path.dirname(os.path.abspath(__file__)))
N=int(sys.argv[1]) if len(sys.argv)>1 else 1500
d=np.load('crudo.npz',allow_pickle=False); P=d['P'].copy(); w=d['w'].copy(); B=[str(b) for b in d['bones']]; J={k:np.array(v) for k,v in json.loads(str(d['J'])).items()}
F=[list(dict.fromkeys(f)) for f in d['faces'].tolist()]
ix={b:i for i,b in enumerate(B)}
nz=lambda v:v/np.linalg.norm(v)
def R(ax,ang): return np.array(Matrix.Rotation(ang,3,Vector(ax)))
agarre={}; DED={}
for s in 'lr':
    kn=nz(J[f'pinky_01_{s}.head']-J[f'index_01_{s}.head'])     # eje de los nudillos
    a=J[f'middle_01_{s}.tail']-J[f'middle_01_{s}.head']; b=J[f'middle_02_{s}.tail']-J[f'middle_02_{s}.head']; c=J[f'middle_03_{s}.tail']-J[f'middle_03_{s}.head']
    sg=np.sign(np.dot(np.cross(a,c),kn)) or 1
    grados={'index':(62,88,60),'middle':(66,90,60),'ring':(70,90,60),'pinky':(74,90,60)}
    for f,g in grados.items():
        for k,ang in reversed(list(enumerate(g,1))):   # de la punta a la base
            A=R(kn*sg,np.radians(ang)); o=J[f'{f}_0{k}_{s}.head'].copy()
            cad=[ix[f'{f}_0{m}_{s}'] for m in range(k,4)]
            q=w[:,cad].sum(1)[:,None]; P[:]=P+q*((P-o)@A.T-(P-o))
            for m in range(k,4):
                for e in('head','tail'):
                    kk=f'{f}_0{m}_{s}.{e}'; J[kk]=(J[kk]-o)@A.T+o
    # pulgar cruzado sobre los dedos
    dedo=nz(a); palma=nz(np.cross(kn*sg,dedo))
    for k,(ax,ang) in reversed(list(enumerate([(dedo,-35*sg*(1)),(kn*sg,55),(kn*sg,55)],1))):
        A=R(ax,np.radians(ang)); o=J[f'thumb_0{k}_{s}.head'].copy(); cad=[ix[f'thumb_0{m}_{s}'] for m in range(k,4)]
        q=w[:,cad].sum(1)[:,None]; P[:]=P+q*((P-o)@A.T-(P-o))
        for m in range(k,4):
            for e in('head','tail'):
                kk=f'thumb_0{m}_{s}.{e}'; J[kk]=(J[kk]-o)@A.T+o
    g=np.mean([J[f'{f}_0{k}_{s}.head'] for f in('index','middle','ring','pinky') for k in(1,2,3)],0)
    agarre[s]=dict(centro=(g+palma*0.004).tolist(),eje=kn.tolist(),palma=palma.tolist(),dedo=dedo.tolist())
    DED[s]={f:w[:,[ix[f'{f}_0{m}_{s}'] for m in(1,2,3)]].sum(1).copy() for f in('index','middle','ring','pinky','thumb')}
    # toda la mano es un solo hueso
    h=[i for i,b in enumerate(B) if b.endswith('_'+s) and b.split('_')[0] in('index','middle','ring','pinky','thumb')]
    w[:,ix['hand_'+s]]+=w[:,h].sum(1); w[:,h]=0
def masa(a,b,hs,perf):
    q=w[:,[ix[h] for h in hs]].sum(1); ax=J[b]-J[a]; L=np.linalg.norm(ax); u=ax/L; r=P-J[a]; t=(r@u)/L; rad=r-np.outer(r@u,u)
    k=np.interp(t,[p[0] for p in perf],[p[1] for p in perf])-1; P[:]=P+rad*(k*q)[:,None]
for s in 'lr':
    masa(f'upperarm_{s}.head',f'upperarm_{s}.tail',[f'upperarm_{s}'],[(-.2,1.1),(.1,1.22),(.5,1.42),(.8,1.25),(1,1.08)])
    masa(f'lowerarm_{s}.head',f'lowerarm_{s}.tail',[f'lowerarm_{s}'],[(-.1,1.08),(.2,1.36),(.45,1.3),(.8,1.1),(1,1.05)])
    masa(f'thigh_{s}.head',f'thigh_{s}.tail',[f'thigh_{s}'],[(0,1.0),(.3,1.08),(.6,1.12),(.9,1.0)])
    masa(f'calf_{s}.head',f'calf_{s}.tail',[f'calf_{s}'],[(0,1.0),(.25,1.2),(.45,1.12),(.75,1.0)])
def bulto(c,r,k,d=None):
    c=np.array(c,float); q=P-c; g=np.exp(-((q/np.array(r))**2).sum(1)); u=np.array(d,float) if d is not None else q/np.maximum(np.linalg.norm(q,axis=1,keepdims=True),1e-6); P[:]=P+(g*k)[:,None]*u
for sg in(1,-1):
    a=J['upperarm_l.head']*[sg,1,1]
    bulto(a+[sg*.03,0,.0],(.06,.07,.08),.024,(sg*.8,0,.45))      # hombro
    bulto((sg*.085,-.13,.50),(.075,.05,.06),.022,(0,-1,.1))        # pecho
    bulto((sg*.15,.03,.40),(.05,.08,.10),.018,(sg,.2,0))           # dorsal
    bulto((sg*.07,0,.66),(.05,.05,.05),.012,(sg*.5,.3,.8))         # trapecio
bpy.ops.wm.read_factory_settings(use_empty=True)
def objeto(nm,v,f):
    me=bpy.data.meshes.new(nm); me.from_pydata([tuple(x) for x in v],[],f); me.validate(); o=bpy.data.objects.new(nm,me); bpy.context.collection.objects.link(o); return o
def aplica(o):
    dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); return me
# --- cabeza
hw=w[:,ix['head']]
ore=np.zeros(len(P),bool); cab=hw>.55; zc=J['head.head'][2]
xm=np.abs(P[cab][:,0]).max(); print('ancho cabeza',xm)
# orejas: lo que sobresale a los lados a media altura
ore=cab&(np.abs(P[:,0])>.074)&(P[:,1]>-.09)&(P[:,2]>zc-.0)&(P[:,2]<zc+.10)
piel=cab&~ore&(P[:,2]>zc-.055)
def casco(pts,cara,nm):
    bm=bmesh.new(); [bm.verts.new(p) for p in pts]; r=bmesh.ops.convex_hull(bm,input=bm.verts)
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS'); me=bpy.data.meshes.new(nm); bm.to_mesh(me); o=bpy.data.objects.new(nm,me); bpy.context.collection.objects.link(o)
    m=o.modifiers.new('d','DECIMATE'); m.ratio=min(1,cara/len(me.polygons)); m.use_symmetry=True; m.symmetry_axis='X'
    return aplica(o)
cm=casco(P[piel],64,'cabeza')
partes=[(np.array([v.co for v in cm.vertices]),[list(p.vertices) for p in cm.polygons],'head')]
for sg in(1,-1):
    e=P[ore&(P[:,0]*sg>0)]; 
    if len(e)>8:
        em=casco(e,18,'oreja'); partes.append((np.array([v.co for v in em.vertices]),[list(p.vertices) for p in em.polygons],'head'))
def pieza(sel,cara,h):
    e=casco(P[sel],cara,'p'); partes.append((np.array([v.co for v in e.vertices]),[list(p.vertices) for p in e.polygons],h))
manos=np.zeros(len(P),bool); pies=np.zeros(len(P),bool)
for s in 'lr':
    h=w[:,ix['hand_'+s]]>.5; ded=sum(DED[s].values()); u=nz(J[f'hand_{s}.head']-J[f'lowerarm_{s}.head']); lejos=(P-J[f'hand_{s}.head'])@u
    pieza(h&(ded<.5)&(lejos>-.03),44,'hand_'+s)
    for f in('index','middle','ring','pinky'): pieza(DED[s][f]>.5,22,'hand_'+s)
    # pulgar cerrado sobre los dedos, por el otro lado de la barra
    cg=np.array(agarre[s]['centro']); pal=np.array(agarre[s]['palma']); eje=np.array(agarre[s]['eje']); A0=J[f'thumb_01_{s}.head']; Bf=J[f'index_02_{s}.tail']; Bm=J[f'middle_02_{s}.tail']
    ext=nz((Bf+Bm)/2-cg); p1=cg-eje*.040+nz(A0-cg)*.034; p2=cg-eje*.030+ext*.034+nz(A0-cg)*.012; p3=(Bf+Bm)/2+ext*.013
    esf=np.array([[x,y,z] for x in(-1,1) for y in(-1,1) for z in(-1,1)])/1.732
    for a,b,ra,rb in((A0,p1,.019,.016),(p1,p2,.016,.014),(p2,p3,.014,.011)):
        e=casco(np.concatenate([a+esf*ra,b+esf*rb]),16,'p'); partes.append((np.array([v.co for v in e.vertices]),[list(p.vertices) for p in e.polygons],'hand_'+s))
    manos|=h&(lejos>.012)
    z=J[f'foot_{s}.head'][2]; pf=(w[:,ix['foot_'+s]]+w[:,ix['ball_'+s]])>.5
    pieza(pf&(P[:,2]<z+.015),46,'foot_'+s); pies|=pf&(P[:,2]<z-.022)
# --- cuerpo sin cabeza
fuera=(cab&(P[:,2]>zc-.02))|manos|pies
ff=[f for f in F if not all(fuera[i] for i in f)]
us=sorted({i for f in ff for i in f}); mp={i:k for k,i in enumerate(us)}
o=objeto('cuerpo',P[us],[[mp[i] for i in f] for f in ff])
vg=[o.vertex_groups.new(name=b) for b in B]
for k in range(len(B)):
    for a,i in enumerate(us):
        if w[i,k]>1e-4: vg[k].add([a],float(w[i,k]),'REPLACE')
# manos y pies con menos caras que el resto: su malla es muy densa
den=o.vertex_groups.new(name='denso')
for a,i in enumerate(us):
        den.add([a],.3,'REPLACE')
bpy.context.view_layer.objects.active=o
t=o.modifiers.new('t','TRIANGULATE')
m=o.modifiers.new('d','DECIMATE'); m.ratio=N/(2*len(ff)); m.use_symmetry=True; m.symmetry_axis='X'; m.vertex_group='denso'; m.vertex_group_factor=.6
me=aplica(o); nv=len(me.vertices); q=np.zeros((nv,len(B)))
for v in me.vertices:
    for g in v.groups:
        if g.group<len(B): q[v.index,g.group]=g.weight
q/=np.maximum(q.sum(1,keepdims=True),1e-9)
VV=[np.array([v.co for v in me.vertices])]; FF=[list(p.vertices) for p in me.polygons]; WW=[q]; base=nv
for v,f,b in partes:
    VV.append(v); FF+=[[i+base for i in x] for x in f]; z=np.zeros((len(v),len(B))); z[:,ix[b]]=1; WW.append(z); base+=len(v)
V=np.concatenate(VV); W=np.concatenate(WW); T=[]
for f in FF:
    for k in range(1,len(f)-1): T.append([f[0],f[k],f[k+1]])
T=np.array(T); c=V[T].mean(1); nn=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-9)
wt=W[T].mean(1); hb=lambda *b: sum(wt[:,ix[k]] for k in b); ax=np.abs(c[:,0]); lado=np.where(c[:,0]>0,'l','r')
Z=J['upperarm_l.head'][2]; mus=np.full(len(T),'',dtype='U18'); br=hb('upperarm_l','upperarm_r'); an=hb('lowerarm_l','lowerarm_r'); mu=hb('thigh_l','thigh_r'); pa=hb('calf_l','calf_r'); to=hb('pelvis','spine_01','spine_02','spine_03','clavicle_l','clavicle_r')
def limbo(a,b,cc,fr):
    t=np.zeros(len(T)); f=np.zeros(len(T)); l=np.zeros(len(T))
    for s,sg in(('l',1),('r',-1)):
        A=J[f'{a}_{s}.head']; u=J[f'{b}_{s}.head']-A; L=np.linalg.norm(u); u/=L; q=lado==s; r=c-A; tt=r@u/L; rad=r-np.outer(r@u,u); d=fr(s,u); d=nz(d-u*(d@u)); lat=np.cross(d,u)*sg
        nr=np.maximum(np.linalg.norm(rad,axis=1),1e-6); t[q]=tt[q]; f[q]=(rad@d/nr)[q]; l[q]=(rad@lat/nr)[q]
    return t,f,l
tu,fu,lu=limbo('upperarm','lowerarm',c,lambda s,u:J[f'hand_{s}.head']-J[f'lowerarm_{s}.head'])
tm,fm,lm=limbo('thigh','calf',c,lambda s,u:np.array([0,-1.,0])); tp,fp,lp=limbo('calf','foot',c,lambda s,u:np.array([0,-1.,0]))
tor=to>.5
mus[tor&(nn[:,1]<-.05)&(c[:,2]>.415)&(c[:,2]<.60)&(ax<.20)]='pecho'
mus[tor&(nn[:,1]<-.0)&(c[:,2]>.09)&(c[:,2]<=.405)&(ax<.085)]='abdomen'
mus[tor&(c[:,2]>.10)&(c[:,2]<=.33)&(ax>=.085)&(c[:,1]<.05)]='oblicuos'
mus[tor&(c[:,1]>.0)&(nn[:,1]>-.2)&(c[:,2]>.27)&(c[:,2]<.50)&(ax>.03)]='dorsal'
mus[tor&(c[:,1]>.02)&(nn[:,1]>.0)&(c[:,2]>.10)&(c[:,2]<=.27)&(ax<.10)]='lumbar'
mus[tor&(nn[:,1]>-.1)&(c[:,2]>=.44)&(ax<.17-(.60-np.minimum(c[:,2],.6))*.75)&(c[:,1]>-.03)]='trapecio'
hom=((br>.35)&(tu<.50))|(hb('clavicle_l','clavicle_r')>.3)&(ax>.185)
mus[hom]='hombro_lateral'; mus[hom&(c[:,1]<J['upperarm_l.head'][1]-.062)]='hombro_anterior'; mus[hom&(c[:,1]>J['upperarm_l.head'][1]+.052)]='hombro_posterior'
b=(br>.5)&(tu>=.46)&(tu<1); mus[b&(fu>.12)]='biceps'; mus[b&(fu<=.12)]='triceps'
mus[(an>.5)&(tm>-9)]='antebrazo'
g=(hb('pelvis','thigh_l','thigh_r')>.5)&(c[:,1]>.0)&(nn[:,1]>-.2)&(c[:,2]<.165)&(c[:,2]>-.045); mus[g]='gluteo'
q=(mu>.5)&~g&(tm>.08)&(tm<.96); mus[q&(fm>-.15)]='cuadriceps'; mus[q&(fm<=-.15)]='isquios'; mus[q&(lm*1<-.80)&(tm<.6)]='aductor'
q=(pa>.5)&(tp>.05)&(tp<.72); mus[q&(fp<.25)]='pantorrilla'
from collections import Counter,defaultdict
ed=defaultdict(list)
for i,t in enumerate(T.tolist()):
    for a,b in((0,1),(1,2),(2,0)): ed[tuple(sorted((t[a],t[b])))].append(i)
ve=[[] for _ in T]
for k in ed.values():
    for i in k:
        for j in k:
            if i!=j: ve[i].append(j)
for _ in range(3):
    nu=mus.copy()
    for i in range(len(T)):
        q=Counter(mus[j] for j in ve[i]).most_common(1)
        if q and q[0][1]>=2 and q[0][0]!=mus[i]: nu[i]=q[0][0]
    mus=nu
import collections; print(collections.Counter(mus.tolist()))
print('caras',len(T),'vertices',len(V))
np.savez_compressed('muneco.npz',V=V,W=W,T=T,mus=mus,B=np.array(B),J=json.dumps({k:v.tolist() for k,v in J.items()}),agarre=json.dumps(agarre))
