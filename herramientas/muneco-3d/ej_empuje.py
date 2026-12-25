# Empuje: pecho, hombro y tríceps. Cada función dibuja el ejercicio en el momento k (0 = inicio, 1 = final) y devuelve la cámara.
from apoyo import *
ACOSTADO=dict(arriba=(0,1,.02),frente=(0,0,1),curva=(-6,-6,2),cuello=(4,6))
PIES_BANCO=lados(lambda s:((SG[s]*.29,-.37,TOB),abierto(SG[s],14),(SG[s]*.35,-.2,1)))
def rack(E):
    for s in(1,-1): tubo((s*.50,.70,.03),(s*.50,.70,1.10),E['marco']); caja((s*.50,.64,1.075),(.05,.10,.03),E['acero']); tubo((s*.50,.46,.025),(s*.50,.92,.025),E['marco'])
    tubo((-.475,.80,.025),(.475,.80,.025),E['marco'])
def press_banca_barra(k):
    E=equipo(); z=.45; g=L((.47,1.09),(.36,.727),k)
    V,h,_=posa((0,0,z+.14),manos=par(lambda s:((s*.39,*g),(s,0,0),(s*.75,-.45,-.6))),pies=PIES_BANCO,hombro=.10,**ACOSTADO)
    viste('press_banca_barra',V); barra((0,*g),(1,0,0),E); banco(E,z); rack(E); return dict(az=152,el=38)
def press_banca_mancuernas(k):
    E=equipo(); z=.45; el,pl=L((88,80),(56,-10),k)
    def m(h,R): return lados(lambda s:brazo(h,s,tron(R,D(el,pl),s),esp((L(-.10,.03,k),0,1),s),(SG[s],0,0)))
    V,h,R,M=posar(m,PIES_BANCO,cadera=(0,0,z+.147),hombro=L(.10,0,k),**ACOSTADO); viste('press_banca_mancuernas',V); mancuernas(M,E); banco(E,z); return dict(az=140,el=30)
def aperturas_mancuernas(k):
    E=equipo(); z=.45; el,pl=L((86,82),(78,-4),k)
    def m(h,R):
        def f(s): u=tron(R,D(el,pl),s); p=math.radians(pl); return brazo(h,s,u,dobla(u,20,tron(R,(-math.sin(p),-math.cos(p),0),s)),(0,-1,0))
        return lados(f)
    V,h,R,M=posar(m,PIES_BANCO,cadera=(0,0,z+.147),hombro=L(.08,0,k),**ACOSTADO); viste('aperturas_mancuernas',V); mancuernas(M,E); banco(E,z); return dict(az=150,el=32)
INCL=lambda g:dict(arriba=(0,math.cos(math.radians(g)),math.sin(math.radians(g))),frente=(0,-math.sin(math.radians(g)),math.cos(math.radians(g))),curva=(-3,-4,1),cuello=(-6,-8))
PIES_SENT=lados(lambda s:((SG[s]*.25,-.44,TOB),abierto(SG[s],14),(SG[s]*.25,-1,1)))
def press_inclinado_mancuernas(k):
    E=equipo(); z=.45; el,pl=L((116,80),(64,-6),k); cad=(0,0,z+.135)
    def m(h,R): return lados(lambda s:brazo(h,s,tron(R,D(el,pl),s),esp((L(-.10,.03,k),0,1),s),(SG[s],0,0)))
    V,h,R,M=posar(m,PIES_SENT,cadera=cad,hombro=L(.08,0,k),**INCL(30)); viste('press_inclinado_mancuernas',V); mancuernas(M,E); respaldo(E,cad,-60,sep=.143); asiento(E,z,-.10,.34); return dict(az=112,el=16)
def press_inclinado_smith(k):
    E=equipo(); z=.45; cad=(0,0,z+.135); y=.335; a=dict(cadera=cad,**INCL(30)); V,h,R,M=posar(par(lambda s:((s*.39,y,1.2),(s,0,0),(s*.7,-.5,-.6))),PIES_SENT,n=1,**a)
    g=L(1.305,encima(V,y)+.002,k); V,h,R,M=posar(lambda h,R:lados(lambda s:((SG[s]*.39,y,g),(SG[s],0,0),tron(R,(.75,.1,-.45),s))),PIES_SENT,hombro=L(.08,0,k),**a)
    viste('press_inclinado_smith',V); barra((0,y,g),(1,0,0),E); respaldo(E,cad,-60,sep=.143); asiento(E,z,-.10,.34)
    for s in(1,-1): cil((s*.60,y,.05),(s*.60,y,1.70),.016,E['acero'],12); caja((s*.60,y,g),(.06,.07,.13),E['marco']); tubo((s*.60,y+.12,.03),(s*.60,y+.12,1.72),E['marco'],.06); tubo((s*.60,y-.35,.03),(s*.60,y+.45,.03),E['marco'],.06); tubo((s*.60,y-.03,1.72),(s*.60,y+.15,1.72),E['marco'],.05)
    tubo((-.60,y+.12,1.72),(.60,y+.12,1.72),E['marco'],.06); return dict(az=128,el=16)
def press_banca_maquina(k):
    E=equipo(); z=.45; cad=(0,0,z+.128); el,pl=L((62,8),(80,78),k)
    def m(h,R): return lados(lambda s:brazo(h,s,tron(R,D(el,pl),s),esp((L(.0,-.06,k),-1,L(.02,.03,k)),s),(SG[s],0,-.12)))
    V,h,R,M=posar(m,PIES_SENT,cadera=cad,arriba=UP(-6),frente=(0,-1,0),curva=(0,-2,-2),cuello=(0,4),hombro=L(0,.10,k)); viste('press_banca_maquina',V)
    respaldo(E,cad,-6,largo=.80,sep=.128,patas=False); asiento(E,z,-.02,.38); tubo((0,.24,.03),(0,.24,1.65),E['marco'],.07); tubo((0,-.02,.03),(0,.75,.03),E['marco'],.06); tubo((-.32,.24,.03),(.32,.24,.03),E['marco'],.06); tubo((-.46,-.05,1.62),(.46,-.05,1.62),E['marco'],.06); tubo((0,.24,1.62),(0,-.05,1.62),E['marco'],.06)      # el eje va sobre la cabeza: así la palanca no cambia de largo
    for s in 'lr': c=A3(M[s][0]); manilla(c,M[s][1],E); e=c+A3([SG[s]*.10,0,0]); cil(c+nz(M[s][1])*.05,e,.014,E['acero'],10); tubo(e,(SG[s]*.44,-.05,1.62),E['marco'],.045)
    pila(E,0,.70,L(0,.26,k)); tubo((0,.24,1.62),(0,.70,1.52),E['marco'],.05); return dict(az=48,el=14)
def pec_deck(k):
    E=equipo(); z=.45; cad=(0,0,z+.128); el,pl=L((82,2),(82,84),k)
    def m(h,R):
        def f(s): p=math.radians(pl); u=tron(R,D(el,pl),s); return brazo(h,s,u,dobla(u,L(28,34,k),tron(R,(-math.sin(p),-math.cos(p),0),s)),(0,0,-1))
        return lados(f)
    V,h,R,M=posar(m,PIES_SENT,cadera=cad,arriba=UP(-4),frente=(0,-1,0),curva=(0,-2,-2),cuello=(0,3),hombro=L(0,.08,k)); viste('pec_deck',V)
    respaldo(E,cad,-4,largo=.80,sep=.128,patas=False); asiento(E,z,-.02,.38); tubo((0,.24,.03),(0,.24,1.62),E['marco'],.07); tubo((0,-.02,.03),(0,.75,.03),E['marco'],.06); tubo((-.32,.24,.03),(.32,.24,.03),E['marco'],.06); tubo((-.26,.10,1.59),(.26,.10,1.59),E['marco'],.06); tubo((0,.10,1.59),(0,.72,1.52),E['marco'],.06)
    for s in 'lr': c=A3(M[s][0]); manilla(c,(0,0,1),E,l=.075); o=A3([SG[s]*.225,.06,1.59]); d=c-o; d[2]=0; e=o+d*1.0; cil(o+A3([0,0,-.03]),o+A3([0,0,.03]),.04,E['hierro'],16); tubo(o,e,E['marco'],.045); cil((c[0],c[1],c[2]+.05),(c[0],c[1],1.59),.014,E['acero'],10)
    pila(E,0,.72,L(0,.26,k)); return dict(az=30,el=20)
def cruce_polea(k):
    E=equipo(); el,pl=L((80,4),(56,103),k); inc=14; a=dict(cadera=(0,-.02,.862),arriba=UP(inc),frente=(0,-1,0),curva=(0,0,0),cuello=(2,6))
    P={'l':plano(.13,-.30,'l',6),'r':en_punta(-.13,.24,'r',8,28)}
    def m(h,R):
        def f(s): p=math.radians(pl); u=tron(R,D(el,pl),s); fo=dobla(u,L(24,20,k),tron(R,(-math.sin(p),-math.cos(p),0),s)); return brazo(h,s,u,fo,tron(R,(0,L(.3,-.2,k),-1),s))
        return lados(f)
    V,h,R,M=posar(m,P,hombro=L(0,.10,k),**a); viste('cruce_polea',V)
    for s in 'lr': g=SG[s]; t=A3([g*1.02,.16,2.0]); polea(t,(0,1,0),E); b=manilla(M[s][0],M[s][1],E,t); cable(b,t,E); pila(E,g*1.22,.16,L(0,.24,k),giro=90,alto=2.15); tubo((g*1.10,.16,2.0),(g*1.24,.16,2.0),E['marco'],.05)
    tubo((-1.22,.16,2.17),(1.22,.16,2.17),E['marco'],.06); return dict(az=16,el=12)
def flexiones_con_peso(k):
    E=equipo(); a=math.radians(L(15.6,.9,k)); P=lados(lambda s:en_punta(SG[s]*.09,1.02,s,0,L(74,86,k),polo=(0,-.2,-1)))
    t=(A3(P['l'][0])+A3(P['r'][0]))/2; up=A3([0,-math.cos(a),math.sin(a)]); fr=A3([0,-math.sin(a),-math.cos(a)]); cad=t+up*math.sqrt(pierna(3)**2-.015**2)
    V,h,R,M=posar(par(lambda s:((s*.32,-.195,.002),(s,0,0),(s*.75,.75,.35),(s*.0,-1,0))),P,cadera=cad,arriba=up,frente=fr,curva=(0,0,0),cuello=(4,6),hombro=L(.06,0,k),abiertas=True); viste('flexiones_con_peso',V)
    c=h('spine_03',J['spine_03.head']+A3([0,.112,.10])); q=V[(np.abs(V[:,0])<.12)&(np.abs(V[:,1]-c[1])<.12)&(V[:,2]>c[2]-.1)]; n=A3([0,math.sin(a),math.cos(a)]); c=c+n*(max((q-c)@n)+.012); disco(c,n,E,.17,.035); return dict(az=62,el=16)
def lateral_mancuernas(k):
    E=equipo(); el=math.radians(L(12,90,k)); pl=math.radians(L(30,41,k)); C=J['upperarm_l.head']; ra=alcance(12); u=A3([math.sin(el)*math.cos(pl),-math.sin(el)*math.sin(pl),-math.cos(el)]); q=C
    for i in range(4):
        # el brazo sube en el plano de la escápula (30 grados adelante) hasta la altura del hombro, con el codo apenas doblado
        g=q+u*ra; f=lambda s:((s*g[0],g[1],g[2]),(s*math.sin(pl),math.cos(pl),0),(s*.3,1,-.2) if k<.5 else (s*.15,.9,-.45)); V,h,_r=posa((0,0,cadera_z(8,.03,.045)),(0,-.02,1),(0,-1,0),par(f),par(lambda s:((s*.15,.03,TOB),abierto(s,12),(s*.2,-1,0))),hombro=L(.03,.08,k),encoge=L(0,.05,k),avisa=i>2); q=h('clavicle_l',J['upperarm_l.head'])
    viste('lateral_mancuernas',V)
    for s in(1,-1): c,e,_=f(s); mancuerna(c,e,E)
    return dict(az=30,el=26)
def lateral_polea(k):
    E=equipo(); el,pl=L(10,88,k),30; a,P=de_pie(); po=A3([-.62,.02,1.12]); t=A3([-.66,-.30,.16])
    def m(h,R):
        u=tron(R,D(el,pl)); return dict(l=brazo(h,'l',u,dobla(u,L(16,12,k),tron(R,(.1,-1,.3))),tron(R,(math.sin(math.radians(pl)),math.cos(math.radians(pl)),0))),r=(po,(0,0,-1),(-.2,1,-.4)))
    V,h,R,M=posar(m,P,hombro=dict(l=L(.02,.08,k),r=.05),encoge=dict(l=L(0,.05,k),r=0),**a); viste('lateral_polea',V)
    polea(t,(0,1,0),E); b=manilla(M['l'][0],M['l'][1],E,t); cable(b,t,E); cil(po-A3([0,0,.12]),po+A3([0,0,.12]),.017,E['goma'],12); [cil(po+A3([0,0,z]),po+A3([-.14,0,z]),.012,E['acero'],8) for z in(-.12,.12)]
    tubo((-.76,.02,.03),(-.76,.02,1.75),E['marco'],.06); tubo((-.76,-.30,.03),(-.76,.40,.03),E['marco'],.06); tubo((-.76,-.30,.16),(-.76,.02,.16),E['marco'],.05); tubo((-.66,-.30,.16),(-.76,-.30,.16),E['marco'],.03); pila(E,-.92,.02,L(0,.30,k),giro=90); return dict(az=26,el=14)
def lateral_maquina(k):
    E=equipo(); z=.45; cad=(0,0,z+.128); el,pl=L((14,20),(88,18),k)
    def m(h,R):
        def f(s): u=tron(R,D(el,pl),s); return brazo(h,s,u,dobla(u,88,tron(R,(L(.0,.30,k),-1,0),s)),tron(R,(L(0,1,k)*.9,.0,-1+L(0,1,k)*.8),s))
        return lados(f)
    V,h,R,M=posar(m,PIES_SENT,cadera=cad,arriba=UP(0),frente=(0,-1,0),cuello=(0,2),hombro=L(.02,.05,k),encoge=L(0,.05,k)); viste('lateral_maquina',V)
    respaldo(E,cad,0,largo=.72,sep=.134,patas=False); asiento(E,z,-.02,.38); tubo((0,.25,.03),(0,.25,1.44),E['marco'],.07); tubo((0,-.02,.03),(0,.75,.03),E['marco'],.06); tubo((-.32,.25,.03),(.32,.25,.03),E['marco'],.06); tubo((-.225,.26,1.40),(.225,.26,1.40),E['marco'],.06)
    for s in 'lr':
        sh=hombro_de(h,s); co=h(f'upperarm_{s}',J[f'lowerarm_{s}.head']); fo=nz(h(f'lowerarm_{s}',J[f'hand_{s}.head'])-co); u=nz(co-sh); n=nz(np.cross(u,fo))*SG[s]; n=n if n@A3([SG[s],0,.3])>0 else -n; pa=co+n*.085-u*.02
        cil(pa-fo*.07,pa+fo*.12,.045,E['tapiz'],14); o=A3([sh[0],.26,sh[2]]); w=A3([pa[0],.26,pa[2]])+n*.0; cil(o-A3([0,.03,0]),o+A3([0,.03,0]),.045,E['hierro'],16); tubo(o,w,E['marco'],.045); tubo(w,pa-fo*.07,E['marco'],.035)
        c=A3(M[s][0]); manilla(c,M[s][1],E); cil(pa+fo*.12,c+n*.075,.012,E['acero'],8); cil(c+n*.075,c+nz(M[s][1])*(.06 if nz(M[s][1])@n>0 else -.06),.012,E['acero'],8)
    pila(E,0,.72,L(0,.30,k)); return dict(az=28,el=16)
def _press_hombro(k,ident,inc=-10):
    z=.45; cad=(0,0,z+.128); el,pl=L((68,28),(168,24),k)
    def m(h,R): return lados(lambda s:brazo(h,s,tron(R,D(el,pl),s),esp((L(.02,-.10,k),0,1),s),(SG[s],-.05*SG[s]*0,0)))
    V,h,R,M=posar(m,PIES_SENT,cadera=cad,arriba=UP(inc),frente=(0,-1,0),curva=(0,-2,-2),cuello=(2,6),hombro=L(.02,.12,k),encoge=L(.02,.16,k)); viste(ident,V); return V,h,R,M,z,cad
def press_hombro_mancuernas(k):
    E=equipo(); V,h,R,M,z,cad=_press_hombro(k,'press_hombro_mancuernas'); mancuernas(M,E); respaldo(E,cad,-10,largo=.80,sep=.128); asiento(E,z,-.02,.36); return dict(az=32,el=14)
def press_hombro_maquina(k):
    E=equipo(); V,h,R,M,z,cad=_press_hombro(k,'press_hombro_maquina'); respaldo(E,cad,-10,largo=.80,sep=.128,patas=False); asiento(E,z,-.02,.38); tubo((0,.30,.03),(0,.45,1.30),E['marco'],.07); tubo((0,-.02,.03),(0,.95,.03),E['marco'],.06); tubo((-.32,.30,.03),(.32,.30,.03),E['marco'],.06); tubo((-.50,.45,1.27),(.50,.45,1.27),E['marco'],.06)
    for s in 'lr': c=A3(M[s][0]); manilla(c,M[s][1],E); e=c+A3([SG[s]*.10,0,0]); cil(c,e,.014,E['acero'],10); tubo(e,(SG[s]*.48,.45,1.27),E['marco'],.045)
    pila(E,0,.90,L(0,.30,k)); return dict(az=36,el=14)
def press_arnold(k):
    E=equipo(); z=.45; cad=(0,0,z+.128); el,pl=L((48,82),(168,24),k); q=math.pi*min(1,k*1.15)
    def m(h,R): return lados(lambda s:brazo(h,s,tron(R,D(el,pl),s),esp((L(-.02,-.10,k),L(.05,0,k),1),s),(-SG[s]*math.cos(q),-math.sin(q),0)))
    V,h,R,M=posar(m,PIES_SENT,cadera=cad,arriba=UP(-10),frente=(0,-1,0),curva=(0,-2,-2),cuello=(2,6),hombro=L(.06,.12,k),encoge=L(0,.16,k)); viste('press_arnold',V); mancuernas(M,E); respaldo(E,cad,-10,largo=.80,sep=.128); asiento(E,z,-.02,.36); return dict(az=32,el=14)
def triceps_polea(k):
    E=equipo(); a,P=de_pie(rod=12,inc=12,y=.05); t=A3([0,-.46,2.02]); co=L(96,6,k)
    def m(h,R): return lados(lambda s:(lambda u:brazo(h,s,u,dobla(u,co,(0,-1,0)),(SG[s],0,0)))(esp((.0,-.10,-1),s)))
    V,h,R,M=posar(m,P,cuello=(4,6),**a); viste('triceps_polea',V); c=(A3(M['l'][0])+A3(M['r'][0]))/2; barra_corta(c,(1,0,0),E,.60); d=nz(t-c); cil(c,c+d*.09,.015,E['acero'],8); cable(c+d*.08,t,E); polea(t,(1,0,0),E)
    tubo((0,-.46,2.10),(0,-.88,2.10),E['marco'],.06); pila(E,0,-.88,L(0,.26,k),alto=2.08); tubo((-.30,-.88,.03),(.30,-.88,.03),E['marco'],.06); return dict(az=118,el=12)
def fondos_asistidos(k):
    E=equipo(); inc=L(6,16,k); zb=1.32; el,pl,co=L((2,-90,4),(80,-82,92),k); up=A3(UP(inc)); lar=L(0,1,k)
    # los puños no se mueven: se calcula el brazo y se baja el cuerpo lo que falte
    cad=A3([0,.02,1.45]); hz=lados(lambda s:(0,0,0))
    for i in range(6):
        def m(h,R): return lados(lambda s:(lambda u:brazo(h,s,u,A3([SG[s]*L(.02,.10,k)*0+SG[s]*.03,L(0,-.10,k),-1]),(0,1,0)))(esp(D(el,pl),s)+A3([SG[s]*.10,0,0])))
        V,h,R,M=posar(m,lambda h,R:lados(lambda s:pie(h,s,(SG[s]*.03,-.04,-1),(0,1,-.10),pf=30)),n=2,cadera=cad,arriba=up,frente=(0,-1,0),curva=(0,0,0),cuello=(4,6),hombro=0,encoge=L(-.06,.10,k)); d=zb-M['l'][0][2]; cad=cad+A3([0,-M['l'][0][1],d])
    viste('fondos_asistidos',V); ro=h('calf_l',J['calf_l.head'])
    for s in 'lr': x=M[s][0][0]; cil((x,-.12,zb),(x,.12,zb),.0165,E['goma'],12); tubo((x,-.12,zb),(x,-.50,zb),E['marco'],.045); tubo((x,-.50,.03),(x,-.50,zb+.02),E['marco'],.06)
    X=abs(M['l'][0][0]); tubo((-X,-.50,.03),(X,-.50,.03),E['marco'],.06); tubo((-X,-.50,zb-.25),(X,-.50,zb-.25),E['marco'],.05); q=ro[2]-.075; caja((0,ro[1]+.14,q),(.40,.42,.06),E['tapiz'],bis=.02); tubo((0,ro[1]+.02,q-.05),(0,-.62,q-.05),E['marco'],.05); pila(E,0,-.74,L(.30,0,k),alto=1.62); tubo((-X,-.50,.03),(-X,.45,.03),E['marco'],.06); tubo((X,-.50,.03),(X,.45,.03),E['marco'],.06); return dict(az=122,el=10)
def press_frances(k):
    E=equipo(); z=.45; co=L(5,118,k)
    def m(h,R):
        def f(s): u=esp((-.05,.10,1),s); fo=dobla(u,co,(0,1,0)); n=nz(np.cross(fo,(1,0,0))); n=n if n@A3([0,-1,.0])>0 or k>.8 else -n; c=math.radians(co); n=A3([0,-math.cos(c),math.sin(c)]); return brazo(h,s,u,fo,A3([SG[s]*.87,0,0])+n*.5)
        return lados(f)
    V,h,R,M=posar(m,PIES_BANCO,cadera=(0,0,z+.14),hombro=.10,**ACOSTADO); viste('press_frances',V); barra_z(M,E); banco(E,z,y1=1.02); return dict(az=118,el=20)
TODOS={f.__name__:f for f in(press_banca_barra,press_banca_mancuernas,press_banca_maquina,press_inclinado_mancuernas,press_inclinado_smith,flexiones_con_peso,cruce_polea,pec_deck,aperturas_mancuernas,lateral_mancuernas,lateral_polea,lateral_maquina,press_hombro_mancuernas,press_hombro_maquina,press_arnold,triceps_polea,fondos_asistidos,press_frances)}
