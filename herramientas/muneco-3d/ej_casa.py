# Ejercicios para la casa con el propio cuerpo. Usa las piezas de los otros ej_*.py
from ej_abdomen import *
from ej_abdomen import _tum,_palma,_hombros_en,_ap,ZL
from ej_empuje2 import _flexion
from ej_sentadilla import _sent,_hm,_paso,_cint
from ej_pierna2 import _puntas,_step
from ej_bisagra import _palmas
def silla(E,x,y,z,ancho=.44,fondo=.42,alto=.40,hacia=0):
    # silla firme: `hacia` = grados que gira el respaldo desde el lado de atrás (+y); alto=0 es una banqueta
    q=rad(hacia); a=A3([math.cos(q),math.sin(q),0]); b=A3([-math.sin(q),math.cos(q),0]); o=A3([x,y,0.]); u=A3([0,0,1.])
    caja(o+u*(z-.022),(ancho,fondo,.044),E['tapiz'],ejes=[a,b,u],bis=.014)
    for i in(1,-1):
        for j in(1,-1): p=o+a*i*(ancho/2-.025)+b*j*(fondo/2-.025); tubo(p,p+u*(z-.04),E['marco'],.032)
        if alto: p=o+a*i*(ancho/2-.025)+b*(fondo/2-.012); tubo(p+u*(z-.04),p+u*(z+alto)+b*.04,E['marco'],.032)
    if alto: caja(o+b*(fondo/2+.018)+u*(z+alto-.09),(ancho-.03,.03,.17),E['tapiz'],ejes=[a,b,u],bis=.01)
def muro(E,x=None,y=None,a=(-.8,.4),alto=1.95,g=.05):
    # pared: de lado (x fijo) o de frente (y fijo); a = desde dónde hasta dónde
    m=mat('muro','#5C6068',.95)
    if x is not None: caja((x,(a[0]+a[1])/2,alto/2),(g,a[1]-a[0],alto),m,bis=.006)
    else: caja(((a[0]+a[1])/2,y,alto/2),(a[1]-a[0],g,alto),m,bis=.006)
def flexiones(k): return _flexion(k,'flexiones',.32,-.195,(15.6,3.2))[1]
def flexiones_rodillas(k):
    # línea recta de hombros a rodillas: el cuerpo gira en las rodillas
    E=equipo(); a=rad(L(34.2,12,k)); up=A3([0,-math.cos(a),math.sin(a)]); fr=A3([0,-math.sin(a),-math.cos(a)]); K=A3([0,.56,ROD+.012]); cad=K+up*LT
    V,h,R,M=posar(par(lambda s:((s*.32,-.165,.002+.012),(s,0,0),(s*.75,.75,.35),(0,-1,0))),lambda h,R:lados(lambda s:pie(h,s,-up,(0,1,.135),(0,-math.sin(a),-math.cos(a)),pf=52)),cadera=cad,arriba=up,frente=fr,curva=(0,0,0),cuello=(4,6),hombro=L(.06,0,k),abiertas=True); viste('flexiones_rodillas',V); estera(E,-.62,1.10); return dict(az=62,el=15)
def flexiones_pared(k):
    # como una flexión, pero de pie: el cuerpo gira en la punta de los pies hacia la pared
    E=equipo(); g=L(73,64,k); a=rad(g); Y=-.86; P=lados(lambda s:en_punta(SG[s]*.10,-.06,s,4,L(0,26,k)+3,polo=(0,-1,-.1))); t=(A3(P['l'][0])+A3(P['r'][0]))/2; up=A3([0,-math.cos(a),math.sin(a)]); fr=A3([0,-math.sin(a),-math.cos(a)]); cad=t+up*math.sqrt(pierna(3)**2-.0001)
    V,h,R,M=posar(par(lambda s:((s*.30,Y+.002,1.33),(s,0,.12),(s*.7,.35,-.7),(-s*.12,0,1))),P,cadera=cad,arriba=up,frente=fr,curva=(0,0,0),cuello=(4,6),hombro=L(.06,0,k),abiertas=True); viste('flexiones_pared',V); muro(E,y=Y-.027,a=(-.62,.42),alto=1.85); return dict(az=80,el=5)
def plancha_hombros(k):
    # plancha con brazos estirados: una mano toca el hombro contrario y la cadera no se mueve
    E=equipo(); t=suave(k); a=rad(17); P=lados(lambda s:en_punta(SG[s]*.21,1.0,s,2,73,polo=(0,-.2,-1))); c=(A3(P['l'][0])+A3(P['r'][0]))/2; up=A3([0,-math.cos(a),math.sin(a)]); fr=A3([0,-math.sin(a),-math.cos(a)]); cad=c+up*math.sqrt(pierna(3)**2-.10**2)+A3([L(0,.035,t),0,0])
    def m(h,R):
        q=hombro_de(h,'l'); p0=A3([-.20,q[1]-.03,.002]); p1=q+A3([-.075,-.05,-.085]); g=p0*(1-t)+p1*t+A3([0,-.03,0])*math.sin(math.pi*t)
        return dict(l=((.20,q[1]-.03,.002),(1,0,0),(.6,1,.2),(0,-1,0)),r=(tuple(g),tuple(va((-1,0,0),(-.1,-.75,-.65),t)),tuple(L((-.6,1,.2),(-.9,.3,-.8),t)),tuple(va((0,-1,0),(.95,-.05,.30),t))))
    V,h,R,M=posar(m,P,cadera=cad,arriba=up,frente=fr,curva=(0,0,0),cuello=(4,6),hombro=dict(l=.06,r=L(.06,.12,t)),abiertas=True); viste('plancha_hombros',V); return dict(az=74,el=3)
def zancada_atras_sin_peso(k):
    y0=-.36; cy,cz=L((y0+.005,cadera_z(5,.005,.0)),(y0+.36,.505),k); u=suave(k); al=.07*math.sin(math.pi*k)
    P=dict(l=((.11,y0,TOB),abierto(1,5),(.16,-1,0)),r=en_punta(-.11,L(y0-.115,y0+.77,u),'r',5,L(0,62,min(1,k*1.4)),z=al,polo=(-.12,-1,-.2))); _paso('zancada_atras_sin_peso',_cint,P,cadera=(0,cy,cz),arriba=UP(L(1,9,k))); return dict(az=64,el=9)
def bulgara_sin_peso(k):
    E=equipo(); inc=L(8,20,k); zb=.42; cy,cz=L((.10,.84),(.13,.545),k); q=rad(L(42,8,k)); f=A3([0,math.cos(q),-math.sin(q)]); at=(tuple(A3([-.10,.78,zb-.032-.051*k+.07*k*k])-f*.19),tuple(f),(-.10,-1,-.6),(0,-math.sin(q),-math.cos(q)),0)
    _paso('bulgara_sin_peso',_cint,dict(l=plano(.10,-.24,'l',6,polo=(.16,-1,0)),r=at),cadera=(0,cy,cz),arriba=UP(inc),cuello=(-2,-4)); silla(E,-.10,.785,zb); return dict(az=60,el=11)
def subida_silla(k):
    E=equipo(); zc=.42; inc=L(20,2,k); cy,cz=L((-.02,.875),(-.40,zc+cadera_z(6,.03,.0)),k); u=suave(max(0,min(1,(k-.15)/.85))); q=rad(38*math.sin(math.pi*u))
    P=lambda h,R:dict(l=plano(.10,-.42,'l',5,z=zc,polo=(.16,-1,0)),r=al_alcance(h,'r',((-.10,L(.10,-.42,max(0,(u-.36)/.64)),L(TOB,zc+TOB,min(1,u*2.1))+.09*math.sin(math.pi*u)),(-.08,-math.cos(q),-math.sin(q)),(-.14,-1,0),(0,-math.sin(q),math.cos(q)))))
    _paso('subida_silla',_cint,P,cadera=(0,cy,cz),arriba=UP(inc),cuello=(-2,-4)); silla(E,0,-.47,zc,ancho=.46,fondo=.44,hacia=180); return dict(az=70,el=11)
def _juntas(h,R): p=h('spine_03',A3([0,-.250,1.30])); return par(lambda s:((p[0]-s*.026,p[1],p[2]),tuple(R['spine_03']@A3([0,-1,-.25])),(s*.9,.1,-.8),tuple(R['spine_03']@A3([0,-.25,1]))))
def sentadilla_abierta_sin_peso(k): _sent(k,'sentadilla_abierta_sin_peso',_hm,_juntas,th=84,inc=(2,22),x=.33,g=32,ym=.0,ab=True,hom=.05); return dict(az=30,el=9)
def peso_muerto_una_pierna_sin_peso(k):
    E=equipo(); inc=L(3,74,k); rod=L(8,17,k); cy=L(.03,.135,k); cad=(-.045,cy,cadera_z(rod,cy-.03,.0)); a=rad(L(-6,70,k)); u=A3([0,math.sin(a),-math.cos(a)]); b_=a+.74*(1-min(1,k*1.6)); f=A3([0,math.sin(b_),-math.cos(b_)])
    P=lambda h,R:dict(l=plano(.06,.03,'l',6),r=pie(h,'r',u,nz(f+A3([0,.10,0])),(0,-math.cos(a),-math.sin(a)),pf=L(2,14,k))); m=lambda h,R:lados(lambda s:_palma(h,s,esp((L(.27,.03,k),L(-.10,-.02,k),-1),s),esp((L(.08,.02,k),L(-.10,-.10,k),-1),s),(SG[s]*L(0,1,k)*.8,L(1,.5,k),0)))
    V,h,R,M=posar(m,P,cadera=cad,arriba=UP(inc),frente=(0,-1,0),cuello=L((0,0),(-7,-9),k),hombro=.02,abiertas=True); viste('peso_muerto_una_pierna_sin_peso',V); return dict(az=74,el=9)
def puente_pies_elevados(k):
    # hombros y talones no se mueven: la cadera sube hasta la línea de hombros a rodillas
    E=equipo(); ab=L(0,-38,k); an=rad(ab); up=A3([0,math.cos(an),math.sin(an)]); fr=A3([0,-math.sin(an),math.cos(an)]); S=(.42,L(.125,.170,k)); q=rad(L(24,30,k)); P=lados(lambda s:((SG[s]*.095,-.66,.518),(SG[s]*.10,-math.sin(q),math.cos(q)),(SG[s]*.10,-.2,1),(0,math.cos(q),math.sin(q))))
    V,h,R,M=_hombros_en(S,_palmas,P,cadera=A3([0,*S])-up*.48,arriba=up,frente=fr,curva=(0,0,0),cuello=L((6,8),(15,18),k),hombro=0,abiertas=True); viste('puente_pies_elevados',V); estera(E,-.25,.86); silla(E,0,-.80,.42,alto=0); return dict(az=68,el=12)
_al_muro=lambda zm:lambda h,R:dict(r=((-.558,-.20,zm),(0,1,.35),(-.5,.5,-1),(0,-.35,1)),l=_palma(h,'l',(.24,0,-1),(.09,-.05,-1),(0,1,-.06)))
def gemelos_sin_peso(k): E=equipo(); _puntas(k,'gemelos_sin_peso',_al_muro(1.38),.15,abiertas=True); _step(E,-.12,.15); muro(E,x=-.585,a=(-.62,.42)); return dict(az=66,el=9)
def gemelos_una_pierna(k): E=equipo(); _puntas(k,'gemelos_una_pierna',_al_muro(1.38),.15,una=True,x=.06,abiertas=True); _step(E,-.12,.15); muro(E,x=-.585,a=(-.62,.42)); return dict(az=66,el=9)
def pajaro_perro(k):
    # brazo derecho y pierna izquierda se estiran a la vez; cadera y espalda quedan quietas
    E=equipo(); t=suave(k); zc=ROD+LT; inc=79; u=va((.02,0,-1),(.02,1,-.02),t); f=nz(A3([0,1,L(.135,0,t)])); dn=A3([0,0,-1.]); at=A3([0,1,.135])
    P=lambda h,R:dict(r=pie(h,'r',dn,at,(0,-1,0),pf=52),l=pie(h,'l',u,f,tuple(nz(A3([0,-1,-1.2*t-.01])*1.)),pf=L(52,14,t)))
    def m(h,R):
        q=hombro_de(h,'r'); p=A3([q[0]-.015,q[1]-.045,.040]); b=brazo(h,'r',(-.10,-1,.02),(.0,-1,.03),(0,.0,-1)); w=va(p-q,A3(b[0])-q,t)*L(float(np.linalg.norm(p-q)),float(np.linalg.norm(A3(b[0])-q)),t)*(1-.10*math.sin(math.pi*t)); l=hombro_de(h,'l')
        return dict(l=((l[0]+.015,l[1]-.045,.040),(1,.1,0),(.1,1,.2),(.10,-1,0)),r=(tuple(q+w),tuple(va((-1,.1,0),(0,.02,-1),t)),(-.4,.6,-.6) if t>.0 else (-.1,1,.2),tuple(va((-.10,-1,0),(0,-1,.03),t))))
    V,h,R,M=posar(m,P,cadera=(0,0,zc),arriba=UP(inc),frente=(0,-math.cos(rad(inc)),-math.sin(rad(inc))),cuello=(-2,-5),hombro=.04,abiertas=True); viste('pajaro_perro',V); estera(E,-.85,.55); return dict(az=74,el=12)
def toques_talon(k):
    # hombros despegados todo el tiempo; el tronco se dobla hacia un lado, como un arco
    E=equipo(); t=suave(k); l=8.5*t
    def m(h,R):
        ta={s:h('foot_'+s,J[f'foot_{s}.head']) for s in 'lr'}; o={}
        for s in 'lr': q=hombro_de(h,s); z=A3([ta[s][0]+SG[s]*.075,ta[s][1]+.03,.075]); d=z-q; n=float(np.linalg.norm(d)); g=q+d/n*min(n-(.10 if s=='r' else .10*(1-t)),alcance(6)); o[s]=(tuple(g),(0,.1,-1),(SG[s],.2,.2),(0,-1,-.1))
        return o
    V,h,R,M=posar(m,_ap(.17,-.31),cadera=(0,0,ZL),**_tum(0),curva=((10,l,0),(10,l,0),(7,l,0)),cuello=(3,4),hombro=.02,encoge=-.05,abiertas=True); viste('toques_talon',V); estera(E,-.62,.92); return dict(az=18,el=34)
TODOS={f.__name__:f for f in(flexiones,flexiones_rodillas,flexiones_pared,plancha_hombros,zancada_atras_sin_peso,bulgara_sin_peso,subida_silla,sentadilla_abierta_sin_peso,peso_muerto_una_pierna_sin_peso,puente_pies_elevados,gemelos_sin_peso,gemelos_una_pierna,pajaro_perro,toques_talon)}
