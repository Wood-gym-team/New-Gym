# Tirón: espalda, hombro posterior y bíceps. Cada función dibuja el ejercicio en el momento k (0 = inicio, 1 = final) y devuelve la cámara.
from apoyo import *
def maquina_jalon(E,c,k,top=(0,-.11,2.12)):
    # torre de jalón: polea alta, asiento y rodillo para los muslos
    c,top=A3(c,float),A3(top,float); cable(c,top,E); polea(top+A3([0,0,.02]),(1,0,0),E)
    tubo((0,-.10,2.19),(0,-.86,2.19),E['marco'],.06); tubo((0,-.80,.03),(0,-.80,2.19),E['marco'],.07); tubo((-.32,-.80,.03),(.32,-.80,.03),E['marco'],.06); tubo((0,-.80,.03),(0,.16,.03),E['marco'],.06)
    sub=L(0,.42,k)
    for i in range(12): caja((0,-.68,.12+i*.052+(sub if i>6 else 0)),(.24,.11,.046),E['hierro'],bis=.005)
    for s in(1,-1): cil((s*.09,-.68,.05),(s*.09,-.68,2.15),.009,E['acero'],8)
    asiento(E,.497,.04); cil((-.29,-.25,.785),(.29,-.25,.785),.055,E['tapiz'],14); tubo((0,-.46,.03),(0,-.46,.79),E['marco'],.045); tubo((0,-.46,.785),(0,-.25,.785),E['marco'],.04)
PIES_JALON=par(lambda s:((s*.21,-.36,TOB),abierto(s,8),(s*.1,-1,1)))
def jalon_pecho(k):
    E=equipo(); g=L((-.065,1.703),(-.075,1.085),k); inc=L(-4,-10,k)
    V,h,_=posa((0,0,.625),UP(inc),(0,-1,0),par(lambda s:((s*.43,*g),(s,0,L(-.12,-.05,k)),(s*.9,-.3,-1))),PIES_JALON,curva=(0,-2,-4),cuello=(-2,-4),hombro=L(.42,0,k),encoge=L(.12,-.06,k)); viste('jalon_pecho',V)
    c=A3([0,*g]); cil(c-A3([.40,0,0]),c+A3([.40,0,0]),.014,E['acero'],10)
    for s in(1,-1): cil(c+A3([s*.39,0,0]),c+A3([s*.56,0,-.06]),.017,E['goma'],10)
    cil(c,c+A3([0,0,.07]),.02,E['acero'],8); maquina_jalon(E,c+A3([0,0,.05]),k); return dict(az=142,el=9)
def jalon_neutro(k):
    E=equipo(); inc=L(-4,-12,k)
    def m(h,R): return lados(lambda s:brazo(h,s,tron(R,va(D(158,78),D(20,20),k),s),va(esp((-.18,-.10,1),s),esp((-.36,-.42,.85),s),k),(0,-1,L(0,-.35,k))))
    V,h,R,M=posar(m,PIES_JALON,cadera=(0,0,.625),arriba=UP(inc),frente=(0,-1,0),curva=(0,-2,-4),cuello=(-2,-4),hombro=L(.25,0,k),encoge=L(.20,-.06,k)); viste('jalon_neutro',V)
    c=(A3(M['l'][0])+A3(M['r'][0]))/2; p=c+A3([0,0,.13]); [manilla(M[s][0],M[s][1],E,l=.06) for s in 'lr']
    for s in 'lr':
        for q in(1,-1): cil(A3(M[s][0])+nz(M[s][1])*q*.06,p,.009,E['acero'],8)
    maquina_jalon(E,p,k,(0,float(L(-.24,-.22,k))*0-.22,2.12)); return dict(az=128,el=9)
def dominadas(k):
    E=equipo(); zb=2.18; sz=zb-L(.562,.165,k); sy=L(.005,.15,k); inc=L(0,-14,k); cad=A3([0,0,1.3])
    a=dict(arriba=UP(inc),frente=(0,-1,0),curva=(0,-2,-3),cuello=(-2,L(-4,-2,k)),hombro=L(.35,.0,k),encoge=L(.16,-.06,k)); M=par(lambda s:((s*.36,0,zb),(s,0,0),(s*.9,L(.2,.1,k),-1)))
    for i in range(4): V,h,R,_=posar(M,lambda h,R:lados(lambda s:pie(h,s,(SG[s]*.03,-.06,-1),(0,L(.55,.75,k),-1),pf=28)),n=2,cadera=cad,**a); q=(hombro_de(h,'l')+hombro_de(h,'r'))/2; cad=cad+A3([0,sy-q[1],sz-q[2]])
    viste('dominadas',V); cil((-.72,0,zb),(.72,0,zb),.0165,E['acero'],12); [cil((s*.36-.06,0,zb),(s*.36+.06,0,zb),.0185,E['goma'],12) for s in(1,-1)]
    for s in(1,-1): tubo((s*.74,0,.03),(s*.74,0,2.22),E['marco'],.06); tubo((s*.74,-.42,.03),(s*.74,.42,.03),E['marco'],.06)
    return dict(az=148,el=6)
def remo_barra(k):
    E=equipo(); inc=52; a=dict(cadera=(0,.245,cadera_z(28,.215,.045)),arriba=UP(inc),frente=(0,-1,0),cuello=(-10,-14)); P=lados(lambda s:plano(SG[s]*.15,.03,s,10))
    def m(h,R): return lados(lambda s:brazo(h,s,va(esp((.10,-.02,-1),s),tron(R,D(44,-40),s),k),esp((L(.06,-.10,k),L(.02,-.10,k),-1),s),(SG[s],0,0)))
    V,h,R,M=posar(m,P,hombro=L(.10,0,k),encoge=L(0,-.02,k),**a); viste('remo_barra',V); c=(A3(M['l'][0])+A3(M['r'][0]))/2; barra(c,(1,0,0),E); return dict(az=118,el=12)
def remo_mancuerna(k):
    E=equipo(); z=.45; cad=A3([0,.10,.885]); inc=78; b=-.115
    def pies(h,R): r=h('pelvis',J['thigh_r.head']); return dict(l=plano(.20,.16,'l',10,polo=(.35,-1,0)),r=pie(h,'r',(-.02,-.06,-1),(0,1,-.13),pf=52))
    def m(h,R): u=va(A3([.06,-.03,-1]),tron(R,D(33,-74)),k); q=hombro_de(h,'r'); return dict(l=brazo(h,'l',u,(L(.02,.09,k),L(.0,-.02,k),-1),(L(-.10,.30,k),1,0)),r=((q[0]+.02,q[1]+.03,z+.004),(-1,0,0),(-.6,.9,0),(0,-1,0)))
    V,h,R,M=posar(m,pies,cadera=cad,arriba=UP(inc),frente=(0,-1,0),cuello=(-8,-12),hombro=dict(l=L(.10,-.02,k),r=.04),abiertas='r'); viste('remo_mancuerna',V); mancuerna(M['l'][0],M['l'][1],E)
    caja((b,-.16,z-.035),(.28,1.12,.07),E['tapiz'],bis=.02); tubo((b,-.60,z-.08),(b,.28,z-.08),E['marco']); [(tubo((b,y,.05),(b,y,z-.1),E['marco']),tubo((b-.22,y,.025),(b+.22,y,.025),E['marco'])) for y in(-.60,.26)]; return dict(az=58,el=16)
def remo_t(k):
    E=equipo(); inc=50; a=dict(cadera=(0,.225,cadera_z(30,.195,.12)),arriba=UP(inc),frente=(0,-1,0),cuello=(-10,-14)); P=lados(lambda s:plano(SG[s]*.225,.03,s,14))
    an=math.radians(L(23.2,36.9,k)); o=A3([0,1.05,.10]); d=A3([0,-math.cos(an),math.sin(an)]); m=par(lambda s:((s*.115,*(o+d*1.288)[1:]),(0,1,.10),(s*.35,1,.5)))      # la barra gira en torno a su base: el agarre va siempre a la misma distancia
    V,h,R,M=posar(m,P,hombro=L(.10,0,k),**a); viste('remo_t',V); c=(A3(M['l'][0])+A3(M['r'][0]))/2; w=c+A3([0,0,-.055]); d=nz(w-o); fin=w+d*.60; cil(o,fin,.021,E['acero'],12); [disco(w+d*(.47+i*.05),d,E,.16,.045) for i in range(2)]
    for s in 'lr': g=A3(M[s][0]); manilla(g,M[s][1],E,l=.06); cil(g+nz(M[s][1])*.058,(0,*(w+d*-.03)[1:]),.012,E['acero'],8); cil(g-nz(M[s][1])*.058,(0,*(w+d*.05)[1:]),.012,E['acero'],8)
    caja((0,1.05,.05),(.24,.20,.10),E['marco']); return dict(az=60,el=14)
def remo_polea_baja(k):
    E=equipo(); inc=L(6,-3,k); z=.40; t=A3([0,-1.42,.62])
    def m(h,R): return lados(lambda s:brazo(h,s,va(esp((-.12,-1,-.42),s),tron(R,D(28,-66),s),k),va(esp((-.15,-1,-.30),s),esp((-.30,-1,-.02),s),k),(0,L(-.25,0,k),-1)))
    V,h,R,M=posar(m,lambda h,R:lados(lambda s:pie(h,s,(SG[s]*.04,-1,.12),(0,-1,-.36),pf=6)),cadera=(0,0,z+.128),arriba=UP(inc),frente=(0,-1,0),cuello=(-2,-2),hombro=L(.12,-.02,k)); viste('remo_polea_baja',V)
    c=(A3(M['l'][0])+A3(M['r'][0]))/2; p=c+nz(t-c)*.13; [manilla(M[s][0],M[s][1],E,l=.055) for s in 'lr']; [cil(A3(M[s][0])+nz(M[s][1])*q*.055,p,.009,E['acero'],8) for s in 'lr' for q in(1,-1)]
    cable(p,t,E); polea(t,(1,0,0),E); to=h('calf_l',J['foot_l.head']); u=R['foot_l']; n=nz(u@A3([0,0,1.])); y=to-n*.128
    for s in(1,-1): ti=nz(u@A3([0,-1.,0])); caja((s*to[0],*(y+ti*.05)[1:]),(.13,.30,.03),E['goma'],ejes=[[1,0,0],ti,n]); tubo((s*to[0],*(y+ti*.05-n*.02)[1:]),(s*.05,-1.30,.10),E['marco'],.04)
    caja((0,.03,z-.035),(.32,.62,.07),E['tapiz'],bis=.02); tubo((0,.22,.03),(0,.22,z-.07),E['marco'],.06); tubo((-.22,.22,.025),(.22,.22,.025),E['marco']); tubo((0,.22,z-.10),(0,-.20,z-.10),E['marco']); tubo((0,-.20,z-.10),(0,-1.30,.06),E['marco'],.06); tubo((0,-1.42,.62),(0,-1.60,.62),E['marco'],.04); pila(E,0,-1.60,L(0,.30,k)); return dict(az=112,el=14)
def remo_pecho_apoyado(k):
    E=equipo(); inc=50; cad=A3([0,.16,.70]); P=lados(lambda s:en_punta(SG[s]*.14,.66,s,6,34,polo=(0,-1,-.4)))
    def m(h,R): return lados(lambda s:brazo(h,s,va(esp((.10,-.03,-1),s),tron(R,D(40,-62),s),k),esp((L(.04,-.06,k),0,-1),s),(-SG[s]*.35,1,0)))
    V,h,R,M=posar(m,P,cadera=cad,arriba=UP(inc),frente=(0,-1,0),cuello=(-8,-10),hombro=L(.10,-.02,k)); viste('remo_pecho_apoyado',V); mancuernas(M,E)
    u=A3(UP(inc)); n=A3([0,-u[2],u[1]]); q=V[(W0[:,[i for i,b in enumerate(B) if b in('spine_02','spine_03')]].sum(1)>.6)&(np.abs(V[:,0])<.10)]; e=((q-cad)@n).max(); c=cad+u*.25+n*(e+.030); caja(c,(.28,.07,.66),E['tapiz'],ejes=[[1,0,0],n,u],bis=.02)
    m_=c+n*.055; tubo(m_-u*.32,m_+u*.28,E['marco'],.045); tubo(m_+u*.10,(0,(m_+u*.10)[1]-.02,.03),E['marco']); f=m_-u*.30; tubo(f,(0,f[1]+.02,.03),E['marco']); tubo((0,f[1]+.05,.03),(0,(m_+u*.10)[1]-.10,.03),E['marco']); [tubo((-.24,y,.025),(.24,y,.025),E['marco']) for y in(f[1]+.02,(m_+u*.10)[1]-.02)]; return dict(az=118,el=14)
def remo_maquina(k):
    E=equipo(); z=.45; cad=(0,0,z+.128)
    def m(h,R): return en_arco(lados(lambda s:brazo(h,s,tron(R,va(D(74,84),D(42,-64),k),s),esp((L(-.03,-.06,k),-1,L(.02,.10,k)),s),(0,0,-1))),arco((-.34,1.55),(-.589,.95),(-.137,.905),k))
    V,h,R,M=posar(m,PIES_SENT_,cadera=cad,arriba=UP(3),frente=(0,-1,0),cuello=(0,0),hombro=L(.12,-.02,k)); viste('remo_maquina',V)
    q=V[(W0[:,[i for i,b in enumerate(B) if b in('spine_02','spine_03')]].sum(1)>.6)&(np.abs(V[:,0])<.10)&(V[:,2]>.80)]; y=q[:,1].min()-.032; caja((0,y,.90),(.20,.06,.30),E['tapiz'],bis=.02); tubo((0,y-.05,.90),(0,-.66,.90),E['marco'],.045); asiento(E,z,.02,.34); tubo((0,.02,.03),(0,-.72,.03),E['marco'],.06); tubo((0,-.66,.03),(0,-.66,1.58),E['marco'],.07); tubo((-.32,-.66,.03),(.32,-.66,.03),E['marco'],.06); tubo((-.33,-.66,1.55),(.33,-.66,1.55),E['marco'],.06); [tubo((s*.30,-.66,1.55),(s*.30,-.31,1.55),E['marco'],.05) for s in(1,-1)]
    for s in 'lr': c=A3(M[s][0]); manilla(c,(0,0,1),E,l=.07); x=SG[s]*.30; e=A3([x,c[1],c[2]+.09]); cil(c+A3([0,0,.065]),e,.014,E['acero'],10); tubo(e,(x,-.34,1.55),E['marco'],.045)
    pila(E,0,-.86,L(0,.30,k)); return dict(az=128,el=14)
PIES_SENT_=lados(lambda s:((SG[s]*.27,-.42,TOB),abierto(SG[s],14),(SG[s]*.4,-1,1)))
def _brazos_rectos(k,ident,inc,el0,el1,cu):
    E=equipo(); a,P=de_pie(rod=16,x=.15,inc=inc,y=.05+inc*.0045); t=A3([0,-.98,2.0]); el=L(el0,el1,k)
    def m(h,R):
        def f(s): u=esp((L(-.02,.0,k),*D(el,90)[1:]),s); return brazo(h,s,u,dobla(u,12,esp((-.35 if cu else 0,-math.cos(math.radians(el)),math.sin(math.radians(el))),s)),(0,-math.sin(math.radians(el))*0+math.cos(math.radians(el)),-math.sin(math.radians(el))) if cu else (SG[s],0,0))
        return lados(f)
    V,h,R,M=posar(m,P,cuello=(-inc*.12,-inc*.18),hombro=L(.10,0,k),encoge=L(.10,-.05,k),**a); viste(ident,V); c=(A3(M['l'][0])+A3(M['r'][0]))/2; d=nz(t-c)
    if cu: w=c+d*.24; cuerda(M,w,E); cable(w,t,E)
    else: barra_corta(c,(1,0,0),E,.62); cil(c,c+d*.09,.015,E['acero'],8); cable(c+d*.08,t,E)
    polea(t,(1,0,0),E); tubo((0,-.98,2.08),(0,-1.40,2.08),E['marco'],.06); pila(E,0,-1.40,L(0,.40,k),alto=2.06); tubo((-.30,-1.40,.03),(.30,-1.40,.03),E['marco'],.06); return dict(az=112,el=10)
def jalon_brazos_rectos(k): return _brazos_rectos(k,'jalon_brazos_rectos',14,112,14,False)
def pullover_polea(k): return _brazos_rectos(k,'pullover_polea',28,128,20,True)
def pullover_mancuerna(k):
    E=equipo(); z=.45; el=L(88,158,k); e=math.radians(el); n=A3(va((0,0,1),(0,.80,.60),k))
    def m(h,R):
        def f(s): u=tron(R,(-.10,-math.sin(e),-math.cos(e)),s); fo=dobla(u,L(14,24,k),tron(R,(-.75,math.cos(e)*.6,-math.sin(e)*.6) if 0 else (-.9,-.35*math.cos(math.pi-e),.35*math.sin(e)),s)); a,b,c=(J[f'{x}_{s}.head'] for x in('upperarm','lowerarm','hand')); co=hombro_de(h,s)+nz(u)*np.linalg.norm(b-a); w=co+nz(fo)*np.linalg.norm(c-b); return w,nz(u)-nz(fo)
        r={s:f(s) for s in 'lr'}; wy=(r['l'][0]+r['r'][0])/2; q=nz(np.cross((1,0,0),n)); q=q if q@A3([0,1,-.2])>0 else -q; g=wy+n*.045+q*.035; return {s:(g+A3([SG[s]*.045,0,0]),A3([SG[s]*.75,0,0])+q*.66,r[s][1],A3([-SG[s]*.66,0,0])+q*.75) for s in 'lr'}
    V,h,R,M=posar(m,lados(lambda s:((SG[s]*.29,-.37,TOB),abierto(SG[s],14),(SG[s]*.35,-.2,1))),cadera=(0,0,z+.14),arriba=(0,1,.02),frente=(0,0,1),curva=(-6,-6,2),cuello=(4,6),hombro=.10,encoge=L(0,.10,k),abiertas=True); viste('pullover_mancuerna',V); c=(A3(M['l'][0])+A3(M['r'][0]))/2; mancuerna(c-n*.060,n,E,r=.075,g=.085); banco(E,z,y1=.86); return dict(az=112,el=16)
def face_pull(k):
    E=equipo(); a,P=de_pie(rod=12,x=.16,inc=-3,y=.05); t=A3([0,-1.25,1.52])
    def m(h,R): return lados(lambda s:brazo(h,s,tron(R,va(D(92,86),D(86,-2),k),s),va(esp((-.05,-1,.06),s),esp((-.14,-.72,.68),s),k),va(esp((1,0,-.15),s),esp((.72,.35,.55),s),k)))
    V,h,R,M=posar(m,P,hombro=L(.10,-.02,k),**a); viste('face_pull',V); c=(A3(M['l'][0])+A3(M['r'][0]))/2; w=c+nz(t-c)*L(.18,.16,k)
    for s in 'lr': g,e=A3(M[s][0]),nz(M[s][1])*SG[s]; e=e if e[0]*SG[s]>0 else -e; cil(g-e*.05,g+e*.085,.013,E['goma'],10); cil(g+e*.085,g+e*.105,.024,E['goma'],12); cil(g-e*.05,w,.012,E['goma'],8)
    cable(w,t,E); polea(t,(1,0,0),E); tubo((0,-1.25,1.52),(0,-1.45,1.52),E['marco'],.045); pila(E,0,-1.50,L(0,.30,k),alto=1.95); tubo((-.30,-1.50,.03),(.30,-1.50,.03),E['marco'],.06); return dict(az=128,el=14)
def pec_deck_inverso(k):
    E=equipo(); z=.45; cad=(0,0,z+.128); el,pl=L((84,88),(86,-6),k)
    def m(h,R):
        def f(s): p=math.radians(pl); u=tron(R,D(el,pl),s); return brazo(h,s,u,dobla(u,14,tron(R,(-math.sin(p),-math.cos(p),0),s)),(0,0,-1))
        return lados(f)
    V,h,R,M=posar(m,PIES_SENT_,cadera=cad,arriba=UP(3),frente=(0,-1,0),cuello=(0,0),hombro=L(.08,-.02,k)); viste('pec_deck_inverso',V)
    q=V[(W0[:,[i for i,b in enumerate(B) if b in('spine_02','spine_03')]].sum(1)>.6)&(np.abs(V[:,0])<.10)&(V[:,2]>.75)]; y=q[:,1].min()-.032; caja((0,y,.86),(.22,.06,.44),E['tapiz'],bis=.02); tubo((0,y-.05,.80),(0,-.46,.80),E['marco'],.045); asiento(E,z,.02,.34); tubo((0,.14,.03),(0,-.75,.03),E['marco'],.06); tubo((0,-.46,.03),(0,-.46,1.59),E['marco'],.07); tubo((-.30,.14,.03),(.30,.14,.03),E['marco'],.06); tubo((-.26,.02,1.59),(.26,.02,1.59),E['marco'],.06); tubo((0,.02,1.59),(0,-.75,1.52),E['marco'],.06)
    for s in 'lr': c=A3(M[s][0]); manilla(c,(0,0,1),E,l=.075); o=A3([SG[s]*.235,.03,1.56]); e=A3([c[0],c[1],1.56]); cil(o-A3([0,0,.03]),o+A3([0,0,.03]),.04,E['hierro'],16); tubo(o,e,E['marco'],.045); cil((c[0],c[1],c[2]+.05),e,.014,E['acero'],10)
    pila(E,0,-.75,L(0,.26,k)); return dict(az=140,el=16)
def vuelos_posteriores(k):
    E=equipo(); z=.45; inc=45; cad=(0,-.02,z+.13); P=lados(lambda s:((SG[s]*.13,-.52,TOB),abierto(SG[s],6),(SG[s]*.1,-1,1)))
    def m(h,R):
        def f(s): u=va(esp((.10,.16,-1),s),tron(R,D(86,-2),s),k); return brazo(h,s,u,dobla(u,18,va(esp((-.6,-.6,0),s),tron(R,(0,-1,0),s),k)),va(esp((-.45,1,0),s),tron(R,(0,0,-1),s),k))
        return lados(f)
    V,h,R,M=posar(m,P,cadera=cad,arriba=UP(inc),frente=(0,-1,0),curva=(6,6,4),cuello=(4,-8),hombro=L(.10,-.02,k)); viste('vuelos_posteriores',V); mancuernas(M,E); banco(E,z,y0=-.14,y1=.90); return dict(az=128,el=22)
def _curl(k,ident,agarre,ab=0,codo=(10,132)):
    a,P=de_pie(rod=8,x=.14,inc=0,y=.035); co=L(*codo,k); c=math.radians(co)
    def m(h,R):
        def f(s):
            u=esp((ab,-L(.24,.17,k),-1),s); fo=dobla(u,co,(0,-1,.0)); n=nz(np.cross((1,0,0),fo)); n=n if n[1]>0 or k>.7 else -n; n=A3([0,math.cos(c),-math.sin(c)]); s_=SG[s]
            return brazo(h,s,u,fo,A3([-s_*math.cos(agarre),0,0])+n*math.sin(agarre))
        return lados(f)
    V,h,R,M=posar(m,P,cuello=(0,2),hombro=.02,**a); viste(ident,V); return V,h,R,M
def curl_barra_z(k): E=equipo(); V,h,R,M=_curl(k,'curl_barra_z',math.radians(30)); barra_z(M,E); return dict(az=38,el=10)
def curl_polea(k):
    E=equipo(); V,h,R,M=_curl(k,'curl_polea',0); c=(A3(M['l'][0])+A3(M['r'][0]))/2; t=A3([0,-.62,.16]); d=nz(t-c); barra_corta(c,(1,0,0),E,.62); cil(c,c+d*.09,.015,E['acero'],8); cable(c+d*.08,t,E); polea(t,(1,0,0),E); tubo((0,-.62,.10),(0,-.90,.10),E['marco'],.05); pila(E,0,-.90,L(0,.30,k),alto=1.75); tubo((-.30,-.90,.03),(.30,-.90,.03),E['marco'],.06); return dict(az=62,el=12)
def curl_martillo(k): E=equipo(); V,h,R,M=_curl(k,'curl_martillo',math.radians(90),.13); mancuernas(M,E); return dict(az=38,el=10)
TODOS={f.__name__:f for f in(dominadas,jalon_pecho,jalon_neutro,remo_barra,remo_mancuerna,remo_t,remo_polea_baja,remo_pecho_apoyado,remo_maquina,pullover_polea,jalon_brazos_rectos,pullover_mancuerna,face_pull,pec_deck_inverso,vuelos_posteriores,curl_barra_z,curl_polea,curl_martillo)}
