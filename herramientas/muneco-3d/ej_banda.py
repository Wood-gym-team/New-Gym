# Ejercicios con banda elástica. La banda va de color para que se vea por dónde pasa y de dónde tira
from ej_abdomen import *
from ej_bisagra import _tum
from ej_abdomen import _palma
from ej_tiron2 import *
from ej_tiron2 import _dominada,_barra_fija
from ej_hombro import _lat,_abre_atras
from ej_biceps import _bic,CAM
from ej_sentadilla import _sent,_hm
def liga(E,*P,g=.0105): P=[A3(p,float) for p in P]; [cil(a,b,g,E['banda'],8) for a,b in zip(P,P[1:])]; [esfera(p,g,E['banda'],8) for p in P[1:-1]]
def toma(E,m,l=.052):
    # vuelta de la banda dentro del puño
    c,e=A3(m[0],float),nz(m[1]); cil(c-e*l,c+e*l,.0165,E['banda'],10); return c
def suela(h,R,s,atras=.0,lado=0.):
    # punto bajo el pie (por la planta), en el arco
    a,b=J[f'foot_{s}.head'],J[f'ball_{s}.head']; p=a*(1-.62+atras)+b*(.62-atras); p[2]=.004; return h('foot_'+s,p+A3([SG[s]*lado,0,0]))
def _pisa(E,h,R,M,por=None):
    # banda pisada con los dos pies: sube por fuera de cada zapatilla hasta la mano
    p={s:suela(h,R,s,lado=.062) for s in 'lr'}; liga(E,p['l'],p['r'])
    for s in 'lr': c=toma(E,M[s]); liga(E,p[s],p[s]+A3([SG[s]*.004,0,.03]),*(por(s) if por else ()),c)
def remo_banda(k):
    E=equipo(); inc=L(4,-3,k)
    def m(h,R): return lados(lambda s:brazo(h,s,va(esp((-.02,-1,-.42),s),tron(R,D(24,-70),s),k),va(esp((-.04,-1,-.40),s),esp((-.10,-1,-.24),s),k),(0,L(-.25,.05,k),-1)))
    V,h,R,M=posar(m,lambda h,R:lados(lambda s:pie(h,s,(SG[s]*.0,-1,.14),(0,-1,-.155),pf=-2)),cadera=(0,0,.130),arriba=UP(inc),frente=(0,-1,0),cuello=(-1,-1),hombro=L(.16,-.03,k)); viste('remo_banda',V)
    p={s:suela(h,R,s) for s in 'lr'}; f={s:nz(R['foot_'+s]@A3([0,0,-1.]))*.009 for s in 'lr'}; w=lambda s,q:p[s]+f[s]+A3([SG[s]*q,0,0]); liga(E,w('l',.055),w('r',.055)); [liga(E,w(s,.055),toma(E,M[s])) for s in 'lr']; estera(E,-.72,.42); return dict(az=74,el=14)
def jalon_banda(k):
    E=equipo(); cad,P=de_rodillas(4); inc=L(4,-6,k); zb=2.10; t=A3([0,-.20,zb])
    def m(h,R): return lados(lambda s:brazo(h,s,va(esp((.10,-.24,1),s),tron(R,D(46,-6),s),k),va(esp((-.06,-.10,1),s),esp((-.16,-.16,1),s),k),va((0,-1,0),esp((.25,-1,0),s),k)))
    V,h,R,M=posar(m,P,cadera=cad,arriba=UP(inc),frente=(0,-1,0),cuello=(-4,-4),hombro=L(.34,-.02,k),encoge=L(.20,-.06,k)); viste('jalon_banda',V)
    [liga(E,t+A3([SG[s]*.015,0,-.02]),toma(E,M[s])) for s in 'lr']; cil(t-A3([.03,0,0]),t+A3([.03,0,0]),.026,E['banda'],14); cil(t-A3([.50,0,0]),t+A3([.50,0,0]),.0165,E['acero'],12)
    for s in(1,-1): tubo((s*.52,-.20,.03),(s*.52,-.20,zb+.04),E['marco'],.055); tubo((s*.52,-.55,.03),(s*.52,.15,.03),E['marco'],.055)
    caja((0,.14,.012),(.62,.80,.024),E['goma'],bis=.008); return dict(az=128,el=9)
def press_pecho_banda(k):
    # la banda pasa por detrás de la espalda, bajo las axilas
    E=equipo(); el,pl=L((62,-4),(84,80),k); P={'l':plano(.13,-.28,'l',6),'r':en_punta(-.13,.24,'r',8,28)}
    V,h,R,M=posar(lambda h,R:lados(lambda s:brazo(h,s,tron(R,D(el,pl),s),esp((L(-.02,-.20,k),-1,0),s),(SG[s],0,-.15))),P,hombro=L(0,.10,k),cadera=(0,-.01,.862),arriba=UP(6),frente=(0,-1,0),cuello=(0,3)); viste('press_pecho_banda',V)
    q=V[TRONCO&(np.abs(V[:,2]-h('spine_03',A3([0,0,1.30]))[2])<.04)]; n=17; z0=h('spine_03',A3([0,0,1.30]))[2]; ya=(q[:,1].min()+q[:,1].max())/2; ry=(q[:,1].max()-q[:,1].min())/2+.012; rx=np.abs(q[:,0]).max()+.012; arc=[A3([rx*math.cos(t),ya+ry*math.sin(t),z0]) for t in np.linspace(0,math.pi,n)]
    liga(E,toma(E,M['l']),*arc,toma(E,M['r'])); return dict(az=44,el=12)
def press_hombro_banda(k):
    E=equipo(); a,P=de_pie(rod=6,x=.15,g=12,inc=0,y=.025); el,pl=L((66,28),(167,24),k)
    V,h,R,M=posar(lambda h,R:lados(lambda s:brazo(h,s,tron(R,D(el,pl),s),esp((L(.02,-.08,k),0,1),s),(SG[s],0,0))),P,cuello=(0,2),hombro=L(.02,.12,k),encoge=L(.02,.16,k),**a); viste('press_hombro_banda',V); _pisa(E,h,R,M,lambda s:(h('upperarm_'+s,J[f'lowerarm_{s}.head']+A3([0,.045,-.02])),)); return dict(az=34,el=9)
def lateral_banda(k):
    E=equipo(); a,P=de_pie(rod=8,x=.12,g=10,y=.03); V,h,R,M=posar(lambda h,R:lados(lambda s:_lat(h,R,s,k,el=(12,89),pl=(26,32))),P,cuello=(0,2),hombro=L(.03,.08,k),encoge=L(0,.05,k),**a); viste('lateral_banda',V); _pisa(E,h,R,M); return dict(az=30,el=12)
def apertura_atras_banda(k):
    # termina con la banda cerca del pecho: los brazos no pasan de esa línea
    E=equipo(); a,P=de_pie(rod=8,x=.14,inc=0,y=.03); V,h,R,M=posar(lambda h,R:lados(lambda s:_abre_atras(h,R,s,k,el=(86,87),pl=(94,16),codo=8)),P,cuello=(0,2),hombro=L(.12,.0,k),**a); viste('apertura_atras_banda',V); liga(E,toma(E,M['l']),toma(E,M['r'])); return dict(az=152,el=26)
def curl_banda(k): E,V,h,R,M=_bic(k,'curl_banda',g=(SUP_,SUP_),ab=.10); _pisa(E,h,R,M); return dict(az=34,el=9)
SUP_=0
def triceps_banda(k):
    E=equipo(); a,P=de_pie(rod=12,inc=10,y=.05); t=A3([0,-.40,2.10]); co=L(104,6,k)
    V,h,R,M=posar(lambda h,R:lados(lambda s:(lambda u:brazo(h,s,u,dobla(u,co,(0,-1,0)),recto_a(dobla(u,co,(0,-1,0)),(SG[s]*.35,-.6,-1) if k<.5 else (SG[s]*.35,-1,.2))))(esp((.03,-.10,-1),s))),P,cuello=(3,5),**a); viste('triceps_banda',V)
    [liga(E,t+A3([SG[s]*.015,0,-.02]),toma(E,M[s])) for s in 'lr']; cil(t-A3([.03,0,0]),t+A3([.03,0,0]),.026,E['banda'],14); cil(t-A3([.50,0,0]),t+A3([.50,0,0]),.0165,E['acero'],12)
    for s in(1,-1): tubo((s*.52,-.40,.03),(s*.52,-.40,2.14),E['marco'],.055); tubo((s*.52,-.75,.03),(s*.52,-.05,.03),E['marco'],.055)
    return dict(az=122,el=10)
def sentadilla_banda(k):
    # las puntas van en los hombros y la banda baja por fuera de los brazos
    def m(h,R): return lados(lambda s:(lambda u:(lambda f:brazo(h,s,u,f,recto_a(f,tron(R,(1,.15,0),s))))(dobla(u,136,tron(R,(.12,-.55,1),s))))(tron(R,D(46,62),s)))
    E,V,h,R,M,b=_sent(k,'sentadilla_banda',_hm,m,th=93,inc=(1,22),x=.18,g=20,ym=.0,hom=.05); _pisa(E,h,R,M); return dict(az=40,el=9)
def peso_muerto_banda(k):
    E=equipo(); inc,cy=L((2,.035),(66,.21),k); a=dict(cadera=(0,cy,cadera_z(16,cy-.03,.035)),arriba=UP(inc),frente=(0,-1,0)); P=lados(lambda s:plano(SG[s]*.14,.03,s,8))
    V,h,R,M=posar(lambda h,R:lados(lambda s:brazo(h,s,(SG[s]*.16,L(-.26,-.0,k),-1),(SG[s]*.03,L(-.24,.06,k),-1),(SG[s]*.6,-.8,0))),P,cuello=L((0,0),(-6,-8),k),hombro=L(.02,.10,k),**a); viste('peso_muerto_banda',V); _pisa(E,h,R,M); return dict(az=112,el=9)
def curl_femoral_banda(k):
    E=equipo(); r=rad(L(4,100,k)); th=A3([0,1,-.02]); f=nz(th)*math.cos(r)+nz(A3([0,.02,1]))*math.sin(r)
    m=lambda h,R:lados(lambda s:_palma(h,s,(SG[s]*.80,-.62,-.17),(-SG[s]*.97,-.30,.0),(0,-1,0)))
    V,h,R,M=posar(m,lambda h,R:lados(lambda s:pie(h,s,th+A3([SG[s]*.02,0,0]),f,(0,0,-1),pf=L(46,8,k))),cadera=(0,0,.150),**_tum(90),curva=(0,-2,-2),cuello=(-4,-4),hombro=.05,encoge=.12,abiertas=True); viste('curl_femoral_banda',V); estera(E,-1.05,.95)
    t=A3([0,1.62,.13]); c={}
    for s in 'lr': q=h('calf_'+s,J[f'foot_{s}.head']); d=nz(q-h('calf_'+s,J[f'calf_{s}.head'])); p=q-d*.055; cil(p-d*.022,p+d*.022,.060,E['banda'],20).name='correa'; c[s]=p
    [liga(E,c[s]+nz(t-c[s])*.055+A3([SG[s]*.03,0,0]),t+A3([SG[s]*.03,0,0])) for s in 'lr']; cil(t-A3([0,0,.03]),t+A3([0,0,.03]),.040,E['banda'],16); tubo((0,1.62,.03),(0,1.62,.62),E['marco'],.06); tubo((-.30,1.62,.03),(.30,1.62,.03),E['marco'],.06); tubo((0,1.40,.03),(0,1.86,.03),E['marco'],.06); return dict(az=64,el=14)
def dominadas_banda(k):
    # la banda cuelga de la barra y sostiene una rodilla: ayuda más abajo, que es donde más estirada va
    P=lambda h,R:dict(l=pie(h,'l',(-.10,L(-.42,-.50,k),-1),(0,1,-.10),pf=30),r=pie(h,'r',(-.03,-.06,-1),(0,L(.55,.75,k),-1),pf=28)); E,V,h,R,M=_dominada(k,'dominadas_banda',.34,RECTO,(.9,.1,-1),pies=P); _barra_fija(E,.34); zb=2.18
    ro,to=h('calf_l',J['calf_l.head']),h('calf_l',J['foot_l.head']); d=nz(to-ro); c=ro+d*.10; b=[c+A3([q*.066,0,.0]) for q in(1,-1)]; w=[c+A3([q*.05,0,-.062]) for q in(1,-1)]
    liga(E,(.03,0,zb),b[0],w[0],w[1],b[1],(-.03,0,zb)); cil((-.045,0,zb),(.045,0,zb),.027,E['banda'],14); return dict(az=150,el=6)
TODOS={f.__name__:f for f in(remo_banda,jalon_banda,press_pecho_banda,press_hombro_banda,lateral_banda,apertura_atras_banda,curl_banda,triceps_banda,sentadilla_banda,peso_muerto_banda,curl_femoral_banda,dominadas_banda)}
