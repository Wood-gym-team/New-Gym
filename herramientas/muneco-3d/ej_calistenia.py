# Calistenia: el propio cuerpo en barra, suelo, banco y anillas
from ej_casa import *
from ej_casa import _hombros_en,_flexion
from ej_tiron2 import *
from ej_tiron2 import _dominada,_barra_fija,_colgado
from ej_empuje3 import _fondos
from ej_sentadilla import _una,_frente
from scipy.interpolate import PchipInterpolator
def _cajon(E,y,z,w=.62,f=.46,x=0): caja((x,y,z/2),(w,f,z-.004),E['marco'],bis=.015); caja((x,y,z-.014),(w-.02,f-.02,.022),E['goma'],bis=.006)
# ---------- en la barra
def dominadas_anchas(k): E,V,h,R,M=_dominada(k,'dominadas_anchas',.46,RECTO,(.9,.12,-1)); _barra_fija(E,.46); return dict(az=150,el=6)
def dominadas_negativas(k):
    # k = 0 es arriba: se trabaja solo la bajada; para subir de nuevo está el cajón
    E,V,h,R,M=_dominada(1-k,'dominadas_negativas',.34,RECTO,(.9,.1,-1)); _barra_fija(E,.34); _cajon(E,-.42,.55,w=.56,f=.40); return dict(az=138,el=7)
def dominada_arquera(k):
    # sube hacia la mano izquierda; el otro brazo queda casi estirado y solo acompaña
    E=equipo(); zb=2.18; X=.50; cad=A3([0,0,1.3]); inc=L(0,-12,k); M=dict(l=((X,0,zb),(1,0,0),L((.9,.2,-1),(.35,.1,-1),k)),r=((-X,0,zb),(-1,0,0),(-.9,.3,-1)))
    for i in range(6):
        V,h,R,_=posar(M,lambda h,R:lados(lambda s:pie(h,s,(SG[s]*.03,-.06,-1),(0,L(.55,.75,k),-1),pf=28)),n=2,calla=i<5,cadera=cad,arriba=UP(inc),frente=(0,-1,0),curva=(0,-2,-3),cuello=(-2,L(-4,-2,k)),hombro=dict(l=L(.30,.0,k),r=L(.30,.20,k)),encoge=dict(l=L(.14,-.06,k),r=L(.14,.06,k)))
        l,r=hombro_de(h,'l'),hombro_de(h,'r'); q=(l+r)/2; w=abs(l[0]-r[0])/2; z0=math.sqrt(alcance(4)**2-(X-w)**2); ab=L(z0,.165,k); y=L(.005,.13,k); sx=math.sqrt(max(alcance(12)**2*(1-.17*k)-ab**2-y*y,0))-(X-w); cad=cad+A3([max(sx,0)*suave(min(1,k*2))-q[0],y-q[1],zb-ab-q[2]])
    viste('dominada_arquera',V); _barra_fija(E,X); return dict(az=150,el=6)
def pies_barra(k):
    # las piernas suben casi estiradas y la pelvis se enrolla hasta que los pies tocan la barra
    E=equipo(); zb=2.18; inc=L(0,-52,k); a=rad(L(2,171,k)); b=a-rad(L(4,10,k)); cad=A3([0,0,1.3])
    P=lambda h,R:lados(lambda s:pie(h,s,(SG[s]*.02,-math.sin(a),-math.cos(a)),(SG[s]*.02,-math.sin(b),-math.cos(b)),tuple(A3([0,-math.cos(a),math.sin(a)])),pf=26)); M=par(lambda s:((s*.30,0,zb),(s,0,0),(s*.9,.2,-1)))
    for i in range(5): V,h,R,_=posar(M,P,n=2,calla=i<4,cadera=cad,arriba=UP(inc),frente=(0,-1,0),curva=L((0,0,0),(13,12,7),k),cuello=L((0,0),(6,8),k),hombro=.35,encoge=.14); q=(hombro_de(h,'l')+hombro_de(h,'r'))/2; y=L(.01,.27,k); cad=cad+A3([0,y-q[1],zb-math.sqrt(.572**2-y*y)-q[2]])
    viste('pies_barra',V); _barra_fija(E,.30); return dict(az=62,el=5)
def remo_invertido_pies_elevados(k):
    z=1.0; y=1.115; zc=.42; E,V,h,R,M=_colgado(k,'remo_invertido_pies_elevados',.39,y,z,RECTO,(.9,.2,-.8),17.0,sube=zc); cil((-.60,y,z),(.60,y,z),.0165,E['acero'],12); _cajon(E,-.02,zc,w=.60,f=.34)
    for s in(1,-1): tubo((s*.62,y,.03),(s*.62,y,1.45),E['marco'],.06); caja((s*.58,y,z),(.05,.08,.10),E['hierro']); tubo((s*.62,y-.40,.03),(s*.62,y+.45,.03),E['marco'],.06)
    tubo((-.62,y,1.43),(.62,y,1.43),E['marco'],.06); return dict(az=40,el=12)
# recorrido del muscle-up: k, hombros respecto de la barra (y, z), inclinación del tronco, adelanto de las piernas, hacia dónde apunta el codo
_MU=A3([[0,.005,-.585,0,-.05,.5,.35,-1],[.25,.10,-.34,-12,-.22,.6,.10,-1],[.45,.21,-.13,-14,-.34,.7,.15,-1],[.58,.165,.115,12,-.30,.7,.7,-.55],[.68,-.04,.235,34,-.16,.6,1,.1],[.82,-.09,.37,24,-.06,.5,1,.2],[1,-.045,.60,8,-.02,.5,1,.1]])
def muscle_up(k):
    E=equipo(); zb=2.18; q=PchipInterpolator(_MU[:,0],_MU[:,1:])(k); y,z,inc,pa=q[:4]; cad=A3([0,y,zb+z-.48]); M=par(lambda s:((s*.27,0,zb),(s,0,0),(s*q[4],q[5],q[6]))); a=rad(inc)
    P=lambda h,R:lados(lambda s:pie(h,s,nz(R['pelvis']@A3([SG[s]*.02,pa,-1])),nz(R['pelvis']@A3([0,pa+.10,-1])),tuple(R['pelvis']@A3([0,-1,0])),pf=30))
    for i in range(5): V,h,R,_=posar(M,P,n=2,calla=i<4,cadera=cad,arriba=UP(inc),frente=(0,-1,0),curva=(0,0,0),cuello=(0,0),hombro=L(.25,.0,min(1,k*2)),encoge=L(.16,-.06,min(1,k*2))); g=(hombro_de(h,'l')+hombro_de(h,'r'))/2; cad=cad+A3([0,y-g[1],zb+z-g[2]])
    viste('muscle_up',V); _barra_fija(E,.27,zb=zb); return dict(az=112,el=6)
# ---------- flexiones
def flexion_pseudoplancha(k): return _flexion(k,'flexion_pseudoplancha',.25,-.06,(14.0,1.6),gira=85,hacia=(.05,1,.4),az=70,el=11)[1]
def flexion_arquera(k):
    # el cuerpo va hacia la mano izquierda; el brazo derecho queda estirado
    E=equipo(); X=.52; sh=L(0,.17,k); a=rad(L(12.6,3.0,k)); P=lados(lambda s:en_punta(SG[s]*.12,1.02,s,0,L(78.5,87,k),polo=(0,-.2,-1))); t=(A3(P['l'][0])+A3(P['r'][0]))/2; T=1.32; up=nz(A3([sh/T,-math.cos(a),math.sin(a)])); fr=nz(np.cross(np.cross(up,(0,-math.sin(a),-math.cos(a))),up)); cad=t+up*math.sqrt(pierna(3)**2-.015**2); g=rad(40)
    V,h,R,M=posar(par(lambda s:((s*X,-.245,.002),(s*math.cos(g),math.sin(g),0),(s*.1,1,.35) if s>0 else (-.3,.5,1),(s*math.sin(g),-math.cos(g),0))),P,cadera=cad,arriba=up,frente=fr,curva=(0,0,0),cuello=(4,6),hombro=dict(l=L(.05,0,k),r=.05),abiertas=True); viste('flexion_arquera',V); return dict(az=34,el=14)
def flexion_pica(k):
    # V invertida: manos y puntas de los pies fijas; la cabeza baja por delante de las manos
    E=equipo(); Y=-.45; F=1.13; P=lados(lambda s:en_punta(SG[s]*.12,Y+F,s,0,L(38,62,k),polo=(0,-1,-.1))); A=(A3(P['l'][0])+A3(P['r'][0]))/2; S=A3([0,Y+L(.33,.04,k),L(.455,.335,k)]); lo,hi=5.,85.
    for _ in range(30):
        m=(lo+hi)/2; H=S+A3([0,math.cos(rad(m)),math.sin(rad(m))])*.48; lo,hi=(m,hi) if np.linalg.norm(H-A)<pierna(4)+L(0,.018,min(1,2*k)) else (lo,m)
    t=rad(m); up=A3([0,-math.cos(t),-math.sin(t)]); fr=A3([0,math.sin(t),-math.cos(t)])
    V,h,R,M=_hombros_en((S[1],S[2]),par(lambda s:((s*.27,Y,.002),(s,0,0),(s*.75,L(.4,.5,k),.4),(0,-1,0))),P,cadera=H,arriba=up,frente=fr,curva=(0,0,0),cuello=(6,8),hombro=L(.16,.06,k),encoge=L(.16,.06,k),abiertas=True); viste('flexion_pica',V); return dict(az=58,el=12)
def flexion_pino(k):
    # de espaldas a la pared, talones apoyados: cuerpo recto y la cabeza baja un poco más allá de las manos, hacia donde apuntan los dedos
    E=equipo(); YM=.40; S=A3([0,L(.0,.06,k),L(.56,.345,k)]); H0=S+A3([0,0,1])*.48; lar=.48+pierna(3)+.06; q=math.asin((YM-.115-S[1])/lar); up=A3([0,-math.sin(q),-math.cos(q)]); fr=A3([0,-math.cos(q),math.sin(q)])
    P=lambda h,R:lados(lambda s:pie(h,s,-up,-up,tuple(fr),pf=30)); V,h,R,M=_hombros_en((S[1],S[2]),par(lambda s:((-s*.27,.0,.002),(-s,0,0),(-s*.75,-.75,.1),(0,1,0))),P,cadera=S-up*.48,arriba=up,frente=fr,curva=(0,0,0),cuello=(-6,-8),hombro=L(.10,.04,k),encoge=L(.22,.08,k),abiertas=True); viste('flexion_pino',V); muro(E,y=YM+.025,a=(-.62,.62),alto=2.0); return dict(az=56,el=7)
def fondos_anillas(k):
    def aros(E,X,zb):
        r=.105; top=2.30
        for s in(1,-1):
            c=A3([s*X,0,zb+r]); p=[c+A3([0,math.sin(t),math.cos(t)])*r for t in np.linspace(0,2*math.pi,25)]; [cil(a,b,.0150,E['acero'],10) for a,b in zip(p,p[1:])]; tubo(c+A3([0,0,r]),(s*X,0,top),E['goma'],.022); cil((s*X,-.052,zb),(s*X,.052,zb),.0165,E['goma'],12)
        cil((-.62,0,top),(.62,0,top),.0165,E['acero'],12); [(tubo((s*.64,0,.03),(s*.64,0,top+.04),E['marco'],.06),tubo((s*.64,-.42,.03),(s*.64,.42,.03),E['marco'],.06)) for s in(1,-1)]; return dict(az=28,el=7)
    return _fondos(k,'fondos_anillas',(8,24),(6,54),(84,-62),None,zb=1.22,abre=.04,cruza=False,anillas=aros)
# ---------- piernas
def sentadilla_pistola(k): _una(k,'sentadilla_pistola',108,(3,27),_frente,lambda h:h('spine_02',J['spine_02.head']),.0,abiertas=True,libre=(-32,-86)); return dict(az=60,el=8)
def sentadilla_camaron(k):
    # la mano derecha sujeta el pie de atrás; el otro brazo va al frente para equilibrar
    def m(h,R):
        a,b=h('foot_r',J['foot_r.head']),h('foot_r',J['ball_r.head']); d=nz(b-a); n=nz(R['foot_r']@A3([0,0,1.])); return dict(l=_frente(h,R)['l'],r=(tuple(a+d*.045+n*.045),(-1,.0,.0),(-.6,1,.3),tuple(-n*.2+A3([0,-.6,-.8]))))
    _una(k,'sentadilla_camaron',97,(6,36),m,lambda h:h('spine_02',J['spine_02.head']),.0,abiertas='l',libre=(4,30),dob=(142,138),pf=40); return dict(az=-62,el=9)
# ---------- abdomen
def bandera_dragon(k):
    # k = 0 es arriba, apoyado en la espalda alta; baja con el cuerpo recto y para antes de tocar el banco
    E=equipo(); z=.45; p=L(62,7,k); c=L(1,0,k); m=lambda h,R:lados(lambda s:(lambda q:((SG[s]*.165,q[1]+.31,z-.035),(0,-1,.0),(SG[s]*.8,.3,1)))(hombro_de(h,s)))
    P=lambda h,R:lados(lambda s:pie(h,s,R['pelvis']@A3([SG[s]*.02,-.02,-1]),R['pelvis']@A3([SG[s]*.01,0,-1]),tuple(R['pelvis']@A3([0,-1,0])),pf=38)); V,h,R,M=_hombros_en((.46,z+L(.150,.118,k)),m,P,cadera=(0,.46-.48*math.cos(rad(p)),z+.12+.48*math.sin(rad(p))),**dict(arriba=A3([0,math.cos(rad(p)),-math.sin(rad(p))]),frente=A3([0,math.sin(rad(p)),math.cos(rad(p))])),curva=(2*c,7*c,13*c),cuello=L((14,18),(3,4),k),hombro=0); viste('bandera_dragon',V); banco(E,z,-.40,.86); return dict(az=52,el=20)
TODOS={f.__name__:f for f in(dominadas_negativas,remo_invertido_pies_elevados,dominadas_anchas,flexion_pica,fondos_anillas,pies_barra,flexion_arquera,sentadilla_camaron,sentadilla_pistola,flexion_pseudoplancha,flexion_pino,dominada_arquera,bandera_dragon,muscle_up)}
