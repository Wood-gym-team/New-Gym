# Aperturas, elevaciones, rotación externa y hombro posterior
from ej_tiron2 import *
from ej_tiron2 import _cojin_pecho
from ej_empuje import INCL, PIES_SENT
from ej_empuje2 import DECL, GD, CAD_D, pies_decl, banco_decl, arriba_de
rad=math.radians
DEL=lambda el,pl:A3([math.cos(rad(el))*math.cos(rad(pl)),-math.cos(rad(el))*math.sin(rad(pl)),math.sin(rad(el))])      # hacia dónde va el brazo cuando sigue subiendo en su plano
HOR=lambda pl:A3([math.sin(rad(pl)),math.cos(rad(pl)),0])                                                             # a lo largo del suelo, perpendicular al plano del brazo
ADE=lambda pl:A3([-math.sin(rad(pl)),-math.cos(rad(pl)),0])                                                           # hacia dónde se cierra el brazo en una apertura
def _abraza(h,R,s,el,pl,codo,eje): u=tron(R,D(el,pl),s); f=dobla(u,codo,tron(R,ADE(pl),s)); return brazo(h,s,u,f,recto_a(f,tron(R,eje,s)))
# ---------- aperturas: el codo queda fijo y el brazo abre en arco
def _apertura(k,ident,el,pl,postura,pies,cad,codo=20,eje=(0,0,-1)):
    e,p=L(*el,k),L(*pl,k); V,h,R,M=posar(lambda h,R:lados(lambda s:_abraza(h,R,s,e,p,codo,eje)),pies,cadera=cad,hombro=L(.08,0,k),**postura); viste(ident,V); return equipo(),V,h,R,M
def _poleas_bajas(E,M,k,y,x=1.0,alto=1.35,sube=.24):
    for s in 'lr': t=A3([SG[s]*x,y,.16]); polea(t,(0,1,0),E); b=manilla(M[s][0],M[s][1],E,t); cable(b,t,E); pila(E,SG[s]*(x+.22),y,L(sube,0,k),giro=90,alto=alto); tubo((SG[s]*x,y,.10),(SG[s]*(x+.22),y,.05),E['marco'],.05)
def aperturas_inclinadas(k): z=.45; cad=(0,0,z+.135); E,V,h,R,M=_apertura(k,'aperturas_inclinadas',(116,86),(78,-4),INCL(30),PIES_SENT,cad); mancuernas(M,E); respaldo(E,cad,-60,sep=.143); asiento(E,z,-.10,.34); return dict(az=128,el=22)
def aperturas_declinadas(k): E,V,h,R,M=_apertura(k,'aperturas_declinadas',(74,78),(78,-4),DECL(GD),pies_decl,CAD_D); mancuernas(M,E); banco_decl(E,h); return dict(az=138,el=26)
def aperturas_polea_plano(k): z=.45; E,V,h,R,M=_apertura(k,'aperturas_polea_plano',(86,82),(80,-4),ACOSTADO,PIES_BANCO,(0,0,z+.147)); _poleas_bajas(E,M,k,.46); banco(E,z); return dict(az=150,el=26)
def aperturas_polea_inclinado(k): z=.45; cad=(0,0,z+.135); E,V,h,R,M=_apertura(k,'aperturas_polea_inclinado',(116,86),(80,-4),INCL(30),PIES_SENT,cad); _poleas_bajas(E,M,k,.38); respaldo(E,cad,-60,sep=.143); asiento(E,z,-.10,.34); return dict(az=138,el=20)
def _paso(k,inc): return dict(cadera=(0,-.02,.862),arriba=UP(inc),frente=(0,-1,0),cuello=(2,6)),{'l':plano(.13,-.30,'l',6),'r':en_punta(-.13,.24,'r',8,28)}
def cruce_polea_baja(k):
    E=equipo(); a,P=_paso(k,6); el,pl=L((38,8),(98,98),k); V,h,R,M=posar(lambda h,R:lados(lambda s:(lambda u:brazo(h,s,u,dobla(u,18,tron(R,va(DEL(20,20),ADE(80),k),s)),tron(R,va((-.2,1,-.2),(.75,.1,-.6),k),s)))(tron(R,D(el,pl),s))),P,hombro=L(0,.10,k),encoge=L(0,.06,k),**a); viste('cruce_polea_baja',V)
    for s in 'lr': g=SG[s]; t=A3([g*1.02,.22,.16]); polea(t,(0,1,0),E); b=manilla(M[s][0],M[s][1],E,t); cable(b,t,E); pila(E,g*1.22,.22,L(0,.30,k),giro=90,alto=2.10); tubo((g*1.02,.22,.10),(g*1.22,.22,.05),E['marco'],.05)
    tubo((-1.22,.22,2.12),(1.22,.22,2.12),E['marco'],.06); return dict(az=20,el=12)
def aperturas_polea_un_brazo(k):
    E=equipo(); a,P=de_pie(rod=10,x=.17,inc=6); el,pl=L((82,2),(50,112),k); t=A3([1.05,.10,2.0])
    V,h,R,M=posar(lambda h,R:dict(l=_abraza(h,R,'l',el,pl,20,(0,L(.3,-.2,k),-1)),r=en_cintura(h,'r')),P,hombro=dict(l=L(0,.12,k),r=0),abiertas='r',**a); viste('aperturas_polea_un_brazo',V); polea(t,(0,1,0),E); b=manilla(M['l'][0],M['l'][1],E,t); cable(b,t,E); pila(E,1.27,.10,L(0,.30,k),giro=90,alto=2.10); tubo((1.05,.10,2.08),(1.27,.10,2.12),E['marco'],.05); return dict(az=-4,el=10)
# ---------- elevación frontal: hasta la altura de los ojos
FRONTAL=(14,112)
def _frontal(k,ident,ag,codo=8,pl=80,eje=RECTO,uno=False,x=.14,ini=14):
    a,P=de_pie(rod=8,x=x,inc=0,y=.035); el=L(ini,FRONTAL[1],k); f=(lambda m:fija(m,ag)) if ag and not uno else (lambda m:m)
    def b(h,R,s): u=tron(R,D(el,pl),s); return brazo(h,s,u,dobla(u,codo,(0,-math.cos(rad(el)),math.sin(rad(el)))),eje(s))
    V,h,R,M=posar(lambda h,R:dict(l=b(h,R,'l'),r=en_cintura(h,'r')) if uno else f(lados(lambda s:b(h,R,s))),P,cuello=(0,2),hombro=dict(l=L(.02,.14,k),r=0 if uno else L(.02,.14,k)),encoge=dict(l=L(0,.08,k),r=0 if uno else L(0,.08,k)),abiertas='r' if uno else False,**a); viste(ident,V); return equipo(),V,h,R,M
def elevacion_frontal_mancuernas(k): E,V,h,R,M=_frontal(k,'elevacion_frontal_mancuernas',None,ini=25); mancuernas(M,E); return dict(az=48,el=10)
def elevacion_frontal_barra(k): E,V,h,R,M=_frontal(k,'elevacion_frontal_barra',.24); barra(medio(M),(1,0,0),E,discos=((.15,.04),)); return dict(az=48,el=10)
def elevacion_frontal_disco(k):
    # el disco se toma por los lados, como un volante
    E=equipo(); a,P=de_pie(rod=8,x=.14,inc=0,y=.035); el=L(30,110,k); r=.19; w=rad(el+L(28,0,k)); ax=A3([0,-math.sin(w),-math.cos(w)]); tg=A3([0,ax[2],-ax[1]]); tg=-tg if tg[2]>0 else tg
    def m(h,R):
        q=hombro_de(h,'l'); u=A3([0,-math.sin(rad(el)),-math.cos(rad(el))]); g=q+u*math.sqrt(alcance(12)**2-(r-abs(q[0]))**2); return lados(lambda s:((SG[s]*r,*g[1:]),tuple(tg),(SG[s]*.6,.4,-.6)))
    V,h,R,M=posar(m,P,cuello=(0,2),hombro=L(.02,.14,k),encoge=L(0,.08,k),**a); viste('elevacion_frontal_disco',V); disco(medio(M),ax,E,r,.04); return dict(az=48,el=10)
def elevacion_frontal_polea(k):
    # de espaldas a la polea, con el cable entre las piernas
    E=equipo(); a,P=de_pie(rod=8,x=.21,g=16,inc=2,y=.03); el=L(16,112,k); t=A3([0,.62,.15])
    def m(h,R): u=tron(R,(L(-.16,-.10,k),-math.sin(rad(el)),-math.cos(rad(el)))); return dict(l=brazo(h,'l',u,dobla(u,8,(-.1,-math.cos(rad(el)),math.sin(rad(el)))),(1,0,0)),r=en_cintura(h,'r'))
    V,h,R,M=posar(m,P,cuello=(0,2),hombro=dict(l=L(.10,.16,k),r=0),encoge=dict(l=L(0,.08,k),r=0),abiertas='r',**a); viste('elevacion_frontal_polea',V); polea(t,(1,0,0),E); b=manilla(M['l'][0],M['l'][1],E,t); cable(b,t,E); tubo((0,.62,.09),(0,.96,.09),E['marco'],.05); pila(E,0,.96,L(0,.34,k),alto=1.75); tubo((-.30,.96,.03),(.30,.96,.03),E['marco'],.06); return dict(az=48,el=10)
# ---------- elevación lateral
def _lat(h,R,s,k,el=(10,89),pl=(28,32),codo=12,mundo=False):
    e,p=L(*el,k),L(*pl,k); T_=(lambda v:esp(v,s)) if mundo else (lambda v:tron(R,v,s)); u=T_(D(e,p)); return brazo(h,s,u,dobla(u,codo,T_(ADE(p)+A3([0,0,.2]))),T_(HOR(p)))
def lateral_sentado(k):
    E=equipo(); z=.45; V,h,R,M=posar(lambda h,R:lados(lambda s:_lat(h,R,s,k,el=(20,89),pl=(8,32))),PIES_SENT,**sentado(z,2),cuello=(0,2),hombro=L(.02,.08,k),encoge=L(0,.05,k)); viste('lateral_sentado',V); mancuernas(M,E); banco(E,z,y0=-.16,y1=.90); return dict(az=30,el=16)
def lateral_un_brazo(k):
    # inclinado hacia el lado que trabaja, afirmado de un poste con la otra mano
    E=equipo(); g=9; up=A3([math.sin(rad(g)),0,math.cos(rad(g))]); X=-.20; P=lados(lambda s:plano(X+SG[s]*.10,.03,s,10)); po=A3([-.62,-.06,1.12]); cx=X+.02+.86*math.tan(rad(g)); dx=cx-.105*math.cos(rad(g))-(X-.10)
    cad=A3([cx,0,TOB+math.sqrt(pierna(5)**2-dx*dx-.0009)-.105*math.sin(rad(g))-.004])      # la pierna de afuera queda casi estirada
    V,h,R,M=posar(lambda h,R:dict(l=_lat(h,R,'l',k,el=(6,90),mundo=True),r=(po,(0,0,-1),(-.3,.8,-.5))),P,cadera=cad,arriba=tuple(up),frente=(0,-1,0),cuello=((0,3,0),(0,4,0)),hombro=dict(l=L(.02,.08,k),r=.12),encoge=dict(l=L(0,.05,k),r=0)); viste('lateral_un_brazo',V); mancuerna(M['l'][0],M['l'][1],E); tubo((po[0],po[1],.03),(po[0],po[1],1.75),E['marco'],.036); tubo((po[0]-.05,po[1]-.42,.03),(po[0]-.05,po[1]+.42,.03),E['marco'],.06); return dict(az=26,el=10)
def lateral_polea_baja(k):
    E=equipo(); a,P=de_pie(rod=8); t=A3([-.80,-.16,.16]); V,h,R,M=posar(lambda h,R:dict(l=_lat(h,R,'l',k,el=(L(8,8,k),88)),r=en_cintura(h,'r')),P,hombro=dict(l=L(.02,.08,k),r=0),encoge=dict(l=L(0,.05,k),r=0),cuello=(0,2),abiertas='r',**a); viste('lateral_polea_baja',V); polea(t,(0,1,0),E); b=manilla(M['l'][0],M['l'][1],E,t); cable(b,t,E); pila(E,-1.08,-.16,L(0,.30,k),giro=90,alto=1.75); tubo((-.80,-.16,.09),(-1.08,-.16,.05),E['marco'],.05); return dict(az=22,el=12)
def elevacion_y(k):
    # brazos en V, 40 grados delante del costado y pulgares hacia arriba
    E=equipo(); a,P=de_pie(rod=8,x=.14); e=L(19,90,k); p=40; V,h,R,M=posar(lambda h,R:lados(lambda s:(lambda u:brazo(h,s,u,dobla(u,6,tron(R,DEL(e,p),s)),tron(R,-DEL(e,p),s)))(tron(R,D(e,p),s))),P,cuello=(0,2),hombro=L(.02,.08,k),encoge=L(0,.05,k),**a); viste('elevacion_y',V); mancuernas(M,E); return dict(az=30,el=16)
def lateral_inclinado(k):
    # acostado sobre el costado derecho en un banco inclinado; sube el brazo de arriba
    E=equipo(); g=35; c,n_=math.cos(rad(g)),math.sin(rad(g)); up=A3([0,c,n_]); no=A3([0,-n_,c]); cad=A3([0,-.05,.70]); el=L(16,95,k)
    def pies(h,R):
        def f(s): u=nz(A3([-.05 if s=='l' else -.22,-.93,-.52 if s=='l' else -.62])); v=nz(A3([.06 if s=='l' else .30,-.90,-.50 if s=='l' else -.62])); r=pie(h,s,u,v,(-1,0,0),pf=12); return r
        return lados(f)
    def m(h,R): u=tron(R,D(el,L(70,30,k))); return dict(l=brazo(h,'l',u,dobla(u,10,tron(R,DEL(el,30))),tron(R,HOR(30))),r=(lambda v:brazo(h,'r',v,dobla(v,96,-up),(1,0,.2)))(nz(A3([-1,0,0])+no*.10+up*.06)))
    V,h,R,M=posar(m,pies,cadera=cad,arriba=tuple(up),frente=(-1,0,0),cuello=((0,8,0),(0,12,0)),hombro=dict(l=L(.04,.06,k),r=.20)); viste('lateral_inclinado',V); mancuerna(M['l'][0],M['l'][1],E)
    q=V[TRONCO]; q=np.concatenate([q,V[W0[:,IX['clavicle_r']]+W0[:,IX['upperarm_r']]>.75]]); e=((q-cad)@-no).max(); o=cad-no*(e-.030); caja(o+up*.25-no*.035,(.34,.86,.07),E['tapiz'],ejes=[[1,0,0],up,no],bis=.02); ba=o-no*.09; tubo(ba-up*.12,ba+up*.60,E['marco'],.05)
    for t in(-.06,.46): p=ba+up*t; tubo((0,p[1],.05),p,E['marco']); tubo((-.26,p[1],.025),(.26,p[1],.025),E['marco'])
    tubo((0,(ba-up*.06)[1],.03),(0,(ba+up*.46)[1],.03),E['marco'],.045); r=A3(M['r'][0]); return dict(az=-52,el=16)
# ---------- rotación externa: el codo a 90 grados y pegado al cuerpo, gira el antebrazo
def rotacion_externa_polea(k):
    E=equipo(); a,P=de_pie(rod=8,x=.15); w=rad(L(-58,42,k)); t=A3([-.85,-.16,1.10]); V,h,R,M=posar(lambda h,R:dict(l=brazo(h,'l',tron(R,D(8,L(60,10,k))),A3([math.sin(w),-math.cos(w),0]),(0,0,-1)),r=en_cintura(h,'r')),P,cuello=(0,2),hombro=dict(l=L(.05,-.05,k),r=0),abiertas='r',**a); viste('rotacion_externa_polea',V)
    polea(t,(0,0,1),E); b=manilla(M['l'][0],M['l'][1],E,t); cable(b,t,E); tubo((-.85,-.16,1.10),(-1.05,-.16,1.10),E['marco'],.045); pila(E,-1.10,-.16,L(0,.20,k),giro=90,alto=1.75); q=(h('upperarm_l',(J['upperarm_l.head']+J['lowerarm_l.head']*2)/3)+h('spine_02',J['spine_02.head']))/2; tubo((-1.10,-.50,.03),(-1.10,.20,.03),E['marco'],.06); return dict(az=150,el=14)
def rotacion_externa_mancuerna(k):
    # acostado sobre el costado derecho; el brazo de arriba va pegado al cuerpo
    E=equipo(); cad=A3([0,-.25,.207]); w=rad(L(-38,62,k))
    def pies(h,R): return lados(lambda s:pie(h,s,nz(A3([-.62,-.78,-.05 if s=='l' else -.02])),nz(A3([.75,-.66,-.06 if s=='l' else -.02])),(-1,0,0),pf=18))
    def m(h,R): return dict(l=brazo(h,'l',tron(R,D(L(14,10,k),L(50,10,k))),A3([-math.cos(w),0,math.sin(w)]),(0,-1,0)),r=(A3([-.05,.90,.055]),(1,0,0),(-1,-.2,-.3),(0,1,0)))      # la cabeza descansa sobre el brazo de abajo
    V,h,R,M=posar(m,pies,cadera=cad,arriba=(0,1,.12),frente=(-1,0,0),cuello=((0,-12,0),(0,-14,0)),hombro=dict(l=L(.06,-.04,k),r=.15),encoge=dict(l=0,r=.45),abiertas='r'); viste('rotacion_externa_mancuerna',V); mancuerna(M['l'][0],M['l'][1],E); caja((-.05,.05,.012),(.80,2.0,.024),E['goma'],bis=.008); return dict(az=-62,el=22)
def press_cubano(k):
    # tres partes: codos arriba, gira los antebrazos y empuja sobre la cabeza
    E=equipo(); a,P=de_pie(rod=8,x=.14,y=.02); t=k*3; F=lambda i:max(0,min(1,t-i)); S=lambda x:x*x*(3-2*x); A_,B_,C_=S(F(0)),S(F(1)),S(F(2)); el=12+(86-12)*A_+(168-86)*C_; pl=60+(14-60)*A_+(26-14)*C_; w=rad(180*B_)
    def m(h,R):
        def f(s):
            u=tron(R,D(el,pl),s); ab=va(u,esp((-.06,-.12,-1),s),A_) if C_<=0 else None; v=esp(A3([-.06,-math.sin(w)*1.0-.10*(1-B_),-math.cos(w)]),s) if C_<=0 else esp((-.06*(1-C_)-.08*C_,-.05*(1-C_),1),s); v=nz(ab)*(1-S(min(1,B_*4)))+nz(v)*S(min(1,B_*4)) if C_<=0 else v
            return brazo(h,s,u,v,(SG[s],0,0))
        return lados(f)
    V,h,R,M=posar(m,P,cuello=(0,2),hombro=.04+.08*C_,encoge=.06*A_+.12*C_,**a); viste('press_cubano',V); mancuernas(M,E,r=.05,g=.055); return dict(az=32,el=10)
# ---------- hombro posterior
def _abre_atras(h,R,s,k,el=(86,88),pl=(92,-5),codo=14): e,p=L(*el,k),L(*pl,k); return _abraza(h,R,s,e,p,codo,(0,0,-1))
def vuelos_polea(k):
    # los cables se cruzan: cada mano toma la polea del otro lado
    E=equipo(); a,P=de_pie(rod=12,x=.16,inc=-2,y=.03); V,h,R,M=posar(lambda h,R:lados(lambda s:_abre_atras(h,R,s,k,el=(L(84,84,k),88),pl=(96,-5))),P,cuello=(0,2),hombro=L(.10,-.02,k),**a); viste('vuelos_polea',V)
    for s in 'lr': g=-SG[s]; t=A3([g*.92,-.62,1.40+.04*SG[s]]); polea(t,(0,0,1),E); b=manilla(M[s][0],M[s][1],E,t); cable(b,t,E); pila(E,g*1.12,-.62,L(0,.26,k),giro=90,alto=1.95); tubo((g*.92,-.62,t[2]),(g*1.02,-.62,t[2]),E['marco'],.045)
    tubo((-1.12,-.62,1.97),(1.12,-.62,1.97),E['marco'],.06); return dict(az=150,el=16)
def _bent(inc,rod=20,x=.15): return dict(cadera=(0,.26,cadera_z(rod,.23,x-.105)),arriba=UP(inc),frente=(0,-1,0)),lados(lambda s:plano(SG[s]*x,.03,s,10))
def _vuelo(h,R,s,k,ind=(.08,.02,-1),codo=16): p=-4; u=va(esp(ind,s),tron(R,D(86,p),s),k); return brazo(h,s,u,dobla(u,codo,va(esp((-1,-.1,0),s),tron(R,ADE(p),s),k)),va(esp((-.35,1,0),s),tron(R,(0,0,-1),s),k))
def vuelos_de_pie(k): E=equipo(); a,P=_bent(70); V,h,R,M=posar(lambda h,R:lados(lambda s:_vuelo(h,R,s,k)),P,cuello=(-10,-16),hombro=L(.10,-.02,k),**a); viste('vuelos_de_pie',V); mancuernas(M,E); return dict(az=142,el=20)
def vuelos_inclinado(k):
    # la frente apoyada en el borde del respaldo
    E=equipo(); a,P=_bent(68); V,h,R,M=posar(lambda h,R:lados(lambda s:_vuelo(h,R,s,k)),P,cuello=(4,2),hombro=L(.10,-.02,k),**a); viste('vuelos_inclinado',V); mancuernas(M,E); q=V[W0[:,IX['head']]>.8]; d=nz(R['head']@A3([0,-.80,.50])); c=A3([0,*(q[(q@d).argmax()])[1:]])
    g=rad(38); u=A3([0,math.sin(g),math.cos(g)]); no=A3([0,math.cos(g),-math.sin(g)]); m=c-u*.36+no*.01; caja(m,(.28,.07,.70),E['tapiz'],ejes=[[1,0,0],no,u],bis=.02)      # el respaldo se aleja hacia abajo: los pies quedan libres
    b=m+no*.055; w=b-u*.30; zs=w[2]-.02; caja((0,w[1]-.24,zs),(.30,.34,.07),E['tapiz'],bis=.02); tubo(b+u*.26,b-u*.30,E['marco'],.045); tubo(b+u*.06,(0,(b+u*.06)[1]-.02,.03),E['marco']); tubo((0,w[1]-.24,zs-.04),(0,w[1]-.24,.03),E['marco']); p=(b+u*.06)[1]-.02; tubo((0,w[1]-.24,.03),(0,p,.03),E['marco']); [tubo((-.24,y,.025),(.24,y,.025),E['marco']) for y in(w[1]-.24,p)]
    return dict(az=128,el=18)
def vuelos_acostado(k):
    E=equipo(); inc=55; cad=A3([0,.16,.66]); P=lados(lambda s:en_punta(SG[s]*.14,.68,s,6,34,polo=(0,-1,-.4))); V,h,R,M=posar(lambda h,R:lados(lambda s:_vuelo(h,R,s,k,ind=(.10,-.02,-1))),P,cadera=cad,arriba=UP(inc),frente=(0,-1,0),cuello=(-8,-10),hombro=L(.10,-.02,k)); viste('vuelos_acostado',V); mancuernas(M,E); _cojin_pecho(E,V,cad,inc); return dict(az=132,el=18)
def vuelos_polea_baja(k):
    E=equipo(); a,P=_bent(64,rod=26,x=.17); t=A3([-.85,-.22,.16]); V,h,R,M=posar(lambda h,R:dict(l=_vuelo(h,R,'l',k,ind=(-.30,-.05,-1)),r=en_muslo(h,'r')),P,cuello=(-10,-14),hombro=dict(l=L(.16,-.02,k),r=.04),abiertas='r',**a); viste('vuelos_polea_baja',V); polea(t,(0,1,0),E); b=manilla(M['l'][0],M['l'][1],E,t); cable(b,t,E); pila(E,-1.10,-.22,L(0,.28,k),giro=90,alto=1.75); tubo((-.85,-.22,.09),(-1.10,-.22,.05),E['marco'],.05); return dict(az=140,el=16)
def remo_cara_cuerda(k):
    E=equipo(); z=.45; t=A3([0,-1.25,1.22]); P=lados(lambda s:((SG[s]*.20,-.40,TOB),abierto(SG[s],10),(SG[s]*.25,-1,1)))
    V,h,R,M=posar(lambda h,R:lados(lambda s:brazo(h,s,tron(R,va(D(88,86),D(86,-2),k),s),va(esp((-.05,-1,.06),s),esp((-.30,-.85,.40),s),k),va(esp((1,0,-.15),s),esp((.80,-.05,.60),s),k))),P,**sentado(z,-2),cuello=(0,2),hombro=L(.10,-.02,k)); viste('remo_cara_cuerda',V); c=medio(M); w=c+nz(t-c)*L(.18,.16,k)
    for s in 'lr': g,e=A3(M[s][0]),nz(M[s][1])*SG[s]; e=e if e[0]*SG[s]>0 else -e; cil(g-e*.05,g+e*.085,.013,E['goma'],10); cil(g+e*.085,g+e*.105,.024,E['goma'],12); cil(g-e*.05,w,.012,E['goma'],8)
    cable(w,t,E); polea(t,(1,0,0),E); tubo((0,-1.25,1.22),(0,-1.45,1.22),E['marco'],.045); pila(E,0,-1.50,L(0,.30,k),alto=1.95); tubo((-.30,-1.50,.03),(.30,-1.50,.03),E['marco'],.06); banco(E,z,y0=-.16,y1=.80); return dict(az=128,el=14)
def remo_posterior_barra(k):
    # agarre ancho y codos abiertos: la barra va al pecho alto
    E=equipo(); a,P=_bent(64,rod=26); x=.44; f=lambda y,z:par(lambda s:((s*x,y,z),(s,0,0),L((s*.8,.1,.8),(s*1,-.02,1.1),k)))
    V,h,R,M=posar(f(-.3,.9),P,n=0,calla=True,cuello=(-10,-14),hombro=L(.08,-.02,k),**a); q=hombro_de(h,'l'); y=q[1]+.035; z0=q[2]-math.sqrt(alcance(5)**2-(x-q[0])**2-.035**2); V,h,R,M=posar(f(y,L(z0,debajo(V,y)-.004,k)),P,n=0,cuello=(-10,-14),hombro=L(.08,-.02,k),**a); viste('remo_posterior_barra',V); barra(medio(M),(1,0,0),E,discos=((.19,.04),)); return dict(az=128,el=14)
TODOS={f.__name__:f for f in(aperturas_inclinadas,aperturas_declinadas,aperturas_polea_plano,aperturas_polea_inclinado,cruce_polea_baja,aperturas_polea_un_brazo,elevacion_frontal_mancuernas,elevacion_frontal_barra,elevacion_frontal_disco,elevacion_frontal_polea,lateral_sentado,lateral_un_brazo,lateral_inclinado,lateral_polea_baja,elevacion_y,press_cubano,rotacion_externa_polea,rotacion_externa_mancuerna,vuelos_polea,vuelos_inclinado,vuelos_acostado,vuelos_de_pie,vuelos_polea_baja,remo_cara_cuerda,remo_posterior_barra)}
