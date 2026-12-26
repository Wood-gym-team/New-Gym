# Paso 1b (versión mujer): esculpe el cuerpo de mujer desde el de Italo -> mujer_base.npz. Uso: python3 mujer.py   (después de ropa.py, que dice qué músculo es cada parte)
# Mismo diseño: sale de las mismas caras y del mismo esqueleto. Primero se suaviza el relieve de los músculos y después se le da la forma de una atleta de gimnasio natural (Franco, 2026-12-26): delgada arriba y con volumen en glúteos y piernas.
import json, os, numpy as np
from scipy.sparse import coo_matrix, diags
from scipy.sparse.linalg import spsolve
from scipy.spatial import ConvexHull
AQUI=os.path.dirname(os.path.abspath(__file__)); A=np.array; nz=lambda v:v/np.linalg.norm(v)
sua=lambda t:(lambda x:x*x*(3-2*x))(np.clip(t,0,1)); cam=lambda x,c,r:np.exp(-((x-c)/r)**2); sg=lambda s:1 if s=='l' else -1
# ==== CONTROLES: lo que se toca para corregir la forma. Medidas en cm sobre 1,75 m de alto
# tronco por alturas: alto, ancho, cuánto sale hacia adelante y hacia atrás (sin busto ni la redondez del glúteo, que van en VOLUMEN)
TRONCO=[(80,40.2,8.6,10.6),(84,41.8,9.0,13.6),(88,42.4,9.0,15.6),(92,40.9,8.9,15.7),(96,36.8,9.2,13.9),(100,31.2,9.7,10.8),(104,26.5,9.7,8.8),(108,24.5,9.7,8.2),(112,24.4,9.6,8.4),(116,25.6,9.4,9.1),(120,26.6,9.1,9.9),(124,27.4,9.0,10.6),(128,28.0,8.9,11.1),(132,28.6,8.2,11.3)]
ARRIBA=dict(ancho=[(1.32,None),(1.385,.82),(1.44,.80),(1.48,.76),(1.52,.78),(1.60,.86)],frente=[(1.32,None),(1.40,.74),(1.50,.80),(1.60,.93)],atras=[(1.32,None),(1.40,.66),(1.47,.68),(1.54,.80),(1.60,.92)],trapecio=.015)      # hombros y cuello: proporción del cuerpo de Italo (None = sigue lo de abajo); trapecio: cuánto baja, en metros, para que el cuello salga de un hombro recto
# brazos y piernas a lo largo del hueso, de 0 (arriba) a 1 (abajo): contorno en cm, o proporción del cuerpo de Italo si es menor que 2
MIEMBROS={'upperarm':[(0,.70),(.25,.66),(.42,27.6),(.58,26.6),(.80,24.2),(1,22.8)],'lowerarm':[(0,22.8),(.22,23.6),(.60,19.),(.92,15.4)],'thigh':[(0,1.04),(.20,68.8),(.35,67.6),(.50,64.),(.65,57.4),(.80,48.4),(1,38.)],'calf':[(0,38.),(.10,35.6),(.24,36.8),(.32,37.4),(.45,35.),(.57,30.6),(.70,25.6),(.87,20.8)]}
AFUERA={'calf':[(0,0),(.10,-.3),(.24,-1.),(.42,-.8),(.65,-.3),(.85,0)]}      # cuánto se corre hacia afuera el bulto, en cm: sin esto la pantorrilla parte con un escalón bajo la rodilla
MANO,PIE=.90,(.95,.84)      # el pie, a lo largo y a lo ancho
HUESOS={'upperarm':(-.039,0,0),'lowerarm':(-.041,0,0),'hand':(-.043,0,0),'thigh':(.002,0,0),'calf':(-.017,0,0),'foot':(-.028,0,0)}      # cuánto se corre cada articulación, en metros
# relieve: cuánto queda de los surcos y de los bultos de cada músculo (1 = como el de Italo)
RELIEVE={'abdomen':(.08,.30),'oblicuos':(.30,.30),'pecho':(.08,.15),'clavicula':(1.,.80),'trapecio':(.45,.42),'dorsal':(.50,.50),'lumbar':(.70,.75),'hombro':(.55,.62),'biceps':(.55,.58),'triceps':(.55,.58),'antebrazo':(.50,.55),'gluteo':(.30,.55),'cuadriceps':(.65,.68),'isquios':(.60,.68),'aductor':(.45,.60),'pantorrilla':(.50,.58),'rodilla':(.30,.45),'':(.45,.65)}
LINEAS=1.1      # abdomen: las líneas que bajan (la del medio y las de los costados) quedan; los cortes de lado a lado, casi nada
VOLUMEN=dict(busto=.031,gluteo=.022,cadera=.006)
def curva(x,*p):
    # curva suave que pasa por los puntos (x,valor)
    X=A([a for a,_ in p],float); Y=A([b for _,b in p],float); x=np.clip(x,X[0],X[-1]); i=np.clip(np.searchsorted(X,x)-1,0,len(X)-2); return Y[i]+(Y[i+1]-Y[i])*sua((x-X[i])/(X[i+1]-X[i]))
def fino(d):
    # cada cara se parte en 4 y se redondea (Loop, 1987): en un cuerpo de formas suaves se notarían las caras grandes. Las 4 van seguidas, para saber de cuál salió cada una
    T,n=d['T'],len(d['P']); e=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]); u,k=np.unique(np.sort(e,1),axis=0,return_inverse=True); k=k.ravel(); m=len(u); op=np.concatenate([T[:,2],T[:,0],T[:,1]]); g=np.bincount(u.ravel(),minlength=n); b=np.where(g>3,3/(8*g),3/16)
    I=[np.arange(n),u[:,0],u[:,1],n+np.arange(m),n+np.arange(m),n+k]; JJ=[np.arange(n),u[:,1],u[:,0],u[:,0],u[:,1],op]; V=[1-g*b,b[u[:,0]],b[u[:,1]],np.full(m,3/8),np.full(m,3/8),np.full(len(k),1/8)]
    S=coo_matrix((np.concatenate(V),(np.concatenate(I),np.concatenate(JJ))),shape=(n+m,n)).tocsr(); q=len(T); x,y,z=n+k[:q],n+k[q:2*q],n+k[2*q:]; a,c,h=T.T
    return dict(d,**{i:S@d[i] for i in('P0','Pab','P','w')},T=np.stack([a,x,z,x,c,y,z,y,h,x,y,z],1).reshape(-1,3))
# ---- medidas de un cuerpo de pie, en cm
def corte(P,T,o,e,cond):
    d=(P-o)@e; pts=[]
    for a,b in((0,1),(1,2),(2,0)):
        i,j=T[:,a],T[:,b]; c=(d[i]*d[j]<0)&cond[i]&cond[j]; t=d[i][c]/(d[i][c]-d[j][c]); pts.append(P[i][c]+(P[j][c]-P[i][c])*t[:,None])
    return np.concatenate(pts)
def per(q,e):
    e=nz(e); a=nz(np.cross(e,[0,1.,0] if abs(e[1])<.9 else [1.,0,0])); b=np.cross(e,a); return ConvexHull(np.c_[q@a,q@b]).area*100
def grupo(w,ix,*n): return w[:,[i for b,i in ix.items() if b.split('_')[0] in n]].sum(1)
def medidas(P,T,w,B,J):
    ix={b:i for i,b in enumerate(B)}; br=grupo(w,ix,'upperarm','lowerarm','hand'); iz=P[:,0]>0; z=A([0,0,1.]); r={}; tor=lambda zz:corte(P,T,A([0,0,zz]),z,br<.35)
    h,c=J['upperarm_l.head'],J['lowerarm_l.head']; u=nz(c-h); t=(P-h)@u/np.linalg.norm(c-h); fuera=nz(A([1.,0,0])-u*u[0]); m=(br>.5)&iz&(t>0)&(t<.4)
    r['hombros, ancho']=2*(h[0]+((P[m]-h)@fuera).max())*100      # como se mide a una persona: con los brazos abajo, de lado a lado de los deltoides
    for n,a,b,f in(('pecho',1.22,1.34,max),('bajo pecho',1.185,1.19,min),('cintura',1.02,1.18,min),('cadera',.84,.98,max)):
        p,zz=f((per(tor(x),z),x) for x in np.arange(a,b,.01)); r[n]=p; r[n+', ancho']=np.ptp(tor(zz)[:,0])*100; r[n+', altura']=zz*100
    def seg(n,a,b,ts,f=max):
        u=J[b+'_l.head']-J[a+'_l.head']; pes=w[:,[ix[a+'_l'],ix[b+'_l']]].sum(1)>.5; r[n]=f(per(corte(P,T,J[a+'_l.head']+u*t,u,pes&iz),u) for t in ts)
    L=np.linspace; seg('brazo','upperarm','lowerarm',L(.45,.75,7)); seg('antebrazo','lowerarm','hand',L(.15,.45,7)); seg('muñeca','lowerarm','hand',L(.85,.97,4),min); seg('muslo','thigh','calf',L(.25,.6,8)); seg('rodilla','thigh','calf',L(.9,1,4),min); seg('pantorrilla','calf','foot',L(.2,.45,6)); seg('tobillo','calf','foot',L(.8,.92,4),min)
    r['cuello']=per(corte(P,T,A([0,0,1.515]),z,w[:,ix['neck_01']]>.2),z); return r
# ---- metas: lo que mide una mujer en los estudios, llevado a 1,75 m, y cuánto se corre a propósito. Las de Ferrari son levantadoras de potencia: arriba y en la cintura hay que bajar de ahí; lo que se sube abajo es criterio, por pedido de Franco
ALT=1.749/1.629      # el muñeco mide 1,749 m; la mujer promedio de ANSUR II, 1,629
METAS={'hombros, ancho':(45.0,-.05,'ANSUR II'),'brazo':((30.7+29.5)/2,-.08,'Ferrari 2022'),'cintura':(73.0,-.14,'Ferrari 2022'),'cadera':(98.3,.08,'Ferrari 2022'),'cadera, ancho':(35.3,.11,'ANSUR II'),'muslo':(56.1,.12,'Ferrari 2022')}
# ---- relieve
def alisa(P,T,fijo,largo):
    # la superficie sin las formas más angostas que `largo` (metros). fijo: 1 = no se toca (cabeza, manos y pies)
    n=len(P); a,b,c=P[T].transpose(1,0,2); I,JJ,V=[],[],[]; ar=np.linalg.norm(np.cross(b-a,c-a),axis=1)/2
    for i,j,k in((0,1,2),(1,2,0),(2,0,1)):
        u=P[T[:,i]]-P[T[:,k]]; v=P[T[:,j]]-P[T[:,k]]; ct=np.clip((u*v).sum(1)/np.maximum(np.linalg.norm(np.cross(u,v),axis=1),1e-9),-.2,6)/2; x,y=T[:,i],T[:,j]; I+=[x,y,x,y]; JJ+=[y,x,x,y]; V+=[-ct,-ct,ct,ct]
    L=coo_matrix((np.concatenate(V),(np.concatenate(I),np.concatenate(JJ))),shape=(n,n)).tocsr(); m=np.bincount(T.ravel(),np.repeat(ar/3,3),n); K=diags(m*(1+400*fijo)); return spsolve((K+(largo/(2*np.pi))**4*(L@diags(1/m)@L)).tocsc(),K@P)
def reparte(v,T,n,k=30):
    # de caras a vértices, y emparejado para que no se note dónde cambia
    c=np.maximum(np.bincount(T.ravel(),minlength=n),1)[:,None]; v=A(v,float)
    for _ in range(k+1): x=np.zeros((n,v.shape[1])); [np.add.at(x,T[:,i],v if len(v)==len(T) else v[T].mean(1)) for i in range(3)]; v=x/c
    return v
def suaviza(d,w,ix):
    P,T=d['P0'],d['T']; M=np.repeat(np.load(AQUI+'/italo.npz')['mus_piel'],4); x,y,z=P[T].mean(1).T; M[(z>.44)&(z<.60)&((M=='')|(z<.585))]='rodilla'; M[(M=='')|(M=='pecho')]=np.where((z>1.395)&(z<1.47)&(y<.035)&(np.abs(x)<.18)&(np.abs(x)>.02),'clavicula',M)[(M=='')|(M=='pecho')]
    q=reparte([RELIEVE['hombro' if m.startswith('hombro') else m] for m in M.tolist()],T,len(P)); ab=reparte((M=='abdomen')[:,None],T,len(P),15)[:,0]; fijo=sua((grupo(w,ix,'hand','index','middle','ring','pinky','thumb','head','foot','ball')-.15)/.6)
    X1=alisa(P,T,fijo,.055); X2=alisa(P,T,fijo,.17); D=q[:,[1]]*(X1-X2)+q[:,[0]]*(P-X1)
    v=np.nonzero(ab>.02)[0]; f=np.nonzero((P[:,1]<0)&(P[:,2]>.90)&(P[:,2]<1.28)&(np.abs(P[:,0])<.11))[0]; k=np.exp(-((P[v,None,0]-P[None,f,0])/.007)**2-((P[v,None,2]-P[None,f,2])/.045)**2); D[v]+=LINEAS*ab[v,None]*(k@(P-X2)[f]/k.sum(1,keepdims=True)); return X2+D-P
def esculpe(d):
    B=[str(b) for b in d['B']]; ix={b:i for i,b in enumerate(B)}; w=d['w']; J={k:A(v) for k,v in json.loads(str(d['J'])).items()}; AG=json.loads(str(d['agarre'])); T=d['T']; N={}
    S=suaviza(d,w,ix); d=dict(d,**{k:d[k]+S for k in('P0','Pab','P')}); br=grupo(w,ix,'upperarm','lowerarm','hand')
    # ---- el tronco cambia por alturas: ancho, frente y espalda por separado, hasta calzar con TRONCO
    yc=.035; R=[]
    for z,an,fr,at in TRONCO:
        c=corte(d['P0'],T,A([0,0,z/100]),A([0,0,1.]),br<.35); R.append((z/100,an/100/np.ptp(c[:,0]),(fr/100+yc)/(yc-c[:,1].min()),(at/100-yc)/(c[:,1].max()-yc)))
    pasa=lambda i,k:[(r[0],r[i]) for r in R]+[(z,v) for z,v in ARRIBA[k] if v]
    def tronco(p):
        x,y,z=p.T; sx,fr,at=curva(z,*pasa(1,'ancho')),curva(z,*pasa(2,'frente')),curva(z,*pasa(3,'atras')); q=y-yc; X=x*sx; ax=np.abs(X); return np.c_[X,yc+np.where(q<0,q*fr,q*at),z-ARRIBA['trapecio']*sua((ax-.045)/.03)*(1-sua((ax-.085)/.065))*sua((z-1.395)/.05)]
    K={}
    for a,c in(('upperarm','lowerarm'),('lowerarm','hand'),('thigh','calf'),('calf','foot')):
        h=J[a+'_l.head']; u=J[c+'_l.head']-h; pes=(w[:,[ix[b+'_l'] for b in(('upperarm','lowerarm','hand') if 'arm' in a else ('thigh','calf','foot'))]].sum(1)>.5)&(d['P0'][:,0]>0); K[a]=[(t,v if v<2 else v/per(corte(d['P0'],T,h+u*t,u,pes),u)) for t,v in MIEMBROS[a]]
    def hueso(p,b):
        a,s=b[:-2],b[-1]; h=J[b+'.head']; c={'upperarm':'lowerarm','lowerarm':'hand','thigh':'calf','calf':'foot'}.get(a)
        if a in MIEMBROS:
            u=J[f'{c}_{s}.head']-h; u1=N[f'{c}_{s}.head']-N[b+'.head']; t=(p-h)@u/(u@u); r=p-h-np.outer(t,u); return N[b+'.head']+np.outer(t,u1)+r*curva(t,*K[a])[:,None]+(np.outer(curva(t,*AFUERA[a]),[sg(s)/100,0,0]) if a in AFUERA else 0)
        if a=='hand': return N[b+'.head']+(p-h)*MANO
        o=J['foot_'+s+'.head']; e=J['ball_'+s+'.head']-o; e=nz(e*[1,1,0]); l=A([-e[1],e[0],0]); q=p-o; return N['foot_'+s+'.head']+np.outer(q@e,e)*PIE[0]+np.outer(q@l,l)*PIE[1]+q*[0,0,1]
    # ---- esqueleto: los huesos conservan su largo (Keogh 2008); cambian de lugar hombros, rodillas y tobillos
    for k,v in J.items():
        b=k.rsplit('.',1)[0]; a=b[:-2]
        if a in HUESOS and k.endswith('.head'): N[k]=v+A(HUESOS[a])*[sg(b[-1]),1,1]
    def cabeza(p):
        x,y,z=p.T; o=J['head.head']; m=1-.11*sua((1.66-z)/.10); X=x*.975*m; e=np.abs(X)-.070; X=np.sign(X)*np.where(e>0,.070+e*.75,np.abs(X)); return np.c_[X,o[1]+(y-o[1])*.97,z]
    def lleva(p,b):
        a=b[:-2]
        if b=='head': return cabeza(p)
        if a in('upperarm','lowerarm','thigh','calf','hand','foot','ball'): return hueso(p,b)
        if a.split('_')[0] in('index','middle','ring','pinky','thumb'): return hueso(p,'hand_'+b[-1])
        return tronco(p)
    for k,v in J.items():
        if k in N: continue
        b,e=k.rsplit('.',1); a=b[:-2]; sig={'clavicle':'upperarm','upperarm':'lowerarm','lowerarm':'hand','thigh':'calf','calf':'foot'}.get(a)
        N[k]=N[f'{sig}_{b[-1]}.head'].copy() if e=='tail' and sig else lleva(v[None],b)[0]
    def cuerpo(P):
        Q=np.zeros_like(P)
        for b,i in ix.items():
            m=w[:,i]>0
            if m.any(): Q[m]+=w[m][:,[i]]*lleva(P[m],b)
        return Q
    X={k:cuerpo(d[k]) for k in('P0','Pab','P')}
    # ---- busto y glúteos: volumen nuevo, igual en las tres versiones (de pie, mano abierta, puño)
    D=detalles(X['P0'],T,w,ix)
    for k in X: X[k]=X[k]+D
    zmin=X['P0'][:,2].min()
    for k in X: X[k][:,2]-=zmin
    for k in N: N[k]=N[k]-[0,0,zmin]
    ag={}
    for s in 'lr':
        o=lambda q:(hueso(A(q)[None],'hand_'+s)[0]-[0,0,zmin]).tolist(); ag[s]=dict(AG[s],centro=o(AG[s]['centro']),abierta=dict(AG[s]['abierta'],centro=o(AG[s]['abierta']['centro'])))
    return X,N,ag
def detalles(P,T,w,ix):
    x,y,z=P.T; ax=np.abs(x); s=np.sign(x); D=np.zeros_like(P); br=grupo(w,ix,'upperarm','lowerarm','hand'); tr=1-sua((br-.2)/.4); fr=sua((-.01-y)/.03)*tr
    # busto: dos volúmenes redondos, con el borde de abajo marcado
    r=np.sqrt(((ax-.064)/.066)**2+(np.where(z<1.262,(z-1.262)/.052,(z-1.262)/.090))**2); D[:,1]-=fr*VOLUMEN['busto']*np.clip(1-r**2,0,1)**.9
    # el esternón: sobre el busto el pecho es casi parejo, sin el surco entre los pectorales
    D[:,1]-=.012*fr*np.exp(-(x/.028)**2)*sua((z-1.28)/.03)*(1-sua((z-1.375)/.03))
    # glúteo redondo, alto y hacia atrás
    r=np.sqrt(((ax-.082)/.105)**2+(np.where(z<.89,(z-.89)/.088,(z-.89)/.120))**2); D[:,1]+=VOLUMEN['gluteo']*np.clip(1-r**2,0,1)**.8*sua((y-.03)/.04)*tr
    # cadera: el costado sale en una curva seguida, de la cintura al muslo
    D[:,0]+=s*tr*sua((ax-.10)/.07)*VOLUMEN['cadera']*cam(z,.89,.09); return D
if __name__=='__main__':
    d=np.load(AQUI+'/italo_base.npz'); o={k:d[k] for k in d.files}; d=fino(o); B=[str(b) for b in d['B']]; J={k:A(v) for k,v in json.loads(str(d['J'])).items()}; X,N,ag=esculpe(d)
    np.savez_compressed(AQUI+'/mujer_base.npz',**X,T=d['T'],w=d['w'],B=d['B'],J=json.dumps({k:v.tolist() for k,v in N.items()}),agarre=json.dumps(ag))
    a=medidas(o['P0'],o['T'],o['w'],B,J); b=medidas(X['P0'],d['T'],d['w'],B,N); mal=0
    print(f'alto {X["P0"][:,2].max():.3f}')
    for k in a:
        m=METAS[k][0]*ALT*(1+METAS[k][1]) if k in METAS else None; e=(b[k]/m-1)*100 if m else 0; mal+=abs(e)>3; print(f'{k:20s} Italo {a[k]:6.1f}  mujer {b[k]:6.1f}'+(f'  meta {m:6.1f}  {e:+.1f} %   ({METAS[k][2]}: {METAS[k][0]*ALT:.1f}, corrida {METAS[k][1]*100:+.0f} %)' if m else ''))
    for n,p,q in(('brazo','upperarm','lowerarm'),('antebrazo','lowerarm','hand'),('muslo','thigh','calf'),('pierna','calf','foot')):      # los huesos conservan su largo (Keogh 2008)
        L=[np.linalg.norm(j[q+'_l.head']-j[p+'_l.head'])*100 for j in(J,N)]; e=(L[1]/L[0]-1)*100; mal+=abs(e)>1; print(f'hueso, {n:13s} Italo {L[0]:6.1f}  mujer {L[1]:6.1f}  {e:+.1f} %')
    print('MEDIDAS OK' if not mal else f'{mal} medidas fuera de la meta (3 %; huesos, 1 %)')
