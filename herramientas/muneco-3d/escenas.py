# Las escenas ilustradas del reel de la promesa: cada una deja su muñeco sin fondo y, las del gimnasio, también el fondo.
# Uso: python3 escenas.py <carpeta> [nombres separados por coma, o todas] [f = también el fondo]     Cada muñeco tarda unos 6 s; un fondo, cerca de 1 min
import sys
from figuras import *
from ilustra import *
W,H=2160,3840
CU={}
def zapatos(c,k=.86):
    # zapatillas un poco más chicas que en la app: en un plano cercano se veían enormes
    V,VA,J1=c; q=np.zeros(len(V),bool); q[T0[(PIEZA>=3)&(PIEZA!=6)].ravel()]=True
    for sg in(1,-1): m=q&(V[:,0]*sg>0); o=A3([V[m,0].mean(),J1['foot_l.head'][1],0]); V[m,:2]=o[:2]+(V[m,:2]-o[:2])*[.90,k]
    return V,V+(VA-V)*(~q)[:,None],J1
def cuerpo_de(t,def_=None):
    k=(t,def_); CU.setdefault(k,zapatos(define(nivel(t),def_ if def_ is not None else mezc(.25,.85,t)))); return CU[k]
def pose_de(t,post,g=0,en=(0,0,0),**k):
    V=arma(cuerpo_de(t),post); return gira_z(V,g)+A3(en) if g or any(en) else V
UC={}
def camz(*x): UC['c']=_camz(*x); return UC['c']
def _camz(az,el,d,a,lente,roll=0):
    q,e=math.radians(az),math.radians(el); return Cam((a[0]+math.sin(q)*math.cos(e)*d,a[1]-math.cos(q)*math.cos(e)*d,a[2]+math.sin(e)*d),a,lente,W,H,roll)
def jaula(E,y0=-.62,y1=.72,x=.60,z=2.25,gancho=None):
    for s in(1,-1):
        for y in(y0,y1): tubo((s*x,y,0),(s*x,y,z),E['marco'],.07)
        tubo((s*x,y0,z-.03),(s*x,y1,z-.03),E['marco'],.06); tubo((s*x,y0,.04),(s*x,y1,.04),E['marco'],.06)
        if gancho: caja((s*x,y0+.07*(1 if gancho[1]>y0 else -1),gancho[0]-.035),(.05,.12,.03),E['acero'])
    for y in(y0,y1): tubo((-x,y,z-.03),(x,y,z-.03),E['marco'],.06)
DIS=((.225,.05),(.225,.05))
# ---------- escenas
def promesa():
    # de lado y un poco por detrás: se ve que mira su reflejo, y el reflejo le devuelve la mirada en su prime
    YM=-.78
    def p(cu,enc,cue):
        def g(): a,P=de_pie(rod=5,x=.14,g=14,inc=-1); return posar(brazos(13,20,22,(-.2,-1,0),.4),P,encoge=enc,curva=cu,cuello=cue,suelta=.35,**a)[0]
        return g
    A=pose_de(0,p((3,6,8),-.12,((4,0,0),(-10,0,0)))); R=pose_de(1,p((-1,-2,-3),.02,((3,0,0),(0,0,0)))); R=R*[1,-1,1]+[0,2*YM,0]
    cam=Cam((3.5,4.9,1.75),(.08,-.72,.90),70,W,H); q=[(-.30,YM,.05),(1.08,YM,.05),(1.08,YM,2.02),(-.30,YM,2.02)]
    a=dibuja(cam,[dict(V=R,reves=True)],luz=(.55,.8,-.5),contra=(-.9,.3,.5),piso=False,recorta=q); b=dibuja(cam,[dict(V=A)],luz=(-.45,.75,-.5),contra=(-.95,.2,.35)); guarda(a,DEST+'/promesa-reflejo.webp'); print('espejo',(cam(A3(q))[:,:2]/2).round().tolist()); return b
def dias():
    def g():
        a,P=de_pie(rod=6,x=.13,g=12,inc=1)
        def f(h,R):
            r=brazos(10,6,16,(-.2,-1,0),.4)(h,R); u=tron(R,D(74,82),'r'); r['r']=brazo(h,'r',u,nz(u+A3([0,0,.20])),(0,0,1)); return r
        return posar(f,P,curva=(1,1,0),cuello=((2,0,0),(0,0,0)),hombro=dict(r=.10,l=0),suelta=.25,**a)[0]
    return dibuja(camz(-66,2,4.2,(0,-.46,1.16),76),[dict(V=pose_de(.3,g),rojo=())])
def sentadilla():
    limpia(); E=equipo_cine(); V=arma(cuerpo_de(.45),lambda:(E0.TODOS['sentadilla'](.93),REG['p'][0])[1]); jaula(E,-.95,.75); return dibuja(camz(66,-1,4.4,(0,-.02,.64),62),[dict(V=V,rojo=('cuad','isq','adu'),f=1)],del_equipo())
def descanso():
    limpia(); E=equipo_cine()
    def g():
        a=sentado(.45,inc=27); P=lados(lambda s:plano(SG(s)*.20,-.42,s,18))
        def f(h,R):
            r={}
            for s in 'lr': k=h(f'calf_{s}',J[f'calf_{s}.head']); r[s]=(k+A3([-SG(s)*.055,-.10,.075]),(SG(s)*.55,-.2,-.8),(SG(s)*.9,.3,-.25))
            return r
        return posar(f,P,hombro=.06,encoge=-.06,curva=(5,6,6),cuello=((-4,0,0),(-16,0,0)),suelta=.6,**a)[0]
    V=arma(cuerpo_de(.45),g); caja((0,.05,.40),(.34,1.05,.09),E['tapiz'],bis=.03); [tubo((x,y,0),(x,y,.35),E['marco'],.05) for x in(-.12,.12) for y in(-.36,.46)]
    jaula(E,1.15,2.35,gancho=(1.36,1)); barra((0,1.02,1.36),(1,0,0),E,discos=DIS)
    cil((.52,-.25,0),(.52,-.25,.20),.038,mat('agua','#9A5A2A'),20); cil((.52,-.25,.20),(.52,-.25,.245),.022,E['hierro'],16)
    return dibuja(camz(28,0,4.0,(.16,.0,.70),46),[dict(V=V,rojo=('cuad','adu'),f=1)],del_equipo())
def progreso():
    limpia(); E=equipo_cine(); N=mat('nuevo','#F39D4A'); G=E0.TODOS['peso_muerto'].__globals__; v=G['barra']; R={}
    def ba(c,e,E_,**k): v(c,e,E_,discos=((.225,.05),(.20,.04))); R['c']=A3(c,float)
    G['barra']=ba
    try: V=arma(cuerpo_de(.55),lambda:(E0.TODOS['peso_muerto'](1),REG['p'][0])[1])
    finally: G['barra']=v
    for s in(1,-1): x=.66+.03+.056+.046; c=R['c']; cil(c+A3([s*x,0,0]),c+A3([s*(x+.045),0,0]),.17,N,32); cil(c+A3([s*(x+.044),0,0]),c+A3([s*(x+.052),0,0]),.045,E['hierro'],18)
    return dibuja(camz(36,-4,4.0,(.26,-.05,.84),45),[dict(V=V)],del_equipo())
def descarga():
    # recupera el aire con las manos en las rodillas
    def g():
        a,P=de_pie(rod=46,x=.20,g=20,inc=50)
        def f(h,R):
            r={}
            for s in 'lr': k=h(f'calf_{s}',J[f'calf_{s}.head']); r[s]=(k+A3([SG(s)*.01,-.055,.135]),(SG(s)*.9,-.45,0),(SG(s)*.9,.35,0))
            return r
        return posar(f,P,hombro=.08,encoge=.10,curva=(6,7,7),cuello=((6,0,0),(10,0,0)),abiertas=True,**a)[0]
    return dibuja(camz(36,3,3.9,(0,-.16,.69),54),[dict(V=pose_de(.5,g))])
def camino():
    # el mismo caminante en tres momentos: flaco, a los tres meses y en su prime
    def g(f_):
        def q():
            P=dict(l=pie_(f_,'l',-.21,0),r=pie_(f_,'r',.23,1)); return posar(lambda h,R:{s:(lambda u:brazo(h,s,u,dobla(u,30,(0,-1,.2)),(0,-1,-.2)))(nz(A3([SG(s)*.16,-.42 if s=='r' else .34,-1]))) for s in 'lr'},P,cadera=(0,0,cadera_z(6,.22,.05)),arriba=UP(3),frente=(0,-1,0),curva=(1,2,1),cuello=((1,0,0),(-2,0,0)),hombro=.03)[0]
        return q
    def pie_(f_,s,y,tras): return plano(SG(s)*.10,y,s,6) if not tras else pie_tras(s,y)
    def pie_tras(s,y): return en_punta(SG(s)*.10,y,s,6,24)
    c=[]
    for t,y in((0,1.02),(.4,.12),(1,-.86)): c.append(dict(V=pose_de(t,g(t),en=(0,y,0))))
    return dibuja(camz(-48,2,6.2,(.0,.07,.82),54),c)
def cierre():
    limpia(); ca,sa=0,0
    A=pose_de(1,lambda:choca('r',1.20)); B_=pose_de(.1,lambda:choca('l',1.20)); mr=A3(REG['manos']['l'][0]); B_=B_*[1,1,1]
    def junta(V,lado): return V
    # se miran de frente: el segundo gira media vuelta y los puños se encuentran
    pa=A[np.argsort(A[:,1])[:60]].mean(0); B2=gira_z(B_,180); pb=B2[np.argsort(-B2[:,1])[:60]].mean(0); B2=B2+A3([pa[0]-pb[0],pa[1]-.012-pb[1],0]); m=(pa[1])
    return dibuja(camz(84,1,4.9,(0,m,.84),57),[dict(V=A),dict(V=B2)])
def gimnasio(cam,dest,esc=.5,mu=28):
    # la sala, según las fotos que mandó Francois: ventanal negro a un jardín de palmeras, listones y piedra negra, techo de madera y piso de goma. Fuera de foco: es solo fondo
    limpia(); E=equipo_cine(); caja((0,0,-.01),(18,18,.02),mat('piso','#17181b',.42),bis=0); ju=mat('junta','#08080a',.9)
    d=cam.d.copy(); d[2]=0; d=nz(d); lat=A3([-d[1],d[0],0]); lat=lat if lat@cam.r>0 else -lat; ba=A3([cam.p[0],cam.p[1],0]); D0=-(ba@d); G=lambda u,v,z: d*v+lat*u+A3([0,0,z]); ej=[lat,d,A3([0,0,1.])]; bl=lambda u,v,z,t,m,b=0: caja(G(u,v,z),t,m,ejes=ej,bis=b); rn=np.random.default_rng(7)
    for i in range(-7,8): bl(i+.35,0,.0005,(.008,12,.002),ju); bl(0,i+.2,.0005,(12,.008,.002),ju) if i<4 else None
    F=mat('marco_v','#0c0c0e',.4,.5); st=mat('piedra','#1d1c1c',.9); V1=3.2; U1=.72; ZT=2.72
    # ventanal
    for u in np.arange(U1,-6,-1.16): bl(u,V1,ZT/2,(.075,.11,ZT),F,.006)
    bl(U1/2-3.2,V1,.05,(7.2,.13,.10),F); bl(-2.6,V1,ZT,(6.8,.16,.20),F); bl(0,V1+.05,ZT+.55,(14,.2,.95),mat('viga','#131211',.7))
    # listones y piedra
    w=mat('liston','#54301a',.5); bl(1.37,V1+.05,1.4,(1.25,.05,2.9),mat('tras','#0a0807',.9)); [bl(u,V1-.03,1.4,(.048,.07,2.8),w,.004) for u in np.arange(.80,1.98,.092)]
    for z in np.arange(0,2.8,.17):
        u=2.0+rn.uniform(0,.1)
        while u<5: l=rn.uniform(.22,.5); bl(u+l/2,V1+rn.uniform(-.02,.03),z+.085,(l-.012,.16,.158),st,.014); u+=l
    led=luz_mat('led',(1,.42,.10),2.4)
    for z in(.55,1.05,1.55):
        bl(2.9,V1-.24,z,(1.5,.32,.04),mat('repisa','#5a3319',.5)); bl(2.9,V1-.10,z+.42,(1.5,.02,.015),led)
        for j in range(6):
            u=2.28+j*.25; rr=.058+.004*j
            for q in(-.08,.08): cil(G(u,V1-.24+q-.035,z+.03+rr),G(u,V1-.24+q+.035,z+.03+rr),rr,E['hierro'],8)
    # techo de tablas con vigas y focos
    te=mat('techo','#7a4722',.55); [bl(u,0,3.2,(.19,9,.04),te,.004) for u in np.arange(-6,6,.2)]; [bl(0,v,3.10,(12,.12,.16),mat('viga2','#4a2a14',.55)) for v in(-.3,1.0,2.3)]; bl(.9,1.2,3.02,(.05,3.4,.05),F)
    for v in(.4,1.4,2.4): cil(G(.9,v,3.0),G(.9,v,2.86),.035,F,12); cil(G(.9,v,2.862),G(.9,v,2.855),.028,luz_mat('foco',(1,.66,.35),14),12)
    # el jardín al atardecer
    bl(-2,9,-.03,(22,11.4,.04),mat('pasto','#2c3d18',.9)); bl(-2,V1+.9,-.005,(14,1.7,.03),mat('deck','#55311a',.6)); bl(-2,10.2,.9,(22,.1,1.9),mat('cerco','#4d2e1a',.8))
    ho=[mat('hoja',c,.45) for c in('#34551f','#466a26','#28431d','#5b7a2c')]; mc=mat('maceta','#1c1c1f',.6); vv={i:([],[]) for i in range(4)}
    def hoja(b,az,l,cae,an,k,tiras):
        # un arco que sube y cae; con tiras es palmera y sin tiras, hoja ancha
        t=np.linspace(0,1,9); h=A3([math.cos(az),math.sin(az),0]); p=b+np.outer(t*l*.85,h)+np.outer(l*(.95*t-cae*t*t),[0,0,1.]); s_=A3([-h[1],h[0],0]); P,F_=vv[k]
        if not tiras:
            for i in range(8):
                a1,a2=an*math.sin(math.pi*min(.98,t[i]+.05)),an*math.sin(math.pi*min(.98,t[i+1]+.05)); n=len(P); P.extend([p[i]-s_*a1,p[i]+s_*a1,p[i+1]+s_*a2,p[i+1]-s_*a2]); F_.append([n,n+1,n+2,n+3])
        else:
            for i in np.linspace(1,7.9,18):
                j=int(i); q=p[j]+(p[j+1]-p[j])*(i-j); ta=nz(p[j+1]-p[j]); L_=an*2.6*math.sin(math.pi*(.12+.8*i/8.6))
                for sg in(1,-1): n=len(P); e=nz(s_*sg+ta*.7-A3([0,0,.35])); P.extend([q,q+ta*.045,q+e*L_]); F_.append([n,n+1,n+2])
    for _ in range(95):
        u,v=rn.uniform(-7,2.6),rn.uniform(V1+1.9,9.6); al=rn.uniform(.0,2.7)*(v>6.2); ti=rn.random()<.6; k=int(rn.integers(4)); b=G(u,v,al)
        if al>.3: cil(G(u,v,0),b,.05,w,8)
        for j in range(11): hoja(b,j*2.4+rn.uniform(-.3,.3),rn.uniform(1.0,1.8),rn.uniform(.6,1.15),rn.uniform(.11,.19),k,ti)
    for u,v,z in((-2.15,V1-.55,.45),(.25,V1+.7,.4)):
        cil(G(u,v,0),G(u,v,z),.16,mc,24,r2=.21); [hoja(G(u,v,z),j*2.4,rn.uniform(.8,1.2),rn.uniform(.5,.9),.12,1,True) for j in range(13)]
    for k,(P,F_) in vv.items(): malla('hoja',P,F_,[ho[k]]) if P else None
    bl(-2,15,4,(40,.1,14),luz_mat('cielo',(1,.60,.28),.42))
    so=bpy.data.lights.new('sol','SUN'); so.energy=5.5; so.angle=.05; so.color=(1,.72,.42); ob=bpy.data.objects.new('sol',so); bpy.context.collection.objects.link(ob); ob.rotation_euler=Vector(tuple(-(G(-4.5,-2.2,7.5)-G(0,0,0)))).to_track_quat('-Z','Y').to_euler()
    area(tuple(G(-2.5,V1+.4,2.4)),tuple(G(-1.5,0,0)),2.2,22,(1,.74,.48)); area(tuple(G(1.4,V1-1.1,3.0)),tuple(G(1.4,V1,.8)),.25,30,(1,.66,.36)); area(tuple(G(2.9,V1-1.1,3.0)),tuple(G(2.9,V1,1.0)),.25,26,(1,.66,.36)); area(tuple(G(0,-1.5,2.2)),tuple(G(0,1.5,3.2)),2,14,(1,.72,.44))
    camara(tuple(cam.p),tuple(cam.p+cam.d*4),cam.f/cam.W*24,2.0,tuple(cam.p+cam.d*3.9)); ajustes(int(1080*esc),int(1920*esc),mu); sc=bpy.context.scene; sc.view_settings.exposure=0; sc.render.image_settings.file_format='WEBP'; sc.render.image_settings.quality=88; pinta(dest)
GIM=('sentadilla','descanso','progreso','cierre')
ESC=dict(promesa=promesa,dias=dias,sentadilla=sentadilla,descanso=descanso,progreso=progreso,descarga=descarga,camino=camino,cierre=cierre)
if __name__=='__main__':
    DEST=os.path.abspath(sys.argv[1]); os.makedirs(DEST,exist_ok=True)
    for n in(list(ESC) if len(sys.argv)<3 or sys.argv[2]=='todas' else sys.argv[2].split(',')):
        import time; t=time.time(); guarda(ESC[n](),f'{DEST}/{n}.webp'); print(n,round(time.time()-t,1),flush=True)
        if len(sys.argv)>3 and n in GIM: gimnasio(UC['c'],f'{DEST}/{n}-fondo.webp'); print('fondo',round(time.time()-t,1),flush=True)
