# Bíceps y antebrazo
from ej_triceps import *
from ej_tiron2 import _cojin_pecho
from ej_core import de_rodillas
SUP,NEU_,PRO=0,90,180      # agarre en grados: palmas arriba, mirándose, abajo
def _agarre(s,f,g): f=nz(f); n=nz(A3([0,-f[2],f[1]])); g=rad(g); return A3([-SG[s]*math.cos(g),0,0])+n*math.sin(g)*(1 if n[1]>=0 or f[2]>0 else 1)
def _ante(h,s,u,co,g,hacia=(0,-1,0)):
    # brazo hacia u, antebrazo doblado co grados y la palma girada g grados
    u=nz(esp(u,s)); fo=dobla(u,co,esp(hacia,s)); q=nz(np.cross(np.cross(u,esp(hacia,s)),fo)) if co>1 else esp((0,-1,0),s); q=nz(recto_a(fo,(0,-1,0) if abs(fo[1])<.7 else (0,0,1))); q=q if q@(dobla(u,co+5,esp(hacia,s))-fo)>0 else -q
    lat=nz(np.cross(q,fo)); lat=lat if lat[0]*SG[s]>0 else -lat; g_=rad(g); return brazo(h,s,u,fo,-lat*math.cos(g_)-q*math.sin(g_))
def _bic(k,ident,g=(SUP,SUP),ab=0,codo=(8,130),uy=(.20,.15),ag=None,postura=None,uno=False,otro=None,hacia=(0,-1,0),**kw):
    # curl: el brazo queda quieto. g = giro de la palma al inicio y al final; otro(k) = curl del otro brazo en los alternos
    a,P=postura or de_pie(rod=8,x=.14,inc=0,y=.035); f=(lambda m:fija(m,ag)) if ag else (lambda m:m)
    def b(h,s,k): return _ante(h,s,(ab,-L(*uy,k),-1),L(*codo,k),L(*g,min(1,k*1.6)),hacia)
    def m(h,R): return dict(l=b(h,'l',k),r=en_cintura(h,'r')) if uno else dict(l=b(h,'l',k),r=b(h,'r',otro(k))) if otro else f(lados(lambda s:b(h,s,k)))
    a={**dict(cuello=(0,2),hombro=.02),**a,**kw}; V,h,R,M=posar(m,P,abiertas='r' if uno else False,**a); viste(ident,V); return equipo(),V,h,R,M
CAM=dict(az=38,el=10); CHICOS=((.15,.04),)
def curl_barra(k): E,V,h,R,M=_bic(k,'curl_barra',ag=.215); barra(medio(M),(1,0,0),E,discos=CHICOS); return CAM.copy()
def curl_barra_ancho(k): E,V,h,R,M=_bic(k,'curl_barra_ancho',ab=.22,ag=.33); barra(medio(M),(1,0,0),E,discos=CHICOS); return CAM.copy()
def curl_barra_z_cerrado(k): E,V,h,R,M=_bic(k,'curl_barra_z_cerrado',g=(30,30),ab=-.12,ag=.115); barra_z(M,E); return CAM.copy()
def curl_invertido_barra(k): E,V,h,R,M=_bic(k,'curl_invertido_barra',g=(PRO,PRO),ag=.215); barra(medio(M),(1,0,0),E,discos=((.12,.04),)); return CAM.copy()
def curl_invertido_mancuernas(k): E,V,h,R,M=_bic(k,'curl_invertido_mancuernas',g=(PRO,PRO),ab=.16,uy=(.30,.15),codo=(14,130)); mancuernas(M,E); return CAM.copy()
def curl_mancuernas(k): E,V,h,R,M=_bic(k,'curl_mancuernas',g=(NEU_,SUP),ab=.13); mancuernas(M,E); return CAM.copy()
def curl_alterno(k): E,V,h,R,M=_bic(k,'curl_alterno',g=(NEU_,SUP),ab=.13,otro=lambda k:1-k); mancuernas(M,E); return CAM.copy()
def curl_martillo_alterno(k): E,V,h,R,M=_bic(k,'curl_martillo_alterno',g=(NEU_,NEU_),ab=.13,otro=lambda k:1-k); mancuernas(M,E); return CAM.copy()
def curl_martillo_cruzado(k): E,V,h,R,M=_bic(k,'curl_martillo_cruzado',g=(NEU_,NEU_),ab=.17,codo=(8,111),uy=(.20,.43),otro=lambda k:0,hacia=(L(0,-.55,k),-1,0)); mancuernas(M,E); return dict(az=16,el=10)
def curl_sentado(k): z=.45; E,V,h,R,M=_bic(k,'curl_sentado',g=(NEU_,SUP),ab=.36,uy=(.0,.06),postura=(sentado(z,0),PIES_SENT)); mancuernas(M,E); banco(E,z,y0=-.16,y1=.80); return dict(az=34,el=12)
def curl_zottman(k):
    # sube con las palmas arriba, gira arriba, baja con las palmas abajo y vuelve a girar abajo
    S=lambda a,b:(lambda x:x*x*(3-2*x))(max(0,min(1,(k-a)/(b-a)))); co=8+122*(S(0,.40)-S(.52,.92)); p=S(.40,.52)-S(.92,1); g=180*p; a,P=de_pie(rod=8,x=.14,inc=0,y=.035)
    V,h,R,M=posar(lambda h,R:lados(lambda s:_ante(h,s,(.13+.10*p,-.20-.10*p,-1),co,g)),P,cuello=(0,2),hombro=.02,**a); viste('curl_zottman',V); mancuernas(M,equipo()); return CAM.copy()
def curl_arrastre(k):
    # la barra sube rozando el cuerpo porque los codos van hacia atrás
    E=equipo(); a,P=de_pie(rod=8,x=.14,inc=0,y=.035); x=.215; f=lambda y,z:par(lambda s:((s*x,y,z),(-s,0,0),(s*.12,1,-.15))); V,h,R=posa(manos=f(-.2,.9),pies=P,cuello=(0,2),avisa=False,**a); q=hombro_de(h,'l')
    sup=lambda z:V[(W0[:,[i for i,b in enumerate(B) if b.split('_')[0] in('pelvis','spine','thigh')]].sum(1)>.6)&(np.abs(V[:,2]-z)<.03)&(np.abs(V[:,0])<.26)][:,1].min()-.024
    y0=min(sup(z) for z in(.82,.88,.94)); z0=q[2]-math.sqrt(alcance(10)**2-(x-q[0])**2-(y0-q[1])**2); z=L(z0,1.17,k); y=min(sup(z+d) for d in(-.04,0,.04)); V,h,R,M=posar(f(y,z),P,n=0,cuello=(0,2),hombro=0,**a); viste('curl_arrastre',V); barra((0,y,z),(1,0,0),E,discos=CHICOS); return dict(az=52,el=10)
# ---------- con polea baja
def _polea_baja(E,c,t,k,sube=.30,alto=1.75): d=nz(t-c); cil(c,c+d*.09,.015,E['acero'],8); cable(c+d*.08,t,E); _torre_baja(E,t,k,sube,alto)
def _torre_baja(E,t,k,sube=.30,alto=1.75): polea(t,(1,0,0),E); x,y=t[0],t[1]; tubo((x,y,t[2]-.06),(x,y-.28,t[2]-.06),E['marco'],.05); pila(E,x,y-.28,L(0,sube,k),alto=alto); tubo((x-.30,y-.28,.03),(x+.30,y-.28,.03),E['marco'],.06)
def curl_invertido_polea(k): E,V,h,R,M=_bic(k,'curl_invertido_polea',g=(PRO,PRO),ag=.20); c=medio(M); barra_corta(c,(1,0,0),E,.62); _polea_baja(E,c,A3([0,-.62,.16]),k); return dict(az=62,el=12)
def curl_polea_un_brazo(k): E,V,h,R,M=_bic(k,'curl_polea_un_brazo',ab=.06,uno=True); t=A3([.22,-.62,.16]); w=manilla(M['l'][0],M['l'][1],E,t); cable(w,t,E); _torre_baja(E,t,k); return dict(az=62,el=12)
def curl_martillo_cuerda(k):
    E,V,h,R,M=_bic(k,'curl_martillo_cuerda',g=(NEU_,NEU_),ab=-.14); t=A3([0,-.62,.16]); m=medio(M); w=m+nz(t-m)*.17
    for s in 'lr': g=A3(M[s][0]); e=nz(M[s][1]); e=e if e@(w-g)>0 else -e; cil(g-e*.06,g+e*.05,.0125,E['goma'],10); cil(g+e*.045,w,.0125,E['goma'],10); cil(g-e*.085,g-e*.06,.024,E['goma'],12)
    cil(w,w+nz(t-w)*.05,.015,E['acero'],10); cable(w,t,E); _torre_baja(E,t,k); return dict(az=62,el=12)
def curl_polea_alta(k):
    # brazos en cruz a la altura de los hombros; las manos van hacia la cabeza
    E=equipo(); a,P=de_pie(rod=10,x=.17); co=L(10,122,k); V,h,R,M=posar(lambda h,R:lados(lambda s:(lambda u:brazo(h,s,u,dobla(u,co,(0,0,1)),(0,-1,0)))(D(90,8)*A3([SG[s],1,1]))),P,cuello=(0,2),hombro=.02,encoge=.04,**a); viste('curl_polea_alta',V)
    for s in 'lr': g=SG[s]; t=A3([g*1.30,-.05,1.62]); polea(t,(0,1,0),E); b=manilla(M[s][0],M[s][1],E,t); cable(b,t,E); pila(E,g*1.50,-.05,L(0,.26,k),giro=90,alto=2.10); tubo((g*1.30,-.05,1.62),(g*1.42,-.05,1.62),E['marco'],.045)
    tubo((-1.50,-.05,2.12),(1.50,-.05,2.12),E['marco'],.06); return dict(az=14,el=10)
# ---------- banco inclinado: los brazos cuelgan detrás del cuerpo
def _inclinado(k,ident,g): z=.45; cad=(0,0,z+.135); E,V,h,R,M=_bic(k,ident,g=g,ab=.24,uy=(-.04,.0),postura=(dict(cadera=cad,**INCL(50)),PIES_SENT)); mancuernas(M,E); respaldo(E,cad,-40,largo=.78,sep=.143); asiento(E,z,-.08,.34); return dict(az=52,el=12)
def curl_inclinado(k): return _inclinado(k,'curl_inclinado',(NEU_,SUP))
def curl_martillo_inclinado(k): return _inclinado(k,'curl_martillo_inclinado',(NEU_,NEU_))
def curl_arana(k):
    # pecho apoyado y brazos colgando rectos
    inc=48; cad=A3([0,.16,.70]); P=lados(lambda s:en_punta(SG[s]*.14,.70,s,6,34,polo=(0,-1,-.4))); E,V,h,R,M=_bic(k,'curl_arana',g=(30,30),ab=.03,uy=(.04,.10),codo=(8,122),ag=.20,postura=(dict(cadera=cad,arriba=UP(inc),frente=(0,-1,0),cuello=(-8,-10)),P),hombro=.10); barra_z(M,E); _cojin_pecho(E,V,cad,inc,.60); return dict(az=62,el=14)
def curl_concentrado(k):
    # el codo se apoya en la cara interna del muslo: el tronco se inclina justo lo que hace falta
    E=equipo(); z=.46; P=lados(lambda s:((SG[s]*.30,-.40,TOB),abierto(SG[s],24),(SG[s]*.62,-1,.6))); l1=np.linalg.norm(J['lowerarm_l.head']-J['upperarm_l.head']); co=L(10,120,k); inc=46
    for _ in range(7):
        kw=dict(cadera=(0,0,z+.128),arriba=UP(inc),frente=(0,-1,0),curva=((5,5,0),(6,5,0),(7,4,0)),cuello=((-10,-4,0),(-12,-4,0)),hombro=dict(l=.12,r=.05)); V,h,R=posa(manos=par(lambda s:((s*.2,-.5,.6),(0,-1,0),(s,1,0))),pies=P,avisa=False,**kw); ro,ca=h('calf_l',J['calf_l.head']),h('thigh_l',J['thigh_l.head']); a=nz(ca-ro); T=ro+a*.09+nz(recto_a(a,(-1,-.15,.1)))*.108; q=hombro_de(h,'l'); inc+=max(-6,min(6,(np.linalg.norm(T-q)-l1)*170))
    def m(h,R): u=nz(T-hombro_de(h,'l')); fo=dobla(u,co,(-.55,-.75,0)); return dict(l=brazo(h,'l',u,fo,-nz(np.cross(u,A3([-.55,-.75,0])))),r=en_muslo(h,'r',.30))
    V,h,R,M=posar(m,P,abiertas='r',**kw); viste('curl_concentrado',V); mancuerna(M['l'][0],M['l'][1],E); banco(E,z,y0=-.16,y1=.80); return dict(az=-34,el=12)
# ---------- banco Scott: el brazo descansa en el cojín inclinado
def _scott(k,ident,el=50,codo=(12,125),x=.02,ag=None,uno=False,g=SUP,inc=16,espalda=False,hombro=.18):
    E=equipo(); z=.45; cad=(0,.0,z+.128); co=L(*codo,k); d=A3([0,-math.sin(rad(el)),-math.cos(rad(el))]); no=A3([0,-math.cos(rad(el)),math.sin(rad(el))]); f=(lambda m:fija(m,ag)) if ag else (lambda m:m)
    def b(h,s): u=nz(A3([SG[s]*x,0,0])+d); fo=dobla(u,co,no); q=nz(dobla(u,co+90,no)); return brazo(h,s,u,fo,A3([-SG[s]*math.cos(rad(g)),0,0])-q*math.sin(rad(g)))
    V,h,R,M=posar(lambda h,R:dict(l=b(h,'l'),r=en_muslo(h,'r',.45)) if uno else f(lados(lambda s:b(h,s))),PIES_SENT,cadera=cad,arriba=UP(inc),frente=(0,-1,0),cuello=(4,6),hombro=dict(l=hombro,r=.05) if uno else hombro,abiertas='r' if uno else False); viste(ident,V)
    C={s:h('upperarm_'+s,J[f'lowerarm_{s}.head']) for s in('l' if uno else 'lr')}; c0=C['l'] if uno else (C['l']+C['r'])/2; q=V[W0[:,IX['upperarm_l']]>.8]; e=((q-C['l'])@-no).max(); an,cx=.56,0; cm=A3([cx,c0[1],c0[2]])+d*.005-no*(e+.022); caja(cm,(an,.05,.19),E['tapiz'],ejes=[[1,0,0],no,d],bis=.02); asiento(E,z,.03,.34)
    y=cm[1]-.04; tubo((cx,y,.03),(cx,y,cm[2]-.05),E['marco'],.07); tubo((cx,.03,.03),(cx,y-.16,.03),E['marco'],.06); tubo((cx-.14,y-.16,.03),(cx+.14,y-.16,.03),E['marco'],.06); tubo((-.30,.03,.03),(.30,.03,.03),E['marco'],.06)
    if espalda: respaldo(E,cad,inc,largo=.62,sep=.128,patas=False); tubo((0,.24,.03),(0,.24,.95),E['marco'],.06); tubo((0,.03,.03),(0,.24,.03),E['marco'],.06)
    return E,V,h,M,C,cm,y
def curl_predicador_barra(k): E,V,h,M,C,cm,y=_scott(k,'curl_predicador_barra',ag=.215); barra(medio(M),(1,0,0),E,discos=CHICOS); return dict(az=58,el=18)
def curl_predicador_mancuerna(k): E,V,h,M,C,cm,y=_scott(k,'curl_predicador_mancuerna',uno=True); mancuerna(M['l'][0],M['l'][1],E); return dict(az=52,el=18)
def curl_predicador_polea(k): E,V,h,M,C,cm,y=_scott(k,'curl_predicador_polea',ag=.20); c=medio(M); barra_corta(c,(1,0,0),E,.62); _polea_baja(E,c,A3([0,-.98,.16]),k); return dict(az=62,el=16)
def _palancas_codo(E,M,C,X=.385):
    # la palanca gira en el eje del codo, así que acompaña al antebrazo sin cambiar de largo
    for s in 'lr': g=A3(M[s][0]); c=C[s]; x=SG[s]*X; manilla(g,M[s][1],E); o=A3([x,c[1],c[2]]); p=A3([x,g[1],g[2]]); cil(g+A3([SG[s]*.012,0,0]),p,.014,E['acero'],10); tubo(o,p,E['marco'],.04); cil(o-A3([.03,0,0]),o+A3([.03,0,0]),.05,E['hierro'],18); tubo(o,(x,c[1],c[2]-.16),E['marco'],.045); tubo((x,c[1],c[2]-.16),(0,c[1],c[2]-.16),E['marco'],.045)
def curl_predicador_maquina(k): E,V,h,M,C,cm,y=_scott(k,'curl_predicador_maquina'); _palancas_codo(E,M,C); pila(E,0,y-.44,L(0,.26,k),alto=1.05); return dict(az=52,el=18)
def curl_maquina(k): E,V,h,M,C,cm,y=_scott(k,'curl_maquina',el=70,inc=0,espalda=True,hombro=.18,g=20); _palancas_codo(E,M,C); pila(E,0,y-.44,L(0,.26,k),alto=1.05); return dict(az=52,el=18)
# ---------- antebrazo: solo se mueve la muñeca
def _muneca(h,s,co,f,a,eje,lado=(0,0,1)):
    # codo en `co`, antebrazo hacia f y la mano doblada `a` grados hacia `lado`
    a_,b,c=(J[f'{x}_{s}.head'] for x in('upperarm','lowerarm','hand')); f=nz(f); n=nz(recto_a(f,lado)); hd=f*math.cos(rad(a))+n*math.sin(rad(a)); w=A3(co)+f*np.linalg.norm(c-b); Rh=gira(A3(AG[s]['eje']),nz(c-b),eje,hd); q=hombro_de(h,s); return (w+Rh@(A3(AG[s]['centro'])-c),eje,A3(co)-(q+w)/2,tuple(hd))
def _en_banco(k,ident,g,a0,a1,x=.17,suelta=0):
    # de rodillas frente a un banco a lo ancho, con los antebrazos encima y las manos fuera del borde
    E=equipo(); zb=.42; ze=zb+.046; cad,P=de_rodillas(26); inc=46; l1=np.linalg.norm(J['lowerarm_l.head']-J['upperarm_l.head']); th=34; kw=dict(cadera=cad,frente=(0,-1,0),curva=(3,4,4),cuello=(2,4),hombro=.06)
    for _ in range(8): V,h,R=posa(manos=par(lambda s:((s*x,-.5,.5),(s,0,0),(s*.3,1,.2))),pies=P(h,R) if _ else lados(lambda s:plano(SG[s]*.1,.4,s)),arriba=UP(inc),avisa=False,**kw); q=hombro_de(h,'l'); inc+=max(-8,min(8,(q[2]-l1*math.cos(rad(th))-ze)*110))
    ye=q[1]-l1*math.sin(rad(th)); lf=np.linalg.norm(J['hand_l.head']-J['lowerarm_l.head']); eje=lambda s:(SG[s]*(1 if g==PRO else -1),0,0)
    def m(h,R): return lados(lambda s:_muneca(h,s,A3([SG[s]*x,ye,ze]),(0,-1,0),L(a0,a1,k),eje(s)))
    V,h,R,M=posar(m,P,arriba=UP(inc),suelta=suelta,**kw); viste(ident,V); b=ye-lf+.045; caja((0,b+.15,zb-.035),(1.05,.30,.07),E['tapiz'],bis=.02); [tubo((s*.42,b+.15,.03),(s*.42,b+.15,zb-.07),E['marco']) for s in(1,-1)]; [tubo((s*.42,b+.02,.025),(s*.42,b+.28,.025),E['marco']) for s in(1,-1)]; tubo((-.42,b+.15,zb-.09),(.42,b+.15,zb-.09),E['marco']); return E,V,h,M
CAM_A=dict(az=52,el=20)
def curl_muneca_barra(k): E,V,h,M=_en_banco(k,'curl_muneca_barra',SUP,-55,50); barra(medio(M),(1,0,0),E,discos=((.12,.04),)); return CAM_A.copy()
def curl_muneca_mancuerna(k): E,V,h,M=_en_banco(k,'curl_muneca_mancuerna',SUP,-55,50,x=.19); mancuernas(M,E,r=.05,g=.05); return CAM_A.copy()
def extension_muneca_barra(k): E,V,h,M=_en_banco(k,'extension_muneca_barra',PRO,-55,50); barra(medio(M),(1,0,0),E,discos=((.10,.035),)); return CAM_A.copy()
def extension_muneca_mancuerna(k): E,V,h,M=_en_banco(k,'extension_muneca_mancuerna',PRO,-55,50,x=.19); mancuernas(M,E,r=.045,g=.045); return CAM_A.copy()
def _en_muslos(k,ident,a0,a1,g=SUP,suelta=0):
    # sentado, con los antebrazos sobre los muslos y las muñecas pasadas las rodillas
    E=equipo(); z=.45; P=lados(lambda s:((SG[s]*.19,-.40,TOB),abierto(SG[s],10),(SG[s]*.12,-1,1))); l1,lf=(np.linalg.norm(J[f'{b}_l.head']-J[f'{a}_l.head']) for a,b in(('upperarm','lowerarm'),('lowerarm','hand'))); inc=40; kw=dict(cadera=(0,0,z+.128),frente=(0,-1,0),curva=(3,4,4),cuello=(2,4),hombro=.06); T={}
    for _ in range(8):
        V,h,R=posa(manos=par(lambda s:((s*.2,-.5,.6),(s,0,0),(s*.3,1,.2))),pies=P,arriba=UP(inc),avisa=False,**kw)
        for s in 'lr': ro,ca=h('calf_'+s,J[f'calf_{s}.head']),h('thigh_'+s,J[f'thigh_{s}.head']); a=nz(ro-ca); n=nz(recto_a(a,(0,0,1))); T[s]=(ro+a*.055+n*.128-a*lf,a)
        q=hombro_de(h,'l'); inc+=max(-6,min(6,(np.linalg.norm(T['l'][0]-q)-l1)*170))
    V,h,R,M=posar(lambda h,R:lados(lambda s:_muneca(h,s,T[s][0],T[s][1],L(a0,a1,k),(SG[s]*(1 if g==PRO else -1),0,0))),P,arriba=UP(inc),suelta=suelta,**kw); viste(ident,V); banco(E,z,y0=-.16,y1=.80); return E,V,h,M
def curl_muneca_polea(k): E,V,h,M=_en_muslos(k,'curl_muneca_polea',-50,45); c=medio(M); barra_corta(c,(1,0,0),E,.62); _polea_baja(E,c,A3([0,-.86,.16]),k,sube=.10); return dict(az=62,el=16)
def curl_dedos(k): E,V,h,M=_en_muslos(k,'curl_dedos',L(-58,-20,k),L(-58,-20,k),suelta=L(.55,0,k)); d=nz(A3(M['l'][3])+A3(M['r'][3])); p=nz(np.cross((1,0,0),d)); p=p if p[2]>0 else -p; barra(medio(M)+d*L(.055,0,k)+p*L(.004,0,k),(1,0,0),E,discos=((.12,.04),)); return dict(az=56,el=20)
def curl_muneca_atras(k):
    # de pie, con la barra detrás de los muslos y las palmas hacia atrás
    E=equipo(); a,P=de_pie(rod=8,x=.14,y=.02); l1=np.linalg.norm(J['lowerarm_l.head']-J['upperarm_l.head'])
    def m(h,R): return fija(lados(lambda s:(lambda u:_muneca(h,s,hombro_de(h,s)+u*l1,u,L(-12,52,k),(SG[s],0,0),(0,1,0)))(nz(esp((.12,.36,-1),s)))),.24)
    V,h,R,M=posar(m,P,cuello=(0,2),hombro=-.05,**a); viste('curl_muneca_atras',V); barra(medio(M),(1,0,0),E,discos=((.15,.04),)); return dict(az=146,el=12)
def rodillo_muneca(k):
    # las muñecas giran por turnos: enrollan la cuerda y el disco sube
    E=equipo(); a,P=de_pie(rod=10,x=.17); el=78; l1=np.linalg.norm(J['lowerarm_l.head']-J['upperarm_l.head']); w=22*math.sin(math.pi*2.5*k+.6)
    def m(h,R): return fija(lados(lambda s:(lambda u:_muneca(h,s,hombro_de(h,s)+u*l1,dobla(u,8,(0,-.2,1)),SG[s]*w,(SG[s],0,0)))(nz(esp((-.03,-math.sin(rad(el)),-math.cos(rad(el))),s)))),.17)
    V,h,R,M=posar(m,P,cuello=(4,6),hombro=.08,**a); viste('rodillo_muneca',V); c=medio(M); cil(c-A3([.30,0,0]),c+A3([.30,0,0]),.019,E['goma'],14); cil(c-A3([.045,0,0]),c+A3([.045,0,0]),L(.021,.034,k),E['tapiz'],14); zd=L(.24,1.06,k); cil((c[0],c[1]-.026,c[2]),(c[0],c[1]-.026,zd),.006,E['goma'],6); disco((c[0],c[1]-.026,zd-.0),(0,.25,1),E,.13,.04); return dict(az=52,el=12)
def pinza_discos(k):
    # dos discos lisos apretados entre los dedos y el pulgar: se levantan del suelo con las piernas y se aguantan de pie
    E=equipo(); r=.17; rod=96; fz=nz
    def cuerpo(rod,k):
        a,P=agachado(L(rod,10,k),L(28,4,k),L(46,0,k),x=.13); return posar(lambda h,R:lados(lambda s:brazo(h,s,esp((L(.30,.24,k),-.04,-1),s),esp((L(.10,.12,k),-.08,-1),s),(0,-1,0))),P,cuello=(L(-10,2,k),L(-12,4,k)),hombro=.02,suelta=.60,**a)
    centro=lambda M,h,s:(lambda c:c+fz(c-h('lowerarm_'+s,J[f'lowerarm_{s}.head']))*(r+.005))(A3(M[s][0]))
    for _ in range(6): V,h,R,M=cuerpo(rod,0); rod+=max(-12,min(12,(centro(M,h,'l')[2]-r)*150))
    if k>0: V,h,R,M=cuerpo(rod,k)
    viste('pinza_discos',V)
    for s in 'lr': o=centro(M,h,s); [disco(o+A3([q*.0165,0,0]),(1,0,0),E,r,.030) for q in(1,-1)]
    return dict(az=40,el=12)
def paseo_granjero(k):
    # dos pasos: k = 0 y 1 son el mismo cuadro, por eso se repite sin volver atrás
    E=equipo(); t=k%1; Y={}; 
    for s,o in(('l',0),('r',.5)):
        p=(t+o)%1; ap=p<.5; q=p*2 if ap else (p-.5)*2; y=L(-.24,.24,q) if ap else L(.24,-.24,(1-math.cos(math.pi*q))/2); al=0 if ap else 46*math.sin(math.pi*min(1,q*1.15))*(1-q*.35); al=max(al,26*max(0,(q-.55)/.45)) if ap else al+26*(1-q)**2; Y[s]=en_punta(SG[s]*.095,y-.115,s,6,al,z=0 if ap else .055*math.sin(math.pi*q))
    z=min(.925,TOB+.80); V,h,R,M=posar(lambda h,R:lados(lambda s:brazo(h,s,esp((.16,.02,-1),s),esp((.05,-.06,-1),s),(0,-1,0))),Y,cadera=(0,0,.885+.010*math.cos(4*math.pi*t)),arriba=UP(3),frente=(0,-1,0),cuello=(0,2),hombro=-.02); viste('paseo_granjero',V); mancuernas(M,E,r=.085,g=.105); return dict(az=52,el=10)
TODOS={f.__name__:f for f in(curl_barra,curl_barra_ancho,curl_barra_z_cerrado,curl_invertido_barra,curl_invertido_mancuernas,curl_mancuernas,curl_alterno,curl_martillo_alterno,curl_martillo_cruzado,curl_sentado,curl_zottman,curl_arrastre,curl_invertido_polea,curl_polea_un_brazo,curl_martillo_cuerda,curl_polea_alta,curl_inclinado,curl_martillo_inclinado,curl_arana,curl_concentrado,curl_predicador_barra,curl_predicador_mancuerna,curl_predicador_polea,curl_predicador_maquina,curl_maquina,curl_muneca_barra,curl_muneca_mancuerna,curl_muneca_polea,curl_muneca_atras,extension_muneca_barra,extension_muneca_mancuerna,curl_dedos,rodillo_muneca,pinza_discos,paseo_granjero)}
CICLO={'curl_zottman':(0,.46),'paseo_granjero':(0,.25)}      # vuelven al inicio sin rebobinar; (cuadro 1, cuadro 2) para las fotos quietas
