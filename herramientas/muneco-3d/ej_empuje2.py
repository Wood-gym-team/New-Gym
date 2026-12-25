# Empuje, segunda parte: las variantes de press, flexiones y fondos. Se arman con las mismas piezas de ej_empuje.py
from ej_empuje import *
SUELO=dict(arriba=(0,1,.0),frente=(0,0,1),curva=(-3,-4,1),cuello=(3,5)); Z_SUELO=.150
PIES_SUELO=lados(lambda s:plano(SG[s]*.17,-math.sqrt(pierna(95)**2-(Z_SUELO-TOB)**2),s,8,polo=(SG[s]*.1,-.3,1)))
def DECL(g): c,n=math.cos(math.radians(g)),math.sin(math.radians(g)); return dict(arriba=(0,c,-n),frente=(0,n,c),curva=(-3,-4,1),cuello=(3,5))
def smith(E,y,g,x=.60,alto=1.70,lado=1):
    # la barra solo sube y baja, guiada por dos rieles en la misma `y`
    barra((0,y,g),(1,0,0),E)
    for s in(1,-1): cil((s*x,y,.05),(s*x,y,alto),.016,E['acero'],12); caja((s*x,y,g),(.06,.07,.13),E['marco']); tubo((s*x,y+lado*.12,.03),(s*x,y+lado*.12,alto+.02),E['marco'],.06); tubo((s*x,y-lado*.35,.03),(s*x,y+lado*.45,.03),E['marco'],.06); tubo((s*x,y-lado*.03,alto+.02),(s*x,y+lado*.15,alto+.02),E['marco'],.05)
    tubo((-x,y+lado*.12,alto+.02),(x,y+lado*.12,alto+.02),E['marco'],.06)
def arriba_de(h,s,x,y,codo=5):
    # altura de la mano con el brazo casi estirado hacia arriba, si va en (x, y)
    q=hombro_de(h,s); return q[2]+math.sqrt(max(alcance(codo)**2-(x-abs(q[0]))**2-(y-q[1])**2,.01))
def _barra_acostado(k,ident,x,y,polo,postura,pies,cad,toca=True,hombro=.10,z1=None):
    # press con barra acostado: de los brazos estirados sobre el hombro hasta tocar el pecho en y[1]
    f=lambda g:par(lambda s:((s*x,*g),(s,0,0),(s*polo[0],*polo[1:]))); V,h,R,M=posar(f((y[0],cad[2]+.45)),pies,n=0,calla=True,cadera=cad,hombro=hombro,**postura)
    b=encima(V,y[1])+.002 if toca else z1
    for _ in range(3): a=arriba_de(h,'l',x,y[0]); h=posar(f((y[0],a)),pies,n=0,calla=True,cadera=cad,hombro=hombro,**postura)[1]
    g=L((y[0],a),(y[1],b),k); V,h,R,M=posar(f(g),pies,n=0,cadera=cad,hombro=hombro,**postura); viste(ident,V); return g
def press_banca_ancho(k):
    E=equipo(); z=.45; g=_barra_acostado(k,'press_banca_ancho',.44,(.47,.37),(.80,-.35,-.6),ACOSTADO,PIES_BANCO,(0,0,z+.14)); barra((0,*g),(1,0,0),E); banco(E,z); rack(E); return dict(az=152,el=38)
def press_cerrado_barra(k):
    E=equipo(); z=.45; g=_barra_acostado(k,'press_cerrado_barra',.235,(.47,.30),(.52,-.70,-.45),ACOSTADO,PIES_BANCO,(0,0,z+.145)); barra((0,*g),(1,0,0),E); banco(E,z); rack(E); return dict(az=152,el=38)
def press_banca_smith(k):
    E=equipo(); z=.45; g=_barra_acostado(k,'press_banca_smith',.39,(.385,.385),(.75,-.45,-.6),ACOSTADO,PIES_BANCO,(0,0,z+.14)); smith(E,*g,alto=1.55); banco(E,z); return dict(az=150,el=26)
def press_cerrado_smith(k):
    E=equipo(); z=.45; g=_barra_acostado(k,'press_cerrado_smith',.235,(.335,.335),(.52,-.70,-.45),ACOSTADO,PIES_BANCO,(0,0,z+.145)); smith(E,*g,alto=1.55); banco(E,z); return dict(az=150,el=26)
def _mancuernas(k,ident,el,pl,eje,postura,pies,cad,cierra=(-.10,.03)):
    def m(h,R): return lados(lambda s:brazo(h,s,tron(R,D(L(*el,k),L(*pl,k)),s),esp((L(*cierra,k),0,1),s),esp(eje,s)))
    V,h,R,M=posar(m,pies,cadera=cad,hombro=L(.10,0,k),**postura); viste(ident,V); return V,h,R,M
def press_banca_neutro(k):
    E=equipo(); z=.45; V,h,R,M=_mancuernas(k,'press_banca_neutro',(88,38),(80,-36),(0,-1,0),ACOSTADO,PIES_BANCO,(0,0,z+.147),(-.08,.02)); mancuernas(M,E); banco(E,z); return dict(az=140,el=30)
def press_cerrado_mancuernas(k):
    # las dos mancuernas van juntas todo el recorrido
    E=equipo(); z=.45; cad=(0,0,z+.147); f=lambda g:par(lambda s:((s*.064,*g),(0,-1,0),(s*.62,-.55,-.45))); V,h,R,M=posar(f((.45,1.0)),PIES_BANCO,n=0,calla=True,cadera=cad,hombro=.08,**ACOSTADO); a,b=arriba_de(h,'l',.064,.45),encima(V,.34)+.052
    V,h,R,M=posar(f(L((.45,a),(.34,b),k)),PIES_BANCO,n=0,cadera=cad,hombro=.08,**ACOSTADO); viste('press_cerrado_mancuernas',V); mancuernas(M,E); banco(E,z); return dict(az=140,el=30)
def press_suelo_mancuernas(k):
    E=equipo(); V,h,R,M=_mancuernas(k,'press_suelo_mancuernas',(88,50),(78,-19),(1,-.55,0),SUELO,PIES_SUELO,(0,0,Z_SUELO),(-.08,.0)); mancuernas(M,E); return dict(az=132,el=26)
def press_suelo_barra(k):
    # abajo descansan los codos en el suelo; el antebrazo queda vertical y la mano sigue ese largo
    E=equipo(); cad=(0,0,Z_SUELO); V,h,R,M=posar(lambda h,R:lados(lambda s:brazo(h,s,tron(R,D(50,-19),s),(0,0,1),(SG[s],0,0))),PIES_SUELO,n=3,calla=True,cadera=cad,hombro=0,**SUELO); b=A3(M['l'][0]); x=float(b[0]); a=(.47,arriba_de(h,'l',x,.47)); g=L(a,tuple(b[1:]),k)
    V,h,R,M=posar(par(lambda s:((s*x,*g),(s,0,0),(s*.7,-.55,-.5))),PIES_SUELO,n=0,cadera=cad,hombro=L(.08,0,k),**SUELO); viste('press_suelo_barra',V); barra((0,*g),(1,0,0),E); return dict(az=146,el=30)
# ---------- declinado
GD=16; CAD_D=(0,0,.735)
def pies_decl(h,R): return lados(lambda s:pie(h,s,tron(R,(.10,-.06,-1),s,'pelvis'),A3([0,-.30,-1]),(0,-1,.1),pf=20))
def banco_decl(E,h,cad=CAD_D,g=GD):
    c,n=math.cos(math.radians(g)),math.sin(math.radians(g)); u=A3([0,c,-n]); w=A3([0,n,c]); o=A3(cad,float)-w*.140; q=lambda t:o+u*t
    caja(q(.355)-w*.035,(.30,1.05,.07),E['tapiz'],ejes=[[1,0,0],u,w],bis=.02); tubo(q(-.12)-w*.085,q(.80)-w*.085,E['marco'])
    for t in(-.08,.70): p=q(t)-w*.085; tubo((0,p[1],.052),p,E['marco']); tubo((-.26,p[1],.025),(.26,p[1],.025),E['marco'])
    ro,to=[(h(f'calf_l',J['calf_l.head'])+h('calf_r',J['calf_r.head']))/2,(h('foot_l',J['foot_l.head'])+h('foot_r',J['foot_r.head']))/2]; d=nz(to-ro); fr=nz(A3([0,-1,.0])-d*(A3([0,-1,.0])@d)); t=ro+d*.345+fr*.105; p=q(-.12)-w*.085
    cil(t-A3([.23,0,0]),t+A3([.23,0,0]),.048,E['tapiz'],16); r=ro+d*.165+u*.125; cil(r-A3([.23,0,0]),r+A3([.23,0,0]),.048,E['tapiz'],16); tubo(r,p,E['marco'],.045); tubo((0,*t[1:]),(0,*r[1:]),E['marco'],.04)
def press_declinado_barra(k):
    E=equipo(); g=_barra_acostado(k,'press_declinado_barra',.39,(.42,.28),(.75,-.45,-.6),DECL(GD),pies_decl_fijo(),CAD_D); barra((0,*g),(1,0,0),E); banco_decl(E,REG['p'][1]); return dict(az=138,el=26)
def pies_decl_fijo():
    V,h,R,M=posar(par(lambda s:((s*.39,.42,1.1),(s,0,0),(s*.75,-.45,-.6))),pies_decl,n=2,calla=True,cadera=CAD_D,**DECL(GD)); return pies_decl(h,R)
def press_declinado_mancuernas(k):
    E=equipo(); V,h,R,M=_mancuernas(k,'press_declinado_mancuernas',(74,62),(80,-14),(1,0,0),DECL(GD),pies_decl,CAD_D); mancuernas(M,E); banco_decl(E,h); return dict(az=132,el=24)
# ---------- inclinado
def _incl(k): z=.45; return z,(0,0,z+.135)
def press_inclinado_neutro(k):
    E=equipo(); z,cad=_incl(k); V,h,R,M=_mancuernas(k,'press_inclinado_neutro',(116,42),(80,-36),(0,-1,0),INCL(30),PIES_SENT,cad,(-.08,.02)); mancuernas(M,E); respaldo(E,cad,-60,sep=.143); asiento(E,z,-.10,.34); return dict(az=112,el=16)
def press_inclinado_barra(k):
    E=equipo(); z,cad=_incl(k); f=lambda g:par(lambda s:((s*.39,*g),(s,0,0),(s*.75,-.35,-.6))); V,h,R,M=posar(f((.40,1.2)),PIES_SENT,n=0,calla=True,cadera=cad,hombro=.08,**INCL(30)); a=(.405,arriba_de(h,'l',.39,.405)); b=(.325,encima(V,.325)+.002); g=L(a,b,k)
    V,h,R,M=posar(f(g),PIES_SENT,n=0,cadera=cad,hombro=L(.08,0,k),**INCL(30)); viste('press_inclinado_barra',V); barra((0,*g),(1,0,0),E); respaldo(E,cad,-60,sep=.143); asiento(E,z,-.10,.34)
    for s in(1,-1): tubo((s*.50,.78,.03),(s*.50,.70,1.22),E['marco']); caja((s*.50,.64,1.20),(.05,.10,.03),E['acero']); tubo((s*.50,.40,.025),(s*.50,.98,.025),E['marco'])
    tubo((-.475,.90,.025),(.475,.90,.025),E['marco']); return dict(az=128,el=20)
def press_inclinado_polea(k):
    E=equipo(); z,cad=_incl(k); V,h,R,M=_mancuernas(k,'press_inclinado_polea',(116,79),(78,-4),(1,0,0),INCL(30),PIES_SENT,cad,(-.13,.03)); respaldo(E,cad,-60,sep=.143); asiento(E,z,-.10,.34)
    for s in 'lr': t=A3([SG[s]*.80,.36,.16]); polea(t,(0,1,0),E); b=manilla(M[s][0],M[s][1],E,t); cable(b,t,E); pila(E,SG[s]*1.02,.36,L(.26,0,k),giro=90,alto=1.35); tubo((SG[s]*.80,.36,.10),(SG[s]*1.02,.36,.05),E['marco'],.05)
    return dict(az=128,el=20)
def _maquina_press(k,ident,ini,fin,f0,f1,pivote,inc=-6,discos_=False,sube=.26,az=48,el=14,eje=(1,0,-.12),yp=.26):
    # máquina sentada: brazos que giran desde `pivote`; con placas (pila) o con discos cargados en la palanca
    E=equipo(); z=.45; cad=(0,0,z+.128); e_,p_=L(ini,fin,k)
    def m(h,R): return lados(lambda s:brazo(h,s,tron(R,D(e_,p_),s),esp(L(f0,f1,k),s),esp(eje,s)))
    V,h,R,M=posar(m,PIES_SENT,cadera=cad,arriba=UP(inc),frente=(0,-1,0),curva=(0,-2,-2),cuello=(0,4),hombro=L(0,.10,k)); viste(ident,V); respaldo(E,cad,inc,largo=.80,sep=.128,patas=False); asiento(E,z,-.02,.38)
    y,zz=pivote; tubo((0,yp,.03),(0,yp,max(zz,1.05)+.03),E['marco'],.07); tubo((0,-.02,.03),(0,yp+.49,.03),E['marco'],.06); tubo((-.32,yp,.03),(.32,yp,.03),E['marco'],.06); tubo((-.46,y,zz),(.46,y,zz),E['marco'],.06); yp==y or tubo((0,yp,zz),(0,y,zz),E['marco'],.06)
    for s in 'lr':
        c=A3(M[s][0]); manilla(c,M[s][1],E); e=c+A3([SG[s]*.10,0,0]); cil(c+nz(M[s][1])*(.05 if nz(M[s][1])[0]*SG[s]>0 else -.05),e,.014,E['acero'],10); o=A3([SG[s]*.44,y,zz]); tubo(e,o,E['marco'],.045)
        if discos_: d=nz(o-e); q=o+d*.16; tubo(o,q+d*.03,E['marco'],.045); cil(q,q+A3([SG[s]*.20,0,0]),.018,E['acero'],10); [disco(q+A3([SG[s]*(.06+i*.05),0,0]),(1,0,0),E,.17,.045) for i in range(2)]
    if not discos_: pila(E,0,yp+.46,L(0,sube,k)); tubo((0,yp,max(zz,1.05)),(0,yp+.46,1.52),E['marco'],.05)
    return dict(az=az,el=el)
def press_pecho_palanca(k): return _maquina_press(k,'press_pecho_palanca',(62,8),(80,78),(.0,-1,.02),(-.06,-1,.03),(.24,1.62),discos_=True,az=50)
def press_declinado_maquina(k): return _maquina_press(k,'press_declinado_maquina',(48,-6),(62,80),(.0,-1,-.42),(-.06,-1,-.42),(.24,1.66))
def press_inclinado_maquina(k): return _maquina_press(k,'press_inclinado_maquina',(62,2),(113,74),(.0,-1,.85),(-.08,-1,.85),(.62,.62),inc=-24,az=58,el=16,yp=.62)
# ---------- press en polea de pie
def press_pecho_polea(k):
    E=equipo(); el,pl=L((66,-2),(84,82),k); a=dict(cadera=(0,-.02,.862),arriba=UP(8),frente=(0,-1,0),cuello=(0,4)); P={'l':plano(.13,-.30,'l',6),'r':en_punta(-.13,.24,'r',8,28)}
    V,h,R,M=posar(lambda h,R:lados(lambda s:brazo(h,s,tron(R,D(el,pl),s),esp((L(-.02,-.22,k),-1,0),s),(SG[s],0,-.15))),P,hombro=L(0,.10,k),**a); viste('press_pecho_polea',V)
    for s in 'lr': t=A3([SG[s]*.62,.66,1.28]); polea(t,(1,0,0),E); b=manilla(M[s][0],M[s][1],E,t); cable(b,t,E); tubo((SG[s]*.62,.72,.03),(SG[s]*.62,.72,2.05),E['marco'],.06); pila(E,SG[s]*.62,.90,L(0,.24,k),alto=1.95); tubo((SG[s]*.62,.45,.03),(SG[s]*.62,.95,.03),E['marco'],.06)
    tubo((-.62,.72,2.05),(.62,.72,2.05),E['marco'],.06); return dict(az=46,el=12)
# ---------- flexiones
def _flexion(k,ident,x,y,ab,gira=0,z_mano=0,z_pie=0,az=62,el=16,hacia=(.75,.75,.35),n_=(.09,1.02),dedos=(0,-1,0)):
    """ab = ángulo del cuerpo con el suelo (inicio, final), positivo con la cabeza más arriba; manos en (x, y) a la altura z_mano"""
    E=equipo(); a=math.radians(L(*ab,k)); P=lados(lambda s:en_punta(SG[s]*n_[0],n_[1],s,0,L(90-ab[0],90-ab[1],k),z=z_pie,polo=(0,-.2,-1)))
    t=(A3(P['l'][0])+A3(P['r'][0]))/2; up=A3([0,-math.cos(a),math.sin(a)]); fr=A3([0,-math.sin(a),-math.cos(a)]); cad=t+up*math.sqrt(pierna(3)**2-.015**2); g=math.radians(gira)
    V,h,R,M=posar(par(lambda s:((s*x,y,z_mano+.002),(s*math.cos(g),math.sin(g)*1.,0),(s*hacia[0],*hacia[1:]),(-s*math.sin(g),-math.cos(g),0))),P,cadera=cad,arriba=up,frente=fr,curva=(0,0,0),cuello=(4,6),hombro=L(.06,0,k),abiertas=True); viste(ident,V); return E,dict(az=az,el=el)
def flexiones_abiertas(k): return _flexion(k,'flexiones_abiertas',.43,-.185,(13.8,.9))[1]
def flexiones_diamante(k): return _flexion(k,'flexiones_diamante',.085,-.10,(14.4,2.4),gira=-42,hacia=(.55,1,.45))[1]
def flexiones_inclinadas(k):
    E,c=_flexion(k,'flexiones_inclinadas',.29,-.02,(38,21.5),z_mano=.42,az=60,el=14); caja((0,-.04,.42-.037),(1.05,.30,.07),E['tapiz'],bis=.02); [(tubo((s*.40,-.04,.03),(s*.40,-.04,.35),E['marco']),tubo((s*.40,-.18,.025),(s*.40,.10,.025),E['marco'])) for s in(1,-1)]; return c
def flexiones_pies_elevados(k):
    E,c=_flexion(k,'flexiones_pies_elevados',.32,-.265,(-3.2,-16),z_pie=.42,az=58,el=14); caja((0,1.06,.42-.037),(.95,.30,.07),E['tapiz'],bis=.02); [(tubo((s*.36,1.06,.03),(s*.36,1.06,.35),E['marco']),tubo((s*.36,.92,.025),(s*.36,1.20,.025),E['marco'])) for s in(1,-1)]; return c
