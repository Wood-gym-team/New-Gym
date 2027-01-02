# El personaje del reel de la promesa, cuadro por cuadro, sin fondo y con su sombra, listo para ponerlo sobre los fondos en reels/src/promesa.tsx
# Uso: python3 reel_promesa.py <carpeta> <escena> [de:a o lista de cuadros] [escala] [muestras]      python3 reel_promesa.py <carpeta> fondos [escenas]
import os,sys
if 'duerme' in sys.argv: os.environ['DESCALZO']='1'
from promesa import *
import escenas as ES
from ilustra import Cam
W,H,FPS=1080,1920,24
YM=-.78      # el espejo está frente a él; su reflejo queda a la misma distancia, del otro lado
def reflejo(i): t=.06+i/72*.70; return [P_(pose_n(1.,lambda:doble(t,1)),g=180,en=(0,2*YM,0))]
def espejo_(i): t=.06+i/72*.70; return [P_(pose_n(0.,lambda:doble(t,0)))]
def prime(i): t=.40+i/72*.95; return [P_(pose_n(1.,lambda:doble(t,1)))]
def triste(i): t=min(.97,.60+i/40*.37); return [P_(pose_n(0.,lambda:doble(t,0)))]
def anda(i): return [P_(pose_n(0.,lambda:(con(0,'suelta'),pasea(i/26))[1]))]
def sentadi(i): E=equipo_cine(); ES.jaula(E,-.95,.75); k=(1-math.cos(math.pi*i/40))/2; con(0,None); return [P_(pose_n(.45,lambda:(E0.TODOS['sentadilla'](k),REG['p'][0])[1]),act=ROJO_C*(.35+.65*k))]
def duerme_(i): t=i/108; cama_(t); f=1-sv(.25,.95,t); return [P_(pose_n(.45,lambda:duerme(t)),act=ROJO_Q*f)]
ROJO_Q=paso(.40,.60,ZP[:,[ZON.index(z) for z in('cuad','adu')]].sum(1))
def estudia2(i): return estudia(i/48)
def experto(i):
    # quien sabe explica con la mano abierta y el flaco asiente
    t=i/40; w=2*math.pi
    def coach():
        k=sv(-.1,.25,t); g=math.sin(w*t*1.6); con(0,'apoya','suelta'); a,P=de_pie(rod=6,x=.17,g=16,inc=1)
        def f(h,R):
            u=nz(A3([-.24,-.42,-1.])); fo=nz(A3([-.10+.10*g,-1.,.42+.16*g])); return dict(l=(tuple(h('pelvis',J['pelvis.head']+A3([.225,.015,.09]))),(.1,-.75,-.6),(1.,.45,-.1)),r=brazo(h,'r',va(nz(A3([-.13,-.02,-1.])),u,k),va(nz(A3([-.1,-.3,-1.])),fo,k),nz(A3([-.25,.35,1.]))))
        return posar(f,P,hombro=dict(l=-.02,r=.04),curva=(0,(1+.6*g,0,0),(1,0,0)),cuello=((3,0,0),(8+2.5*g,0,3)),**a)[0]
    def oye():
        n=4.5*math.sin(w*t*1.9); con(0); a,P=de_pie(rod=6,x=.12,g=8,inc=1); return posar(lambda h,R:lados(lambda s:brazo_suelto(h,s,0,15,abre=.09)),P,curva=(2,3,3),cuello=((1,0,0),(-4+n,0,0)),**a)[0]
    return [P_(pose_n(0.,oye),g=180,en=(0,-1.05,0)),P_(pose_n(.85,coach),ropa='#3a3c42')]
def loca(i):
    # quiere levantar mucho más de lo que puede: la barra casi no se mueve
    t=i/34; k=.03+.030*sv(.1,.5,t)*(1+.45*math.sin(i*1.9))+.012*math.sin(i*2.7); return [P_(pose_n(0.,lambda:muerto_k(k,((.225,.05),)*4+((.17,.04),))))]
def muerto_k(k,discos):
    con(0,None); G=E0.TODOS['peso_muerto'].__globals__; v=G['barra']; G['barra']=lambda c,e,E,**q:v(c,e,E,discos=discos)
    try: E0.TODOS['peso_muerto'](k)
    finally: G['barra']=v
    return REG['p'][0]
DS=(.225,.042),(.225,.042),(.20,.036)
def press(i):
    # cuatro repeticiones: en la segunda y en la cuarta entra un disco más
    j=min(3,i//45); f=(i-45*j)/45; n=(1,2,2,3)[j]; nuevo=j in(1,3); entra=sv(.0,.26,f) if nuevo else 1; k=sv(.30 if nuevo else .10,.58 if nuevo else .46,f)-sv(.62 if nuevo else .52,.94,f); con(0,None); G=E0.TODOS['press_banca_barra'].__globals__; v=G['barra']
    def b(c,e,E,**q):
        v(c,e,E,discos=DS[:n-(0 if entra>=1 else 1)])
        if entra<1:
            x=.69+sum(g+.006 for _,g in DS[:n-1])+(1-entra)*.50; r,g=DS[n-1]; c=A3(c,float); e=nz(e)
            for s in(1,-1): cil(c+s*e*x,c+s*e*(x+g),r,E['hierro'],32); cil(c+s*e*(x+g*.98),c+s*e*(x+g+.004),r*.78,E['borde'],32); cil(c+s*e*(x+g*.98),c+s*e*(x+g+.008),r*.70,E['hierro'],32)
    G['barra']=b
    try: V=pose_n(.5,lambda:(E0.TODOS['press_banca_barra'](k),REG['p'][0])[1])
    finally: G['barra']=v
    return [P_(V,act=ROJO_P*(.35+.65*k))]
def dolor2(i): return dolor(i/108)
def liviano2(i): return [P_(pose_n(.5,lambda:(con(0,None),liviano(.04+i/60*.94))[1]))]
def estira_(i): return estira(.05+i/52*.62)
def meta(i):
    # la llegada: pórtico a cuadros, línea en el piso y la cinta que hay que cortar
    ZT=NE*ALT; y=-NE*HUE+.16; no=mat('negro_m','#141210',.5); cr=mat('crema_m','#f2e2c8',.5); po=mat('poste','#5a2f14',.45); X=.74; AL=2.32
    for s in(1,-1): tubo((s*X,y,ZT),(s*X,y,ZT+AL),po,.06); cil((s*X,y,ZT),(s*X,y,ZT+.03),.13,no,24)
    nx=12; l=2*X/nx
    for a in range(nx):
        for b in range(3): caja((-X+(a+.5)*l,y,ZT+AL-.02-b*l),(l,.05,l),cr if (a+b)%2 else no,bis=0)
        for b in range(2): caja((-X+(a+.5)*l,y-.16-b*l,ZT+.004),(l,l,.006),cr if (a+b)%2 else no,bis=0)
    n=28; P=[]; F_=[]
    for a in range(n+1):
        u=a/n; c=4*u*(1-u); z=ZT+1.12-.06*c; yy=y+.05+.035*c*math.sin(2*math.pi*(u*1.6-i/30)); P+=[(-X+2*X*u,yy,z+.055),(-X+2*X*u,yy+.01*math.sin(6*u+i/9),z-.055)]
        if a: F_.append([2*a-2,2*a,2*a+1,2*a-1])
    malla('cinta',P,F_,[CINTA()])
def CINTA():
    m=mat('cinta','#E0650F',.45); p=m.node_tree.nodes['Principled BSDF']; p.inputs['Emission Color'].default_value=lin('#F07A18'); p.inputs['Emission Strength'].default_value=.22; return m
def sube(i):
    m=mat('pelda','#4a2a14',.5); cn=mat('canto','#b8743a',.45)
    for a in range(1,NE+1):
        l=HUE if a<NE else 2.1; y=-a*HUE-(l-HUE)/2+HUE*.28; caja((0,y,a*ALT/2),(1.6,l,a*ALT),m,bis=.006); caja((0,y+l/2-.012,a*ALT-.014),(1.6,.03,.03),cn,bis=.006)
    meta(i); t=i/170; u=3.6*t; A=pose_n(0.,lambda:sube_esc(.2+u,1,0)); B=pose_n(.45,lambda:sube_esc(2.7+u,1,sv(.66,.92,t))); C=pose_n(1.,lambda:doble(.52+.10*math.sin(t*2*math.pi*2.4),1)); return [P_(A),P_(B),P_(C,g=-100,en=(0,-(NE+1.75)*HUE,NE*ALT))]
def cam_sube(i):
    # acompaña a los que suben, descubre la meta y al final se aleja para verlo todo
    t=i/170; a=sv(.16,.58,t); b=sv(.72,1,t); c=mix((0,-.95,1.30),(0,-2.75,2.45),a); c=mix(c,(0,-2.2,1.95),b); return (-62,5,c,mix(mix(7.6,7.2,a),9.9,b),62)
def final(i):
    s=i/24; p=s/3.3*.72 if s<3.3 else .72; baja=sv(3.9,4.7,s); p=p if baja==0 else mix(.34,.12,baja); q=min(.62,.10+s*.20) if s<3.9 else mix(.62,.30,sv(3.9,4.9,s))
    def e_(): return encogido(q)
    return [P_(pose_n(0.,e_),g=180,en=(0,-1.22,0)),P_(pose_n(1.,lambda:senala(p)))]
def eligee(i): return [P_(pose_n(.15,lambda:dias(i/128)))]
#              función, cuadros, cámara (ángulo, elevación, centro, distancia, lente), dónde: g gimnasio, m madera
E_=dict(
 reflejo=(reflejo,72,None,'-'), espejo=(espejo_,72,None,'g'), prime=(prime,44,(-8,0,(0,0,1.13),3.9,62),'g'), triste=(triste,42,(16,2,(0,0,1.06),3.9,62),'g'),
 anda=(anda,26,(-90,3,(0,0,.72),6.4,62),'m'), elige=(eligee,128,(-78,0,(0,-.434,1.259),5.0,75.6),'-'), sentadilla=(sentadi,41,(48,1,(0,0,.66),5.3,56),'g'), duerme=(duerme_,108,(60,24,(0,-.05,.30),7.2,62),'m'), estudia=(estudia2,48,(-32,10,(0,-.36,.58),5.0,62),'m'),
 experto=(experto,38,(90,2,(0,-.52,.80),6.2,62),'g'), loca=(loca,34,(34,3,(0,-.05,.52),5.3,56),'g'), press=(press,180,(38,15,(.05,.12,.46),6.0,62),'g'), dolor=(dolor2,108,(24,3,(0,-.05,.80),5.2,62),'g'), liviano=(liviano2,60,(36,2,(0,0,.68),5.6,56),'g'), estira=(estira_,52,(62,9,(0,-.40,.20),4.7,62),'g'),
 sube=(sube,170,cam_sube,'m'), final=(final,148,(90,2,(0,-.60,.76),5.3,62),'g'))
def camara_de(m,i):
    c=E_[m][2]
    if c is None: return A3([1.95,3.83,1.62]),A3([.20,-.60,.80]),48
    if callable(c): c=c(i)
    az,el,a,d,l=c; q,e=math.radians(az),math.radians(el); a=A3(a,float); return a+A3([math.sin(q)*math.cos(e),-math.cos(q)*math.cos(e),math.sin(e)])*d,a,l
def luces(p,c):
    d=c-p; a=math.atan2(-d[0],d[1]); c=A3([c[0],c[1],0]); z0=0
    L=lambda g,r,z:(c[0]+math.sin(a+math.radians(g))*r,c[1]-math.cos(a+math.radians(g))*r,z+z0); ob=(c[0],c[1],1.05)
    return [(L(-48,2.8,2.9),ob,.8,210,(1,.93,.84),None),(L(152,2.3,2.4),ob,.5,230,(1,.62,.30),1.7),(L(-142,2.3,2.3),ob,.5,130,(.95,.90,.85),1.6),(L(50,3.4,1.1),ob,1.8,24,(1,.84,.68),None)]
def sombra(f,x0,x1,y1,es):
    # la sombra del piso se desvanece antes de llegar al borde de lo que se dibujó
    from PIL import Image
    im=Image.open(f).convert('RGBA'); q=np.asarray(im).astype(np.float32); al=q[...,3]/255; s_=(q[...,:3].max(2)<26)&(al<.97); h,w=al.shape; yy,xx=np.mgrid[0:h,0:w]; k=lambda d,r:(lambda t:t*t*(3-2*t))(np.clip(d/(r*es),0,1)); m=(k(xx-x0,230) if x0>1 else 1)*(k(x1-xx,230) if x1<w-1 else 1)*(k(y1-yy,150) if y1<h-1 else 1); q[...,3]=np.where(s_,q[...,3]*m*.85,q[...,3]); Image.fromarray(q.astype(np.uint8)).save(f,quality=90,method=2)
if __name__=='__main__':
    d,m=sys.argv[1:3]; os.makedirs(d,exist_ok=True)
    if m=='fondos':
        for q in (sys.argv[3].split(',') if len(sys.argv)>3 else [k for k in E_ if E_[k][3]=='g']): p,c,l=camara_de(q,0); ES.gimnasio(Cam(tuple(p),tuple(c),l,2160,3840),f'{os.path.abspath(d)}/{q}-fondo.webp',esc=.6,mu=32); print(q,flush=True)
        sys.exit()
    fn,N,_,_=E_[m]; T=sys.argv[3] if len(sys.argv)>3 else f'0:{N}'; T=range(*map(int,T.split(':'))) if ':' in T else [int(x) for x in T.split(',')]; es=float(sys.argv[4]) if len(sys.argv)>4 else .66; mu=int(sys.argv[5]) if len(sys.argv)>5 else 8
    limpia(); w,h=int(W*es)//2*2,int(H*es)//2*2; p,c,l=camara_de(m,0); camara(tuple(p),tuple(c),l,8,tuple(c)); sc=bpy.context.scene; co=sc.camera; co.data.dof.use_dof=False; ajustes(w,h,mu)
    bg=sc.world.node_tree.nodes['Background']; bg.inputs[0].default_value=(1,.8,.62,1); bg.inputs[1].default_value=.05; sc.render.use_persistent_data=True; sc.cycles.denoising_prefilter='NONE'; sc.cycles.denoising_quality='BALANCED'; sc.render.film_transparent=True; sc.render.image_settings.file_format='WEBP'; sc.render.image_settings.color_mode='RGBA'; sc.render.image_settings.quality=92; sc.render.use_border=True; sc.render.use_crop_to_border=False
    for q in luces(p,c): area(*q)
    if m=='sube': yp=-(NE+1.75)*HUE; zt=NE*ALT; area((-.9,yp-.7,zt+2.7),(0,yp,zt+1.1),.7,60,(1,.66,.34)); area((-3.0,yp+.5,zt+2.3),(0,yp,zt+1.1),.8,35,(1,.90,.78)); area((-3.4,-2.2,3.6),(0,-1.4,1.2),1.2,70,(1,.88,.74))
    if m not in('reflejo','elige'):
        pi=caja((0,0,-.01),(30,30,.02),mat('piso','#3a3a3a',.9),bis=0); pi.is_shadow_catcher=True; pi['piso']=1
    cu=None
    for i in T:
        quita_equipo(); antes=set(bpy.data.objects); F=fn(i)
        for o in set(bpy.data.objects)-antes: o['eq']=1
        if cu is None: cu=[Fig(x.get('ropa'),x.get('pant')) for x in F]
        for b,x in zip(cu,F): b.pon(x['V'],x.get('act'),x['esc'])
        if callable(E_[m][2]): p,c,l=camara_de(m,i); co.location=tuple(p); co.rotation_euler=(Vector(tuple(c))-Vector(tuple(p))).to_track_quat('-Z','Y').to_euler()
        cam=Cam(tuple(p),tuple(c),l,w,h); bpy.context.view_layer.update(); X=[x['V'] for x in F]+[A3([tuple(o.matrix_world@v.co) for v in o.data.vertices]) for o in bpy.data.objects if o.type=='MESH' and o.get('eq') and len(o.data.vertices)]
        Y=cam(np.concatenate(X)); Y=Y[Y[:,2]>.1]; a,b=np.clip(Y[:,0].min()-260*es,0,w),np.clip(Y[:,0].max()+260*es,0,w); e,f=np.clip(Y[:,1].min()-20,0,h),np.clip(Y[:,1].max()+170*es,0,h)
        sc.render.border_min_x,sc.render.border_max_x,sc.render.border_min_y,sc.render.border_max_y=a/w,b/w,1-f/h,1-e/h
        pinta(DEST_:=f'{os.path.abspath(d)}/{m}_{i:03d}.webp'); sombra(DEST_,a,b,f,es)
