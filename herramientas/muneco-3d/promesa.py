# Las escenas del reel de la promesa con el personaje 3D: espejo, días ocupados, press de banca, molestia, descarga, escalera y cierre.
# Uso: python3 promesa.py <carpeta> <escena> <momentos: 0,.5,1 o 0:60/60> [alto] [muestras] [giro de cámara]
from movimientos import *
import bmesh
from ej_cardio import _caminar,ANDAR,paso as paso_pie
WF=SS@W0; gf=lambda *b: WF[:,[IX[x] for x in IX if any(x==q or x.startswith(q+'_') for q in b)]].sum(1)
def _camisa():
    # lo que tapa una polera: tronco y medio brazo
    a=np.zeros(n2)
    for s in 'lr':
        p,q=J_IT[f'upperarm_{s}.head'],J_IT[f'lowerarm_{s}.head']; k=((R0-p)@(q-p))/((q-p)@(q-p)); a=np.maximum(a,WF[:,IX['upperarm_'+s]]*(k<.66))
    return np.clip(gf('spine','clavicle','pelvis')*(gf('neck','head')<.35)+a*(gf('lowerarm')<.3),0,1)
CAMISA=_camisa(); CINT=R0[np.unique(T2[(PF==0)&(CAMISA[T2]>.5).all(1)&(R0[T2][:,:,2].max(1)>J_IT['pelvis.head'][2])])][:,2].min()
_t=(CAMISA>.5)&(gf('upperarm')<.1); 
def _ruedo():
    # qué tan cerca está cada punto del borde de abajo de la polera, donde empieza el short
    f=T2[PF==0]; e=np.sort(np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),1); u,c=np.unique(e,axis=0,return_counts=True); b=np.unique(u[c==1]); b=b[(R0[b,2]>J_IT['pelvis.head'][2]-.03)&(R0[b,2]<CINT+.14)]; d=cKDTree(R0[b]).query(R0)[0]; return np.where(gf('upperarm','lowerarm','hand')<.1,np.clip(1-d/.06,0,1),0)
RUE=_ruedo()
class Fig(Mono):
    """el muñeco, con polera si se pide (color) y zonas que se ponen rojas"""
    def __init__(s,ropa=None,pantalon=None):
        super().__init__(); s.ropa=ropa; me=s.me
        if pantalon: me.materials[1]=tela_mat('pant'+pantalon,pantalon); me.materials[2]=me.materials[1]
        if ropa:
            me.materials.append(tela_mat('polera'+ropa,ropa)); mi=np.minimum(PF,5).astype(np.int32); mi[(PF==0)&((CAMISA[T2]>.5).all(1)|(RUE[T2]>.3).any(1))]=6; me.polygons.foreach_set('material_index',mi); s.w=(CAMISA*(1-RUE**2))[:,None]
    def pon(s,V,act=None,esc=1):
        X=SS@V
        if s.ropa:
            Y=X
            for _ in range(45): Y=.4*Y+.6*(AF@Y)
            X=X+s.w*(Y+normal(Y,T2)*.016*esc-X)      # por abajo queda metida en el short
        s.me.vertices.foreach_set('co',X.astype(np.float32).ravel())
        if act is not None: s.me.attributes['act'].data.foreach_set('value',act.astype(np.float32))
        s.me.update()
def P_(V,n=0,g=0,en=(0,0,0),esc=1,**k): return dict(V=(gira_z(V,g) if g else V)*esc+A3(en,float),esc=esc,**k)
def coyuntura(f,**p):
    # rojo alrededor de una articulación: dónde (hueso=intensidad)
    a=np.zeros(n2)
    for b,(x,r) in p.items(): a=np.maximum(a,x*np.clip(1.6-np.linalg.norm(R0-J_IT[b+'.head'],axis=1)/r*1.1,0,1))
    return np.clip(a*f,0,1)
def nina(V,h,cab=1.42):
    # proporciones de una niña: la cabeza más grande respecto del cuerpo
    c=h('neck_01',J['head.head']); w=np.clip(W0[:,IX['head']]*1.2,0,1)[:,None]; return V+w*(cab-1)*(V-c)
def silla(x,y,g,E,z=.45,m=None):
    a=math.radians(g); c,s=math.cos(a),math.sin(a); ej=[[c,s,0],[-s,c,0],[0,0,1]]; w=lambda u,v,z_:(x+u*c-v*s,y+u*s+v*c,z_); m=m or mat('silla','#3a2112',.5); caja(w(0,.02,z-.025),(.44,.44,.05),m,ejes=ej,bis=.012); caja(w(0,.25,z+.27),(.42,.035,.50),m,ejes=ej,bis=.012); [tubo(w(u,v,0),w(u,v,z-.03),m,.035) for u in(-.18,.18) for v in(-.17,.20)]
def mesa(c,t,z,m): caja((c[0],c[1],z-.02),(t[0],t[1],.04),m,bis=.01); [tubo((c[0]+u*(t[0]/2-.06),c[1]+v*(t[1]/2-.06),0),(c[0]+u*(t[0]/2-.06),c[1]+v*(t[1]/2-.06),z-.03),m,.05) for u in(-1,1) for v in(-1,1)]
# ---------- 1. frente al espejo: doble bíceps de frente. El flaco lo intenta sin ganas y se desinfla; en el reflejo, su prime lo disfruta
def doble(t,prime):
    res=math.sin(t*2*math.pi*2)
    if prime: k=sv(.10,.34,t); ap=.5-.5*math.cos(max(0,t-.40)*2*math.pi*2.4); baja=0
    else: k=sv(.12,.42,t)*(1-sv(.66,.94,t)); ap=0; baja=sv(.62,.92,t)
    fl=('suelta','puno',sv(.1,.3,t) if prime else .85*k); con(0,fl,fl)
    a,P=de_pie(rod=6 if prime else 9,x=.19 if prime else .125,g=22 if prime else 8,inc=mix(0,-4,k) if prime else mix(4,2,k)+3*baja)
    el=mix(12,97+3*ap,k) if prime else mix(9,64,k); co=mix(16,122+8*ap,k) if prime else mix(14,106,k)
    def f(h,R):
        r={}
        for s in 'lr':
            u0=D(9 if prime else 5,20); u=va(u0,D(el,8 if prime else 26),k); u=tron(R,tuple(u),s); ha=nz(va(nz(A3([-.02,-1.,.05])),nz(A3([-.10,-.12,1.])),min(1,k*1.15))); fo=dobla(u,co,tron(R,tuple(ha),s))
            # la mano gira a lo largo del antebrazo, de colgar a mostrar el bíceps (palma hacia la cabeza)
            n_=nz(np.cross(u,fo)); w_=-np.cross(n_,fo); g_=math.radians(mix(8,84,k)); r[s]=brazo(h,s,u,fo,w_*math.cos(g_)+n_*SG(s)*math.sin(g_))
        return r
    if prime: kw=dict(hombro=.05*k,encoge=.10*k,curva=((mix(2,-4,k),0,0),(mix(2,-5,k),0,0),(mix(2,-5,k)-.6*res,0,0)),cuello=((mix(4,1,k),0,mix(0,14,sv(.45,.62,t))),(mix(4,4,k),0,mix(0,24,sv(.45,.62,t)))))
    else:
        d=1-k*.45; kw=dict(hombro=.16*d+.08*baja,encoge=.05+.05*k-.10*baja+.012*res,curva=((5+2*baja,0,0),(8*d+4*baja,0,0),(10*d+5*baja-.6*res,0,0)),cuello=((14+8*baja,-4*k,mix(0,-9,k)),(mix(18,22,k)+8*baja,-8*k,mix(0,-20,k))))
    return posar(f,P,**kw,**a)[0]
ESP=(.98,-.10)
def marco_espejo(g=0):
    m=mat('marco_e','#6b3c1a',.40); x,y=ESP; a=math.radians(g); ej=[[math.cos(a),math.sin(a),0],[-math.sin(a),math.cos(a),0],[0,0,1]]; w=lambda u,d,z:(x+u*ej[0][0]+d*ej[1][0],y+u*ej[0][1]+d*ej[1][1],z); an,al=1.66,2.06
    for u in(-1,1): caja(w(u*(an/2+.035),-.42,al/2+.02),(.07,.06,al+.14),m,ejes=ej,bis=.012)
    caja(w(0,-.42,al+.055),(an,.06,.07),m,ejes=ej,bis=.012); caja(w(0,-.42,.03),(an,.06,.06),m,ejes=ej,bis=.008)
def espejo2(t):
    marco_espejo(-14); return [P_(pose_n(0.,lambda:doble(t,0)),g=22,en=(-.80,0,0)),P_(pose_n(1.,lambda:doble(t,1)),g=-14,en=(ESP[0],ESP[1],0))]
# ---------- 2. la semana real
def al_dia(i): return Z_DIA[i]
Z_DIA=[1.62-i*.1253 for i in range(7)]; LIBRE=(0,2,4)
def dias(t,n=.15):
    # revisa los siete días: toca cada uno; en los que puede entrenar asiente y en los ocupados niega con la cabeza
    u=min(6.999,max(0,(t-.07)/.90*7)); i=int(u); f=u-i; z=Z_DIA[i]+(Z_DIA[max(i-1,0)]-Z_DIA[i])*(1-sv(0,.30,f)); toca=sv(.28,.40,f)-sv(.50,.66,f); k=sv(0,.09,t); si=i in LIBRE; g=sv(.40,.50,f)*(1-sv(.90,1,f)); asi=math.sin((f-.4)*2*math.pi*2.2)*g
    con(0,'suelta',('suelta','apunta',sv(0,.05,t))); a,P=de_pie(rod=7,x=.13,g=12,inc=1.5)
    def fn(h,R):
        o=hombro_de(h,'r'); d=A3([-.16,-.49-.06*toca,z])-o; u0=nz(A3([-.13,.02,-1.])); L1=np.linalg.norm(J['lowerarm_r.head']-J['upperarm_r.head']); L2=np.linalg.norm(J['hand_r.head']-J['lowerarm_r.head']); el,wr=ik(o,o+nz(d)*min(np.linalg.norm(d)-.10,(L1+L2)*.985),L1,L2,A3([-.55,.1,-1.])); e0=A3([0,1.,0]); e1=nz(A3([-.75,0,-.66])); return dict(l=brazo_suelto(h,'l',1-4*toca,15,abre=.13),r=brazo(h,'r',va(u0,nz(el-o),k),va(dobla(u0,14,(0,-1,0)),nz(wr-el),k),nz(e0+(e1-e0)*k)))
    mira=(z-1.30)*-34+2
    return posar(fn,P,hombro=dict(l=0,r=.10*k+.03*toca),encoge=dict(l=-.02,r=.02),curva=((1,0,0),(1,0,3*k),(1,0,5*k)),cuello=((2,0,0),(mira+(7*asi if si else 0),0,-4*k+(0 if si else 15*asi))),**a)[0]
ESC_=dict(z=.74)
def sentado_en(z=.45,inc=4,y=0,x=.14,pie_y=-.42): return dict(sentado(z,inc=inc,y=y)),lados(lambda s:plano(SG(s)*x,y+pie_y,s,10,polo=(SG(s)*.10,-1,0)))
def trabaja_(t):
    w=2*math.pi; con(0,'suelta'); a,P=sentado_en(inc=7)
    def f(h,R): return lados(lambda s:((SG(s)*.105+.012*math.sin(w*(t*5+(.3 if s=='l' else 0))),-.46,.800+.010*abs(math.sin(w*(t*6+(.5 if s=='l' else 0))))),(SG(s)*1.,.28,-.12),(SG(s)*.55,.35,-1.)))
    return posar(f,P,hombro=.08,curva=(3,5,6),cuello=((6,0,0),(9+2*math.sin(w*t),0,5*math.sin(w*t))),**a)[0]
def trabaja(t):
    m=mat('mesa','#4a2a14',.5); E=equipo_cine(); mesa((0,-.62),(1.35,.66),.75,m); silla(0,0,0,E); g=mat('lap','#3b3d42',.35,.6); caja((0,-.52,.758),(.34,.24,.014),g,bis=.004); a=math.radians(18); ej=[[1,0,0],[0,math.cos(a),math.sin(a)],[0,-math.sin(a),math.cos(a)]]; caja((0,-.675,.868),(.34,.012,.23),g,ejes=ej,bis=.004); caja((0,-.666,.868),(.31,.004,.20),luz_mat('pant',(.75,.85,1.),1.6),ejes=ej,bis=0)
    cil((.47,-.50,.75),(.47,-.50,.84),.038,mat('taza','#c9b79c',.5),20); caja((-.50,-.60,.765),(.24,.30,.03),mat('papel','#d8cfbf',.8),bis=.003); caja((-.49,-.61,.792),(.22,.28,.022),mat('papel2','#b8743a',.7),bis=.003)
    return [P_(pose_n(.15,lambda:trabaja_(t)),ropa='#b9aa94',pant='#26272b')]
def estudia_(t):
    w=2*math.pi; con(0,'suelta'); a,P=sentado_en(inc=16)
    def f(h,R):
        q=h('head',J['head.head']); cab=q+R['head']@A3([.075,-.085,.045]); return dict(l=(tuple(cab),nz(R['head']@A3([.25,.95,.1])),(.55,-.3,-1.)),r=((-.13+.035*math.sin(w*t*2),-.43+.012*math.sin(w*t*8),.800),(-.75,.35,-.55),(-.6,.3,-1.)))
    return posar(f,P,hombro=.12,encoge=.03,curva=(6,8,9),cuello=((8,0,0),(12+3*math.sin(w*t),6,0)),**a)[0]
def libro(x,y,z,g,m,t=(.20,.27,.035)): a=math.radians(g); caja((x,y,z+t[2]/2),t,m,ejes=[[math.cos(a),math.sin(a),0],[-math.sin(a),math.cos(a),0],[0,0,1]],bis=.004)
def estudia(t):
    m=mat('mesa','#4a2a14',.5); E=equipo_cine(); mesa((0,-.62),(1.35,.66),.75,m); silla(0,0,0,E); pa=mat('papel','#d8cfbf',.8); libro(-.115,-.52,.75,0,pa,(.21,.28,.016)); libro(.105,-.52,.75,0,pa,(.21,.28,.016))
    for i,(c,g) in enumerate((('#b8743a',6),('#3a3c42',-7),('#8c6a48',3),('#d8cfbf',-3))): libro(.50,-.62,.75+i*.042,g,mat('lib%d'%i,c,.7),(.20,.28,.04))
    return [P_(pose_n(.15,lambda:estudia_(t)),ropa='#b9aa94',pant='#26272b')]
def come(t,f0,z=.45,mesa_=.75,mira=0,al=0):
    # lleva el tenedor del plato a la boca y vuelve
    c=(t*1+f0)%1; k=sv(.05,.35,c)-sv(.55,.9,c); con(0,'suelta','suelta'); a,P=sentado_en(z=z,inc=6+4*k)
    def f(h,R):
        b=h('head',J['head.head'])+R['head']@A3([-.02,-.15,.03]); p=A3([-.10,-.44+al,mesa_+.08]); q=p+(b-p)*k+A3([-.06,-.03,0])*math.sin(math.pi*k); return dict(l=((.19,-.42+al,mesa_+.045),(.9,.35,-.1),(.6,.3,-1.)),r=(tuple(q),nz(va(nz(A3([-.80,-.50,-.30])),nz(A3([-.60,-.78,.10])),k)),(-.75,.2,-1.)))
    V,h,R,_=posar(f,P,calla=bool(al),hombro=.06,curva=(2,3,4),cuello=((3,0,mira*.4),(5+4*k,0,mira)),**a); return V,h
def cena(t):
    m=mat('mesa','#4a2a14',.5); E=equipo_cine(); mesa((0,0),(1.45,.84),.75,m); pl=mat('plato','#ddd3c2',.4); co=mat('comida','#a85a24',.7); v=mat('verde','#56683c',.8)
    G=[(-.36,.68,0,.15,'#b9aa94',.0,26,1),(.40,.68,0,0.,'#7c4a2c',.45,-26,1),(1.02,0,-90,0.,'#6d7f5c',.75,10,.66)]; r=[]
    for x,y,g,n,c,f0,mi,es in G:
        a=math.radians(g); d=A3([math.sin(a),-math.cos(a),0]); q=A3([x,y,0])+d*(.46 if es==1 else .44)
        for rr,zz,mm in((.115,.756,pl),(.06,.766,co)): cil((q[0],q[1],.75),(q[0],q[1],zz),rr,mm,24)
        z=.45 if es==1 else .60; silla(x,y,g,E,z=z)
        if es==1: V=pose_n(n,lambda:come(t,f0,mira=mi)[0]); r.append(P_(V,g=g,en=(x,y,0),ropa=c,pant='#26272b'))
        else: V=pose_n(0.,lambda:nina(*come(t,f0,z=z/es,mesa_=.76/es,mira=mi,al=.09))); r.append(P_(V,g=g,en=(x,y,0),esc=es,ropa=c,pant=c,moños=1))
    cil((0,0,.75),(0,0,.83),.13,mat('fuente','#3a3c42',.4,.4),28); cil((0,0,.80),(0,0,.845),.115,v,28)
    for x,y in((-.16,.02),(.22,-.10)): cil((x-.03,y-.2,.75),(x-.03,y-.2,.86),.032,mat('vaso','#8c8f94',.2,.2),18)
    return r
def pasea(t):
    # camina tranquilo; el brazo izquierdo casi no se mueve, porque lleva a su hija de la mano
    b=lambda s:math.cos(2*math.pi*(t+(0 if s=='l' else .5))); Pf=lambda h,R:lados(lambda s:(lambda p:(lambda k:paso_pie(s,.075,k[0],k[1],k[2],p<.62))(ANDAR(p)))((t+(0 if s=='l' else .5))%1))
    V=posar(lambda h,R:dict(l=brazo_suelto(h,'l',3-3*b('l'),14,abre=.17),r=brazo_suelto(h,'r',-3-17*b('r'),20-7*b('r'))),Pf,cadera=(0,-.015,.905-.012*math.cos(4*math.pi*t)),arriba=UP(2),frente=(0,-1,0),curva=(0,(0,0,2*b('l')),(0,0,2*b('l'))),cuello=((3,0,4),(5,0,8)))[0].copy(); V[:,2]=np.maximum(V[:,2],0); return V
def hija(t):
    # pasea de la mano con su hija
    c=(t*2)%1; es=.60; dat={}
    def papa():
        con(0,'suelta'); V=pasea(c).copy(); dat['m']=REG['p'][1]('hand_l',A3(AG['l']['centro'])); return V
    A=pose_n(.15,papa); off=A3([.50,-.02,0]); g=dat['m']+A3([.015,-.01,-.03])
    def hijita():
        con(0,'suelta'); q=(g-off)/es
        b=lambda s:math.cos(2*math.pi*(c+(0 if s=='l' else .5))); Pf=lambda h,R:lados(lambda s:(lambda p:(lambda k:paso_pie(s,.075,k[0],k[1],k[2],p<.62))(ANDAR(p)))((c+(0 if s=='l' else .5))%1))
        V,h,R,_=posar(lambda h,R:dict(r=(tuple(q),(0,.9,-.3),(-.5,.5,-1.)),l=brazo_suelto(h,'l',-5-15*b('l'),18,abre=.20)),Pf,calla=True,cadera=(0,-.015,.905-.012*math.cos(4*math.pi*c)),arriba=UP(2),frente=(0,-1,0),cuello=((-4,0,0),(-14,0,-22)),encoge=dict(l=0,r=.25)); V=nina(V,h); V[:,2]=np.maximum(V[:,2],0); return V
    return [P_(A,ropa='#b9aa94',pant='#26272b'),P_(pose_n(0.,hijita),en=off,esc=es,ropa='#6d7f5c',pant='#6d7f5c',moños=1)]
# ---------- 5. press de banca: en cada repetición la barra lleva más discos
DISC=((.225,.042),(.225,.042),(.20,.036),(.17,.032))
def banca(t):
    u=min(2.9999,t*3); i=int(u); f=u-i; k=sv(.34,.60,f)-sv(.66,.94,f); con(0,None); entra=sv(.02,.28,f) if i else 1; n=i+1
    G=E0.TODOS['press_banca_barra'].__globals__; v=G['barra']
    def b(c,e,E,**q):
        v(c,e,E,discos=DISC[:n-(0 if entra>=1 else 1)])
        if entra<1:
            x=.66+.03+sum(g+.006 for _,g in DISC[:n-1])+(1-entra)*.42; r,g=DISC[n-1]; c=A3(c,float); e=nz(e)
            for s in(1,-1): cil(c+s*e*x,c+s*e*(x+g),r,E['hierro'],24); cil(c+s*e*(x+g*.98),c+s*e*(x+g+.004),r*.78,E['borde'],24); cil(c+s*e*(x+g*.98),c+s*e*(x+g+.008),r*.70,E['hierro'],24)
    G['barra']=b
    def p(): E0.TODOS['press_banca_barra'](k); return REG['p'][0]
    try: V=pose_n(.5,p)
    finally: G['barra']=v
    return [P_(V,act=ROJO_P*(.35+.65*k))]
ROJO_P=paso(.40,.60,ZP[:,[ZON.index('pecho')]].sum(1))
# ---------- 6. sobrecarga: le molesta el hombro y después la rodilla
def molesta(t):
    w=2*math.pi; a1=sv(.06,.24,t)*(1-sv(.48,.62,t)); a2=sv(.52,.70,t); res=math.sin(t*w*2.5); con(0,('suelta','apoya',max(a1,a2)),'suelta'); rod=mix(8,30,a2); a,P=agachado(rod,mix(4,12,a2),mix(3,40,a2)+4*a1,x=.16,g=14)
    def f(h,R):
        L0=brazo_suelto(h,'l',2,16,abre=.12); T=R['spine_03']; hr=h('clavicle_r',J['upperarm_r.head'])+T@A3([.012,-.088,-.004]); ca,ro=h('thigh_l',J['thigh_l.head']),h('thigh_l',J['calf_l.head']); d=nz(ro-ca); fr=nz(A3([0,-1.,0])+d*d[1]); m2=ro-d*.075+fr*.066
        p=A3(L0[0]); g=p+(hr-p)*a1+A3([.02,-.17,0])*math.sin(math.pi*a1); ej=va(nz(A3([0,1.,0])),nz(T@A3([.15,-.25,-1.])),a1); po=va(nz(A3([.3,1.,0])),nz(A3([.6,-.2,-1.])),a1); de=va(nz(A3([.10,-.22,-1.])),nz(T@A3([-.85,.45,.10])),a1)
        if a2: g=g+(m2-g)*a2; ej=va(ej,nz(A3([.96,0,-.1])),a2); po=va(po,nz(A3([.8,.65,.1])),a2); de=va(de,nz(d+A3([-.25,0,0])),a2)
        return dict(l=(tuple(g),tuple(ej),tuple(po),tuple(de)),r=brazo_suelto(h,'r',mix(4,-8,a1)+mix(0,-22,a2)+5*a1*res,mix(18,42,a1)*(1-a2)+a2*20,abre=.14))
    V=posar(f,P,abiertas='l',hombro=dict(l=.26*a1,r=.05+.10*a1),encoge=dict(l=.03,r=.14*a1+.03*a1*res),curva=((3,-3*a1,0),(5,-4*a1,0),(6-res*.8,-4*a1,-4*a1)),cuello=((6+6*a2,-5*a1,-10*a1),(8+10*a2,-9*a1,-18*a1)),**a)[0]
    return V
def dolor(t):
    pu=.72+.28*math.sin(t*2*math.pi*5); a1=sv(.12,.26,t)*(1-sv(.50,.64,t)); a2=sv(.56,.72,t); return [P_(pose_n(.45,lambda:molesta(t)),act=coyuntura(pu,upperarm_r=(a1,.125),calf_l=(a2,.085)))]
# ---------- 4. descarga: estiramientos suaves
def colchoneta(y=-.35,l=1.9): caja((0,y,.011),(.78,l,.022),mat('colch','#6b4426',.85),bis=.008)
def alcanza(t):
    # sentado en el suelo, piernas estiradas: se inclina con calma y vuelve
    k=sv(.06,.44,t)-sv(.70,.98,t); re=math.sin(t*2*math.pi*3); inc=mix(4,40,k)+re*.8; con(0,'apoya'); Lp=pierna(7); z=.15
    P={s:((SG(s)*.13,-math.sqrt(Lp**2-(z-.075)**2),.022+.055),(SG(s)*.12,-.18,1.),(SG(s)*.15,0,1.),(0,1.,.12)) for s in 'lr'}
    def f(h,R):
        r={}
        for s in 'lr':
            ca,ro,to=h(f'thigh_{s}',J[f'thigh_{s}.head']),h(f'thigh_{s}',J[f'calf_{s}.head']),h(f'calf_{s}',J[f'foot_{s}.head']); q0=ca+(ro-ca)*.72+A3([0,0,.085]); q1=ro+(to-ro)*.72+A3([SG(s)*.01,0,.072]); g=q0+(q1-q0)*k+A3([0,0,.05])*math.sin(math.pi*k); r[s]=(tuple(g),(SG(s)*1.,.12,-.12),(SG(s)*.8,.25,.35))
        return r
    V=posar(f,P,cadera=(0,0,z),arriba=UP(inc),frente=(0,-1,0),hombro=.02+.14*k,encoge=.02*k,curva=((mix(1,9,k),0,0),(mix(1,10,k),0,0),(mix(2,10,k)-re*.6,0,0)),cuello=((mix(0,6,k),0,0),(mix(0,8,k),0,0)))[0]; return V
def estira(t): colchoneta(-.42,1.7); k=sv(.06,.44,t)-sv(.70,.98,t); return [P_(pose_n(.45,lambda:alcanza(t)),act=ROJO_I*(.85*k))]
ROJO_I=paso(.40,.60,ZP[:,[ZON.index(z) for z in('isq','pant')]].sum(1)); ROJO_C=paso(.40,.60,ZP[:,[ZON.index('cuad')]].sum(1))
def flamenco(t):
    # de pie, lleva el talón al glúteo y lo sostiene con la mano
    k=sv(.05,.40,t)-sv(.78,.99,t); re=math.sin(t*2*math.pi*2); con(0,'suelta',('suelta','puno',.55*k)); a,P0=de_pie(rod=6,x=.10,g=6,inc=1)
    def P(h,R):
        q=mix(6,128,k); th=mix(-3,2,k); u=nz(A3([-.03,math.sin(math.radians(th)),-1.])); fo=dobla(u,q,(0,1,0)); return dict(l=P0['l'],r=pie(h,'r',u,fo,(0,-math.cos(math.radians(q+th)),-math.sin(math.radians(q+th))),pf=34*sv(.15,1,k)))
    def f(h,R):
        e=h('foot_r',J['foot_r.head'])+(h('foot_r',J['ball_r.head'])-h('foot_r',J['foot_r.head']))*.42; d=nz(R['foot_r']@A3([0,0,1.])); m=e+d*.045; s0=brazo_suelto(h,'r',2,16,abre=.12); g=A3(s0[0]); kk=sv(.35,1,k); return dict(r=(tuple(g+(m-g)*kk+A3([-.08,0,0])*math.sin(math.pi*kk)),tuple(va(nz(A3(s0[1])),nz(A3([-1.,.2,.25])),kk)),tuple(va(nz(A3(s0[2])),nz(A3([-.35,.9,.25])),kk))),l=brazo(h,'l',va(nz(A3([.13,0,-1.])),nz(A3([1.,-.25,.05])),k),va(nz(A3([.13,-.2,-1.])),nz(A3([1.,-.45,.10])),k),nz(va(nz(A3([0,1.,0])),nz(A3([.3,1.,-.1])),k))))
    V=posar(f,P,hombro=0,encoge=.0,curva=(0,0,(-.6*re,0,0)),cuello=((-1,0,0),(-1,0,0)),**a)[0].copy(); V[:,2]=np.maximum(V[:,2],0); return V
def estira2(t): k=sv(.05,.40,t)-sv(.78,.99,t); return [P_(pose_n(.45,lambda:flamenco(t)),act=ROJO_C*np.where(R0[:,0]<0,.85*k,0))]
# ---------- 7. la escalera: el flaco sube mirando a su prime, que lo espera arriba; el intermedio va a la mitad
ALT,HUE,NE=.17,.31,9
def sube_esc(u,mira=0,alza=0):
    """u = cuántos escalones lleva; el cuerpo avanza hacia -y y sube parejo"""
    def pie_en(s):
        o=0 if s=='l' else 1; n=math.floor((u+.6-o)/2)*2+o; f=u-n
        if f<=.6: y,z,q=n,n,max(0,f-.25)/.35*18
        else: k=(f-.6)/.8; y=n+2*sv(0,1,k); z=n+2*sv(0,.72,k); return (-y*HUE,z*ALT+.07*math.sin(math.pi*k),mix(18,0,sv(0,.6,k)),0)
        return (-y*HUE,z*ALT,q,1)
    w=math.cos(math.pi*(u-.2)); con(0)
    P=lambda h,R:lados(lambda s:(lambda c:al_alcance(h,s,paso_pie(s,.085,c[0]-.10,c[1],c[2],c[3])))(pie_en(s)))
    def f(h,R):
        r={s:brazo_suelto(h,s,4-20*w*(1 if s=='l' else -1),30) for s in 'lr'}
        if alza: p=r['r']; g=hombro_de(h,'r')+nz(A3([-.05,-1.,.42]))*.56; r['r']=(tuple(A3(p[0])+(g-A3(p[0]))*alza),tuple(va(nz(A3(p[1])),nz(A3([-.9,-.1,-.4])),alza)),tuple(va(nz(A3(p[2])),nz(A3([-.5,.2,-1.])),alza)))
        return r
    return posar(f,P,calla=True,cadera=(0,-u*HUE+.02,u*ALT+.875+.012*math.cos(2*math.pi*u)),arriba=UP(11),frente=(0,-1,0),hombro=dict(l=0,r=.10*alza),curva=((1,0,0),(1,0,3*w),(0,0,3*w)),cuello=((-8*mira,0,0),(-14*mira,0,0)))[0]
def triunfo(t):
    # el prime, arriba: manos en la cintura, pecho afuera
    re=math.sin(t*2*math.pi*1.5); con(0,'puno'); a,P=de_pie(rod=5,x=.20,g=22,inc=-3)
    def f(h,R): return lados(lambda s:(tuple(h('pelvis',J['pelvis.head']+A3([SG(s)*.225,.015,.09]))),(SG(s)*.1,-.75,-.6),(SG(s)*1.,.45,-.1)))
    return posar(f,P,hombro=-.04,encoge=.02+.012*re,curva=(-2,-4,(-4-.8*re,0,0)),cuello=((3,0,0),(7,0,0)),**a)[0]
def escalera(t):
    m=mat('pelda','#4a2a14',.5); cn=mat('canto','#b8743a',.45)
    for i in range(1,NE+1):
        l=HUE if i<NE else 1.5; y=-i*HUE-(l-HUE)/2+HUE*.28; caja((0,y,i*ALT/2),(1.5,l,i*ALT),m,bis=.006); caja((0,y+l/2-.012,i*ALT-.014),(1.5,.03,.03),cn,bis=.006)
    u=.2+2*t; A=pose_n(0.,lambda:sube_esc(u,1,sv(.45,.9,t))); B=pose_n(.45,lambda:sube_esc(4.4+1.2*t,1)); C=pose_n(1.,lambda:doble(.52+.10*math.sin(t*2*math.pi),1)); return [P_(A),P_(B),P_(C,g=-100,en=(0,-(NE+1.0)*HUE,NE*ALT))]
# ---------- 8. el prime apunta con desprecio al que siempre promete
def senala(t):
    k=sv(.10,.34,t); g=math.sin((t-.4)*2*math.pi*3.2)*sv(.38,.44,t)*(1-sv(.70,.78,t)); con(0,'puno',('suelta','apunta',sv(.05,.28,t))); a,P=de_pie(rod=6,x=.19,g=18,inc=mix(0,-5,k)); P['r']=plano(-.17,-.10,'r',14)
    def f(h,R):
        u0=nz(A3([-.13,-.02,-1.])); c0=dobla(u0,15,(0,-1,0)); u=va(u0,nz(A3([.02,-1.,-.20])),k); fo=va(c0,nz(A3([.10,-1.,-.26+.10*g])),k); return dict(l=(tuple(h('pelvis',J['pelvis.head']+A3([.225,.015,.09]))),(.1,-.75,-.6),(1.,.45,-.1)),r=brazo(h,'r',u,fo,nz(va(nz(A3([0,1.,0])),nz(A3([-.75,0,-.66])),k))))
    return posar(f,P,hombro=dict(l=-.03,r=.08*k),encoge=.02,curva=((-1,0,0),(-3*k,0,0),(-4*k,0,0)),cuello=((mix(0,-7,k),0,0),(mix(2,-4,k),0,0)),**a)[0]
def encogido(t):
    k=sv(.30,.62,t); re=math.sin(t*2*math.pi*2); con(0); a,P=de_pie(rod=mix(8,14,k),x=.115,g=6,inc=mix(2,5,k))
    return posar(lambda h,R:lados(lambda s:brazo_suelto(h,s,mix(1,-9,k),mix(14,20,k),abre=.07,cierra=.10*k)),P,hombro=mix(.02,.22,k),encoge=mix(0,.06,k)+.01*re,curva=((mix(1,5,k),0,0),(mix(2,9,k),0,0),(mix(2,11,k),0,0)),cuello=((mix(-8,10,k),0,0),(mix(-10,16,k),0,0)),**a)[0]
def desprecio(t): return [P_(pose_n(0.,lambda:encogido(t)),g=180,en=(0,-1.30,0)),P_(pose_n(1.,lambda:senala(t)),en=(0,0,0))]
ESCENAS=dict(espejo2=espejo2,timido=espejo2,orgullo=espejo2,dias=lambda t:[P_(pose_n(.15,lambda:dias(t)))],trabaja=trabaja,estudia=estudia,cena=cena,hija=hija,banca=banca,dolor=dolor,estira=estira,estira2=estira2,escalera=escalera,desprecio=desprecio)
CAM.update(espejo2=(0,3,(.24,0,1.03),8.9,62),timido=(6,2,(-.80,0,1.30),3.3,62),orgullo=(-4,1,(ESP[0],0,1.32),3.5,62),dias=(-78,0,(0,-.434,1.259),5.0,93),trabaja=(38,10,(0,-.36,.80),5.0,62),estudia=(-32,12,(0,-.36,.80),5.0,62),cena=(-14,15,(.22,.16,.84),6.3,62),hija=(32,4,(.22,-.05,.90),7.0,62),banca=(38,17,(0,.18,.66),5.9,62),dolor=(24,3,(0,-.05,.93),4.5,62),estira=(62,10,(0,-.38,.42),4.3,62),estira2=(-62,3,(0,0,.93),4.5,62),escalera=(-62,5,(0,-2.0,1.62),10.4,62),desprecio=(90,3,(0,-.62,.96),5.9,62))
ASP=dict(espejo2=1.1,timido=.8,orgullo=.8,dias=.8,trabaja=1.5,estudia=1.5,cena=1.5,hija=1.5,estira=1.25,banca=1.25,escalera=.8,desprecio=1.0); CERCA.clear()
def bolita(c,r,m):
    b=bmesh.new(); bmesh.ops.create_uvsphere(b,u_segments=24,v_segments=16,radius=r); me=bpy.data.meshes.new('b'); b.to_mesh(me); b.free(); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.materials.append(m); o=bpy.data.objects.new('b',me); o.location=tuple(c); bpy.context.collection.objects.link(o)
def monos(V):
    # dos moños para la niña, puestos según su cabeza
    q=np.nonzero(W0[:,IX['head']]>.95)[0]; X,Y=V_IT[q],V[q]; a,b=X.mean(0),Y.mean(0); U,S,Vt=np.linalg.svd((X-a).T@(Y-b)); k=S.sum()/((X-a)**2).sum(); R=(U@Vt).T; m=mat('pelo','#4a2812',.6)
    al=X[:,2].max()
    for s in(1,-1): bolita(b+k*R@(A3([s*.070,.035,al-.030])-a),.043*k,m)
if __name__=='__main__':
    d,m,T=sys.argv[1:4]; alto=int(sys.argv[4]) if len(sys.argv)>4 else 540; mu=int(sys.argv[5]) if len(sys.argv)>5 else 10; gi=float(sys.argv[6]) if len(sys.argv)>6 else 0; os.makedirs(d,exist_ok=True)
    if ':' in T: a,b=T.split(':'); b,n=b.split('/'); T=[(i,i/int(n)) for i in range(int(a),int(b))]
    else: T=[(f'{float(x):.2f}',float(x)) for x in T.split(',')]
    limpia(); estudio(m,alto,mu,gi,ASP.get(m,.8)); cu=None
    if m=='escalera': area((-.9,-(NE+3.2)*HUE,NE*ALT+2.6),(0,-(NE+1)*HUE,NE*ALT+1.1),.7,120,(1,.72,.42)); area((-3.2,-(NE-2)*HUE,NE*ALT+2.2),(0,-(NE+1)*HUE,NE*ALT+1.1),.8,110,(1,.93,.84))
    if m=='dias':
        bpy.context.scene.render.film_transparent=True; bpy.context.scene.render.image_settings.color_mode='RGBA'
        for o in list(bpy.data.objects):
            if o.type=='MESH': bpy.data.objects.remove(o,do_unlink=True)
    for i,t in T:
        quita_equipo(); antes=set(bpy.data.objects); F=ESCENAS[m](t)
        for p in F:
            if p.get('moños'): monos(p['V'])
        for o in set(bpy.data.objects)-antes: o['eq']=1
        if cu is None: cu=[Fig(p.get('ropa'),p.get('pant')) for p in F]
        for b,p in zip(cu,F): b.pon(p['V'],p.get('act'),p['esc'])
        pinta(f'{os.path.abspath(d)}/{m}_{i if isinstance(i,str) else format(i,"03d")}{"" if not gi else "_g%d"%gi}.png')
