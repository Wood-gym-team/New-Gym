# Paso 2 (cuerpo de Italo): italo_base.npz -> italo.npz, con músculos, short y zapatillas como en sus láminas. Uso: python3 ropa.py
import json, os, numpy as np, bpy, bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from scipy.spatial import ConvexHull, cKDTree
from collections import Counter, defaultdict
os.chdir(os.path.dirname(os.path.abspath(__file__))); A=np.array; nz=lambda v:v/np.linalg.norm(v)
ZC0,ZC1=.86,.95; d=np.load('italo_base.npz'); P=d['P'];T=d['T'];w=d['w'];B=[str(b) for b in d['B']];J={k:A(v) for k,v in json.loads(str(d['J'])).items()};ix={b:i for i,b in enumerate(B)}
# la cintura y la parte alta del glúteo van con la pelvis, no con el muslo: si no, la pretina se abre al doblar la cadera
for s_ in'lr':
    t_=np.clip((P[:,2]-ZC0)/(ZC1-ZC0),0,1); t_=t_*t_*(3-2*t_); q_=w[:,ix['thigh_'+s_]]*t_; w[:,ix['thigh_'+s_]]-=q_; w[:,ix['pelvis']]+=q_
# ---- músculos
c=P[T].mean(1); nn=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-12)
wt=w[T].mean(1); hb=lambda *b: sum(wt[:,ix[k]] for k in b); ax=np.abs(c[:,0]); lado=np.where(c[:,0]>0,'l','r'); z=c[:,2]; y=c[:,1]
def limbo(a,b,fr):
    t=np.zeros(len(T));f=t.copy();l=t.copy()
    for s,sg in(('l',1),('r',-1)):
        o=J[f'{a}_{s}.head'];u=J[f'{b}_{s}.head']-o;L=np.linalg.norm(u);u/=L;q=lado==s;r=c-o;tt=r@u/L;rad=r-np.outer(r@u,u);e=fr(s);e=nz(e-u*(e@u));lat=np.cross(e,u)*sg;nr=np.maximum(np.linalg.norm(rad,axis=1),1e-6);t[q]=tt[q];f[q]=(rad@e/nr)[q];l[q]=(rad@lat/nr)[q]
    return t,f,l
tu,fu,lu=limbo('upperarm','lowerarm',lambda s:J[f'hand_{s}.head']-J[f'lowerarm_{s}.head']); fy=lambda s:A([0,-1.,0]); tm,fm,lm=limbo('thigh','calf',fy); tp,fp,lp=limbo('calf','foot',fy)
bra=(ax>.19)&(z>1.10)&(hb('upperarm_l','upperarm_r')>.3); an=hb('lowerarm_l','lowerarm_r')>.5; mano=hb('hand_l','hand_r')>.5; mus_=hb('thigh_l','thigh_r'); pa=hb('calf_l','calf_r'); pier=mus_+pa+hb('foot_l','foot_r','ball_l','ball_r')
tor=(z>.87)&(z<1.56)&~an&~mano&~bra&(ax<.26)&(pier<.6)
M=np.full(len(T),'',dtype='U18')
M[tor&(nn[:,1]<.1)&(y<.04)&(z>1.275)&(z<1.425)&(ax<.215)]='pecho'
M[tor&(y<0)&(z>.90)&(z<=1.275)&(ax<.088)]='abdomen'
M[tor&(z>.97)&(z<=1.26)&(ax>=.088)&(y<.035)]='oblicuos'
M[tor&(y>=.035)&(nn[:,1]>-.35)&(z>1.10)&(z<1.37)&(ax>.022)]='dorsal'
M[tor&(y>.03)&(nn[:,1]>0)&(z>.985)&(z<=1.12)&(ax<.095)]='lumbar'
M[(tor|bra)&(y>.045)&(nn[:,1]>-.2)&(z>=1.24)&(ax<.03+np.clip((z-1.24)/.16,0,1)*.13)]='trapecio'
M[(z>1.40)&(z<1.545)&(y>.03)&(ax<.17)&(nn[:,2]>-.3)]='trapecio'
hom=((bra&(tu<.46))|((ax>.185)&(z>1.33)&(z<1.47)&~an))&(M!='trapecio')&~((M=='pecho')&(ax<.20))
M[hom]='hombro_lateral'; M[hom&(y<.006)]='hombro_anterior'; M[hom&(y>.104)]='hombro_posterior'
b=(hb('upperarm_l','upperarm_r')>.5)&(tu>=.42)&(tu<1.0)&(ax>.2); M[b&(fu>.05)]='biceps'; M[b&(fu<=.05)]='triceps'
M[an]='antebrazo'
g=(y>.045)&(z>.83)&(z<.995)&(ax<.21)&~mano; M[g]='gluteo'
q=(mus_>.5)&~g&(tm>.0)&(tm<.93)&~mano; M[q&(fm>-.25)]='cuadriceps'; M[q&(fm<=-.25)]='isquios'; M[q&(lm<-.72)&(tm<.62)&(fm<.55)]='aductor'
q=(pa>.5)&(tp>.03)&(tp<.70); M[q&(fp<.30)]='pantorrilla'
ed=defaultdict(list)
for i,t in enumerate(T.tolist()):
    for a,e in((0,1),(1,2),(2,0)): ed[tuple(sorted((t[a],t[e])))].append(i)
ve=[[] for _ in T]
for k in ed.values():
    for i in k: ve[i]+= [j for j in k if j!=i]
for _ in range(8):
    nu=M.copy()
    for i in range(len(T)):
        x=Counter(M[j] for j in ve[i]).most_common(1)
        if x and x[0][1]>=2 and x[0][0]!=M[i]: nu[i]=x[0][0]
    M=nu
# ---- short
Z0,Z1,ZB=.735,1.000,.968
bpy.ops.wm.read_factory_settings(use_empty=True)
bm=bmesh.new(); vs=[bm.verts.new(p) for p in P];
usa=(z>Z0-.06)&(z<Z1+.06)&~mano&~an&(ax<.30)
for t in T[usa]: bm.faces.new([vs[i] for i in t])
for zc,h in((Z1,1),(Z0,-1)): bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,zc),plane_no=(0,0,h),clear_outer=True)
bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,ZB),plane_no=(0,0,1))
bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS'); bmesh.ops.subdivide_edges(bm,edges=[e for e in bm.edges if e.calc_length()>.035],cuts=1,use_grid_fill=True); bmesh.ops.triangulate(bm,faces=bm.faces[:]); bm.normal_update(); bm.verts.ensure_lookup_table(); bm.verts.index_update()
O=A([v.co for v in bm.verts]); N0=A([v.normal for v in bm.verts]); vec=[[e.other_vert(v).index for e in v.link_edges] for v in bm.verts]; bor=A([v.is_boundary for v in bm.verts]); vb=[[e.other_vert(v).index for e in v.link_edges if e.is_boundary] for v in bm.verts]
Q=O.copy(); Fs=A([[v.index for v in f.verts] for f in bm.faces])
def norm(X):
    n=np.zeros_like(X); f=np.cross(X[Fs[:,1]]-X[Fs[:,0]],X[Fs[:,2]]-X[Fs[:,0]]); [np.add.at(n,Fs[:,k],f) for k in range(3)]; return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
for k in range(60):
    R=A([Q[vb[i] if bor[i] else vec[i]].mean(0) for i in range(len(Q))]); R[:,2]=np.where(bor|(np.abs(O[:,2]-ZB)<1e-4),O[:,2],.5*R[:,2]+.5*Q[:,2]); Q=Q*.4+R*.6
    if k%6==5:
        holg=.007+.011*np.clip((Z1-O[:,2])/(Z1-Z0),0,1); s=((Q-O)*N0).sum(1); Q+=N0*np.maximum(holg-s,0)[:,None]; Q[:,2]=np.where(bor,O[:,2],Q[:,2])
arb=cKDTree(P); di,ii=arb.query(O,k=3); k_=1/np.maximum(di,1e-5); k_/=k_.sum(1,keepdims=True); wq=(w[ii]*k_[:,:,None]).sum(1)
for _ in range(14): wq=A([.4*wq[i]+.6*wq[vec[i]].mean(0) for i in range(len(wq))])   # la tela reparte el movimiento: sin pliegues duros en la entrepierna
# la tela no se mueve con pesos propios: cada punto queda pegado a un lugar de la piel, a la distancia que tiene de pie (lo arma pose.py ya posado)
bv0=BVHTree.FromPolygons([tuple(x) for x in P],[tuple(map(int,t)) for t in T]); np_=np.zeros_like(P); f_=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); [np.add.at(np_,T[:,k],f_) for k in range(3)]; np_/=np.maximum(np.linalg.norm(np_,axis=1,keepdims=True),1e-12)
tri=[];bar=[]
for p_ in O:
    h_,_,k_,_=bv0.find_nearest(Vector(p_)); a_,b_,c_=P[T[k_]]; m_=np.linalg.lstsq(np.c_[a_,b_,c_],A(h_),rcond=None)[0]; m_=np.clip(m_,0,1); tri.append(T[k_]); bar.append(m_/m_.sum())
tri=A(tri);bar=A(bar); pe=(P[tri]*bar[:,:,None]).sum(1); no_=(np_[tri]*bar[:,:,None]).sum(1); no_/=np.linalg.norm(no_,axis=1,keepdims=True); off=np.clip(((Q-pe)*no_).sum(1),.006,.022)
ar=A([(i,j) for i in range(len(O)) for j in (vb[i] if bor[i] else vec[i])])
cen=Q[Fs].mean(1); cc=cKDTree(c[usa]); mus_s=M[usa][cc.query(O[Fs].mean(1))[1]]
pretina=cen[:,2]>ZB
dentro=((z>Z0+.03)&(z<Z1-.02)&~mano&~an&(ax<.30))|(z<.078)
vals=[(P,w,T[~dentro],M[~dentro],np.zeros((~dentro).sum(),int))]
vals.append((Q,wq,Fs,mus_s,np.where(pretina,2,1)))
# ---- zapatillas
def rigido(X,b):
    # la zapatilla se dobla en la base de los dedos, para poder pararse en puntas
    x=np.zeros((len(X),len(B))); s=b[-1]; to,pu=J[f'foot_{s}.head'],J[f'ball_{s}.head']; e=pu-to; e[2]=0; L=np.linalg.norm(e); t=np.clip((((X-to)@(e/L))-L+.012)/.030,0,1); t=t*t*(3-2*t); x[:,ix[f'ball_{s}']]=t; x[:,ix[b]]=1-t; return x
for s,sg in(('l',1),('r',-1)):
    pf=P[(P[:,2]<.092)&(P[:,0]*sg>0)]; pf=pf[(np.abs(pf[:,0])<.30)]; ce=pf.mean(0); ce[2]=.03
    X=pf.copy(); r=X-ce; r[:,2]=0; X+=r/np.maximum(np.linalg.norm(r,axis=1,keepdims=True),1e-6)*.010; X[:,2]=X[:,2]+.012; X=np.concatenate([X,np.c_[X[:,:2],np.full(len(X),-.004)][X[:,2]<.05]])
    h=ConvexHull(X); b2=bmesh.new(); mp={i:b2.verts.new(X[i]) for i in h.vertices}; [b2.faces.new([mp[i] for i in t]) for t in h.simplices]; bmesh.ops.recalc_face_normals(b2,faces=b2.faces[:])
    me=bpy.data.meshes.new('z'); b2.to_mesh(me); o=bpy.data.objects.new('z',me); bpy.context.collection.objects.link(o); m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=.009; m=o.modifiers.new('s','SMOOTH'); m.iterations=6; m.factor=.5; m=o.modifiers.new('t','TRIANGULATE')
    me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); U=A([v.co for v in me.vertices]); Ft=A([p.vertices[:] for p in me.polygons]); vals.append((U,rigido(U,'foot_'+s),Ft,np.full(len(Ft),''),np.full(len(Ft),3)))
    h2=ConvexHull(U[:,:2]); ct=U[h2.vertices][:,:2]; n=48; L=np.r_[0,np.cumsum(np.linalg.norm(np.roll(ct,-1,0)-ct,axis=1))]; tt=np.linspace(0,L[-1],n,False); cl=np.vstack([ct,ct[:1]]); co=np.stack([np.interp(tt,L,cl[:,k]) for k in(0,1)],1)
    for _ in range(3): co=(np.roll(co,1,0)+2*co+np.roll(co,-1,0))/4
    m0=co.mean(0); an_=[(.004,-.014),(.009,-.009),(.0095,.012),(.005,.018)]; V=[]
    for e,zz in an_: r=co-m0; V.append(np.c_[co+r/np.linalg.norm(r,axis=1,keepdims=True)*e,np.full(n,zz)])
    V.append(np.r_[m0,-.014][None]); V.append(np.r_[m0,.018][None]); V=np.concatenate(V); Fz=[]
    for k in range(3):
        for i in range(n): j=(i+1)%n; Fz+=[[k*n+i,k*n+j,(k+1)*n+j],[k*n+i,(k+1)*n+j,(k+1)*n+i]]
    for i in range(n): j=(i+1)%n; Fz+=[[4*n,j,i],[4*n+1,3*n+i,3*n+j]]
    vals.append((V,rigido(V,'foot_'+s),A(Fz),np.full(len(Fz),''),np.full(len(Fz),4)))
    # cordones
    bv=BVHTree.FromPolygons([tuple(x) for x in U],[tuple(map(int,x)) for x in Ft]); to=J[f'foot_{s}.head']; pu=J[f'ball_{s}.head']; di=pu-to; di[2]=0; di=nz(di); la=A([-di[1],di[0],0])
    for k in range(4):
        q0=A([to[0],to[1],0])+di*(.052+.020*k); ln=[]
        for e in np.linspace(-.026,.026,6):
            hit=bv.ray_cast(Vector((*(q0+la*e)[:2],.25)),Vector((0,0,-1)))[0]
            if hit: ln.append(A(hit)+[0,0,.0015])
        for a,e in zip(ln[:-1],ln[1:]):
            u=nz(e-a); v=nz(np.cross(u,[0,0,1.])); x=np.cross(v,u); V=[]; 
            for p in(a-u*.001,e+u*.001): V+=[p+(v*np.cos(t)*1.3+x*np.sin(t))*.0033 for t in np.linspace(0,2*np.pi,6,False)]
            Fz=[]; [Fz.extend([[i,(i+1)%6,6+(i+1)%6],[i,6+(i+1)%6,6+i]]) for i in range(6)]; V=A(V); vals.append((V,rigido(V,'foot_'+s),A(Fz),np.full(len(Fz),''),np.full(len(Fz),5)))
VV=[];WW=[];TT=[];MM=[];PP=[];n=0
for v,ww,t,m,p in vals: VV.append(v);WW.append(ww);TT.append(t+n);MM.append(m.astype('U18'));PP.append(p);n+=len(v)
Va=np.concatenate(VV).copy(); Va[:len(P)]=d['Pab'] if 'Pab' in d.files else P
np.savez_compressed('italo.npz',tela_ini=len(P),tela_tri=tri,tela_bar=bar,tela_off=off,tela_ar=ar,piel=T,mus_piel=M,Va=Va,V=np.concatenate(VV),W=np.concatenate(WW),T=np.concatenate(TT),mus=np.concatenate(MM),pieza=np.concatenate(PP),B=A(B),J=d['J'],agarre=d['agarre']); print('vertices',n,'caras',sum(map(len,TT)))
