# El muñeco de la app, mejorado para video: dedos que se doblan, antebrazo que gira parejo, bíceps que se hincha y músculos y fibras más marcados.
# Cambia `posa` en todos los módulos: sirve igual para las poses de acá y para los ejercicios de la app. Necesita italo.npz e italo_base.npz (LEEME.md)
import re
from ilustra import *
from mathutils import Matrix
from scipy.sparse.csgraph import dijkstra
BA=np.load(AQUI+'/italo_base.npz'); PB,TB=BA['P0'],BA['T']; NB=len(PB); DED=('index','middle','ring','pinky','thumb')
def _dedos():
    # las mismas cuentas de italo.py: qué punto es de cada dedo y cuánto sigue a cada falange
    src=open(AQUI+'/italo.py').read(); g=dict(np=np,json=json,math=math,os=os,Matrix=Matrix,Vector=Vector,cKDTree=cKDTree,coo_matrix=coo_matrix,dijkstra=dijkstra,A=np.array,nz=lambda v:v/np.linalg.norm(v),P=PB.copy(),T=TB,n=NB)
    a=src.index('# ---- dedos de la mano izquierda'); b=src.index('bpy.ops.wm.read_factory_settings'); exec(src[a:b],g); w=np.zeros((NB,len(g['B']))); ix=g['ix']
    for s in 'lr': w[:,ix['hand_'+s]]=BA['w'][:,[str(x) for x in BA['B']].index('hand_'+s)]
    g['w']=w; g['esp']=cKDTree(PB).query(PB*[-1,1,1])[1]; c=src.index('# ---- dedos\n'); d=src.index('# ---- puño'); exec(src[c:d],g); return g['w'],ix,{k:np.array(v) for k,v in g['J'].items()}
WD,IXD,JD=_dedos()
# cuánto se dobla cada falange respecto de la mano suelta del modelo (+ cierra, - estira) y cuánto se junta el pulgar
MANOS=dict(
 suelta=dict(index=(4,8,6),middle=(8,12,8),ring=(11,14,9),pinky=(13,15,9),thumb=(0,4,4)),
 apunta=dict(index=(2,-16,-14),middle=(46,58,34),ring=(54,62,36),pinky=(58,62,36),thumb=(14,-18,-22)),
 apoya=dict(index=(-10,-15,-12),middle=(-9,-16,-13),ring=(-9,-15,-12),pinky=(-8,-13,-10),thumb=(-12,-6,-4)),
 puno=dict(index=(52,62,40),middle=(50,62,42),ring=(52,62,42),pinky=(55,60,42),thumb=(16,-30,-35)))
def mano_forma(s,m):
    """puntos del modelo con la mano `s` en la forma m: un nombre de MANOS o (a, b, t) para ir de una a otra"""
    if isinstance(m,tuple): a,b,t=MANOS[m[0]],MANOS[m[1]],m[2]; g={f:tuple(x+(y-x)*t for x,y in zip(a[f],b[f])) for f in DED}
    else: g=MANOS[m]
    P=PB.copy(); j={k:v.copy() for k,v in JD.items() if k.split('_')[0] in DED and f'_{s}.' in k}; kn=nz(JD[f'pinky_01_{s}.head']-JD[f'index_01_{s}.head']); a=JD[f'middle_01_{s}.tail']-JD[f'middle_01_{s}.head']; c=JD[f'middle_03_{s}.tail']-JD[f'middle_03_{s}.head']; sg=np.sign(np.cross(a,c)@kn)
    for f in DED:
        for k in(3,2,1):
            r=A3(Matrix.Rotation(math.radians(g[f][k-1]),3,Vector(kn*sg))); h=j[f'{f}_0{k}_{s}.head'].copy(); q=WD[:,[IXD[f'{f}_0{i}_{s}'] for i in range(k,4)]].sum(1)[:,None]; P=P+q*((P-h)@r.T-(P-h))
            for i in range(k,4):
                for e in('head','tail'): j[f'{f}_0{i}_{s}.{e}']=(j[f'{f}_0{i}_{s}.{e}']-h)@r.T+h
    return P
EN_MANO={s:np.nonzero(BA['w'][:,[str(x) for x in BA['B']].index('hand_'+s)]>.02)[0] for s in 'lr'}
FORMA={'l':None,'r':None}      # la forma de cada mano en la próxima pose; None = puño de siempre
HINCHA=.10
# En una sentadilla profunda el muslo pasa de la horizontal y el cálculo de siempre lo daba vuelta de golpe:
# aquí el frente del muslo y de la canilla sale del plano de la pierna, que no cambia de lado.
import inspect
_f=inspect.getsource(pose.posa)
for _a,_b in(("gira(J[k+'.head']-J[t+'.head'],fr0,kn-hi,pr)","gira(J[k+'.head']-J[t+'.head'],fr0,kn-hi,np.cross(pl_,nz(kn-hi)))"),("gira(J[p+'.head']-J[k+'.head'],fr0,an-kn,pr)","gira(J[p+'.head']-J[k+'.head'],fr0,an-kn,np.cross(pl_,nz(an-kn)))"),("kn,an=ik(hi,tb,l1,l2,pr); ","kn,an=ik(hi,tb,l1,l2,pr); pl_=nz(np.cross(an-hi,pr)); ")):
    assert _f.count(_a)==1; _f=_f.replace(_a,_b)
_vieja=pose.posa; exec(_f.replace('def posa(','def posa_base(',1),pose.__dict__); _posa=pose.posa_base
def posa_(cadera,arriba,frente,manos,pies,**k):
    V,h,R=_posa(cadera,arriba,frente,manos,pies,**k); V0_=pose.V0; n0=int(TELA['ini'])
    # se rehace la piel de brazo, antebrazo y mano: el giro de la muñeca se reparte a lo largo del antebrazo en vez de torcerse en un solo lugar
    Vr=V0_.copy()
    if k.get('abiertas') is True or k.get('abiertas') in('l','r'):
        for s in 'lr':
            if k['abiertas'] is True or k['abiertas']==s: Vr[EN_MANO[s]]=pose.VAB[EN_MANO[s]]
    for s in 'lr':
        if FORMA[s]: d=mano_forma(s,FORMA[s])-BA['P']; e=EN_MANO[s]; Vr[e]=V0_[e]+d[e]
    for s in 'lr':
        u,f,hd=f'upperarm_{s}',f'lowerarm_{s}',f'hand_{s}'; q=np.nonzero((W0[:,IX[u]]+W0[:,IX[f]]+W0[:,IX[hd]])>1e-4)[0]; q=q[q<n0]; X=Vr[q]
        a,b,c=J[u+'.head'],J[f+'.head'],J[hd+'.head']; E1=h(u,b); W1=h(hd,c); S1=h(u,a); eje=nz(W1-E1); e0=nz(c-b)
        # antebrazo sin giro: el que sigue al brazo por el camino más corto
        x0=nz(b-a); x1=nz(E1-S1); ru=R[u]; v=ru@e0; cr=np.cross(v,eje); sn=np.linalg.norm(cr); R0_=(A3(Matrix.Rotation(math.atan2(sn,v@eje),3,Vector(cr/sn))) if sn>1e-6 else np.eye(3))@ru
        m=R[hd]@R0_.T; p=nz(np.cross(eje,[.3,.5,.8])); p2=m@p; p2=nz(p2-eje*(p2@eje)); tw=math.atan2(np.cross(p,p2)@eje,p@p2)
        if tw-TW.get(s,tw)>math.pi: tw-=2*math.pi
        if TW.get(s,tw)-tw>math.pi: tw+=2*math.pi
        t=np.clip((X-b)@(c-b)/((c-b)@(c-b)),0,1); t=.12+.88*t*t*(3-2*t); th=tw*t; Y=(X-b)@R0_.T; co,si=np.cos(th)[:,None],np.sin(th)[:,None]; Yr=Y*co+np.cross(np.broadcast_to(eje,Y.shape),Y)*si+eje*((Y@eje)[:,None])*(1-co)+E1
        # el bíceps se hincha al doblar el codo
        cod=math.acos(max(-1,min(1,float(x1@eje)))); Xu=X.copy(); tu=np.clip((X-a)@(b-a)/((b-a)@(b-a)),0,1); ej=a+np.outer(tu,b-a); rad=X-ej; fr=rad@A3([0,-1,0]); B_=np.exp(-((tu-.55)/.22)**2)*np.clip(fr/.035,0,1); Xu=X+rad*(B_*HINCHA*2.2*min(1,cod/2.1))[:,None]
        otros=np.zeros_like(X); w=W0[q]
        for bn in R:
            i=IX[bn]
            if w[:,i].any() and bn!=f: otros+=w[:,[i]]*(((Xu if bn==u else X)@R[bn].T)+(h(bn,np.zeros(3))))
        V[q]=otros+w[:,[IX[f]]]*Yr; TWN[s]=(s,tw)
    # hombros, codos, caderas y rodillas: se alisa la piel ya doblada y se le devuelve su relieve, girado con ella. Así no se hunde ni se quiebra
    # el giro de cada punto se mezcla con cuaterniones: con matrices, en una flexión profunda se daba vuelta de golpe
    X=Vr[:n0]; w=W0[:n0]; q={}; Q=np.zeros((n0,4))
    def quat(bn):
        if bn in q: return q[bn]
        x=A3(Matrix(R[bn].tolist()).to_quaternion()); pa=PADRE(bn); y=quat(pa) if pa in R else None
        q[bn]=-x if (y is not None and x@y<0) else x; return q[bn]
    for bn in R: Q+=w[:,[IX[bn]]]*quat(bn)
    Q/=np.maximum(np.linalg.norm(Q,axis=1,keepdims=True),1e-9); q0,qv=Q[:,:1],Q[:,1:]; giro=lambda d:d+2*np.cross(qv,np.cross(qv,d)+q0*d); a,b=X,V[:n0]
    for _ in range(14): a=.5*a+.5*(ADP@a); b=.5*b+.5*(ADP@b)
    Y=b+giro(X-a); V[:n0]+=DONDE[:,None]*(Y-V[:n0])
    V=tela(V); REG.update(p=(V,h,R)); return V,h,R
TW={}; TWN={}
def PADRE(b):
    n,_,l=b.rpartition('_') if b[-2:] in('_l','_r') else (b,'',''); p=dict(spine_01='pelvis',spine_02='spine_01',spine_03='spine_02',neck_01='spine_03',head='neck_01',thigh='pelvis',calf='thigh_',foot='calf_',ball='foot_',clavicle='spine_03',upperarm='clavicle_',lowerarm='upperarm_',hand='lowerarm_').get(n,'pelvis' if n!='pelvis' else '')
    return p+l if p.endswith('_') else p
ADP=vecinos(M['piel'],len(V0))[:int(M['tela_ini']),:int(M['tela_ini'])]
def _donde():
    # solo cerca de las articulaciones grandes; ni manos ni antebrazos ni cabeza
    X=V0[:int(M['tela_ini'])]; d=np.zeros(len(X))
    for s in 'lr':
        for b_,r in(('upperarm',.13),('lowerarm',.065),('thigh',.13),('calf',.085)): d=np.maximum(d,np.clip(1.35-np.linalg.norm(X-J[f'{b_}_{s}.head'],axis=1)/r,0,1))
    return d*(1-np.clip(grupo('hand')[:len(X)]*3,0,1))
DONDE=_donde()
import apoyo
for mo in list(sys.modules.values()):
    if getattr(mo,'posa',None) is _vieja: mo.posa=posa_
