# Paso 1b (versión mujer): esculpe el cuerpo de mujer desde el de Italo -> mujer_base.npz. Uso: python3 mujer.py
# Mismo diseño: las mismas caras, los mismos surcos y el mismo esqueleto. Cambian los anchos y cuánto músculo hay en cada parte, con metas medidas en personas (METAS).
import json, os, numpy as np
from scipy.spatial import ConvexHull
AQUI=os.path.dirname(os.path.abspath(__file__)); A=np.array; nz=lambda v:v/np.linalg.norm(v)
sua=lambda t:(lambda x:x*x*(3-2*x))(np.clip(t,0,1)); cam=lambda x,c,r:np.exp(-((x-c)/r)**2)
def curva(x,*p):
    # curva suave que pasa por los puntos (x,valor)
    X=A([a for a,_ in p],float); Y=A([b for _,b in p],float); x=np.clip(x,X[0],X[-1]); i=np.clip(np.searchsorted(X,x)-1,0,len(X)-2); return Y[i]+(Y[i+1]-Y[i])*sua((x-X[i])/(X[i+1]-X[i]))
def lee():
    d=np.load(AQUI+'/italo_base.npz'); return {k:d[k] for k in d.files}
# ---- medidas de un cuerpo de pie, en cm
def corte(P,T,o,e,cond):
    d=(P-o)@e; pts=[]
    for a,b in((0,1),(1,2),(2,0)):
        i,j=T[:,a],T[:,b]; c=(d[i]*d[j]<0)&cond[i]&cond[j]; t=d[i][c]/(d[i][c]-d[j][c]); pts.append(P[i][c]+(P[j][c]-P[i][c])*t[:,None])
    return np.concatenate(pts)
def per(q,e):
    e=nz(e); a=nz(np.cross(e,[0,1.,0] if abs(e[1])<.9 else [1.,0,0])); b=np.cross(e,a); return ConvexHull(np.c_[q@a,q@b]).area*100
def medidas(P,T,w,B,J):
    ix={b:i for i,b in enumerate(B)}; br=w[:,[i for i,b in enumerate(B) if b.split('_')[0] in('upperarm','lowerarm','hand')]].sum(1); iz=P[:,0]>0; z=A([0,0,1.]); r={}; tor=lambda zz:corte(P,T,A([0,0,zz]),z,br<.35)
    r['hombros, ancho']=P[(P[:,2]>1.25)&(P[:,2]<1.45)][:,0].max()*200
    for n,a,b,f in(('pecho',1.24,1.36,max),('bajo pecho',1.20,1.205,min),('cintura',1.02,1.20,min),('cadera',.84,.98,max)):
        p,zz=f((per(tor(x),z),x) for x in np.arange(a,b,.01)); r[n]=p; r[n+', ancho']=np.ptp(tor(zz)[:,0])*100; r[n+', altura']=zz*100
    def seg(n,a,b,ts,f=max):
        u=J[b+'_l.head']-J[a+'_l.head']; pes=w[:,[ix[a+'_l'],ix[b+'_l']]].sum(1)>.5; r[n]=f(per(corte(P,T,J[a+'_l.head']+u*t,u,pes&iz),u) for t in ts)
    L=np.linspace; seg('brazo','upperarm','lowerarm',L(.45,.75,7)); seg('antebrazo','lowerarm','hand',L(.15,.45,7)); seg('muñeca','lowerarm','hand',L(.85,.97,4),min); seg('muslo','thigh','calf',L(.25,.6,8)); seg('rodilla','thigh','calf',L(.9,1,4),min); seg('pantorrilla','calf','foot',L(.2,.45,6)); seg('tobillo','calf','foot',L(.8,.95,4),min)
    r['cuello']=per(corte(P,T,A([0,0,1.515]),z,w[:,ix['neck_01']]>.2),z); return r
# ---- metas: medida de Italo x (mujer/hombre del estudio) / (altura mujer/hombre), porque los dos cuerpos se dibujan igual de altos
ALT=.928
METAS={'hombros, ancho':(450/510,'ANSUR II'),'cadera, ancho':(353/344,'ANSUR II'),'cintura':(73/85.7,'Ferrari 2022'),'cadera':(98.3/100.4,'Ferrari 2022'),'brazo':((30.7/38.7+29.5/35.6)/2,'Ferrari 2022'),'muslo':(56.1/61.1,'Ferrari 2022')}
def esculpe(d):
    B=[str(b) for b in d['B']]; ix={b:i for i,b in enumerate(B)}; w=d['w']; J={k:A(v) for k,v in json.loads(str(d['J'])).items()}; AG=json.loads(str(d['agarre'])); T=d['T']; N={}
    sg=lambda s:1 if s=='l' else -1
    # ---- el tronco cambia por alturas: ancho, frente y espalda por separado
    def tronco(p):
        x,y,z=p.T; yc=.035
        sx=curva(z,(.80,1.05),(.90,1.10),(.96,1.10),(1.03,.98),(1.10,.90),(1.16,.855),(1.24,.835),(1.32,.865),(1.385,.940),(1.45,.84),(1.52,.80),(1.60,.86))
        fr=curva(z,(.88,1.0),(1.00,.94),(1.09,.90),(1.20,.90),(1.30,.93),(1.42,.90),(1.52,.86),(1.60,.93)); at=curva(z,(.84,1.05),(.93,1.04),(1.01,.98),(1.10,.92),(1.25,.90),(1.38,.90),(1.47,.86),(1.60,.92))
        q=y-yc; dz=.016*cam(z,1.08,.10); caida=-.014*sua((z-1.35)/.12)*sua((1.57-z)/.09)*sua((np.abs(x)-.015)/.08)      # trapecio más bajo, repartido para no aplastar la clavícula
        return np.c_[x*sx,yc+np.where(q<0,q*fr,q*at),z+dz+caida]
    def hueso(p,b):
        a,s=b[:-2],b[-1]; g=sg(s); h=J[b+'.head']; c={'upperarm':'lowerarm','lowerarm':'hand','thigh':'calf','calf':'foot'}.get(a)
        if a in('upperarm','lowerarm','thigh','calf'):
            u=J[f'{c}_{s}.head']-h; u1=N[f'{c}_{s}.head']-N[b+'.head']; t=(p-h)@u/(u@u); r=p-h-np.outer(t,u); 
            k={'upperarm':curva(t,(0,.87),(.35,.86),(.65,.855),(1,.90)),'lowerarm':curva(t,(0,.90),(.3,.87),(.7,.88),(1,.93)),'thigh':curva(t,(0,1.04),(.25,.995),(.5,.945),(.75,.90),(1,.90)),'calf':curva(t,(0,.90),(.3,.90),(.6,.91),(1,.93))}[a]
            return N[b+'.head']+np.outer(t,u1)+r*k[:,None]
        k={'hand':.95,'foot':.95,'ball':.95}[a]; o='foot_'+s if a=='ball' else b; q=(p-J[o+'.head'])*[k,k,1 if a!='hand' else k]; return N[o+'.head']+q
    # ---- esqueleto: hombros más angostos, caderas algo más anchas, rodillas y tobillos un poco más juntos
    mv={'upperarm':(-.0135,0,-.010),'lowerarm':(-.0150,0,-.010),'hand':(-.0165,0,-.010),'thigh':(.0050,0,0),'calf':(-.0010,0,0),'foot':(-.0070,0,0)}
    for k,v in J.items():
        b=k.rsplit('.',1)[0]; a=b[:-2]
        if a in mv and k.endswith('.head'): N[k]=v+A(mv[a])*[sg(b[-1]),1,1]
    def cabeza(p):
        x,y,z=p.T; o=J['head.head']; m=1-.11*sua((1.66-z)/.10); X=x*.975*m; e=np.abs(X)-.070; X=np.sign(X)*np.where(e>0,.070+e*.75,np.abs(X)); return np.c_[X,o[1]+(y-o[1])*.97,o[2]+(z-o[2])*1.0]
    def lleva(p,b):
        if b=='head': return cabeza(p)
        a=b[:-2]
        if a in('upperarm','lowerarm','thigh','calf','hand','foot','ball'): return hueso(p,b)
        if a in('index_01','index_02','index_03','middle_01','middle_02','middle_03','ring_01','ring_02','ring_03','pinky_01','pinky_02','pinky_03','thumb_01','thumb_02','thumb_03'): return hueso(p,'hand_'+b[-1])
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
def normales(P,T):
    n=np.zeros_like(P); f=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); [np.add.at(n,T[:,k],f) for k in range(3)]; return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
def detalles(P,T,w,ix):
    x,y,z=P.T; ax=np.abs(x); s=np.sign(x); D=np.zeros_like(P); n=normales(P,T); br=w[:,[i for b,i in ix.items() if b.split('_')[0] in('upperarm','lowerarm','hand')]].sum(1)
    fr=sua((-.02-y)/.03)*(1-sua((br-.2)/.4))
    tr=1-sua((br-.2)/.4)
    # busto: dos volúmenes redondos en la parte baja del pectoral, con el borde de abajo marcado
    baja=.026*fr*cam(z,1.268,.042)*sua((.17-ax)/.05); D[:,2]-=baja; z=z-baja
    r=np.sqrt(((ax-.073)/.074)**2+(np.where(z<1.268,(z-1.268)/.058,(z-1.268)/.105))**2); D[:,1]-=fr*.024*np.clip(1-r**2,0,1)**.9; z=z+baja
    D[:,1]+=fr*.010*cam(z,1.385,.04)*sua((.20-ax)/.05)      # pectoral de arriba más plano
    # glúteo redondo, más alto y hacia atrás
    r=np.sqrt(((ax-.082)/.105)**2+((z-.915)/.105)**2); D[:,1]+=.010*np.clip(1-r**2,0,1)*sua((y-.03)/.04)*tr
    # cadera: el costado sale en una curva seguida, de la cintura al muslo
    D[:,0]+=s*tr*sua((ax-.10)/.07)*(.0165*cam(z,.905,.085)+.004*cam(z,.80,.10))
    # cuádriceps menos abultado cerca de la rodilla
    D[:,0]-=s*tr*.010*cam(z,.655,.07)*sua((ax-.16)/.04)
    return D
if __name__=='__main__':
    d=lee(); B=[str(b) for b in d['B']]; J={k:A(v) for k,v in json.loads(str(d['J'])).items()}; X,N,ag=esculpe(d)
    np.savez_compressed(AQUI+'/mujer_base.npz',**X,T=d['T'],w=d['w'],B=d['B'],J=json.dumps({k:v.tolist() for k,v in N.items()}),agarre=json.dumps(ag))
    a=medidas(d['P0'],d['T'],d['w'],B,J); b=medidas(X['P0'],d['T'],d['w'],B,N); mal=0
    print(f'alto {X["P0"][:,2].max():.3f}')
    for k in a:
        m=a[k]*METAS[k][0]/ALT if k in METAS else None; e=(b[k]/m-1)*100 if m else 0; mal+=abs(e)>3; print(f'{k:20s} Italo {a[k]:6.1f}  mujer {b[k]:6.1f}  ({b[k]/a[k]:.3f})'+(f'  meta {m:6.1f}  {e:+.1f} %  {METAS[k][1]}' if m else ''))
    for n,p,q in(('brazo','upperarm','lowerarm'),('antebrazo','lowerarm','hand'),('muslo','thigh','calf'),('pierna','calf','foot')):      # los huesos conservan su largo (Keogh 2008)
        L=[np.linalg.norm(j[q+'_l.head']-j[p+'_l.head'])*100 for j in(J,N)]; e=(L[1]/L[0]-1)*100; mal+=abs(e)>1; print(f'hueso, {n:13s} Italo {L[0]:6.1f}  mujer {L[1]:6.1f}  {e:+.1f} %')
    print('MEDIDAS OK' if not mal else f'{mal} medidas fuera de la meta (3 %; huesos, 1 %)')
