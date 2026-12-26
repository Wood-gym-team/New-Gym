# Pierna y glúteo. Cada función dibuja el ejercicio en el momento k y devuelve la cámara.
from apoyo import *
rad=math.radians
def sentadilla(k):
    E=equipo(); inc,hz,cur=L((3,.898,(0,0,0)),(35,.475,(0,0,0)),k); y=0
    for _ in range(6):
        up=(0,-math.sin(math.radians(inc)),math.cos(math.radians(inc)))
        a=dict(cadera=(0,y,hz),arriba=up,frente=(0,-1,0),pies=par(lambda s:((s*.21,.03,TOB),abierto(s,24),(s*.45,-1,0))),curva=cur,cuello=(-inc*.12,-inc*.18))
        V,h,_=posa(manos=par(lambda s:((s*.4,0,1.2),(s,0,0),(0,1,-1))),**a); b=h('spine_03',J['spine_03.tail']+A3([0,.092,.002])); y+=-.045-b[1]
    V,h,_=posa(manos=par(lambda s:((s*.42,b[1],b[2]),(s,0,0),(s*.25,.75,-1))),hombro=.05,**a)
    viste('sentadilla',V); barra(b,(1,0,0),E); return dict(obj=(0,0,.80),dist=5.2,az=38,el=9)
def peso_muerto_rumano(k):
    E=equipo(); inc,cy=L((2,.035),(68,.215),k); up=(0,-math.sin(math.radians(inc)),math.cos(math.radians(inc))); hz=cadera_z(16,cy-.03,.035); by,bz=L((-.13,.85),(-.05,.53),k)
    for i in range(6):
        # rodilla fija cerca de 15 grados, espalda neutra, brazos colgando y barra pegada a las piernas
        V,h,_r=posa((0,cy,hz),up,(0,-1,0),par(lambda s:((s*.33,by,bz),(s,0,0),(s*.6,.8,0))),par(lambda s:((s*.14,.03,TOB),abierto(s,10),(s*.18,-1,0))),cuello=L((0,0),(-6,-8),k),hombro=L(.02,.10,k),avisa=i>4); by=pegada(V,bz); bz=colgando(h,.33,by)
    viste('peso_muerto_rumano',V); barra((0,by,bz),(1,0,0),E); return dict(obj=(0,.02,.80),dist=5.2,az=118,el=9)
def rumano_mancuernas(k):
    E=equipo(); inc,cy=L((2,.035),(66,.21),k); hz=cadera_z(16,cy-.03,.035); by,bz=L((-.17,.85),(-.10,.55),k)
    for i in range(6): V,h,_r=posa((0,cy,hz),UP(inc),(0,-1,0),(M:=par(lambda s:((s*.185,by,bz),(s,.25,0),(s*.6,.8,0)))),par(lambda s:((s*.14,.03,TOB),abierto(s,10),(s*.18,-1,0))),cuello=L((0,0),(-6,-8),k),hombro=L(.02,.10,k),avisa=i>4); by=pegada(V,bz)-.052; bz=colgando(h,.185,by,7)
    viste('rumano_mancuernas',V); mancuernas(M,E); return dict(az=118,el=9)
# ---------- prensa a 45 grados: la plataforma corre por un riel; los pies van fijos en ella
G45=math.radians(45); DP=A3([0,-math.cos(G45),math.sin(G45)]); TP=A3([0,math.sin(G45),math.cos(G45)])
def _prensa(k,ident,rod,alto,x,pf=None,una=False):
    E=equipo(); cad=A3([0,0,.44]); inc=-68; u=A3(UP(inc)); jo=J['thigh_l.head'][0]
    if pf is None:
        s0=math.sqrt(pierna(rod)**2-alto**2-(x-jo)**2); t=cad+DP*s0+TP*alto; P=lados(lambda s:((SG[s]*x,t[1],t[2]),TP+A3([SG[s]*.14,0,0]),tuple(TP+A3([SG[s]*.12,0,0])),-DP)); pl=t+DP*.129
    else:
        s0=math.sqrt(pierna(rod)**2-alto**2-(x-jo)**2); t=cad+DP*s0+TP*alto; q=math.radians(pf); P=lados(lambda s:((SG[s]*x,t[1],t[2]),TP*math.cos(q)+DP*math.sin(q),tuple(TP),-DP*math.cos(q)+TP*math.sin(q),pf*.8)); r=gira([0,0,1.],(0,-1,0),P['l'][3],P['l'][1]); b0=J['ball_l.head']-J['foot_l.head']; ba=t+r@A3([0,b0[1],b0[2]]); pl=ba+DP*.047-TP*.02
    if una: P['r']=plano(-.17,-.50,'r',10,polo=(-.3,-.6,1))      # la otra pierna descansa en el suelo
    V,h,R,M=posar(lambda h,R:lados(lambda s:((SG[s]*.30,.035,.425),tuple(-u*.0+A3([0,.75,.25])*1.0),(SG[s]*.5,1,.0))),P,cadera=cad,arriba=u,frente=(0,-1,0),curva=(0,0,0),cuello=(-6,-10),hombro=0); viste(ident,V)
    c=pl+(TP*.05 if pf is None else TP*.19); caja(c+DP*.018,(.56,.036,.46 if pf is None else .40),E['hierro'],ejes=[[1,0,0],DP,TP],bis=.008); g=c+DP*.07
    for s in(1,-1):
        a=A3([s*.34,-.10,.10]); b=A3([s*.34,0,0])+A3([0,*(cad+DP*1.42-TP*.10)[1:]]); a=b-DP*1.45; tubo(a,b,E['marco'],.055); tubo(b,(s*.34,b[1],.03),E['marco'],.055); q_=b+(-DP)*float((b-g)@DP); q_=A3([s*.34,*(b+DP*float((g-b)@DP))[1:]]); tubo(A3([s*.24,*g[1:]]),A3([s*.24,*g[1:]])+(q_-A3([s*.34,*g[1:]])),E['marco'],.045); caja(q_+TP*.045,(.09,.16,.05),E['marco'],ejes=[[1,0,0],DP,TP]); cil(q_+TP*.06,q_+TP*.06+A3([s*.27,0,0]),.024,E['acero'],12)
        for i in range(2): disco(q_+TP*.06+A3([s*(.09+i*.052),0,0]),(1,0,0),E,.20,.045)
        manilla((s*.30,.035,.425),(0,.95,.32),E,l=.07); cil((s*.30,-.035,.40),(s*.30,-.035,.24),.013,E['acero'],8)
    n=A3([0,u[2],-u[1]]); m=respaldo(E,cad,inc,largo=.92,sep=.130,ancho=.34,patas=False); caja(cad-A3([0,.10,.165]),(.36,.34,.07),E['tapiz'],ejes=[[1,0,0],nz(A3([0,-1,.16])),nz(A3([0,.16,1]))],bis=.02)
    ps=m+u*.26; tubo(ps,(0,ps[1],.03),E['marco'],.055); tubo((0,-.10,.225),(0,-.10,.03),E['marco'],.055); tubo((0,b[1],.03),(0,ps[1]+.05,.03),E['marco'],.06); tubo((-.34,b[1],.03),(.34,b[1],.03),E['marco'],.055); tubo((-.34,-.10,.10),(.34,-.10,.10),E['marco'],.05)
    return dict(az=112,el=14)
def prensa(k): return _prensa(k,'prensa',L(8,88,k),.045,.145)
def prensa_pies_bajos(k): return _prensa(k,'prensa_pies_bajos',L(8,84,k),-.005,.105)
def gemelos_prensa(k): return _prensa(k,'gemelos_prensa',4,.0,.11,L(-18,38,k))
def _hack(k,ident,x):
    E=equipo(); inc=-26; r=A3(UP(inc)); n=A3([0,-r[2],r[1]]); A=A3([0,-.52,.30]); rod=L(8,108,k); ad=.16; jo=J['thigh_l.head'][0]; s0=math.sqrt(pierna(rod)**2-ad**2-(x-jo)**2); cad=A+r*s0-n*ad
    au=nz(A3([0,.34,.94])); df=A3([0,-.94,.34]); P=lados(lambda s:((SG[s]*x,A[1],A[2]),df+A3([SG[s]*.22,0,0]),(SG[s]*.32,-1,.2),au))
    def m(h,R): return lados(lambda s:(lambda q:(q-r*.02+n*.245+A3([SG[s]*.03,0,0]),tuple(A3([SG[s]*1.,0,0])),tuple(-r*1.+A3([SG[s]*.5,0,0]))))(hombro_de(h,s)))
    V,h,R,M=posar(m,P,cadera=cad,arriba=r,frente=(0,-1,0),curva=(0,-2,-2),cuello=(0,2),hombro=.05); viste(ident,V)
    mm=respaldo(E,cad,inc,largo=.98,ancho=.34,sep=.130,patas=False)
    for s in 'lr': q=hombro_de(h,s)+A3([0,0,0])-A3([SG[s]*.06,0,0])+r*.105; caja(q+n*.0,(.10,.24,.055),E['tapiz'],ejes=[[1,0,0],n,r],bis=.02); cil(A3(M[s][0])-A3([SG[s]*.06,0,0]),A3(M[s][0])+A3([SG[s]*.06,0,0]),.0165,E['goma'],12); cil(A3(M[s][0])-A3([SG[s]*.055,0,0]),q+n*.10-A3([SG[s]*.0,0,0]),.012,E['acero'],8)
    b0=A3([0,.02,.16]); 
    for s in(1,-1): a=A3([s*.27,*(cad-n*.215-r*(s0-.10))[1:]]); a=a-r*((a[2]-.05)/r[2]); b=a+r*1.95; tubo(a,b,E['marco'],.055); tubo(b,(s*.27,b[1]+.10,.03),E['marco'],.055); tubo((s*.27,a[1],.03),(s*.27,b[1]+.12,.03),E['marco'],.055); q=mm+r*.0; w=A3([s*.27,*(a+r*float((q-a)@r))[1:]]); caja(w,(.09,.09,.20),E['marco'],ejes=[[1,0,0],n,r]); cil(w,w+A3([s*.27,0,0]),.024,E['acero'],12); [disco(w+A3([s*(.10+i*.052),0,0]),(1,0,0),E,.20,.045) for i in range(2)]
    tubo((-.27,mm[1],mm[2]),(.27,mm[1],mm[2]),E['marco'],.05); c=A-au*.132+df*.05; caja(c,(.62,.44,.03),E['hierro'],ejes=[[1,0,0],df,au],bis=.008); tubo(c-au*.02+df*.12,(0,(c+df*.12)[1],.03),E['marco'],.055); tubo((0,(c+df*.12)[1],.03),(0,a[1],.03),E['marco'],.055); tubo((-.27,a[1],.03),(.27,a[1],.03),E['marco'],.055); return dict(az=58,el=12)
def hack_smith(k): return _hack(k,'hack_smith',.17)
def hip_thrust(k):
    E=equipo(); zb=.42; an=math.radians(L(40,-1,k)); up=A3([0,math.cos(an),math.sin(an)]); fr=A3([0,-math.sin(an),math.cos(an)]); piv=A3([0,.36,zb-.005])+fr*.13+up*.07; cad=piv-up*.43
    P=lados(lambda s:((SG[s]*.17,-.385,TOB),abierto(SG[s],14),(SG[s]*.32,-.3,1)))
    def ba(h): return h('pelvis',J['pelvis.head']*0+A3([0,-.112,.925]))+fr*L(.115,.05,k)+up*L(.085,0,k)
    V,h,R,M=posar(lambda h,R:lados(lambda s:((SG[s]*.33,*ba(h)[1:]),(SG[s],0,0),(SG[s]*.9,.6,-.3))),P,cadera=cad,arriba=up,frente=fr,curva=(0,-2,-2),cuello=L((0,0),(8,12),k),hombro=0); viste('hip_thrust',V); c=ba(h); barra(c,(1,0,0),E,discos=((.15,.05),(.15,.05))); cil(c-A3([.17,0,0]),c+A3([.17,0,0]),.042,E['tapiz'],18)
    caja((0,.50,zb-.045),(1.05,.30,.09),E['tapiz'],bis=.02); [tubo((s*.42,.50,.03),(s*.42,.50,zb-.09),E['marco']) or 0 for s in(1,-1)]; [tubo((s*.42,.36,.025),(s*.42,.68,.025),E['marco']) for s in(1,-1)]; return dict(az=74,el=6)
def extension_espalda(k):
    E=equipo(); g=math.radians(45); inc=L(45,128,k); cad=A3([0,0,.86]); d=A3([0,math.cos(g),-math.sin(g)]); 
    def m(h,R): return lados(lambda s:(h('spine_03',A3([-SG[s]*.075,-.155-(.035 if s=='l' else 0),1.315])),tuple(R['spine_03']@A3([0,-.2,-1.])),tuple(R['spine_03']@A3([SG[s]*.7,-.2,-1.])),))
    P=lambda h,R:lados(lambda s:pie(h,s,d+A3([SG[s]*.01,0,0]),d+A3([SG[s]*.01,0,0]),(0,-math.sin(g),-math.cos(g)),pf=4))
    V,h,R,M=posar(m,P,cadera=cad,arriba=UP(inc),frente=(0,-math.cos(math.radians(inc)),-math.sin(math.radians(inc))),curva=(0,0,0),cuello=(0,0),hombro=.10); viste('extension_espalda',V)
    n=A3([0,-math.sin(g),-math.cos(g)]); q=V[(W0[:,[IX['thigh_l'],IX['thigh_r']]].sum(1)>.7)]; t=(q-cad)@d; e=((q-cad)@n)[(t>.10)&(t<.32)].max(); c=cad+d*.215+n*(e+.032); 
    for s in(1,-1): caja(c+A3([s*.10,0,0]),(.17,.065,.22),E['tapiz'],ejes=[[1,0,0],n,d],bis=.02)
    b=c+n*.05; to=(h('calf_l',J['foot_l.head'])+h('calf_r',J['foot_r.head']))/2; f=to+n*.02+d*.142; tubo(b-d*.06,b+d*.56,E['marco'],.055); caja(f-n*.03,(.42,.26,.03),E['hierro'],ejes=[[1,0,0],n,d],bis=.008); cil(to-n*.115-d*.03-A3([.21,0,0]),to-n*.115-d*.03+A3([.21,0,0]),.045,E['tapiz'],16); tubo(f+n*.10,(0,(f+n*.10)[1],.03),E['marco'],.05)
    for s in(1,-1): tubo(to-n*.115-d*.03+A3([s*.21,0,0]),f-n*.02+A3([s*.21,0,0]),E['marco'],.03)
    w=b+d*.10; tubo(w,(0,w[1]-.06,.03),E['marco'],.055); tubo((0,w[1]-.10,.03),(0,(f+n*.10)[1]+.10,.03),E['marco'],.055); [tubo((-.28,y,.025),(.28,y,.025),E['marco']) for y in(w[1]-.08,(f+n*.10)[1]+.05)]; return dict(az=70,el=10)
def _mancuernas_al_costado(R,x=.10,cod=6):
    # ella separa más los brazos, para que las mancuernas no le toquen la cadera
    a,b=segun((x,x*.4),(x+.09,x*.9)); return lambda h,R:lados(lambda s:brazo(h,s,esp((a,.0,-1),s),esp((b,-.06,-1),s),(0,1,-.06)))
def bulgara(k):
    E=equipo(); inc=L(8,20,k); zb=.42; cy,cz=L((.10,.84),(.13,.545),k)
    q=math.radians(L(42,8,k)); f=A3([0,math.cos(q),-math.sin(q)]); atras=(tuple(A3([-.10,.78,zb-.032-.051*k+.07*k*k])-f*.19),tuple(f),(-.10,-1,-.6),(0,-math.sin(q),-math.cos(q)),0)
    P=dict(l=plano(.10,-.24,'l',6,polo=(.16,-1,0)),r=atras)
    V,h,R,M=posar(_mancuernas_al_costado(0,.21),P,cadera=(0,cy,cz),arriba=UP(inc),frente=(0,-1,0),cuello=(-2,-4)); viste('bulgara',V); mancuernas(M,E); caja((0,.72,zb-.035),(.95,.30,.07),E['tapiz'],bis=.02); [(tubo((s*.36,.72,.03),(s*.36,.72,zb-.07),E['marco']),tubo((s*.36,.58,.025),(s*.36,.86,.025),E['marco'])) for s in(1,-1)]; return dict(az=66,el=10)
def zancadas(k):
    E=equipo(); inc=L(1,7,k); cy,cz=L((.035,cadera_z(5,.005,.0)),(-.08,.505),k); y=L(.03,-.44,k); al=.09*math.sin(math.pi*k); cz-=.02*math.sin(math.pi*k)
    P=dict(l=((.11,y,TOB+al),abierto(1,5),(.16,-1,0)),r=en_punta(-.11,L(-.085,.33,k),'r',5,L(0,62,k),polo=(-.12,-1,-.2)))
    V,h,R,M=posar(_mancuernas_al_costado(0,.24),P,cadera=(0,cy,cz),arriba=UP(inc),frente=(0,-1,0)); viste('zancadas',V); mancuernas(M,E); return dict(az=64,el=9)
def step_ups(k):
    E=equipo(); zc=.36; inc=L(18,2,k); cy,cz=L((-.02,.875),(-.40,zc+cadera_z(6,.03,.0)),k); s_=math.sin(math.pi*k); u=max(0,min(1,(k-.15)/.85)); u=u*u*(3-2*u)
    q=math.radians(38*math.sin(math.pi*u))
    P=lambda h,R:dict(l=plano(.11,-.42,'l',5,z=zc,polo=(.16,-1,0)),r=al_alcance(h,'r',((-.11,L(.10,-.42,max(0,(u-.30)/.70)),L(TOB,zc+TOB,min(1,u*1.9))+.10*math.sin(math.pi*u)),(-.08,-math.cos(q),-math.sin(q)),(-.14,-1,0),(0,-math.sin(q),math.cos(q)))))
    V,h,R,M=posar(_mancuernas_al_costado(0,.25),P,cadera=(0,cy,cz),arriba=UP(inc),frente=(0,-1,0),cuello=(-2,-4)); viste('step_ups',V); mancuernas(M,E); caja((0,-.50,zc/2),(.62,.46,zc-.004),E['marco'],bis=.015); caja((0,-.50,zc-.014),(.60,.44,.022),E['goma'],bis=.006); return dict(az=66,el=10)
def _maquina_sentada(k,ident,rod,rodillo,inc=-14,z=.56,otra=None):
    # extensión de cuádriceps y curl sentado: la rodilla queda justo frente al eje de la palanca
    E=equipo(); cad=A3([0,0,z+.133]); r=math.radians(rod); f=A3([0,-math.cos(r),-math.sin(r)]); th=nz(A3([0,-1,.015]))
    fl=lambda r:th*math.cos(r)+nz(A3([0,-.015,-1]))*math.sin(r); f=dict(l=fl(r),r=fl(rad(otra) if otra else r))      # otra = rodilla de la pierna que descansa
    V,h,R,M=posar(lambda h,R:lados(lambda s:((SG[s]*.265,-.03,z+.05),(0,1,.0),(SG[s]*.6,1,.1))),lambda h,R:lados(lambda s:pie(h,s,th,f[s],(0,-.2,1),pf=-2 if rodillo>0 else 0)),cadera=cad,arriba=UP(inc),frente=(0,-1,0),curva=(0,-2,-2),cuello=(2,6),hombro=0); viste(ident,V)
    m=respaldo(E,cad,inc,largo=.84,sep=.130,ancho=.34,patas=False); caja((0,-.035,z-.035),(.40,.38,.07),E['tapiz'],bis=.02); tubo((0,-.02,.03),(0,-.02,z-.07),E['marco'],.07); tubo((0,-.36,.03),(0,.62,.03),E['marco'],.06); [tubo((-.30,y,.025),(.30,y,.025),E['marco']) for y in(-.34,.58)]; p=m+A3(UP(inc))*.05; tubo(p,(0,.42,.03),E['marco'],.055)
    ro=h('calf_l',J['calf_l.head']); to=h('calf_l',J['foot_l.head']); d=nz(to-ro); n=nz(np.cross((1,0,0),d)); n=n if n@A3([0,-1,.4])>0 else -n; c=A3([0,*(to-d*.045+n*rodillo)[1:]]); cil(c-A3([.21,0,0]),c+A3([.21,0,0]),.048,E['tapiz'],16)
    x=-.30; o=A3([x,*ro[1:]]); cil(o-A3([.03,0,0]),o+A3([.03,0,0]),.075,E['hierro'],20); w=A3([x,*c[1:]]); tubo(o,w,E['marco'],.045); cil(w,c-A3([.20,0,0]),.016,E['acero'],10); tubo(o-A3([0,0,.0]),(x,ro[1]+.05,.03),E['marco'],.05); tubo((x,ro[1]+.05,.03),(0,ro[1]+.05,.03),E['marco'],.05)
    for s in(1,-1): manilla((s*.265,-.03,z+.05),(0,1,0),E,l=.07); cil((s*.265,.03,z+.05),(s*.20,.03,z-.05),.012,E['acero'],8)
    return E,V,h,R,ro
def extension_cuadriceps(k): E,V,h,R,ro=_maquina_sentada(k,'extension_cuadriceps',L(95,4,k),.085); pila(E,0,.80,L(0,.30,k)); return dict(az=58,el=12)
def curl_femoral_sentado(k):
    E,V,h,R,ro=_maquina_sentada(k,'curl_femoral_sentado',L(6,102,k),-.092); q=V[(W0[:,[IX['thigh_l'],IX['thigh_r']]].sum(1)>.7)&(np.abs(V[:,1]-ro[1]-.10)<.05)]; z=q[:,2].max()+.045; cil((-.22,ro[1]+.10,z),(.22,ro[1]+.10,z),.047,E['tapiz'],16); tubo((-.30,ro[1]+.10,z),(-.30,ro[1],ro[2]),E['marco'],.04); cil((-.30,ro[1]+.10,z),(-.20,ro[1]+.10,z),.016,E['acero'],10); pila(E,0,.80,L(0,.30,k)); return dict(az=84,el=5)
def curl_femoral_tumbado(k):
    E=equipo(); z=.62; r=math.radians(L(5,112,k)); g=math.radians(8); up=A3([0,-math.cos(g),-math.sin(g)*0+math.sin(g)*0]); up=A3([0,-1,.07]); fr=A3([0,-.07,-1]); cad=A3([0,0,z+segun(.122,.132)]); th=nz(A3([0,1,-.055])); f=th*math.cos(r)+nz(A3([0,.055,1]))*math.sin(r)
    V,h,R,M=posar(lambda h,R:lados(lambda s:((SG[s]*.215,-.66,z-.17),(0,.35,-1),(SG[s]*.8,.6,.1))),lambda h,R:lados(lambda s:pie(h,s,th+A3([SG[s]*.02,0,0]),f,(0,0,-1),pf=5)),cadera=cad,arriba=up,frente=fr,curva=(0,-2,-2),cuello=(0,-2),hombro=.05); viste('curl_femoral_tumbado',V)
    caja((0,-.16,z-.035),(.34,.90,.07),E['tapiz'],bis=.02); tubo((0,-.60,z-.09),(0,.40,z-.09),E['marco']); [(tubo((0,y,.05),(0,y,z-.11),E['marco']),tubo((-.27,y,.025),(.27,y,.025),E['marco'])) for y in(-.55,.18)]; tubo((0,-.55,.03),(0,.95,.03),E['marco'],.05)
    for s in 'lr': c=A3(M[s][0]); manilla(c,M[s][1],E,l=.06); cil(c+nz(M[s][1])*-.05,(SG[s]*.10,-.60,z-.08),.013,E['acero'],8)
    ro=h('calf_l',J['calf_l.head']); to=h('calf_l',J['foot_l.head']); d=nz(to-ro); n=nz(np.cross((1,0,0),d)); n=n if n@A3([0,-.6,1])>0 else -n; c=A3([0,*(to-d*.045+n*.092)[1:]]); cil(c-A3([.20,0,0]),c+A3([.20,0,0]),.048,E['tapiz'],16); x=-.29; o=A3([x,*ro[1:]]); cil(o-A3([.03,0,0]),o+A3([.03,0,0]),.07,E['hierro'],20); w=A3([x,*c[1:]]); tubo(o,w,E['marco'],.045); cil(w,c-A3([.19,0,0]),.016,E['acero'],10); tubo(o,(x,ro[1],.03),E['marco'],.05); tubo((x,ro[1],.03),(0,ro[1],.03),E['marco'],.05); pila(E,0,.98,L(0,.30,k),alto=1.3,n=10); return dict(az=68,el=16)
def sissy(k):
    E=equipo(); s_,b=L((4,4),(52,50),k); al=L(12,50,k); P=lados(lambda s:en_punta(SG[s]*.10,-.085,s,4,al,polo=(SG[s]*.05,-1,.1))); A=(A3(P['l'][0])+A3(P['r'][0]))/2
    lt=np.linalg.norm(J['calf_l.head']-J['thigh_l.head']); lc=np.linalg.norm(J['foot_l.head']-J['calf_l.head']); S,Bq=math.radians(s_),math.radians(b); cad=A+A3([0,-math.sin(S),math.cos(S)])*lc+A3([0,math.sin(Bq),math.cos(Bq)])*lt; po=A3([-.47,-.10,1.05])
    def m(h,R): return dict(r=((po[0],po[1],L(1.10,.86,k)),(0,0,-1),(-.4,.8,-.6)),l=brazo(h,'l',tron(R,D(14,60)),tron(R,D(32,95)),(0,1,-.2)))
    V,h,R,M=posar(m,P,cadera=cad,arriba=UP(-b),frente=(0,-1,0),cuello=(L(0,6,k),L(0,8,k)),hombro=0); viste('sissy',V); tubo((po[0],po[1],.03),(po[0],po[1],1.45),E['marco'],.045); tubo((po[0],-.45,.03),(po[0],.25,.03),E['marco'],.055); tubo((po[0]-.16,po[1],.03),(po[0]+.16,po[1],.03),E['marco'],.055); return dict(az=58,el=10)
def gemelos_de_pie(k):
    E=equipo(); zc=.12; al=L(-20,36,k); P=lados(lambda s:en_punta(SG[s]*.12,-.12,s,3,al,z=zc,polo=(SG[s]*.05,-1,0))); A=(A3(P['l'][0])+A3(P['r'][0]))/2; cad=A3([0,A[1]-.012,A[2]+math.sqrt(pierna(4)**2-.0004)])
    V,h,R,M=posar(lambda h,R:lados(lambda s:(hombro_de(h,s)+A3([SG[s]*.045,-.26,-.02]),(SG[s],0,0),(SG[s]*.6,-.2,-1))),P,cadera=cad,arriba=UP(2),frente=(0,-1,0),cuello=(0,0),hombro=.08); viste('gemelos_de_pie',V)
    caja((0,-.22,zc/2),(.52,.24,zc-.004),E['hierro'],bis=.01); yy=-.62
    for s in 'lr': q=hombro_de(h,s)+A3([-SG[s]*.055,-.02,.105]); caja(q,(.11,.26,.06),E['tapiz'],bis=.02); a=q+A3([0,-.10,.045]); tubo(a,(q[0],yy,1.62),E['marco'],.045); c=A3(M[s][0]); cil(c-A3([SG[s]*.06,0,0]),c+A3([SG[s]*.06,0,0]),.0165,E['goma'],12); cil(c-A3([SG[s]*.055,0,0]),a-A3([0,.0,.01]),.012,E['acero'],8)
    tubo((-.20,yy,1.62),(.20,yy,1.62),E['marco'],.06); tubo((0,yy,.03),(0,yy,1.62),E['marco'],.07); tubo((0,yy-.30,.03),(0,.25,.03),E['marco'],.06); tubo((-.32,.22,.03),(.32,.22,.03),E['marco'],.055); pila(E,0,yy-.22,L(0,.18,k)); return dict(az=128,el=9)
def gemelos_sentado(k):
    E=equipo(); z=.47; zc=.13; al=L(-18,32,k); P=lados(lambda s:en_punta(SG[s]*.125,-.50,s,3,al,z=zc,polo=(SG[s]*.05,-.4,1))); V,h,R,M=posar(lambda h,R:lados(lambda s:(lambda ro:((SG[s]*.10,ro[1]-.19,ro[2]+.225),(SG[s],0,0),(SG[s]*.7,.6,-.6)))(h('calf_'+s,J[f'calf_{s}.head']))),P,cadera=(0,-.02,z+.128),arriba=UP(6),frente=(0,-1,0),cuello=(-2,0),hombro=.04); viste('gemelos_sentado',V)
    asiento(E,z,.02,.34); caja((0,-.60,zc/2),(.44,.24,zc-.004),E['hierro'],bis=.01); ro=h('calf_l',J['calf_l.head']); q=V[(W0[:,[IX['thigh_l'],IX['thigh_r']]].sum(1)>.6)&(np.abs(V[:,1]-ro[1]-.07)<.05)]; zt=q[:,2].max()+.052; caja((0,ro[1]+.06,zt),(.44,.15,.075),E['tapiz'],bis=.025); c=(A3(M['l'][0])+A3(M['r'][0]))/2; cil(c-A3([.17,0,0]),c+A3([.17,0,0]),.0165,E['goma'],12); a=A3([0,ro[1]+.02,zt+.05]); tubo(a,c,E['marco'],.04); o=A3([0,-.92,zt-.02]); tubo(a+A3([0,-.02,0]),o,E['marco'],.05); w=(a+o)/2+A3([0,-.12,0]); cil(w-A3([.24,0,0]),w+A3([.24,0,0]),.022,E['acero'],12); [disco(w+A3([s*(.12+i*.05),0,0]),(1,0,0),E,.15,.042) for s in(1,-1) for i in range(2)]; tubo(o,(0,-.92,.03),E['marco'],.055); tubo((0,-.92,.03),(0,.10,.03),E['marco'],.055); [tubo((-.26,y,.025),(.26,y,.025),E['marco']) for y in(-.90,.08)]; return dict(az=58,el=12)
TODOS={f.__name__:f for f in(sentadilla,prensa,hack_smith,peso_muerto_rumano,hip_thrust,extension_espalda,bulgara,zancadas,step_ups,extension_cuadriceps,sissy,prensa_pies_bajos,curl_femoral_sentado,curl_femoral_tumbado,rumano_mancuernas,gemelos_de_pie,gemelos_sentado,gemelos_prensa)}
