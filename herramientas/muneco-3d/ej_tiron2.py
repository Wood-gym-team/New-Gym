# Tirón, segunda parte: encogimientos, remo al mentón, pullover, dominadas, jalones y remos. Usa las piezas de ej_tiron.py
from ej_tiron import *
from ej_tiron import PIES_SENT_
from ej_core import de_rodillas, en_cintura
from ej_empuje import ACOSTADO, PIES_BANCO
from ej_empuje2 import smith
RECTO=lambda s:(SG[s],0,0); SUPINO=lambda s:(-SG[s],0,0); NEUTRO=lambda s:(0,-1,0)
TRONCO=W0[:,[i for i,b in enumerate(B) if b.split('_')[0] in('pelvis','spine')]].sum(1)>.6
def recto_a(f,e): f=nz(f); return A3(e,float)-f*(A3(e,float)@f)      # la muñeca derecha: el agarre queda perpendicular al antebrazo
def en_muslo(h,s,t=.26):
    # la palma se apoya en el frente del muslo, un poco más arriba de la rodilla, con los dedos hacia ella
    ro,ca=h('calf_'+s,J[f'calf_{s}.head']),h('thigh_'+s,J[f'thigh_{s}.head']); a=nz(ro-ca); n=nz(recto_a(a,(0,-1,.25))); g=ro+(ca-ro)*t+n*(MUSLO(s,t)+.004); return (g,recto_a(n,(SG[s],0,0)),(SG[s]*1,.4,.1),nz(a+A3([-SG[s]*.35,0,0])))
def MUSLO(s,t):
    # del eje del muslo a la piel de adelante, medido en el modelo de pie
    a,b=J[f'calf_{s}.head'],J[f'thigh_{s}.head']; u=b-a; l=np.linalg.norm(u); q=V0[W0[:,IX['thigh_'+s]]>.5]; p=(q-a)@u/l/l; q=q[(np.abs(p-t)<.06)&(np.abs(q[:,0]-(a+u*t)[0])<.03)]; return float((a+u*t)[1]-q[:,1].min())
def debajo(V,y,x=.12):
    # altura de una barra a lo ancho que toca el tronco por debajo, en esa y
    q=V[TRONCO&(np.abs(V[:,1]-y)<.03)&(np.abs(V[:,0])<x)]; return q[:,2].min()-.0165
fija=lambda m,x:{s:((SG[s]*x,*m[s][0][1:]),*m[s][1:]) for s in 'lr'}      # las manos no resbalan por la barra: el ancho del agarre no cambia
medio=lambda M:(A3(M['l'][0])+A3(M['r'][0]))/2
# ---------- encogimientos: los brazos cuelgan estirados y solo suben los hombros
ENC=(-.08,.42)      # unos 10 cm de recorrido
def _encoge(k,ident,u,eje,rod=8,inc=0,y=.035,x=.14,hombro=0):
    E=equipo(); a,P=de_pie(rod=rod,x=x,inc=inc,y=y); V,h,R,M=posar(lambda h,R:lados(lambda s:brazo(h,s,esp(u,s),esp((u[0]*.6,u[1]-.05,-1),s),eje(s))),P,cuello=(0,2),hombro=hombro,encoge=L(*ENC,k),**a); viste(ident,V); return E,V,h,R,M
def encogimientos_barra(k): E,V,h,R,M=_encoge(k,'encogimientos_barra',(.16,-.37,-1),RECTO); barra(medio(M),(1,0,0),E); return dict(az=146,el=12)
def encogimientos_mancuernas(k): E,V,h,R,M=_encoge(k,'encogimientos_mancuernas',(.22,0,-1),NEUTRO); mancuernas(M,E); return dict(az=146,el=12)
def encogimientos_barra_atras(k): E,V,h,R,M=_encoge(k,'encogimientos_barra_atras',(.18,.34,-1),RECTO,y=.02,hombro=-.05); barra(medio(M),(1,0,0),E); return dict(az=146,el=12)
def encogimientos_smith_atras(k): E,V,h,R,M=_encoge(k,'encogimientos_smith_atras',(.18,.34,-1),RECTO,y=.02,hombro=-.05); c=medio(M); smith(E,c[1],c[2],alto=1.95); return dict(az=146,el=12)
def encogimientos_polea(k):
    E,V,h,R,M=_encoge(k,'encogimientos_polea',(.10,-.37,-1),RECTO,inc=-2); c=medio(M); t=A3([0,-.46,.15]); d=nz(t-c); barra_corta(c,(1,0,0),E,.70); cil(c,c+d*.09,.015,E['acero'],8); cable(c+d*.08,t,E); polea(t,(1,0,0),E); tubo((0,-.46,.09),(0,-.76,.09),E['marco'],.05); pila(E,0,-.76,L(0,.09,k),alto=1.75); tubo((-.30,-.76,.03),(.30,-.76,.03),E['marco'],.06); return dict(az=126,el=12)
def encogimientos_maquina(k):
    # palancas que giran atrás, a la altura de las manos: la manilla casi solo sube
    E,V,h,R,M=_encoge(k,'encogimientos_maquina',(.24,0,-1),NEUTRO)
    for s in 'lr':
        c=A3(M[s][0]); x=SG[s]*.47; o=A3([x,.95,.74]); w=A3([x,*c[1:]]); d=nz(w-o); fin=w+d*.42; tubo(o,fin,E['marco'],.045); manilla(c,(0,1,0),E,l=.07); [cil(c+A3([0,q*.065,0]),(x,c[1]+q*.065,c[2]),.012,E['acero'],8) for q in(1,-1)]
        q=w+d*.34; cil(q,q+A3([SG[s]*.20,0,0]),.018,E['acero'],10); [disco(q+A3([SG[s]*(.06+i*.05),0,0]),(1,0,0),E,.20,.045) for i in range(2)]; tubo((x,.95,.03),o+A3([0,0,.03]),E['marco'],.06); tubo((x,1.10,.03),(x,-.55,.03),E['marco'],.06)
    tubo((-.47,.95,.03),(.47,.95,.03),E['marco'],.06); tubo((-.47,.95,.62),(.47,.95,.62),E['marco'],.05); return dict(az=132,el=16)
def encogimientos_gemelo(k):
    E=equipo(); a,P=de_pie(rod=12,x=.13,g=8,y=.03); yy=-.62
    V,h,R,M=posar(lambda h,R:lados(lambda s:(hombro_de(h,s)+A3([SG[s]*.045,-.26,-.02]),(SG[s],0,0),(SG[s]*.6,-.2,-1))),P,cuello=(0,0),hombro=.04,encoge=L(*ENC,k),**a); viste('encogimientos_gemelo',V)
    for s in 'lr': q=hombro_de(h,s)+A3([-SG[s]*.055,-.02,.105]); caja(q,(.11,.26,.06),E['tapiz'],bis=.02); b=q+A3([0,-.10,.045]); tubo(b,(q[0],yy,1.52),E['marco'],.045); c=A3(M[s][0]); cil(c-A3([SG[s]*.06,0,0]),c+A3([SG[s]*.06,0,0]),.0165,E['goma'],12); cil(c-A3([SG[s]*.055,0,0]),b-A3([0,0,.01]),.012,E['acero'],8)
    tubo((-.20,yy,1.52),(.20,yy,1.52),E['marco'],.06); tubo((0,yy,.03),(0,yy,1.52),E['marco'],.07); tubo((0,yy-.30,.03),(0,-.20,.03),E['marco'],.06); tubo((-.32,-.42,.03),(.32,-.42,.03),E['marco'],.055); pila(E,0,yy-.22,L(0,.12,k)); return dict(az=128,el=9)
def _barra_fija(E,x,zb=2.18,ancho=.74):
    cil((-ancho+.02,0,zb),(ancho-.02,0,zb),.0165,E['acero'],12); [cil((s*x-.06,0,zb),(s*x+.06,0,zb),.0185,E['goma'],12) for s in(1,-1)]
    for s in(1,-1): tubo((s*ancho,0,.03),(s*ancho,0,zb+.04),E['marco'],.06); tubo((s*ancho,-.42,.03),(s*ancho,.42,.03),E['marco'],.06)
def encogimiento_escapular(k):
    # colgado con los codos estirados: el cuerpo sube solo lo que bajan los hombros
    E=equipo(); zb=2.18; cad=A3([0,0,1.2]); M=par(lambda s:((s*.34,0,zb),(s,0,0),(s*.9,.2,-1)))
    for i in range(5): V,h,R,_=posar(M,lambda h,R:lados(lambda s:pie(h,s,(SG[s]*.03,-.06,-1),(0,.55,-1),pf=28)),n=2,cadera=cad,calla=i<4,arriba=UP(L(0,-6,k)),frente=(0,-1,0),curva=(0,-1,-2),cuello=(-2,-4),hombro=L(.20,.0,k),encoge=L(.38,-.22,k)); q=(hombro_de(h,'l')+hombro_de(h,'r'))/2; x=abs(hombro_de(h,'l')[0]); sy=L(.0,.03,k); cad=cad+A3([0,sy-q[1],zb-math.sqrt(alcance(4)**2-(.34-x)**2-sy**2)-q[2]])
    viste('encogimiento_escapular',V); _barra_fija(E,.34); return dict(az=148,el=6)
def encogimiento_inclinado(k):
    E=equipo(); inc=50; cad=A3([0,.16,.70]); P=lados(lambda s:en_punta(SG[s]*.14,.66,s,6,34,polo=(0,-1,-.4)))
    V,h,R,M=posar(lambda h,R:lados(lambda s:brazo(h,s,esp((.08,0,-1),s),esp((.04,-.05,-1),s),(-SG[s]*.35,1,0))),P,cadera=cad,arriba=UP(inc),frente=(0,-1,0),cuello=(-8,-10),hombro=L(.20,-.25,k)); viste('encogimiento_inclinado',V); mancuernas(M,E); _cojin_pecho(E,V,cad,inc); return dict(az=118,el=14)
def _cojin_pecho(E,V,cad,inc,largo=.66):
    u=A3(UP(inc)); n=A3([0,-u[2],u[1]]); q=V[(W0[:,[i for i,b in enumerate(B) if b in('spine_02','spine_03')]].sum(1)>.6)&(np.abs(V[:,0])<.10)]; e=((q-cad)@n).max(); c=cad+u*.25+n*(e+.030); caja(c,(.28,.07,largo),E['tapiz'],ejes=[[1,0,0],n,u],bis=.02)
    m=c+n*.055; p=m+u*.10; f=m-u*.30; tubo(m-u*largo*.48,m+u*largo*.42,E['marco'],.045); tubo(p,(0,p[1]-.02,.03),E['marco']); tubo(f,(0,f[1]+.02,.03),E['marco']); tubo((0,f[1]+.05,.03),(0,p[1]-.10,.03),E['marco']); [tubo((-.24,y,.025),(.24,y,.025),E['marco']) for y in(f[1]+.02,p[1]-.02)]; return m,u,n
# ---------- remo al mentón: los codos mandan y paran a la altura del hombro
def _menton(k,ident,ux=.12,eje=RECTO,fin=(-.52,-.46,-1),pl=22,uy=-.37,x=.30):
    E=equipo(); a,P=de_pie(rod=8,x=.14,y=.035)
    f=lambda m:fija(m,x) if x else m
    V,h,R,M=posar(lambda h,R:f(lados(lambda s:brazo(h,s,va(esp((ux,uy,-1),s),esp(D(87,pl),s),k),esp(L((ux*.4,uy-.06,-1),fin,k),s),eje(s)))),P,cuello=(0,2),hombro=L(.04,0,k),encoge=L(-.06,.22,k),**a); viste(ident,V); return E,V,h,R,M
def remo_menton_barra(k): E,V,h,R,M=_menton(k,'remo_menton_barra'); barra(medio(M),(1,0,0),E); return dict(az=34,el=10)
def remo_menton_mancuernas(k): E,V,h,R,M=_menton(k,'remo_menton_mancuernas',ux=.20,uy=-.46,fin=(-.40,-.42,-1),x=None); mancuernas(M,E); return dict(az=34,el=10)
def remo_menton_smith(k): E,V,h,R,M=_menton(k,'remo_menton_smith'); c=medio(M); smith(E,c[1],c[2],alto=1.95); return dict(az=40,el=10)
def remo_menton_polea(k):
    E,V,h,R,M=_menton(k,'remo_menton_polea'); c=medio(M); t=A3([0,-.42,.15]); d=nz(t-c); barra_corta(c,(1,0,0),E,.80); cil(c,c+d*.09,.015,E['acero'],8); cable(c+d*.08,t,E); polea(t,(1,0,0),E); tubo((0,-.42,.09),(0,-.76,.09),E['marco'],.05); pila(E,0,-.76,L(0,.42,k),alto=1.75); tubo((-.30,-.76,.03),(.30,-.76,.03),E['marco'],.06); return dict(az=52,el=12)
# ---------- pullover
def pullover_barra(k):
    E=equipo(); z=.45; el=L(66,140,k); e=math.radians(el)
    def m(h,R):
        def f(s): u=tron(R,(.02,-math.sin(e),-math.cos(e)),s); fo=dobla(u,42,tron(R,(-.05,-math.cos(e),math.sin(e)),s)); return brazo(h,s,u,fo,(SG[s],0,0))
        return lados(f)
    V,h,R,M=posar(m,PIES_BANCO,cadera=(0,0,z+.14),hombro=.06,encoge=L(0,.10,k),**ACOSTADO); viste('pullover_barra',V); c=medio(M); cil(c-A3([.34,0,0]),c+A3([.34,0,0]),.0135,E['acero'],10)
    for s in(1,-1): cil(c+A3([s*.34,0,0]),c+A3([s*.52,0,0]),.018,E['acero'],12); [disco(c+A3([s*(.385+i*.045),0,0]),(1,0,0),E,.115,.038) for i in range(2)]
    banco(E,z,y1=.86); return dict(az=112,el=18)
def pullover_doblado(k):
    # acostado a lo ancho del banco: se apoya la parte alta de la espalda y la cadera queda un poco más abajo
    E=equipo(); zb=.42; an=math.radians(6); up=A3([0,math.cos(an),math.sin(an)]); fr=A3([0,-math.sin(an),math.cos(an)]); cad=A3([0,.36,zb-.005])+fr*.13+up*.07-up*.43; el=L(76,132,k); e=math.radians(el); P=lados(lambda s:((SG[s]*.17,-.41,TOB),abierto(SG[s],14),(SG[s]*.32,-.3,1)))
    def m(h,R):
        def f(s): u=tron(R,(.02,-math.sin(e),-math.cos(e)),s); fo=dobla(u,40,tron(R,(-.55,-math.cos(e),math.sin(e)),s)); a,b,c=(J[f'{x}_{s}.head'] for x in('upperarm','lowerarm','hand')); w=hombro_de(h,s)+nz(u)*np.linalg.norm(b-a)+nz(fo)*np.linalg.norm(c-b); return w,nz(u)-nz(fo),nz(fo)
        r={s:f(s) for s in 'lr'}; wy=(r['l'][0]+r['r'][0])/2; n=nz(A3([0,*(r['l'][2]+r['r'][2])[1:]])); q=A3([0,n[2],-n[1]]); g=wy+n*.045+q*.035; return {s:(g+A3([SG[s]*.045,0,0]),A3([SG[s]*.75,0,0])+q*.66,r[s][1],A3([-SG[s]*.66,0,0])+q*.75) for s in 'lr'}
    V,h,R,M=posar(m,P,cadera=cad,arriba=up,frente=fr,curva=(0,-2,-2),cuello=(4,6),hombro=.10,encoge=L(0,.10,k),abiertas=True); viste('pullover_doblado',V); c=medio(M); fo=nz(c-(h('lowerarm_l',J['lowerarm_l.head'])+h('lowerarm_r',J['lowerarm_r.head']))/2); mancuerna(c-fo*.060,fo,E,r=.075,g=.085)
    caja((0,.50,zb-.045),(1.05,.30,.09),E['tapiz'],bis=.02); [tubo((s*.42,.50,.03),(s*.42,.50,zb-.09),E['marco']) for s in(1,-1)]; [tubo((s*.42,.36,.025),(s*.42,.68,.025),E['marco']) for s in(1,-1)]; return dict(az=70,el=14)
# ---------- dominadas
def _dominada(k,ident,x,eje,polo,sube=.165,atras=.15,inc=-14,zb=2.18,pies=None,hom=(.35,.0)):
    E=equipo(); cad=A3([0,0,1.3]); inc=L(0,inc,k); a=dict(arriba=UP(inc),frente=(0,-1,0),curva=(0,-2,-3),cuello=(-2,L(-4,-2,k)),hombro=L(*hom,k),encoge=L(.16,-.06,k)); M=lados(lambda s:((SG[s]*x,0,zb),eje(s),esp(L((.9,.2,-1),polo,k),s))); lar=lambda h:math.sqrt(alcance(4)**2-(x-abs(hombro_de(h,'l')[0]))**2)
    sz=None
    for i in range(5):
        V,h,R,_=posar(M,pies or (lambda h,R:lados(lambda s:pie(h,s,(SG[s]*.03,-.06,-1),(0,L(.55,.75,k),-1),pf=28))),n=2,calla=i<4,cadera=cad,**a); q=(hombro_de(h,'l')+hombro_de(h,'r'))/2; sz=zb-L(lar(h),sube,k); cad=cad+A3([0,L(.005,atras,k)-q[1],sz-q[2]])
    viste(ident,V); return E,V,h,R,_
def dominadas_supinas(k): E,V,h,R,M=_dominada(k,'dominadas_supinas',.215,SUPINO,(.25,-1,-.55),sube=.150,atras=.175); _barra_fija(E,.215); return dict(az=148,el=6)
def dominadas_neutras(k):
    E,V,h,R,M=_dominada(k,'dominadas_neutras',.24,NEUTRO,(.55,-.75,-.8),sube=.150,atras=.10,inc=-12); zb=2.18
    for s in(1,-1): cil((s*.24,-.13,zb),(s*.24,.13,zb),.0185,E['goma'],12); [cil((s*.24,q*.13,zb),(s*.24,q*.13,zb+.10),.0165,E['acero'],10) for q in(1,-1)]; tubo((s*.74,0,.03),(s*.74,0,2.34),E['marco'],.06); tubo((s*.74,-.42,.03),(s*.74,.42,.03),E['marco'],.06)
    [cil((-.72,q*.13,zb+.10),(.72,q*.13,zb+.10),.0165,E['acero'],12) for q in(1,-1)]; [tubo((s*.74,-.16,zb+.10),(s*.74,.16,zb+.10),E['marco'],.05) for s in(1,-1)]; return dict(az=148,el=6)
def dominadas_lastre(k):
    E,V,h,R,M=_dominada(k,'dominadas_lastre',.34,RECTO,(.9,.1,-1)); _barra_fija(E,.34); c=h('pelvis',A3([0,-.02,.96])); d=A3([0,c[1]-.19,c[2]-.42]); q=V[TRONCO&(np.abs(V[:,2]-c[2]-.02)<.03)]; y0=q[:,1].min()-.012; X=np.abs(q[:,0]).max()+.006
    n=20; p=[A3([X*math.sin(t),(y0+q[:,1].max()+.012)/2-((q[:,1].max()-y0)/2+.006)*math.cos(t),c[2]+.02]) for t in np.linspace(0,2*math.pi,n+1)]; [tubo(p[i],p[i+1],E['goma'],.030) for i in range(n)]
    for s in(1,-1): cil((s*.09,y0+.004,c[2]+.02),d+A3([0,0,.05]),.0055,E['acero'],6)
    disco(d,(0,1,0),E,.17,.05); return dict(az=38,el=6)
def dominadas_asistidas(k):
    # máquina asistida: las rodillas van en un cojín que empuja hacia arriba
    E,V,h,R,M=_dominada(k,'dominadas_asistidas',.34,RECTO,(.9,.1,-1)) if 0 else _asistida(k); return dict(az=148,el=8)
def _asistida(k):
    E=equipo(); zb=2.18; cad=A3([0,0,1.3]); M=par(lambda s:((s*.34,0,zb),(s,0,0),(s*.9,L(.2,.1,k),-1)))
    for i in range(5):
        V,h,R,_=posar(M,lambda h,R:lados(lambda s:pie(h,s,(SG[s]*.02,-.10,-1),(0,1,-.10),pf=32)),n=2,calla=i<4,cadera=cad,arriba=UP(L(0,-12,k)),frente=(0,-1,0),curva=(0,-2,-3),cuello=(-2,L(-4,-2,k)),hombro=L(.35,0,k),encoge=L(.16,-.06,k)); q=(hombro_de(h,'l')+hombro_de(h,'r'))/2; cad=cad+A3([0,L(.005,.15,k)-q[1],zb-L(math.sqrt(alcance(4)**2-(.34-abs(hombro_de(h,'l')[0]))**2),.165,k)-q[2]])
    viste('dominadas_asistidas',V); ro=h('calf_l',J['calf_l.head']); q=ro[2]-.075; caja((0,ro[1]+.12,q),(.40,.40,.06),E['tapiz'],bis=.02); tubo((0,ro[1]+.05,q-.05),(0,-.72,q-.05),E['marco'],.05); pila(E,0,-.84,L(.45,0,k),alto=1.75); _barra_fija(E,.34); tubo((-.74,-.42,.03),(.74,-.42,.03),E['marco'],.06); tubo((0,-.42,.03),(0,-.84,.03),E['marco'],.06); tubo((-.74,0,zb+.04),(-.10,-.84,1.77),E['marco'],.045); tubo((.74,0,zb+.04),(.10,-.84,1.77),E['marco'],.045); return E,V,h,R,M
# ---------- jalones
def _jalon(k,ident,x,eje,polo0,polo1,g1=(-.085,1.115),inc=(-4,-12),ancho=.30):
    E=equipo(); g=L((-.075,1.71),g1,k); f=lambda g:lados(lambda s:((SG[s]*x,*g),eje(s),esp(L(polo0,polo1,k),s))); a=dict(cadera=(0,0,.625),arriba=UP(L(*inc,k)),frente=(0,-1,0),curva=(0,-2,-4),cuello=(-2,-4),hombro=L(.42,0,k),encoge=L(.16,-.06,k))
    V,h,R,M=posar(f(g),PIES_JALON,n=0,calla=True,**a); top=hombro_de(h,'l'); z1=top[2]+math.sqrt(alcance(5)**2-(x-top[0])**2-(-.075-top[1])**2); g=L((-.075,z1),g1,k); V,h,R,M=posar(f(g),PIES_JALON,n=0,**a); viste(ident,V)
    c=A3([0,*g]); cil(c-A3([ancho,0,0]),c+A3([ancho,0,0]),.014,E['acero'],10); [cil(c+A3([s*(x-.065),0,0]),c+A3([s*(x+.065),0,0]),.0185,E['goma'],10) for s in(1,-1)]; cil(c,c+A3([0,0,.07]),.02,E['acero'],8); maquina_jalon(E,c+A3([0,0,.05]),k); return dict(az=142,el=9)
def jalon_cerrado(k): return _jalon(k,'jalon_cerrado',.235,RECTO,(.7,-.5,-1),(.45,-.55,-1))
def jalon_supino(k): return _jalon(k,'jalon_supino',.215,SUPINO,(.5,-.8,-1),(.25,-.35,-1))
def jalon_un_brazo(k):
    E=equipo(); inc=L(-3,-8,k)
    def m(h,R): return dict(l=brazo(h,'l',tron(R,va(D(160,74),D(30,-8),k)),va((-.16,-.08,1),(-.34,-.52,.85),k),(L(0,.3,k),-1,L(0,-.35,k))),r=((-.15,-.25,.862),(-1,.15,0),(-.9,.7,-.1),(0,-1,0)))
    V,h,R,M=posar(m,PIES_JALON,cadera=(0,0,.625),arriba=UP(inc),frente=(0,-1,0),curva=(0,-2,-4),cuello=(-2,-4),hombro=dict(l=L(.30,0,k),r=.03),encoge=dict(l=L(.24,-.06,k),r=0),abiertas='r'); viste('jalon_un_brazo',V); c,e=A3(M['l'][0]),M['l'][1]; top=A3([.10,-.22,2.12]); b=manilla(c,e,E,top); maquina_jalon(E,b,k,(.10,-.22,2.12)); return dict(az=128,el=9)
def _arrodillado(k,ident,manos,uno=False,alto=2.0,y=-1.02):
    E=equipo(); cad,P=de_rodillas(4); inc=L(4,-8,k); t=A3([.0 if not uno else .10,y,alto])
    V,h,R,M=posar(manos,P,cadera=cad,arriba=UP(inc),frente=(0,-1,0),cuello=(-4,-4),hombro=dict(l=L(.20,-.02,k),r=0 if uno else L(.20,-.02,k)),encoge=dict(l=L(.18,-.06,k),r=0 if uno else L(.18,-.06,k)),abiertas='r' if uno else False); viste(ident,V)
    polea(t,(1,0,0),E); tubo((t[0],y,alto+.08),(t[0],y-.42,alto+.08),E['marco'],.06); pila(E,t[0],y-.42,L(0,.40,k),alto=alto+.06); tubo((-.30,y-.42,.03),(.30+t[0],y-.42,.03),E['marco'],.06); caja((0,.10,.012),(.62,.80,.024),E['goma'],bis=.008); return E,V,h,R,M,t
def jalon_arrodillado(k):
    def m(h,R): return fija(lados(lambda s:brazo(h,s,va(esp((.10,-1,.72),s),tron(R,D(38,-30),s),k),va(esp((-.02,-1,.74),s),esp((-.10,-.80,.62),s),k),(SG[s],0,0))),.31)
    E,V,h,R,M,t=_arrodillado(k,'jalon_arrodillado',m); c=medio(M); d=nz(t-c); barra_corta(c,(1,0,0),E,abs(M['l'][0][0])*2+.16); cil(c,c+d*.09,.015,E['acero'],8); cable(c+d*.08,t,E); return dict(az=118,el=10)
def jalon_arrodillado_un_brazo(k):
    def m(h,R): return dict(l=brazo(h,'l',va((.04,-1,.80),tron(R,D(24,-46)),k),va((-.06,-1,.80),(-.14,-.80,.66),k),(L(0,.2,k),-.55,-1)),r=en_cintura(h,'r'))
    E,V,h,R,M,t=_arrodillado(k,'jalon_arrodillado_un_brazo',m,uno=True); b=manilla(M['l'][0],M['l'][1],E,t); cable(b,t,E); return dict(az=70,el=10)
def remo_alto_maquina(k):
    # las palancas cuelgan de un eje arriba y atrás de la cabeza: las manos bajan en arco hasta el costado del pecho
    E=equipo(); inc=L(2,-6,k)
    def m(h,R): return en_arco(lados(lambda s:brazo(h,s,va(esp((.14,-1,.62),s),tron(R,D(40,-34),s),k),va(esp((.02,-1,.66),s),esp((.02,-.86,.55),s),k),va(esp((1,0,-.3),s),esp((.5,.45,-.75),s),k))),arco(PIV_ALTO,(-.519,1.428),(-.134,.969),k))
    V,h,R,M=posar(m,PIES_JALON,cadera=(0,0,.625),arriba=UP(inc),frente=(0,-1,0),curva=(0,-2,-3),cuello=(-2,-4),hombro=L(.20,-.02,k),encoge=L(.14,-.05,k)); viste('remo_alto_maquina',V)
    asiento(E,.497,.04); cil((-.29,-.25,.785),(.29,-.25,.785),.055,E['tapiz'],14); tubo((0,-.62,.79),(0,-.25,.785),E['marco'],.045); tubo((0,-.62,.03),(0,-.62,1.98),E['marco'],.07); tubo((-.32,-.62,.03),(.32,-.62,.03),E['marco'],.06); tubo((0,-.95,.03),(0,.16,.03),E['marco'],.06); tubo((-.48,*PIV_ALTO),(.48,*PIV_ALTO),E['marco'],.06); tubo((0,-.62,1.96),(0,*PIV_ALTO),E['marco'],.06)
    for s in 'lr': c=A3(M[s][0]); manilla(c,M[s][1],E); x=SG[s]*.44; e=A3([x,*c[1:]]); cil(c,e,.014,E['acero'],10); o=A3([x,*PIV_ALTO]); tubo(e,o,E['marco'],.045); d=nz(e-o); q=e-d*.24; cil(q,q+A3([SG[s]*.20,0,0]),.018,E['acero'],10); [disco(q+A3([SG[s]*(.06+i*.05),0,0]),(1,0,0),E,.17,.045) for i in range(2)]
    return dict(az=128,el=12)
PIV_ALTO=(.44,1.84)
# ---------- remos inclinados
def _inclinado(k,ident,inc,u0,u1,f0,f1,eje,rod=28,x=.15,ag=None):
    a=dict(cadera=(0,.245,cadera_z(rod,.215,x-.105)),arriba=UP(inc),frente=(0,-1,0),cuello=(-10,-14)); P=lados(lambda s:plano(SG[s]*x,.03,s,10))
    f=lambda m:fija(m,ag) if ag else m
    V,h,R,M=posar(lambda h,R:f(lados(lambda s:brazo(h,s,va(esp(u0,s),tron(R,D(*u1),s),k),esp(L(f0,f1,k),s),eje(s)))),P,hombro=L(.10,0,k),encoge=L(0,-.02,k),**a); viste(ident,V); return equipo(),V,h,R,M
def remo_barra_supino(k): E,V,h,R,M=_inclinado(k,'remo_barra_supino',50,(.02,-.02,-1),(44,-74),(.02,.02,-1),(.0,-.04,-1),SUPINO,ag=.235); barra(medio(M),(1,0,0),E); return dict(az=118,el=12)
def remo_mancuernas_dos(k): E,V,h,R,M=_inclinado(k,'remo_mancuernas_dos',52,(.10,-.02,-1),(46,-44),(.04,.02,-1),(-.02,-.06,-1),lambda s:(SG[s]*.8,.6,0)); mancuernas(M,E); return dict(az=118,el=12)
def remo_mancuerna_neutro(k): E,V,h,R,M=_inclinado(k,'remo_mancuerna_neutro',52,(.17,-.06,-1),(42,-62),(.10,-.03,-1),(.0,-.10,-1),lambda s:(0,1,0)); mancuernas(M,E); return dict(az=112,el=12)
def remo_smith(k):
    # la barra solo sube y baja: queda bajo la parte baja del pecho
    E=equipo(); inc=50; a=dict(cadera=(0,.245,cadera_z(28,.215,.045)),arriba=UP(inc),frente=(0,-1,0),cuello=(-10,-14)); P=lados(lambda s:plano(SG[s]*.15,.03,s,10)); x=.33; f=lambda g:par(lambda s:((s*x,*g),(s,0,0),L((s*.6,.3,1),(s*.8,.35,1),k)))
    V,h,R,M=posar(f((-.2,.9)),P,n=0,calla=True,hombro=L(.10,0,k),**a); q=hombro_de(h,'l'); y=q[1]+.085; g=(y,L(q[2]-math.sqrt(alcance(5)**2-(x-q[0])**2-.085**2),debajo(V,y)-.004,k)); V,h,R,M=posar(f(g),P,n=0,hombro=L(.10,0,k),**a); viste('remo_smith',V); smith(E,*g,alto=1.75,lado=-1); return dict(az=118,el=12)
def remo_landmine(k):
    # la barra gira en su base del suelo, detrás; se tira con un brazo y el otro se apoya en el muslo
    E=equipo(); inc=54; a=dict(cadera=(0,.225,cadera_z(32,.195,.065)),arriba=UP(inc),frente=(0,-1,0),cuello=(-10,-14)); P=lados(lambda s:plano(SG[s]*.17,.03,s,10)); o=A3([.31,1.25,.09]); L_=1.55
    def en(z): return o+nz(A3([0,-math.sqrt(L_**2-(z-.09)**2),z-.09]))*L_
    def m(h,R):
        q=hombro_de(h,'l'); z0=q[2]-alcance(6)+.01; g=en(L(z0,z0+.29,k)); return dict(l=(g,(0,1,.15),(.45,1,.6)),r=en_muslo(h,'r'))
    V,h,R,M=posar(m,P,hombro=dict(l=L(.12,-.02,k),r=.05),**a,abiertas='r'); viste('remo_landmine',V); g=A3(M['l'][0]); d=nz(g-o); cil(o,g+d*.12,.0135,E['acero'],10); cil(g-d*.08,g+d*.44,.0245,E['acero'],12); [disco(g+d*(.24+i*.05),d,E,.20,.045) for i in range(2)]; caja((o[0],o[1]+.03,.045),(.30,.30,.09),E['marco']); cil(o-d*.03,o+d*.10,.03,E['hierro'],12); return dict(az=62,el=14)
def remo_t_barra(k):
    # barra trabada en una esquina y manilla en V bajo la barra
    E=equipo(); inc=50; a=dict(cadera=(0,.225,cadera_z(30,.195,.12)),arriba=UP(inc),frente=(0,-1,0),cuello=(-10,-14)); P=lados(lambda s:plano(SG[s]*.235,.03,s,14)); an=math.radians(L(23.2,30.2,k)); o=A3([0,1.32,.06]); d=A3([0,-math.cos(an),math.sin(an)]); c0=o+d*1.56; n=A3([0,math.sin(an),math.cos(an)])
    m=par(lambda s:(c0-n*.075+A3([s*.075,0,0]),(0,1,.10),(s*.35,1,.5))); V,h,R,M=posar(m,P,hombro=L(.10,0,k),**a); viste('remo_t_barra',V); cil(o,c0+d*.12,.0135,E['acero'],10); cil(c0+d*.12,c0+d*.56,.0245,E['acero'],12); [disco(c0+d*(.30+i*.05),d,E,.17,.045) for i in range(2)]
    for s in 'lr': g=A3(M[s][0]); manilla(g,M[s][1],E,l=.06); [cil(g+nz(M[s][1])*q*.058,c0-d*q*.02,.010,E['acero'],8) for q in(1,-1)]
    q=.70*.45; w=1.42; caja((-q,w,.28),(.92,.05,.56),E['marco'],ejes=[[.7071,.7071,0],[-.7071,.7071,0],[0,0,1]]); caja((q,w,.28),(.92,.05,.56),E['marco'],ejes=[[.7071,-.7071,0],[.7071,.7071,0],[0,0,1]]); return dict(az=58,el=16)
def remo_t_pecho_apoyado(k):
    E=equipo(); inc=48; cad=A3([0,.16,.78]); q=math.radians(32); au=A3([0,-math.sin(q),math.cos(q)]); df=A3([0,-math.cos(q),-math.sin(q)]); T=A3([0,.735,.235]); P=lados(lambda s:(T+A3([SG[s]*.15,0,0]),df,(0,-1,-.3),au))
    def m(h,R): return en_arco(fija(lados(lambda s:brazo(h,s,va(esp((.14,-.03,-1),s),tron(R,D(42,-46),s),k),esp((L(.02,-.10,k),L(.0,-.03,k),-1),s),(SG[s],0,0))),.32),arco((.60,.06),(-.154,.524),(.077,.773),k))
    V,h,R,M=posar(m,P,cadera=cad,arriba=UP(inc),frente=(0,-1,0),cuello=(-8,-10),hombro=L(.10,-.02,k)); viste('remo_t_pecho_apoyado',V); mc,u,n=_cojin_pecho(E,V,cad,inc,.60); w=T-au*(TOB+.012)+df*.06; caja(w,(.62,.36,.024),E['hierro'],ejes=[[1,0,0],df,au],bis=.008); [tubo((s*.28,w[1]+.06,.03),(s*.28,w[1]+.06,w[2]+.01),E['marco'],.05) for s in(1,-1)]; tubo((0,f_(mc,u)[1],.03),(0,.98,.03),E['marco'],.05)
    X=.44; c=medio(M); [cil(A3(M[s][0]),A3([SG[s]*X,*c[1:]]),.0165,E['acero'],12) for s in 'lr']; [cil(A3(M[s][0])-A3([.06,0,0]),A3(M[s][0])+A3([.06,0,0]),.0185,E['goma'],12) for s in 'lr']; o=A3([0,.60,.06])
    for s in(1,-1): p=A3([s*X,*o[1:]]); w=A3([s*X,*c[1:]]); d=nz(w-p); tubo(p,w+d*.20,E['marco'],.045); q=w+d*.14; cil(q,q+A3([s*.20,0,0]),.018,E['acero'],10); [disco(q+A3([s*(.06+i*.05),0,0]),(1,0,0),E,.17,.045) for i in range(2)]; cil(p-A3([s*.03,0,0]),p+A3([s*.03,0,0]),.035,E['acero'],14)
    tubo((-X,.60,.03),(X,.60,.03),E['marco'],.05); return dict(az=118,el=16)
f_=lambda m,u:m-u*.30
def remo_banco_barra(k):
    # boca abajo en un banco alto: la barra sube hasta el banco
    E=equipo(); z=.92; cad=A3([0,.10,z+.122]); up=A3([0,-1,.03]); fr=A3([0,-.03,-1])
    pies=lambda h,R:lados(lambda s:pie(h,s,(SG[s]*.03,1,-.02),(0,1,.02),(0,0,-1),pf=50))
    def m(h,R):
        q=hombro_de(h,'l'); x=.33; y=q[1]+.06; return lados(lambda s:((SG[s]*x,y,L(q[2]-math.sqrt(alcance(5)**2-(x-q[0])**2-.06**2),z-.145,k)),(SG[s],0,0),(SG[s]*.9,.35,1)))
    V,h,R,M=posar(m,pies,cadera=cad,arriba=up,frente=fr,curva=(0,-2,-2),cuello=(-6,-10),hombro=L(.10,0,k)); viste('remo_banco_barra',V); barra(medio(M),(1,0,0),E,discos=((.20,.045),)); caja((0,.20,z-.035),(.30,1.62,.07),E['tapiz'],bis=.02); tubo((0,-.42,z-.085),(0,.92,z-.085),E['marco'],.045); [(tubo((0,y,.05),(0,y,z-.10),E['marco'],.06),tubo((-.30,y,.025),(.30,y,.025),E['marco'],.06)) for y in(-.02,.88)]; tubo((0,-.02,.03),(0,.88,.03),E['marco'],.05); return dict(az=128,el=12)
# ---------- remos en polea sentado
def remo_polea_un_brazo(k):
    E=equipo(); inc=L(5,-2,k); z=.40; t=A3([.12,-1.42,.62]); g=L(-10,8,k)
    def m(h,R): return dict(l=brazo(h,'l',va((-.02,-1,-.40),tron(R,D(28,-66)),k),va((-.08,-1,-.26),(-.18,-1,-.02),k),(0,L(-.25,0,k),-1)),r=(lambda ro,ca:(ro+(ca-ro)*.30+A3([-.01,-.02,.082]),(-1,.2,0),(-1,.5,.1),(0,-1,-.05)))(h('calf_r',J['calf_r.head']),h('thigh_r',J['thigh_r.head'])))
    V,h,R,M=posar(m,lambda h,R:lados(lambda s:pie(h,s,(SG[s]*.04,-1,.12),(0,-1,-.36),pf=6)),cadera=(0,0,z+.128),arriba=UP(inc),frente=(0,-1,0),curva=((0,0,g*.3),(0,0,g*.35),(0,0,g*.35)),cuello=((-1,0,-g*.4),(-1,0,-g*.4)),hombro=dict(l=L(.20,-.04,k),r=.04),abiertas='r'); viste('remo_polea_un_brazo',V); b=manilla(M['l'][0],M['l'][1],E,t); cable(b,t,E); _torre_remo(E,h,R,t,z,k); return dict(az=70,el=14)
def _torre_remo(E,h,R,t,z,k):
    polea(t,(1,0,0),E); to=h('calf_l',J['foot_l.head']); u=R['foot_l']; n=nz(u@A3([0,0,1.])); y=to-n*.128
    for s in(1,-1): ti=nz(u@A3([0,-1.,0])); caja((s*to[0],*(y+ti*.05)[1:]),(.13,.30,.03),E['goma'],ejes=[[1,0,0],ti,n]); tubo((s*to[0],*(y+ti*.05-n*.02)[1:]),(s*.05,-1.30,.10),E['marco'],.04)
    caja((0,.03,z-.035),(.32,.62,.07),E['tapiz'],bis=.02); tubo((0,.22,.03),(0,.22,z-.07),E['marco'],.06); tubo((-.22,.22,.025),(.22,.22,.025),E['marco']); tubo((0,.22,z-.10),(0,-.20,z-.10),E['marco']); tubo((0,-.20,z-.10),(0,-1.30,.06),E['marco'],.06); tubo((t[0],-1.42,.62),(t[0],-1.60,.62),E['marco'],.04); pila(E,0,-1.60,L(0,.30,k))
def remo_polea_cuerda_alto(k):
    E=equipo(); z=.45; inc=L(6,-3,k); t=A3([0,-1.30,.24])
    def m(h,R): return lados(lambda s:brazo(h,s,va(esp((-.10,-1,-.62),s),tron(R,D(30,-66),s),k),va(esp((-.15,-1,-.60),s),esp((-.30,-1,-.22),s),k),(0,L(-.45,-.15,k),-1)))
    V,h,R,M=posar(m,PIES_SENT_,cadera=(0,0,z+.128),arriba=UP(inc),frente=(0,-1,0),cuello=(-2,-2),hombro=L(.12,-.02,k)); viste('remo_polea_cuerda_alto',V); c=medio(M); p=c+nz(t-c)*.13; [manilla(M[s][0],M[s][1],E,l=.055) for s in 'lr']; [cil(A3(M[s][0])+nz(M[s][1])*q*.055,p,.009,E['acero'],8) for s in 'lr' for q in(1,-1)]
    cable(p,t,E); polea(t,(1,0,0),E); tubo((0,-1.30,.16),(0,-1.58,.16),E['marco'],.05); pila(E,0,-1.58,L(0,.30,k),alto=1.85); tubo((-.30,-1.58,.03),(.30,-1.58,.03),E['marco'],.06); caja((0,.10,z-.035),(1.05,.34,.07),E['tapiz'],bis=.02); [(tubo((s*.40,.10,.03),(s*.40,.10,z-.07),E['marco']),tubo((s*.40,-.06,.025),(s*.40,.26,.025),E['marco'])) for s in(1,-1)]; return dict(az=112,el=14)
# ---------- remo con el propio cuerpo: recto de cabeza a talones, gira en los talones
def _colgado(k,ident,x,yb,zb,eje,polo,hasta,co=5,abre=0,sube=0):
    # el cuerpo se inclina lo justo para que los brazos queden estirados (k=0) o para llegar a `hasta` grados (k=1)
    X=L(x,x+abre,k); lar=math.sqrt(pierna(3)**2-.0009); 
    def cuerpo(an):
        a=math.radians(an); ta=A3([0,0,sube+TOB*math.sin(a)+.055*math.cos(a)]); up=A3([0,math.cos(a),math.sin(a)]); fr=A3([0,-math.sin(a),math.cos(a)]); P=lados(lambda s:(ta+A3([SG[s]*.10,0,0]),nz(up*-.06+fr*1.0+A3([SG[s]*.14,0,0])),tuple(fr+A3([SG[s]*.1,0,0])),nz(up+fr*.06))); return posar(lados(lambda s:((SG[s]*X,yb,zb),eje(s),esp(polo,s))),P,n=0,calla=True,cadera=ta+up*lar,arriba=up,frente=fr,curva=(0,0,0),cuello=(2,2),hombro=L(.22,-.04,k),encoge=L(.04,-.04,k))
    lo,hi=(8.,60.) if not sube else (-20.,40.)
    for _ in range(9):
        mi=(lo+hi)/2; V,h,R,M=cuerpo(mi); lo,hi=(mi,hi) if np.linalg.norm(A3([X,yb,zb])-hombro_de(h,'l'))>alcance(co) else (lo,mi)
    V,h,R,M=cuerpo(L(hi,hasta,k)); viste(ident,V); return equipo(),V,h,R,M
def remo_invertido(k):
    E,V,h,R,M=_colgado(k,'remo_invertido',.39,.91,1.0,RECTO,(.9,.2,-.8),39.5); z=1.0; y=.91; cil((-.60,y,z),(.60,y,z),.0165,E['acero'],12)
    for s in(1,-1): tubo((s*.62,y,.03),(s*.62,y,1.75),E['marco'],.06); caja((s*.58,y,z),(.05,.08,.10),E['hierro']); tubo((s*.62,y-.40,.03),(s*.62,y+.45,.03),E['marco'],.06)
    tubo((-.62,y,1.73),(.62,y,1.73),E['marco'],.06); return dict(az=58,el=12)
def remo_trx(k):
    y=.52; z=1.10; ya=.15; E,V,h,R,M=_colgado(k,'remo_trx',.16,y,z,lambda s:(0,-.55,-.83),(.45,.3,-1),56,abre=.07); t=A3([0,ya,2.42]); cil(t-A3([.55,0,0]),t+A3([.55,0,0]),.0165,E['acero'],12); [ (tubo((s*.57,ya,.03),(s*.57,ya,2.46),E['marco'],.06),tubo((s*.57,ya-.42,.03),(s*.57,ya+.42,.03),E['marco'],.06)) for s in(1,-1)]; n=t+nz(A3([0,y,z])-t)*.55; tubo(t,n,E['goma'],.022)
    for s in 'lr': c=A3(M[s][0]); manilla(c,M[s][1],E,l=.06); p=c+nz(n-c)*.16; [cil(c+nz(M[s][1])*q*.06,p,.006,E['goma'],6) for q in(1,-1)]; tubo(p,n,E['goma'],.016)
    return dict(az=122,el=14)
TODOS={f.__name__:f for f in(encogimientos_barra,encogimientos_mancuernas,encogimientos_polea,encogimientos_maquina,encogimientos_smith_atras,encogimientos_barra_atras,encogimientos_gemelo,encogimiento_escapular,encogimiento_inclinado,remo_menton_barra,remo_menton_mancuernas,remo_menton_polea,remo_menton_smith,pullover_doblado,pullover_barra,dominadas_supinas,dominadas_asistidas,dominadas_lastre,dominadas_neutras,jalon_cerrado,jalon_supino,jalon_un_brazo,jalon_arrodillado,jalon_arrodillado_un_brazo,remo_alto_maquina,remo_mancuernas_dos,remo_mancuerna_neutro,remo_barra_supino,remo_smith,remo_landmine,remo_t_barra,remo_t_pecho_apoyado,remo_banco_barra,remo_polea_un_brazo,remo_polea_cuerda_alto,remo_invertido,remo_trx)}
