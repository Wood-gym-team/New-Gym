# Pierna: máquinas, aductores y abductores, femorales, glúteo y gemelos
from ej_pierna import *
from ej_pierna import _prensa,_hack,_maquina_sentada
from ej_bisagra import _espalda,_manos_barra,_cruzados,_palmas,suave
from ej_core import en_cintura,ROD,LT
from ej_empuje2 import smith
_mb=lambda h,R:_manos_barra(_espalda(h))
_cint=lambda h,R:lados(lambda s:en_cintura(h,s))
def _tobillera(h,s,E,m='goma'): a=h('calf_'+s,J[f'foot_{s}.head']); d=nz(a-h('calf_'+s,J[f'calf_{s}.head'])); c=a-d*.075; cil(c-d*.026,c+d*.026,.064,E[m],20).name='correa'; return c
# ---------- máquinas
def prensa_pies_juntos(k): return _prensa(k,'prensa_pies_juntos',L(8,84,k),-.005,.062)
def prensa_un_pie(k): return _prensa(k,'prensa_un_pie',L(8,86,k),.045,.10,una=True)
def hack_pies_juntos(k): return _hack(k,'hack_pies_juntos',.075)
def extension_un_pie(k): E,V,h,R,ro=_maquina_sentada(k,'extension_un_pie',L(95,4,k),.085,otra=96); pila(E,0,.80,L(0,.30,k)); return dict(az=58,el=12)
def sentadilla_maquina_acostado(k):
    # acostado: el carro corre casi horizontal y los pies empujan una plataforma fija
    E=equipo(); inc=-80; r=A3(UP(inc)); n=A3([0,-r[2],r[1]]); A=A3([0,-.72,.60]); rod=L(8,104,k); ad=.12; x=.17; s0=math.sqrt(pierna(rod)**2-ad**2-(x-J['thigh_l.head'][0])**2); cad=A+r*s0-n*ad; P=lados(lambda s:((SG[s]*x,A[1],A[2]),n+A3([SG[s]*.22,0,0]),(SG[s]*.32,-.2,1),r))
    def m(h,R): return lados(lambda s:(lambda q:(q-r*.02+n*.245+A3([SG[s]*.03,0,0]),(SG[s],0,0),tuple(-r+A3([SG[s]*.5,0,0]))))(hombro_de(h,s)))
    V,h,R,M=posar(m,P,cadera=cad,arriba=r,frente=n,curva=(0,-2,-2),cuello=(0,2),hombro=.05); viste('sentadilla_maquina_acostado',V); mm=respaldo(E,cad,inc,largo=.98,ancho=.34,sep=.130,patas=False)
    for s in 'lr': q=hombro_de(h,s)-A3([SG[s]*.06,0,0])+r*.105; caja(q,(.10,.24,.055),E['tapiz'],ejes=[[1,0,0],n,r],bis=.02); c=A3(M[s][0]); cil(c-A3([SG[s]*.06,0,0]),c+A3([SG[s]*.06,0,0]),.0165,E['goma'],12); cil(c-A3([SG[s]*.055,0,0]),q+n*.10,.012,E['acero'],8)
    c=A-r*.132+n*.05; caja(c,(.62,.44,.03),E['hierro'],ejes=[[1,0,0],n,r],bis=.008); o=mm-n*.085; g=A3([0,-1,0.])
    for s in(1,-1):
        a=A3([s*.15,c[1]-.02,0]); f=lambda y:A3([s*.15,y,o[2]+(y-o[1])*r[2]/r[1]]); b=1.02; tubo(f(a[1]),f(b),E['marco'],.045); tubo((s*.15,a[1],.03),tuple(f(a[1])),E['marco'],.05); tubo((s*.15,b,.03),tuple(f(b)),E['marco'],.05)
    tubo((-.30,c[1]-.02,.025),(.30,c[1]-.02,.025),E['marco'],.05); tubo((-.30,1.02,.025),(.30,1.02,.025),E['marco'],.05); tubo((0,c[1]-.02,.025),(0,1.02,.025),E['marco'],.05); pila(E,0,1.22,L(.34,0,k)); return dict(az=68,el=12)
def prensa_horizontal(k):
    # acostado en el suelo: la barra de la Smith sube y baja recta sobre la planta de los pies
    E=equipo(); cad=A3([0,0,.135]); by=-.20; rod=L(10,84,k); x=.13; q=rad(L(0,30,k)); tp,dp=A3([0,math.cos(q),math.sin(q)]),A3([0,-math.sin(q),math.cos(q)]); y=by-float((tp*.055+dp*(TOB+.0175))[1]); z=cad[2]+math.sqrt(pierna(rod)**2-y*y-(x-J['thigh_l.head'][0])**2); bz=z+float((tp*.055+dp*(TOB+.0175))[2]); P=lados(lambda s:((SG[s]*x,y,z),tp+A3([SG[s]*.10,0,0]),(SG[s]*.16,1,.1),-dp))
    V,h,R,M=posar(_palmas,P,cadera=cad,arriba=(0,1,0),frente=(0,0,1),cuello=(4,8),hombro=0,abiertas=True); viste('prensa_horizontal',V); smith(E,by,bz,x=.66,alto=1.45,lado=-1); estera(E,-.35,.95); return dict(az=60,el=10)
def _abre(k,ident,a,fuera):
    # sentado: las piernas giran en la cadera; a = apertura de cada pierna al inicio y al final
    E=equipo(); z=.52; cad=A3([0,0,z+.133]); al=rad(L(*a,k)); u=lambda s:nz(A3([SG[s]*math.sin(al),-math.cos(al),.02])); V,h,R,M=posar(lambda h,R:lados(lambda s:((SG[s]*.265,.02,z+.06),(0,1,0),(SG[s]*.6,1,.1))),lambda h,R:lados(lambda s:pie(h,s,u(s),(SG[s]*math.sin(al)*.10,-math.cos(al)*.12,-1),u(s)+A3([0,0,.2]),pf=0)),cadera=cad,arriba=UP(-14),frente=(0,-1,0),curva=(0,-2,-2),cuello=(2,6),hombro=0); viste(ident,V)
    m=respaldo(E,cad,-14,largo=.84,sep=.130,ancho=.34,patas=False); caja((0,-.03,z-.035),(.36,.34,.07),E['tapiz'],bis=.02); tubo((0,0,.03),(0,0,z-.07),E['marco'],.07); tubo((0,-.34,.03),(0,.60,.03),E['marco'],.06); [tubo((-.30,y,.025),(.30,y,.025),E['marco']) for y in(-.32,.56)]; tubo(m+A3(UP(-14))*.05,(0,.42,.03),E['marco'],.055)
    for s in 'lr':
        g=SG[s]; U=u(s); lat=nz(np.cross(U,(0,0,1.)))*g; lat=lat if lat[0]*g>0 else -lat; ro=h('calf_'+s,J[f'calf_{s}.head']); w=(W0[:,IX['thigh_'+s]]>.6)&(np.abs((V-ro)@U+.09)<.05); e=((V[w]-ro)@(lat*fuera)).max(); c=ro-U*.09+lat*fuera*(e+.028); caja(c,(.19,.05,.13),E['tapiz'],ejes=[U,lat,[0,0,1]],bis=.02)
        o=A3([g*.10,-.02,z-.11]); b=c+lat*fuera*.035; q=A3([b[0],b[1],z-.11]); tubo(o,q,E['marco'],.04); tubo(q,b,E['marco'],.04); f=h('foot_'+s,J[f'foot_{s}.head']); p=f-A3([0,0,TOB+.016])+U*.05; caja(p,(.22,.11,.02),E['hierro'],ejes=[U,lat,[0,0,1]],bis=.005); t=A3([p[0],p[1],p[2]-.0]); e1=p+lat*(.075 if fuera>0 else -.075); tubo(e1,(e1[0],e1[1],z-.11),E['marco'],.03); tubo((e1[0],e1[1],z-.11),q,E['marco'],.03)
        manilla((g*.265,.02,z+.06),(0,1,0),E,l=.07); cil((g*.265,.08,z+.06),(g*.17,.08,z-.04),.012,E['acero'],8)
    pila(E,0,.80,L(0,.30,k)); return dict(az=30,el=16)
def aductor_maquina(k): return _abre(k,'aductor_maquina',(38,5),-1)
def abductor_maquina(k): return _abre(k,'abductor_maquina',(6,36),1) | dict(az=66,el=20)   # más de costado, para ver el glúteo medio
# ---------- de pie: una pierna trabaja y la otra sostiene
def _parado(h,s,ab,fl): return nz(A3([SG[s]*math.sin(rad(ab)),-math.sin(rad(fl)),-math.cos(rad(fl))*math.cos(rad(ab))]))
def _aduce(k,ident,manos):
    ab,fl=L(26,-13,k),6+13*math.sin(math.pi*min(1,k)*.5); x=-.05; cad=(x-J['thigh_r.head'][0]-.03,0,cadera_z(5,.03,.03)); u=lambda h:_parado(h,'l',ab,fl); P=lambda h,R:dict(r=plano(x-.03,.03,'r',6),l=pie(h,'l',u(h),nz(u(h)+A3([0,.05,0])),(0,-1,0),pf=2)); V,h,R,M=posar(manos,P,cadera=cad,arriba=UP(2),frente=(0,-1,0),cuello=(2,3),hombro=.04); viste(ident,V); return equipo(),V,h,R,M
def aduccion_polea(k):
    q=A3([.60,-.16,1.06]); E,V,h,R,M=_aduce(k,'aduccion_polea',lambda h,R:dict(l=(q,(0,-1,0),(.3,.1,-1)),r=en_cintura(h,'r'))); c=_tobillera(h,'l',E); t=A3([1.02,-.10,.12]); polea(t,(0,1,0),E); d=nz(t-c); cil(c+d*.06,c+d*.12,.014,E['acero'],8); cable(c+d*.11,t,E); pila(E,1.26,-.10,L(0,.22,k),giro=90); tubo((1.02,-.10,.06),(1.26,-.10,.06),E['marco'],.05); tubo((1.20,-.10,q[2]),(.60,-.10+.10,q[2]),E['marco'],.035); cil(q-A3([0,.08,0]),q+A3([0,.17,0]),.0165,E['goma'],12); tubo((1.26,-.40,.03),(1.26,.20,.03),E['marco'],.06); return dict(az=-14,el=9)
def aduccion_banda(k):
    E,V,h,R,M=_aduce(k,'aduccion_banda',_cint); c=_tobillera(h,'l',E,'banda'); t=A3([1.10,-.06,.14]); tubo((1.10,-.06,.03),(1.10,-.06,1.55),E['marco'],.07); tubo((1.10,-.38,.03),(1.10,.26,.03),E['marco'],.06); tubo((.86,-.06,.03),(1.34,-.06,.03),E['marco'],.06); cil(t-A3([0,0,.03]),t+A3([0,0,.03]),.055,E['banda'],16); [tubo(c+A3([0,s*.045,0]),t+A3([0,s*.045,0]),E['banda'],.016) for s in(1,-1)]; return dict(az=-10,el=9)
def caminata_monstruo(k):
    # un paso de lado visto con el cuerpo al centro: primero sale un pie y después lo sigue el otro; k = 0 y 1 son el mismo cuadro
    E=equipo(); t=k%1; a=suave(min(1,t*2)); b=suave(max(0,t*2-1)); w=.17+.10*(a-b); z=dict(l=.05*math.sin(math.pi*min(1,t*2)),r=.05*math.sin(math.pi*max(0,t*2-1))); A,_=agachado(42,18,24,x=w,g=6,y=.03); P=lados(lambda s:plano(SG[s]*w,.03,s,6,z=z[s],polo=(SG[s]*.16,-1,0))); V,h,R,M=posar(_cint,P,cuello=(-3,-5),hombro=.03,**A); viste('caminata_monstruo',V); c={s:_tobillera(h,s,E,'banda') for s in 'lr'}; [tubo(c['l']+A3([0,q*.05,0]),c['r']+A3([0,q*.05,0]),E['banda'],.018) for q in(1,-1)]; return dict(az=152,el=8)   # desde atrás: así se ve el glúteo, que es el que trabaja
def patada_gluteo_polea(k):
    E=equipo(); inc=L(12,20,k); fl=L(24,-18,k); x=-.05; q=A3([0,-.50,1.12]); u=nz(A3([.02,-math.sin(rad(fl)),-math.cos(rad(fl))])); P=lambda h,R:dict(r=plano(x-.03,.03,'r',6),l=pie(h,'l',u,nz(u+A3([0,L(.06,.24,k),0])),(0,-1,0),pf=L(0,-14,k))); V,h,R,M=posar(lambda h,R:lados(lambda s:(q+A3([SG[s]*.17,0,0]),(SG[s],0,0),(SG[s]*.3,1,-.5))),P,cadera=(x-J['thigh_r.head'][0]-.03,L(.05,.03,k),cadera_z(5,.02,.03)),arriba=UP(inc),frente=(0,-1,0),cuello=(-2,-4),hombro=.05); viste('patada_gluteo_polea',V)
    c=_tobillera(h,'l',E); t=A3([.10,-.72,.12]); d=nz(t-c); cil(c+d*.06,c+d*.12,.014,E['acero'],8); cable(c+d*.11,t,E); polea(t,(1,0,0),E); pila(E,0,-1.0,L(0,.26,k)); tubo((0,-.72,.06),(0,-1.0,.06),E['marco'],.05); tubo((-.10,-.72,.06),(.12,-.72,.06),E['marco'],.04); cil(q-A3([.26,0,0]),q+A3([.26,0,0]),.0165,E['goma'],12); [tubo((s*.155,-1.0,q[2]),(s*.155,q[1],q[2]),E['marco'],.035) for s in(1,-1)]; return dict(az=122,el=10)
def patada_gluteo_suelo(k):
    E=equipo(); zc=ROD+LT; inc=73; a=rad(L(90,8,k)); u=nz(A3([.02,math.cos(a),-math.sin(a)])); f=nz(A3([0,math.sin(a),math.cos(a)+.135*(1-k)])); dn=A3([0,0,-1.]); at=A3([0,1,.135])
    P=lambda h,R:dict(r=pie(h,'r',dn,at,(0,-1,0),pf=52),l=pie(h,'l',u,f,tuple(-f) if k<0 else tuple(nz(u*1.-f*.6)),pf=L(52,6,k)))
    V,h,R,M=posar(lambda h,R:lados(lambda s:(lambda q:((q[0]+SG[s]*.015,q[1]-.045,.040-.0),(SG[s],.1,0),(SG[s]*.1,1,.2),(SG[s]*.10,-1,0)))(hombro_de(h,s))),P,cadera=(0,0,zc),arriba=UP(inc),frente=(0,-math.cos(rad(inc)),-math.sin(rad(inc))),cuello=(-4,-8),hombro=.02,abiertas=True); viste('patada_gluteo_suelo',V); estera(E,-.85,.55); return dict(az=74,el=10)
def curl_femoral_de_pie(k):
    E=equipo(); zp=.05; inc=16; ro_=rad(L(5,100,k)); u=nz(A3([.015,-.07,-1])); at=A3([0,1,-.07]); f=u*math.cos(ro_)+nz(at)*math.sin(ro_); q=A3([0,-.44,1.17]); P=lambda h,R:dict(r=plano(-.10,.0,'r',5,z=zp),l=pie(h,'l',u,f,(0,-1,0),pf=5))
    V,h,R,M=posar(lambda h,R:lados(lambda s:(q+A3([SG[s]*.21,0,0]),(SG[s]*.2,-.4,1),(SG[s]*.7,.8,.1))),P,cadera=(0,.02,zp+cadera_z(6,.02,.0)),arriba=UP(inc),frente=(0,-1,0),cuello=(-2,-4),hombro=.05); viste('curl_femoral_de_pie',V)
    ro=h('calf_l',J['calf_l.head']); w=(W0[:,[IX['thigh_l'],IX['thigh_r']]].sum(1)>.7)&(np.abs(V[:,2]-ro[2]-.12)<.06); yf=V[w][:,1].min(); caja((0,yf-.032,ro[2]+.12),(.38,.055,.17),E['tapiz'],bis=.02); y=-.42; tubo((0,yf-.06,ro[2]+.12),(0,y,ro[2]+.12),E['marco'],.05); tubo((0,y,.03),(0,y,1.17),E['marco'],.07); tubo((-.21,y-.02,1.17),(.21,y-.02,1.17),E['marco'],.045); caja((-.12,.0,zp/2),(.28,.44,zp-.004),E['hierro'],bis=.01); tubo((0,-.60,.03),(0,.20,.03),E['marco'],.06); [tubo((-.28,v,.025),(.28,v,.025),E['marco'],.05) for v in(-.60,)]
    for s in 'lr': manilla(M[s][0],M[s][1],E)
    to=h('calf_l',J['foot_l.head']); d=nz(to-ro); n=nz(np.cross((1,0,0),d)); n=n if n@A3([0,1,1.])>0 else -n; c=to-d*.045+n*.092; cil(c-A3([.07,0,0]),c+A3([.09,0,0]),.046,E['tapiz'],16); xx=ro[0]+.145; o=A3([xx,*ro[1:]]); cil(o-A3([.02,0,0]),o+A3([.04,0,0]),.06,E['hierro'],20); v=A3([xx,*c[1:]]); tubo(o,v,E['marco'],.035); cil(v,c+A3([.08,0,0]),.014,E['acero'],10); tubo(o+A3([.02,0,0]),(o[0]+.02,y,o[2]),E['marco'],.04); tubo((o[0]+.02,y,o[2]),(0,y,o[2]),E['marco'],.04); pila(E,0,-.74,L(0,.28,k)); return dict(az=112,el=9)
# ---------- femorales sin máquina de curl
def _boca_arriba(k,ident,ab,rod,ztob,pf,manos=_palmas,cu=((6,8),(12,14))):
    # hombros en el suelo, cadera arriba y talones apoyados a la altura ztob; ab = inclinación del tronco
    ztob=L(*ztob,k); an=rad(L(*ab,k)); up=A3([0,math.cos(an),math.sin(an)]); fr=A3([0,-math.sin(an),math.cos(an)]); S=(.42,.125); cad=A3([0,S[0],S[1]])-up*.48; r=L(*rod,k); x=.095
    for i in range(6):
        dy=math.sqrt(pierna(r)**2-(cad[2]-ztob)**2); q=rad(L(*pf,k)); P=lados(lambda s:((SG[s]*x,cad[1]-dy,ztob),(SG[s]*.10,-math.sin(q),math.cos(q)),(SG[s]*.10,-.2,1),(0,math.cos(q),math.sin(q)))); V,h,R,M=posar(manos,P,n=2,calla=i<5,cadera=cad,arriba=up,frente=fr,cuello=L(cu[0],cu[1],k),hombro=0,abiertas=True); c=(hombro_de(h,'l')+hombro_de(h,'r'))/2; cad=cad+A3([0,S[0]-c[1],S[1]-c[2]])
    viste(ident,V); return V,h,R,M,A3([0,cad[1]-dy,ztob])
def curl_femoral_balon(k): E=equipo(); Rb=.27; V,h,R,M,t=_boca_arriba(k,'curl_femoral_balon',(-21,-37),(5,84),(2*Rb+.062,2*Rb+.066),(8,24),cu=((10,14),(20,26))); esfera((0,t[1]+.01,Rb),Rb,E['tapiz'],40); estera(E,-.20,.86); return dict(az=70,el=10)
def curl_femoral_deslizante(k): E=equipo(); V,h,R,M,t=_boca_arriba(k,'curl_femoral_deslizante',(-9,-30),(16,92),(.088,.122),(12,46)); [disco((SG[s]*.095,t[1]+.015,.014),(0,0,1),E,.10,.016) for s in 'lr']; return dict(az=70,el=12)
def _rodilla_fija(k,ident,ro,a,manos,pie_dir,alza=0,**kw):
    # canilla quieta y horizontal; el cuerpo cae en bloque desde la rodilla
    a=rad(a); lt=float(np.linalg.norm(J['calf_l.head']-J['thigh_l.head'])); jo=abs(J['thigh_l.head'][0]); cad=A3([0,ro[1]-math.sin(a)*lt,ro[2]+math.cos(a)*lt]); dz=J['thigh_l.head'][2]-J['pelvis.head'][2]
    u=nz(A3([0,math.sin(a),-math.cos(a)])); P=lambda h,R:lados(lambda s:pie(h,s,u,(0,1,alza),(0,-1,.01) if a<.2 else (0,-math.cos(a),-math.sin(a)),pf=pie_dir)); V,h,R,M=posar(manos,P,cadera=cad,arriba=UP(math.degrees(a)),frente=(0,-math.cos(a),-math.sin(a)),cuello=(0,0),hombro=.06,**kw); viste(ident,V); return V,h,R,M
def glute_ham(k):
    E=equipo(); z=.80; V,h,R,M=_rodilla_fija(k,'glute_ham',(0,0,z),L(2,84,k),_cruzados,4); ro=h('calf_l',J['calf_l.head']); to=h('calf_l',J['foot_l.head']); rp=.095; [cil((s*.10-.085,ro[1]-.035,ro[2]-.062-rp),(s*.10+.085,ro[1]-.035,ro[2]-.062-rp),rp,E['tapiz'],28) for s in(1,-1)]; zb=ro[2]-.062-rp
    [cil((-.19,to[1]-.05,to[2]+g*.105),(.19,to[1]-.05,to[2]+g*.105),.045,E['tapiz'],16) for g in(1,-1)]; f=to[1]+.128; caja((0,f+.012,to[2]-.05),(.44,.025,.30),E['hierro'],bis=.008); tubo((0,ro[1]-.035,.03),(0,ro[1]-.035,zb-.06),E['marco'],.07); tubo((0,f+.05,.03),(0,f+.05,to[2]+.08),E['marco'],.06); tubo((0,ro[1]-.40,.03),(0,f+.12,.03),E['marco'],.06); [tubo((-.30,y,.025),(.30,y,.025),E['marco'],.05) for y in(ro[1]-.38,f+.10)]; [tubo((s*.21,to[1]-.05,to[2]-.105),(s*.21,to[1]-.05,to[2]+.105),E['marco'],.03) for s in(1,-1)]; [tubo((s*.21,to[1]-.05,to[2]),(s*.21,f+.01,to[2]),E['marco'],.03) for s in(1,-1)]; return dict(az=66,el=9)
def curl_nordico(k):
    m=lambda h,R:lados(lambda s:brazo(h,s,tron(R,(.22,-.35,-1),s),tron(R,(.02,-1,.55),s),tron(R,(1,.2,.1),s)))
    E=equipo(); V,h,R,M=_rodilla_fija(k,'curl_nordico',(0,0,ROD),L(4,52,k),m,52,.135,abiertas=True); to=h('calf_l',J['foot_l.head']); estera(E,-.95,.22); caja((0,-.02,.0),(.40,.26,.0),E['goma']) if 0 else None; c=A3([0,to[1]-.05,to[2]+.107]); cil(c-A3([.26,0,0]),c+A3([.26,0,0]),.046,E['tapiz'],18)
    for s in(1,-1): tubo((s*.28,c[1],.03),(s*.28,c[1],c[2]+.02),E['marco'],.045); tubo((s*.28,c[1]-.18,.025),(s*.28,c[1]+.26,.025),E['marco'],.045)
    tubo((-.28,c[1]+.24,.025),(.28,c[1]+.24,.025),E['marco'],.045); return dict(az=66,el=9)
# ---------- gemelos: la punta queda fija en el borde y el talón sube y baja
def _puntas(k,ident,manos,zc,al=(-20,36),x=.12,y=-.12,una=False,inc=2,hom=.05,yc=None,**kw):
    al=L(*al,k); P=lados(lambda s:en_punta(SG[s]*x,y,s,3,al,z=zc,polo=(SG[s]*.05,-1,0))); A=(A3(P['l'][0])+A3(P['r'][0]))/2; cad=A3([0,A[1]-.012,A[2]+math.sqrt(pierna(4)**2-.0004)])
    if una: A=A3(P['l'][0]); cad=A3([A[0]-J['thigh_l.head'][0]+.02,*cad[1:]]); P0=P; P=lambda h,R:dict(l=P0['l'],r=pie(h,'r',(-.03,.06,-1),(0,1.,-.55),(0,-1,0),pf=25))
    V,h,R,M=posar(manos,P,cadera=cad,arriba=UP(inc),frente=(0,-1,0),cuello=(0,0),hombro=hom,**kw); viste(ident,V); return V,h,R,M
def _step(E,y,zc,x=0,w=.62): caja((x,y-.11,zc/2),(w,.26,zc-.004),E['marco'],bis=.012); caja((x,y-.11,zc-.010),(w-.02,.24,.016),E['goma'],bis=.005)
def gemelos_smith(k): E=equipo(); V,h,R,M=_puntas(k,'gemelos_smith',_mb,.12); b=_espalda(h); _step(E,-.12,.12); smith(E,b[1],b[2],x=.66,alto=1.95); return dict(az=52,el=9)
def gemelos_barra(k): E=equipo(); V,h,R,M=_puntas(k,'gemelos_barra',_mb,.05,al=(-13,36),x=.085); disco((0,-.20,.025),(0,0,1),E,.215,.046); barra(_espalda(h),(1,0,0),E); return dict(az=56,el=9)
_cuelga=lambda s_=.24:lambda h,R:lados(lambda s:brazo(h,s,(SG[s]*s_,0,-1),(SG[s]*.09,-.05,-1),(0,1,-.06)))
def gemelos_mancuernas(k): E=equipo(); V,h,R,M=_puntas(k,'gemelos_mancuernas',_cuelga(),.12); _step(E,-.12,.12); mancuernas(M,E); return dict(az=60,el=9)
def gemelos_mancuerna(k):
    E=equipo(); po=A3([-.37,-.30,0]); V,h,R,M=_puntas(k,'gemelos_mancuerna',lambda h,R:dict(l=_cuelga()(h,R)['l'],r=((po[0],po[1],L(1.16,1.22,k)),(0,0,-1),(-.5,.8,-.2))),.12,una=True); _step(E,-.12,.12,x=.06,w=.50); mancuernas(M,E,'l'); tubo((*po[:2],.03),(*po[:2],1.60),E['marco'],.036); tubo((po[0],po[1]-.28,.03),(po[0],po[1]+.28,.03),E['marco'],.05); tubo((po[0]-.22,po[1],.03),(po[0]+.12,po[1],.03),E['marco'],.05); return dict(az=52,el=9)
def gemelos_burro(k):
    # tronco adelante, manos en la barra; el cojín empuja sobre la cadera
    E=equipo(); al=L(-20,36,k); P=lados(lambda s:en_punta(SG[s]*.12,-.06,s,3,al,z=.13,polo=(SG[s]*.05,-1,0))); A=(A3(P['l'][0])+A3(P['r'][0]))/2; cad=A3([0,A[1]+.01,A[2]+math.sqrt(pierna(4)**2-.0003)]); inc=82
    V,h,R,M=posar(lambda h,R:lados(lambda s:(A3([SG[s]*.21,-.70,.74]),(SG[s],0,0),(SG[s]*.4,.5,-1))),P,cadera=cad,arriba=UP(inc),frente=(0,-math.cos(rad(inc)),-math.sin(rad(inc))),cuello=(-5,-9),hombro=.05); viste('gemelos_burro',V)
    _step(E,-.06,.13,w=.56); cil((-.31,-.70,.74),(.31,-.70,.74),.0165,E['goma'],12); tubo((0,-.86,.03),(0,-.86,.74),E['marco'],.07); tubo((0,-.86,.74),(0,-.70,.74),E['marco'],.05); w=(W0[:,IX['pelvis']]>.5)&(np.abs(V[:,1]-cad[1]+.06)<.05); zt=V[w][:,2].max()+.036; c=A3([0,cad[1]-.06,zt]); caja(c,(.40,.17,.07),E['tapiz'],bis=.025); o=A3([0,.62,1.10]); tubo(c+A3([0,0,.055]),o,E['marco'],.05); caja(c+A3([0,0,.045]),(.10,.12,.03),E['hierro']); tubo((0,.62,.03),(0,.62,1.14),E['marco'],.06); cil(o-A3([.05,0,0]),o+A3([.05,0,0]),.045,E['hierro'],18); tubo((0,-.86,.03),(0,.95,.03),E['marco'],.06); [tubo((-.28,y,.025),(.28,y,.025),E['marco'],.05) for y in(-.84,.62)]; pila(E,0,.90,L(0,.16,k),alto=1.2,n=9); return dict(az=66,el=9)
def _sentado_puntas(k,ident,manos,una=False,z=.47,zc=.13):
    E=equipo(); al=L(-18,32,k); P=lados(lambda s:en_punta(SG[s]*.125,-.50,s,3,al,z=zc,polo=(SG[s]*.05,-.4,1)))
    if una: P['r']=plano(-.15,-.44,'r',8,polo=(-.1,-.4,1))
    V,h,R,M=posar(manos,P,cadera=(0,-.02,z+.128),arriba=UP(5),frente=(0,-1,0),cuello=(-2,0),hombro=.05); viste(ident,V); ro=h('calf_l',J['calf_l.head']); w=(W0[:,IX['thigh_l']]>.6)&(np.abs(V[:,1]-ro[1]-.08)<.04); return E,V,h,R,M,ro,V[w][:,2].max()
def _sobre_muslo(h,s,y=.08,z=.115): return h('thigh_'+s,J[f'calf_{s}.head']+A3([0,-z,y]))
def gemelos_sentado_barra(k):
    m=lambda h,R:par(lambda s:(_sobre_muslo(h,'l')*A3([0,1,1])+A3([s*.27,0,0]),(s,0,0),(s*.5,.9,-.4))); E,V,h,R,M,ro,zt=_sentado_puntas(k,'gemelos_sentado_barra',m); c=medio_(M); barra(c,(1,0,0),E,discos=((.18,.045),)); cil(c-A3([.16,0,0]),c+A3([.16,0,0]),.036,E['tapiz'],18); _step(E,-.50,.13); banco(E,.47,-.10,.85); return dict(az=54,el=12)
def medio_(M): return (A3(M['l'][0])+A3(M['r'][0]))/2
def gemelos_sentado_mancuerna(k):
    g=lambda h:_sobre_muslo(h,'l',z=.12)
    m=lambda h,R:dict(l=(g(h),(1,0,0),(.2,.8,-1)),r=(h('thigh_r',J['thigh_r.head']+A3([-.02,-.105,-.19])),(1,.1,0),(-.2,.9,-.6),(.1,-1,.1))); E,V,h,R,M,ro,zt=_sentado_puntas(k,'gemelos_sentado_mancuerna',m,una=True); mancuerna(M['l'][0],(1,0,0),E); _step(E,-.50,.13,x=.13,w=.26); banco(E,.47,-.10,.85); return dict(az=48,el=12)
def gemelos_prensa_maquina(k):
    # sentado con las piernas estiradas: la plataforma se aleja al empujar con las puntas
    E=equipo(); z=.52; cad=A3([0,0,z+.133]); u=nz(A3([0,-1,-.06])); pf=L(-20,36,k); V,h,R,M=posar(lambda h,R:lados(lambda s:((SG[s]*.265,-.03,z+.05),(0,1,0),(SG[s]*.6,1,.1))),lambda h,R:lados(lambda s:pie(h,s,nz(u+A3([SG[s]*.02,0,.05])),nz(u+A3([SG[s]*.01,0,-.045])),(0,0,1),pf=pf,dedos=max(0,pf)*.75)),cadera=cad,arriba=UP(-16),frente=(0,-1,0),curva=(0,-2,-2),cuello=(2,6),hombro=0); viste('gemelos_prensa_maquina',V)
    m=respaldo(E,cad,-16,largo=.84,sep=.130,ancho=.34,patas=False); caja((0,-.04,z-.035),(.40,.40,.07),E['tapiz'],bis=.02); tubo((0,0,.03),(0,0,z-.07),E['marco'],.07); tubo(m+A3(UP(-16))*.05,(0,.42,.03),E['marco'],.055); b=h('foot_l',J['ball_l.head']); q=V[(W0[:,IX['ball_l']]+W0[:,IX['foot_l']]>.5)]; yp=q[:,1].min()-.014; caja((0,yp,b[2]+.04),(.46,.028,.24),E['hierro'],bis=.008); w=A3([0,yp-.03,b[2]+.02]); zr=.16; tubo(w,(0,yp-.03,zr),E['marco'],.055); caja((0,yp-.03,zr),(.10,.14,.08),E['hierro'],bis=.01); tubo((0,-1.22,zr-.07),(0,.44,zr-.07),E['marco'],.06); [tubo((-.28,y,.03),(.28,y,.03),E['marco'],.055) for y in(-1.20,.42)]; [tubo((0,y,.03),(0,y,zr-.07),E['marco'],.05) for y in(-1.20,.42)]
    for s in(1,-1): manilla((s*.265,-.03,z+.05),(0,1,0),E,l=.07); cil((s*.265,.03,z+.05),(s*.20,.03,z-.05),.012,E['acero'],8)
    pila(E,0,.80,L(0,.14,k)); return dict(az=66,el=11)
TODOS={f.__name__:f for f in(prensa_pies_juntos,prensa_un_pie,hack_pies_juntos,extension_un_pie,sentadilla_maquina_acostado,prensa_horizontal,aductor_maquina,abductor_maquina,aduccion_polea,aduccion_banda,caminata_monstruo,patada_gluteo_polea,patada_gluteo_suelo,curl_femoral_de_pie,curl_femoral_balon,curl_femoral_deslizante,glute_ham,curl_nordico,gemelos_smith,gemelos_barra,gemelos_mancuernas,gemelos_mancuerna,gemelos_burro,gemelos_sentado_barra,gemelos_sentado_mancuerna,gemelos_prensa_maquina)}
CICLO={'caminata_monstruo':(0,.5)}
