# Empuje, tercera parte: press sobre la cabeza y fondos
from ej_empuje2 import *
from ej_empuje import _press_hombro
def _barra_hombro(k,ident,x,a,P,y0=-.185,y1=-.01,dz=.06,cuello=(0,0),curva=(0,0,0),y_fija=None,impulso=0):
    # de las clavículas a los brazos estirados; la barra pasa por delante de la cara y termina sobre el hombro
    f=lambda g:par(lambda s:((s*x,*g),(s,0,0),(s*.55,-.62,-.7) if g[1]<-.05 else (s*.8,-.3,-.4))); V,h,R,M=posar(f((y0,1.45)),P,n=0,calla=True,curva=curva,cuello=cuello,**a); q=hombro_de(h,'l'); z0=q[2]+dz; yb=q[1]+(y0 if y_fija is None else y_fija); yt=q[1]+(y1 if y_fija is None else y_fija)
    def pos(t,enc): 
        V,h,R,M=posar(f((yt,1.9)),P,n=0,calla=True,curva=curva,cuello=cuello,hombro=.10,encoge=.14,**a); top=arriba_de(h,'l',x,yt); w=max(0,(t-.45)/.55); return (yb+(yt-yb)*w*w*(3-2*w),z0+(top-z0)*t)
    t=max(0,(k-impulso)/(1-impulso)); g=pos(t,0); V,h,R,M=posar(f(g),P,n=0,curva=curva,cuello=cuello,hombro=L(.04,.10,t),encoge=L(0,.14,t),**a); viste(ident,V); return g
def press_militar_barra(k):
    E=equipo(); a,P=de_pie(rod=6,x=.15,g=12,inc=L(-3,1,k)); g=_barra_hombro(k,'press_militar_barra',.32,a,P); barra((0,*g),(1,0,0),E); return dict(az=34,el=10)
def push_press(k):
    # primero estiran las piernas y con ese impulso suben los brazos
    E=equipo(); t=min(1,k/.35); a,P=de_pie(rod=L(52,6,t),x=.16,g=16,inc=L(2,0,t),y=L(.068,0,t)); g=_barra_hombro(k,'push_press',.32,a,P,impulso=.22); barra((0,*g),(1,0,0),E); return dict(az=34,el=10)
def _sentado_alto(inc=-8): z=.45; cad=(0,0,z+.128); return z,cad,dict(cadera=cad,arriba=UP(inc),frente=(0,-1,0))
def press_militar_sentado(k):
    E=equipo(); z,cad,a=_sentado_alto(); g=_barra_hombro(k,'press_militar_sentado',.33,a,PIES_SENT,dz=.10,curva=(0,-2,-2),cuello=(2,4)); barra((0,*g),(1,0,0),E); respaldo(E,cad,-8,largo=.76,sep=.128); asiento(E,z,-.02,.36)
    for s in(1,-1): tubo((s*.50,.36,.03),(s*.50,.36,1.42),E['marco']); caja((s*.50,.30,1.40),(.05,.10,.03),E['acero']); tubo((s*.50,.10,.025),(s*.50,.62,.025),E['marco'])
    tubo((-.475,.60,.025),(.475,.60,.025),E['marco']); return dict(az=34,el=12)
def press_hombro_smith(k):
    E=equipo(); z,cad,a=_sentado_alto(-12); g=_barra_hombro(k,'press_hombro_smith',.34,a,PIES_SENT,dz=.11,curva=(0,-2,-2),cuello=(4,6),y_fija=-.175); respaldo(E,cad,-12,largo=.76,sep=.128); asiento(E,z,-.02,.36); smith(E,*g,x=.62,alto=1.95); return dict(az=36,el=12)
def press_hombro_palanca(k):
    E=equipo(); V,h,R,M,z,cad=_press_hombro(k,'press_hombro_palanca'); respaldo(E,cad,-10,largo=.80,sep=.128,patas=False); asiento(E,z,-.02,.38); tubo((0,.30,.03),(0,.46,1.02),E['marco'],.07); tubo((0,-.02,.03),(0,.85,.03),E['marco'],.06); tubo((-.32,.30,.03),(.32,.30,.03),E['marco'],.06); tubo((-.50,.46,1.0),(.50,.46,1.0),E['marco'],.06)
    for s in 'lr':
        c=A3(M[s][0]); manilla(c,M[s][1],E); e=c+A3([SG[s]*.10,0,0]); cil(c,e,.014,E['acero'],10); o=A3([SG[s]*.48,.46,1.0]); p=A3([SG[s]*.48,e[1]+.17,e[2]]); tubo(e,p,E['marco'],.04); tubo(p,o,E['marco'],.045); d=nz(o-p); q=o+d*.22; tubo(o,q+d*.03,E['marco'],.045); cil(q,q+A3([SG[s]*.20,0,0]),.018,E['acero'],10); [disco(q+A3([SG[s]*(.06+i*.05),0,0]),(1,0,0),E,.17,.045) for i in range(2)]
    return dict(az=40,el=14)
def press_hombro_polea(k):
    E=equipo(); V,h,R,M,z,cad=_press_hombro(k,'press_hombro_polea'); respaldo(E,cad,-10,largo=.80,sep=.128); asiento(E,z,-.02,.36)
    for s in 'lr': t=A3([SG[s]*.74,.10,.16]); polea(t,(0,1,0),E); b=manilla(M[s][0],M[s][1],E,t); cable(b,t,E); pila(E,SG[s]*.96,.10,L(0,.30,k),giro=90,alto=1.35); tubo((SG[s]*.74,.10,.10),(SG[s]*.96,.10,.05),E['marco'],.05)
    return dict(az=30,el=14)
def press_hombro_mancuernas_pie(k):
    E=equipo(); a,P=de_pie(rod=6,inc=-1); el,pl=L((66,30),(168,26),k)
    V,h,R,M=posar(lambda h,R:lados(lambda s:brazo(h,s,tron(R,D(el,pl),s),esp((L(.02,-.10,k),0,1),s),(SG[s],0,0))),P,cuello=(0,2),hombro=L(.02,.12,k),encoge=L(.02,.16,k),**a); viste('press_hombro_mancuernas_pie',V); mancuernas(M,E); return dict(az=32,el=10)
def press_hombro_un_brazo(k):
    E=equipo(); a,P=de_pie(rod=6,inc=-1); el,pl=L((62,38),(168,26),k)
    def m(h,R): return dict(l=brazo(h,'l',tron(R,D(el,pl)),(L(.02,-.10,k),0,1),(1,0,0)),r=(h('pelvis',A3([-.168,.005,1.035])),(0,.25,-1),(-1,.55,-.1),(.35,-1,-.35)))
    V,h,R,M=posar(m,P,cuello=(0,2),hombro=dict(l=L(.02,.12,k),r=0),encoge=dict(l=L(.02,.16,k),r=0),**a,abiertas='r'); viste('press_hombro_un_brazo',V); mancuernas(M,E,'l'); return dict(az=32,el=10)
def press_landmine(k):
    # la barra gira en su base del suelo: la mano sigue ese arco, hacia arriba y adelante
    E=equipo(); P={'r':plano(-.13,-.28,'r',4),'l':en_punta(.13,.26,'l',6,28)}; inc=L(6,14,k); a=dict(cadera=(0,0,.868),arriba=UP(inc),frente=(0,-1,0),cuello=(0,2)); o=A3([.12,-1.62,.09]); fin=[None]
    V,h,R,M=posar(lambda h,R:dict(l=brazo(h,'l',tron(R,D(36,40)),nz(A3([-.02,-.42,1])),(1,0,0)),r=(h('pelvis',A3([-.168,.005,1.035])),(0,.25,-1),(-1,.55,-.1),(.35,-1,-.35))),P,n=3,calla=True,**{**a,'arriba':UP(6)},abiertas='r'); g0=A3(M['l'][0]); r=np.linalg.norm(g0-o)
    def m(h,R):
        q=hombro_de(h,'l'); d0=nz(g0-o); lo,hi=0.,40.          # se sube por el arco hasta estirar el brazo
        def en(w): w=math.radians(w); e=math.asin(d0[2])+w; hz=nz(A3([d0[0],d0[1],0])); return o+r*(hz*math.cos(e)+A3([0,0,1])*math.sin(e))
        for _ in range(24):
            mi=(lo+hi)/2; lo,hi=(mi,hi) if np.linalg.norm(en(mi)-q)<alcance(10) else (lo,mi)
        return dict(l=(en(lo*k),(1,0,0),L((.35,.2,-1),(.8,.1,-.6),k)),r=(h('pelvis',A3([-.168,.005,1.035])),(0,.25,-1),(-1,.55,-.1),(.35,-1,-.35)))
    V,h,R,M=posar(m,P,hombro=dict(l=L(.02,.14,k),r=0),encoge=dict(l=L(0,.12,k),r=0),**a,abiertas='r'); viste('press_landmine',V); g=A3(M['l'][0]); d=nz(g-o); cil(o,g+d*.14,.0135,E['acero'],10); cil(g-d*.26,g+d*.12,.0245,E['acero'],12); [disco(g-d*(.30+i*.05),d,E,.17,.045) for i in range(2)]; caja((o[0],o[1],.045),(.30,.30,.09),E['marco']); cil(o-d*.03,o+d*.10,.03,E['hierro'],12); return dict(az=64,el=10)
# ---------- fondos
def _fondos(k,ident,inc,el,pl,co,zb=1.32,abre=.03,cruza=True):
    E=equipo(); inc=L(*inc,k); e_,p_=L(el,pl,k); up=A3(UP(inc)); cad=A3([0,.02,1.45])
    pat=lambda h,R:lados(lambda s:pie(h,s,(SG[s]*.0,-.02,-1),(-SG[s]*(.11 if cruza else 0),1,-.20 if s=='l' else -.02),pf=35))
    for i in range(7):
        def m(h,R): return lados(lambda s:brazo(h,s,esp(D(e_,p_),s)+A3([SG[s]*abre,0,0]),A3([SG[s]*.02,L(0,-.10,k),-1]),(0,1,0)))
        V,h,R,M=posar(m,pat,n=2,cadera=cad,arriba=up,frente=(0,-1,0),cuello=(4,6),hombro=0,encoge=L(-.06,.10,k)); cad=cad+A3([0,-M['l'][0][1],zb-M['l'][0][2]])
    viste(ident,V); X=abs(M['l'][0][0])
    for s in(1,-1): cil((s*X,-.14,zb),(s*X,.16,zb),.0165,E['goma'],12); tubo((s*X,-.14,zb),(s*X,-.55,zb),E['marco'],.045); tubo((s*X,-.55,.03),(s*X,-.55,zb+.02),E['marco'],.06); tubo((s*X,-.75,.03),(s*X,.40,.03),E['marco'],.06)
    tubo((-X,-.55,zb-.25),(X,-.55,zb-.25),E['marco'],.05); tubo((-X,-.55,.03),(X,-.55,.03),E['marco'],.06); return dict(az=52,el=10)
def fondos_pecho(k): return _fondos(k,'fondos_pecho',(12,34),(4,66),(84,-58),None,abre=.10)
def fondos_paralelas(k): return _fondos(k,'fondos_paralelas',(3,10),(2,72),(84,-84),None,abre=.03)
def fondos_banco(k):
    # manos en el borde del banco y talones en el suelo; la cadera baja pegada al banco
    E=equipo(); zb=.45; cz=L(.535,.33,k); cy=L(-.03,-.05,k); P=lados(lambda s:(lambda:(A3([SG[s]*.11,cy-math.sqrt(pierna(14)**2-(cz-.108)**2),.108]),nz(A3([SG[s]*.10,-.45,.90])),(0,0,1),nz(A3([0,.90,.45]))))())
    V,h,R,M=posar(par(lambda s:((s*.25,.085,zb+.002),(s,.15,0),(s*.12,1,.25),(s*.1,-1,0))),P,cadera=(0,cy,cz),arriba=UP(L(-4,2,k)),frente=(0,-1,0),curva=(0,0,2),cuello=(0,2),hombro=0,encoge=L(-.05,.12,k),abiertas=True); viste('fondos_banco',V)
    caja((0,.21,zb-.035),(1.05,.30,.07),E['tapiz'],bis=.02); [(tubo((s*.40,.21,.03),(s*.40,.21,zb-.07),E['marco']),tubo((s*.40,.07,.025),(s*.40,.35,.025),E['marco'])) for s in(1,-1)]; return dict(az=58,el=12)
def fondos_maquina(k):
    E=equipo(); z=.45; cad=(0,0,z+.128); el,pl,co=L((52,-80,90),(6,-40,8),k)
    def m(h,R): return lados(lambda s:(lambda u:brazo(h,s,u,dobla(u,co,(0,-1,-.2)),(0,1,L(0,.05,k))))(esp(D(el,pl),s)+A3([SG[s]*.10,0,0])))
    V,h,R,M=posar(m,PIES_SENT,cadera=cad,arriba=UP(-3),frente=(0,-1,0),cuello=(0,2),hombro=0,encoge=L(.10,-.05,k)); viste('fondos_maquina',V); respaldo(E,cad,-3,largo=.66,ancho=.26,sep=.130,patas=False); asiento(E,z,-.02,.38); tubo((0,.24,.03),(0,.24,1.40),E['marco'],.07); tubo((0,-.02,.03),(0,.75,.03),E['marco'],.06); tubo((-.32,.24,.03),(.32,.24,.03),E['marco'],.06); o_=A3([0,.40,.86]); tubo((-.44,.40,.86),(.44,.40,.86),E['marco'],.06); tubo((0,.24,.86),(0,.40,.86),E['marco'],.06)
    for s in 'lr': c=A3(M[s][0]); manilla(c,(0,1,0),E,l=.075); e=c+A3([SG[s]*.0,.10,0]); w=A3([SG[s]*.42,.40,.86]); e2=A3([SG[s]*.42,e[1],e[2]]); cil(c+A3([0,.06,0]),e,.016,E['acero'],10); tubo(e,e2,E['marco'],.035); tubo(e2,w,E['marco'],.045)
    pila(E,0,.72,L(0,.24,k)); return dict(az=52,el=14)
TODOS={f.__name__:f for f in(press_banca_ancho,press_banca_smith,press_banca_neutro,press_declinado_barra,press_declinado_mancuernas,press_declinado_maquina,press_pecho_palanca,press_pecho_polea,press_inclinado_barra,press_inclinado_neutro,press_inclinado_maquina,press_inclinado_polea,press_cerrado_barra,press_cerrado_smith,press_cerrado_mancuernas,press_suelo_barra,press_suelo_mancuernas,flexiones_abiertas,flexiones_diamante,flexiones_inclinadas,flexiones_pies_elevados,press_militar_barra,press_militar_sentado,push_press,press_landmine,press_hombro_mancuernas_pie,press_hombro_un_brazo,press_hombro_palanca,press_hombro_polea,press_hombro_smith,fondos_pecho,fondos_paralelas,fondos_banco,fondos_maquina)}
