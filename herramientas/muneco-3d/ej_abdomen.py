# Abdomen: los demás ejercicios del catálogo. La columna se dobla de a poco en sus tres tramos, nunca en un solo punto
from ej_core import *
from ej_bisagra import _espalda,_manos_barra,_cruzados,_palmas,suave
from ej_empuje2 import banco_decl,pies_decl,CAD_D,GD
rad=math.radians
def _tum(e): e=rad(e); return dict(arriba=A3([0,math.cos(e),math.sin(e)]),frente=A3([0,-math.sin(e),math.cos(e)]))      # boca arriba, cabeza hacia +y; e = cuánto sube el tronco
def _sienes(h,R): return lados(lambda s:(h('head',A3([SG[s]*.135,-.005,1.655])),tuple(R['head']@A3([0,-.1,1.])),tuple(R['spine_03']@A3([SG[s]*1.,.10,-.25])),tuple(R['head']@A3([-SG[s]*.45,1,.1]))))      # yemas a los lados de la cabeza, sin tirar del cuello
def _ap(x,y,g=8,z=0): return lados(lambda s:plano(SG[s]*x,y,s,g,z=z,polo=(SG[s]*.10,-.3,1)))
def _hombros_en(S,manos,P,n=6,**kw):
    # mueve la cadera hasta que los hombros quedan en S = (y, z)
    cad=A3(kw.pop('cadera'),float)
    for i in range(n): V,h,R,M=posar(manos,P,n=2,calla=i<n-1,cadera=cad,**kw); q=(hombro_de(h,'l')+hombro_de(h,'r'))/2; cad=cad+A3([0,S[0]-q[1],S[1]-q[2]])
    return V,h,R,M
# ---------- boca arriba
ZL=.128
def _palma(h,s,*a): q=brazo(h,s,*a); return (q[0]+nz(hombro_de(h,s)-q[0])*.032,*q[1:])      # con la palma abierta el centro de la mano queda más cerca
def crunch(k): E=equipo(); V,h,R,M=posar(_sienes,_ap(.13,-.50),cadera=(0,0,ZL),**_tum(0),curva=L((0,0,0),(13,13,8),k),cuello=L((2,3),(3,4),k),hombro=0,abiertas=True); viste('crunch',V); estera(E,-.72,.92); return dict(az=66,el=12)
def abdominales_completos(k):
    # primero se enrolla la espalda y después sube la cadera
    E=equipo(); e=L(0,72,suave(max(0,(k-.12)/.88))); c=math.sin(math.pi/2*min(1,k*2.2)); V,h,R,M=posar(_cruzados,_ap(.13,-.52),cadera=(0,0,ZL),**_tum(e),curva=(12*c,11*c,7*c),cuello=(2,3),hombro=.10); viste('abdominales_completos',V); estera(E,-.40,.92); f=(h('foot_l',J['foot_l.head'])+h('foot_r',J['foot_r.head']))/2; c=A3([0,f[1]-.075,f[2]+.078]); cil(c-A3([.24,0,0]),c+A3([.24,0,0]),.042,E['tapiz'],18)
    for s in(1,-1): tubo((s*.26,c[1],.03),(s*.26,c[1],c[2]),E['marco'],.04); tubo((s*.26,c[1]-.20,.025),(s*.26,c[1]+.20,.025),E['marco'],.04)
    tubo((-.26,c[1]-.18,.025),(.26,c[1]-.18,.025),E['marco'],.04); return dict(az=66,el=10)
def crunch_declinado(k): E=equipo(); V,h,R,M=posar(_sienes,pies_decl,cadera=CAD_D,**_tum(-GD),curva=L((0,0,0),(13,13,8),k),cuello=L((2,3),(3,4),k),hombro=0,abiertas=True); viste('crunch_declinado',V); banco_decl(E,h); return dict(az=66,el=9)
def _pelvis_sube(k,ident,manos,fl,ro,phi,zs,ya=.48,canilla=None,sep=.09,cu=(3,4),abiertas=True,E=None):
    # los hombros quedan apoyados y la pelvis se enrolla phi grados: ahí trabaja el abdomen
    p=L(0,phi,k); a=rad(fl); r=rad(ro)
    def P(h,R):
        u=R['pelvis']@A3([0,-math.sin(a),-math.cos(a)]); f=u*math.cos(r)+nz(R['pelvis']@A3([0,math.cos(a),-math.sin(a)]))*math.sin(r); return lados(lambda s:pie(h,s,u+A3([SG[s]*.05,0,0]),f,tuple(R['pelvis']@A3([0,-math.cos(a),math.sin(a)])),pf=12))
    V,h,R,M=_hombros_en((ya,zs),manos,P,cadera=(0,0,zs),**_tum(-p),curva=(p*.42,p*.36,p*.22),cuello=cu,hombro=0,abiertas=abiertas); viste(ident,V); return V,h,R,M
def crunch_inverso(k): E=equipo(); _pelvis_sube(k,'crunch_inverso',_palmas,L(86,112,k),L(88,104,k),34,.118); estera(E,-.50,1.02); return dict(az=66,el=12)
def crunch_inverso_polea(k):
    E=equipo(); V,h,R,M=_pelvis_sube(k,'crunch_inverso_polea',_palmas,L(52,112,k),L(78,104,k),34,.118); estera(E,-.45,1.02); t=A3([0,-1.45,.14]); a=(h('calf_l',J['foot_l.head'])+h('calf_r',J['foot_r.head']))/2; c=[]
    for s in 'lr': q=h('calf_'+s,J[f'foot_{s}.head']); d=nz(q-h('calf_'+s,J[f'calf_{s}.head'])); p=q-d*.07; cil(p-d*.026,p+d*.026,.064,E['goma'],20).name='correa'; c.append(p)
    w=(c[0]+c[1])/2; w=w+nz(t-w)*.17; [cil(p+nz(w-p)*.05,w,.006,E['acero'],6) for p in c]; cil(w,w+nz(t-w)*.05,.015,E['acero'],10); cable(w,t,E); polea(t,(1,0,0),E); tubo((0,-1.45,.08),(0,-1.72,.08),E['marco'],.05); pila(E,0,-1.74,L(0,.36,k),alto=1.5); tubo((-.30,-1.74,.03),(.30,-1.74,.03),E['marco'],.06); return dict(az=66,el=11)
def elevacion_piernas_banco(k):
    E=equipo(); z=.45; m=lambda h,R:lados(lambda s:(lambda q:((SG[s]*.165,q[1]+.30,z-.035),(0,-1,.0),(SG[s]*.8,.3,1)))(hombro_de(h,s))); a=L(2,86,k); V,h,R,M=_pelvis_sube(k,'elevacion_piernas_banco',m,a,3,7,z+.118,abiertas=False); banco(E,z,-.12,1.02); return dict(az=68,el=10)
def navaja(k):
    # tronco y piernas suben a la vez y el cuerpo queda en V sobre los glúteos
    E=equipo(); t=suave(k); e=L(0,34,t); a=rad(L(3,52,t)); u=A3([0,-math.cos(a),math.sin(a)]); P=lambda h,R:lados(lambda s:pie(h,s,u+A3([SG[s]*.03,0,0]),u+A3([SG[s]*.03,0,0]),(0,math.sin(a),math.cos(a)),pf=34)); el=L(168,86,t)
    V,h,R,M=posar(lambda h,R:lados(lambda s:(lambda u_:_palma(h,s,u_,dobla(u_,6,(0,-1,.6)),(SG[s],0,0)))(tron(R,D(el,88),s))),P,cadera=(0,0,ZL),**_tum(e),curva=L((0,0,0),(11,11,8),t),cuello=L((2,3),(3,4),t),hombro=.08,abiertas=True); viste('navaja',V); estera(E,-.95,.98); return dict(az=70,el=9)
def crunch_balon(k):
    E=equipo(); Rb=.27; V,h,R,M=posar(_sienes,_ap(.17,-.62,12),cadera=(0,-.235,.592),**_tum(12),curva=L((-6,-6,-3),(11,12,8),k),cuello=L((2,3),(3,4),k),hombro=0,abiertas=True); viste('crunch_balon',V); esfera((0,.03,Rb),Rb,E['tapiz'],40); return dict(az=66,el=9)
def bicho_muerto(k):
    # la zona lumbar no se mueve; se estiran un brazo y la pierna contraria (la izquierda y el brazo derecho)
    E=equipo(); t=suave(k); a=L(90,14,t); r=L(90,8,t); u=lambda a:A3([0,-math.cos(rad(a)),math.sin(rad(a))]); ca=lambda a,r:A3([0,-math.cos(rad(a-r)),math.sin(rad(a-r))]); P=lambda h,R:dict(l=pie(h,'l',u(a),ca(a,r),(0,math.sin(rad(a)),math.cos(rad(a))+.2),pf=10),r=pie(h,'r',u(90),ca(90,90),(0,.4,1),pf=6)); V,h,R,M=posar(lambda h,R:dict(l=_palma(h,'l',(.04,0,1),(.02,0,1),(1,0,0)),r=_palma(h,'r',(L(-.04,-.12,t),math.sin(rad(L(0,78,t))),math.cos(rad(L(0,78,t)))),(-.02,math.sin(rad(L(0,78,t))),math.cos(rad(L(0,78,t)))),(-1,0,0))),P,cadera=(0,0,ZL),**_tum(0),cuello=(2,3),hombro=.04,abiertas=True); viste('bicho_muerto',V); estera(E,-.90,1.05); return dict(az=62,el=14)
def bicicleta_abdominal(k):
    # el tronco gira hacia la rodilla que se acerca; k = 0 y 1 son el mismo cuadro
    E=equipo(); c=math.cos(2*math.pi*k); f=dict(l=(1+c)/2,r=(1-c)/2); g=-9*c; u=lambda a:A3([0,-math.cos(rad(a)),math.sin(rad(a))])
    def P(h,R): return lados(lambda s:(lambda a,r:pie(h,s,u(a),u(a-r),(0,math.sin(rad(a)),math.cos(rad(a))+.2),pf=22))(L(22,106,f[s]),L(8,112,f[s])))
    V,h,R,M=posar(_sienes,P,cadera=(0,0,ZL),**_tum(0),curva=((9,0,-g*.8),(11,0,-g*1.1),(9,0,-g*1.1)),cuello=(3,4),hombro=0,abiertas=True); viste('bicicleta_abdominal',V); estera(E,-.85,.92); return dict(az=60,el=14)
def crunch_oblicuo(k):
    # de lado, sobre el costado izquierdo: la cintura de arriba se acorta y la cadera no se mueve
    E=equipo(); l=L(0,-1,k); P=lambda h,R:lados(lambda s:pie(h,s,(.78,-.62,.0),(-.62,-.78,-.0 if s=='l' else -.10),(.78,-.62,0),pf=10)); cur=((0,6.5*l-2,0),(0,7*l-2,0),(0,6.5*l-2,0))
    def m(h,R): r=_sienes(h,R)['r']; q=hombro_de(h,'l'); return dict(l=(A3([q[0]+.40,q[1]-.16,.040]),(.1,1,0),(.3,-1,.2),(1,-.1,0)),r=r)
    V,h,R,M=posar(m,P,cadera=(0,0,.195),arriba=(0,1,.13),frente=(1,0,0),curva=cur,cuello=((0,L(4,-3,k),0),(0,L(5,-3,k),0)),hombro=0,abiertas=True); viste('crunch_oblicuo',V); estera(E,-.75,.98,x=.55); return dict(az=66,el=16)
# ---------- planchas
def plancha(k):
    # se parte con las rodillas apoyadas y se sube a la línea recta de cabeza a talones, que es la posición que se mantiene
    E=equipo(); al=74; t=suave(k); P=lados(lambda s:en_punta(SG[s]*.16,.98,s,2,al,polo=(0,.0,-1))); A=(A3(P['l'][0])+A3(P['r'][0]))/2; lt=LT; lc=float(np.linalg.norm(J['foot_l.head']-J['calf_l.head'])); q=math.asin((A[2]-ROD-.004)/lc); K=A+A3([0,-math.cos(q),-math.sin(q)])*lc; S=A3([0,A[1]-math.sqrt((pierna(4)+.482)**2-(.352-A[2])**2),.352])
    m=lambda h,R:lados(lambda s:brazo(h,s,(SG[s]*.05,.0,-1),(-SG[s]*.20,-1,.03),(0,0,-1)))
    def paso(S1):
        a0,a1=nz(S1-K),nz(S1-A); h0=K+a0*lt; h1=A+a1*pierna(4); c=h0*(1-t)+h1*t; d=nz(S1-c); return c,d
    s0=S.copy()
    for i in range(9):
        c,d=paso(s0); V,h,R,M=posar(m,P,n=2,calla=i<8,cadera=c,arriba=d,frente=(0,-d[2],d[1]),cuello=(-3,-5),hombro=0,encoge=-.02); q_=(hombro_de(h,'l')+hombro_de(h,'r'))/2; s0=s0+A3([0,S[1]-q_[1],S[2]-q_[2]])*.8
    viste('plancha',V); estera(E,-1.05,.50); return dict(az=72,el=9)
def escaladores(k):
    # manos fijas, brazos estirados; las piernas se turnan. k = 0 y 1 son el mismo cuadro
    E=equipo(); f=dict(l=(1+math.cos(2*math.pi*k))/2,r=(1-math.cos(2*math.pi*k))/2); al=66; T=A3([0,.98,0]); A=A3(en_punta(.09,.98,'l',2,al)[0]); L1=pierna(4); an=math.asin((.625-A[2])/(L1+.50)); d=A3([0,-math.cos(an),math.sin(an)]); cad=A+d*L1; cad[0]=0
    fr=A3([0,-math.sin(an),-math.cos(an)])
    def P(h,R):
        o={}
        for s in 'lr':
            u=f[s]; atras=en_punta(SG[s]*.09,.98,s,2,al,polo=(0,-.2,-1)); fl,ro=rad(112),rad(134); m=-d*math.cos(fl)+fr*math.sin(fl); c=m*math.cos(ro)+(-d*math.sin(fl)-fr*math.cos(fl))*math.sin(ro); ad=pie(h,s,m,c,tuple(fr),pf=4); w=suave(u); y=A3(atras[0])*(1-w)+A3(ad[0])*w+A3([0,0,.05])*math.sin(math.pi*w); o[s]=(tuple(y),tuple(nz(A3(atras[1])*(1-w)+A3(ad[1])*w)),(0,-1*w-.2,-1),tuple(nz(A3(atras[3])*(1-w)+A3(ad[3])*w)),al*(1-w)*(1-w))
        return o
    V,h,R,M=posar(lambda h,R:lados(lambda s:(lambda q:((q[0]+SG[s]*.03,q[1]-.045,.040),(SG[s],.1,0),(SG[s]*.1,1,.2),(SG[s]*.10,-1,0)))(hombro_de(h,s))),P,cadera=cad,arriba=d,frente=fr,curva=(2,2,1),cuello=(-3,-6),hombro=.03,abiertas=True); viste('escaladores',V); estera(E,-1.05,1.10); return dict(az=70,el=9)
def rueda_barra(k):
    E=equipo(); cad,P=de_rodillas(L(30,-56,k)); inc=L(50,82,k); r=.18; X=.235
    def m(h,R): q=(hombro_de(h,'l')+hombro_de(h,'r'))/2; dx=X-.18; D_=alcance(L(8,7,k)); y=q[1]-math.sqrt(max(D_**2-dx*dx-(q[2]-r)**2,.0004)); return par(lambda s:((s*X,y,r),(s,0,0),(s*.8,.2,.5)))
    V,h,R,M=posar(m,P,cadera=cad,arriba=UP(inc),frente=(0,-1,0),curva=L((8,8,6),(2,2,1),k),cuello=(-2,-4),hombro=L(.06,.12,k),encoge=L(0,.06,k)); viste('rueda_barra',V); barra((A3(M['l'][0])+A3(M['r'][0]))/2,(1,0,0),E,discos=((r,.045),)); return dict(az=58,el=12)
# ---------- colgado, sentado y en máquina
def elevacion_rodillas_paralelas(k):
    E=equipo(); zc=1.16; p=L(0,24,k); a=rad(L(4,112,k)); r=rad(L(6,100,k))
    def P(h,R): u,f=(A3([0,-math.sin(x),-math.cos(x)]) for x in(a,a-r)); return lados(lambda s:pie(h,s,u+A3([SG[s]*.03,0,0]),f,(0,-1,.2),pf=18))
    m=lambda h,R:lados(lambda s:brazo(h,s,(SG[s]*.32,-.06,-1),(-SG[s]*.04,-1,.05),(0,.05,-1))); V,h,R,M=_hombros_en((.0,zc+.33),m,P,cadera=(0,0,1.0),arriba=UP(-p),frente=(0,-1,0),curva=(p*.42,p*.36,p*.22),cuello=(1,2),hombro=0,encoge=.06); viste('elevacion_rodillas_paralelas',V)
    yb=.165; caja((0,yb+.0,zc+.17),(.32,.06,.62),E['tapiz'],bis=.02)
    for s in 'lr':
        g=SG[s]; e=h('upperarm_'+s,J[f'lowerarm_{s}.head']); w=h('lowerarm_'+s,J[f'hand_{s}.head']); c=(e+w)/2; caja((c[0],c[1]+.01,min(e[2],w[2])-.075),(.13,.34,.055),E['tapiz'],bis=.02); zb=min(e[2],w[2])-.12; tubo((c[0],-.30,zb),(c[0],yb+.10,zb),E['marco'],.05); q=A3(M[s][0]); cil(q+A3([0,0,.06]),A3([q[0],q[1],zb]),.0155,E['goma'],12); tubo((c[0],q[1],zb),(c[0],-.12,zb),E['marco'],.04); tubo((c[0],yb+.10,.03),(c[0],yb+.10,zb+.02),E['marco'],.06); tubo((c[0],-.45,.03),(c[0],yb+.35,.03),E['marco'],.06)
    x=abs(c[0]); tubo((-x,yb+.10,zc+.02),(x,yb+.10,zc+.02),E['marco'],.05); tubo((-x,yb+.10,.30),(x,yb+.10,.30),E['marco'],.05); return dict(az=48,el=7)
def _cuerda_cabeza(E,h,M,t,atras):
    a=h('head',A3([0,.06 if atras else -.06,1.66])); w=a+nz(t-a)*(.26 if atras else .30)
    for s in 'lr': g=A3(M[s][0]); e=nz(M[s][1]); e=e if e@(w-g)>0 else -e; cil(g-e*.06,g+e*.06,.0125,E['goma'],10); cil(g+e*.055,w,.0125,E['goma'],10); cil(g-e*.085,g-e*.06,.024,E['goma'],12)
    cil(w,w+nz(t-w)*.05,.015,E['acero'],10); cable(w,t,E); polea(t,(1,0,0),E)
def crunch_polea_sentado(k):
    E=equipo(); z=.46; t=A3([0,-.86,1.74]); inc=L(4,14,k)
    def m(h,R): return lados(lambda s:(lambda g:(g,tuple(nz(A3([0,*(t-g)[1:]]))*1.+R['head']@A3([0,-.2,.3])),tuple(tron(R,(.40,-.8,-1),s))))(h('head',A3([SG[s]*.150,-.075,1.655]))))
    V,h,R,M=posar(m,_ap(.17,-.40,14),cadera=(0,.02,z+.128),arriba=UP(inc),frente=(0,-1,0),curva=L((-1,-1,-1),(15,16,11),k),cuello=L((1,3),(8,9),k),hombro=.05); viste('crunch_polea_sentado',V); banco(E,z,-.12,.72); _cuerda_cabeza(E,h,M,t,False); tubo((0,-.86,1.80),(0,-1.24,1.80),E['marco'],.05); pila(E,0,-1.28,L(0,.30,k),alto=1.78); tubo((-.30,-1.28,.03),(.30,-1.28,.03),E['marco'],.06); return dict(az=60,el=9)
def crunch_polea_cuerda_pie(k):
    # de espaldas a la polea: la cadera queda quieta y se enrolla el tronco
    E=equipo(); t=A3([0,.62,2.02]); inc=L(4,14,k); a,P=de_pie(rod=16,x=.15,g=12,inc=inc,y=L(.01,.05,k))
    def m(h,R): return lados(lambda s:(lambda g:(g,tuple(nz(A3([0,*(t-g)[1:]]))+R['head']@A3([0,.2,.5])),tuple(tron(R,(.55,-1,-.5),s))))(h('head',A3([SG[s]*.155,-.02,1.62]))))
    V,h,R,M=posar(m,P,**{**a,'curva':L((-1,-1,-1),(15,16,11),k),'cuello':L((0,1),(6,8),k),'hombro':.05}); viste('crunch_polea_cuerda_pie',V); _cuerda_cabeza(E,h,M,t,True); tubo((0,.62,2.08),(0,.98,2.08),E['marco'],.05); pila(E,0,1.02,L(0,.30,k),alto=2.06); tubo((-.30,1.02,.03),(.30,1.02,.03),E['marco'],.06); return dict(az=62,el=8)
def crunch_maquina(k):
    # el eje de la palanca queda a la altura de la cintura: por eso las manillas siguen a los hombros
    E=equipo(); z=.50; inc=L(-6,4,k); ej=A3([0,.02,z+.128+.17])
    g0=lambda h:h('spine_03',A3([0,-.20,1.45])); m=lambda h,R:lados(lambda s:((SG[s]*.20,*g0(h)[1:]),(SG[s],0,0),tuple(tron(R,(.5,-1,-.55),s)))); V,h,R,M=posar(m,lambda h,R:_ap(.15,-.41,10),cadera=(0,0,z+.133),arriba=UP(inc),frente=(0,-1,0),curva=L((-2,-2,-2),(14,14,10),k),cuello=L((1,2),(4,5),k),hombro=.02); viste('crunch_maquina',V)
    asiento(E,z,.02,.36); tubo((0,-.02,.03),(0,.02,z-.07),E['marco'],.06); caja((0,.165,z+.24),(.32,.06,.30),E['tapiz'],bis=.02); tubo((0,.20,z+.20),(0,.34,z+.20),E['marco'],.05); tubo((0,.34,.03),(0,.34,ej[2]+.02),E['marco'],.06); tubo((0,-.24,.03),(0,.60,.03),E['marco'],.06); [tubo((-.30,y,.025),(.30,y,.025),E['marco'],.05) for y in(-.24,.34)]
    at=h('spine_03',A3([0,.158,1.40])); u=A3(R['spine_03']@A3([0,0,1.])); n=A3(R['spine_03']@A3([0,1.,0])); caja(at+n*.028,(.40,.05,.15),E['tapiz'],ejes=[[1,0,0],n,u],bis=.02)
    for s in 'lr':
        x=SG[s]*.315; o=A3([x,*ej[1:]]); q=A3(M[s][0]); b=A3([x,*(at+n*.075)[1:]]); cil(o-A3([.03,0,0]),o+A3([.03,0,0]),.055,E['hierro'],20); tubo(o,b,E['marco'],.045); cil(b,b*A3([.5,1,1]),.018,E['acero'],10); tubo(b,A3([x,q[1],q[2]]),E['marco'],.035); cil(A3([x,q[1],q[2]]),q-A3([SG[s]*.05,0,0]),.0165,E['goma'],12); tubo(o,(x,.34,ej[2]),E['marco'],.045); tubo((x,.34,ej[2]),(0,.34,ej[2]),E['marco'],.045)
    pila(E,0,.72,L(0,.26,k)); return dict(az=58,el=9)
# ---------- giros
_juntas=lambda c,p=(.7,.4,-.8):lambda h,R:lados(lambda s:(c(h,R)-A3([0,0,SG[s]*.046]),(0,0,-1),tuple(tron(R,p,s))))
def giro_ruso(k):
    E=equipo(); g=L(1,-1,suave(k)); e=48; V,h,R,M=posar(_juntas(lambda h,R:h('spine_03',A3([0,-.33,1.24]))),_ap(.10,-.60,5),cadera=(0,0,ZL),**_tum(e),curva=((3,0,9*g),(3,0,13*g),(2,0,13*g)),cuello=((2,0,-3*g),(2,0,-3*g)),hombro=.06); viste('giro_ruso',V); estera(E,-.75,.62); return dict(az=38,el=14)
def _de_lado(q,inc,x=.23):
    # parado de lado a la polea (que está a la izquierda): q = giro de la cadera, inc = tronco hacia adelante
    E=equipo(); q=rad(q); fr=A3([math.sin(q),-math.cos(q),0]); up=fr*math.sin(rad(inc))+A3([0,0,math.cos(rad(inc))]); P=lados(lambda s:plano(SG[s]*x,.03,s,12)); return E,q,fr,up,P
def giro_polea(k):
    # pies y cadera quietos: el giro es del tronco (Vinstrup 2015)
    t=A3([1.05,-.30,1.24]); g=L(1,-1,suave(k)); E,q,fr,up,P=_de_lado(0,2)
    m=lambda h,R:lados(lambda s:(h('spine_03',A3([0,-.472,1.27]))+A3([0,0,SG[s]*-.046]),(0,0,-1),tuple(tron(R,(1,.3,-.5),s)))); V,h,R,M=posar(m,P,cadera=(0,.02,cadera_z(14,.02,.12)),arriba=up,frente=fr,curva=((0,0,10*g),(0,0,14*g),(0,0,14*g)),cuello=((0,0,-4*g),(0,0,-4*g)),hombro=.12); viste('giro_polea',V); c=(A3(M['l'][0])+A3(M['r'][0]))/2; b=manilla(c,(0,0,1),E,t,l=.105); cable(b,t,E); polea(t,(0,1,0),E); tubo((1.05,-.30,1.30),(1.19,-.30,1.30),E['marco'],.045); pila(E,1.25,-.30,L(.02,.34,k),giro=90,alto=1.62); tubo((1.25,-.60,.03),(1.25,.0,.03),E['marco'],.06); return dict(az=-26,el=10)
def pallof_giro(k):
    # primero se empuja al frente y recién ahí se gira un poco, alejándose de la polea
    t=A3([1.02,-.34,1.24]); a_=min(1,k*2); g=-suave(max(0,k*2-1)); E,q,fr,up,P=_de_lado(6*g,2,x=.17)
    m=lambda h,R:lados(lambda s:(h('spine_03',A3([0,L(-.205,-.478,a_),1.27]))+A3([0,0,SG[s]*-.046]),(0,0,-1),(SG[s]*1,.35,L(-.9,-.6,a_)))); V,h,R,M=posar(m,P,cadera=(0,.04,cadera_z(16,.02,.07)),arriba=up,frente=fr,curva=((0,0,5*g),(0,0,8*g),(0,0,8*g)),cuello=((0,0,-3*g),(0,0,-3*g)),hombro=L(0,.10,a_)); viste('pallof_giro',V); c=(A3(M['l'][0])+A3(M['r'][0]))/2; b=manilla(c,(0,0,1),E,t,l=.105); cable(b,t,E); polea(t,(0,1,0),E); tubo((1.02,-.34,1.30),(1.16,-.34,1.30),E['marco'],.045); pila(E,1.22,-.34,L(.02,.24,k),giro=90,alto=1.62); tubo((1.22,-.64,.03),(1.22,-.04,.03),E['marco'],.06); return dict(az=-34,el=10)
def lenador_bajo_alto(k):
    # de la cadera, junto a la polea baja, hasta sobre el hombro contrario
    t=A3([.98,-.16,.16]); g=L(1,-1,suave(k)); E,q,fr,up,P=_de_lado(18*g,L(16,1,k),x=.24); rel=A3(L((.02,-.345,1.06),(-.02,-.40,1.60),k))
    def m(h,R): c=h('spine_03',rel); e=nz(t-c); b=nz(-A3([0,0,1.])+e*e[2]); return lados(lambda s:(c-b*SG[s]*.046,b,tuple(tron(R,(.8,.3,-.8),s))))
    V,h,R,M=posar(m,P,cadera=(L(.04,-.03,k),.05,cadera_z(L(30,10,k),.02,.10)),arriba=up,frente=fr,curva=[(L(5,-1,k),0,x*g) for x in(9,11,12)],cuello=((0,0,-4*g),(0,0,-4*g)),hombro=.12); viste('lenador_bajo_alto',V); c=(A3(M['l'][0])+A3(M['r'][0]))/2; b=manilla(c,M['l'][1],E,t,l=.105); cable(b,t,E); polea(t,(0,1,0),E); tubo((.98,-.16,.10),(1.20,-.16,.10),E['marco'],.045); pila(E,1.20,-.16,L(0,.42,k),giro=90,alto=1.75); tubo((1.20,-.46,.03),(1.20,.14,.03),E['marco'],.06); return dict(az=-24,el=8)
def landmine_giro(k):
    # la barra gira en su base del suelo: la punta hace un arco de una cadera a la otra, con los brazos casi estirados
    E=equipo(); w=L(1,-1,suave(k)); o=A3([0,-1.60,.09]); r=1.66; x=.28*math.sin(w*math.pi/2); z=.99+.33*math.cos(w*math.pi/2); y=o[1]+math.sqrt(r*r-x*x-(z-o[2])**2); c=A3([x,y,z]); d=nz(c-o); g=w; q=rad(16*g); fr=A3([math.sin(q),-math.cos(q),0]); up=UP(6); b=nz(np.cross(d,(1.,0,0))); b=b if b[2]<0 else -b
    P=lados(lambda s:plano(SG[s]*.21,.03,s,12)); m=lambda h,R:lados(lambda s:(c+A3([SG[s]*.030,0,0]),tuple(nz(d*d[2]-A3([0,0,1.]))),tuple(tron(R,(1,.3,-.6),s))))
    V,h,R,M=posar(m,P,cadera=(0,.065,cadera_z(20,.035,.11)),arriba=up,frente=fr,curva=((2,0,8*g),(1,0,11*g),(0,0,11*g)),cuello=((0,0,-3*g),(0,0,-3*g)),hombro=.12); viste('landmine_giro',V); cil(o,c+d*.05,.0135,E['acero'],10); cil(c-d*.12,c+d*.09,.025,E['acero'],16); cil(c-d*.15,c-d*.12,.036,E['acero'],14); caja((0,o[1],.02),(.34,.34,.035),E['hierro'],bis=.008); cil(o-A3([0,0,.06]),o,.03,E['hierro'],14); return dict(az=30,el=10)
# ---------- inclinaciones
def inclinacion_lateral_polea(k):
    # la mano queda quieta respecto del cuerpo: lo que tira del cable es la cintura
    E=equipo(); a,P=de_pie(rod=6,x=.15,g=10); l=L(.35,-1,k); lado=lambda x:(0,x*l,0); t=A3([.98,-.02,1.92]); m=lambda h,R:dict(l=brazo(h,'l',tron(R,(1,-.12,.20)),tron(R,(.42,-.12,1)),(0,-1,0)),r=en_cintura(h,'r'))
    V,h,R,M=posar(m,P,curva=(lado(8),lado(9),lado(8)),cuello=(lado(2),lado(2)),abiertas='r',hombro=dict(l=.04,r=0),**a); viste('inclinacion_lateral_polea',V); c=A3(M['l'][0]); b=manilla(c,M['l'][1],E,t); cable(b,t,E); polea(t,(0,1,0),E); tubo((.98,-.02,1.98),(1.16,-.02,1.98),E['marco'],.045); pila(E,1.22,-.02,L(0,.30,k),giro=90,alto=1.96); tubo((1.22,-.32,.03),(1.22,.28,.03),E['marco'],.06); return dict(az=-14,el=8)
def inclinacion_lateral_barra(k):
    E=equipo(); a,P=de_pie(rod=6,x=.15,g=10); l=L(0,1,k); lado=lambda x:(0,x*l,0); X=lambda R:R['spine_03']@A3([1.,0,0]); m=lambda h,R:par(lambda s:(_espalda(h)+X(R)*s*.42,tuple(X(R)*s),tuple(R['spine_03']@A3([s*.25,.75,-1])))); V,h,R,M=posar(m,P,curva=(lado(7),lado(8),lado(7)),cuello=(lado(2),lado(2)),hombro=.05,**a); viste('inclinacion_lateral_barra',V); barra(_espalda(h),X(R),E,discos=((.16,.045),)); return dict(az=16,el=8)
TODOS={f.__name__:f for f in(crunch,abdominales_completos,crunch_declinado,crunch_inverso,crunch_inverso_polea,elevacion_piernas_banco,navaja,crunch_balon,bicho_muerto,bicicleta_abdominal,crunch_oblicuo,plancha,escaladores,rueda_barra,elevacion_rodillas_paralelas,crunch_polea_sentado,crunch_polea_cuerda_pie,crunch_maquina,giro_ruso,giro_polea,pallof_giro,lenador_bajo_alto,landmine_giro,inclinacion_lateral_polea,inclinacion_lateral_barra)}
CICLO={'bicicleta_abdominal':(0,.5),'escaladores':(0,.5)}
