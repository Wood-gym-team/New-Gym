# Los otros 12 ejercicios nuevos que aprobó Franco el 2026-12-26. Usa las piezas de los otros ej_*.py
from ej_nuevos import *
from ej_nuevos import _flex
from ej_abdomen import _palma,_hombros_en
from ej_bisagra import _cruzados
from ej_biceps import _bic
from ej_tiron2 import *
from ej_tiron2 import _inclinado,_barra_fija
from ej_banda import liga,toma,suela
from ej_casa import silla
from ej_sentadilla import _paso
# ---------- polea
def curl_polea_atras(k):
    # la polea queda detrás: el brazo parte y se queda detrás del cuerpo, y solo se dobla el codo
    P={'r':plano(-.13,-.30,'r',6),'l':en_punta(.13,.24,'l',8,28)}; E,V,h,R,M=_bic(k,'curl_polea_atras',ab=.12,uy=(-.64,-.64),codo=(6,122),uno=True,postura=(dict(cadera=(0,-.02,.862),arriba=UP(6),frente=(0,-1,0),cuello=(0,2)),P))
    t=A3([.40,1.05,.16]); w=manilla(M['l'][0],M['l'][1],E,t); cable(w,t,E); polea(t,(1,0,0),E); tubo((.40,1.05,.10),(.40,1.33,.10),E['marco'],.05); pila(E,.40,1.33,L(0,.30,k),alto=1.75); tubo((.10,1.33,.03),(.70,1.33,.03),E['marco'],.06); return dict(az=72,el=10)
def rotacion_interna_polea(k):
    # al revés de la externa: la polea queda del lado del brazo que trabaja y la mano va hacia el abdomen
    E=equipo(); a,P=de_pie(rod=8,x=.15); w=rad(L(48,-56,k)); t=A3([.95,-.16,1.10]); V,h,R,M=posar(lambda h,R:dict(l=brazo(h,'l',tron(R,D(8,L(14,60,k))),A3([math.sin(w),-math.cos(w),0]),(0,0,-1)),r=en_cintura(h,'r')),P,cuello=(0,2),hombro=dict(l=L(-.03,.05,k),r=0),abiertas='r',**a); viste('rotacion_interna_polea',V)
    polea(t,(0,0,1),E); b=manilla(M['l'][0],M['l'][1],E,t); cable(b,t,E); tubo((.95,-.16,1.10),(1.15,-.16,1.10),E['marco'],.045); pila(E,1.20,-.16,L(0,.20,k),giro=90,alto=1.75); tubo((1.20,-.50,.03),(1.20,.20,.03),E['marco'],.06); return dict(az=-24,el=12)
# ---------- cadera
def _empuje(k,ident,una,x):
    # como el hip thrust con barra: la espalda alta gira en el borde del banco y los pies no se mueven
    E=equipo(); zb=.42; an=rad(L(40,-1,k)); up=A3([0,math.cos(an),math.sin(an)]); fr=A3([0,-math.sin(an),math.cos(an)]); cad=A3([0,.36,zb-.005])+fr*.13-up*.36
    def P(h,R):
        p=lados(lambda s:((SG[s]*x,-.385,TOB),abierto(SG[s],8 if una else 14),(SG[s]*(x+.10),-.3,1)))
        if una: p['r']=pie(h,'r',(-.03,-.30,1),(0,-.72,-1),(0,.3,1),pf=6)
        return p
    V,h,R,M=posar(_cruzados,P,cadera=cad,arriba=up,frente=fr,curva=(0,-2,-2),cuello=L((0,0),(8,12),k),hombro=.10); viste(ident,V)
    caja((0,.50,zb-.045),(1.05,.30,.09),E['tapiz'],bis=.02); [(tubo((s*.42,.50,.03),(s*.42,.50,zb-.09),E['marco']),tubo((s*.42,.36,.025),(s*.42,.68,.025),E['marco'])) for s in(1,-1)]; return E,V,h,R,up,fr
def hip_thrust_una_pierna(k): _empuje(k,'hip_thrust_una_pierna',True,.085); return dict(az=70,el=8)
def hip_thrust_banda(k):
    # la banda cruza la cadera y cada punta va sujeta al suelo con una mancuerna pesada
    E,V,h,R,up,fr=_empuje(k,'hip_thrust_banda',False,.17); c=h('pelvis',A3([0,.0,.945])); q=V[TRONCO|(W0[:,IX['pelvis']]>.5)]; Q=(q-c)@np.stack([[1,0,0],up,fr],1); Q=Q[np.abs(Q[:,1])<.04]; X=np.abs(Q[:,0]).max()+.012; top=lambda x:Q[np.abs(Q[:,0]-x)<.03][:,2].max()+.012
    for d in(-.022,.022): pts=[c+A3([x,0,0])+fr*top(x)+up*d for x in(.13,.09,.045,0,-.045,-.09,-.13)]; g=[A3([s*.44,c[1]+d*.9,.13]) for s in(1,-1)]; liga(E,g[0],c+A3([X,0,0])+fr*top(.13)*.35+up*d,*pts,c+A3([-X,0,0])+fr*top(-.13)*.35+up*d,g[1],g=.013)
    for s in(1,-1): m=A3([s*.44,c[1],.115]); mancuerna(m,(0,1,0),E,r=.112,g=.10); cil(m-A3([0,.034,0]),m+A3([0,.034,0]),.026,E['banda'],14)
    return dict(az=58,el=13)
def buenos_dias_banda(k):
    # la banda va bajo los pies y por detrás del cuello; las manos solo la sostienen delante de los hombros
    E=equipo(); a,P=agachado(L(8,21,k),L(3,-5,k),L(3,52,k),x=.16,g=12)
    def m(h,R): return lados(lambda s:(lambda u:(lambda f:brazo(h,s,u,f,recto_a(f,tron(R,(1,.15,0),s))))(dobla(u,138,tron(R,(-.10,-.45,1),s))))(tron(R,D(40,62),s)))
    V,h,R,M=posar(m,P,curva=(L(0,5,k),)*3,cuello=L((0,0),(-10,-12),k),hombro=.05,**a); viste('buenos_dias_banda',V); p={s:suela(h,R,s,lado=.062) for s in 'lr'}; liga(E,p['l'],p['r'],g=.013); n=lambda x,y,z:h('spine_03',A3([x,y,z]))
    c={s:toma(E,M[s]) for s in 'lr'}; [liga(E,p[s],p[s]+A3([SG[s]*.006,0,.03]),c[s],n(SG[s]*.125,.045,1.478),n(SG[s]*.075,.118,1.462),g=.013) for s in 'lr']; liga(E,n(.075,.118,1.462),n(0,.135,1.455),n(-.075,.118,1.462),g=.013); return dict(az=112,el=9)
def zancada_pie_elevado(k):
    # los pies no se mueven: el de adelante va entero sobre un escalón y el cuerpo baja recto
    E=equipo(); H=.12; y0=-.36; yb=y0+.62; cy=L(y0+.365,y0+.345,k); al=L(42,62,k); bk=en_punta(-.11,yb,'r',5,al,polo=(-.12,-1,-.2)); t=A3(bk[0]); hz=lambda rod,q,dx:q[2]+math.sqrt(pierna(rod)**2-(cy-q[1])**2-dx**2)
    z0=min(hz(15,A3([.11,y0,TOB+H]),.0),hz(6,t,.0)); V,h,R,M=_paso('zancada_pie_elevado',lambda h,R:lados(lambda s:brazo(h,s,esp((.24,.03,-1),s),esp((.10,-.03,-1),s),(0,1,-.06))),dict(l=((.11,y0,TOB+H),abierto(1,5),(.16,-1,0)),r=bk),cadera=(0,cy,L(z0,.540,k)),arriba=UP(L(2,8,k))); mancuernas(M,E); caja((.11,y0-.07,H/2),(.40,.42,H-.004),E['marco'],bis=.012); caja((.11,y0-.07,H-.010),(.38,.40,.018),E['goma'],bis=.006); return dict(az=64,el=9)
# ---------- espalda y hombro
def remo_mochila(k):
    # una mano apoyada en una silla y la mochila colgando de su manilla, al costado de las piernas
    E=equipo(); zs=.45; inc=67; cad=A3([0,.20,.820])
    def m(h,R): u=va(A3([.10,-.02,-1]),tron(R,D(38,-52)),k); q=hombro_de(h,'r'); return dict(l=brazo(h,'l',u,(L(.02,.10,k),L(.0,-.12,k),-1),(0,1,0)),r=((q[0]-.01,q[1]-.02,zs+.004),(-1,0,0),(-.6,.9,0),(0,-1,0)))
    P=dict(l=plano(.17,.40,'l',10,polo=(.20,-1,0)),r=plano(-.13,.10,'r',4,polo=(-.10,-1,0))); V,h,R,M=posar(m,P,cadera=cad,arriba=UP(inc),frente=(0,-1,0),cuello=(-8,-12),hombro=dict(l=L(.10,-.02,k),r=.04),abiertas='r'); viste('remo_mochila',V)
    T=mat('tela','#3D5068',.85); T2=mat('tela2','#2C3A4C',.85); g=A3(M['l'][0]); b=g+A3([L(.004,.030,k),L(0,-.02,k),-.235]); caja(b,(.17,.27,.36),T,bis=.045); caja(b+A3([.095,0,-.05]),(.05,.20,.20),T2,bis=.02); cil(g-A3([0,.06,0]),g+A3([0,.06,0]),.0165,T2,12); [cil(g+A3([0,q*.06,0]),g+A3([0,q*.075,-.065]),.0135,T2,10) for q in(1,-1)]
    for q in(1,-1): z=[b+A3([-.085,q*.07,.15]),b+A3([-.125,q*.085,.05]),b+A3([-.125,q*.09,-.07]),b+A3([-.085,q*.095,-.15])]; [cil(a_,c_,.012,T2,8) for a_,c_ in zip(z,z[1:])]
    silla(E,-.21,-.32,zs,hacia=180); return dict(az=62,el=12)
def face_pull_banda(k):
    E=equipo(); a,P=de_pie(rod=12,x=.16,inc=-3,y=.05); t=A3([0,-1.10,1.52]); m=lambda h,R:lados(lambda s:brazo(h,s,tron(R,va(D(92,86),D(86,-2),k),s),va(esp((-.05,-1,.06),s),esp((-.14,-.72,.68),s),k),va(esp((1,0,-.15),s),esp((.72,.35,.55),s),k)))
    V,h,R,M=posar(m,P,hombro=L(.10,-.02,k),**a); viste('face_pull_banda',V); [liga(E,t+A3([SG[s]*.052,0,0]),toma(E,M[s]),g=.012) for s in 'lr']; cil(t-A3([0,0,.03]),t+A3([0,0,.03]),.058,E['banda'],18); tubo((0,-1.10,.03),(0,-1.10,1.95),E['marco'],.075); tubo((-.30,-1.10,.03),(.30,-1.10,.03),E['marco'],.06); tubo((0,-1.42,.03),(0,-.80,.03),E['marco'],.06); return dict(az=128,el=14)
# ---------- flexiones y fondos
def flexion_esfinge(k):
    # parte en plancha sobre los antebrazos y termina con los codos estirados: las manos no se mueven
    _flex(k,'flexion_esfinge',L(*AB_ESF,k),par(lambda s:((s*.20,Y_ESF,.002),(s,0,0),(s*.10,.55,-1),(0,-1,0))),0,True,72,12); return dict(az=74,el=9)
AB_ESF=(5.0,12.0); Y_ESF=-.600
def flexion_explosiva(k):
    # k = 0 es el salto, con las manos en el aire; caen con los codos algo doblados y el cuerpo sigue bajando
    a=min(1,k/.24); b=max(0,(k-.24)/.76); z=.10*(1-a)**1.0; ab=L(L(21.9,16.2,a),3.2,b); _flex(k,'flexion_explosiva',ab,par(lambda s:((s*.31,-.195,.002+z),(s,0,0),(s*.75,.75,.35),(0,-1,-.25*(1-a)))),L(L(.10,.04,a),0,b),True,62,14); return dict(az=70,el=6)
def _centro_masa(h):
    # y del centro de masa, con el peso de cada parte del cuerpo (tabla de De Leva 1996, redondeada)
    p=lambda b,q=None:h(b,J[(q or b)+'.head']); m=lambda a,b,f:a+(b-a)*f; c=[(.069,h('head',J['head.tail']*.5+J['head.head']*.5)),(.435,(p('spine_01')*.5+p('spine_03')*.5))]
    for s in 'lr': a,b,c_,d,e,f=p('upperarm_'+s),p('lowerarm_'+s),p('hand_'+s),p('thigh_'+s),p('calf_'+s),p('foot_'+s); c+=[(.027,m(a,b,.58)),(.022,m(b,c_,.55)),(.142,m(d,e,.41)),(.043,m(e,f,.45)),(.014,f)]
    return float(sum(w*q[1] for w,q in c)/sum(w for w,_ in c))
def fondos_barra_recta(k,F=None):
    # la segunda mitad del muscle-up: la barra roza el cuerpo por delante, el tronco se inclina y las piernas se adelantan para que el peso quede cerca de las manos
    E=equipo(); zb=1.42; z,inc,pa=F or L(*FBR,k); cad=A3([0,.1,zb+z-.48]); M=par(lambda s:((s*.27,0,zb),(s,0,0),(s*.45,1,.12))); a=rad(pa); zona=W0[:,[q for q,b in enumerate(B) if b.split('_')[0] in('pelvis','spine','thigh')]].sum(1)>.7
    P=lambda h,R:lados(lambda s:pie(h,s,(SG[s]*.01,-math.sin(a),-math.cos(a)),(0,-math.sin(a-.05),-math.cos(a-.05)),(0,-math.cos(a),math.sin(a)),pf=30))
    for i in range(7):
        V,h,R,_=posar(M,P,n=1,calla=i<6,cadera=cad,arriba=UP(inc),frente=(0,-1,0),curva=L((0,0,0),(3,3,2),k),cuello=L((-2,-4),(-6,-10),k),hombro=0,encoge=L(-.06,.06,k)); g=(hombro_de(h,'l')+hombro_de(h,'r'))/2; cu=V[zona&(np.abs(V[:,2]-zb)<.022)&(np.abs(V[:,0])<.2)]
        if i<6: cad=cad+A3([0,-.001-cu[:,1].min() if len(cu) else 0,zb+z-g[2]])
    viste('fondos_barra_recta',V); _barra_fija(E,.27,zb=zb); return dict(az=106,el=7)
FBR=((.568,26,2),(.32,46,24))      # hombros sobre la barra, inclinación del tronco y piernas adelante: con esto el centro de masa queda a menos de 7 cm de la barra
# ---------- abdomen
def limpiaparabrisas(k):
    # las piernas van de un lado al otro; la pelvis gira con ellas y los hombros no se despegan del suelo
    E=equipo(); t=L(-1,1,suave(k)); ph,th=rad(36*t),rad(52*t); g=36*t/3; u=A3([math.sin(th),-.10,math.cos(th)]); P=lambda h,R:lados(lambda s:pie(h,s,u-R['pelvis']@A3([SG[s]*.05,0,0]),u+R['pelvis']@A3([-SG[s]*.03,-.05,0]),(0,1,0),pf=16))
    m=lambda h,R:lados(lambda s:(lambda q:((SG[s]*(abs(q[0])+.50),q[1]-.06,.036),(0,1,0),(0,1,.1),(SG[s],0,0)))(hombro_de(h,s)))
    V,h,R,M=_hombros_en((.48,.125),m,P,cadera=(0,0,ZL),arriba=(0,1,0),frente=(math.sin(ph),0,math.cos(ph)),curva=((0,0,GIRO*g),)*3,cuello=(2,3),hombro=0,abiertas=True); viste('limpiaparabrisas',V); estera(E,-.35,1.02,x=.42); return dict(az=38,el=26)
GIRO=-1
TODOS={f.__name__:f for f in(curl_polea_atras,hip_thrust_una_pierna,zancada_pie_elevado,rotacion_interna_polea,hip_thrust_banda,remo_mochila,flexion_esfinge,flexion_explosiva,fondos_barra_recta,limpiaparabrisas,buenos_dias_banda,face_pull_banda)}
