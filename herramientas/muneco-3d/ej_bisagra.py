# Bisagra de cadera, puentes y espalda baja
from ej_biceps import *
from ej_empuje2 import smith
from ej_biceps import _polea_baja
suave=lambda t:t*t*(3-2*t)
def _levanta(k,ini,x=.13,g=10,xm=.27,eje=lambda s:(s,0,0),z0=.225,y=None,base=0,cur=15,hom=.18,fase=1.45,fin=(6,0,0),cue=(-9,-13),lejos=0,codo=4):
    # del suelo (o de los soportes) hasta quedar de pie, con los brazos estirados y la barra pegada a las piernas.
    # ini = rodilla y canilla al partir; la inclinación del tronco sale sola: es la que hace falta para llegar a la barra
    y=y or (lambda V,z:pegada(V,z,.5)-lejos); mano=lambda by,bz:par(lambda s:((s*xm,by,bz),eje(s),(s*.6,.8,0)))
    def cuerpo(k,inc0):
        t=suave(min(1,k*fase)); c=cur*(1-k)/3; a,P=agachado(L(ini[0],fin[0],t),L(ini[1],fin[1],t),L(inc0,fin[2],k**1.3),x=x,g=g,z=base); by,bz=-.08,.5; kw=dict(pies=P,curva=(c,c,c),cuello=(cue[0]*(1-k),cue[1]*(1-k)),hombro=L(hom,.03,k),encoge=L(-.08,-.02,k),**a)
        for i in range(5): V,h,R=posa(manos=mano(by,bz),avisa=False,**kw); by=y(V,bz); bz=colgando(h,xm,by,codo)-.009
        V,h,R=posa(manos=(M:=mano(by,bz)),**kw); return V,h,R,M,by,bz
    inc=60
    for _ in range(7): q=cuerpo(0,inc); inc+=max(-15,min(15,(q[5]-z0)*130))
    return q if k==0 else cuerpo(k,inc),(q[4],q[5])
DL=dict(az=52,el=9)
def peso_muerto(k): E=equipo(); (V,h,R,M,y,z),o=_levanta(k,segun((84,13),(80,12)),xm=segun(.27,.25),hom=segun(.18,.22),cur=segun(15,17)); viste('peso_muerto',V); barra((0,y,z),(1,0,0),E); return DL.copy()
def peso_muerto_sumo(k): E=equipo(); (V,h,R,M,y,z),o=_levanta(k,(92,9),x=.36,g=38,xm=.13,cur=12); viste('peso_muerto_sumo',V); barra((0,y,z),(1,0,0),E); return dict(az=38,el=9)
def rack_pull(k):
    E=equipo(); (V,h,R,M,y,z),o=_levanta(k,(36,6),z0=.50,cur=9,hom=.10); viste('rack_pull',V); barra((0,y,z),(1,0,0),E)
    for s in(1,-1):
        X=s*.52; yb=o[0]+.10; tubo((X,yb+.26,.03),(X,yb+.26,1.30),E['marco'],.06); tubo((X,yb-.34,.03),(X,yb-.34,1.30),E['marco'],.06); tubo((X,yb-.42,.03),(X,yb+.34,.03),E['marco'],.06); tubo((X,yb-.34,o[1]-.040),(X,yb+.26,o[1]-.040),E['hierro'],.05)
    tubo((-.52,yb+.26,.03),(.52,yb+.26,.03),E['marco'],.06); return dict(az=48,el=10)
def peso_muerto_hexagonal(k):
    # parado dentro del marco: los brazos cuelgan a los lados, sobre el medio del pie
    E=equipo(); y0=-.04; pose_=__import__('pose'); (V,h,R,M,y,zm),o=_levanta(k,(98,20),x=.13,g=8,xm=.30,z0=.325,eje=lambda s:(0,1,0),y=lambda V,z:y0,cur=12); viste('peso_muerto_hexagonal',V); m=E['acero']; z=zm-.10; pose_.REG['barra']=A3([0,y0,z])      # manillas altas, 10 cm sobre el marco
    for s in(1,-1):
        cil((s*.30,y0-.24,z),(s*.30,y0+.24,z),.0165,m,12); cil((s*.30,y0-.085,zm),(s*.30,y0+.085,zm),.0175,E['goma'],12); [cil((s*.30,y0+q*.085,zm),(s*.30,y0+q*.105,z),.014,m,10) for q in(1,-1)]
        for q in(1,-1): cil((s*.22,y0+q*.36,z),(s*.42,y0,z),.0165,m,12)
        cil((-.23,y0+s*.36,z),(.23,y0+s*.36,z),.0165,m,12); cil((s*.41,y0,z),(s*.76,y0,z),.024,m,12); [disco((s*(.50+i*.052),y0,z),(1,0,0),E,.225,.045) for i in range(2)]
    return dict(az=44,el=14)
def peso_muerto_polea(k):
    E=equipo(); (V,h,R,M,y,z),o=_levanta(k,(72,8),z0=.40,xm=.20,lejos=.045,cur=9,hom=.12); viste('peso_muerto_polea',V); c=A3([0,y,z]); barra_corta(c,(1,0,0),E,.56); t=A3([0,-.60,.13]); _polea_baja(E,c,t,k,sube=.36); return dict(az=72,el=10)
# ---------- bisagra pura: la rodilla casi no se mueve
def _rumano(k,inc,rod,cy,x=.14,xm=.33,base=0,cur=0,yfijo=None,pie_y=.03):
    hz=base+cadera_z(rod,cy-pie_y,x-.105); y,z=L((-.13,.85),(-.05,.45+base),k); P=lados(lambda s:plano(SG[s]*x,pie_y,s,10,z=base)); c=cur*k/3
    for i in range(7):
        V,h,R=posa((0,cy,hz),UP(inc),(0,-1,0),(M:=par(lambda s:((s*xm,y,z),(s,0,0),(s*.6,.8,0)))),P,curva=(c,c,c),cuello=L((0,0),(-6,-8),k),hombro=L(.02,.10,k),avisa=i>5)
        if i<6: y=pegada(V,z) if yfijo is None else yfijo; z=colgando(h,xm,y)
    return V,h,R,M,y,z
def peso_muerto_piernas_rectas(k): E=equipo(); V,h,R,M,y,z=_rumano(k,L(2,72,k),L(6,9,k),L(.035,.195,k),cur=12); viste('peso_muerto_piernas_rectas',V); barra((0,y,z),(1,0,0),E); return dict(az=118,el=9)
def rumano_deficit(k):
    zc=.12; E=equipo(); V,h,R,M,y,z=_rumano(k,L(2,76,k),16,L(.035,.225,k),base=zc,cur=6); viste('rumano_deficit',V); barra((0,y,z),(1,0,0),E); caja((0,-.03,zc/2),(.56,.44,zc-.004),E['marco'],bis=.012); caja((0,-.03,zc-.010),(.54,.42,.018),E['goma'],bis=.005); return dict(az=118,el=9)
def rumano_smith(k): E=equipo(); y0=-.130; V,h,R,M,y,z=_rumano(k,L(2,66,k),16,L(.025,.150,k),yfijo=y0,pie_y=-.045); viste('rumano_smith',V); smith(E,y0,z,x=.62,alto=1.75); return dict(az=118,el=9)
def pull_through(k):
    # de espaldas a la polea: el cable pasa entre las piernas y la cadera hace el trabajo
    E=equipo(); inc=L(64,-1,k); rod=L(24,7,k); cy=L(.20,.02,k); hz=cadera_z(rod,cy-.03,.145); P=lados(lambda s:plano(SG[s]*.25,.03,s,16)); q=rad(L(30,-19,k)); d=A3([0,math.sin(q),-math.cos(q)])
    def m(h,R):
        c=(hombro_de(h,'l')+hombro_de(h,'r'))/2; r_=math.sqrt(alcance(L(6,10,k))**2-(.225-.034)**2); c=c+d*r_; return par(lambda s:((s*.034,*c[1:]),(0,-d[2],d[1]),(s*.8,.6,.1)))
    V,h,R,M=posar(m,P,cadera=(0,cy,hz),arriba=UP(inc),frente=(0,-1,0),curva=(L(2,0,k),)*3,cuello=L((-6,-8),(0,2),k),hombro=L(.12,.05,k)); viste('pull_through',V)
    c=medio(M); t=A3([0,1.22,.16]); w=c+nz(t-c)*.13
    for s in 'lr': g=A3(M[s][0]); e=nz(M[s][1]); e=e if e@(w-g)>0 else -e; cil(g-e*.055,g+e*.05,.0125,E['goma'],10); cil(g+e*.045,w,.0115,E['goma'],10); cil(g-e*.08,g-e*.055,.022,E['goma'],12)
    cil(w,w+nz(t-w)*.04,.013,E['acero'],10); cable(w,t,E); polea(t,(1,0,0),E); tubo((0,1.22,.10),(0,1.50,.10),E['marco'],.05); pila(E,0,1.50,L(0,.30,k),alto=1.75); tubo((-.30,1.50,.03),(.30,1.50,.03),E['marco'],.06); return dict(az=118,el=10)
def _espalda(h): return h('spine_03',J['spine_03.tail']+A3([0,.092,.002]))
def _manos_barra(b,x=.42): return par(lambda s:((b[0]+s*x,b[1],b[2]),(s,0,0),(s*.25,.75,-1)))
def _con_barra_atras(ident,P,E,x=.42,**a):
    V,h,_=posa(manos=_manos_barra((0,0,1.3)),pies=P,avisa=False,**a); b=_espalda(h); V,h,_=posa(manos=_manos_barra(b,x),pies=P,hombro=.05,**a); viste(ident,V); return V,h,b
def buenos_dias(k):
    E=equipo(); a,P=agachado(L(8,21,k),L(3,-5,k),L(3,52,k),x=.16,g=12); V,h,b=_con_barra_atras('buenos_dias',P,E,curva=(L(0,5,k),)*3,cuello=L((0,0),(-10,-12),k),**a); barra(b,(1,0,0),E,discos=((.18,.045),)); return dict(az=112,el=9)
def buenos_dias_sentado(k):
    z=.45; E=equipo(); P=lados(lambda s:((SG[s]*.30,-.36,TOB),abierto(SG[s],30),(SG[s]*.62,-1,.6))); V,h,b=_con_barra_atras('buenos_dias_sentado',P,E,curva=(L(0,5,k),)*3,cuello=L((0,0),(-6,-8),k),**sentado(z,L(4,36,k))); barra(b,(1,0,0),E,discos=((.15,.04),)); banco(E,z,y0=-.14,y1=.80); return dict(az=128,el=14)
def rumano_una_pierna(k):
    # la pierna libre y el tronco se mueven juntos, como una tabla que gira en la cadera
    E=equipo(); inc=L(3,74,k); rod=L(8,17,k); cy=L(.03,.135,k); x0=-.045; cad=(x0,cy,cadera_z(rod,cy-.03,.0)); a=rad(L(-6,70,k)); u=A3([0,math.sin(a),-math.cos(a)]); b_=a+.74*(1-min(1,k*1.6)); f=A3([0,math.sin(b_),-math.cos(b_)])
    P=lambda h,R:dict(l=plano(.06,.03,'l',6),r=pie(h,'r',u,nz(f+A3([0,.10,0])),(0,-math.cos(a),-math.sin(a)),pf=L(2,14,k)))
    V,h,R,M=posar(lambda h,R:dict(r=brazo(h,'r',(L(.33,-.02,k*k),L(-.26,0,k),-1),(L(.12,.0,k*k),L(-.12,-.03,k),-1),(L(-.3,-1,k),L(1,.15,k),0)),l=(lambda q:(q[0],*[tuple(R['pelvis']@A3(x,float)) for x in q[1:]]))(en_cintura(h,'l'))),P,cadera=cad,arriba=UP(inc),frente=(0,-1,0),cuello=L((0,0),(-7,-9),k),hombro=dict(l=0,r=L(.02,.08,k)),abiertas='l'); viste('rumano_una_pierna',V); mancuerna(M['r'][0],M['r'][1],E); return dict(az=-66,el=9)
def swing_pesa_rusa(k):
    # golpe de cadera: los brazos van sueltos y la pesa sube hasta el pecho
    E=equipo(); inc=L(62,-2,k); rod=L(46,5,k); a,P=agachado(rod,L(4,2,k),inc,x=.21,g=18); q=rad(L(28,-84,k)); d=A3([0,math.sin(q),-math.cos(q)]); e_=nz(d+A3([0,L(.35,-.0,k),0]))
    def m(h,R): c=(hombro_de(h,'l')+hombro_de(h,'r'))/2; c=c+d*math.sqrt(alcance(L(5,12,k))**2-(.225-.038)**2); return par(lambda s:((s*.038,*c[1:]),(s,0,0),(s*1,L(.5,.0,k),L(.2,-1,k))))
    V,h,R,M=posar(m,P,curva=(L(2,0,k),)*3,cuello=L((-8,-10),(0,2),k),hombro=L(.12,.10,k),**a); viste('swing_pesa_rusa',V); pesa_rusa(medio(M),e_,E); return dict(az=118,el=10)
# ---------- puentes: la espalda alta no se mueve del apoyo
def _cadera_arriba(k,ident,S,ab,ayp,x=.15,g=8,manos=None,una=False,cu=((4,6),(12,14)),curva=(0,0,0)):
    # S = dónde quedan los hombros (y, z); ab = inclinación del tronco al inicio y al final
    an=rad(L(*ab,k)); up=A3([0,math.cos(an),math.sin(an)]); fr=A3([0,-math.sin(an),math.cos(an)]); cad=A3([0,S[0],S[1]])-up*.48; pl=lambda s:((SG[s]*x,ayp,TOB),abierto(SG[s],g),(SG[s]*x*1.2,-.3,1))
    def P(h,R):
        if not una: return lados(pl)
        ca,ro=h('pelvis',J['thigh_l.head']),h('calf_l',J['calf_l.head']); u=nz(ro-ca)*A3([0,1,1]); return dict(l=pl('l'),r=pie(h,'r',u,u,tuple(nz(A3([0,-u[2],-u[1]])*(-1 if -u[1]<0 else 1))),pf=10))
    for _ in range(5): V,h,R,M=posar(manos,P,n=2,calla=_<4,cadera=cad,arriba=up,frente=fr,curva=curva,cuello=L(*cu,k),hombro=0,abiertas=not una or True if manos is _palmas else False); q=(hombro_de(h,'l')+hombro_de(h,'r'))/2; cad=cad+A3([0,S[0]-q[1],S[1]-q[2]])
    viste(ident,V); return V,h,R,M,up,fr
def _palmas(h,R): return lados(lambda s:(lambda q:((SG[s]*.34,q[1]-.50,.036),(SG[s],.12,0),(SG[s]*1,.1,.4),(SG[s]*.12,-1,0)))(hombro_de(h,s)))
SUELO_=(.46,.135)
def puente_gluteo(k): E=equipo(); _cadera_arriba(k,'puente_gluteo',SUELO_,(0,-27),-.41,manos=_palmas); estera(E,-.68,.86); return dict(az=68,el=12)
def puente_una_pierna(k): E=equipo(); _cadera_arriba(k,'puente_una_pierna',SUELO_,(-2,-27),-.41,x=.08,g=4,manos=_palmas,una=True); estera(E,-.68,.86); return dict(az=-62,el=12)
def _sobre_cadera(h,fr,up,a,b): return h('pelvis',A3([0,-.112,.925]))+fr*a+up*b
def puente_gluteo_barra(k):
    E=equipo(); an=rad(L(0,-27,k)); up=A3([0,math.cos(an),math.sin(an)]); fr=A3([0,-math.sin(an),math.cos(an)]); ba=lambda h:_sobre_cadera(h,fr,up,L(.085,.05,k),L(.085,0,k)); V,h,R,M,_,_=_cadera_arriba(k,'puente_gluteo_barra',SUELO_,(0,-27),-.41,x=.16,manos=lambda h,R:lados(lambda s:((SG[s]*.33,*ba(h)[1:]),(SG[s],0,0),(SG[s]*.9,.6,-.1)))); c=ba(h); barra(c,(1,0,0),E); cil(c-A3([.17,0,0]),c+A3([.17,0,0]),.042,E['tapiz'],18); estera(E,-.68,.86); return dict(az=62,el=12)
def hip_thrust_maquina(k):
    # como el hip thrust, pero la barra del Smith sube derecha: la cadera se acomoda bajo ella
    E=equipo(); zb=.42; an=rad(L(38,-1,k)); up=A3([0,math.cos(an),math.sin(an)]); fr=A3([0,-math.sin(an),math.cos(an)]); piv=A3([0,.36,zb-.005])+fr*.13+up*.07; cad=piv-up*.43; Y=-.045; P=lados(lambda s:((SG[s]*.17,-.385,TOB),abierto(SG[s],14),(SG[s]*.32,-.3,1)))
    def ba(h): c=_sobre_cadera(h,fr,up,L(.105,.05,k),0); return c+up*((Y-c[1])/up[1])
    V,h,R,M=posar(lambda h,R:lados(lambda s:((SG[s]*segun(.30,.23),*ba(h)[1:]),(SG[s],0,0),(SG[s]*.9,.6,-.3))),P,cadera=cad,arriba=up,frente=fr,curva=(0,-2,-2),cuello=L((0,0),(8,12),k),hombro=0); viste('hip_thrust_maquina',V); c=ba(h); smith(E,c[1],c[2],x=.62,alto=1.45); cil(c-A3([.17,0,0]),c+A3([.17,0,0]),.042,E['tapiz'],18)
    caja((0,.50,zb-.045),(1.05,.30,.09),E['tapiz'],bis=.02); [tubo((s*.42,.50,.03),(s*.42,.50,zb-.09),E['marco']) for s in(1,-1)]; [tubo((s*.42,.36,.025),(s*.42,.68,.025),E['marco']) for s in(1,-1)]; return dict(az=48,el=10)
# ---------- boca abajo
def _cruzados(h,R): return lados(lambda s:(h('spine_03',A3([-SG[s]*.075,-.155-(.035 if s=='l' else 0),1.315])),tuple(R['spine_03']@A3([0,-.2,-1.])),tuple(R['spine_03']@A3([SG[s]*.7,-.2,-1.]))))
_tum=lambda inc:dict(arriba=UP(inc),frente=(0,-math.cos(rad(inc)),-math.sin(rad(inc))))
def superman(k):
    # brazos, pecho y piernas se despegan apenas del suelo
    E=equipo(); a=rad(L(-5,9,k)); u=lambda s:A3([SG[s]*.06,math.cos(a),math.sin(a)]); e=L(-1,6,k)
    def m(h,R): return lados(lambda s:(lambda q:(q[0]+nz(hombro_de(h,s)-q[0])*.030,*q[1:]))(brazo(h,s,A3([SG[s]*.22,-1,L(-.09,.18,k)]),A3([SG[s]*.05,-1,L(-.05,.18,k)]),(SG[s],0,0))))
    V,h,R,M=posar(m,lambda h,R:lados(lambda s:pie(h,s,u(s),A3([SG[s]*.03,math.cos(a),math.sin(a)+L(.0,.02,k)]),(0,-.1,-1),pf=52)),cadera=(0,0,.168),**_tum(90),curva=(-e,-e*.9,-e*.7),cuello=(L(-3,-4,k),L(-4,-5,k)),hombro=.10,encoge=.15,abiertas=True); viste('superman',V); estera(E,-1.12,1.05); return dict(az=64,el=13)
def hiperextension_suelo(k):
    # cadera en el borde del banco y tobillos sujetos: el tronco baja y vuelve a la línea recta
    E=equipo(); z=.56; inc=L(90,124,k); cad=(0,0,z+.138); V,h,R,M=posar(_cruzados,lambda h,R:lados(lambda s:pie(h,s,(SG[s]*.03,1,-.035),(SG[s]*.02,1,-.03),(0,-.1,-1),pf=48)),cadera=cad,**_tum(inc),cuello=(-2,-2),hombro=.10); viste('hiperextension_suelo',V)
    banco(E,z,y0=.045,y1=1.02); to=(h('calf_l',J['foot_l.head'])+h('calf_r',J['foot_r.head']))/2; y,zt=to[1]-.10,to[2]+.105; cil((-.24,y,zt),(.24,y,zt),.045,E['tapiz'],16)
    for s in(1,-1): tubo((s*.24,y,zt),(s*.24,y,z-.10),E['marco'],.035)
    tubo((-.24,y,z-.10),(.24,y,z-.10),E['marco'],.035); return dict(az=64,el=10)
def hiperextension_balon(k):
    # la cadera descansa sobre el balón y las puntas de los pies hacen de ancla
    E=equipo(); Rb=.27; al=rad(29); d=A3([0,math.cos(al),-math.sin(al)]); n=A3([0,-math.sin(al),-math.cos(al)]); cb=A3([0,0,Rb]); cad=cb-n*(Rb+.140)-d*.10; f=L(26,0,k); inc=90-29
    y1=cad[1]+.90; P=lados(lambda s:en_punta(SG[s]*.13,y1-.02,s,4,52,polo=(0,-.3,-1)))
    for _ in range(6): t=(A3(P['l'][0])+A3(P['r'][0]))/2; e=float(np.linalg.norm(cad*A3([0,1,1])-t*A3([0,1,1])))-pierna(3); y1-=e/math.cos(al); P=lados(lambda s:en_punta(SG[s]*.13,y1-.02,s,4,52,polo=(0,-.3,-1)))
    V,h,R,M=posar(_cruzados,P,cadera=cad,**_tum(inc+f*.62),curva=(f*.16,f*.13,f*.09),cuello=(f*.2-2,f*.2-3),hombro=.10); viste('hiperextension_balon',V); esfera(cb,Rb,E['tapiz'],40); return dict(az=66,el=9)
def hiper_inversa(k):
    # el tronco descansa en la camilla y las piernas suben hasta la línea del cuerpo
    E=equipo(); z=.95; b=rad(L(10,88,k)); u=A3([0,math.sin(b),-math.cos(b)]); f=nz(u-A3([0,math.cos(b),math.sin(b)])*.07); cad=A3([0,.05,z+.148])
    V,h,R,M=posar(lambda h,R:lados(lambda s:((SG[s]*.235,-.60,z-.15),(0,.35,-1),(SG[s]*.8,.6,.1))),lambda h,R:lados(lambda s:pie(h,s,u+A3([SG[s]*.01,0,0]),f,(0,-math.cos(b),-math.sin(b)),pf=30)),cadera=cad,**_tum(90),cuello=(-2,-4),hombro=.05); viste('hiper_inversa',V)
    caja((0,-.375,z-.035),(.36,.53,.07),E['tapiz'],bis=.02); tubo((0,-.60,z-.09),(0,.0,z-.09),E['marco'])
    for s in(1,-1):
        for y in(-.52,-.06): tubo((s*.24,y,.03),(s*.24,y,z-.09),E['marco'],.05)
        tubo((s*.24,-.62,.03),(s*.24,.30,.03),E['marco'],.055); 
    for y in(-.52,-.06): tubo((-.24,y,z-.09),(.24,y,z-.09),E['marco'],.05)
    tubo((-.24,-.52,.03),(.24,-.52,.03),E['marco'],.05)
    for s in 'lr': c=A3(M[s][0]); manilla(c,M[s][1],E,l=.06); cil(c+nz(M[s][1])*-.05,(SG[s]*.20,-.56,z-.08),.013,E['acero'],8)
    to=h('calf_l',J['foot_l.head']); o=A3([0,*cad[1:]]); w=A3([0,*to[1:]])-f*.05; e=nz(w-o); nn=A3([0,e[2],-e[1]]); c=w-nn*.0+A3([0,math.cos(b),math.sin(b)])*.088
    for s in(1,-1): X=s*.29; oo=A3([X,*o[1:]]); cc=A3([X,*c[1:]]); cil(oo-A3([.03,0,0]),oo+A3([.03,0,0]),.055,E['hierro'],18); tubo(oo,cc,E['marco'],.04); tubo(oo,(s*.24,-.06,z-.09),E['marco'],.045); cil(cc,cc-A3([s*.09,0,0]),.016,E['acero'],10)
    cil(c-A3([.20,0,0]),c+A3([.20,0,0]),.045,E['tapiz'],16); return dict(az=64,el=9)
TODOS={f.__name__:f for f in(peso_muerto,peso_muerto_sumo,peso_muerto_hexagonal,rack_pull,peso_muerto_polea,peso_muerto_piernas_rectas,rumano_deficit,rumano_smith,pull_through,buenos_dias,buenos_dias_sentado,rumano_una_pierna,swing_pesa_rusa,puente_gluteo,puente_una_pierna,puente_gluteo_barra,hip_thrust_maquina,superman,hiperextension_suelo,hiperextension_balon,hiper_inversa)}
