# Ayudas para armar un ejercicio: brazos y piernas por ángulos, y las piezas de gimnasio que se repiten. Las usan los ej_*.py
# Se trabaja en metros: x = izquierda del muñeco, -y = adelante, z = arriba. k = 0 es el inicio y 1 el final.
from pose import *
par=lambda f:{'l':f(1),'r':f(-1)}
SG={'l':1,'r':-1}
def abierto(sg,g): g=math.radians(g); return (sg*math.sin(g),-math.cos(g),0)
def L(a,b,k):
    # punto intermedio entre inicio y final; sirve para números, puntos y listas anidadas
    return tuple(L(u,v,k) for u,v in zip(a,b)) if isinstance(a,(tuple,list)) else a+(b-a)*k
TOB=.114   # altura del tobillo con zapatilla
ELLA=CUERPO=='mujer'      # sus hombros son más angostos y su cadera más ancha: donde la postura de él no le calza, se dice acá la de ella
def segun(el,ella): return ella if ELLA else el
UP=lambda inc:(0,-math.sin(math.radians(inc)),math.cos(math.radians(inc)))      # hacia dónde apunta el tronco inclinado `inc` grados adelante (negativo = atrás)
def pierna(rod,s='l'):
    # distancia cadera-tobillo con la rodilla doblada `rod` grados
    a=np.linalg.norm(J[f'calf_{s}.head']-J[f'thigh_{s}.head']); b=np.linalg.norm(J[f'foot_{s}.head']-J[f'calf_{s}.head']); return math.sqrt(a*a+b*b+2*a*b*math.cos(math.radians(rod)))
def cadera_z(rod,dy,dx): return TOB+math.sqrt(pierna(rod)**2-dy*dy-dx*dx)      # altura de la cadera para esa rodilla; dy, dx = cuánto se aparta del tobillo
def alcance(codo):
    # distancia hombro-agarre con el codo doblado `codo` grados
    a=np.linalg.norm(J['lowerarm_l.head']-J['upperarm_l.head']); m=J['hand_l.head']-J['lowerarm_l.head']; b=np.linalg.norm(m); v=A3(AG['l']['centro'])-J['hand_l.head']; lar=float(v@m/b); pal=math.sqrt(max(float(v@v)-lar*lar,0))
    return math.hypot(math.sqrt(a*a+b*b+2*a*b*math.cos(math.radians(codo)))+lar,pal)-.004
def colgando(h,x,y,codo=5):
    # altura a la que quedan las manos si los brazos cuelgan casi estirados
    q=h('clavicle_l',J['upperarm_l.head']); return q[2]-math.sqrt(alcance(codo)**2-(x-q[0])**2-(y-q[1])**2)
def hombro_de(h,s): return h(f'clavicle_{s}',J[f'upperarm_{s}.head'])
PIERNAS=W0[:,[i for i,b in enumerate(B) if b.split('_')[0] in('thigh','calf')]].sum(1)>.6
def pegada(V,z,x=.24):
    # y de una barra que roza las piernas por delante a la altura z
    q=V[PIERNAS&(np.abs(V[:,2]-z)<.035)&(np.abs(V[:,0])<x)]; return q[:,1].min()-.019
# ---------- músculos: salen del catálogo de la app, para que el dibujo diga lo mismo que la ficha
ZONA=dict(espalda={'dorsal'},isquiotibiales={'isquios'},gluteos={'gluteo'},aductores={'aductor'},pantorrillas={'pantorrilla'})
CATALOGO={e['id']:e for e in json.load(open(os.path.join(AQUI,'..','..','data','ejercicios.json')))['ejercicios']}
# el catálogo junta isquios con glúteos y todo el abdomen; acá se separa según la articulación que mueve cada ejercicio
PRECISO=dict(abductor_maquina=({'gluteo','gluteo_medio'},set()),caminata_monstruo=({'gluteo','gluteo_medio'},set()),abduccion_cadera_acostado=({'gluteo','gluteo_medio'},set()),abduccion_banda=({'gluteo','gluteo_medio'},set()),flexion_plus=({'pecho','serrato'},{'triceps','hombro_anterior'}),plancha_copenhague=({'aductor'},{'oblicuos'}),curl_femoral_sentado=({'isquios'},{'pantorrilla'}),curl_femoral_tumbado=({'isquios'},{'pantorrilla'}),curl_femoral_de_pie=({'isquios'},{'pantorrilla'}),curl_femoral_banda=({'isquios'},{'pantorrilla'}),hip_thrust=({'gluteo'},{'isquios'}),hip_thrust_una_pierna=({'gluteo'},{'isquios'}),hip_thrust_banda=({'gluteo'},{'isquios'}),limpiaparabrisas=({'oblicuos'},{'abdomen'}),pallof_press=({'oblicuos'},{'abdomen'}),lenador_polea=({'oblicuos'},{'abdomen'}),inclinacion_lateral=({'oblicuos'},{'lumbar'}),plancha_lateral=({'oblicuos'},{'abdomen'}))
def musculos(n):
    if n in PRECISO: return PRECISO[n]
    e=CATALOGO[n]; z=lambda l:set().union(*[ZONA.get(m,{m}) for m in l]) if l else set(); p=z([e['principal']]); return p,z(e['secundarios'])-p
def viste(n,V): muneco(V,*musculos(n))
# ---------- brazos y piernas por ángulos
def D(el,pl):
    # dirección del brazo: el = cuánto se levanta desde abajo; pl = plano (0 al costado, 30 el de la escápula, 90 adelante, 180 cruzado)
    e,p=math.radians(el),math.radians(pl); return A3([math.sin(e)*math.cos(p),-math.sin(e)*math.sin(p),-math.cos(e)])
def esp(v,s): return A3([v[0]*SG[s],v[1],v[2]],float)      # del lado izquierdo al lado s
def tron(R,v,s='l',b='spine_03'): return R[b]@esp(v,s)     # dirección dicha respecto del tronco -> en el mundo
def va(u0,u1,k):
    # va de una dirección a otra girando parejo, por el camino más corto
    a,b=nz(u0),nz(u1); w=math.acos(max(-1,min(1,float(a@b)))); return a if w<1e-4 else (a*math.sin((1-k)*w)+b*math.sin(k*w))/math.sin(w)
def dobla(u,codo,hacia):
    # antebrazo: sigue al brazo u y se dobla `codo` grados hacia `hacia`
    u=nz(u); q=A3(hacia,float); q=nz(q-u*(q@u)); c=math.radians(codo); return u*math.cos(c)+q*math.sin(c)
def brazo(h,s,u,f,eje):
    """mano que resulta de un brazo hacia u y un antebrazo hacia f (en el mundo, ya del lado s); eje = índice->meñique"""
    a,b,c=(J[f'{x}_{s}.head'] for x in('upperarm','lowerarm','hand')); u,f,eje=nz(u),nz(f),nz(eje); co=hombro_de(h,s)+u*np.linalg.norm(b-a); Rh=gira(A3(AG[s]['eje']),nz(c-b),eje,f)
    p=u-f; p=p if np.linalg.norm(p)>.05 else A3([SG[s]*.3,1.,-.2]); return (co+f*np.linalg.norm(c-b)+Rh@(A3(AG[s]['centro'])-c),eje,p)
def pie(h,s,u,f,rod_hacia=None,pf=0,dedos=0):
    """pie que resulta de un muslo hacia u y una canilla hacia f; pf = punta del pie (+ estirada, - recogida)"""
    a,b,c=(J[f'{x}_{s}.head'] for x in('thigh','calf','foot')); u,f=nz(u),nz(f); t=h('pelvis',a)+u*np.linalg.norm(b-a)+f*np.linalg.norm(c-b)
    p=u-f if rod_hacia is None else A3(rod_hacia,float); p=nz(p); d=nz(p-f*(p@f)); q=math.radians(pf); return (t,d*math.cos(q)+f*math.sin(q),p,-f*math.cos(q)+d*math.sin(q),dedos)
def en_punta(x,y,s,g,alza,z=0,polo=None):
    # pie apoyado en los dedos: (x, y) = base de los dedos, g = giro del pie, alza = cuánto sube el talón en grados
    d=A3(abierto(SG[s],g)); u=A3([0,0,1.]); q=math.radians(alza); df=d*math.cos(q)-u*math.sin(q); au=u*math.cos(q)+d*math.sin(q); b0=J[f'ball_{s}.head']-J[f'foot_{s}.head']; e0=b0.copy(); e0[2]=0
    r=gira([0,0,1.],e0,au,df); ba=A3([x,y,z+J[f'ball_{s}.head'][2]+.014]); return (ba-r@b0,df,polo or tuple(d+A3([0,0,.2])),au,alza)
def encima(V,y,x=.12,zona=('pelvis','spine')):
    # altura a la que una barra a lo ancho queda apoyada sobre el tronco en esa y
    q=V[(W0[:,[i for i,b in enumerate(B) if b.split('_')[0] in zona]].sum(1)>.6)&(np.abs(V[:,1]-y)<.03)&(np.abs(V[:,0])<x)]; return q[:,2].max()+.0165
def plano(x,y,s,g=10,z=0,polo=None): return ((x,y,z+TOB),abierto(SG[s],g),polo or (SG[s]*.2,-1,0))      # pie entero en el suelo (o a la altura z)
def lados(f): return {s:f(s) for s in 'lr'}
def posar(manos,pies,n=5,calla=False,**kw):
    """posa() repetido hasta calzar: manos y pies pueden ser función de (h,R), con el cuerpo ya puesto"""
    Mn=par(lambda s:((s*.40,-.05,1.0),(0,1,0),(s*.3,1,0))) if callable(manos) else manos; Pi=lados(lambda s:plano(SG[s]*.15,.03,s)) if callable(pies) else pies
    for i in range(n+1):
        V,h,R=posa(manos=Mn,pies=Pi,avisa=i==n and not calla,**kw)
        if i<n: Mn=manos(h,R) if callable(manos) else Mn; Pi=pies(h,R) if callable(pies) else Pi
    return V,h,R,Mn
def de_pie(rod=8,x=.15,g=12,inc=0,y=0):
    # de pie: cadera y pies para una rodilla apenas doblada
    return dict(cadera=(0,y,cadera_z(rod,y-.03,x-.105)),arriba=UP(inc),frente=(0,-1,0)),lados(lambda s:plano(SG[s]*x,.03,s,g))
def al_alcance(h,s,p):
    # si la pierna no llega al tobillo p, lo acerca a la cadera: el pie de atrás se despega cuando el cuerpo ya se fue
    c=h('pelvis',J[f'thigh_{s}.head']); d=A3(p[0])-c; n=float(np.linalg.norm(d)); m=pierna(5)
    return p if n<=m else (tuple(c+d*m/n),*p[1:])
def agachado(rod,tib,inc,x=.15,g=12,y=.03,z=0):
    # pies enteros en el suelo, rodilla doblada `rod` grados y canilla inclinada `tib` hacia adelante: la cadera queda donde corresponde
    lt=np.linalg.norm(J['calf_l.head']-J['thigh_l.head']); lc=np.linalg.norm(J['foot_l.head']-J['calf_l.head']); ab=(x-J['thigh_l.head'][0])/pierna(rod); dy=(lt*math.sin(math.radians(rod-tib))-lc*math.sin(math.radians(tib)))*math.sqrt(1-ab*ab)      # con los pies abiertos la pierna se ve más corta de lado
    return dict(cadera=(0,y+dy,z+cadera_z(rod,dy,x-J['thigh_l.head'][0])),arriba=UP(inc),frente=(0,-1,0)),lados(lambda s:plano(SG[s]*x,y,s,g,z=z))
def sentado(z,inc=0,y=0): return dict(cadera=(0,y,z+.128),arriba=UP(inc),frente=(0,-1,0))      # z = altura del asiento
def arco(o,p0,p1,k):
    # punto de una palanca que gira en `o` (y, z) entre p0 y p1: la palanca no cambia de largo
    o,p0,p1=A3(o,float),A3(p0,float),A3(p1,float); r=(np.linalg.norm(p0-o)+np.linalg.norm(p1-o))/2; u=va([0,*(p0-o)],[0,*(p1-o)],k); return o+u[1:]*r
def en_arco(m,yz): return {s:((m[s][0][0],float(yz[0]),float(yz[1])),*m[s][1:]) for s in m}      # deja las manos en esa y, z sin tocar lo demás
# ---------- piezas de gimnasio
def banco(E,z=.45,y0=-.25,y1=.97):
    c=(y0+y1)/2; caja((0,c,z-.035),(.30,y1-y0,.07),E['tapiz'],bis=.02); a,b=y0+.13,y1-.15; tubo((0,a,z-.08),(0,b,z-.08),E['marco'])
    for y in(a,b): tubo((0,y,.052),(0,y,z-.105),E['marco']); tubo((-.24,y,.025),(.24,y,.025),E['marco'])
def respaldo(E,cad,inc,largo=.86,ancho=.30,desde=-.08,sep=.150,patas=True):
    # respaldo pegado a la espalda de un tronco inclinado `inc` (negativo = atrás), con la cadera en `cad`
    u=A3(UP(inc)); n=A3([0,u[2],-u[1]]); c=A3(cad,float)+u*(desde+largo/2)+n*(sep+.033); caja(c,(ancho,.066,largo),E['tapiz'],ejes=[[1,0,0],n,u],bis=.02); m=c+n*.055
    tubo(m-u*largo*.42,m+u*largo*.42,E['marco'],.045)
    if patas: p=m+u*largo*.20; q=m-u*largo*.30; tubo(p,(0,p[1]+.02,.03),E['marco']); tubo((0,q[1],.03),(0,p[1]+.02,.03),E['marco']); tubo((-.24,p[1]+.02,.025),(.24,p[1]+.02,.025),E['marco'])
    return m
def asiento(E,z,y=0,largo=.36,ancho=.34,pata=True):
    caja((0,y,z-.035),(ancho,largo,.07),E['tapiz'],bis=.02)
    if pata: tubo((0,y,.03),(0,y,z-.07),E['marco'],.06)
def pila(E,x,y,sub=0,giro=0,alto=1.5,n=12):
    # torre de pesas: las placas de arriba suben `sub`. giro 0 = placas a lo ancho
    c,s=math.cos(math.radians(giro)),math.sin(math.radians(giro)); a,b=A3([c,s,0]),A3([-s,c,0]); o=A3([x,y,0.])
    for i in range(n): caja(o+A3([0,0,.12+i*.052+(sub if i>n//2 else 0)]),(.24,.11,.046),E['hierro'],ejes=[a,b,[0,0,1]],bis=.005)
    for q in(1,-1): cil(o+a*q*.09+A3([0,0,.05]),o+a*q*.09+A3([0,0,alto]),.009,E['acero'],8)
    tubo(o-a*.17+A3([0,0,.03]),o+a*.17+A3([0,0,.03]),E['marco'],.06); tubo(o-a*.17+A3([0,0,alto+.02]),o+a*.17+A3([0,0,alto+.02]),E['marco'],.06)
    for q in(1,-1): tubo(o+a*q*.155+A3([0,0,.03]),o+a*q*.155+A3([0,0,alto+.02]),E['marco'],.045)
def polea(c,eje,E,r=.055): c=A3(c,float); e=nz(eje); cil(c-e*.018,c+e*.018,r,E['hierro'],18); cil(c-e*.024,c+e*.024,r*.35,E['acero'],12)
def cable(a,b,E): cil(a,b,.0055,E['acero'],6)
def manilla(c,eje,E,tira=None,l=.062):
    # manilla de goma; si va con cable, `tira` es de dónde cuelga: dibuja el estribo hasta ahí
    c=A3(c,float); e=nz(eje); cil(c-e*l,c+e*l,.0165,E['goma'],12)
    if tira is not None:
        d=nz(A3(tira,float)-c); p=c+d*.11
        for q in(1,-1): cil(c+e*q*l,p+e*q*.012,.0055,E['acero'],6)
        cil(p,p+d*.05,.014,E['acero'],8); return p+d*.05
def cuerda(m,centro,E,largo=.085):
    # cuerda de tríceps: une las dos manos con el mosquetón en `centro`
    for s in 'lr': c,e=A3(m[s][0],float),nz(m[s][1]); cen=A3(centro,float); a=c-e*largo*.8 if np.linalg.norm(c-e-cen)<np.linalg.norm(c+e-cen) else c+e*largo*.8; b=2*c-a; cil(a,b,.013,E['goma'],10); cil(b,b+(b-a)*.12,.024,E['goma'],12); cil(a,cen,.012,E['goma'],8)
    cil(A3(centro,float),A3(centro,float)+A3([0,0,.0001])+nz(A3([0,0,1.]))*.03,.017,E['acero'],10)
def barra_corta(c,eje,E,largo=.5): c=A3(c,float); e=nz(eje); cil(c-e*largo/2,c+e*largo/2,.014,E['acero'],12); [cil(c+e*q*(largo/2-.005),c+e*q*(largo/2+.02),.02,E['goma'],12) for q in(1,-1)]
def barra_z(m,E,discos=((.11,.035),)):
    # barra Z: los agarres siguen la inclinación de cada mano y las puntas van rectas
    a,b=(A3(m[s][0],float) for s in 'lr'); u=nz(a-b); c=(a+b)/2; r=.0125
    for g,e,sg in((a,nz(m['l'][1]),1),(b,nz(m['r'][1]),-1)):
        e=e if e@u*sg>0 else -e; p,q=g-e*.075,g+e*.075; d=u*sg; x=c+d*max((q-c)@d+.06,.28)
        for i,o in((c,p),(p,q),(q,x)): cil(i,o,r,E['acero'],10)
        cil(x,x+d*.02,.026,E['acero'],12); cil(x,x+d*.17,.018,E['acero'],12); x=x+d*.02
        for R_,w in discos: cil(x,x+d*w,R_,E['hierro'],24); cil(x+d*w*.98,x+d*(w+.004),R_*.78,E['borde'],24); cil(x+d*w*.98,x+d*(w+.008),R_*.66,E['hierro'],24); x=x+d*(w+.006)
def esfera(c,r,m,n=28):
    c=A3(c,float); v=[c+A3([0,0,r]),c-A3([0,0,r])]; f=[]; na=n//2
    for i in range(1,na): t=math.pi*i/na; v+=[c+r*A3([math.sin(t)*math.cos(p),math.sin(t)*math.sin(p),math.cos(t)]) for p in np.linspace(0,2*math.pi,n,False)]
    q=lambda i,j:2+(i-1)*n+j%n
    for j in range(n):
        f+=[[0,q(1,j),q(1,j+1)],[1,q(na-1,j+1),q(na-1,j)]]+[[q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1)] for i in range(1,na-1)]
    o=malla('esfera',v,f,[m]); [setattr(p,'use_smooth',True) for p in o.data.polygons]; return o
def pesa_rusa(c,hacia,E,r=.095):
    # c = centro de la manilla; la bola cuelga hacia `hacia`
    c=A3(c,float); d=nz(hacia); x=nz(A3([1.,0,0])-d*d[0]); b=c+d*(r+.075); esfera(b,r,E['hierro'])
    P=[c-x*.055,c+x*.055,c+x*.085+d*.045,b+x*.055-d*r*.72]; cil(P[0],P[1],.0165,E['acero'],12)
    for s in(1,-1): a,e,g=c+s*x*.053,c+s*x*.082+d*.030,b+s*x*.058-d*r*.70; cil(a,e,.0165,E['hierro'],12); cil(e,g,.0165,E['hierro'],12)
def estera(E,y0,y1,x=.36): caja((0,(y0+y1)/2,.006),(2*x,y1-y0,.012),E['goma'],bis=.004)
def disco(c,eje,E,r=.20,g=.04):
    c=A3(c,float); e=nz(eje); cil(c-e*g/2,c+e*g/2,r,E['hierro'],28)
    for q in(1,-1):
        for r_,s_,m in((.78,.004,'borde'),(.70,.007,'hierro'),(.14,.010,'acero')): cil(c+e*q*g*.48,c+e*q*(g/2+s_),r*r_,E[m],28)
def mancuernas(m,E,cuales='lr',**kw): [mancuerna(m[s][0],m[s][1],E,**kw) for s in cuales]
