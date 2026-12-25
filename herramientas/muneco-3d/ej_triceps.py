# Tríceps: polea, sobre la cabeza, acostado y patadas. En casi todos el brazo queda quieto y solo se mueve el codo
from ej_hombro import *
from ej_hombro import _paso, _bent
# ---------- polea alta: brazos al costado
PRONO_V=lambda s:(SG[s]*.80,.10,-.60)
def _polea_alta(k,ident,ag,eje,ini=98,fin=6,inc=12,uno=False,az=118):
    E=equipo(); a,P=de_pie(rod=12,inc=inc,y=.05); t=A3([.16 if uno else 0,-.46,2.02]); co=L(ini,fin,k); f=(lambda m:fija(m,ag)) if ag else (lambda m:m)
    def b(h,s): u=esp((L(.02,.0,k),-.10,-1),s); fo=dobla(u,co,(0,-1,0)); return brazo(h,s,u,fo,recto_a(fo,eje(s)))
    V,h,R,M=posar(lambda h,R:dict(l=b(h,'l'),r=en_cintura(h,'r')) if uno else f(lados(lambda s:b(h,s))),P,cuello=(4,6),abiertas='r' if uno else False,**a); viste(ident,V); x=t[0]; tubo((x,-.46,2.10),(x,-.88,2.10),E['marco'],.06); pila(E,x,-.88,L(0,.26,k),alto=2.08); tubo((x-.30,-.88,.03),(x+.30,-.88,.03),E['marco'],.06); polea(t,(1,0,0),E)
    if uno: w=manilla(M['l'][0],M['l'][1],E,t); cable(w,t,E); return E,M,t,dict(az=az,el=12)
    return E,M,t,dict(az=az,el=12)
def _cuelga(E,c,t): d=nz(t-c); cil(c,c+d*.09,.015,E['acero'],8); cable(c+d*.08,t,E)
def triceps_polea_barra(k): E,M,t,c=_polea_alta(k,'triceps_polea_barra',.24,RECTO); m=medio(M); barra_corta(m,(1,0,0),E,.80); _cuelga(E,m,t); return c
def triceps_polea_supino(k): E,M,t,c=_polea_alta(k,'triceps_polea_supino',.20,SUPINO); m=medio(M); barra_corta(m,(1,0,0),E,.60); _cuelga(E,m,t); return c
def triceps_polea_un_brazo(k): return _polea_alta(k,'triceps_polea_un_brazo',None,RECTO,uno=True,az=128)[3]
def triceps_polea_v(k):
    # barra en V: cada lado baja hacia afuera, así la muñeca queda más natural
    E,M,t,c=_polea_alta(k,'triceps_polea_v',.115,PRONO_V); g={s:A3(M[s][0]) for s in 'lr'}; e={s:(lambda v:v if v[0]*SG[s]>0 else -v)(nz(M[s][1])) for s in 'lr'}; m=medio(M); v=m+nz(t-m)*.075
    for s in 'lr': cil(v,g[s]-e[s]*.05,.0145,E['acero'],10); cil(g[s]-e[s]*.06,g[s]+e[s]*.075,.0165,E['goma'],12); cil(g[s]+e[s]*.075,g[s]+e[s]*.09,.023,E['goma'],12)
    _cuelga(E,v,t); return c
def triceps_maquina(k):
    # el brazo descansa en el cojín inclinado y el eje de la máquina pasa por el codo: la palanca gira con el antebrazo
    E=equipo(); z=.45; cad=(0,.0,z+.128); el,co=72,L(112,8,k)
    def m(h,R):
        def f(s): u=esp(A3([.02,-math.sin(rad(el)),-math.cos(rad(el))]),s); fo=dobla(u,co,(0,-math.cos(rad(el)),math.sin(rad(el)))); return brazo(h,s,u,fo,recto_a(fo,(SG[s]*.35,1,0)))
        return lados(f)
    V,h,R,M=posar(m,PIES_SENT,cadera=cad,arriba=UP(0),frente=(0,-1,0),cuello=(2,4),hombro=.18); viste('triceps_maquina',V); C={s:h('lowerarm_'+s,J[f'lowerarm_{s}.head']) if 0 else hombro_de(h,s)+(A3([0,-math.sin(rad(el)),-math.cos(rad(el))])*np.linalg.norm(J[f'lowerarm_{s}.head']-J[f'upperarm_{s}.head'])) for s in 'lr'}
    d=A3([0,-math.sin(rad(el)),-math.cos(rad(el))]); no=A3([0,-math.cos(rad(el)),math.sin(rad(el))]); q=V[W0[:,IX['upperarm_l']]>.8]; e=((q-C['l'])@-no).max(); cm=(C['l']+C['r'])/2-d*.03-no*(e+.028); caja(cm,(.56,.07,.13),E['tapiz'],ejes=[[1,0,0],no,d],bis=.02); asiento(E,z,.03,.34)
    y=cm[1]-.10; tubo((0,y,.03),(0,y,cm[2]-.06),E['marco'],.07); tubo((0,y,cm[2]-.10),tuple(cm-no*.045),E['marco'],.05); tubo((0,.03,.03),(0,y-.38,.03),E['marco'],.06); tubo((-.30,y,.03),(.30,y,.03),E['marco'],.06)
    X=.385
    for s in 'lr':
        g=A3(M[s][0]); c=C[s]; x=SG[s]*X; manilla(g,M[s][1],E); o=A3([x,c[1],c[2]]); p=A3([x,g[1],g[2]]); cil(g+A3([SG[s]*.012,0,0]),p,.014,E['acero'],10); tubo(o,p,E['marco'],.04); cil(o-A3([.03,0,0]),o+A3([.03,0,0]),.05,E['hierro'],18); tubo((x,c[1],c[2]),(x,y,c[2]-.10),E['marco'],.045); tubo((x,y,c[2]-.10),(0,y,c[2]-.10),E['marco'],.045)
    pila(E,0,y-.36,L(0,.24,k),alto=1.25); return dict(az=122,el=16)
# ---------- acostado
def _acostado(k,ident,ini,fin,eje,ux=-.05,uy=(.10,.10),ag=None,hombro=.10,x_=None):
    # brazo casi vertical (uy lo inclina hacia la cabeza) y quieto; solo se dobla el codo
    z=.45; co=L(ini,fin,k); f=(lambda m:fija(m,ag)) if ag else (lambda m:m)
    def b(h,s): u=nz(esp((ux,L(*uy,k),1),s)); fo=dobla(u,co,(0,1,-uy[0])); n=nz(np.cross((1,0,0),fo)); return brazo(h,s,u,fo,eje(s,n))
    V,h,R,M=posar(lambda h,R:f(lados(lambda s:b(h,s))),PIES_BANCO,cadera=(0,0,z+.14),hombro=hombro,**ACOSTADO); viste(ident,V); return equipo(),V,h,M
def rompecraneos_mancuernas(k): E,V,h,M=_acostado(k,'rompecraneos_mancuernas',5,112,lambda s,n:n,ux=.0); mancuernas(M,E,r=.055,g=.062); banco(E,.45,y1=1.02); return dict(az=118,el=20)
def triceps_polea_tumbado(k):
    E,V,h,M=_acostado(k,'triceps_polea_tumbado',5,112,lambda s,n:(SG[s],0,0),ag=.17); m=medio(M); t=A3([0,1.62,.22]); barra_corta(m,(1,0,0),E,.52); _cuelga(E,m,t); polea(t,(1,0,0),E); pila(E,0,1.92,L(0,.24,k),alto=1.55); tubo((0,1.62,.14),(0,1.92,.05),E['marco'],.05); tubo((-.30,1.92,.03),(.30,1.92,.03),E['marco'],.06); banco(E,.45,y1=1.02); return dict(az=70,el=16)
def frances_tras_nuca(k):
    # el brazo va inclinado hacia la cabeza: la barra baja por detrás de ella
    E,V,h,M=_acostado(k,'frances_tras_nuca',6,108,lambda s,n:A3([SG[s]*.87,0,0])-n*.5,uy=(.62,.62),hombro=.06); barra_z(M,E); banco(E,.45,y1=1.02); return dict(az=112,el=16)
def press_jm(k):
    # mezcla de press cerrado y rompecráneos: los codos van hacia los pies y la barra baja al mentón
    E=equipo(); z=.45; V,h,R,M=posar(lambda h,R:fija(lados(lambda s:(lambda u:brazo(h,s,u,dobla(u,L(5,122,k),(0,1,-.2)),(SG[s],0,0)))(va(esp((.06,.02,1),s),esp((.30,-.70,.62),s),k))),.21),PIES_BANCO,cadera=(0,0,z+.145),hombro=.08,**ACOSTADO); viste('press_jm',V); barra(medio(M),(1,0,0),E,discos=((.19,.04),)); banco(E,z,y1=1.02); return dict(az=128,el=20)
def press_tate(k):
    # palmas hacia los pies y codos afuera: las mancuernas bajan juntas al centro del pecho
    E=equipo(); z=.45; g=rad(L(0,96,k))
    def b(h,R,s): u=va(esp((.10,-.02,1),s),esp((.62,-.35,.78),s),k); f=esp((-math.sin(g),0,math.cos(g)),s); return brazo(h,s,u,f,esp((math.cos(g),0,math.sin(g)),s))
    V,h,R,M=posar(lambda h,R:lados(lambda s:b(h,R,s)),PIES_BANCO,cadera=(0,0,z+.147),hombro=L(.08,.02,k),**ACOSTADO); viste('press_tate',V); mancuernas(M,E,r=.055,g=.055); banco(E,z); return dict(az=150,el=26)
# ---------- brazos sobre la cabeza
def _dos_manos(h,R,k,u,co,hacia):
    # una mancuerna vertical con las dos palmas bajo el disco de arriba
    def f(s): u_=esp(u,s); fo=dobla(u_,co,esp(hacia,s)); a,b,c=(J[f'{x}_{s}.head'] for x in('upperarm','lowerarm','hand')); w=hombro_de(h,s)+nz(u_)*np.linalg.norm(b-a)+nz(fo)*np.linalg.norm(c-b); return w,nz(u_)-nz(fo),nz(fo)
    r={s:f(s) for s in 'lr'}; wy=(r['l'][0]+r['r'][0])/2; n=nz(A3([0,*(r['l'][2]+r['r'][2])[1:]])); q=A3([0,n[2],-n[1]]); g=wy+n*.045+q*.035; return {s:(g+A3([SG[s]*.045,0,0]),A3([SG[s]*.75,0,0])+q*.66,r[s][1],A3([-SG[s]*.66,0,0])+q*.75) for s in 'lr'}
def _sobre(k,ident,postura,pies,u=(-.08,.10,1),ini=118,fin=10,hacia=(-.25,1,0),**kw):
    V,h,R,M=posar(lambda h,R:_dos_manos(h,R,k,u,L(ini,fin,k),(L(-.45,-.9,k),1,0)),pies,abiertas=True,hombro=.06,encoge=L(.14,.18,k),**postura); viste(ident,V); c=medio(M); fo=nz(c-(h('lowerarm_l',J['lowerarm_l.head'])+h('lowerarm_r',J['lowerarm_r.head']))/2); fo=nz(A3([0,*fo[1:]])); E=equipo(); mancuerna(c-fo*.060,fo,E,r=.070,g=.080); return E
def triceps_mancuerna_sobre_cabeza(k): a,P=de_pie(rod=8,x=.15,y=.02); _sobre(k,'triceps_mancuerna_sobre_cabeza',dict(cuello=(4,6),**a),P); return dict(az=118,el=10)
def triceps_sentado_mancuerna(k):
    z=.45; cad=(0,0,z+.128); E=_sobre(k,'triceps_sentado_mancuerna',dict(cadera=cad,arriba=UP(-6),frente=(0,-1,0),cuello=(4,6)),PIES_SENT); respaldo(E,cad,-6,largo=.52,sep=.130); asiento(E,z,-.02,.36); return dict(az=112,el=12)
def triceps_polea_tras_nuca_un_brazo(k):
    # un brazo sobre la cabeza con el codo hacia el techo; la mancuerna baja detrás de la nuca
    E=equipo(); z=.45; co=L(8,122,k)
    def b(h,s): u=nz(A3([-.02,.06,1.])); fo=dobla(u,co,(L(-.2,-.55,k),1,0)); return brazo(h,s,u,fo,recto_a(fo,va((0,-1,0),(.75,.2,.6),k)))
    V,h,R,M=posar(lambda h,R:dict(l=b(h,'l'),r=en_cintura(h,'r')),PIES_SENT,**sentado(z,0),cuello=(4,6),hombro=dict(l=.06,r=0),encoge=dict(l=.18,r=0),abiertas='r'); viste('triceps_polea_tras_nuca_un_brazo',V); mancuerna(M['l'][0],M['l'][1],E,r=.052,g=.058); banco(E,z,y0=-.16,y1=.80); return dict(az=128,el=10)
def triceps_cuerda_sobre_cabeza(k):
    # de espaldas a la polea, tronco inclinado y brazos junto a la cabeza; se estiran adelante y arriba
    E=equipo(); inc=30; a=dict(cadera=(0,.10,.855),arriba=UP(inc),frente=(0,-1,0),cuello=(-4,-6)); P={'l':plano(.13,-.24,'l',6),'r':en_punta(-.13,.36,'r',8,30)}; t=A3([0,1.05,1.95]); co=L(112,8,k)
    def b(h,R,s): u=tron(R,(-.06,-.42,1),s); fo=dobla(u,co,tron(R,(L(-.30,.05,k),1,.42),s)); return brazo(h,s,u,fo,recto_a(fo,tron(R,(L(.15,.55,k),-1,0),s)))
    V,h,R,M=posar(lambda h,R:lados(lambda s:b(h,R,s)),P,hombro=.06,encoge=.16,**a); viste('triceps_cuerda_sobre_cabeza',V); m=medio(M); w=m+nz(t-m)*L(.16,.17,k)
    for s in 'lr': g=A3(M[s][0]); e=nz(M[s][1]); e=e if e@(w-g)>0 else -e; cil(g-e*.06,g+e*.06,.0125,E['goma'],10); cil(g+e*.055,w,.0125,E['goma'],10); cil(g-e*.085,g-e*.06,.024,E['goma'],12)
    cil(w,w+nz(t-w)*.05,.015,E['acero'],10); cable(w,t,E); polea(t,(1,0,0),E); tubo((0,1.05,2.03),(0,1.38,2.03),E['marco'],.06); pila(E,0,1.40,L(0,.24,k),alto=2.01); tubo((-.30,1.40,.03),(.30,1.40,.03),E['marco'],.06); return dict(az=74,el=10)
def frances_inclinado(k):
    E=equipo(); z=.45; cad=(0,0,z+.135); co=L(6,112,k)
    def b(h,s): u=nz(esp((-.05,.30,1),s)); fo=dobla(u,co,(0,1,-.3)); n=nz(np.cross((1,0,0),fo)); return brazo(h,s,u,fo,A3([SG[s]*.87,0,0])-n*.5)
    V,h,R,M=posar(lambda h,R:lados(lambda s:b(h,s)),PIES_SENT,cadera=cad,hombro=.06,encoge=.10,**INCL(45)); viste('frances_inclinado',V); barra_z(M,E); respaldo(E,cad,-45,largo=.70,sep=.143); asiento(E,z,-.08,.34); return dict(az=108,el=14)
# ---------- patadas: brazo pegado al cuerpo y paralelo al tronco
def _patada(h,R,s,k,el=12,pl=-86): u=tron(R,D(el,pl),s); fo=dobla(u,L(92,5,k),tron(R,(0,-1,0),s)); return brazo(h,s,u,fo,recto_a(fo,tron(R,(0,-.35,1) if k<.5 else (0,-.35,1),s)))
def patada_triceps_dos(k): E=equipo(); a,P=_bent(66); V,h,R,M=posar(lambda h,R:lados(lambda s:_patada(h,R,s,k)),P,cuello=(-10,-14),hombro=-.02,**a); viste('patada_triceps_dos',V); mancuernas(M,E); return dict(az=62,el=14)
def patada_triceps(k):
    # una rodilla y una mano en el banco, como en el remo con mancuerna
    E=equipo(); z=.45; cad=A3([0,.10,.885]); b=-.115
    def pies(h,R): return dict(l=plano(.20,.16,'l',10,polo=(.35,-1,0)),r=pie(h,'r',(-.02,-.06,-1),(0,1,-.13),pf=52))
    def m(h,R): q=hombro_de(h,'r'); return dict(l=_patada(h,R,'l',k,20,-58),r=((q[0]+.02,q[1]+.03,z+.004),(-1,0,0),(-.6,.9,0),(0,-1,0)))
    V,h,R,M=posar(m,pies,cadera=cad,arriba=UP(78),frente=(0,-1,0),cuello=(-8,-12),hombro=dict(l=-.02,r=.04),abiertas='r'); viste('patada_triceps',V); mancuerna(M['l'][0],M['l'][1],E)
    caja((b,-.16,z-.035),(.28,1.12,.07),E['tapiz'],bis=.02); tubo((b,-.60,z-.08),(b,.28,z-.08),E['marco']); [(tubo((b,y,.05),(b,y,z-.1),E['marco']),tubo((b-.22,y,.025),(b+.22,y,.025),E['marco'])) for y in(-.60,.26)]; return dict(az=58,el=16)
TODOS={f.__name__:f for f in(triceps_polea_barra,triceps_polea_v,triceps_polea_supino,triceps_polea_un_brazo,triceps_maquina,rompecraneos_mancuernas,triceps_polea_tumbado,frances_tras_nuca,press_jm,press_tate,triceps_mancuerna_sobre_cabeza,triceps_sentado_mancuerna,triceps_polea_tras_nuca_un_brazo,triceps_cuerda_sobre_cabeza,frances_inclinado,patada_triceps,patada_triceps_dos)}
