# Sentadillas y zancadas
from ej_bisagra import *
from ej_bisagra import _espalda,_manos_barra,_levanta
from ej_core import en_cintura
def _patas(x,g,y,z=0,k=1.1): return lados(lambda s:plano(SG[s]*x,y,s,g,z=z,polo=(SG[s]*math.tan(rad(g*k)),-1,0)))
def _sent(k,ident,carga,manos,th=95,inc=(3,30),x=.17,g=20,ym=-.045,py=.03,cue=.2,hom=.05,enc=0,ab=False,suelta=0,rod0=5,tmax=39,solo=False,**kw):
    # th = cuánto baja el muslo (90 = paralelo al suelo). La canilla se inclina lo justo para que el peso quede sobre el medio del pie
    ic,tib=L(*inc,k),L(2,20,k)
    for i in range(9):
        rod=L(rod0,th+tib,k); a,_=agachado(rod,tib,ic,x=x,g=g,y=py); P=_patas(x,g,py); kk=dict(cuello=(-ic*cue*.8,-ic*cue),hombro=hom,encoge=enc,**{**kw,**a})
        V,h,R,M=posar(manos,P,n=2,calla=True,abiertas=ab,suelta=suelta,**kk); c=carga(h,R,M); e=c[1]-ym
        if abs(e)<.002: break
        tib=max(-8,min(tmax,tib+max(-6,min(6,e/.013))))
    # solo = calcula la pose sin dibujarla (para saber a qué altura va el cajón)
    V,h,R,M=posar(manos,P,abiertas=ab,suelta=suelta,**kk)
    if solo: return h
    viste(ident,V); return equipo(),V,h,R,M,A3(carga(h,R,M))
_atras=lambda h,R,M:_espalda(h)
def _mb(h,R): return _manos_barra(_espalda(h))
def sentadilla_abierta(k): E,V,h,R,M,b=_sent(k,'sentadilla_abierta',_atras,_mb,th=84,inc=(4,30),x=.33,g=32); barra(b,(1,0,0),E); return dict(az=34,el=9)
def sentadilla_frontal(k):
    # la barra descansa en los hombros por delante, con los codos altos
    f=lambda h:h('spine_03',A3([0,-.128,1.425])); E,V,h,R,M,b=_sent(k,'sentadilla_frontal',lambda h,R,M:f(h),lambda h,R:par(lambda s:((s*.335,*f(h)[1:]),(s,0,0),(s*.22,-1,.45))),th=97,inc=(1,17),x=.17,g=22,hom=.10,enc=.06); barra(b,(1,0,0),E); return dict(az=42,el=9)
def sentadilla_smith(k): E,V,h,R,M,b=_sent(k,'sentadilla_smith',_atras,_mb,th=93,inc=(3,24),x=.17,g=18,py=-.06,ym=-.02); smith(E,b[1],b[2],x=.66,alto=1.95); return dict(az=44,el=9)
def _hm(h,R,M): return (hombro_de(h,'l')+hombro_de(h,'r'))/2
def sentadilla_mancuernas(k): E,V,h,R,M,b=_sent(k,'sentadilla_mancuernas',_hm,lambda h,R:lados(lambda s:brazo(h,s,(SG[s]*.33,.0,-1),(SG[s]*.12,-.04,-1),(0,1,0))),th=93,inc=(2,30),x=.16,g=16); mancuernas(M,E); return dict(az=40,el=9)
def _cajon_atras(h,E,sep=.10):
    # cajón justo bajo los glúteos en el punto más bajo
    c=h('pelvis',(J['thigh_l.head']+J['thigh_r.head'])/2); zc=float(c[2])-.128; y=float(c[1])+sep; caja((0,y,zc/2),(.52,.42,zc-.004),E['marco'],bis=.015); caja((0,y,zc-.014),(.50,.40,.022),E['goma'],bis=.006)
def sentadilla_caja(k):
    f=lambda k,**a:_sent(k,'sentadilla_caja',_atras,_mb,th=86,inc=(3,42),x=.20,g=22,tmax=14,**a); h1=f(1,solo=True); E,V,h,R,M,b=f(k); barra(b,(1,0,0),E); _cajon_atras(h1,E); return dict(az=52,el=10)
_frente=lambda h,R:lados(lambda s:(lambda q:(q[0]+nz(hombro_de(h,s)-q[0])*.03,*q[1:]))(brazo(h,s,(-SG[s]*.05,-1,-.08),(-SG[s]*.05,-1,-.02),(SG[s],0,0))))
def sentadilla_peso_corporal(k): E,V,h,R,M,b=_sent(k,'sentadilla_peso_corporal',lambda h,R,M:h('spine_02',J['spine_02.head']),_frente,th=95,inc=(2,34),x=.17,g=20,ym=.0,ab=True,hom=.08); return dict(az=48,el=9)
def sentadilla_goblet(k):
    f=lambda h:h('spine_03',A3([0,-.235,1.335])); d=lambda R:nz(A3([0,0,-1.])+A3([0,0,0])); g=lambda h,R:f(h)+d(R)*.052
    E,V,h,R,M,b=_sent(k,'sentadilla_goblet',lambda h,R,M:f(h),lambda h,R:par(lambda s:(g(h,R)+A3([s*.078,0,0]),(s*.15,0,-1),(s*.55,.1,-1))),th=100,inc=(2,17),x=.19,g=26,hom=.03); pesa_rusa(b,(0,0,-1),E); return dict(az=36,el=9)
def sentadilla_zercher(k):
    # la barra va en el pliegue de los codos
    def m(h,R): return lados(lambda s:(lambda u:brazo(h,s,u,dobla(u,128,nz(R['spine_03']@A3([-SG[s]*.12,-1,.1]))),(0,0,-1) if False else tuple(R['spine_03']@A3([-SG[s]*.2,.25,-1]))))(R['spine_03']@nz(A3([SG[s]*.10,-.42,-1]))))
    def c(h,R,M): q=[h('upperarm_'+s,J[f'lowerarm_{s}.head']) for s in 'lr']; q=(q[0]+q[1])/2; return q+nz(R['spine_03']@A3([0,-.55,.85]))*.062
    E,V,h,R,M,b=_sent(k,'sentadilla_zercher',c,m,th=97,inc=(1,22),x=.19,g=24,hom=.03); barra(b,(1,0,0),E); return dict(az=42,el=9)
def sentadilla_sumo_mancuerna(k):
    dy=L(.20,.04,k)+.10*math.sin(math.pi*k); f=lambda h,R:_hm(h,R,0)-A3([0,dy,math.sqrt(alcance(4)**2-.15**2-dy*dy)-.03])
    E,V,h,R,M,b=_sent(k,'sentadilla_sumo_mancuerna',_hm,lambda h,R:par(lambda s:(f(h,R)+A3([s*.066,0,0]),(0,1,0),(s,.7,.0),(-s*.22,0,-1))),th=80,rod0=5,inc=(1,16),x=.36,g=42,hom=.06,ab=True,suelta=0); c=(A3(M['l'][0])+A3(M['r'][0]))/2; mancuerna(c-A3([0,0,.105]),(0,0,1),E,r=.075,g=.08); return dict(az=26,el=9)
def sentadilla_salto(k):
    # media sentadilla, despegue en puntas y vuelo
    E=equipo(); t=min(1,k/.5); s_=suave(t); v=max(0,(k-.5)/.5); th,tib=L(64,3,s_),L(30,3,s_); al=L(0,44,max(0,(t-.55)/.45)); al=al*(1-v*.15); alt=.24*(1-(1-v)**2); P=lados(lambda s:en_punta(SG[s]*.15,-.10,s,14,al,z=alt,polo=(SG[s]*.25,-1,0))); A=(A3(P['l'][0])+A3(P['r'][0]))/2
    rod=th+tib; dy=LT_*math.sin(rad(th))-LC_*math.sin(rad(tib)); cad=(0,A[1]+dy,A[2]+cadera_z(rod,dy,.045)-TOB); q=L(38,-150,suave(min(1,k/.75)))
    V,h,R,M=posar(lambda h,R:lados(lambda s:(lambda u:brazo(h,s,u,dobla(u,14,(0,-1,.4)),(0,-u[2],u[1])))(nz(A3([SG[s]*.20,math.sin(rad(q)),-math.cos(rad(q))])))),P,cadera=cad,arriba=UP(L(36,-1,s_)),frente=(0,-1,0),cuello=L((-9,-11),(-2,-3),s_),hombro=.05); viste('sentadilla_salto',V); return dict(az=52,el=7)
LT_=float(np.linalg.norm(J['calf_l.head']-J['thigh_l.head'])); LC_=float(np.linalg.norm(J['foot_l.head']-J['calf_l.head']))
def hack_barra(k):
    # la barra parte en el suelo detrás de los talones y sube pegada por detrás
    def tras(V,z): q=V[(PIERNAS|(W0[:,IX['pelvis']]>.5))&(np.abs(V[:,2]-z)<.05)&(np.abs(V[:,0])<.30)]; return q[:,1].max()+.021
    E=equipo(); (V,h,R,M,y,z),o=_levanta(k,(126,38),x=.16,g=16,xm=.29,y=tras,cur=17,hom=.10,cue=(-6,-8),fase=1.2); viste('hack_barra',V); barra((0,y,z),(1,0,0),E); return dict(az=124,el=9)
# ---------- zancadas
_lados=lambda h,R:lados(lambda s:brazo(h,s,(SG[s]*.26,0,-1),(SG[s]*.08,-.06,-1),(0,1,-.06)))
_cint=lambda h,R:lados(lambda s:en_cintura(h,s))
def _paso(ident,manos,P,**a): V,h,R,M=posar(manos,P,frente=(0,-1,0),hombro=.03,**{**dict(cuello=(-2,-3)),**a}); viste(ident,V); return V,h,R,M
def zancada_atras(k):
    # el pie de adelante no se mueve: el paso es hacia atrás
    E=equipo(); y0=-.36; cy,cz=L((y0+.005,cadera_z(5,.005,.0)),(y0+.36,.505),k); cz-=.02*math.sin(math.pi*k)*0; u=suave(k); al=.07*math.sin(math.pi*k)
    P=dict(l=((.11,y0,TOB),abierto(1,5),(.16,-1,0)),r=en_punta(-.11,L(y0-.115,y0+.77,u),'r',5,L(0,62,min(1,k*1.4)),z=al,polo=(-.12,-1,-.2))); V,h,R,M=_paso('zancada_atras',_lados,P,cadera=(0,cy,cz),arriba=UP(L(1,9,k))); mancuernas(M,E); return dict(az=64,el=9)
def zancada_barra(k):
    E=equipo(); cy,cz=L((.035,cadera_z(5,.005,.0)),(-.08,.505),k); y=L(.03,-.44,k); al=.09*math.sin(math.pi*k); cz-=.02*math.sin(math.pi*k)
    P=dict(l=((.11,y,TOB+al),abierto(1,5),(.16,-1,0)),r=en_punta(-.11,L(-.085,.33,k),'r',5,L(0,62,k),polo=(-.12,-1,-.2))); V,h,R,M=_paso('zancada_barra',_mb,P,cadera=(0,cy,cz),arriba=UP(L(2,8,k))); barra(_espalda(h),(1,0,0),E,discos=((.20,.045),)); return dict(az=56,el=9)
def _camina(k,ident,manos):
    # dos pasos seguidos vistos desde el lado; k = 0 y 1 son el mismo cuadro
    t=k%1; q=lambda s:(t+(0 if s=='l' else .5))%1; c=(1+math.cos(4*math.pi*t))/2; cz=L(cadera_z(12,.02,.0)-.01,.505,c); Y={}
    for s in 'lr':
        p=q(s); g=SG[s]
        if p<.5:      # apoyado: parte adelante con el pie entero y termina atrás en la punta
            u=p*2; y=L(-.475,.295,u); al=62*max(0,(u-.55)/.45)**1.3; Y[s]=en_punta(g*.11,y,s,5,al,polo=(g*.14,-1,-.1))
        else: u=(p-.5)*2; w=suave(u); y=L(.295,-.475,w); al=L(62,-8,min(1,u*1.15)); Y[s]=en_punta(g*.11,y,s,5,al if al>0 else 0,z=.13*math.sin(math.pi*u),polo=(g*.14,-1,.1))
    return _paso(ident,manos,Y,cadera=(0,0,cz),arriba=UP(L(3,8,c)))
def zancada_caminando(k): E=equipo(); V,h,R,M=_camina(k,'zancada_caminando',_mb); barra(_espalda(h),(1,0,0),E,discos=((.18,.045),)); return dict(az=60,el=9)
def zancadas_sin_peso(k): _camina(k,'zancadas_sin_peso',_cint); return dict(az=60,el=9)
def zancada_lateral(k):
    # pies fijos y muy abiertos: la cadera va hacia un pie y la otra pierna queda estirada
    E=equipo(); X=.43; cx=L(0,.265,k); y=L(.05,.20,k); inc=L(2,34,k); P=dict(l=((X,.03,TOB),abierto(1,24),(L(.45,.42,k),-1,0)),r=((-X,.03,TOB),abierto(-1,14),(-.3,-1,0)))
    for _ in range(7):
        dx=-X-(cx-J['thigh_l.head'][0]); cz=TOB+math.sqrt(max(pierna(L(5,4,k))**2-dx*dx-(y-.03)**2,.01)); V,h,R,M=posar(_mb,P,n=2,calla=True,cadera=(cx,y,cz),arriba=UP(inc),frente=(0,-1,0),cuello=(-inc*.16,-inc*.2),hombro=.05); y-=max(-.05,min(.05,_espalda(h)[1]+.045))
    V,h,R,M=_paso('zancada_lateral',_mb,P,cadera=(cx,y,cz),arriba=UP(inc),cuello=(-inc*.16,-inc*.2)); barra(_espalda(h),(1,0,0),E,discos=((.18,.045),)); return dict(az=22,el=8)
def bulgara_smith(k):
    E=equipo(); inc=L(9,18,k); zb=.42; cz=.6; cy=L(.05,.13,k); q=rad(L(42,8,k)); f=A3([0,math.cos(q),-math.sin(q)]); Y0=.085
    for _ in range(6):
        cz=L(TOB+math.sqrt(pierna(19)**2-(cy+.27)**2),.535,k); atras=(tuple(A3([-.10,.78,zb-.032-.051*k+.07*k*k])-f*.19),tuple(f),(-.10,-1,-.6),(0,-math.sin(q),-math.cos(q)),0); P=dict(l=plano(.10,-.27,'l',6,polo=(.16,-1,0)),r=atras); V,h,R,M=posar(_mb,P,n=2,calla=True,cadera=(0,cy,cz),arriba=UP(inc),frente=(0,-1,0),cuello=(-2,-4),hombro=.05); cy-=_espalda(h)[1]-Y0
    V,h,R,M=_paso('bulgara_smith',_mb,P,cadera=(0,cy,cz),arriba=UP(inc),cuello=(-2,-4)); b=_espalda(h); smith(E,b[1],b[2],x=.66,alto=1.85); caja((0,.72,zb-.035),(.95,.30,.07),E['tapiz'],bis=.02); [(tubo((s*.36,.72,.03),(s*.36,.72,zb-.07),E['marco']),tubo((s*.36,.58,.025),(s*.36,.86,.025),E['marco'])) for s in(1,-1)]; return dict(az=56,el=10)
def step_up_barra(k):
    E=equipo(); zc=.36; inc=L(18,2,k); cy,cz=L((-.02,.875),(-.40,zc+cadera_z(6,.03,.0)),k); u=max(0,min(1,(k-.15)/.85)); u=suave(u); q=rad(38*math.sin(math.pi*u))
    P=lambda h,R:dict(l=plano(.11,-.42,'l',5,z=zc,polo=(.16,-1,0)),r=al_alcance(h,'r',((-.11,L(.10,-.42,max(0,(u-.30)/.70)),L(TOB,zc+TOB,min(1,u*1.9))+.07*math.sin(math.pi*u)),(-.08,-math.cos(q),-math.sin(q)),(-.14,-1,0),(0,-math.sin(q),math.cos(q))))); V,h,R,M=_paso('step_up_barra',_mb,P,cadera=(0,cy,cz),arriba=UP(inc),cuello=(-2,-4)); barra(_espalda(h),(1,0,0),E,discos=((.18,.045),)); caja((0,-.50,zc/2),(.62,.46,zc-.004),E['marco'],bis=.015); caja((0,-.50,zc-.014),(.60,.44,.022),E['goma'],bis=.006); return dict(az=60,el=10)
# ---------- a una pierna: el pie de apoyo queda bajo el centro del cuerpo
def _una(k,ident,th,inc,manos,carga,ym,py=.03,tmax=39,libre=(-28,-84),solo=False,dob=None,rod0=5,pf=12,**kw):
    ic,tib=L(*inc,k),L(2,18,k); xp=.045; a=rad(L(*libre,k)); u=A3([0,math.sin(a),-math.cos(a)])
    f=nz(u+A3([0,.05,0])) if dob is None else dobla(u,L(*dob,k),(0,math.cos(a),math.sin(a)))      # dob = cuánto dobla la rodilla de la pierna libre
    P=lambda h,R:dict(l=plano(xp,py,'l',8,polo=(.12,-1,0)),r=pie(h,'r',u+A3([-.03,0,0]),f,(0,-math.cos(a),-math.sin(a)),pf=pf))
    for i in range(9):
        rd=L(rod0,th+tib,k); t=rd-tib; dy=LT_*math.sin(rad(t))-LC_*math.sin(rad(tib)); cad=(xp-J['thigh_l.head'][0]+.005,py+dy,cadera_z(rd,dy,.0)); kk=dict(cadera=cad,arriba=UP(ic),frente=(0,-1,0),cuello=(-ic*.16,-ic*.2),hombro=.05,**kw); V,h,R,M=posar(manos,P,n=2,calla=True,**kk); e=carga(h)[1]-ym
        if abs(e)<.002: break
        tib=max(-5,min(tmax,tib+max(-6,min(6,e/.013))))
    V,h,R,M=posar(manos,P,**kk)
    if solo: return h
    viste(ident,V); return equipo(),V,h,R,M,A3(cad)
def sentadilla_pistola_smith(k): E,V,h,R,M,c=_una(k,'sentadilla_pistola_smith',74,(3,24),_mb,_espalda,-.02,py=-.05); b=_espalda(h); smith(E,b[1],b[2],x=.66,alto=1.95); return dict(az=48,el=9)
def sentadilla_una_pierna_cajon(k):
    f=lambda k,**a:_una(k,'sentadilla_una_pierna_cajon',74,(2,34),_frente,lambda h:h('spine_02',J['spine_02.head']),.0,tmax=26,abiertas=True,**a); h1=f(1,solo=True); E=f(k)[0]; _cajon_atras(h1,E,.135); return dict(az=52,el=10)
TODOS={f.__name__:f for f in(sentadilla_abierta,sentadilla_frontal,sentadilla_smith,sentadilla_mancuernas,sentadilla_caja,sentadilla_peso_corporal,sentadilla_goblet,sentadilla_zercher,sentadilla_sumo_mancuerna,sentadilla_salto,hack_barra,zancada_atras,zancada_barra,zancada_caminando,zancadas_sin_peso,zancada_lateral,bulgara_smith,step_up_barra,sentadilla_pistola_smith,sentadilla_una_pierna_cajon)}
CICLO={'zancada_caminando':(.25,.5),'zancadas_sin_peso':(.25,.5)}
