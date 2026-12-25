# Abdomen y tronco. Cada función dibuja el ejercicio en el momento k (0 = inicio, 1 = final) y devuelve la cámara.
from apoyo import *
LT=float(np.linalg.norm(J['calf_l.head']-J['thigh_l.head'])); ROD=.072      # largo del muslo; altura de la rodilla apoyada en el suelo
def de_rodillas(g,x=.10):
    # cadera sobre rodillas apoyadas en y = 0; g = cuánto va la cadera hacia adelante (-) o hacia los talones (+)
    q=math.radians(g); return A3([0,LT*math.sin(q),ROD+LT*math.cos(q)]),lambda h,R:lados(lambda s:pie(h,s,(0,-math.sin(q),-math.cos(q)),(SG[s]*.0,1,.012),pf=80))
def en_cintura(h,s): return (h('pelvis',A3([SG[s]*.168,.005,1.035])),(0,.25,-1),(SG[s]*1,.55,-.1),(-SG[s]*.35,-1,-.35))      # palma en la cintura, dedos adelante
def crunch_polea(k):
    E=equipo(); cad,P=de_rodillas(L(20,24,k)); t=A3([0,-.60,1.62]); inc=L(8,16,k)
    def m(h,R):
        def f(s): g=h('head',A3([SG[s]*.150,-.075,1.655])); d=nz(A3([0,*(h('head',A3([0,-.06,1.66]))+nz(t-h('head',A3([0,-.06,1.66])))*.30)[1:]])-g); return (g,tuple(tron(R,(0,-1,L(.5,.35,k)),s)),tuple(tron(R,(.40,-.8,-1),s)))
        return lados(f)
    V,h,R,M=posar(m,P,cadera=cad,arriba=UP(inc),frente=(0,-1,0),curva=L((-1,-1,-1),(17,19,14),k),cuello=L((2,4),(10,12),k),hombro=.05); viste('crunch_polea',V)
    a=h('head',A3([0,-.06,1.66])); w=a+nz(t-a)*.30
    for s in 'lr': g=A3(M[s][0]); e=nz(M[s][1]); e=e if e@(w-g)>0 else -e; cil(g-e*.06,g+e*.06,.0125,E['goma'],10); cil(g+e*.055,w,.0125,E['goma'],10); cil(g-e*.085,g-e*.06,.024,E['goma'],12)
    cil(w,w+nz(t-w)*.05,.015,E['acero'],10); cable(w,t,E); polea(t,(1,0,0),E); tubo((0,-.60,1.68),(0,-.98,1.68),E['marco'],.05); pila(E,0,-1.02,L(0,.34,k),alto=1.66); tubo((-.30,-1.02,.03),(.30,-1.02,.03),E['marco'],.06); return dict(az=62,el=8)
def elevacion_piernas(k):
    E=equipo(); zb=2.18; sz=zb-.562; inc=L(0,-26,k); a=math.radians(L(2,106,k)); b=a-math.radians(L(4,8,k)); cad=A3([0,0,1.3])
    P=lambda h,R:lados(lambda s:pie(h,s,(SG[s]*.02,-math.sin(a),-math.cos(a)),(SG[s]*.02,-math.sin(b),-math.cos(b)),tuple(A3([0,-math.cos(a),math.sin(a)])),pf=22)); M=par(lambda s:((s*.30,0,zb),(s,0,0),(s*.9,.2,-1)))
    for i in range(4): V,h,R,_=posar(M,P,n=2,cadera=cad,arriba=UP(inc),frente=(0,-1,0),curva=L((0,0,0),(10,9,5),k),cuello=L((0,0),(4,6),k),hombro=.35,encoge=.14); q=(hombro_de(h,'l')+hombro_de(h,'r'))/2; cad=cad+A3([0,L(.01,.07,k)-q[1],sz-q[2]])
    viste('elevacion_piernas',V); cil((-.62,0,zb),(.62,0,zb),.0165,E['acero'],12); [cil((s*.30-.06,0,zb),(s*.30+.06,0,zb),.0185,E['goma'],12) for s in(1,-1)]
    for s in(1,-1): tubo((s*.64,0,.03),(s*.64,0,2.22),E['marco'],.06); tubo((s*.64,-.42,.03),(s*.64,.42,.03),E['marco'],.06)
    return dict(az=50,el=5)
def rueda_abdominal(k):
    E=equipo(); cad,P=de_rodillas(L(32,-56,k)); inc=L(56,84,k); r=.10
    def m(h,R): q=(hombro_de(h,'l')+hombro_de(h,'r'))/2; dx=.09; D_=alcance(L(12,8,k)); y=q[1]-math.sqrt(max(D_**2-dx*dx-(q[2]-r)**2,.0004)); return par(lambda s:((s*.115,y,r),(s,0,0),(s*.8,.2,.5)))
    V,h,R,M=posar(m,P,cadera=cad,arriba=UP(inc),frente=(0,-1,0),curva=L((8,8,6),(2,2,1),k),cuello=(-2,-4),hombro=L(.06,.12,k),encoge=L(0,.06,k)); viste('rueda_abdominal',V)
    c=(A3(M['l'][0])+A3(M['r'][0]))/2; u=A3([1.,0,0]); cil(c-u*.024,c+u*.024,r,E['goma'],30); [cil(c+u*q*.0245,c+u*q*.027,r*.80,E['borde'],30) or cil(c+u*q*.027,c+u*q*.030,r*.72,E['hierro'],30) for q in(1,-1)]; cil(c-u*.19,c+u*.19,.0165,E['goma'],12); return dict(az=62,el=12)
def pallof_press(k):
    E=equipo(); a,P=de_pie(rod=16,x=.17,inc=2,y=.04); t=A3([1.02,-.34,1.24])
    def m(h,R):
        def f(s): c=h('spine_03',A3([0,L(-.205,-.478,k),1.27])); return (c+A3([0,0,SG[s]*-.046]),(0,0,-1),(SG[s]*1,.35,L(-.9,-.6,k)))
        return lados(f)
    V,h,R,M=posar(m,P,hombro=L(0,.10,k),**a); viste('pallof_press',V); c=(A3(M['l'][0])+A3(M['r'][0]))/2; b=manilla(c,(0,0,1),E,t,l=.105); cable(b,t,E); polea(t,(0,1,0),E); tubo((1.02,-.34,1.30),(1.16,-.34,1.30),E['marco'],.045); pila(E,1.22,-.34,L(.02,.16,k),giro=90,alto=1.62); tubo((1.22,-.64,.03),(1.22,-.04,.03),E['marco'],.06); return dict(az=-34,el=10)
def lenador_polea(k):
    E=equipo(); g0,g1=L(18,-18,k),L((9,11,12),(-9,-11,-12),k); q=math.radians(g0); t=A3([.98,-.16,1.90]); cad=(L(.03,-.04,k),.05,cadera_z(L(14,26,k),.02,.09)); inc=L(0,14,k)
    fr=A3([math.sin(q),-math.cos(q),0]); up=fr*math.sin(math.radians(inc))+A3([0,0,math.cos(math.radians(inc))]); P=lados(lambda s:plano(SG[s]*.24,.03,s,12)); rel=A3(L((.015,-.465,1.52),(-.02,-.385,1.115),k))
    def m(h,R): c=h('spine_03',rel); e=nz(t-c); b=nz(-A3([0,0,1.])+e*e[2]); return lados(lambda s:(c-b*SG[s]*.046,b,tuple(tron(R,(.6,.5,-1),s))))
    V,h,R,M=posar(m,P,cadera=cad,arriba=up,frente=fr,curva=[(L(-1,5,k),0,x) for x in g1],cuello=((0,0,L(4,-4,k)),(0,0,L(4,-4,k))),hombro=.12); viste('lenador_polea',V)
    c=(A3(M['l'][0])+A3(M['r'][0]))/2; b=manilla(c,M['l'][1],E,t,l=.105); cable(b,t,E); polea(t,(0,1,0),E); tubo((.98,-.16,1.96),(1.14,-.16,1.96),E['marco'],.045); pila(E,1.20,-.16,L(0,.42,k),giro=90,alto=1.94); tubo((1.20,-.46,.03),(1.20,.14,.03),E['marco'],.06); return dict(az=-24,el=8)
def inclinacion_lateral(k):
    E=equipo(); a,P=de_pie(rod=6,x=.14,g=10); l=L(0,1,k); lado=lambda x:(0,x*l,0)
    def m(h,R): return dict(l=brazo(h,'l',(L(.24,.05,k),.0,-1),(L(.13,.03,k),-.04,-1),(0,1,0)),r=en_cintura(h,'r'))
    V,h,R,M=posar(m,P,curva=(lado(8),lado(9),lado(8)),cuello=(lado(2),lado(2)),abiertas='r',hombro=dict(l=.04,r=0),**a); viste('inclinacion_lateral',V); mancuerna(M['l'][0],M['l'][1],E); return dict(az=14,el=8)
def plancha_lateral(k):
    # de lado: cabeza hacia +y, frente hacia +x, lado izquierdo abajo. El pie de abajo y el codo no se mueven; sube la cadera
    E=equipo(); lp=pierna(3); an=math.radians(16.7); cad=A3([0,lp,L(.215,.372,k)]); ap=an; ye=lp*math.cos(an)+.565; mano=A3([.30,ye,.048]); lx=L(8,0,k); zp=dict(l=.088,r=.196); yp=dict(l=0.,r=0.)
    for i in range(8):
        up=A3([0,math.cos(ap),math.sin(ap)]); P=lados(lambda s:((0,yp[s],zp[s]),(1,0,0),(1,0,.0),(0,1,.12)))
        V,h,R,M=posar(lambda h,R:dict(l=(mano,(0,0,-1),(-1,0,-.55)),r=en_cintura(h,'r')),P,n=2,calla=i<7,cadera=cad,arriba=up,frente=(1,0,0),curva=((0,-lx,0),(0,-lx,0),(0,-lx*.6,0)),cuello=((0,-lx*.3,0),(0,-lx*.3,0)),abiertas='r',hombro=0)
        q=hombro_de(h,'l'); ap+=max(-.2,min(.2,(.310-q[2])/.50)); hi={s:h('pelvis',J[f'thigh_{s}.head']) for s in 'lr'}; yp={s:float(hi[s][1]-math.sqrt(lp*lp-(hi[s][2]-zp[s])**2-hi[s][0]**2)) for s in 'lr'}; cad=cad-A3([0,yp['l'],0]); yp=dict(l=0.,r=yp['r']-yp['l'])
    viste('plancha_lateral',V); return dict(az=72,el=10)
TODOS={f.__name__:f for f in(crunch_polea,elevacion_piernas,rueda_abdominal,pallof_press,lenador_polea,inclinacion_lateral,plancha_lateral)}
