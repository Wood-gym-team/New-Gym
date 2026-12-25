# Paso 3: las poses de cada ejercicio (0 = inicio, 1 = final) y su dibujo. Uso en LEEME.md
from pose import *
import sys
par=lambda f:{'l':f(1),'r':f(-1)}
def abierto(sg,g): g=math.radians(g); return (sg*math.sin(g),-math.cos(g),0)
def L(a,b,k):
    # punto intermedio entre inicio y final; sirve para números, puntos y listas anidadas
    return tuple(L(u,v,k) for u,v in zip(a,b)) if isinstance(a,(tuple,list)) else a+(b-a)*k
TOB=.114   # altura del tobillo con zapatilla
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
PIERNAS=W0[:,[i for i,b in enumerate(B) if b.split('_')[0] in('thigh','calf')]].sum(1)>.6
def pegada(V,z,x=.24):
    # y de una barra que roza las piernas por delante a la altura z
    q=V[PIERNAS&(np.abs(V[:,2]-z)<.035)&(np.abs(V[:,0])<x)]; return q[:,1].min()-.019
def press_banca(k):
    E=equipo(); z=.45
    g=L((.47,1.075),(.36,.712),k); bar=A3([0,g[0],g[1]])
    V,h,_=posa((0,0,z+.125),(0,1,.02),(0,0,1),par(lambda s:((s*.39,*g),(s,0,0),(s*.75,-.45,-.6))),par(lambda s:((s*.29,-.37,TOB),abierto(s,14),(s*.35,-.2,1))),curva=(-6,-6,2),cuello=(4,6),hombro=.10)
    muneco(V,{'pecho'},{'triceps','hombro_anterior'}); barra(bar,(1,0,0),E)
    caja((0,.36,z-.035),(.30,1.22,.07),E['tapiz'],bis=.02); tubo((0,-.16,z-.08),(0,.86,z-.08),E['marco'])
    for y in(-.10,.80): tubo((0,y,.052),(0,y,z-.107),E['marco'])
    tubo((-.24,-.10,.025),(.24,-.10,.025),E['marco'])
    for s in(1,-1): tubo((s*.50,.70,.03),(s*.50,.70,1.10),E['marco']); caja((s*.50,.64,1.075),(.05,.10,.03),E['acero']); tubo((s*.50,.46,.025),(s*.50,.92,.025),E['marco'])
    tubo((-.475,.80,.025),(.475,.80,.025),E['marco'])
    return dict(obj=(0,.16,.56),dist=4.5,az=152,el=38)
def sentadilla(k):
    E=equipo(); inc,hz,cur=L((3,.898,(0,0,0)),(35,.475,(0,0,0)),k); y=0
    for _ in range(6):
        up=(0,-math.sin(math.radians(inc)),math.cos(math.radians(inc)))
        a=dict(cadera=(0,y,hz),arriba=up,frente=(0,-1,0),pies=par(lambda s:((s*.21,.03,TOB),abierto(s,24),(s*.45,-1,0))),curva=cur,cuello=(-inc*.12,-inc*.18))
        V,h,_=posa(manos=par(lambda s:((s*.4,0,1.2),(s,0,0),(0,1,-1))),**a); b=h('spine_03',J['spine_03.tail']+A3([0,.092,.002])); y+=-.045-b[1]
    V,h,_=posa(manos=par(lambda s:((s*.42,b[1],b[2]),(s,0,0),(s*.25,.75,-1))),hombro=.05,**a)
    muneco(V,{'cuadriceps'},{'gluteo','aductor','isquios','lumbar'}); barra(b,(1,0,0),E); return dict(obj=(0,0,.80),dist=5.2,az=38,el=9)
def jalon(k):
    E=equipo(); g=L((-.065,1.703),(-.075,1.085),k); inc=L(-4,-10,k); up=(0,-math.sin(math.radians(inc)),math.cos(math.radians(inc)))
    V,h,_=posa((0,0,.625),up,(0,-1,0),par(lambda s:((s*.43,*g),(s,0,L(-.12,-.05,k)),(s*.9,-.3,-1))),par(lambda s:((s*.21,-.36,TOB),abierto(s,8),(s*.1,-1,1))),curva=(0,-2,-4),cuello=(-2,-4),hombro=L(.42,0,k),encoge=L(.12,-.06,k))
    muneco(V,{'dorsal'},{'biceps'})
    c=A3([0,*g]); cil(c-A3([.40,0,0]),c+A3([.40,0,0]),.014,E['acero'],10)
    for s in(1,-1): cil(c+A3([s*.39,0,0]),c+A3([s*.56,0,-.06]),.017,E['goma'],10)
    top=A3([0,-.11,2.12]); cil(c,c+A3([0,0,.07]),.02,E['acero'],8); cil(c+A3([0,0,.05]),top,.0055,E['acero'],6)
    cil(top+A3([-.018,0,.02]),top+A3([.018,0,.02]),.055,E['hierro'],18)
    tubo((0,-.10,2.19),(0,-.86,2.19),E['marco'],.06); tubo((0,-.80,.03),(0,-.80,2.19),E['marco'],.07); tubo((-.32,-.80,.03),(.32,-.80,.03),E['marco'],.06); tubo((0,-.80,.03),(0,.16,.03),E['marco'],.06)
    sub=L(0,.42,k)
    for i in range(12): caja((0,-.68,.12+i*.052+(sub if i>6 else 0)),(.24,.11,.046),E['hierro'],bis=.005)
    for s in(1,-1): cil((s*.09,-.68,.05),(s*.09,-.68,2.15),.009,E['acero'],8)
    caja((0,.04,.462),(.34,.36,.07),E['tapiz'],bis=.02); tubo((0,.04,.03),(0,.04,.43),E['marco'],.06)
    cil((-.29,-.25,.785),(.29,-.25,.785),.055,E['tapiz'],14); tubo((0,-.46,.03),(0,-.46,.79),E['marco'],.045); tubo((0,-.46,.785),(0,-.25,.785),E['marco'],.04)
    return dict(obj=(0,-.24,1.06),dist=6.1,az=142,el=9)
def laterales(k):
    E=equipo(); el=math.radians(L(12,90,k)); pl=math.radians(L(30,41,k)); C=J['upperarm_l.head']; ra=alcance(12); u=A3([math.sin(el)*math.cos(pl),-math.sin(el)*math.sin(pl),-math.cos(el)]); q=C
    for i in range(4):
        # el brazo sube en el plano de la escápula (30 grados adelante) hasta la altura del hombro, con el codo apenas doblado
        g=q+u*ra; f=lambda s:((s*g[0],g[1],g[2]),(s*math.sin(pl),math.cos(pl),0),(s*.3,1,-.2) if k<.5 else (s*.15,.9,-.45)); V,h,_r=posa((0,0,cadera_z(8,.03,.045)),(0,-.02,1),(0,-1,0),par(f),par(lambda s:((s*.15,.03,TOB),abierto(s,12),(s*.2,-1,0))),hombro=L(.03,.08,k),encoge=L(0,.05,k),avisa=i>2); q=h('clavicle_l',J['upperarm_l.head'])
    muneco(V,{'hombro_lateral'},set())
    for s in(1,-1): c,e,_=f(s); mancuerna(c,e,E)
    return dict(obj=(0,0,.88),dist=5.2,az=30,el=26)
def rumano(k):
    E=equipo(); inc,cy=L((2,.035),(68,.215),k); up=(0,-math.sin(math.radians(inc)),math.cos(math.radians(inc))); hz=cadera_z(16,cy-.03,.035); by,bz=L((-.13,.85),(-.05,.53),k)
    for i in range(6):
        # rodilla fija cerca de 15 grados, espalda neutra, brazos colgando y barra pegada a las piernas
        V,h,_r=posa((0,cy,hz),up,(0,-1,0),par(lambda s:((s*.33,by,bz),(s,0,0),(s*.6,.8,0))),par(lambda s:((s*.14,.03,TOB),abierto(s,10),(s*.18,-1,0))),cuello=L((0,0),(-6,-8),k),hombro=L(.02,.10,k),avisa=i>4); by=pegada(V,bz); bz=colgando(h,.33,by)
    muneco(V,{'isquios','gluteo'},{'lumbar'}); barra((0,by,bz),(1,0,0),E); return dict(obj=(0,.02,.80),dist=5.2,az=118,el=9)
TODOS=dict(press_banca=press_banca,sentadilla=sentadilla,jalon=jalon,laterales=laterales,rumano=rumano)
def puntos():
    dg=bpy.context.evaluated_depsgraph_get(); return np.concatenate([A3([o.matrix_world@v.co for v in o.data.vertices]) for o in bpy.data.objects if o.type=='MESH'])
if __name__=='__main__':
    # python3 ejercicios.py ancho muestras ejercicio[:az:el],... carpeta [k1,k2,...]   (k: 0 = inicio, 1 = final)
    W_,mu=int(sys.argv[1]),int(sys.argv[2]); asp=1.5; dest=os.path.abspath(sys.argv[4] if len(sys.argv)>4 else AQUI+'/salida'); os.makedirs(dest,exist_ok=True)
    ks=[float(a) for a in sys.argv[5].split(',')] if len(sys.argv)>5 else [0,1]
    for n in sys.argv[3].split(','):
        n,*o=n.split(':'); P=[]
        for k in(0,.5,1): print(n,k); limpia(); c=TODOS[n](k); P.append(puntos())
        if o: c['az'],c['el']=float(o[0]),float(o[1])
        obj,D=encuadra(np.concatenate(P),c['az'],c['el'],asp=asp)
        for k in ks:
            limpia(); TODOS[n](k); sombra(); luces_camara(obj,D,c['az'],c['el'],res=(W_,int(W_/asp)),muestras=mu); pinta(f'{dest}/{n}{"_"+o[0] if o else ""}_{k:g}.png')
