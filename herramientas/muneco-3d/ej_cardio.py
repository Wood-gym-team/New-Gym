# Cardio: caminar, trotar, bicicleta, máquinas, cuerda, natación y escalada (Francois 2026-12-29). Casi todos son un ciclo que no se
# devuelve: k = 0 y 1 son el mismo cuadro. No pintan músculos: el cardio no suma series de ningún músculo en la app.
from apoyo import *
from scipy.interpolate import CubicSpline
rad=math.radians; suave=lambda u:(1-math.cos(math.pi*max(0,min(1,u))))/2
def ciclo(claves):
    # curva suave y cerrada que pasa por las claves (momento, valores...), con el momento de 0 a 1
    c=sorted(claves); t=[x[0] for x in c]; v=[list(x[1:]) for x in c]; return CubicSpline(t+[t[0]+1],v+[v[0]],bc_type='periodic')
def sagital(a): a=rad(a); return A3([0,-math.sin(a),-math.cos(a)])      # dirección en el plano del costado: 0 abajo, 90 adelante, -90 atrás
def brazo_suelto(h,s,hom,codo,abre=.10,cierra=.0):
    # brazo que se balancea: hom = cuánto va adelante, codo = cuánto se dobla; el pulgar queda hacia adelante o arriba
    a=hom+codo; return brazo(h,s,esp(sagital(hom)+A3([abre,0,0]),s),esp(sagital(a)+A3([-cierra,0,0]),s),tuple(sagital(a-90)))
def paso(s,x,y,z,q,apoyo,g=5):
    # pie por la base de los dedos (y, z) y cuánto se levanta el talón (q; negativo = la punta arriba). Los dedos se doblan solo apoyados
    p=en_punta(SG[s]*x,y,s,g,q,z=z,polo=(SG[s]*.12,-1,.15)); return (*p[:4],max(0,q)*(1 if apoyo else .25))
def sube(y,z,q,inc): t=math.tan(rad(inc)); return y,z-y*t,q-inc      # el mismo paso sobre un suelo que sube `inc` grados hacia adelante
def viste_liso(V): muneco(V,set())
#        momento, adelante/atrás, altura, talón
ANDAR=ciclo([(0,-.420,.052,-16),(.09,-.325,0,0),(.24,-.168,0,0),(.38,-.021,0,3),(.50,.105,0,22),(.61,.215,.004,52),(.72,.150,.050,48),(.82,-.110,.045,16),(.92,-.375,.050,-12)])
TROTAR=ciclo([(0,-.265,.010,-3),(.08,-.165,0,0),(.18,-.02,0,6),(.28,.135,0,30),(.36,.265,.015,58),(.48,.400,.190,92),(.60,.310,.225,88),(.73,.040,.135,50),(.86,-.270,.075,10),(.94,-.310,.050,-3)])
def _caminar(k,inc=0,z=0):
    P=lambda h,R:lados(lambda s:(lambda p:(lambda c:paso(s,.075,c[0],c[1]+z,c[2],p<.62))(sube(*ANDAR(p),inc)))((k+(0 if s=='l' else .5))%1)); b=lambda s:math.cos(2*math.pi*(k+(0 if s=='l' else .5)))
    m=lambda h,R:lados(lambda s:brazo_suelto(h,s,-3-19*b(s),20-7*b(s)))
    return posar(m,P,cadera=(0,-.015-.02*(inc>0),.905+z-.012*math.cos(4*math.pi*k)),arriba=UP(3+inc*.45),frente=(0,-1,0),curva=((0,0,0),(0,0,3*b('l')),(0,0,3*b('l'))),cuello=(0,0),hombro=.0)
def _trotar(k,z=0):
    b=lambda s:math.cos(2*math.pi*(k+.03+(0 if s=='l' else .5)))
    P=lambda h,R:lados(lambda s:(lambda p:(lambda c:paso(s,.055,c[0],c[1]+z,c[2],p<.36))(TROTAR(p)))((k+(0 if s=='l' else .5))%1))
    return posar(lambda h,R:lados(lambda s:brazo_suelto(h,s,-14-30*b(s),88-8*b(s),abre=.16,cierra=.22)),P,cadera=(0,.0,.885+z-.030*math.cos(4*math.pi*(k-.17))),arriba=UP(8),frente=(0,-1,0),curva=((0,0,0),(0,0,4*b('l')),(0,0,4*b('l'))),cuello=(-2,-3),hombro=.02)
def caminata(k): E=equipo(); viste_liso(_caminar(k)[0]); return dict(az=62,el=8)
def trote(k): E=equipo(); viste_liso(_trotar(k)[0]); return dict(az=62,el=8)
def _cinta(E,k,inc=0,vel=1.05,z=.16):
    # trotadora: la banda corre hacia atrás (se ve en sus marcas) y todo gira junto con la inclinación
    t=math.tan(rad(inc)); al=lambda y,d=0:z-y*t-.03+d; a,b=-.86,.80; u=nz(A3([0,b-a,al(b)-al(a)])); n=A3([0,-u[2],u[1]]); ej=[[1,0,0],u,n]; c=A3([0,(a+b)/2,al((a+b)/2)])
    caja(c,(.50,b-a,.05),E['goma'],ejes=ej,bis=.012); piso=0
    for q in(1,-1): caja(c+A3([q*.295,0,-.005]),(.09,b-a+.06,.075),E['marco'],ejes=ej,bis=.012)
    for i in range(5):
        y=a+.05+((i+k*vel/((b-a)/5))%5)/5*(b-a-.10); caja((0,y,al(y,.0262)),(.44,.022,.003),E['marco'],ejes=ej,bis=0)
    caja(A3([0,a-.10,al(a)+.03]),(.66,.30,.17),E['tapiz'],ejes=ej,bis=.04); zc=al(a)+1.16
    for q in(1,-1):
        x=q*.345; tubo((x,a-.06,piso+.03),(x,a+.05,zc),E['marco'],.055); tubo((x,a+.05,zc-.10),(x,a+.56,zc-.13),E['marco'],.042); tubo((x,a-.20,piso+.025),(x,b+.02,piso+.025),E['marco'],.05); tubo((x,b-.06,piso+.03),(x,b-.06,al(b-.06)),E['marco'],.04)
    caja((0,a+.03,zc+.05),(.62,.05,.24),E['tapiz'],ejes=[[1,0,0],nz([0,.9,.45]),nz([0,-.45,.9])],bis=.02); caja((0,a+.062,zc+.07),(.34,.012,.12),E['borde'],ejes=[[1,0,0],nz([0,.9,.45]),nz([0,-.45,.9])],bis=.004)
def trotadora(k): E=equipo(); viste_liso(_trotar(k,z=.16)[0]); _cinta(E,k,vel=1.65); return dict(az=58,el=10)
def caminata_inclinada(k): E=equipo(); viste_liso(_caminar(k,inc=7,z=.20)[0]); _cinta(E,k,inc=7,z=.20); return dict(az=58,el=9)
# ---------- bicicletas
def _pedaleo(k,cad,eje,rm,inc,manillar,x=.105,codo=None):
    # el pedal da la vuelta hacia adelante; el pie va sobre él con la punta apenas abajo cuando pasa por atrás
    f=lambda s:2*math.pi*(k+(0 if s=='l' else .5)); ped=lambda s:A3([SG[s]*x,eje[0]-rm*math.sin(f(s)),eje[1]+rm*math.cos(f(s))])
    P=lambda h,R:lados(lambda s:(lambda q,p:(lambda e:(*e[:4],0))(en_punta(SG[s]*x,p[1],s,2,q,z=p[2]+.012,polo=(SG[s]*.05,-1,.4))))(14-9*math.sin(f(s)-.5),ped(s)))
    m=lambda h,R:par(lambda s:((s*manillar[0],manillar[1],manillar[2]),(s*.55,.80,-.25) if manillar[3] else (s,.12,0),(s*.55,.5,-1)))
    V,h,R,M=posar(m,P,cadera=cad,arriba=UP(inc),frente=(0,-1,0),curva=(5,5,4),cuello=(-12,-20) if inc>25 else (-9,-13),hombro=.04); return V,h,M,ped,f
def _biela(E,eje,ped,f,x=.105):
    cil((-.075,*eje),(.075,*eje),.016,E['acero'],12); cil((-.062,*eje),(-.054,*eje),.092,E['acero'],28); cil((-.066,*eje),(-.050,*eje),.055,E['hierro'],24)
    for s in 'lr': p=ped(s); a=A3([SG[s]*.075,*eje]); b=A3([SG[s]*.075,p[1],p[2]]); tubo(a,b,E['hierro'],.022); caja(p+A3([0,0,-.002]),(.085,.085,.018),E['goma'],bis=.004); cil(b,p,.007,E['acero'],8)
def _rueda(E,c,r,k,rayos=14):
    c=A3(c,float); n=40; an=np.linspace(0,2*math.pi,n+1)
    for i in range(n): p,q=(c+A3([0,r*math.cos(a),r*math.sin(a)]) for a in(an[i],an[i+1])); cil(p,q,.017,E['goma'],8); p,q=(c+(v-c)*(r-.026)/r for v in(p,q)); cil(p,q,.009,E['acero'],6)
    for i in range(rayos): a=2*math.pi*(i/rayos+k); cil(c+A3([(.02 if i%2 else -.02),0,0]),c+A3([0,(r-.03)*math.cos(a),(r-.03)*math.sin(a)]),.0022,E['acero'],4)
    cil(c-A3([.04,0,0]),c+A3([.04,0,0]),.019,E['hierro'],12)
def _sillin(E,y,z): caja((0,y+.045,z),(.125,.12,.036),E['tapiz'],bis=.016); caja((0,y-.075,z+.002),(.055,.17,.036),E['tapiz'],bis=.015)
def bicicleta(k):
    # la cadera queda atrás del pedalier y el sillín alto: abajo la rodilla queda apenas doblada
    E=equipo(); eje=(0,.275); r=.335; zs=segun(1.030,1.030); ys=.215; V,h,M,ped,f=_pedaleo(k,(0,ys,zs),eje,.170,38,(.225,-.565,1.005,False)); viste_liso(V); _biela(E,eje,ped,f)
    a,b=(0,.455,r),(0,-.650,r); g=.034; top=A3([0,.150,.80]); dir_=A3([0,-.440,.86]); dir2=A3([0,-.475,.73])
    for c in(a,b): _rueda(E,c,r,-k)
    sz=h('pelvis',J['pelvis.head']); zsil=zs-.115; _sillin(E,ys-.01,zsil)
    for p,q in((A3([0,*eje]),top),(top,dir_),(A3([0,*eje]),dir2),(dir_+A3([0,-.012,.06]),dir2+A3([0,0,-.03]))): cil(p,q,g/2+.003,E['borde'],12)
    cil(top,(0,ys-.01,zsil-.02),.0135,E['acero'],10)
    for q in(1,-1): x=q*.055; cil((x*.6,*eje),(x,.455,r),.0105,E['borde'],8); cil((x*.4,top[1],top[2]-.02),(x,.455,r),.009,E['borde'],8); cil((x*.6,dir2[1],dir2[2]-.04),(x,-.650,r),.0125,E['borde'],8)
    cil(dir_+A3([0,-.012,.06]),(0,-.520,1.0),.014,E['acero'],10); cil((-.30,-.560,1.005),(.30,-.560,1.005),.0125,E['acero'],12); [cil((q*.17,-.562,1.005),(q*.31,-.562,1.005),.017,E['goma'],12) for q in(1,-1)]
    return dict(az=68,el=7)
def bici_estatica(k):
    E=equipo(); eje=(0,.33); ys=.20; zs=1.080; V,h,M,ped,f=_pedaleo(k,(0,ys,zs),eje,.165,20,(.20,-.455,1.235,False)); viste_liso(V); _biela(E,eje,ped,f); zsil=zs-.115; _sillin(E,ys-.01,zsil)
    c=A3([0,-.52,.36]); cil(c-A3([.03,0,0]),c+A3([.03,0,0]),.235,E['hierro'],40); cil(c-A3([.034,0,0]),c+A3([.034,0,0]),.185,E['borde'],40); cil(c-A3([.037,0,0]),c+A3([.037,0,0]),.165,E['hierro'],40)
    for i in range(3): a=2*math.pi*(i/3-k); p=c+A3([0,.10*math.cos(a),.10*math.sin(a)]); cil(p-A3([.040,0,0]),p+A3([.040,0,0]),.030,E['acero'],16)
    tubo((0,ys+.03,.05),(0,ys-.01,zsil-.03),E['marco'],.055); tubo((0,ys+.02,.33),(0,-.52,.36),E['marco'],.06); tubo((0,-.56,.05),(0,-.42,1.14),E['marco'],.055); tubo((0,ys+.10,.05),(0,-.62,.05),E['marco'],.055)
    for y in(ys+.12,-.64): tubo((-.26,y,.028),(.26,y,.028),E['marco'],.05)
    cil((-.27,-.45,1.235),(.27,-.45,1.235),.013,E['acero'],12); [cil((q*.13,-.452,1.235),(q*.275,-.452,1.235),.018,E['goma'],12) for q in(1,-1)]; tubo((0,-.42,1.13),(0,-.45,1.24),E['marco'],.04); caja((0,-.50,1.33),(.22,.03,.15),E['tapiz'],ejes=[[1,0,0],nz([0,.92,.4]),nz([0,-.4,.92])],bis=.015); caja((0,-.481,1.337),(.16,.01,.09),E['borde'],ejes=[[1,0,0],nz([0,.92,.4]),nz([0,-.4,.92])],bis=.003)
    return dict(az=62,el=8)
# ---------- máquinas
def eliptica(k):
    # los pies no se despegan del pedal: van y vienen en un óvalo mientras las manos empujan y tiran de los brazos de la máquina
    E=equipo(); f=lambda s:2*math.pi*(k+(0 if s=='l' else .5)); pd=lambda s:A3([SG[s]*.115,.01-.215*math.sin(f(s)),.300+.085*math.cos(f(s))])
    P=lambda h,R:lados(lambda s:(lambda p,q:(lambda e:(*e[:4],0))(en_punta(p[0],p[1]-.09,s,2,q,z=p[2],polo=(SG[s]*.08,-1,.2))))(pd(s),10-10*math.sin(f(s)+.9)))
    piv=(-.60,.66); g=lambda s:(lambda a:A3([SG[s]*.245,piv[0]+.68*math.sin(a),piv[1]+.68*math.cos(a)]))(rad(22+13*math.sin(f(s))))
    V,h,R,M=posar(lambda h,R:lados(lambda s:(tuple(g(s)),tuple(nz(A3([0,-(g(s)[1]-piv[0]),-(g(s)[2]-piv[1])]))),(SG[s]*.45,.6,-1))),P,cadera=(0,.05,1.115+.012*math.cos(2*f('l'))),arriba=UP(5),frente=(0,-1,0),cuello=(-1,-1),hombro=.03); viste_liso(V)
    vol=A3([0,.80,.33])
    for s in 'lr':
        x=SG[s]; p=pd(s); q=g(s); caja(p+A3([0,-.02,-.012]),(.135,.33,.026),E['goma'],bis=.008); de=A3([x*.115,-.60,.24]); at=A3([x*.115,.80+.10*-math.sin(f(s)),.33+.10*math.cos(f(s))]); tubo(p+A3([0,-.12,-.035]),de,E['marco'],.038); tubo(p+A3([0,.10,-.035]),at,E['marco'],.038); tubo((x*.245,*piv),q-nz(q-A3([x*.245,*piv]))*.06,E['marco'],.034); u=nz(q-A3([x*.245,*piv])); cil(q-u*.09,q+u*.11,.0175,E['goma'],12); tubo((x*.245,*piv),de+A3([x*.13,0,0]),E['marco'],.034); cil(de,de+A3([x*.13,0,0]),.014,E['acero'],10)
    cil((-.26,*piv),(.26,*piv),.02,E['acero'],12); cil(vol-A3([.055,0,0]),vol+A3([.055,0,0]),.255,E['tapiz'],40); cil(vol-A3([.059,0,0]),vol+A3([.059,0,0]),.20,E['borde'],40); cil(vol-A3([.062,0,0]),vol+A3([.062,0,0]),.18,E['hierro'],40)
    tubo((0,-.70,.04),(0,-.64,1.26),E['marco'],.06); tubo((0,-.75,.04),(0,1.0,.04),E['marco'],.06); [tubo((-.28,y,.028),(.28,y,.028),E['marco'],.05) for y in(-.75,1.0)]; caja((0,-.63,1.36),(.26,.03,.18),E['tapiz'],ejes=[[1,0,0],nz([0,.92,.4]),nz([0,-.4,.92])],bis=.015); caja((0,-.611,1.367),(.19,.01,.11),E['borde'],ejes=[[1,0,0],nz([0,.92,.4]),nz([0,-.4,.92])],bis=.003); return dict(az=64,el=8)
def escaladora(k):
    # escalera sin fin: los peldaños bajan y uno sube en el mismo lugar. En un ciclo pasan dos peldaños, uno por pie
    E=equipo(); H,F=.205,.250; z0=.36; y0=.13; esc=lambda j:(y0-F*j,z0+H*j)      # peldaño j (puede ser fracción): borde de atrás y altura
    def pi(s):
        p=(k+(0 if s=='l' else .5))%1; j=1.40-2*p if p<.62 else None
        if j is None:
            u=(p-.62)/.38; w=suave(u); j=.16+w*(1.40+0-.16); y,z=esc(j); return y-.13+.13*math.sin(math.pi*u),z+.105*math.sin(math.pi*u),26*(1-u)**2+10*math.sin(math.pi*u),False
        y,z=esc(j); return y-.13,z,26*max(0,(p-.44)/.18)**1.5,True
    P=lambda h,R:lados(lambda s:(lambda q:paso(s,.10,q[0],q[1],q[2],q[3],3))(pi(s)))
    cad=(0,.10,z0+.955+.012*math.cos(4*math.pi*k)); zb=cad[2]+.10
    V,h,R,M=posar(lambda h,R:par(lambda s:((s*.33,-.275,zb+.02),(0,-1,-.12),(s*.5,1,-.4))),P,cadera=cad,arriba=UP(11),frente=(0,-1,0),curva=(1,1,1),cuello=(-3,-4),hombro=.0); viste_liso(V)
    for i in range(-1,5):
        j=i-(2*k)%1+.40; y,z=esc(j)
        if z>.10 and z<1.02: caja((0,y-F/2-.0,z-.022),(.50,F+.015,.044),E['goma'],bis=.008); caja((0,y-.006,z-.012),(.50,.016,.026),E['borde'],bis=.003); caja((0,y-F+.006,z+.09),(.49,.012,H-.04),E['tapiz'],bis=0) if z<.80 else None
    for q in(1,-1):
        x=q*.315; ya,yb=esc(-1.0)[0],esc(3.1)[0]; za,zz=esc(-1.0)[1],esc(3.1)[1]; tubo((x,ya+.02,za-.04),(x,yb,zz-.04),E['marco'],.10); tubo((x,yb+.02,.03),(x,yb+.02,zb+.18),E['marco'],.06); tubo((x,ya,.03),(x,ya,za),E['marco'],.06); tubo((x,ya+.05,.03),(x,yb,.03),E['marco'],.055); xx=q*.33; tubo((xx,yb+.02,zb+.04),(xx,.02,zb-.0),E['marco'],.032); cil((xx,-.10,zb+.013),(xx,-.33,zb+.027),.021,E['goma'],12); tubo((xx,-.02,zb+.003),(x,esc(.75)[0],esc(.75)[1]),E['marco'],.032)
    yb=esc(3.1)[0]; caja((0,yb+.02,zb+.20),(.56,.05,.22),E['tapiz'],ejes=[[1,0,0],nz([0,.92,.4]),nz([0,-.4,.92])],bis=.02); caja((0,yb+.050,zb+.212),(.30,.012,.12),E['borde'],ejes=[[1,0,0],nz([0,.92,.4]),nz([0,-.4,.92])],bis=.003); return dict(az=122,el=8)
def remo_ergometro(k):
    # primero empujan las piernas, después se abre el tronco y al final llegan las manos bajo el pecho; a la vuelta, al revés
    E=equipo(); pz=suave(min(1,k/.72)); tr=suave((k-.32)/.48); br=suave((k-.52)/.48); zs=.43; pies_y=-.62; q=rad(39); rod=L(118,9,pz)
    tb=lambda s:(SG[s]*.125,pies_y,.265); d=pierna(rod); z=zs+.128; cy=pies_y+math.sqrt(max(d*d-(z-.265)**2,.01)); inc=L(19,-30,tr); F=A3([0,-1.32,.50])
    P=lambda h,R:lados(lambda s:(tb(s),(SG[s]*.03,-math.cos(q),math.sin(q)),(SG[s]*.10,-.4,1),(0,math.sin(q),math.cos(q)),0))
    def m(h,R):
        o={}
        for s in 'lr':
            c=hombro_de(h,s); al=alcance(6); t=A3([SG[s]*.20,0,0]); est=A3([t[0],c[1]-math.sqrt(max(al*al-(t[0]-c[0])**2-(c[2]-.80)**2,.01)),.80]); fin=h('spine_03',A3([0,-.205,1.245])); fin=A3([t[0],fin[1],fin[2]]); o[s]=(tuple(est*(1-br)+fin*br),(SG[s],0,0),(SG[s]*L(.2,.55,br),L(.3,1,br),L(-1,-.45,br)))
        return o
    V,h,R,M=posar(m,P,cadera=(0,cy,z),arriba=UP(inc),frente=(0,-1,0),curva=L((8,8,6),(1,1,1),tr),cuello=L((-3,-6),(1,2),tr),hombro=L(.12,-.02,br)); viste_liso(V)
    g=(A3(M['l'][0])+A3(M['r'][0]))/2; cil(g-A3([.27,0,0]),g+A3([.27,0,0]),.0155,E['goma'],12); cable(g,F+A3([0,.10,.10]),E)
    caja((0,cy+.0,zs-.022),(.30,.25,.045),E['tapiz'],bis=.018); caja((0,cy,zs-.066),(.11,.20,.045),E['hierro'],bis=.008); tubo((0,-1.15,.345),(0,.55,.345),E['marco'],.055); tubo((0,.48,.03),(0,.46,.33),E['marco'],.05); tubo((-.24,.48,.025),(.24,.48,.025),E['marco'],.05); tubo((0,-1.10,.33),(0,-1.24,.03),E['marco'],.055); tubo((-.27,-1.24,.025),(.27,-1.24,.025),E['marco'],.05)
    cil(F-A3([.075,0,0]),F+A3([.075,0,0]),.275,E['tapiz'],44); cil(F-A3([.080,0,0]),F+A3([.080,0,0]),.215,E['borde'],44); cil(F-A3([.084,0,0]),F+A3([.084,0,0]),.198,E['hierro'],44); tubo(F+A3([0,.06,.22]),F+A3([0,.10,.62]),E['marco'],.035); caja(F+A3([0,.115,.66]),(.20,.03,.15),E['tapiz'],bis=.015)
    for s in 'lr': a=A3(tb(s))+A3([0,-.045,-.105]); caja(a,(.115,.022,.31),E['goma'],ejes=[[1,0,0],nz([0,math.sin(q),math.cos(q)]),nz([0,-math.cos(q),math.sin(q)])],bis=.006)
    tubo((-.10,pies_y-.10,.19),(.10,pies_y-.10,.19),E['marco'],.04); return dict(az=66,el=9)
# ---------- cuerda, natación y escalada
def saltar_cuerda(k):
    # la cuerda gira con las muñecas y pasa bajo los pies cuando el cuerpo está arriba (k = 0,5); saltos bajos, en la punta de los pies
    E=equipo(); a=2*math.pi*k; al=max(0,-math.cos(a))**.8*.075; ap=al<.004; rod=L(24,12,min(1,al/.05)); q=L(20,34,min(1,al/.06)); lt=.0
    def P(h,R): return lados(lambda s:(lambda p:(*p[:4],q if ap else 5))(en_punta(SG[s]*.065,-.105,s,5,q,z=al)))
    zt=en_punta(.065,-.105,'l',5,q,z=al)[0]; cad=(0,.035,zt[2]+math.sqrt(pierna(rod)**2-(zt[1]-.035)**2))
    V,h,R,M=posar(lambda h,R:lados(lambda s:brazo(h,s,esp((.20,.10,-1),s),esp((.62,-.62,-.34),s),(0,-.3,-1))),P,cadera=cad,arriba=UP(3),frente=(0,-1,0),cuello=(0,1),hombro=.0); viste_liso(V)
    A,Z=(A3(M[s][0]) for s in 'lr'); c=(A+Z)/2; d=A3([0,math.sin(a),math.cos(a)]); lar=c[2]-.028; x0=abs(A[0]-c[0]); n=34; pts=[]
    for i in range(n+1):
        t=math.pi*i/n; w=math.sin(t)**.62; an=x0*(1+.42*math.sin(t)); pts.append(c+A3([an*math.cos(t),0,0])+d*(lar if d[2]<0 else lar*.93)*w)
    for p,r in zip(pts,pts[1:]): cil(p,r,.0062,E['banda'],7)
    for s in 'lr': g,e=A3(M[s][0]),nz(M[s][1]); o=pts[0] if s=='l' else pts[-1]; cil(g-e*.05,g+e*.06,.0145,E['goma'],12); cil(g+e*.055,o,.0062,E['banda'],7) if np.linalg.norm(g+e*.055-o)>.01 else None
    return dict(az=32,el=8)
def natacion(k):
    # crol: un brazo entra adelante mientras el otro termina de empujar; las piernas patean corto y el cuerpo rola con los brazos
    E=equipo(); z=.62; rol=24*math.sin(2*math.pi*k); up=A3([0,-1,.035]); fr=A3([math.sin(rad(rol)),0,-math.cos(rad(rol))])
    AN=ciclo([(0,172,8,0),(.14,158,26,0),(.28,112,72,0),(.40,62,68,0),(.52,14,22,.04),(.64,-38,72,.16),(.76,-104,112,.30),(.88,-160,72,.16)])      # desde la cadera: ángulo del brazo, codo, cuánto se abre
    def m(h,R):
        o={}
        for s in 'lr':
            p=(k+(0 if s=='l' else .5))%1; b,c,ab=AN(p); atras=p>.56 and p<.97; b2=b if b>=-1 or p<.55 else b
            u=R['spine_03']@A3([0,-math.sin(rad(b2)),-math.cos(rad(b2))])+A3([SG[s]*(ab+.05),0,0]); u=nz(u); dob=A3([0,-1,0]) if atras else A3([0,.45,-1]) if p<.30 else A3([0,1.,-.15]); f=nz(dobla(u,max(4,c),(SG[s]*.10,-.75,-.65) if atras else (0,1,-.55) if p>.34 else (0,.35,-1)))
            o[s]=brazo(h,s,u,f,(SG[s],0,0) if not atras else (SG[s],.0,.05))
        return o
    def P(h,R):
        o={}
        for s in 'lr': w=math.sin(2*math.pi*(3*k+(0 if s=='l' else .5))); mu=nz(A3([SG[s]*.02,1,-.02+.11*w])); ca=nz(A3([0,1,-.02+.11*w+.14*max(0,.5+.5*math.sin(2*math.pi*(3*k+(0 if s=='l' else .5))+.9))])); o[s]=pie(h,s,mu,ca,(0,0,-1),pf=46)
        return o
    V,h,R,M=posar(m,P,cadera=(0,.0,z),arriba=up,frente=fr,curva=((0,0,0),)*3,cuello=(-3,-9),hombro=.12,encoge=.08,abiertas=True); viste_liso(V)
    o=bpy.data.objects['m']; [o.data.materials.__setitem__(i,o.data.materials[0]) for i in(5,6,7)]      # descalzo
    ag=mat('agua','#5AA9D6',.12); b=ag.node_tree.nodes['Principled BSDF']; b.inputs['Alpha'].default_value=.34; n=26; v=[]; f=[]; sup=lambda x,y:z+.015+.012*math.sin(2*math.pi*((y+1.35)/2.75*2-2*k)+x*2)
    for i in range(n+1):
        for j in range(9): y=-1.35+2.75*i/n; x=-.62+1.24*j/8; v.append((x,y,sup(x,y)))
    for i in range(n):
        for j in range(8): a=i*9+j; f.append((a,a+1,a+10,a+9))
    borde=[(i*9,(i+1)*9) for i in range(n)][::-1]+[(j+1,j) for j in range(8)]+[(i*9+8+9,i*9+8) for i in range(n)]+[(n*9+j,n*9+j+1) for j in range(8)]
    for a,b in borde: c=len(v); v+=[(*v[a][:2],.02),(*v[b][:2],.02)]; f.append((a,b,c+1,c))
    o=malla('agua',v,f,[ag]); [setattr(p,'use_smooth',True) for p in o.data.polygons]; return dict(az=62,el=14)
def escalada(k):
    # la muralla baja y el cuerpo sube en el mismo lugar: mano y pie contrarios se mueven a la vez, y las piernas son las que empujan
    E=equipo(); D_=.46; ym=-.36; y=lambda z:ym      # en un ciclo se suben D_ metros
    def tramo(p,z1): 
        # agarrado, baja con la muralla; suelto (el último 30 %), va al agarre siguiente
        if p<.70: return z1-D_*p,0
        u=(p-.70)/.30; return z1-D_*.70+suave(u)*D_*.70,math.sin(math.pi*u)
    hm={'l':0,'r':.5}; hp={'l':.5,'r':0}
    def m(h,R):
        o={}
        for s in 'lr': z,su=tramo((k+hm[s])%1,1.98); o[s]=((SG[s]*.235,ym+.055+.06*su,z),(SG[s],.10,.0),(SG[s]*.75,.45,-1))
        return o
    def P(h,R):
        o={}
        for s in 'lr': z,su=tramo((k+hp[s])%1,.70); o[s]=(lambda e:(*e[:4],0))(en_punta(SG[s]*.185,ym+.070+.075*su,s,24,16,z=z,polo=(SG[s]*.75,-1,.2)))
        return o
    w=math.sin(2*math.pi*k); V,h,R,M=posar(m,P,cadera=(.018*w,.085,1.045+.012*math.cos(4*math.pi*k)),arriba=UP(5),frente=(0,-1,0),curva=((0,2.5*w,0),(0,-1.5*w,0),(0,-1.5*w,0)),cuello=(-4,-9),hombro=.10,encoge=.05); viste_liso(V)
    pa=mat('pared','#8B8F97',.8); caja((0,ym-.055,1.12),(1.30,.07,2.24),pa,bis=.01); col=[E['borde'],mat('verde','#4F9D69',.6),mat('azul','#4C7FB8',.6)]
    def toma(x,z,i,r=.05):
        if .06<z<2.18: o=esfera((x,ym-.012,z),r,col[i%3],14); o.scale=(1.15,.80,.72); o.location=(x-x*1.15,(ym-.012)*(1-.80),z*(1-.72))
    for s in 'lr':
        for n in range(-6,7):
            zz=1.98-D_*((k+hm[s])%1)+n*D_
            if n<=1: toma(SG[s]*.235,zz-.012 if zz>1.2 else zz,n%3+(s=='l'))
            zz=.70-D_*((k+hp[s])%1)+n*D_; 
            if zz<1.0: toma(SG[s]*.195,zz-.040,(n+2)%3+(s=='l'),.05)
    for i,(x,z) in enumerate(((-.50,.25),(.46,.12),(-.44,.70),(.52,.62),(-.06,.44),(.02,.86))): 
        for n in range(5): toma(x,(z-D_*2*(k/2)+n*.92)%2.30 if False else z-D_*k+n*D_*2,i+n,.038) if n<3 else None
    return dict(az=128,el=6)
CARDIO=(caminata,caminata_inclinada,trote,trotadora,bicicleta,bici_estatica,eliptica,escaladora,remo_ergometro,saltar_cuerda,natacion,escalada)
TODOS={f.__name__:f for f in CARDIO}
CICLO={f.__name__:(0,.5) for f in CARDIO if f is not remo_ergometro}
