# Muñecos sueltos, sin fondo, para las escenas de un reel. Remotion los pone sobre el escenario.
# Uso: python3 figuras.py <carpeta> [nombres separados por coma, o todos] [alto] [muestras]     Necesita italo.npz (LEEME.md). Unos 10 s cada uno
from espejo import *
mezc=lambda a,b,t:a+(b-a)*t
def nivel(t):
    # cuerpo entre flaco (0) y su prime (1)
    k={q:mezc(FLACO[q],PRIME[q],t) for q in FLACO}; z=sorted({a for a,_,_ in T_FLACO+T_PRIME}); f=lambda T,i:np.interp(z,[x[0] for x in T],[x[i] for x in T])
    return cuerpo(k,list(zip(z,mezc(f(T_FLACO,1),f(T_PRIME,1),t),mezc(f(T_FLACO,2),f(T_PRIME,2),t))),mezc(.030,-.008,t),.75*(1-t))
def doble_biceps(inc=0,cab=(0,0,0)):
    a,P=de_pie(rod=6,x=.19,g=20,inc=inc)
    def f(h,R):
        r={}
        for s in 'lr': u=tron(R,D(93,12),s); fo=dobla(u,118,tron(R,(-.10,-.10,1),s)); r[s]=brazo(h,s,u,fo,tron(R,(.15,-1,0),s))
        return r
    return posar(f,P,hombro=.05,encoge=.12,curva=(-2,-3,-3),cuello=((2,0,0),cab),**a)[0]
def cansado():
    a=sentado(.45,inc=24)
    P=lados(lambda s:plano(SG(s)*.19,-.44,s,16))
    def f(h,R):
        r={}
        for s in 'lr': u=nz(A3([SG(s)*.10,-.62,-.78])); fo=nz(A3([-SG(s)*.22,-.42,-.85])); r[s]=brazo(h,s,u,fo,(0,.5,-1) if 0 else (SG(s)*.2,1,-.4))
        return r
    V=posar(f,P,hombro=.10,encoge=-.12,curva=(9,11,11),cuello=((16,0,0),(20,0,0)),suelta=.75,**a)[0]; E=equipo_cine(); caja((0,.06,.40),(.62,.40,.10),E['tapiz'],bis=.03); [tubo((x,y,0),(x,y,.35),E['marco'],.05) for x in(-.25,.25) for y in(-.08,.20)]; return V
def salta():
    # salto de un bloque a otro: una rodilla arriba, la otra pierna atrás y un puño al cielo
    P=lambda h,R:dict(r=pie(h,'r',(-.05,-1,-.05),(0,.30,-1),pf=12),l=pie(h,'l',(.06,.42,-1),(.02,1,-.62),pf=38))
    def f(h,R):
        u=tron(R,D(158,80),'l'); fo=nz(A3([-.02,-.30,1])); v=tron(R,D(52,-78),'r'); g=dobla(v,80,(-.1,-.4,-1)); return dict(l=brazo(h,'l',u,fo,(.2,-1,-.2)),r=brazo(h,'r',v,g,(0,0,-1)))
    return posar(f,P,cadera=(0,0,1.25),arriba=UP(9),frente=(0,-1,0),hombro=dict(l=.05,r=-.06),encoge=dict(l=.16,r=0),curva=(0,(0,0,4),(0,0,6)),cuello=((-6,0,0),(-8,0,0)))[0]
def press(d):
    def g():
        G=E0.TODOS['press_militar_barra'].__globals__; v=G['barra']; G['barra']=lambda c,e,E,**k:v(c,e,E,discos=d); ACT['f']=0
        try: E0.TODOS['press_militar_barra'](1)
        finally: G['barra']=v
        return REG['p'][0]
    return g
def choca(lado,alto):
    a,P=de_pie(rod=8,x=.16,g=12,inc=3)
    P[lado]=plano(SG(lado)*.14,-.20,lado,8); P['l' if lado=='r' else 'r']=plano(SG('l' if lado=='r' else 'r')*.15,.22,'l' if lado=='r' else 'r',18); a=dict(a,cadera=(0,.02,cadera_z(8,.2,.04)))
    def f(h,R):
        r=brazos(14,20,38,(-.2,-1,0),.4)(h,R); q=hombro_de(h,lado); u=nz(A3([SG(lado)*.10,-.80,-.42])); g=A3([SG(lado)*.06,0,alto]); co=q+u*.28; fo=nz(A3([-SG(lado)*.02,-1,(alto-co[2])/.30*.8])); r[lado]=brazo(h,lado,u,fo,(0,0,-1)); return r
    return posar(f,P,hombro={lado:.12,('l' if lado=='r' else 'r'):0},curva=(1,2,2),cuello=((2,0,0),(2,0,0)),**a)[0]
def ej(n,k,f=.75):
    def g(): ACT['f']=f; E0.TODOS[n](k); return REG['p'][0]
    return g
# nombre: (nivel del cuerpo, pose, ángulo de la cámara, elevación, ya trae su malla)
FIG=dict(
 flaco=(0,lambda:doble_biceps(0,(-4,0,0)),152,4,0), prime=(1,lambda:doble_biceps(-1,(4,0,0)),-8,2,0),
 salto=(.35,salta,-62,2,0),
 pierna=(.4,ej('sentadilla_mancuernas',.72,.16),32,5,1),
 mes1=(.35,press(((.13,.03),)),18,-1,1), mes2=(.45,press(((.18,.04),)),18,-1,1), mes3=(.55,press(((.225,.045),(.225,.045))),18,-1,1),
 cansado=(.55,cansado,38,5,0),
 puno_prime=(1,lambda:choca('r',1.22),62,3,0), puno_flaco=(0,lambda:choca('l',1.22),-62,3,0))
def pinta_figura(n,dest,alto,mu):
    t,post,az,el,ya=FIG[n]; limpia(); ACT['f']=0; V=arma(nivel(t),post)
    if not ya: pon(V,mats())
    bpy.context.view_layer.update(); pts=[V]
    for o in bpy.data.objects:
        if o.type=='MESH' and o.name.split('.')[0]!='m': pts.append(A3([tuple(o.matrix_world@v.co) for v in o.data.vertices]))
    pts=np.concatenate(pts); asp=(np.ptp(pts@A3([math.cos(math.radians(az)),math.sin(math.radians(az)),0]))+.06)/(np.ptp(pts[:,2])+.06+.25*abs(math.sin(math.radians(el)))); W=int(alto*asp)//2*2
    c,D=encuadra(pts,az,el,lente=70,asp=W/alto,margen=1.05); a,e=math.radians(az),math.radians(el); pos=c+A3([math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)])*D
    lado=lambda g,d,z:(c[0]+math.sin(a+math.radians(g))*d,c[1]-math.cos(a+math.radians(g))*d,z); m=(c[0],c[1],c[2]+.15)
    area(lado(-42,2.7,2.7),m,.9,165,(1,.94,.86)); area(lado(150,2.0,2.3),m,.5,210,(1,.60,.27),1.6); area(lado(-140,2.0,2.2),m,.5,150,(.80,.88,1),1.5); area(lado(60,3,1.2),m,1.6,26,(1,.84,.68))
    sc=bpy.context.scene; cd=bpy.data.cameras.new('c'); cd.lens=70; cd.sensor_width=36; cd.sensor_fit='HORIZONTAL'; co=bpy.data.objects.new('c',cd); bpy.context.collection.objects.link(co); co.location=pos; co.rotation_euler=(Vector(c)-co.location).to_track_quat('-Z','Y').to_euler(); sc.camera=co
    ajustes(W,alto,mu); sc.render.film_transparent=True; sc.render.image_settings.color_mode='RGBA'; pinta(dest)
if __name__=='__main__':
    d=os.path.abspath(sys.argv[1]); os.makedirs(d,exist_ok=True); q=list(FIG) if len(sys.argv)<3 or sys.argv[2]=='todos' else sys.argv[2].split(',')
    for n in q: pinta_figura(n,f'{d}/{n}.png',int(sys.argv[3]) if len(sys.argv)>3 else 500,int(sys.argv[4]) if len(sys.argv)>4 else 10)
